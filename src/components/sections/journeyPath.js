/**
 * Geometry for the Approach journey: one thick continuous path that swings
 * across the section from stop to stop.
 *
 * The path is built from the measured centres of the illustration stops, so the
 * same code drives every breakpoint. Between two stops the path follows a broad
 * S-swing that lingers on each side (the copy sits in the hollow of each swing)
 * and crosses quickly in between. Stops flagged `loop` get a full orbit around
 * their illustration.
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

/**
 * Swing from a to b. x eases with a shaped cosine (power < 1 keeps the path out
 * on each side longer, so the swing reads as a broad bulge), y moves linearly.
 */
function swing(a, b, power, out) {
  const steps = 360;
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const c = Math.cos(Math.PI * t);
    const s = Math.sign(c) * Math.abs(c) ** power;
    out.push({
      x: (a.x + b.x) / 2 + ((a.x - b.x) / 2) * s,
      y: a.y + (b.y - a.y) * t,
    });
  }
}

/** Full circle around `c`, entering and leaving at `entry` heading downwards. */
function orbit(c, r, entrySide, out) {
  const steps = 160;
  for (let i = 1; i <= steps; i += 1) {
    const th = (Math.PI * 2 * i) / steps;
    out.push({ x: c.x + entrySide * r * Math.cos(th), y: c.y + r * Math.sin(th) });
  }
}

/** Drop points closer than `spacing` so the path string stays light. */
function decimate(points, spacing) {
  const kept = [points[0]];
  for (let i = 1; i < points.length - 1; i += 1) {
    const last = kept[kept.length - 1];
    if (Math.hypot(points[i].x - last.x, points[i].y - last.y) >= spacing) kept.push(points[i]);
  }
  kept.push(points[points.length - 1]);
  return kept;
}

/**
 * Builds the journey.
 *
 * @param {object} o
 * @param {number} o.width   journey box width (px)
 * @param {number} o.height  journey box height (px)
 * @param {Array<{x:number,y:number,r:number,loop:boolean}>} o.stops  stop centres + radius
 * @param {number} o.stroke  path stroke width (px)
 * @param {number} [o.power] swing shape (1 = plain cosine)
 * @returns {{ d: string, start: {x,y}, end: {x,y}, stops: Array<{f0:number,f1:number}>, knots: Array<{v:number,f:number}> }}
 *   f0/f1: length fractions where the path reaches / leaves each stop.
 */
export function buildJourney({ width, height, stops, stroke, power = 0.72 }) {
  const half = stroke / 2;
  const first = stops[0];
  const last = stops[stops.length - 1];
  const side = (s) => (s.x > width / 2 ? 1 : -1);

  // Enter from the side opposite the first stop, leave towards the opposite side of the last.
  const start = { x: side(first) > 0 ? width * 0.1 : width * 0.9, y: half };
  const end = { x: side(last) > 0 ? width * 0.34 : width * 0.66, y: height - half };

  const raw = [start];
  const marks = []; // index in raw where each stop is reached / left
  let from = start;

  stops.forEach((stop) => {
    const s = side(stop);
    // Orbit only if the whole loop stays inside the box.
    const r = stop.r + Math.max(12, stroke * 0.42) + half;
    const fits = stop.x - r - half >= 0 && stop.x + r + half <= width;
    if (stop.loop && fits) {
      // Inner edge of the orbit (towards the copy) is where the swing arrives.
      const entry = { x: stop.x - s * r, y: stop.y };
      swing(from, entry, power, raw);
      const i0 = raw.length - 1;
      orbit(stop, r, -s, raw);
      marks.push([i0, raw.length - 1]);
      from = entry;
    } else {
      swing(from, stop, power, raw);
      marks.push([raw.length - 1, raw.length - 1]);
      from = stop;
    }
  });
  swing(from, end, power, raw);

  // Cumulative length along the dense polyline → fractions per stop.
  const cum = [0];
  for (let i = 1; i < raw.length; i += 1) {
    cum.push(cum[i - 1] + Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y));
  }
  const total = cum[cum.length - 1];
  const stopFractions = marks.map(([a, b]) => ({ f0: cum[a] / total, f1: cum[b] / total }));

  // Scroll knots: each stop fills as it crosses the reading line; an orbit
  // draws while its stop passes through it.
  const knots = [];
  stops.forEach((stop, i) => {
    const { f0, f1 } = stopFractions[i];
    if (f1 > f0) {
      knots.push({ v: (stop.y - stop.r * 0.6) / height, f: f0 });
      knots.push({ v: (stop.y + stop.r * 0.6) / height, f: f1 });
    } else {
      knots.push({ v: stop.y / height, f: f0 });
    }
  });

  return {
    d: smoothPath(decimate(raw, 7)),
    start,
    end,
    stops: stopFractions,
    knots,
  };
}

/**
 * Maps scroll progress (0–1 down the journey) to filled path length (0–1) so the
 * yellow reaches each stop as that stop reaches the reading line, and the path
 * is complete shortly after the final stop.
 */
export function fillForProgress(progress, knots) {
  if (!knots.length || progress <= 0) return 0;
  const last = knots[knots.length - 1];
  const table = [{ v: 0, f: 0 }, ...knots, { v: last.v + (1 - last.v) * 0.45, f: 1 }];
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
