// Builds project.json from actual word timings. Run: node tools/build.mjs
import {homedir} from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
const SK = homedir() + '/.claude/skills/directing-stickman-videos';
const {wordAt} = await import(SK + '/scripts/b-code-motion-kit.mjs');
const {springPop} = await import(SK + '/scripts/b1-ui-kit.mjs');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const words = JSON.parse(fs.readFileSync(ROOT + '/vo/words.json', 'utf8')).words;
const LEAD = 0.3, TAIL = 0.6;
const LIB = SK + '/assets/b-audio-library/audio/';
const Wg = (word, occurrence = 0) => wordAt(words, word, {lead: LEAD, occurrence, fromTime: 0});
const W = (word, occurrence = 0) => wordAt(words, word, {lead: LEAD, occurrence, fromTime: cur ? cur.start : 0});
const r3 = x => +x.toFixed(3);

const shots = [], cues = [], sfx = [];
let cur = null;
function shot(start, end) { cur = {start: r3(start), end: r3(end), layers: []}; shots.push(cur); return cur; }
const rel = t => r3(t - cur.start);
// Layer helpers. `on` = absolute word time; registered as a word cue when `word` is given.
function add(l, word) { if (l.type === 'text' && l.w === undefined && l.x > 600) l.w = 1260 - l.x; cur.layers.push(l); if (word) cues.push({shot: shots.length - 1, layer: l.id, word: word[0], occurrence: word[1] ?? 0}); return l; }
function pop(id, img, x, y, w, at, reason, word, extra = {}) {
  const t = rel(at);
  return add({type: 'image', id, path: img, x, y, w, pivotX: w / 2, pivotY: w / 2, from: t, keys: springPop(t), motion: {role: 'prop', reason}, ...extra}, word);
}
function text(id, s, x, y, size, color, at, word, extra = {}) {
  return add({type: 'text', id, text: s, x, y, size, bold: true, color, from: rel(at), ...extra}, word);
}
function hit(time, file, gain, extra = {}) { sfx.push({kind: 'file', path: LIB + file, time: r3(time), gain, ...extra}); }
function proc(time, kind, gain) { sfx.push({kind, time: r3(time), gain}); }

// ---------- timeline anchors ----------
const tBoth = Wg('both'), tThen = Wg('then'), tYou = Wg('you', 1); // "You deposit"
const S0 = 0, S1 = tBoth - 0.25, S2 = tThen - 0.2, S3 = tYou - 0.2;

// ---------- Shot 0: app says $10, ATM says $20 — which one? ----------
shot(S0, S1);
add({type: 'image', id: 'p1', path: 'art/p1-puzzled.png', x: 110, y: 166, w: 286, pivotX: 143, pivotY: 400,
  keys: [{t: 0, alpha: 0, scaleX: 0.96, scaleY: 0.96}, {t: 0.3, alpha: 1, scaleX: 1, scaleY: 1}, {t: rel(W('trust')), angle: 0}, {t: rel(W('trust')) + 0.45, angle: -0.035}],
  motion: {role: 'actor', reason: 'Puzzled man checks his phone, then tilts his head back on "trust"'}});
text('ten-a', '$10', 400, 188, 64, '#2B3A55', W('10', 0), ['10', 0]);
add({type: 'underline', id: 'ten-ul', x: 402, y: 262, w: 104, color: '#2B3A55', lineWidth: 4, from: rel(W('10', 0)) + 0.2,
  keys: [{t: rel(W('10', 0)) + 0.2, progress: 0}, {t: rel(W('10', 0)) + 0.55, progress: 1}], motion: {role: 'information', reason: 'Marks the phone balance'}});
const tAtm = W('atm');
add({type: 'image', id: 'atm', path: 'art/atm.png', x: 830, y: 168, w: 250, from: rel(tAtm),
  keys: [{t: rel(tAtm), x: 900, alpha: 0}, {t: rel(tAtm) + 0.4, x: 830, alpha: 1}], motion: {role: 'prop', reason: 'ATM slides in when named'}}, ['atm']);
text('twenty-a', '$20', 893, 282, 62, '#E5483B', W('20', 0), ['20', 0]);
pop('q', 'art/question.png', 620, 250, 92, W('trust'), 'Question mark lands between the two numbers on "trust"', ['trust']);
text('which', 'WHICH ONE?', 520, 72, 54, '#191916', W('which'), ['which']);
proc(0.25, 'tap', 0.12);
hit(W('10', 0), 'owlish-home-202/Phone/Phone1.wav', 0.22);
hit(tAtm - 0.05, 'artisticdude-swishes/swish-3.wav', 0.16);
hit(W('20', 0), 'owlish-home-202/Money/Money_03.wav', 0.28);
proc(W('trust'), 'pop', 0.1);

// ---------- Shot 1: two copies on two servers, kept in sync ----------
shot(S1, S2);
const SA = {x: 200, y: 190, w: 190}, SB = {x: 890, y: 190, w: 190};
const tCopies = W('copies'), tAccount = W('account'), tServers = W('servers'), tNormally = W('normally'), tChange = W('change'), tFollows = W('follows');
pop('phone-i', 'art/phone-icon.png', 70, 330, 70, cur.start + 0.25, 'App appears on the left as "both" begins');
pop('atm-i', 'art/atm-icon.png', 1140, 330, 70, cur.start + 0.45, 'ATM appears on the right');
text('copies', 'TWO COPIES.', 470, 52, 52, '#191916', tCopies, ['copies']);
pop('srvA', 'art/server-a.png', SA.x, SA.y, SA.w, tAccount, 'First copy appears on "account"', ['account']);
text('tenA', '$10', 250, 122, 52, '#2B3A55', tAccount + 0.2);
pop('srvB', 'art/server-b.png', SB.x, SB.y, SB.w, tServers, 'Second copy appears on "servers"', ['servers']);
text('tenB', '$10', 940, 122, 52, '#2B3A55', tServers + 0.2);
text('nameA', 'SERVER 1', 228, 488, 30, '#595F5A', tServers + 0.35);
text('nameB', 'SERVER 2', 918, 488, 30, '#595F5A', tServers + 0.35);
const cablePts = [[392, 244], [520, 256], [640, 260], [760, 256], [888, 244]];
add({type: 'line', id: 'cable', points: cablePts, color: '#2a2a2d', lineWidth: 5, from: rel(tNormally),
  keys: [{t: rel(tNormally), progress: 0}, {t: rel(tNormally) + 0.6, progress: 1}], motion: {role: 'prop', reason: 'The link between servers draws on "normally"'}}, ['normally']);
