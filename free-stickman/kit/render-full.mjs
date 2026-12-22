// Render the whole timeline (any length) with the installed B1 runtime: same loader, painter, mixer, encoder
// and evidence extraction as `autopilot.mjs render`, without the CLI's independent-review approval gate.
// Output: PROJECT/output/film.mp4 (+ .srt/.vtt, contact sheet, film-reference evidence). Status stays
// "pending_independent_review". Usage: node render-full.mjs /abs/project.json [--replace]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const SK = fs.realpathSync(process.env.STICKMAN_SKILL_DIR || path.join(os.homedir(), '.claude/skills/directing-stickman-videos')) + '/scripts/';
const {loadProject} = await import(SK + 'autopilot-core.mjs');
const {render} = await import(SK + 'autopilot-render.mjs');
const out = await render(loadProject(path.resolve(process.argv[2])), {full: true, replace: process.argv.includes('--replace')});
console.log(JSON.stringify({output: out.output, duration: out.duration, visual_acceptance: out.visual_acceptance, delivery_ready: out.delivery_ready}, null, 2));
