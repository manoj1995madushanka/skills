// Stock asset library from the CAP-theorem film. Usage: node library.mjs OUT_DIR [name ...]
// Writes every stock pose/prop (or only the named files, e.g. p7-shrug check cross) into OUT_DIR.
import {INK, RED, GREEN, YEL, NAVY, PAPER, rnd, setOut, setSeed, canvas, pen, poly, bendPts, limb, oval, dot, figure, faces, noteShape, paperShape, phoneFrame} from './draw-kit.mjs';
import * as K from './draw-kit.mjs';
const [outDir, ...only] = process.argv.slice(2);
if (!outDir) { console.error('usage: node library.mjs OUT_DIR [name ...]'); process.exit(2); }
setOut(outDir);
const want = n => !only.length || only.includes(n.replace(/\.png$/, ''));
const save = (c, name) => { if (want(name)) K.save(c, name); };
// ---------- P1: puzzled, looks at phone held up in front hand, scratches head ----------
{
  const [c, ctx] = canvas(400, 560); setSeed(11);
  const phone = () => { // small phone held by front hand (screen faces him: show its back edge three-quarter)
    ctx.save(); ctx.translate(292, 168); ctx.rotate(-0.28);
    pen(ctx, [[-16, -32], [16, -32], [18, 32], [-14, 32]], {w: 2.8, close: true, fill: '#F7F7F4', j: 0.4});
    pen(ctx, [[-10, -24], [11, -24], [12, 22], [-9, 22]], {w: 1.6, close: true, fill: '#DDE7EE', j: 0.3});
    dot(ctx, 1, 27, 2.2, 2.2); ctx.restore();
  };
  phone();
  figure(ctx, {
    head: [222, 128], r: 42, dir: 1, neck: [210, 170], hip: [196, 352], torsoBend: -4,
    arms: [
      {s: [207, 212], e: [262, 268], h: [280, 196]},           // front arm up to phone
      {s: [205, 210], e: [138, 196], h: [178, 112], behind: true}, // scratching back of head
    ],
    legs: [[[196, 352], [168, 444], [146, 532], 0.05], [[196, 352], [228, 446], [250, 532], 0]],
    face: faces.puzzled,
  });
  // thumb wrapping the phone edge (contact)
  pen(ctx, [[276, 190], [284, 184]], {w: 2.4});
  save(c, 'p1-puzzled.png');
}

// ---------- P2: shocked recoil, leaning back, hands up, sweat ----------
{
  const [c, ctx] = canvas(400, 560); setSeed(23);
  figure(ctx, {
    head: [150, 132], r: 42, dir: 1, neck: [166, 175], hip: [206, 352], torsoBend: 6,
    arms: [
      {s: [176, 214], e: [236, 196], h: [276, 142]},
      {s: [178, 218], e: [232, 240], h: [282, 214]},
    ],
    legs: [[[206, 352], [258, 438], [304, 530], 0.08], [[206, 352], [168, 446], [118, 532], -0.05]],
    face: faces.shocked,
  });
  // sweat drops + shock ticks
  for (const [x, y] of [[96, 102], [86, 128]]) oval(ctx, x, y, 3.6, 5.6, {w: 1.8, fill: '#BFDDF2'});
  for (const [a, b] of [[[196, 72], [206, 58]], [[212, 84], [228, 76]], [[180, 66], [182, 50]]]) pen(ctx, [a, b], {w: 2.4});
  save(c, 'p2-shocked.png');
}