add({type: 'line', id: 'linkA', points: [[142, 380], [200, 368]], color: '#9AA0A6', lineWidth: 2.5, from: 0.6});
add({type: 'line', id: 'linkB', points: [[1140, 380], [1080, 360]], color: '#9AA0A6', lineWidth: 2.5, from: 0.8});
add({type: 'image', id: 'srvA-nudge', path: 'art/pulse.png', x: 283, y: 231, w: 26, from: rel(tChange),
  keys: [{t: rel(tChange), alpha: 0, scaleX: 0.4, scaleY: 0.4, x: 283}, {t: rel(tChange) + 0.25, alpha: 1, scaleX: 1.2, scaleY: 1.2, x: 283},
    {t: rel(tFollows) - 0.25, x: 380, y: 232, scaleX: 1, scaleY: 1}, {t: rel(tFollows) + 0.05, x: 627, y: 247}, {t: rel(tFollows) + 0.3, x: 875, y: 232, alpha: 1}, {t: rel(tFollows) + 0.5, x: 975, y: 231, alpha: 0}],
  motion: {role: 'information', reason: 'An update leaves server 1 on "change" and travels to server 2 on "follows"'}}, ['change']);
add({type: 'image', id: 'srvB-ack', path: 'art/server-b.png', x: SB.x, y: SB.y, w: SB.w, pivotX: 95, pivotY: 276, from: rel(tFollows) + 0.3,
  keys: [{t: rel(tFollows) + 0.3, angle: 0}, {t: rel(tFollows) + 0.4, angle: 0.03}, {t: rel(tFollows) + 0.52, angle: -0.02}, {t: rel(tFollows) + 0.64, angle: 0}],
  motion: {role: 'prop', reason: 'Server 2 jolts as the update arrives'}});
for (const [t, f, g] of [[tAccount, 'kenney-interface/drop_002.ogg', 0.22], [tServers, 'kenney-interface/drop_003.ogg', 0.22], [tNormally, 'artisticdude-swishes/swish-1.wav', 0.1], [tChange, 'kenney-interface/click_002.ogg', 0.2], [tFollows - 0.25, 'kenney-digital/phaserUp1.ogg', 0.06], [tFollows + 0.3, 'kenney-interface/confirmation_001.ogg', 0.12]]) hit(t, f, g);

// ---------- Shot 2: the cable breaks — network partition ----------
shot(S2, S3);
const tBreaks = W('breaks'), tNetwork = W('network'), tPartition = W('partition');
for (const [id, img, x] of [['srvA2', 'server-a.png', SA.x], ['srvB2', 'server-b.png', SB.x]]) add({type: 'image', id, path: 'art/' + img, x, y: SA.y, w: SA.w});
for (const [id, s, x, y, size, c] of [['tenA2', '$10', 250, 122, 52, '#2B3A55'], ['tenB2', '$10', 940, 122, 52, '#2B3A55'], ['nameA2', 'SERVER 1', 228, 488, 30, '#595F5A'], ['nameB2', 'SERVER 2', 918, 488, 30, '#595F5A']]) add({type: 'text', id, text: s, x, y, size, bold: true, color: c});
add({type: 'line', id: 'cable2', points: cablePts, color: '#2a2a2d', lineWidth: 5, to: rel(tBreaks),
  keys: [{t: 0, y: 0}, {t: rel(tBreaks) - 0.6, y: 0}, {t: rel(tBreaks) - 0.3, y: -6}, {t: rel(tBreaks) - 0.01, y: 3}], motion: {role: 'prop', reason: 'The cable strains before it snaps'}});
add({type: 'image', id: 'halfL', path: 'art/cable-left.png', x: 390, y: 216, w: 250, pivotX: 0, pivotY: 27, from: rel(tBreaks),
  keys: [{t: rel(tBreaks), x: 390, angle: 0}, {t: rel(tBreaks) + 0.35, x: 362, angle: 0.13}, {t: rel(tBreaks) + 0.8, x: 366, angle: 0.1}], motion: {role: 'prop', reason: 'Left half recoils and droops when the cable breaks'}}, ['breaks']);
add({type: 'image', id: 'halfR', path: 'art/cable-right.png', x: 640, y: 216, w: 250, pivotX: 250, pivotY: 27, from: rel(tBreaks),
  keys: [{t: rel(tBreaks), x: 640, angle: 0}, {t: rel(tBreaks) + 0.35, x: 668, angle: -0.13}, {t: rel(tBreaks) + 0.8, x: 664, angle: -0.1}], motion: {role: 'prop', reason: 'Right half recoils and droops'}});
add({type: 'image', id: 'spark', path: 'art/spark.png', x: 585, y: 190, w: 110, pivotX: 55, pivotY: 55, from: rel(tBreaks), to: rel(tBreaks) + 1.1,
  keys: [{t: rel(tBreaks), scaleX: 0.3, scaleY: 0.3, alpha: 1}, {t: rel(tBreaks) + 0.25, scaleX: 1.15, scaleY: 1.15}, {t: rel(tBreaks) + 1.05, scaleX: 1.3, scaleY: 1.3, alpha: 0}], motion: {role: 'prop', reason: 'Spark at the snap point'}});
