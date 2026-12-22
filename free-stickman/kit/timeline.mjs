// free-stickman timeline kit: builds a B1 manifest (project.json) from real word timings.
// Usage in a project's tools/build.mjs:
//   import {timeline} from '<skill>/kit/timeline.mjs';
//   const T = await timeline(ROOT);           // reads vo/words.json + vo/narration.wav duration
//   T.shot(start, end); T.pop(...); T.text(...); T.hit(...);
//   T.captions([['Phrase one.', 5], ...]);    // n = number of Whisper tokens per caption
//   T.write();
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';

export const SK = fs.realpathSync(process.env.STICKMAN_SKILL_DIR || path.join(os.homedir(), '.claude/skills/directing-stickman-videos'));
export const LIB = SK + '/assets/b-audio-library/audio/';
const {wordAt} = await import(SK + '/scripts/b-code-motion-kit.mjs');
const {springPop} = await import(SK + '/scripts/b1-ui-kit.mjs');
const {bStylePortraitSafeArea, bStyleCaptionLayout} = await import(SK + '/scripts/b-style-portrait.mjs');
export {springPop};
export const r3 = x => +(+x).toFixed(3);
export const COLORS = {ink: '#191916', navy: '#2B3A55', red: '#E5483B', green: '#3FA34D', gray: '#595F5A', light: '#9AA0A6', cable: '#2a2a2d'};

// PNG size without decoding (for portrait focal-region bounds).
function pngSize(file) { const b = Buffer.alloc(24); const fd = fs.openSync(file, 'r'); fs.readSync(fd, b, 0, 24, 0); fs.closeSync(fd); return {w: b.readUInt32BE(16), h: b.readUInt32BE(20)}; }