// ---------- props ----------
{ // ATM
  const [c, ctx] = canvas(260, 400); setSeed(31);
  pen(ctx, [[30, 40], [230, 40], [234, 390], [26, 390]], {w: 3, close: true, fill: '#FBFBF9', j: 0.6});
  pen(ctx, [[30, 40], [230, 40], [230, 74], [30, 74]], {w: 2.6, close: true, fill: RED, j: 0.4});
  pen(ctx, [[56, 96], [204, 96], [206, 196], [54, 196]], {w: 2.6, close: true, fill: '#E8F0F5', j: 0.4}); // screen
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) pen(ctx, [[70 + k * 30, 222 + r * 24], [90 + k * 30, 222 + r * 24], [90 + k * 30, 238 + r * 24], [70 + k * 30, 238 + r * 24]], {w: 1.8, close: true, fill: '#FFFFFF', j: 0.3});
  pen(ctx, [[172, 226], [208, 226]], {w: 3}); // card slot
  pen(ctx, [[62, 320], [198, 320], [198, 336], [62, 336]], {w: 2.4, close: true, fill: '#3a3a3d', j: 0.3}); // cash slot
  pen(ctx, [[20, 390], [240, 390]], {w: 2.4});
  save(c, 'atm.png');
}
function server(name, s) {
  const [c, ctx] = canvas(220, 320); setSeed(s);
  pen(ctx, [[24, 20], [196, 20], [198, 302], [22, 302]], {w: 3, close: true, fill: '#FBFBF9', j: 0.6});
  for (let i = 0; i < 4; i++) {
    const y = 38 + i * 64;
    pen(ctx, [[40, y], [180, y], [180, y + 48], [40, y + 48]], {w: 2.3, close: true, fill: '#F1F2F0', j: 0.4});
    dot(ctx, 58, y + 24, 5.5, 5.5, 0, GREEN);
    for (let k = 0; k < 5; k++) pen(ctx, [[96 + k * 15, y + 14], [96 + k * 15, y + 34]], {w: 1.8, color: '#55585c'});
  }
  pen(ctx, [[36, 302], [36, 314]], {w: 3}); pen(ctx, [[184, 302], [184, 314]], {w: 3});
  save(c, name);
}
server('server-a.png', 41); server('server-b.png', 43);
{ // small phone icon (screen facing viewer)
  const [c, ctx] = canvas(90, 150); setSeed(51);
  pen(ctx, [[14, 10], [76, 10], [78, 140], [12, 140]], {w: 3, close: true, fill: '#FBFBF9', j: 0.5});
  pen(ctx, [[22, 24], [68, 24], [68, 118], [22, 118]], {w: 2, close: true, fill: '#E8F0F5', j: 0.3});
  dot(ctx, 45, 130, 3.5, 3.5);
  save(c, 'phone-icon.png');
}
{ // small ATM icon
  const [c, ctx] = canvas(90, 150); setSeed(53);
  pen(ctx, [[10, 12], [80, 12], [82, 140], [8, 140]], {w: 3, close: true, fill: '#FBFBF9', j: 0.5});
  pen(ctx, [[10, 12], [80, 12], [80, 28], [10, 28]], {w: 2.2, close: true, fill: RED, j: 0.3});
  pen(ctx, [[20, 38], [70, 38], [70, 74], [20, 74]], {w: 2, close: true, fill: '#E8F0F5', j: 0.3});
  pen(ctx, [[24, 112], [66, 112]], {w: 3.2});
  save(c, 'atm-icon.png');
}
{ // data pulse dot
  const [c, ctx] = canvas(40, 40); setSeed(61);
  oval(ctx, 20, 20, 11, 11, {w: 2.4, fill: GREEN});
  save(c, 'pulse.png');
}
{ // broken cable halves (frayed end at the right of left half / left of right half)
  const half = (name, flip, s) => {
    const [c, ctx] = canvas(280, 60); setSeed(s);
    ctx.save(); if (flip) { ctx.translate(280, 0); ctx.scale(-1, 1); }
    pen(ctx, [[4, 30], [70, 26], [140, 34], [210, 28], [252, 31]], {w: 5, color: '#2a2a2d', j: 0.4});
    pen(ctx, [[250, 27], [254, 31], [250, 35]], {w: 2.2}); // cut sheath edge
    for (const [y0, dx, dy, col] of [[28, 13, -6, '#C8792F'], [31, 17, 1, '#D98A3A'], [34, 12, 7, '#C8792F'], [30, 9, -2, '#B5651D']]) pen(ctx, [[253, y0], [253 + dx * 0.5, y0 + dy * 0.3 + 1], [253 + dx, y0 + dy]], {w: 1.6, color: col, j: 0.3});
    ctx.restore(); save(c, name);
  };
  half('cable-left.png', false, 71); half('cable-right.png', true, 73);
}
{ // spark burst
  const [c, ctx] = canvas(120, 120); setSeed(81);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + rnd() * 0.3, r0 = 14, r1 = 42 + rnd() * 22; pen(ctx, [[60 + Math.cos(a) * r0, 60 + Math.sin(a) * r0], [60 + Math.cos(a) * r1, 60 + Math.sin(a) * r1]], {w: 3, color: i % 3 ? YEL : RED}); }
  save(c, 'spark.png');
}
{ // red question mark, hand-drawn
  const [c, ctx] = canvas(90, 140); setSeed(91);
  pen(ctx, [[22, 42], [26, 18], [50, 10], [70, 24], [66, 50], [46, 66], [44, 90]], {w: 7, color: RED});
  dot(ctx, 44, 116, 6, 6, 0, RED);
  save(c, 'question.png');
}