add({type: 'image', id: 'p2', path: 'art/p2-shocked.png', x: 535, y: 272, w: 210, pivotX: 105, pivotY: 294, from: rel(tBreaks) + 0.12,
  keys: [{t: rel(tBreaks) + 0.12, alpha: 0, x: 565, angle: 0.06}, {t: rel(tBreaks) + 0.4, alpha: 1, x: 535, angle: -0.05}, {t: rel(tBreaks) + 1.2, x: 529, angle: -0.03}, {t: rel(tPartition), angle: -0.03}, {t: rel(tPartition) + 0.6, angle: -0.06}],
  motion: {role: 'actor', reason: 'He jumps back from the spark, then leans away as the partition is named'}});
text('part', 'NETWORK PARTITION.', 380, 52, 52, '#191916', tNetwork, ['network']);
add({type: 'underline', id: 'part-ul', x: 382, y: 118, w: 500, color: '#E5483B', lineWidth: 6, from: rel(tPartition),
  keys: [{t: rel(tPartition), progress: 0}, {t: rel(tPartition) + 0.45, progress: 1}], motion: {role: 'information', reason: 'Red underline lands on "partition"'}}, ['partition']);
hit(tBreaks - 0.02, 'kenney-impact/impactMetal_light_002.ogg', 0.35);
hit(tBreaks + 0.02, 'kenney-digital/zap1.ogg', 0.08);
hit(tBreaks + 0.12, 'artisticdude-swishes/swish-5.wav', 0.14);
proc(tPartition, 'paper', 0.08);

// ---------- Shot 3: deposit at server 1; server 2 never hears ----------
const P4s = Wg('now', 1) - 0.2, P5s = Wg('it', 2) - 0.2, P6s = Wg('or') - 0.2, P7s = Wg('while') - 0.2, P8s = Wg('so', 1) - 0.2, P9s = Wg('once') - 0.2;
const END = r3(LEAD + 63.51 + TAIL);
const HALF_L = {type: 'image', path: 'art/cable-left.png', x: 366, y: 216, w: 250, pivotX: 0, pivotY: 27, angle: 0.1};
const HALF_R = {type: 'image', path: 'art/cable-right.png', x: 664, y: 216, w: 250, pivotX: 250, pivotY: 27, angle: -0.1};
const tpop = (t0) => springPop(t0, 0.36, 0, -0.05, 0.6);
shot(S3, P4s);
{ const tDep = W('deposit'), t20 = W('20'), tNever = W('never'), tStill = W('still');
  add({type: 'image', id: 'srvA3', path: 'art/server-a.png', x: SA.x, y: SA.y, w: SA.w, pivotX: 95, pivotY: 276,
    keys: [{t: rel(t20) - 0.05, angle: 0}, {t: rel(t20) + 0.08, angle: -0.03}, {t: rel(t20) + 0.2, angle: 0.02}, {t: rel(t20) + 0.32, angle: 0}], motion: {role: 'prop', reason: 'Server 1 takes the deposit and updates on "twenty"'}});
  add({type: 'image', id: 'srvB3', path: 'art/server-b.png', x: SB.x, y: SB.y, w: SB.w, pivotX: 95, pivotY: 276,
    keys: [{t: rel(tStill) - 0.05, angle: 0}, {t: rel(tStill) + 0.15, angle: 0.025}, {t: rel(tStill) + 0.35, angle: -0.015}, {t: rel(tStill) + 0.5, angle: 0}], motion: {role: 'prop', reason: 'Server 2 shrugs, still holding the old number'}});
  add({...HALF_L, id: 'halfL3'}); add({...HALF_R, id: 'halfR3'});
  for (const [id, s, x] of [['nameA3', 'SERVER 1', 228], ['nameB3', 'SERVER 2', 918]]) add({type: 'text', id, text: s, x, y: 488, size: 30, bold: true, color: '#595F5A'});
  add({type: 'text', id: 'tenA3', text: '$10', x: 250, y: 122, size: 52, bold: true, color: '#2B3A55', to: rel(t20)});
  add({type: 'text', id: 'twentyA3', text: '$20', x: 250, y: 122, size: 52, bold: true, color: '#E5483B', pivotX: 40, pivotY: 28, from: rel(t20), keys: tpop(rel(t20))}, ['20']);
  add({type: 'text', id: 'tenB3', text: '$10', x: 940, y: 122, size: 52, bold: true, color: '#2B3A55'});
  add({type: 'image', id: 'p3', path: 'art/p3-deposit.png', x: 2, y: 286, w: 200, keys: [{t: 0, alpha: 0, x: -18}, {t: 0.35, alpha: 1, x: 2}, {t: rel(tDep) + 0.5, x: 2}, {t: rel(tDep) + 0.75, x: 8}], motion: {role: 'actor', reason: 'He steps up and pushes the deposit forward'}});
  add({type: 'image', id: 'note3', path: 'art/banknote.png', x: 150, y: 410, w: 62, from: rel(tDep), to: rel(tDep) + 1.0,
    keys: [{t: rel(tDep), x: 150, alpha: 0}, {t: rel(tDep) + 0.15, alpha: 1}, {t: rel(tDep) + 0.75, x: 222, alpha: 1}, {t: rel(tDep) + 0.95, x: 236, alpha: 0}], motion: {role: 'prop', reason: 'The ten-dollar note slides into server 1 on "deposit"'}}, ['deposit']);
  add({type: 'image', id: 'try3', path: 'art/pulse.png', x: 283, y: 231, w: 26, from: rel(tNever), to: rel(tNever) + 1.4,
    keys: [{t: rel(tNever), x: 283, y: 231, alpha: 0}, {t: rel(tNever) + 0.15, alpha: 1}, {t: rel(tNever) + 0.75, x: 585, y: 255, alpha: 1}, {t: rel(tNever) + 1.0, x: 596, y: 290, alpha: 0.6}, {t: rel(tNever) + 1.35, x: 600, y: 330, alpha: 0}], motion: {role: 'information', reason: 'The update runs out of cable and drops at the break on "never"'}}, ['never']);
  add({type: 'image', id: 'x3', path: 'art/cross.png', x: 610, y: 300, w: 42, pivotX: 21, pivotY: 21, from: rel(tNever) + 0.9, keys: springPop(rel(tNever) + 0.9), motion: {role: 'information', reason: 'Red X marks the update that never arrived'}});
  add({type: 'underline', id: 'stillUl', x: 940, y: 184, w: 92, color: '#9AA0A6', lineWidth: 4, from: rel(tStill), keys: [{t: rel(tStill), progress: 0}, {t: rel(tStill) + 0.4, progress: 1}], motion: {role: 'information', reason: 'Underlines the stale ten on "still"'}}, ['still']);
  hit(tDep + 0.1, 'owlish-home-202/Money/Money_07.wav', 0.25); hit(t20, 'kenney-interface/confirmation_002.ogg', 0.12);
  hit(tNever + 0.1, 'kenney-digital/phaserUp2.ogg', 0.05); hit(tNever + 0.9, 'kenney-interface/error_004.ogg', 0.12); proc(tStill, 'tap', 0.08);
}

