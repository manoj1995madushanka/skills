// free-stickman draw kit: fine, slightly irregular B1-style ink on transparency, drawn in code.
// Import in a project's tools/draw-art.mjs:  import * as K from '<skill>/kit/draw-kit.mjs'; K.setOut(dir)
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
export const SK = process.env.STICKMAN_SKILL_DIR || path.join(os.homedir(), '.claude/skills/directing-stickman-videos');
const require = createRequire(path.join(fs.realpathSync(SK), 'package.json'));
const {createCanvas} = require('@napi-rs/canvas');
let OUT = path.resolve('art');
export function setOut(dir) { OUT = path.resolve(dir); fs.mkdirSync(OUT, {recursive: true}); }
export function setSeed(n) { seed = n; }
export const INK = '#1f1f22', RED = '#E5483B', GREEN = '#3FA34D', YEL = '#F2C230', NAVY = '#2B3A55', PAPER = '#FFFFFF';
const S = 2; // supersample
let seed = 7;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;

export function canvas(w, h) { const c = createCanvas(w * S, h * S); const ctx = c.getContext('2d'); ctx.scale(S, S); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; return [c, ctx]; }
export function save(c, name) { fs.writeFileSync(path.join(OUT, name), c.toBuffer('image/png')); console.log('wrote', name); }

// Hand-drawn polyline through points, using smooth curves and tiny jitter.
export function pen(ctx, pts, {w = 3, color = INK, j = 0.7, close = false, fill = null} = {}) {
  if (close) return poly(ctx, pts, {w, color, j, fill});
  const p = pts.map(([x, y]) => [x + rnd() * j, y + rnd() * j]);
  ctx.beginPath(); ctx.moveTo(...p[0]);
  if (p.length === 2) ctx.lineTo(...p[1]);
  for (let i = 1; i < p.length - 1; i++) { const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2; ctx.quadraticCurveTo(p[i][0], p[i][1], i === p.length - 2 ? p[i + 1][0] : mx, i === p.length - 2 ? p[i + 1][1] : my); }
  if (close) ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
}
// Closed shape: straight edges subdivided with slight hand wobble.
export function poly(ctx, pts, {w = 3, color = INK, j = 0.7, fill = null} = {}) {
  const out = [];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 25));
    for (let k = 0; k < n; k++) { const t = k / n; out.push([a[0] + (b[0] - a[0]) * t + (k ? rnd() * j : 0), a[1] + (b[1] - a[1]) * t + (k ? rnd() * j : 0)]); } }
  ctx.beginPath(); ctx.moveTo(...out[0]); for (const q of out.slice(1)) ctx.lineTo(...q); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
}
// Quadratic bend between two points (bend = perpendicular offset)
export function bendPts(a, b, bend = 0, n = 6) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return Array.from({length: n + 1}, (_, i) => { const t = i / n, k = 4 * t * (1 - t) * bend; return [a[0] + dx * t + nx * k, a[1] + dy * t + ny * k]; });
}
export function limb(ctx, a, m, b, w = 3) { pen(ctx, [...bendPts(a, m, 2, 4), ...bendPts(m, b, -2, 4).slice(1)], {w}); }
export function oval(ctx, cx, cy, rx, ry, {w = 2.6, fill = PAPER, color = INK, rot = 0, wob = 0.5} = {}) {
  const pts = Array.from({length: 49}, (_, i) => { const a = i / 48 * Math.PI * 2; const r = 1 + rnd() * wob * 0.04; const x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r; return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]; });
  ctx.beginPath(); ctx.moveTo(...pts[0]); for (const q of pts.slice(1)) ctx.lineTo(...q); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
}
export function dot(ctx, cx, cy, rx, ry, rot = 0, color = INK) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); ctx.restore(); }

