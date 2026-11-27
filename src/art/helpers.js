/**
 * helpers.js — shared drawing utilities for the procedural cartoon art.
 * Everything is painted with layered bezier shapes + gradients so no visual
 * element ever degrades into plain primitive geometry.
 */

/** Convert polar to cartesian. */
export function polar(cx, cy, r, a) {
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
}

/** Deterministic pseudo-random from a seed (mulberry32). */
export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const easeOutBack = (x) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
export const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
export const easeInCubic = (x) => x * x * x;

/**
 * Wobbly closed blob path (organic cartoon contour).
 * points: how many lobes; wobble: 0..1 irregularity.
 */
export function blobPath(g, cx, cy, r, points = 10, wobble = 0.08, seed = 1, rot = 0) {
  const rand = rng(seed);
  const pts = [];
  const radii = [];
  for (let i = 0; i < points; i++) radii.push(r * (1 - wobble / 2 + rand() * wobble));
  // smooth the radii ring so lobes flow into each other
  const sm = radii.map((_, i) => {
    const p = radii[(i - 1 + points) % points], n = radii[(i + 1) % points];
    return (p + radii[i] * 2 + n) / 4;
  });
  for (let i = 0; i < points; i++) {
    const a = rot + (i / points) * Math.PI * 2;
    pts.push(polar(cx, cy, sm[i], a));
  }
  g.beginPath();
  const mid = (p1, p2) => [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
  let m = mid(pts[points - 1], pts[0]);
  g.moveTo(m[0], m[1]);
  for (let i = 0; i < points; i++) {
    const p = pts[i], nx = pts[(i + 1) % points], mm = mid(p, nx);
    g.quadraticCurveTo(p[0], p[1], mm[0], mm[1]);
  }
  g.closePath();
}

/**
 * Rounded rectangle path with per-corner radii [tl, tr, br, bl].
 */
export function roundRectPath(g, x, y, w, h, r) {
  const rr = Array.isArray(r) ? r : [r, r, r, r];
  const [a, b, c, d] = rr;
  g.beginPath();
  g.moveTo(x + a, y);
  g.lineTo(x + w - b, y);
  g.quadraticCurveTo(x + w, y, x + w, y + b);
  g.lineTo(x + w, y + h - c);
  g.quadraticCurveTo(x + w, y + h, x + w - c, y + h);
  g.lineTo(x + d, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - d);
  g.lineTo(x, y + a);
  g.quadraticCurveTo(x, y, x + a, y);
  g.closePath();
}

/**
 * Chunky cartoon text: heavy stroke behind a gradient fill, optional
 * offset shadow for a sticker look. Returns the drawing height used.
 */
export function cartoonText(g, text, x, y, size, {
  fill = '#fff', stroke = '#333', strokeW = 0.18, shadow = 'rgba(0,0,0,0.35)',
  align = 'center', grad = null, skew = 0, font = '"Arial Rounded MT Bold", "Microsoft YaHei", "PingFang SC", sans-serif',
} = {}) {
  g.save();
  g.font = `900 ${size}px ${font}`;
  g.textAlign = align;
  g.textBaseline = 'alphabetic';
  g.lineJoin = 'round';
  if (skew) { g.translate(x, y); g.transform(1, 0, skew, 1, 0, 0); g.translate(-x, -y); }
  const lw = Math.max(3, size * strokeW);
  if (shadow) {
    g.strokeStyle = 'rgba(0,0,0,0.0)';
    g.fillStyle = shadow;
    g.fillText(text, x + lw * 0.45, y + lw * 0.6);
  }
  g.strokeStyle = stroke;
  g.lineWidth = lw;
  g.strokeText(text, x, y);
  if (grad) {
    const m = g.measureText(text);
    const gr = g.createLinearGradient(0, y - size, 0, y + size * 0.15);
    for (const [off, col] of grad) gr.addColorStop(off, col);
    g.fillStyle = gr;
  } else {
    g.fillStyle = fill;
  }
  g.fillText(text, x, y);
  g.restore();
}

/** A cartoon leaf: two beziers forming a pointed oval with a center vein. */
export function drawLeaf(g, x, y, len, angle, colorMain = '#5cb831', colorDark = '#3f8f1d', vein = true, flip = false) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  if (flip) g.scale(1, -1);
  const w = len * 0.42;
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(len * 0.28, -w, len * 0.78, -w * 0.9, len, 0);
  g.bezierCurveTo(len * 0.78, w * 0.9, len * 0.28, w, 0, 0);
  g.closePath();
  const grad = g.createLinearGradient(0, -w, 0, w);
  grad.addColorStop(0, colorMain);
  grad.addColorStop(1, colorDark);
  g.fillStyle = grad;
  g.fill();
  g.strokeStyle = colorDark;
  g.lineWidth = Math.max(1, len * 0.05);
  g.stroke();
  if (vein) {
    g.beginPath();
    g.moveTo(len * 0.08, 0);
    g.quadraticCurveTo(len * 0.5, -w * 0.12, len * 0.92, -len * 0.02);
    g.strokeStyle = 'rgba(255,255,255,0.55)';
    g.lineWidth = Math.max(1, len * 0.045);
    g.stroke();
    // side veins
    for (const t of [0.3, 0.5, 0.7]) {
      const px = len * t;
      g.beginPath();
      g.moveTo(px, 0);
      g.lineTo(px + len * 0.1, -w * (0.5 - t * 0.3));
      g.stroke();
    }
  }
  g.restore();
}

/** Draw a soft drop shadow ellipse under an object. */
export function groundShadow(g, x, y, rx, ry, alpha = 0.25) {
  g.save();
  g.fillStyle = `rgba(20,40,10,${alpha})`;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.filter = 'none';
  g.fill();
  g.restore();
}

/** Vertical (top-lit) round shading for spherical fruit bodies. */
export function sphereGradient(g, cx, cy, r, colorLight, colorMain, colorDark, hy = -0.35) {
  const gr = g.createRadialGradient(cx + r * 0.22, cy + r * hy, r * 0.08, cx, cy, r * 1.05);
  gr.addColorStop(0, colorLight);
  gr.addColorStop(0.55, colorMain);
  gr.addColorStop(1, colorDark);
  return gr;
}

/** Glossy highlight: soft white ellipse blob used on fruit skins. */
export function glossHighlight(g, cx, cy, rx, ry, rot = -0.5, alpha = 0.75) {
  g.save();
  g.translate(cx, cy);
  g.rotate(rot);
  const gr = g.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
  gr.addColorStop(0, `rgba(255,255,255,${alpha})`);
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.beginPath();
  g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Crisp specular streak (banana-style long highlight). */
export function specularStreak(g, pts, width, alpha = 0.85) {
  g.save();
  g.strokeStyle = `rgba(255,255,255,${alpha})`;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.stroke();
  g.restore();
}

/** Fruit stem: short curved woody stalk. */
export function drawStem(g, x, y, len, angle, width = 10, color = '#7a4a21') {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(len * 0.15, -len * 0.5, len * 0.05, -len);
  g.lineCap = 'round';
  g.strokeStyle = '#5d3617';
  g.lineWidth = width;
  g.stroke();
  g.strokeStyle = color;
  g.lineWidth = width * 0.55;
  g.stroke();
  g.restore();
}