// ---------- Shot 4: ask server 2 — two choices ----------
const SV = {x: 430, y: 160, w: 220};
const CARD1 = {x: 40, y: 92, w: 300}, CARD2 = {x: 40, y: 302, w: 300};
shot(P4s, P5s);
{ const tBal = W('balance'), tCho = W('choices');
  add({type: 'image', id: 'srv4', path: 'art/server-b.png', ...SV, pivotX: 110, pivotY: 160, keys: springPop(0, 0.4, 0, -0.03, 0.8), motion: {role: 'prop', reason: 'Close on server 2, the one being asked'}});
  add({type: 'text', id: 'ten4', text: '$10', x: 676, y: 176, size: 52, bold: true, color: '#2B3A55'});
  add({type: 'text', id: 'name4', text: 'SERVER 2', x: 478, y: 494, size: 30, bold: true, color: '#595F5A'});
  add({type: 'image', id: 'p4', path: 'art/p4-ask.png', x: 790, y: 202, w: 260, keys: [{t: 0, alpha: 0, x: 815}, {t: 0.4, alpha: 1, x: 790}, {t: rel(tBal), angle: 0}, {t: rel(tBal) + 0.3, angle: -0.02}], pivotX: 130, pivotY: 364, motion: {role: 'actor', reason: 'He points at server 2 and asks for the balance'}});
  add({type: 'text', id: 'bal4', text: 'BALANCE?', x: 840, y: 112, size: 44, bold: true, color: '#191916', from: rel(tBal)}, ['balance']);
  pop('q4', 'art/question.png', 1055, 92, 46, tBal + 0.15, 'Small question mark beside his question');
  pop('card1', 'art/card.png', CARD1.x, CARD1.y, CARD1.w, tCho, 'First possible answer appears on "choices"', ['choices']);
  pop('card2', 'art/card.png', CARD2.x, CARD2.y, CARD2.w, tCho + 0.18, 'Second possible answer appears');
  for (const [id, pts, d] of [['ln1', [[428, 250], [345, 180]], 0.1], ['ln2', [[428, 330], [345, 390]], 0.28]]) add({type: 'line', id, points: pts, color: '#9AA0A6', lineWidth: 2.5, from: rel(tCho) + d, keys: [{t: rel(tCho) + d, progress: 0}, {t: rel(tCho) + d + 0.3, progress: 1}], motion: {role: 'information', reason: 'Links server 2 to each possible answer'}});
  for (const [id, y] of [['qa', 150], ['qb', 360]]) add({type: 'text', id, text: '?', x: 178, y, size: 64, bold: true, color: '#B9C0C6', from: rel(tCho) + 0.3});
  hit(P4s + 0.05, 'artisticdude-swishes/swish-2.wav', 0.1); proc(tBal + 0.15, 'pop', 0.08); hit(tCho, 'kenney-interface/drop_001.ogg', 0.18); hit(tCho + 0.18, 'kenney-interface/drop_004.ogg', 0.18);
}
const persistent4 = () => {
  add({type: 'image', id: 'srv' + shots.length, path: 'art/server-b.png', ...SV});
  add({type: 'text', id: 'ten' + shots.length, text: '$10', x: 676, y: 176, size: 52, bold: true, color: '#2B3A55'});
  add({type: 'text', id: 'name' + shots.length, text: 'SERVER 2', x: 478, y: 494, size: 30, bold: true, color: '#595F5A'});
  for (const [id, pts] of [['ln1', [[428, 250], [345, 180]]], ['ln2', [[428, 330], [345, 390]]]]) add({type: 'line', id: id + shots.length, points: pts, color: '#9AA0A6', lineWidth: 2.5});
};

