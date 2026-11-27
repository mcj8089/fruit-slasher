/**
 * fruits.js — premium procedural fruit art.
 * Nine fruits (matching the original set: red/green apple, orange, lemon,
 * pear, plum, cherry pair, strawberry, banana) plus the cartoon bomb.
 * Each fruit provides:
 *   drawWhole(g, r, t)  — full body, glossy shading, stems & leaves
 *   drawHalf(g, r, t)   — cut face with flesh / seeds / pit (used when sliced)
 *   juice               — splash + droplet colour
 * No plain-primitive拼凑 anywhere: bodies are bezier-drawn with layered
 * radial gradients, rim light, speculars and per-fruit detail work.
 */
import { sphereGradient, glossHighlight, specularStreak, drawStem, drawLeaf, rng } from './helpers.js';

/* ---------- shared bits ---------- */

function appleBody(g, r, main, dark, light) {
  // two-lobed apple silhouette with top dip
  g.beginPath();
  g.moveTo(0, -r * 0.72);
  g.bezierCurveTo(-r * 0.28, -r * 1.06, -r * 1.06, -r * 0.86, -r * 1.0, -r * 0.1);
  g.bezierCurveTo(-r * 0.96, r * 0.52, -r * 0.56, r * 1.0, 0, r * 0.98);
  g.bezierCurveTo(r * 0.56, r * 1.0, r * 0.96, r * 0.52, r * 1.0, -r * 0.1);
  g.bezierCurveTo(r * 1.06, -r * 0.86, r * 0.28, -r * 1.06, 0, -r * 0.72);
  g.closePath();
  const gr = sphereGradient(g, 0, 0, r, light, main, dark);
  g.fillStyle = gr;
  g.fill();
}