// ratio '16:9' (1280x720 output) or '9:16' (720x1280 output, design plane 1280 x 2275.56, native portrait contract).
export async function timeline(root, {ratio = '16:9', lead = 0.3, tail = 0.6, voice = 'vo/narration.wav', words: wordsFile = 'vo/words.json'} = {}) {
  root = path.resolve(root);
  const portrait = ratio === '9:16';
  if (!['16:9', '9:16'].includes(ratio)) throw Error('ratio must be 16:9 or 9:16');
  const DESIGN = portrait ? {w: 1280, h: 1280 * 1280 / 720} : {w: 1280, h: 720};
  // Portrait picture-safe box (default safe area .06/.12/.08/.18) and caption band top for 64-unit captions.
  // Portrait picture-safe box straight from the runtime (default safe area), minus a 2-unit margin.
  const SAFE = portrait ? (() => { const q = {style: 'B1', width: 720, height: 1280}, g = bStylePortraitSafeArea(q), c = bStyleCaptionLayout(q);
    return {left: Math.ceil(g.x) + 2, right: Math.floor(g.x + g.w) - 2, top: Math.ceil(g.y) + 2,
      bottom: Math.floor(Math.min(g.y + g.h, c.band_top - 24)) - 2, captionY: c.y}; })()
    : {left: 0, right: 1280, top: 0, bottom: 610, captionY: 653};
  let autoId = 0;
  const words = JSON.parse(fs.readFileSync(path.join(root, wordsFile), 'utf8')).words;
  const voiceDur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(root, voice)]).toString().trim();
  const END = r3(lead + voiceDur + tail);
  const shots = [], cues = [], sfx = [];
  let cur = null, captions = [];

  // Absolute video time of a spoken word. W searches from the current shot start; Wg from 0.
  const Wg = (word, occurrence = 0) => wordAt(words, word, {lead, occurrence, fromTime: 0});
  const W = (word, occurrence = 0) => wordAt(words, word, {lead, occurrence, fromTime: cur ? cur.start : 0});
  const rel = t => r3(t - cur.start);
  // shot(start, end, {intent, regions, background_ids}) — in 9:16 `intent` is required (what the eye reads first,
  // where the action sits). Omitted regions are measured automatically from the layers' bounds.
  const shot = (start, end, opts = {}) => { if (portrait && !(opts.intent && opts.intent.length >= 12)) throw Error('9:16 shot needs opts.intent (>=12 chars) describing its native composition');
    cur = {start: r3(start), end: r3(end), layers: []}; Object.defineProperty(cur, '_opts', {value: opts, enumerable: false}); shots.push(cur); return cur; };
  // Register a layer; `word` = [token, occurrence-within-shot] binds its `from` to that spoken word.
  function add(l, word) {
    if (!l.id) l.id = 'L' + (++autoId);
    if (l.type === 'text' && l.w === undefined && l.x > 600) l.w = (portrait ? SAFE.right : 1260) - l.x;
    cur.layers.push(l);
    if (word) cues.push({shot: shots.length - 1, layer: l.id, word: word[0], occurrence: word[1] ?? 0});
    return l;
  }
  // Image that springs in at absolute time `at` (needs a unique id + a motion reason).
  const pop = (id, img, x, y, w, at, reason, word, extra = {}) => { const t = rel(at);
    return add({type: 'image', id, path: img, x, y, w, pivotX: w / 2, pivotY: w / 2, from: t, keys: springPop(t), motion: {role: 'prop', reason}, ...extra}, word); };
  const text = (id, s, x, y, size, color, at, word, extra = {}) => add({type: 'text', id, text: s, x, y, size, bold: true, color, from: rel(at), ...extra}, word);
  const underline = (id, x, y, w, color, at, reason, word) => add({type: 'underline', id, x, y, w, color, lineWidth: 5, from: rel(at), keys: [{t: rel(at), progress: 0}, {t: rel(at) + 0.4, progress: 1}], motion: {role: 'information', reason}}, word);
  const hit = (time, file, gain, extra = {}) => sfx.push({kind: 'file', path: LIB + file, time: r3(time), gain, ...extra});
  const proc = (time, kind, gain) => sfx.push({kind, time: r3(time), gain});

  // Captions: [[script text, whisper token count], ...] in order; token counts must sum to words.length.
  function setCaptions(list) {
    const total = list.reduce((a, c) => a + c[1], 0);
    if (total !== words.length) throw Error(`caption token count ${total} != ${words.length} aligned words`);
    let wi = 0;
    captions = list.map(([t, n]) => { const a = words[wi], b = words[wi + n - 1]; wi += n; return {start: r3(a.start + lead - 0.05), end: r3(b.end + lead + 0.25), text: t}; });
    for (let i = 0; i < captions.length - 1; i++) captions[i].end = r3(Math.min(captions[i].end, captions[i + 1].start - 0.02));
    captions.at(-1).end = r3(Math.min(captions.at(-1).end + 0.4, END - 0.05));
  }

  // Conservative design-plane bounds of a layer across its keys (for portrait regions).
  function bounds(l) {
    const states = [l, ...(l.keys || []).map(k => ({...l, ...k}))]; let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const s of states) { let bx, by, bw, bh;
      if (l.type === 'image') { const d = pngSize(path.join(root, l.path)); bw = s.w; bh = s.w * d.h / d.w; bx = s.x; by = s.y; }
      else if (l.type === 'text') { bw = Math.min(l.w ?? 1e9, l.text.length * l.size * 0.62); bh = l.size * 1.25; bx = s.x; by = s.y; }
      else if (l.type === 'line') { const xs = l.points.map(p => p[0] + (s.x || 0)), ys = l.points.map(p => p[1] + (s.y || 0)); bx = Math.min(...xs) - 6; by = Math.min(...ys) - 6; bw = Math.max(...xs) - bx + 6; bh = Math.max(...ys) - by + 6; }
      else { bw = s.w || 200; bh = 36; bx = s.x; by = s.y - 30; }
      const sc = Math.max(s.scaleX ?? 1, s.scaleY ?? 1, 1.08); const cx = bx + bw / 2, cy = by + bh / 2; bw *= sc; bh *= sc;
      x0 = Math.min(x0, cx - bw / 2); y0 = Math.min(y0, cy - bh / 2); x1 = Math.max(x1, cx + bw / 2); y1 = Math.max(y1, cy + bh / 2); }
    return [x0, y0, x1, y1];
  }
  function portraitDescriptors() {
    for (const [i, s] of shots.entries()) { const o = s._opts || {};
      const bg = o.background_ids || [];
      let regions = o.regions;
      if (!regions) { const ids = s.layers.filter(l => !bg.includes(l.id)).map(l => l.id); let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        const bad = [];
        for (const l of s.layers) if (ids.includes(l.id)) { const b = bounds(l);
          if (b[0] < SAFE.left || b[1] < SAFE.top || b[2] > SAFE.right || b[3] > SAFE.bottom) bad.push(`${l.id} [${b.map(Math.round)}]`);
          x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); }
        if (bad.length) throw Error(`9:16 shot ${i}: layers leave the safe stage x ${SAFE.left}-${SAFE.right}, y ${SAFE.top}-${SAFE.bottom} (bounds incl. motion + pop overshoot): ${bad.join(', ')}`);
        x0 = Math.max(SAFE.left, x0 - 16); y0 = Math.max(SAFE.top, y0 - 16); x1 = Math.min(SAFE.right, x1 + 16); y1 = Math.min(SAFE.bottom, y1 + 16);
        const fx = Math.ceil(x0), fy = Math.ceil(y0);
        regions = [{id: `shot${i}-focus`, role: 'information', layer_ids: ids, region: {x: fx, y: fy, w: Math.floor(x1) - fx, h: Math.floor(y1) - fy}, intent: o.intent}]; }
      s.portrait = {intent: o.intent, ...(bg.length ? {background_ids: bg} : {}), regions};
    }
  }
  function write({music = 'music/bgm-morning.mp3', musicGain = 0.018, ambience, limitations, note = ''} = {}) {
    if (Math.abs(shots.at(-1).end - END) > 0.002) throw Error(`last shot must end at END=${END}`);
    if (portrait) portraitDescriptors();
    const project = {
      version: 1, style: 'B1', captionProfile: 'sample-v2', languageFallback: true,
      width: portrait ? 720 : 1280, height: portrait ? 1280 : 720, fps: 30, ...(portrait ? {portrait: {safe_area: {left: 0.06, right: 0.12, top: 0.08, bottom: 0.18}}} : {}),
      voice: {path: voice, lead, tail}, captions, shots,
      word_cues: {file: wordsFile, lead, items: cues}, sfx,
      music: {path: LIB + music, gain: musicGain},
      ambience: ambience ?? [{path: LIB + 'rubberduck-general-100-2/sfx100v2_loop_ambient_01.ogg', start: 0, end: END, gain: 0.012, fadeOut: 1.0}],
      reference_review: {author_id: 'claude-free-stickman-author', capability: {mode: 'limited',
        environment: 'Claude Code; local Node canvas + FFmpeg B1 renderer; Gemini TTS free tier',
        limitations: limitations ?? [{capability: 'reference-guided character/prop image generation',
          observed: 'free-stickman route: no paid image model; characters and props are code-drawn with kit/draw-kit.mjs',
          impact: 'Code-drawn fine-line art; detail and expression range below the Ryan V4 sample. Not sample-equivalent.'}]}},
      metadata: {working_note: note},
    };
    fs.writeFileSync(path.join(root, 'project.json'), JSON.stringify(project, null, 2));
    console.log(JSON.stringify({ratio, end: END, shots: shots.map(s => [s.start, s.end]), word_cues: cues.length, sfx: sfx.length, captions: captions.length}));
    return project;
  }
  return {ratio, portrait, DESIGN, SAFE, words, END, lead, tail, shots, get cur() { return cur; }, W, Wg, rel, shot, add, pop, text, underline, hit, proc, captions: setCaptions, write, springPop, r3};
}