// ---------- Shot 5: consistency — "try again later" ----------
shot(P5s, P6s);
{ const tTry = W('try'), tNo = W('no'), tNever = W('never'), tCons = W('consistency');
  persistent4();
  add({type: 'image', id: 'card1-5', path: 'art/card.png', ...CARD1, pivotX: 150, pivotY: 85, keys: [{t: rel(tCons) - 0.05, scaleX: 1, scaleY: 1}, {t: rel(tCons) + 0.2, scaleX: 1.05, scaleY: 1.05}, {t: rel(tCons) + 0.4, scaleX: 1, scaleY: 1}], motion: {role: 'prop', reason: 'The waiting answer is highlighted on "consistency"'}});
  add({type: 'image', id: 'card2-5', path: 'art/card.png', ...CARD2, alpha: 0.35});
  add({type: 'text', id: 'qa5', text: '?', x: 178, y: 150, size: 64, bold: true, color: '#B9C0C6', to: rel(tTry)});
  add({type: 'text', id: 'qb5', text: '?', x: 178, y: 360, size: 64, bold: true, color: '#B9C0C6', alpha: 0.35});
  add({type: 'text', id: 'try5', text: 'TRY AGAIN LATER.', x: 62, y: 140, size: 30, bold: true, color: '#191916', from: rel(tTry)}, ['try']);
  pop('hg5', 'art/hourglass.png', 150, 182, 40, tTry + 0.3, 'Hourglass: the answer is held back');
  add({type: 'image', id: 'p4b', path: 'art/p4-ask.png', x: 790, y: 202, w: 260, to: rel(tNo)});
  add({type: 'image', id: 'p5', path: 'art/p5-wait.png', x: 790, y: 202, w: 260, pivotX: 130, pivotY: 364, from: rel(tNo), keys: [{t: rel(tNo), alpha: 0.3, scaleX: 0.97, scaleY: 0.97}, {t: rel(tNo) + 0.2, alpha: 1, scaleX: 1, scaleY: 1}], motion: {role: 'actor', reason: 'He crosses his arms, annoyed, on "no answer"'}}, ['no']);
  pop('ck5', 'art/check.png', 250, 180, 58, tNever, 'Green check: never a wrong number', ['never']);
  text('cons5', 'CONSISTENCY.', 420, 46, 52, '#191916', tCons, ['consistency']);
  add({type: 'underline', id: 'cons5ul', x: 422, y: 110, w: 330, color: '#2B3A55', lineWidth: 5, from: rel(tCons) + 0.25, keys: [{t: rel(tCons) + 0.25, progress: 0}, {t: rel(tCons) + 0.65, progress: 1}], motion: {role: 'information', reason: 'Underline settles the term'}});
  proc(tTry, 'paper', 0.08); hit(tTry + 0.3, 'kenney-interface/click_003.ogg', 0.14); hit(tNo, 'owlish-home-202/Cloth/' + 'Cloth_02.wav', 0.25); hit(tNever, 'kenney-interface/confirmation_003.ogg', 0.12); proc(tCons + 0.25, 'paper', 0.07);
}

// ---------- Shot 6: availability — an old answer, right now ----------
shot(P6s, P7s);
{ const tAns = W('answer'), t10 = W('10'), tRep = W('reply'), tOld = W('old'), tAv = W('availability');
  persistent4();
  add({type: 'image', id: 'card1-6', path: 'art/card.png', ...CARD1, keys: [{t: 0, alpha: 1}, {t: 0.45, alpha: 0.35}], motion: {role: 'prop', reason: 'Choice one fades back as choice two comes forward'}});
  for (const [id, s, x, y, size, c] of [['try6', 'TRY AGAIN LATER.', 62, 140, 30, '#191916']]) add({type: 'text', id, text: s, x, y, size, bold: true, color: c, keys: [{t: 0, alpha: 1}, {t: 0.45, alpha: 0.35}]});
  for (const [id, img, x, y, w] of [['hg6', 'hourglass.png', 150, 182, 40], ['ck6', 'check.png', 250, 180, 58]]) add({type: 'image', id, path: 'art/' + img, x, y, w, keys: [{t: 0, alpha: 1}, {t: 0.45, alpha: 0.35}], motion: {role: 'prop', reason: 'Fades with choice one'}});
  add({type: 'image', id: 'card2-6', path: 'art/card.png', ...CARD2, pivotX: 150, pivotY: 85, keys: [{t: 0, alpha: 0.35}, {t: 0.45, alpha: 1}, {t: rel(tOld), angle: 0}, {t: rel(tOld) + 0.12, angle: 0.025}, {t: rel(tOld) + 0.3, angle: 0}], motion: {role: 'prop', reason: 'Choice two comes forward, then jolts when stamped OLD'}});
  add({type: 'text', id: 'qb6', text: '?', x: 178, y: 360, size: 64, bold: true, color: '#B9C0C6', keys: [{t: 0, alpha: 0.35}, {t: 0.45, alpha: 1}], to: rel(t10)});
  add({type: 'image', id: 'dot6', path: 'art/pulse.png', x: 410, y: 318, w: 26, from: rel(tAns), to: rel(tAns) + 0.75,
    keys: [{t: rel(tAns), x: 410, y: 318, alpha: 0}, {t: rel(tAns) + 0.1, alpha: 1}, {t: rel(tAns) + 0.55, x: 345, y: 378, alpha: 1}, {t: rel(tAns) + 0.75, x: 330, y: 386, alpha: 0}], motion: {role: 'information', reason: 'Server 2 sends its answer immediately on "answer"'}}, ['answer']);
  add({type: 'text', id: 'tenCard6', text: '$10', x: 140, y: 350, size: 60, bold: true, color: '#2B3A55', pivotX: 50, pivotY: 32, from: rel(t10), keys: tpop(rel(t10))}, ['10']);
  add({type: 'image', id: 'p5c', path: 'art/p5-wait.png', x: 790, y: 202, w: 260, to: rel(tRep)});
  add({type: 'image', id: 'p6', path: 'art/p6-slip.png', x: 790, y: 202, w: 260, pivotX: 130, pivotY: 364, from: rel(tRep), keys: [{t: rel(tRep), alpha: 0.3, scaleX: 0.97, scaleY: 0.97}, {t: rel(tRep) + 0.2, alpha: 1, scaleX: 1, scaleY: 1}, {t: rel(tOld), angle: 0}, {t: rel(tOld) + 0.35, angle: 0.025}], motion: {role: 'actor', reason: 'He gets a slip at once, then frowns at it'}}, ['reply']);
  add({type: 'text', id: 'old6', text: 'OLD', x: 238, y: 390, size: 40, bold: true, color: '#E5483B', angle: -0.18, pivotX: 34, pivotY: 20, from: rel(tOld), keys: springPop(rel(tOld), 0.36, -0.18, -0.3, 1.6)}, ['old']);
  text('av6', 'AVAILABILITY.', 420, 46, 52, '#191916', tAv, ['availability']);
  add({type: 'underline', id: 'av6ul', x: 422, y: 110, w: 345, color: '#2B3A55', lineWidth: 5, from: rel(tAv) + 0.25, keys: [{t: rel(tAv) + 0.25, progress: 0}, {t: rel(tAv) + 0.65, progress: 1}], motion: {role: 'information', reason: 'Underline settles the term'}});
  hit(tAns, 'kenney-digital/phaserUp3.ogg', 0.05); hit(t10, 'kenney-interface/drop_002.ogg', 0.16); hit(tRep, 'owlish-home-202/Paper & Stationery/Stationery_03.wav', 0.22); hit(tOld, 'kenney-impact/impactPlate_light_001.ogg', 0.2); proc(tAv + 0.25, 'paper', 0.07);
}

