/**
 * Geometry for the Approach "journey" path.
 *
 * Wide screens use one authored composition on a fixed 1000-unit-wide grid that
 * scales uniformly with the section (SVG viewBox + percentage positioning), so the
 * curve, stroke, markers and copy keep the same proportions at every desktop width.
 * Compact screens build the path from the measured marker positions instead.
 */

/** Smooth open curve through points (Catmull-Rom converted to cubic Béziers). */
export function smoothPath(points, tension = 0.5) {
  if (points.length < 2) return '';
  const k = tension / 3;
  const f = (n) => Math.round(n * 10) / 10;
  let d = `M${f(points[0].x)} ${f(points[0].y)}`;

  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) * k;
    const c1y = p1.y + (p2.y - p0.y) * k;
    const c2x = p2.x - (p3.x - p1.x) * k;
    const c2y = p2.y - (p3.y - p1.y) * k;
    d += ` C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return d;
}

const WIDE_MARKERS = [
  { x: 330, y: 150, side: 'right' },
  { x: 470, y: 400, side: 'right' },
  { x: 660, y: 790, side: 'left' },
  { x: 570, y: 1040, side: 'left' },
  { x: 400, y: 1290, side: 'right' },
];

const [W1, W2, W3, W4, W5] = WIDE_MARKERS;

/**
 * Wide composition (units): enters from the left edge in a rising arc, drops
 * through 01 and 02, swings into one large loop, sweeps right to 03, bends back
 * through 04 and 05 and trails off towards the bottom-left.
 */
export const WIDE_JOURNEY = {
  width: 1000,
  height: 1480,
  strokeWidth: 44,
  markers: WIDE_MARKERS,
  d: smoothPath([
    { x: -40, y: 75 },
    { x: 150, y: 38 },
    { x: 285, y: 92 },
    W1,
    { x: 345, y: 255 },
    W2,
    // large loop between 02 and 03
    { x: 455, y: 510 },
    { x: 375, y: 640 },
    { x: 268, y: 690 },
    { x: 188, y: 600 },
    { x: 262, y: 498 },
    { x: 365, y: 562 },
    { x: 520, y: 660 },
    { x: 615, y: 700 },
    W3,
    { x: 690, y: 915 },
    W4,
    { x: 562, y: 1150 },
    { x: 432, y: 1222 },
    W5,
    { x: 360, y: 1385 },
    { x: 240, y: 1450 },
    { x: 120, y: 1478 },
  ]),
};

/**
 * Compact layout: winds down a narrow left gutter, swinging alternately left and
 * right between markers so it stays curved without entering the text column.
 */
export function compactJourneyPoints(markers, gutter) {
  const points = [{ x: markers[0].x - gutter * 0.25, y: 0 }];
  markers.forEach((m, i) => {
    points.push(m);
    const next = markers[i + 1];
    if (next) {
      const swing = i % 2 === 0 ? gutter * 0.82 : gutter * 0.18;
      points.push({ x: swing, y: (m.y + next.y) / 2 });
    }
  });
  const last = markers[markers.length - 1];
  points.push({ x: gutter * 0.2, y: last.y + 70 });
  return points;
}

/** Fraction (0–1) of the path length at which the path is closest to each point. */
export function lengthFractions(pathEl, points, samples = 800) {
  const total = pathEl.getTotalLength();
  if (!total) return points.map(() => 0);
  const pts = [];
  for (let i = 0; i <= samples; i += 1) {
    const p = pathEl.getPointAtLength((total * i) / samples);
    pts.push({ x: p.x, y: p.y, t: i / samples });
  }
  return points.map((m) => {
    let best = pts[0];
    let bestD = Infinity;
    pts.forEach((p) => {
      const d = (p.x - m.x) ** 2 + (p.y - m.y) ** 2;
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    });
    return best.t;
  });
}

/**
 * Maps scroll progress (0–1 down the journey) to filled path length (0–1) so the
 * yellow reaches each marker as that marker reaches the reading line, and the
 * whole path is filled once the last step is reached. `knots` pairs each marker's
 * vertical position (0–1) with its length fraction.
 */
export function fillForProgress(progress, knots) {
  const last = knots[knots.length - 1];
  const table = [{ v: 0, f: 0 }, ...knots, { v: Math.min(1, last.v + 0.06), f: 1 }];
  if (progress <= 0) return 0;
  for (let i = 1; i < table.length; i += 1) {
    const a = table[i - 1];
    const b = table[i];
    if (progress <= b.v) {
      const t = b.v === a.v ? 1 : (progress - a.v) / (b.v - a.v);
      return a.f + (b.f - a.f) * t;
    }
  }
  return 1;
}