function appleDimple(g, r) {
  // top dip shading
  g.save();
  const gr = g.createRadialGradient(0, -r * 0.72, 2, 0, -r * 0.6, r * 0.42);
  gr.addColorStop(0, 'rgba(90,20,10,0.35)');
  gr.addColorStop(1, 'rgba(90,20,10,0)');
  g.fillStyle = gr;
  g.beginPath();
  g.ellipse(0, -r * 0.68, r * 0.4, r * 0.2, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/* ---------- fruit definitions ---------- */

export const FRUITS = {
  apple: {
    radius: 1.0,
    juice: '#e03a2f',
    juiceLight: '#ff8a75',
    sfx: 'fruit_apple',
    drawWhole(g, r, t) {
      appleBody(g, r, '#e3352b', '#8f1410', '#ff7d64');
      appleDimple(g, r);
      // red streaks
      g.strokeStyle = 'rgba(120,20,10,0.28)';
      g.lineWidth = r * 0.07;
      g.lineCap = 'round';
      for (const [x0, y0, x1, y1] of [[-0.45, -0.1, -0.55, 0.35], [0.2, -0.35, 0.05, 0.3], [0.6, -0.05, 0.62, 0.3]]) {
        g.beginPath();
        g.moveTo(x0 * r, y0 * r);
        g.quadraticCurveTo(x0 * r * 1.15, (y0 + y1) / 2 * r, x1 * r, y1 * r);
        g.stroke();
      }
      glossHighlight(g, -r * 0.34, -r * 0.38, r * 0.34, r * 0.2, -0.6, 0.85);
      glossHighlight(g, r * 0.3, r * 0.35, r * 0.2, r * 0.1, -0.3, 0.3);
      drawStem(g, 0, -r * 0.82, r * 0.5, -0.15, r * 0.14);
      drawLeaf(g, r * 0.1, -r * 1.14, r * 0.62, -0.9, '#63b92e', '#3f8f1d');
    },
    drawHalf(g, r, t) {
      // cut face: cream flesh + red rim + core with seeds
      g.beginPath();
      g.moveTo(0, -r * 0.72);
      g.bezierCurveTo(-r * 0.28, -r * 1.06, -r * 1.06, -r * 0.86, -r * 1.0, -r * 0.1);
      g.bezierCurveTo(-r * 0.96, r * 0.52, -r * 0.56, r * 1.0, 0, r * 0.98);
      g.bezierCurveTo(r * 0.56, r * 1.0, r * 0.96, r * 0.52, r * 1.0, -r * 0.1);
      g.bezierCurveTo(r * 1.06, -r * 0.86, r * 0.28, -r * 1.06, 0, -r * 0.72);
      g.closePath();
      const skin = g.createLinearGradient(-r, 0, r, 0);
      skin.addColorStop(0, '#e3352b'); skin.addColorStop(1, '#a51d14');
      g.fillStyle = skin; g.fill();
      // flesh inset
      g.save();
      g.clip();
      g.fillStyle = '#fdf3d7';
      g.beginPath(); g.arc(0, 0, r * 0.9, 0, Math.PI * 2); g.fill();
      const fleshGr = g.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 0.92);
      fleshGr.addColorStop(0, '#fffbe9');
      fleshGr.addColorStop(1, '#f7e8bf');
      g.fillStyle = fleshGr;
      g.beginPath(); g.arc(0, 0, r * 0.9, 0, Math.PI * 2); g.fill();
      // core pocket + seeds
      g.fillStyle = 'rgba(230,210,160,0.9)';
      g.beginPath(); g.ellipse(0, 0, r * 0.3, r * 0.42, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#5d3617';
      for (const sy of [-r * 0.18, r * 0.18]) {
        g.save(); g.translate(0, sy);
        g.beginPath();
        g.moveTo(0, -r * 0.1);
        g.quadraticCurveTo(r * 0.09, 0, 0, r * 0.1);
        g.quadraticCurveTo(-r * 0.09, 0, 0, -r * 0.1);
        g.fill();
        g.restore();
      }
      // top dip
      g.fillStyle = 'rgba(150,110,60,0.35)';
      g.beginPath(); g.ellipse(0, -r * 0.7, r * 0.28, r * 0.1, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    },
  },

  greenapple: {
    radius: 1.0,
    juice: '#8fce3a',
    juiceLight: '#d6f59a',
    sfx: 'fruit_greenapple',
    drawWhole(g, r, t) {
      appleBody(g, r, '#8fce3a', '#4e7d16', '#d8f79b');
      appleDimple(g, r);
      g.strokeStyle = 'rgba(60,110,20,0.25)';
      g.lineWidth = r * 0.06;
      g.lineCap = 'round';
      for (const [x0, y0, x1, y1] of [[-0.4, -0.15, -0.5, 0.3], [0.25, -0.3, 0.12, 0.28]]) {
        g.beginPath(); g.moveTo(x0 * r, y0 * r); g.quadraticCurveTo(x0 * r * 1.2, (y0 + y1) / 2 * r, x1 * r, y1 * r); g.stroke();
      }
      glossHighlight(g, -r * 0.34, -r * 0.38, r * 0.34, r * 0.2, -0.6, 0.85);
      drawStem(g, 0, -r * 0.82, r * 0.5, -0.15, r * 0.14);
      drawLeaf(g, r * 0.1, -r * 1.14, r * 0.6, -0.9, '#7ecb3f', '#4e8f22');
    },
    drawHalf(g, r, t) {
      g.beginPath();
      g.moveTo(0, -r * 0.72);
      g.bezierCurveTo(-r * 0.28, -r * 1.06, -r * 1.06, -r * 0.86, -r * 1.0, -r * 0.1);
      g.bezierCurveTo(-r * 0.96, r * 0.52, -r * 0.56, r * 1.0, 0, r * 0.98);
      g.bezierCurveTo(r * 0.56, r * 1.0, r * 0.96, r * 0.52, r * 1.0, -r * 0.1);
      g.bezierCurveTo(r * 1.06, -r * 0.86, r * 0.28, -r * 1.06, 0, -r * 0.72);
      g.closePath();
      g.fillStyle = '#8fce3a'; g.fill();
      g.save(); g.clip();
      const fleshGr = g.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 0.92);
      fleshGr.addColorStop(0, '#fbffe8');
      fleshGr.addColorStop(1, '#eef3c9');
      g.fillStyle = fleshGr;
      g.beginPath(); g.arc(0, 0, r * 0.9, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(210,220,160,0.9)';
      g.beginPath(); g.ellipse(0, 0, r * 0.3, r * 0.42, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#5d3617';
      for (const sy of [-r * 0.18, r * 0.18]) {
        g.beginPath();
        g.moveTo(0, sy - r * 0.1);
        g.quadraticCurveTo(r * 0.09, sy, 0, sy + r * 0.1);
        g.quadraticCurveTo(-r * 0.09, sy, 0, sy - r * 0.1);
        g.fill();
      }
      g.restore();
    },
  },

  orange: {
    radius: 1.0,
    juice: '#ff9d1b',
    juiceLight: '#ffd98a',
    sfx: 'fruit_orange',
    drawWhole(g, r, t) {
      const rand = rng(7);
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.closePath();
      g.fillStyle = sphereGradient(g, 0, 0, r, '#ffcf6e', '#ff9d1b', '#d96a06');
      g.fill();
      // dimpled peel texture
      g.save(); g.clip();
      g.fillStyle = 'rgba(200,100,10,0.16)';
      for (let i = 0; i < 42; i++) {
        const a = rand() * Math.PI * 2, rr = Math.sqrt(rand()) * r;
        g.beginPath(); g.arc(Math.cos(a) * rr, Math.sin(a) * rr, r * 0.028, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = 'rgba(255,220,150,0.2)';
      for (let i = 0; i < 20; i++) {
        const a = rand() * Math.PI * 2, rr = Math.sqrt(rand()) * r * 0.85;
        g.beginPath(); g.arc(Math.cos(a) * rr, Math.sin(a) * rr, r * 0.024, 0, Math.PI * 2); g.fill();
      }
      g.restore();
      glossHighlight(g, -r * 0.32, -r * 0.36, r * 0.32, r * 0.2, -0.6, 0.8);
      // star calyx
      g.save();
      g.translate(0, -r * 0.94);
      for (let i = 0; i < 5; i++) {
        g.save();
        g.rotate((i / 5) * Math.PI * 2);
        g.fillStyle = i % 2 ? '#4e8f22' : '#5da62c';
        g.beginPath();
        g.ellipse(r * 0.14, 0, r * 0.17, r * 0.06, 0.15, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      g.fillStyle = '#7a4a21';
      g.beginPath(); g.arc(0, 0, r * 0.07, 0, Math.PI * 2); g.fill();
      g.restore();
    },
    drawHalf(g, r, t) {
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.closePath();
      g.fillStyle = '#ff9d1b'; g.fill();
      g.save(); g.clip();
      // pith ring + segments
      g.fillStyle = '#ffe9c2';
      g.beginPath(); g.arc(0, 0, r * 0.9, 0, Math.PI * 2); g.fill();
      const segs = 8;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2 + 0.045;
        const a1 = ((i + 1) / segs) * Math.PI * 2 - 0.045;
        g.beginPath();
        g.moveTo(Math.cos((a0 + a1) / 2) * r * 0.1, Math.sin((a0 + a1) / 2) * r * 0.1);
        g.arc(0, 0, r * 0.82, a0, a1);
        g.closePath();
        const gr = g.createRadialGradient(0, 0, r * 0.1, Math.cos((a0 + a1) / 2) * r * 0.5, Math.sin((a0 + a1) / 2) * r * 0.5, r * 0.75);
        gr.addColorStop(0, '#ffb84d');
        gr.addColorStop(1, '#f68b0a');
        g.fillStyle = gr;
        g.fill();
        // juice vesicles
        g.strokeStyle = 'rgba(255,230,170,0.5)';
        g.lineWidth = r * 0.02;
        const am = (a0 + a1) / 2;
        for (let k = 0; k < 3; k++) {
          const ra = am + (k - 1) * 0.09;
          g.beginPath();
          g.moveTo(Math.cos(ra) * r * 0.24, Math.sin(ra) * r * 0.24);
          g.lineTo(Math.cos(ra) * r * 0.72, Math.sin(ra) * r * 0.72);
          g.stroke();
        }
      }
      g.fillStyle = '#ffe9c2';
      g.beginPath(); g.arc(0, 0, r * 0.1, 0, Math.PI * 2); g.fill();
      g.restore();
    },
  },

  lemon: {
    radius: 0.92,
    juice: '#ffe23e',
    juiceLight: '#fff7b0',
    sfx: 'fruit_lemon',
    drawWhole(g, r, t) {
      // elongated body with two nipples
      g.beginPath();
      g.moveTo(-r * 1.12, 0);
      g.bezierCurveTo(-r * 1.16, -r * 0.62, -r * 0.5, -r * 0.82, 0, -r * 0.8);
      g.bezierCurveTo(r * 0.5, -r * 0.82, r * 1.16, -r * 0.62, r * 1.12, 0);
      g.bezierCurveTo(r * 1.16, r * 0.62, r * 0.5, r * 0.82, 0, r * 0.8);
      g.bezierCurveTo(-r * 0.5, r * 0.82, -r * 1.16, r * 0.62, -r * 1.12, 0);
      g.closePath();
      g.fillStyle = sphereGradient(g, 0, 0, r * 1.1, '#fff29a', '#ffd91f', '#d8a411');
      g.fill();
      // peel dimples
      g.save(); g.clip();
      const rand = rng(21);
      g.fillStyle = 'rgba(200,150,20,0.15)';
      for (let i = 0; i < 30; i++) {
        const x = (rand() * 2 - 1) * r * 1.05, y = (rand() * 2 - 1) * r * 0.7;
        g.beginPath(); g.arc(x, y, r * 0.026, 0, Math.PI * 2); g.fill();
      }
      g.restore();
      specularStreak(g, [[-r * 0.5, -r * 0.34], [0, -r * 0.46], [r * 0.42, -r * 0.3]], r * 0.12, 0.65);
      glossHighlight(g, -r * 0.3, -r * 0.3, r * 0.26, r * 0.14, -0.2, 0.6);
      drawStem(g, r * 1.02, -r * 0.06, r * 0.34, -1.25, r * 0.11);
      drawLeaf(g, r * 1.2, -r * 0.36, r * 0.5, -1.9, '#63b92e', '#3f8f1d');
    },
    drawHalf(g, r, t) {
      g.beginPath();
      g.ellipse(0, 0, r * 1.12, r * 0.86, 0, 0, Math.PI * 2);
      g.fillStyle = '#ffd91f'; g.fill();
      g.save(); g.clip();
      g.fillStyle = '#fff6cf';
      g.beginPath(); g.ellipse(0, 0, r * 1.0, r * 0.75, 0, 0, Math.PI * 2); g.fill();
      const segs = 8;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2 + 0.05;
        const a1 = ((i + 1) / segs) * Math.PI * 2 - 0.05;
        g.beginPath();
        g.ellipse(0, 0, r * 0.94, r * 0.68, 0, a0, a1);
        g.lineTo(0, 0);
        g.closePath();
        g.fillStyle = i % 2 ? '#ffef9e' : '#ffe873';
        g.fill();
      }
      g.strokeStyle = 'rgba(255,255,255,0.8)';
      g.lineWidth = r * 0.03;
      g.beginPath(); g.ellipse(0, 0, r * 0.94, r * 0.68, 0, 0, Math.PI * 2); g.stroke();
      g.restore();
    },
  },

  pear: {
    radius: 1.0,
    juice: '#e8e26a',
    juiceLight: '#faf7bd',
    sfx: 'fruit_pear',
    drawWhole(g, r, t) {
      // gourd silhouette
      g.beginPath();
      g.moveTo(0, -r * 0.98);
      g.bezierCurveTo(-r * 0.3, -r * 0.98, -r * 0.34, -r * 0.6, -r * 0.4, -r * 0.34);
      g.bezierCurveTo(-r * 0.5, r * 0.1, -r * 0.95, r * 0.2, -r * 0.88, r * 0.52);
      g.bezierCurveTo(-r * 0.78, r * 0.96, r * 0.78, r * 0.96, r * 0.88, r * 0.52);
      g.bezierCurveTo(r * 0.95, r * 0.2, r * 0.5, r * 0.1, r * 0.4, -r * 0.34);
      g.bezierCurveTo(r * 0.34, -r * 0.6, r * 0.3, -r * 0.98, 0, -r * 0.98);
      g.closePath();
      const gr = sphereGradient(g, 0, 0, r, '#f3f391', '#c8d94e', '#8aa32a');
      g.fillStyle = gr; g.fill();
      // red blush
      g.save(); g.clip();
      const blush = g.createRadialGradient(r * 0.35, r * 0.3, r * 0.05, r * 0.35, r * 0.3, r * 0.6);
      blush.addColorStop(0, 'rgba(230,110,70,0.55)');
      blush.addColorStop(1, 'rgba(230,110,70,0)');
      g.fillStyle = blush;
      g.beginPath(); g.arc(r * 0.35, r * 0.3, r * 0.6, 0, Math.PI * 2); g.fill();
      // speckles
      const rand = rng(33);
      g.fillStyle = 'rgba(140,140,60,0.35)';
      for (let i = 0; i < 24; i++) {
        const a = rand() * Math.PI * 2, rr = Math.sqrt(rand()) * r * 0.8;
        g.beginPath(); g.arc(Math.cos(a) * rr, Math.sin(a) * rr * 1.05, r * 0.02, 0, Math.PI * 2); g.fill();
      }
      g.restore();
      glossHighlight(g, -r * 0.26, -r * 0.4, r * 0.24, r * 0.16, -0.5, 0.7);
      glossHighlight(g, -r * 0.3, r * 0.4, r * 0.2, r * 0.1, -0.4, 0.4);
      drawStem(g, 0, -r * 0.96, r * 0.46, 0.12, r * 0.12);
      drawLeaf(g, r * 0.12, -r * 1.3, r * 0.58, -1.05, '#63b92e', '#3f8f1d');
    },
    drawHalf(g, r, t) {
      g.beginPath();
      g.moveTo(0, -r * 0.98);
      g.bezierCurveTo(-r * 0.3, -r * 0.98, -r * 0.34, -r * 0.6, -r * 0.4, -r * 0.34);
      g.bezierCurveTo(-r * 0.5, r * 0.1, -r * 0.95, r * 0.2, -r * 0.88, r * 0.52);
      g.bezierCurveTo(-r * 0.78, r * 0.96, r * 0.78, r * 0.96, r * 0.88, r * 0.52);
      g.bezierCurveTo(r * 0.95, r * 0.2, r * 0.5, r * 0.1, r * 0.4, -r * 0.34);
      g.bezierCurveTo(r * 0.34, -r * 0.6, r * 0.3, -r * 0.98, 0, -r * 0.98);
      g.closePath();
      g.fillStyle = '#c8d94e'; g.fill();
      g.save(); g.clip();
      const fleshGr = g.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 0.95);
      fleshGr.addColorStop(0, '#fffbe4');
      fleshGr.addColorStop(1, '#f5ecc3');
      g.fillStyle = fleshGr;
      g.beginPath(); g.ellipse(0, r * 0.05, r * 0.86, r * 0.9, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(215,200,140,0.85)';
      g.beginPath(); g.ellipse(0, -r * 0.1, r * 0.16, r * 0.3, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#5d3617';
      for (const sy of [-r * 0.2, r * 0.02]) {
        g.beginPath();
        g.ellipse(0, sy, r * 0.045, r * 0.09, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    },
  },

  plum: {
    radius: 0.9,
    juice: '#8d38c9',
    juiceLight: '#d9a6f2',
    sfx: 'fruit_plum',
    drawWhole(g, r, t) {
      g.save();
      g.scale(1, 0.94);
      g.beginPath();
      g.ellipse(0, 0, r, r * 0.96, 0, 0, Math.PI * 2);
      const gr = sphereGradient(g, 0, 0, r, '#c88ae0', '#8d38c9', '#4c1a70');
      g.fillStyle = gr; g.fill();
      g.save(); g.clip();
      // vertical crease
      g.strokeStyle = 'rgba(60,15,95,0.5)';
      g.lineWidth = r * 0.06;
      g.beginPath();
      g.moveTo(-r * 0.05, -r * 0.9);
      g.quadraticCurveTo(-r * 0.34, 0, -r * 0.05, r * 0.9);
      g.stroke();
      // dusty bloom
      const bloom = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.05, -r * 0.1, -r * 0.1, r * 1.05);
      bloom.addColorStop(0, 'rgba(220,200,240,0.32)');
      bloom.addColorStop(0.6, 'rgba(220,200,240,0.08)');
      bloom.addColorStop(1, 'rgba(220,200,240,0)');
      g.fillStyle = bloom;
      g.fillRect(-r, -r, r * 2, r * 2);
      g.restore();
      glossHighlight(g, -r * 0.32, -r * 0.36, r * 0.3, r * 0.18, -0.6, 0.85);
      g.restore();
      drawStem(g, 0, -r * 0.86, r * 0.42, -0.1, r * 0.13);
      drawLeaf(g, r * 0.1, -r * 1.2, r * 0.56, -0.95, '#54a02c', '#38731b');
    },
    drawHalf(g, r, t) {
      g.beginPath();
      g.ellipse(0, 0, r, r * 0.92, 0, 0, Math.PI * 2);
      g.fillStyle = '#5c2486'; g.fill();
      g.save(); g.clip();
      const fleshGr = g.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 0.9);
      fleshGr.addColorStop(0, '#ffdf8e');
      fleshGr.addColorStop(0.7, '#f4b04e');
      fleshGr.addColorStop(1, '#d9822b');
      g.fillStyle = fleshGr;
      g.beginPath(); g.arc(0, 0, r * 0.9, 0, Math.PI * 2); g.fill();
      // pit
      const pit = g.createRadialGradient(-r * 0.05, -r * 0.06, r * 0.03, 0, 0, r * 0.26);
      pit.addColorStop(0, '#c99a5e');
      pit.addColorStop(1, '#8a5a26');
      g.fillStyle = pit;
      g.beginPath(); g.ellipse(0, 0, r * 0.24, r * 0.3, 0.2, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(90,50,15,0.55)';
      g.lineWidth = r * 0.025;
      g.beginPath(); g.ellipse(0, 0, r * 0.17, r * 0.22, 0.2, 0, Math.PI * 2); g.stroke();
      g.restore();
    },
  },

  cherry: {
    radius: 1.02,
    juice: '#d81f3d',
    juiceLight: '#ff8fa2',
    sfx: 'fruit_cherry',
    drawWhole(g, r, t) {
      const cherry = (cx, cy, cr) => {
        g.beginPath();
        g.arc(cx, cy, cr, 0, Math.PI * 2);
        g.fillStyle = sphereGradient(g, cx, cy, cr, '#ff7d8e', '#e02646', '#8f0c22');
        g.fill();
        glossHighlight(g, cx - cr * 0.32, cy - cr * 0.36, cr * 0.3, cr * 0.17, -0.6, 0.9);
        glossHighlight(g, cx + cr * 0.3, cy + cr * 0.32, cr * 0.16, cr * 0.09, -0.3, 0.35);
        // top dimple
        g.fillStyle = 'rgba(110,10,30,0.4)';
        g.beginPath(); g.ellipse(cx, cy - cr * 0.88, cr * 0.2, cr * 0.08, 0, 0, Math.PI * 2); g.fill();
      };
      cherry(-r * 0.52, r * 0.34, r * 0.62);
      cherry(r * 0.5, r * 0.4, r * 0.58);
      // joined stems
      g.lineCap = 'round';
      g.strokeStyle = '#5d3617';
      g.lineWidth = r * 0.09;
      g.beginPath();
      g.moveTo(-r * 0.52, r * 0.34 - r * 0.56);
      g.quadraticCurveTo(-r * 0.28, -r * 0.72, r * 0.02, -r * 1.0);
      g.moveTo(r * 0.5, r * 0.4 - r * 0.52);
      g.quadraticCurveTo(r * 0.3, -r * 0.66, r * 0.02, -r * 1.0);
      g.stroke();
      g.strokeStyle = '#7a4a21';
      g.lineWidth = r * 0.05;
      g.stroke();
      drawLeaf(g, r * 0.06, -r * 1.02, r * 0.5, -0.8, '#63b92e', '#3f8f1d');
    },
    drawHalf(g, r, t) {
      // cut one cherry
      const cr = r * 0.66;
      g.save();
      g.translate(-r * 0.1, r * 0.1);
      g.beginPath(); g.arc(0, 0, cr, 0, Math.PI * 2);
      g.fillStyle = '#b0122c'; g.fill();
      g.save(); g.clip();
      const fleshGr = g.createRadialGradient(0, 0, cr * 0.1, 0, 0, cr * 0.92);
      fleshGr.addColorStop(0, '#ffb3ae');
      fleshGr.addColorStop(0.65, '#f2607a');
      fleshGr.addColorStop(1, '#c81f3f');
      g.fillStyle = fleshGr;
      g.beginPath(); g.arc(0, 0, cr * 0.92, 0, Math.PI * 2); g.fill();
      // juice streaks
      g.strokeStyle = 'rgba(255,200,190,0.5)';
      g.lineWidth = cr * 0.06;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.4;
        g.beginPath();
        g.moveTo(Math.cos(a) * cr * 0.3, Math.sin(a) * cr * 0.3);
        g.lineTo(Math.cos(a) * cr * 0.8, Math.sin(a) * cr * 0.8);
        g.stroke();
      }
      // pit
      const pit = g.createRadialGradient(-cr * 0.08, -cr * 0.08, cr * 0.04, 0, 0, cr * 0.3);
      pit.addColorStop(0, '#d8b184');
      pit.addColorStop(1, '#96672f');
      g.fillStyle = pit;
      g.beginPath(); g.arc(0, 0, cr * 0.3, 0, Math.PI * 2); g.fill();
      g.restore();
      g.restore();
    },
  },

  strawberry: {
    radius: 0.86,
    juice: '#ff2d55',
    juiceLight: '#ff9db4',
    sfx: 'fruit_strawberry',
    drawWhole(g, r, t) {
      // plump berry: wide shoulders, rounded point
      g.beginPath();
      g.moveTo(-r * 0.92, -r * 0.4);
      g.bezierCurveTo(-r * 0.98, -r * 0.86, r * 0.98, -r * 0.86, r * 0.92, -r * 0.4);
      g.bezierCurveTo(r * 0.86, r * 0.18, r * 0.34, r * 0.86, 0, r * 0.98);
      g.bezierCurveTo(-r * 0.34, r * 0.86, -r * 0.86, r * 0.18, -r * 0.92, -r * 0.4);
      g.closePath();
      const gr = sphereGradient(g, 0, 0, r * 1.05, '#ff8ba0', '#f4284e', '#a80d2b');
      g.fillStyle = gr; g.fill();
      // seed flecks
      g.save(); g.clip();
      const rand = rng(55);
      for (let i = 0; i < 26; i++) {
        const a = rand() * Math.PI * 2, rr = Math.sqrt(rand());
        const x = Math.cos(a) * rr * r * 0.72, y = Math.sin(a) * rr * r * 0.8 - r * 0.05;
        g.fillStyle = 'rgba(255,230,120,0.95)';
        g.beginPath();
        g.ellipse(x, y, r * 0.035, r * 0.05, a, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = 'rgba(180,120,30,0.35)';
        g.beginPath();
        g.ellipse(x, y + r * 0.018, r * 0.038, r * 0.016, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
      glossHighlight(g, -r * 0.3, -r * 0.32, r * 0.26, r * 0.15, -0.5, 0.7);
      // leafy calyx
      g.save();
      g.translate(0, -r * 0.52);
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i - 2.5) * 0.5;
        g.save();
        g.rotate(a + Math.PI / 2);
        drawLeaf(g, 0, 0, r * 0.44, 0, '#5db83a', '#3f8f1d', false, i % 2 === 0);
        g.restore();
      }
      g.fillStyle = '#4e8f22';
      g.beginPath(); g.arc(0, -r * 0.02, r * 0.12, 0, Math.PI * 2); g.fill();
      g.restore();
      drawStem(g, 0, -r * 0.6, r * 0.3, 0.05, r * 0.09);
    },
    drawHalf(g, r, t) {
      g.beginPath();
      g.moveTo(-r * 0.92, -r * 0.4);
      g.bezierCurveTo(-r * 0.98, -r * 0.86, r * 0.98, -r * 0.86, r * 0.92, -r * 0.4);
      g.bezierCurveTo(r * 0.86, r * 0.18, r * 0.34, r * 0.86, 0, r * 0.98);
      g.bezierCurveTo(-r * 0.34, r * 0.86, -r * 0.86, r * 0.18, -r * 0.92, -r * 0.4);
      g.closePath();
      g.fillStyle = '#d81a40'; g.fill();
      g.save(); g.clip();
      const fleshGr = g.createRadialGradient(0, r * 0.05, r * 0.1, 0, 0, r * 1.0);
      fleshGr.addColorStop(0, '#ffe9ec');
      fleshGr.addColorStop(0.55, '#ffb9c6');
      fleshGr.addColorStop(1, '#ff7f95');
      g.fillStyle = fleshGr;
      g.fillRect(-r, -r, r * 2, r * 2.2);
      // white core streaks
      g.strokeStyle = 'rgba(255,255,255,0.85)';
      g.lineWidth = r * 0.05;
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (i - 3) * 0.42;
        g.beginPath();
        g.moveTo(Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16);
        g.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
        g.stroke();
      }
      g.restore();
    },
  },

  banana: {
    radius: 1.0,
    juice: '#ffe23e',
    juiceLight: '#fff7b0',
    sfx: 'fruit_banana',
    drawWhole(g, r, t) {
      // crescent body drawn along an arc
      const drawBan = (scale, colMain, colLight, colDark) => {
        g.save();
        g.scale(scale, scale);
        g.beginPath();
        g.moveTo(-r * 0.95, -r * 0.28);
        g.bezierCurveTo(-r * 0.9, r * 0.5, r * 0.9, r * 0.5, r * 0.95, -r * 0.28);
        g.bezierCurveTo(r * 1.05, -r * 0.2, r * 1.02, -r * 0.05, r * 0.9, -r * 0.02);
        g.bezierCurveTo(r * 0.8, r * 0.32, -r * 0.8, r * 0.32, -r * 0.9, -r * 0.02);
        g.bezierCurveTo(-r * 1.02, -r * 0.05, -r * 1.05, -r * 0.2, -r * 0.95, -r * 0.28);
        g.closePath();
        const gr = g.createLinearGradient(0, -r * 0.3, 0, r * 0.42);
        gr.addColorStop(0, colLight);
        gr.addColorStop(0.55, colMain);
        gr.addColorStop(1, colDark);
        g.fillStyle = gr;
        g.fill();
        // ridge lines
        g.strokeStyle = 'rgba(150,110,10,0.4)';
        g.lineWidth = r * 0.025;
        for (const k of [0.35, 0.62]) {
          g.beginPath();
          g.moveTo(-r * 0.88, r * (0.32 - k * 0.72));
          g.quadraticCurveTo(0, r * (0.42 - k * 0.5), r * 0.88, r * (0.32 - k * 0.72));
          g.stroke();
        }
        // brown tips
        g.fillStyle = '#7a5a10';
        g.beginPath(); g.ellipse(-r * 0.97, -r * 0.2, r * 0.09, r * 0.13, 0.5, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(r * 0.97, -r * 0.2, r * 0.09, r * 0.13, -0.5, 0, Math.PI * 2); g.fill();
        // stem cap
        g.fillStyle = '#8a6a1a';
        g.save();
        g.translate(-r * 1.0, -r * 0.24);
        g.rotate(-0.5);
        g.fillRect(-r * 0.07, -r * 0.12, r * 0.14, r * 0.24);
        g.restore();
        g.restore();
      };
      drawBan(1.0, '#ffd91f', '#fff19a', '#d8a411');
      specularStreak(g, [[-r * 0.55, r * 0.02], [0, r * 0.1], [r * 0.5, r * 0.0]], r * 0.1, 0.55);
    },
    drawHalf(g, r, t) {
      // cross-section disc
      g.beginPath();
      g.arc(0, 0, r * 0.6, 0, Math.PI * 2);
      g.fillStyle = '#d8a411'; g.fill();
      g.save(); g.clip();
      g.fillStyle = '#fdf7dc';
      g.beginPath(); g.arc(0, 0, r * 0.52, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(220,200,140,0.8)';
      g.lineWidth = r * 0.03;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        g.beginPath();
        g.moveTo(Math.cos(a) * r * 0.12, Math.sin(a) * r * 0.12);
        g.lineTo(Math.cos(a) * r * 0.44, Math.sin(a) * r * 0.44);
        g.stroke();
      }
      g.fillStyle = '#7a5a10';
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.5;
        g.beginPath();
        g.ellipse(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3, r * 0.028, r * 0.05, a, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    },
  },
};

/** Fallback sliced-face when a fruit has no half art. */
export function getFruit(id) {
  return FRUITS[id] || FRUITS.apple;
}

/* ---------- bomb ---------- */

export const BOMB = {
  radius: 1.0,
  sfx: null,
  drawWhole(g, r, t) {
    // glossy black sphere
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2);
    const gr = g.createRadialGradient(-r * 0.3, -r * 0.36, r * 0.08, 0, 0, r * 1.06);
    gr.addColorStop(0, '#6a6f7a');
    gr.addColorStop(0.35, '#2e323c');
    gr.addColorStop(1, '#0d0f14');
    g.fillStyle = gr; g.fill();
    // big gloss + rim reflections
    glossHighlight(g, -r * 0.34, -r * 0.36, r * 0.34, r * 0.22, -0.6, 0.9);
    glossHighlight(g, r * 0.3, r * 0.34, r * 0.18, r * 0.1, -0.3, 0.35);
    g.strokeStyle = 'rgba(140,150,170,0.35)';
    g.lineWidth = r * 0.05;
    g.beginPath(); g.arc(0, 0, r * 0.94, Math.PI * 0.15, Math.PI * 0.55); g.stroke();
    // cap
    g.fillStyle = '#4a4f5a';
    roundCapPath(g, r * 0.34);
    g.fill();
    g.fillStyle = '#6a707c';
    g.fillRect(-r * 0.34, -r * 1.3, r * 0.68, r * 0.1);
    // fuse
    g.strokeStyle = '#c9a15e';
    g.lineWidth = r * 0.09;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, -r * 1.28);
    g.bezierCurveTo(r * 0.28, -r * 1.5, r * 0.05, -r * 1.66, r * 0.3, -r * 1.82);
    g.stroke();
    // spark (flicker)
    const fx = r * 0.3, fy = -r * 1.82;
    const fl = 0.7 + Math.sin(t * 22) * 0.3;
    const spark = g.createRadialGradient(fx, fy, 1, fx, fy, r * 0.3 * fl);
    spark.addColorStop(0, '#ffffff');
    spark.addColorStop(0.3, '#ffe66e');
    spark.addColorStop(0.7, 'rgba(255,120,20,0.55)');
    spark.addColorStop(1, 'rgba(255,120,20,0)');
    g.fillStyle = spark;
    g.beginPath(); g.arc(fx, fy, r * 0.3 * fl, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(fx, fy, r * 0.07 * fl, 0, Math.PI * 2); g.fill();
  },
  drawHalf(g, r, t) { BOMB.drawWhole(g, r, t); },
};

function roundCapPath(g, r) {
  g.beginPath();
  g.moveTo(-r, -r * 1.3);
  g.lineTo(r, -r * 1.3);
  g.lineTo(r * 0.8, -r * 0.86);
  g.quadraticCurveTo(0, -r * 0.6, -r * 0.8, -r * 0.86);
  g.closePath();
}