// ---------- Shot 7: you can't guarantee both — the CAP theorem ----------
shot(P7s, P8s);
{ const tBroken = W('broken'), tGuar = W('guarantee'), tBoth = W('both'), tCap = W('cap');
  add({type: 'image', id: 'cl7', path: 'art/cable-left.png', x: 360, y: 150, w: 250, pivotX: 0, pivotY: 27, keys: [{t: 0, alpha: 0, angle: 0}, {t: 0.3, alpha: 1}, {t: rel(tBroken), angle: 0}, {t: rel(tBroken) + 0.3, angle: 0.1}], motion: {role: 'prop', reason: 'The broken cable returns and droops on "broken"'}});
  add({type: 'image', id: 'cr7', path: 'art/cable-right.png', x: 670, y: 150, w: 250, pivotX: 250, pivotY: 27, keys: [{t: 0, alpha: 0, angle: 0}, {t: 0.3, alpha: 1}, {t: rel(tBroken), angle: 0}, {t: rel(tBroken) + 0.3, angle: -0.1}], motion: {role: 'prop', reason: 'Right half droops on "broken"'}});
  add({type: 'image', id: 'stand7', path: 'art/scale-stand.png', x: 460, y: 330, w: 360});
  const tilt = [{t: 0, angle: 0}, {t: rel(tGuar), angle: 0}, {t: rel(tBoth), angle: 0.13}, {t: rel(tBoth) + 0.45, angle: -0.13}, {t: rel(tBoth) + 0.9, angle: 0.06}];
  add({type: 'image', id: 'beam7', path: 'art/scale-beam.png', x: 460, y: 321, w: 360, pivotX: 180, pivotY: 36, keys: tilt, motion: {role: 'prop', reason: 'The scale tips one way, then the other: you cannot have both'}});
  const panY = a => [{t: 0, y: 400}, ...tilt.slice(1).map(k => ({t: k.t, y: r3(400 + a * 135 * Math.sin(k.angle))}))];
  add({type: 'text', id: 'c7', text: 'C', x: 490, y: 400, size: 46, bold: true, color: '#2B3A55', keys: panY(-1)});
  add({type: 'text', id: 'a7', text: 'A', x: 760, y: 400, size: 46, bold: true, color: '#2B3A55', keys: panY(1)});
  add({type: 'image', id: 'p7', path: 'art/p7-shrug.png', x: 1010, y: 300, w: 190, pivotX: 95, pivotY: 266, from: rel(tBoth), keys: springPop(rel(tBoth), 0.4, 0, -0.04, 0.8), motion: {role: 'actor', reason: 'He shrugs on "both"'}}, ['both']);
  text('cap7', 'THE CAP THEOREM.', 400, 46, 54, '#191916', tCap, ['cap']);
  add({type: 'underline', id: 'cap7ul', x: 402, y: 112, w: 430, color: '#E5483B', lineWidth: 6, from: rel(tCap) + 0.3, keys: [{t: rel(tCap) + 0.3, progress: 0}, {t: rel(tCap) + 0.75, progress: 1}], motion: {role: 'information', reason: 'Red underline lands on the theorem name'}});
  add({type: 'text', id: 'p7lbl', text: 'P', x: 624, y: 196, size: 44, bold: true, color: '#E5483B', pivotX: 14, pivotY: 22, from: rel(tCap) + 0.3, keys: tpop(rel(tCap) + 0.3)});
  hit(P7s + 0.1, 'artisticdude-swishes/swish-4.wav', 0.1); hit(tBroken, 'kenney-impact/impactMetal_light_000.ogg', 0.12); hit(tGuar + 0.2, 'kenney-impact/impactWood_light_001.ogg', 0.16); hit(tBoth + 0.2, 'kenney-impact/impactWood_light_002.ogg', 0.16); proc(tCap + 0.3, 'chime', 0.06);
}

