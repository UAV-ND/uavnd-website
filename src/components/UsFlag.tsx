import React from 'react';

// United States flag in its official proportions (1.9 : 1) and colors:
// 13 stripes, a blue union spanning 7 stripes, and 50 stars in 9 offset rows.
const W = 7410;
const H = 3900;
const STRIPE = H / 13;
const UNION_W = 2964;
const UNION_H = STRIPE * 7;
const STAR_R = 120;

const starPoints = (cx: number, cy: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? STAR_R : STAR_R * 0.382;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');

const STARS: [number, number][] = [];
for (let row = 0; row < 9; row += 1) {
  const cols = row % 2 === 0 ? 6 : 5;
  for (let col = 0; col < cols; col += 1) {
    const x = (row % 2 === 0 ? 247 : 494) + col * 494;
    STARS.push([x, 210 + row * 210]);
  }
}

const UsFlag: React.FC<{ className?: string; title?: string }> = ({
  className = '',
  title = 'Flag of the United States',
}) => (
  <svg
    viewBox={`0 0 ${W} ${H}`}
    width={W}
    height={H}
    role="img"
    aria-label={title}
    className={className}
  >
    <rect width={W} height={H} fill="#FFFFFF" />
    {Array.from({ length: 7 }, (_, i) => (
      <rect key={i} y={i * 2 * STRIPE} width={W} height={STRIPE} fill="#B22234" />
    ))}
    <rect width={UNION_W} height={UNION_H} fill="#3C3B6E" />
    {STARS.map(([x, y]) => (
      <polygon key={`${x}-${y}`} points={starPoints(x, y)} fill="#FFFFFF" />
    ))}
  </svg>
);

export default UsFlag;