// Stick figure. Coordinates in a 400x560 box. dir = +1 faces right, -1 faces left.
export function figure(ctx, f) {
  const {head: [hx, hy], r = 40, dir = 1, neck, hip, arms, legs, face} = f;
  // legs first (behind), feet as small ovals
  for (const [h, k, ft, rot] of legs) { limb(ctx, h, k, ft, 3.1); oval(ctx, ft[0] + dir * 9, ft[1] + 1, 14, 6, {rot: rot ?? 0, w: 2.6}); }
  // torso: single fine line neck->hip with gentle curve
  pen(ctx, bendPts(neck, hip, f.torsoBend ?? 3, 8), {w: 3.1});
  for (const arm of arms.filter(a => a.behind)) { limb(ctx, arm.s, arm.e, arm.h, 3); oval(ctx, ...arm.h, 7, 6, {w: 2.4}); }
  // head: white, irregular outline
  oval(ctx, hx, hy, r, r * 1.02, {w: 3.1, wob: 0.9, rot: 0.3});
  // two curved hair tufts on top
  const tx = hx - dir * 6, ty = hy - r + 2;
  pen(ctx, [[tx - 6, ty + 2], [tx - 10, ty - 12], [tx - 4, ty - 22]], {w: 2.6});
  pen(ctx, [[tx + 4, ty + 1], [tx + 4, ty - 13], [tx + 12, ty - 20]], {w: 2.6});
  face(ctx, hx, hy, r, dir);
  for (const arm of arms.filter(a => !a.behind)) { limb(ctx, arm.s, arm.e, arm.h, 3); if (!arm.noHand) oval(ctx, ...arm.h, 7, 6, {w: 2.4}); }
}

// ---------- faces ----------
export const faces = {
  puzzled(ctx, hx, hy, r, dir) {
    const ex = hx + dir * 10;
    dot(ctx, ex - 7, hy - 4, 4.2, 6.8); dot(ctx, ex + 8, hy - 2, 4.2, 6.8);
    pen(ctx, [[ex - 14, hy - 17], [ex - 8, hy - 25], [ex - 1, hy - 22]], {w: 2.6}); // raised arch
    pen(ctx, [[ex + 2, hy - 15], [ex + 10, hy - 13], [ex + 16, hy - 10]], {w: 2.6}); // pinched
    pen(ctx, [[ex - 6, hy + 19], [ex, hy + 17], [ex + 5, hy + 20], [ex + 12, hy + 15]], {w: 2.5}); // skewed squiggle
  },
  shocked(ctx, hx, hy, r, dir) {
    const ex = hx + dir * 8;
    oval(ctx, ex - 9, hy - 5, 6, 9, {w: 2.2}); oval(ctx, ex + 9, hy - 5, 6, 9, {w: 2.2});
    dot(ctx, ex - 8 + dir * 2, hy - 4, 3, 4.4); dot(ctx, ex + 10 + dir * 2, hy - 4, 3, 4.4);
    pen(ctx, [[ex - 17, hy - 21], [ex - 10, hy - 29], [ex - 3, hy - 24]], {w: 2.6});
    pen(ctx, [[ex + 3, hy - 24], [ex + 10, hy - 30], [ex + 17, hy - 22]], {w: 2.6});
    oval(ctx, ex, hy + 20, 8, 10.5, {w: 2.5, fill: '#3a2a2a'});
  },
};