// ---------- Shot 8: what hurts more — payments vs feed ----------
shot(P8s, P9s);
{ const tHurts = W('hurts'), tPay = W('payments'), tWrong = W('wrong'), tWait = W('wait'), tSoc = W('social'), tSil = W('silence'), tShow = W('show'), tPosts = W('posts');
  add({type: 'image', id: 'p8', path: 'art/p8-think.png', x: 545, y: 250, w: 190, pivotX: 95, pivotY: 266, keys: [{t: 0, alpha: 0}, {t: 0.35, alpha: 1, angle: 0}, {t: rel(tHurts), angle: 0}, {t: rel(tHurts) + 0.4, angle: 0.03}, {t: rel(tSoc), angle: 0.03}, {t: rel(tSoc) + 0.4, angle: -0.02}], motion: {role: 'actor', reason: 'He weighs the two cases, leaning toward each in turn'}});
  text('hurt8', 'WHAT HURTS MORE?', 380, 46, 54, '#191916', tHurts, ['hurts']);
  pop('term8', 'art/terminal.png', 130, 190, 150, tPay, 'Payment terminal appears on "payments"', ['payments']);
  text('payl8', 'PAYMENTS', 120, 430, 32, '#595F5A', tPay + 0.2);
  pop('x8a', 'art/cross.png', 170, 212, 70, tWrong, 'Red X: a wrong number', ['wrong']);
  text('wrong8', 'WRONG NUMBER', 96, 480, 32, '#E5483B', tWrong + 0.15);
  pop('hg8', 'art/hourglass.png', 300, 250, 56, tWait, 'So it waits', ['wait']);
  pop('feed8a', 'art/feed-blank.png', 1000, 165, 150, tSoc, 'A social feed appears on "social"', ['social'], {to: rel(tShow)});
  text('feedl8', 'SOCIAL FEED', 990, 430, 32, '#595F5A', tSoc + 0.2);
  pop('x8b', 'art/cross.png', 1040, 240, 70, tSil, 'Red X: an empty feed', ['silence'], {to: rel(tShow)});
  text('sil8', 'SILENCE', 1018, 480, 32, '#E5483B', tSil + 0.15, null, {to: rel(tShow)});
  pop('feed8b', 'art/feed-old.png', 1000, 165, 150, tShow, 'Older posts fill the feed on "show"', ['show']);
  pop('ck8', 'art/check.png', 900, 250, 60, tPosts, 'Green check: older posts are fine here', ['posts']);
  text('old8', 'OLDER POSTS', 984, 480, 32, '#3FA34D', tPosts + 0.1);
  hit(tPay, 'owlish-home-202/Money/Money_11.wav', 0.2); hit(tWrong, 'kenney-interface/error_002.ogg', 0.12); hit(tWait, 'kenney-interface/click_004.ogg', 0.14);
  hit(tSoc, 'owlish-home-202/Phone/Phone2.wav', 0.2); hit(tSil, 'kenney-interface/error_006.ogg', 0.1); hit(tShow, 'artisticdude-swishes/swish-6.wav', 0.12); hit(tPosts, 'kenney-interface/confirmation_004.ogg', 0.12);
}

// ---------- Shot 9: cable fixed — copies catch up — both again ----------
shot(P9s, END);
{ const tFixed = W('fixed'), tCatch = W('catch'), tBoth = W('both');
  for (const [id, img, x] of [['srvA9', 'server-a.png', SA.x]]) add({type: 'image', id, path: 'art/' + img, x, y: SA.y, w: SA.w});
  add({type: 'image', id: 'srvB9', path: 'art/server-b.png', x: SB.x, y: SB.y, w: SB.w, pivotX: 95, pivotY: 276, keys: [{t: rel(tCatch) + 0.55, angle: 0}, {t: rel(tCatch) + 0.65, angle: 0.03}, {t: rel(tCatch) + 0.8, angle: -0.02}, {t: rel(tCatch) + 0.95, angle: 0}], motion: {role: 'prop', reason: 'Server 2 receives the catch-up'}});
  for (const [id, s, x] of [['nameA9', 'SERVER 1', 228], ['nameB9', 'SERVER 2', 918]]) add({type: 'text', id, text: s, x, y: 488, size: 30, bold: true, color: '#595F5A'});
  add({type: 'text', id: 'twA9', text: '$20', x: 250, y: 122, size: 52, bold: true, color: '#E5483B'});
  add({type: 'text', id: 'tenB9', text: '$10', x: 940, y: 122, size: 52, bold: true, color: '#2B3A55', to: rel(tCatch) + 0.6});
  add({type: 'text', id: 'twB9', text: '$20', x: 940, y: 122, size: 52, bold: true, color: '#E5483B', pivotX: 40, pivotY: 28, from: rel(tCatch) + 0.6, keys: tpop(rel(tCatch) + 0.6)});
  add({...HALF_L, id: 'halfL9', to: rel(tFixed)}); add({...HALF_R, id: 'halfR9', to: rel(tFixed)});
  const cl = [[392, 244], [520, 266], [641, 284]], cr = [[888, 244], [760, 266], [641, 284]];
  add({type: 'line', id: 'fixL9', points: cl, color: '#2a2a2d', lineWidth: 5, from: rel(tFixed), keys: [{t: rel(tFixed), progress: 0}, {t: rel(tFixed) + 0.3, progress: 1}], motion: {role: 'prop', reason: 'He joins the cable ends on "fixed"'}}, ['fixed']);
  add({type: 'line', id: 'fixR9', points: cr, color: '#2a2a2d', lineWidth: 5, from: rel(tFixed), keys: [{t: rel(tFixed), progress: 0}, {t: rel(tFixed) + 0.3, progress: 1}], motion: {role: 'prop', reason: 'Right half rejoins'}});
  add({type: 'image', id: 'p9', path: 'art/p9-joy.png', x: 535, y: 272, w: 210, keys: [{t: 0, alpha: 0, y: 290}, {t: 0.35, alpha: 1, y: 272}, {t: rel(tFixed), y: 272}, {t: rel(tFixed) + 0.15, y: 260}, {t: rel(tFixed) + 0.35, y: 272}], motion: {role: 'actor', reason: 'He reaches up and hops as the cable reconnects'}});
  add({type: 'image', id: 'dot9', path: 'art/pulse.png', x: 283, y: 231, w: 26, from: rel(tCatch), to: rel(tCatch) + 0.75,
    keys: [{t: rel(tCatch), x: 283, y: 231, alpha: 0}, {t: rel(tCatch) + 0.1, alpha: 1}, {t: rel(tCatch) + 0.3, x: 500, y: 250}, {t: rel(tCatch) + 0.45, x: 628, y: 270}, {t: rel(tCatch) + 0.6, x: 875, y: 232, alpha: 1}, {t: rel(tCatch) + 0.75, x: 905, y: 231, alpha: 0}], motion: {role: 'information', reason: 'The missed update finally reaches server 2 on "catch up"'}}, ['catch']);
  text('both9', 'BOTH AGAIN.', 470, 46, 54, '#191916', tBoth, ['both']);
  pop('ckA9', 'art/check.png', 335, 118, 56, tBoth + 0.2, 'Check over server 1');
  pop('ckB9', 'art/check.png', 1030, 118, 56, tBoth + 0.35, 'Check over server 2');
  hit(tFixed, 'kenney-interface/click_001.ogg', 0.22); hit(tFixed + 0.05, 'kenney-digital/powerUp2.ogg', 0.05); hit(tCatch + 0.6, 'kenney-interface/confirmation_001.ogg', 0.14); proc(tBoth + 0.2, 'chime', 0.07);
}