{ // P3 depositing: leans forward, front arm reaching right
  const [c, ctx] = canvas(400, 560); setSeed(101);
  figure(ctx, {head: [228, 150], r: 42, dir: 1, neck: [216, 192], hip: [178, 360], torsoBend: -3,
    arms: [{s: [208, 232], e: [268, 286], h: [334, 300]}, {s: [205, 236], e: [158, 282], h: [124, 316], behind: true}],
    legs: [[[178, 360], [224, 450], [252, 534], 0.05], [[178, 360], [146, 450], [104, 532], -0.05]], face: faces.determined});
  save(c, 'p3-deposit.png');
}
{ // P4 asking: faces left, points at server, other hand on hip
  const [c, ctx] = canvas(400, 560); setSeed(111);
  figure(ctx, {head: [182, 130], r: 42, dir: -1, neck: [192, 172], hip: [206, 352], torsoBend: 3,
    arms: [{s: [194, 212], e: [140, 238], h: [86, 222]}, {s: [197, 214], e: [250, 272], h: [214, 318], behind: true}],
    legs: [[[206, 352], [180, 446], [160, 534], 0], [[206, 352], [236, 446], [258, 534], 0]], face: faces.curious});
  pen(ctx, [[80, 221], [62, 216]], {w: 2.6}); // pointing finger
  save(c, 'p4-ask.png');
}
{ // P5 annoyed waiting: arms crossed, faces left, foot tapping marks
  const [c, ctx] = canvas(400, 560); setSeed(121);
  figure(ctx, {head: [190, 128], r: 42, dir: -1, neck: [196, 170], hip: [200, 352], torsoBend: 1,
    arms: [{s: [196, 214], e: [150, 262], h: [232, 258]}, {s: [198, 216], e: [246, 266], h: [166, 254]}],
    legs: [[[200, 352], [176, 446], [154, 534], 0], [[200, 352], [228, 444], [262, 520], -0.25]], face: faces.annoyed});
  for (const [a, b] of [[[292, 500], [304, 492]], [[294, 516], [310, 516]]]) pen(ctx, [a, b], {w: 2.2});
  save(c, 'p5-wait.png');
}
{ // P6 holding the old slip, uneasy, faces left
  const [c, ctx] = canvas(400, 560); setSeed(131);
  paperShape(ctx, 150, 262, 70, 52, -0.12);
  figure(ctx, {head: [196, 134], r: 42, dir: -1, neck: [200, 176], hip: [204, 352], torsoBend: 2,
    arms: [{s: [199, 216], e: [150, 236], h: [122, 268]}, {s: [201, 218], e: [222, 262], h: [180, 276]}],
    legs: [[[204, 352], [182, 446], [162, 534], 0], [[204, 352], [232, 446], [254, 534], 0]], face: faces.uneasy});
  save(c, 'p6-slip.png');
}
{ // P7 shrug
  const [c, ctx] = canvas(400, 560); setSeed(141);
  figure(ctx, {head: [200, 132], r: 42, dir: 1, neck: [200, 174], hip: [200, 352], torsoBend: 1,
    arms: [{s: [200, 214], e: [138, 250], h: [108, 204]}, {s: [200, 214], e: [262, 250], h: [292, 204]}],
    legs: [[[200, 352], [172, 446], [150, 534], 0], [[200, 352], [228, 446], [250, 534], 0]], face: faces.shrug});
  pen(ctx, [[96, 196], [92, 184]], {w: 2.2}); pen(ctx, [[304, 196], [308, 184]], {w: 2.2});
  save(c, 'p7-shrug.png');
}
{ // P8 thinking, hand to chin, faces right
  const [c, ctx] = canvas(400, 560); setSeed(151);
  figure(ctx, {head: [210, 130], r: 42, dir: 1, neck: [204, 172], hip: [196, 352], torsoBend: -2,
    arms: [{s: [202, 214], e: [252, 262], h: [228, 176]}, {s: [200, 222], e: [232, 282], h: [262, 268], behind: true}],
    legs: [[[196, 352], [170, 446], [150, 534], 0], [[196, 352], [226, 446], [248, 534], 0]], face: faces.thinking});
  save(c, 'p8-think.png');
}
{ // P9 joy: both arms up holding the cable ends together overhead
  const [c, ctx] = canvas(400, 560); setSeed(161);
  figure(ctx, {head: [200, 140], r: 42, dir: 1, neck: [200, 182], hip: [200, 356], torsoBend: 1,
    arms: [{s: [198, 222], e: [128, 128], h: [182, 30]}, {s: [202, 222], e: [272, 128], h: [218, 30]}],
    legs: [[[200, 356], [166, 448], [140, 534], 0], [[200, 356], [236, 448], [262, 534], 0]], face: faces.joy});
  save(c, 'p9-joy.png');
}
{ const [c, ctx] = canvas(120, 70); setSeed(171); noteShape(ctx, 60, 35, 100, 50, -0.08); save(c, 'banknote.png'); }
{ // answer card
  const [c, ctx] = canvas(300, 170); setSeed(181);
  pen(ctx, [[10, 12], [290, 12], [290, 158], [10, 158]], {w: 2.6, close: true, fill: '#FFFFFF', j: 0.6});
  pen(ctx, [[10, 12], [290, 12], [290, 34], [10, 34]], {w: 2, close: true, fill: '#EEF1F3', j: 0.3});
  for (const x of [26, 42, 58]) dot(ctx, x, 23, 4, 4, 0, '#B9C0C6');
  save(c, 'card.png');
}
{ const [c, ctx] = canvas(90, 80); setSeed(191); pen(ctx, [[12, 42], [34, 64], [80, 12]], {w: 8, color: GREEN}); save(c, 'check.png'); }
{ const [c, ctx] = canvas(80, 80); setSeed(193); pen(ctx, [[14, 14], [66, 66]], {w: 8, color: RED}); pen(ctx, [[66, 14], [14, 66]], {w: 8, color: RED}); save(c, 'cross.png'); }
{ // hourglass
  const [c, ctx] = canvas(90, 130); setSeed(201);
  pen(ctx, [[14, 10], [76, 10]], {w: 3.2}); pen(ctx, [[14, 120], [76, 120]], {w: 3.2});
  pen(ctx, [[22, 12], [46, 64], [22, 118], [68, 118], [44, 64], [68, 12]], {w: 2.6, close: true, fill: '#FFFFFF', j: 0.3});
  pen(ctx, [[30, 112], [45, 94], [60, 112]], {w: 1.6, close: true, fill: YEL, j: 0.2});
  pen(ctx, [[32, 28], [58, 28], [45, 52]], {w: 1.6, close: true, fill: YEL, j: 0.2});
  save(c, 'hourglass.png');
}
{ // scale: stand + beam with pans (beam rotates around its center: pivot at (200,40) of 400x200)
  const [c, ctx] = canvas(400, 230); setSeed(211);
  pen(ctx, [[200, 30], [200, 214]], {w: 3.4}); pen(ctx, [[140, 216], [260, 216]], {w: 3.4});
  oval(ctx, 200, 30, 8, 8, {w: 2.4, fill: YEL});
  save(c, 'scale-stand.png');
  const [c2, x2] = canvas(400, 200); setSeed(213);
  pen(x2, [[30, 40], [370, 40]], {w: 3.4});
  for (const px of [50, 350]) { pen(x2, [[px, 40], [px - 38, 120]], {w: 1.8}); pen(x2, [[px, 40], [px + 38, 120]], {w: 1.8});
    x2.beginPath(); x2.moveTo(px - 46, 120); x2.quadraticCurveTo(px, 160, px + 46, 120); x2.closePath(); x2.fillStyle = '#FBFBF9'; x2.fill(); x2.strokeStyle = INK; x2.lineWidth = 2.6; x2.stroke(); }
  save(c2, 'scale-beam.png');
}
{ // payment terminal
  const [c, ctx] = canvas(160, 230); setSeed(221);
  pen(ctx, [[24, 14], [136, 14], [142, 216], [18, 216]], {w: 3, close: true, fill: '#FBFBF9', j: 0.5});
  pen(ctx, [[38, 30], [122, 30], [122, 92], [38, 92]], {w: 2.2, close: true, fill: '#E8F0F5', j: 0.3});
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) pen(ctx, [[42 + k * 28, 110 + r * 26], [62 + k * 28, 110 + r * 26], [62 + k * 28, 128 + r * 26], [42 + k * 28, 128 + r * 26]], {w: 1.7, close: true, fill: k === 2 && r === 2 ? GREEN : '#FFFFFF', j: 0.2});
  pen(ctx, [[40, 196], [120, 196]], {w: 3});
  save(c, 'terminal.png');
}
{ // feed phone, blank (silence)
  const [c, ctx] = canvas(160, 272); setSeed(231); phoneFrame(ctx);
  for (const x of [60, 80, 100]) dot(ctx, x, 132, 5, 5, 0, '#B9C0C6');
  save(c, 'feed-blank.png');
}
{ // feed phone with older posts
  const [c, ctx] = canvas(160, 272); setSeed(233); phoneFrame(ctx);
  for (let i = 0; i < 3; i++) { const y = 40 + i * 64;
    pen(ctx, [[32, y], [128, y], [128, y + 54], [32, y + 54]], {w: 1.8, close: true, fill: '#F4F5F2', j: 0.3});
    oval(ctx, 46, y + 14, 8, 8, {w: 1.6, fill: i === 0 ? '#F6C9C4' : '#CFE0F2'});
    pen(ctx, [[60, y + 12], [112, y + 12]], {w: 1.6, color: '#8a8a8a'}); pen(ctx, [[40, y + 32], [118, y + 32]], {w: 1.4, color: '#a3a3a3'}); pen(ctx, [[40, y + 42], [96, y + 42]], {w: 1.4, color: '#a3a3a3'});
    oval(ctx, 116, y + 44, 5, 5, {w: 1.2}); pen(ctx, [[116, y + 44], [116, y + 41]], {w: 1}); }
  save(c, 'feed-old.png');
}
