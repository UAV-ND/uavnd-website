type Point = [number, number];
type Bounds = { minX: number; maxX: number; minY: number; maxY: number };

export const MASK_WIDTH = 256;
export const MASK_HEIGHT = 144;
const FRAME_COLOR = '#b7ff25';
const OPENING_COLOR = '#67e8f9';
const IMAGE_BOUNDS = { minX: 0, maxX: MASK_WIDTH - 1, minY: 0, maxY: MASK_HEIGHT - 1 };

// HSV threshold for the orange gates in the rendered camera image.
function isGatePixel(r: number, g: number, b: number) {
  // For orange, red is the maximum and blue is the minimum RGB channel.
  if (r < 70 || g > r || b > g) return false;
  const chroma = r - b;
  if (chroma < r * 0.32) return false;
  const hue = (60 * (g - b)) / chroma;
  return hue >= 7 && hue <= 36;
}

function cross(a: Point, b: Point, c: Point) {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function fitCorners(outline: Point[], minCornerArea: number) {
  outline.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const halfHull = (points: Point[]) => {
    const hull: Point[] = [];
    for (const point of points) {
      while (hull.length >= 2 && cross(hull[hull.length - 2], hull[hull.length - 1], point) <= 0) hull.pop();
      hull.push(point);
    }
    return hull.slice(0, -1);
  };
  const hull = halfHull(outline).concat(halfHull(outline.reverse()));

  // Simplify the convex contour to four corners, removing the
  // vertices that contribute the least area along rasterized edges.
  while (hull.length > 4) {
    let weakest = 0;
    let minArea = Infinity;
    hull.forEach((point, i) => {
      const area = cross(hull[(i + hull.length - 1) % hull.length], point, hull[(i + 1) % hull.length]);
      if (area < minArea) {
        minArea = area;
        weakest = i;
      }
    });
    hull.splice(weakest, 1);
  }
  if (hull.length !== 4 || hull.some((point, i) => cross(point, hull[(i + 1) % 4], hull[(i + 2) % 4]) < minCornerArea)) {
    return [];
  }
  return hull;
}

export function createGateVision(maskCanvas: HTMLCanvasElement) {
  const mask = maskCanvas.getContext('2d', { willReadFrequently: true });
  const count = MASK_WIDTH * MASK_HEIGHT;
  const labels = new Int32Array(count);
  const queue = new Int32Array(count);
  const left = new Int16Array(MASK_HEIGHT);
  const right = new Int16Array(MASK_HEIGHT);

  function scanRegion(seed: number, target: number, label: number, limit: Bounds) {
    let size = 0;
    const enqueue = (index: number) => {
      if (labels[index] !== target) return;
      labels[index] = label;
      queue[size++] = index;
    };
    enqueue(seed);
    left.fill(MASK_WIDTH);
    right.fill(-1);
    let minX = MASK_WIDTH;
    let maxX = 0;
    let minY = MASK_HEIGHT;
    let maxY = 0;
    let sumX = 0;
    let sumY = 0;

    for (let i = 0; i < size; i += 1) {
      const index = queue[i];
      const x = index % MASK_WIDTH;
      const y = Math.floor(index / MASK_WIDTH);
      left[y] = Math.min(left[y], x);
      right[y] = Math.max(right[y], x);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
      sumX += x;
      sumY += y;
      if (x > limit.minX) enqueue(index - 1);
      if (x < limit.maxX) enqueue(index + 1);
      if (y > limit.minY) enqueue(index - MASK_WIDTH);
      if (y < limit.maxY) enqueue(index + MASK_WIDTH);
    }

    const touchesEdge = minX === limit.minX || maxX === limit.maxX || minY === limit.minY || maxY === limit.maxY;
    return { size, sumX, sumY, touchesEdge, bounds: { minX, maxX, minY, maxY } };
  }

  function fitRegion({ minY, maxY }: Bounds, minCornerArea: number) {
    const outline: Point[] = [];
    for (let y = minY; y <= maxY; y += 1) {
      outline.push([left[y], y]);
      if (left[y] !== right[y]) outline.push([right[y], y]);
    }
    return fitCorners(outline, minCornerArea);
  }

  function findOpening(label: number, bounds: Bounds) {
    const { minX, maxX, minY, maxY } = bounds;
    // Only the selected frame forms the barrier. Gates visible through its
    // opening should not split the hole into separate regions.
    for (let y = minY; y <= maxY; y += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const index = y * MASK_WIDTH + x;
        if (labels[index] !== label) labels[index] = 0;
      }
    }

    let corners: Point[] = [];
    let largest = 0;
    for (let y = minY; y <= maxY; y += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const index = y * MASK_WIDTH + x;
        if (labels[index] !== 0) continue;
        const hole = scanRegion(index, 0, -1, bounds);
        if (hole.touchesEdge || hole.size < 12 || hole.size <= largest) continue;
        const fit = fitRegion(hole.bounds, 8);
        if (fit.length) {
          corners = fit;
          largest = hole.size;
        }
      }
    }
    return corners;
  }

  return (fpv: CanvasRenderingContext2D, w: number, h: number) => {
    if (!mask) return 0;
    mask.drawImage(fpv.canvas, 0, 0, MASK_WIDTH, MASK_HEIGHT);
    const image = mask.getImageData(0, 0, MASK_WIDTH, MASK_HEIGHT);
    const pixels = image.data;
    for (let i = 0; i < count; i += 1) {
      const p = i * 4;
      const matches = isGatePixel(pixels[p], pixels[p + 1], pixels[p + 2]);
      labels[i] = Number(matches);
      pixels[p] = matches ? 183 : 13;
      pixels[p + 1] = matches ? 255 : 18;
      pixels[p + 2] = matches ? 37 : 19;
    }
    mask.putImageData(image, 0, 0);

    let gate: { label: number; bounds: Bounds; corners: Point[] } | undefined;
    let bestScore = 0;
    for (let i = 0; i < count; i += 1) {
      if (labels[i] !== 1) continue;
      const label = i + 2;
      const { size, sumX, sumY, touchesEdge, bounds } = scanRegion(i, 1, label, IMAGE_BOUNDS);
      if (touchesEdge || size < 18) continue;

      // Prefer large components near the optical axis.
      const offset = Math.hypot(sumX / size / MASK_WIDTH - 0.5, sumY / size / MASK_HEIGHT - 0.5);
      const score = size / (1 + 8 * offset);
      if (score <= bestScore) continue;

      const corners = fitRegion(bounds, 18);
      if (corners.length) {
        gate = { label, bounds, corners };
        bestScore = score;
      }
    }

    if (!gate) return 0;
    const opening = findOpening(gate.label, gate.bounds);
    drawCorners(fpv, w, h, gate.corners, 'frame');
    if (opening.length) drawCorners(fpv, w, h, opening, 'opening');
    return gate.corners.length + opening.length;
  };
}

function drawCorners(ctx: CanvasRenderingContext2D, w: number, h: number, corners: Point[], kind: 'frame' | 'opening') {
  const points = corners.map(([x, y]): Point => [(x + 0.5) * w / MASK_WIDTH, (y + 0.5) * h / MASK_HEIGHT]);
  const isFrame = kind === 'frame';
  const marker = isFrame ? 3 : 2;
  ctx.save();
  ctx.strokeStyle = isFrame ? FRAME_COLOR : OPENING_COLOR;
  ctx.lineWidth = 1;
  ctx.setLineDash(isFrame ? [3, 3] : []);
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineWidth = 2;
  ctx.fillStyle = '#121617';
  for (const [x, y] of points) {
    ctx.fillRect(x - marker, y - marker, marker * 2, marker * 2);
    ctx.strokeRect(x - marker, y - marker, marker * 2, marker * 2);
  }
  ctx.restore();
}