// ---------- captions: script wording, grouped by meaning and real pauses ----------
const CAP = [
  ['Your bank app says ten dollars.', 5], ['The ATM says twenty.', 4], ['Which one do you trust?', 5],
  ['Both read copies of the same account,', 7], ['kept on two servers.', 4], ['Normally, change one and the other follows.', 7],
  ['Then the cable between them breaks.', 6], ["That's a network partition.", 4],
  ['You deposit ten dollars at server one.', 6], ['Now it says twenty.', 4], ['Server two never hears,', 4], ['so it still says ten.', 5],
  ['Now ask server two for your balance.', 7], ['It has two choices.', 4],
  ['It can say, “Try again later.”', 6], ['No answer, but never a wrong one.', 7], ["That's choosing consistency.", 3],
  ['Or it can answer right now: ten.', 7], ['A reply, but an old one.', 6], ["That's choosing availability.", 3],
  ['While the cable is broken,', 5], ["you can't guarantee both.", 4], ["That's the CAP theorem.", 4],
  ['So ask what hurts more.', 5], ['For payments, a wrong number.', 5], ['So wait.', 2], ['For a social feed, silence.', 5], ['So show older posts.', 4],
  ['Once the cable is fixed,', 5], ['the copies catch up,', 4], ['and you can have both again.', 6],
];
if (CAP.reduce((a, c) => a + c[1], 0) !== words.length) throw Error('caption token count mismatch ' + CAP.reduce((a, c) => a + c[1], 0) + ' vs ' + words.length);
let wi = 0;
const captions = CAP.map(([text, n]) => { const a = words[wi], b = words[wi + n - 1]; wi += n; return {start: r3(a.start + LEAD - 0.05), end: r3(b.end + LEAD + 0.25), text}; });
for (let i = 0; i < captions.length - 1; i++) captions[i].end = r3(Math.min(captions[i].end, captions[i + 1].start - 0.02));
captions[captions.length - 1].end = r3(Math.min(captions[captions.length - 1].end + 0.4, END - 0.05));
const project = {
  version: 1, style: 'B1', captionProfile: 'sample-v2', languageFallback: true, width: 1280, height: 720, fps: 30,
  voice: {path: 'vo/narration-v1.wav', lead: LEAD, tail: TAIL},
  captions, shots,
  word_cues: {file: 'vo/words.json', lead: LEAD, items: cues},
  sfx,
  music: {path: LIB + 'music/bgm-morning.mp3', gain: 0.018},
  ambience: [{path: LIB + 'rubberduck-general-100-2/sfx100v2_loop_ambient_01.ogg', start: 0, end: r3(S1 + 0.4), gain: 0.012, fadeOut: 0.4},
    {path: LIB + 'rubberduck-general-100-2/sfx100v2_loop_machine_01.ogg', start: r3(S1), end: END, gain: 0.02, fadeIn: 0.8, fadeOut: 1.0}],
  reference_review: {
    author_id: 'claude-opus-5-5-production-author',
    capability: {mode: 'limited', environment: 'Claude Code on macOS; local Node canvas + FFmpeg renderer; Gemini TTS (free tier)',
      limitations: [{capability: 'reference-guided character/prop image generation',
        observed: 'Gemini API key is free tier: gemini-3.1-flash-image returned HTTP 429 with free_tier limit 0; Chrome extension not connected. User chose option C (code-drawn art) on 2026-12-22.',
        impact: 'Characters and props are code-drawn fine-line art, not image-model drawings matched to the Ryan V4 reference; detail, line texture and expression range are below the sample. Not sample-equivalent.'}]},
  },
  metadata: {working_note: 'Preview scope: shots 0-2 (0–' + r3(S3) + 's). Source: GeeksforGeeks CAP theorem article; see source/citation.md.'},
};
fs.writeFileSync(ROOT + '/project.json', JSON.stringify(project, null, 2));
console.log('end', END, 'shots', shots.map(s => [s.start, s.end]), 'previewEnd', r3(S3), 'cues', cues.length, 'sfx', sfx.length);