Object.assign(faces, {
  determined(ctx, hx, hy, r, dir) { const ex = hx + dir * 12;
    dot(ctx, ex - 7, hy - 3, 4, 6.4); dot(ctx, ex + 8, hy - 3, 4, 6.4);
    pen(ctx, [[ex - 14, hy - 17], [ex - 2, hy - 15]], {w: 2.6}); pen(ctx, [[ex + 3, hy - 15], [ex + 15, hy - 18]], {w: 2.6});
    pen(ctx, [[ex - 9, hy + 14], [ex, hy + 21], [ex + 11, hy + 14]], {w: 2.6}); },
  curious(ctx, hx, hy, r, dir) { const ex = hx + dir * 11;
    dot(ctx, ex - 8, hy - 3, 4.2, 6.8); dot(ctx, ex + 7, hy - 3, 4.2, 6.8);
    pen(ctx, [[ex - 15, hy - 21], [ex - 8, hy - 28], [ex - 1, hy - 23]], {w: 2.6}); pen(ctx, [[ex + 2, hy - 17], [ex + 13, hy - 17]], {w: 2.6});
    oval(ctx, ex, hy + 18, 4, 5, {w: 2.3}); },
  annoyed(ctx, hx, hy, r, dir) { const ex = hx + dir * 10;
    oval(ctx, ex - 8, hy - 2, 5, 6.5, {w: 2}); oval(ctx, ex + 8, hy - 2, 5, 6.5, {w: 2});
    dot(ctx, ex - 8, hy + 1, 3, 3.6); dot(ctx, ex + 8, hy + 1, 3, 3.6);
    pen(ctx, [[ex - 16, hy - 6], [ex - 1, hy - 4]], {w: 2.4}); pen(ctx, [[ex + 1, hy - 4], [ex + 16, hy - 6]], {w: 2.4}); // heavy lids
    pen(ctx, [[ex - 15, hy - 19], [ex - 2, hy - 13]], {w: 2.7}); pen(ctx, [[ex + 2, hy - 13], [ex + 15, hy - 19]], {w: 2.7});
    pen(ctx, [[ex - 9, hy + 21], [ex, hy + 18], [ex + 10, hy + 21]], {w: 2.6}); },
  uneasy(ctx, hx, hy, r, dir) { const ex = hx + dir * 12;
    dot(ctx, ex - 7, hy + 1, 4, 6.4); dot(ctx, ex + 8, hy + 1, 4, 6.4);
    pen(ctx, [[ex - 14, hy - 12], [ex - 3, hy - 17]], {w: 2.5}); pen(ctx, [[ex + 3, hy - 17], [ex + 14, hy - 12]], {w: 2.5});
    pen(ctx, [[ex - 10, hy + 20], [ex - 4, hy + 17], [ex + 2, hy + 21], [ex + 8, hy + 17], [ex + 12, hy + 20]], {w: 2.4});
    oval(ctx, hx - dir * 30, hy - 18, 3.4, 5.2, {w: 1.7, fill: '#BFDDF2'}); },
  shrug(ctx, hx, hy, r, dir) { const ex = hx;
    dot(ctx, ex - 9, hy - 3, 4, 6.4); dot(ctx, ex + 9, hy - 3, 4, 6.4);
    pen(ctx, [[ex - 18, hy - 22], [ex - 10, hy - 28], [ex - 3, hy - 24]], {w: 2.6}); pen(ctx, [[ex + 3, hy - 24], [ex + 10, hy - 28], [ex + 18, hy - 22]], {w: 2.6});
    pen(ctx, [[ex - 10, hy + 19], [ex, hy + 16], [ex + 10, hy + 12]], {w: 2.6}); },
  thinking(ctx, hx, hy, r, dir) { const ex = hx + dir * 8;
    dot(ctx, ex - 5, hy - 9, 4, 6.4); dot(ctx, ex + 10, hy - 9, 4, 6.4);
    pen(ctx, [[ex - 12, hy - 24], [ex - 2, hy - 27]], {w: 2.5}); pen(ctx, [[ex + 4, hy - 28], [ex + 16, hy - 22]], {w: 2.5});
    pen(ctx, [[ex - 2, hy + 18], [ex + 8, hy + 16], [ex + 14, hy + 18]], {w: 2.5}); },
  joy(ctx, hx, hy, r, dir) { const ex = hx;
    pen(ctx, [[ex - 15, hy - 4], [ex - 9, hy - 10], [ex - 3, hy - 4]], {w: 2.8}); pen(ctx, [[ex + 3, hy - 4], [ex + 9, hy - 10], [ex + 15, hy - 4]], {w: 2.8});
    pen(ctx, [[ex - 16, hy - 20], [ex - 6, hy - 24]], {w: 2.4}); pen(ctx, [[ex + 6, hy - 24], [ex + 16, hy - 20]], {w: 2.4});
    ctx.beginPath(); ctx.moveTo(ex - 15, hy + 9); ctx.quadraticCurveTo(ex, hy + 34, ex + 15, hy + 9); ctx.closePath(); ctx.fillStyle = '#3a2a2a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke(); },
});
export function noteShape(ctx, cx, cy, w, h, rot) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
  pen(ctx, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], {w: 2.2, close: true, fill: '#CFE8C9', j: 0.3});
  oval(ctx, 0, 0, h * 0.22, h * 0.22, {w: 1.8, fill: '#CFE8C9'}); ctx.restore(); }
export function paperShape(ctx, cx, cy, w, h, rot) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
  pen(ctx, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], {w: 2.2, close: true, fill: '#FFF7D6', j: 0.3});
  for (let i = 0; i < 3; i++) pen(ctx, [[-w / 2 + 6, -h / 2 + 10 + i * 9], [w / 2 - 8 - i * 5, -h / 2 + 10 + i * 9]], {w: 1.4, color: '#8a8a8a'}); ctx.restore(); }

export function phoneFrame(ctx) { pen(ctx, [[14, 10], [146, 10], [150, 262], [10, 262]], {w: 3, close: true, fill: '#FBFBF9', j: 0.5}); pen(ctx, [[24, 28], [136, 28], [136, 236], [24, 236]], {w: 2, close: true, fill: '#FFFFFF', j: 0.3}); dot(ctx, 80, 249, 4, 4); }
