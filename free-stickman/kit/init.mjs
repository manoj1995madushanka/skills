// Scaffold a free-stickman project. Usage: node init.mjs /abs/project-dir [--ratio 16:9|9:16]
// Creates the B1 manifest scaffold, folders, and starter tools/draw-art.mjs + tools/build.mjs.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {execFileSync} from 'node:child_process';
const KIT = path.dirname(new URL(import.meta.url).pathname);
const SK = fs.realpathSync(process.env.STICKMAN_SKILL_DIR || path.join(os.homedir(), '.claude/skills/directing-stickman-videos'));
const dir = path.resolve(process.argv[2] || ''); if (!process.argv[2]) { console.error('usage: node init.mjs /abs/project-dir'); process.exit(2); }
const ri = process.argv.indexOf('--ratio'); const RATIO = ri > 0 ? process.argv[ri + 1] : '16:9';
if (!['16:9', '9:16'].includes(RATIO)) { console.error('--ratio must be 16:9 or 9:16'); process.exit(2); }
if (fs.existsSync(path.join(dir, 'project.json'))) { console.error('project.json already exists; refusing to overwrite'); process.exit(1); }
execFileSync(process.execPath, [SK + '/scripts/autopilot.mjs', 'init', dir, '--style', 'B1', '--ratio', RATIO], {stdio: 'inherit'});
for (const d of ['vo', 'art', 'tools', 'source', 'review']) fs.mkdirSync(path.join(dir, d), {recursive: true});
fs.writeFileSync(path.join(dir, 'tools/draw-art.mjs'), `// Story-specific art. Stock assets first, then new poses/props with the kit.
import {execFileSync} from 'node:child_process';
import * as K from '${KIT}/draw-kit.mjs';
const OUT = new URL('../art', import.meta.url).pathname;
execFileSync(process.execPath, ['${KIT}/library.mjs', OUT], {stdio: 'inherit'}); // stock poses + props
K.setOut(OUT);
// Example new pose (400x560 box, feet near y=534, dir 1 = faces right):
// { const [c, ctx] = K.canvas(400, 560); K.setSeed(301);
//   K.figure(ctx, {head: [200, 130], r: 42, dir: 1, neck: [200, 172], hip: [200, 352],
//     arms: [{s: [200, 214], e: [250, 260], h: [300, 230]}, {s: [200, 214], e: [160, 280], h: [150, 340], behind: true}],
//     legs: [[[200, 352], [172, 446], [150, 534], 0], [[200, 352], [228, 446], [250, 534], 0]], face: K.faces.joy});
//   K.save(c, 'p-new.png'); }
`);
fs.writeFileSync(path.join(dir, 'tools/build.mjs'), `import {timeline, LIB, COLORS as C} from '${KIT}/timeline.mjs';
const ROOT = new URL('..', import.meta.url).pathname;
const T = await timeline(ROOT, {ratio: '${RATIO}'});
const {W, Wg, rel, shot, add, pop, text, underline, hit, proc, END} = T;
// Shot boundaries at phrase onsets minus ~0.2 s; last shot ends at END. See examples/cap-theorem/build.mjs.
${RATIO === '9:16' ? "// 9:16: design plane 1280 x 2275.56; keep art inside T.SAFE; every shot needs {intent}.\n// shot(0, Wg('both') - 0.25, {intent: 'Puzzled actor top-centre, phone and ATM stacked below, captions clear.'}); ..." : "// shot(0, Wg('both') - 0.25); ..."}
// T.captions([['Script phrase.', whisperTokenCount], ...]);
// T.write({note: 'topic'});
`);
console.log(JSON.stringify({project: dir, ratio: RATIO, next: ['write vo/narration.txt', 'node KIT/gemini-tts.mjs ...', 'align', 'edit tools/draw-art.mjs + tools/build.mjs']}));
