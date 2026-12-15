// Target detection for the AIMM down camera: downsample the raw camera image,
// threshold the current target's color, and fit a box/circle to the matches.
//   pool: the pool's pale blue-grey ring (#6fa3bd), brighter than the water
//   pad:  the deck's white fiducial frame and H (#f2f2ee), the only white in view
import type { RingDetection } from './aimmMission';

export const MASK_SIZE = 112;
export type VisionTarget = 'pool' | 'pad' | 'none';

const isPoolPixel = (r: number, g: number, b: number) => b > 150 && g > 128 && r > 80 && r < 145 && b > g && b - r > 45;
const isPadPixel = (r: number, g: number, b: number) => r > 205 && g > 205 && b > 200;

export function createRingVision(maskCanvas: HTMLCanvasElement) {
  const mask = maskCanvas.getContext('2d', { willReadFrequently: true });
  const scratch = document.createElement('canvas');
  scratch.width = MASK_SIZE;
  scratch.height = MASK_SIZE;
  const small = scratch.getContext('2d', { willReadFrequently: true });

  return (source: CanvasRenderingContext2D, target: VisionTarget): RingDetection => {
    const none: RingDetection = { found: false, x: 0.5, y: 0.5, r: 0, w: 0, h: 0, pixels: 0 };
    if (!mask || !small) return none;
    if (target === 'none') {
      mask.fillStyle = '#0a0e12';
      mask.fillRect(0, 0, MASK_SIZE, MASK_SIZE);
      return none;
    }
    const matches = target === 'pad' ? isPadPixel : isPoolPixel;
    small.drawImage(source.canvas, 0, 0, MASK_SIZE, MASK_SIZE);
    const image = small.getImageData(0, 0, MASK_SIZE, MASK_SIZE);
    const data = image.data;
    let count = 0;
    let sumX = 0;
    let sumY = 0;
    let minX = MASK_SIZE;
    let maxX = 0;
    let minY = MASK_SIZE;
    let maxY = 0;
    for (let y = 0; y < MASK_SIZE; y += 1) {
      for (let x = 0; x < MASK_SIZE; x += 1) {
        const i = (y * MASK_SIZE + x) * 4;
        const hit = matches(data[i], data[i + 1], data[i + 2]);
        if (hit) {
          count += 1;
          sumX += x;
          sumY += y;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
        // Mask view: matched pixels in detection green (as in the AI GP vision), the rest near-black.
        data[i] = hit ? 183 : 10;
        data[i + 1] = hit ? 255 : 14;
        data[i + 2] = hit ? 37 : 18;
        data[i + 3] = 255;
      }
    }
    mask.putImageData(image, 0, 0);
    if (count < 20) return none;
    return {
      found: true,
      x: (sumX / count + 0.5) / MASK_SIZE,
      y: (sumY / count + 0.5) / MASK_SIZE,
      r: Math.max(maxX - minX, maxY - minY) / 2 / MASK_SIZE,
      w: (maxX - minX + 1) / MASK_SIZE,
      h: (maxY - minY + 1) / MASK_SIZE,
      pixels: count,
    };
  };
}
