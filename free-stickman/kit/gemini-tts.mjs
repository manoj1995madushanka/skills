// Project-local Gemini TTS adapter: one request, saves native audio, records mimeType. Usage: node gemini-tts.mjs MODEL VOICE TEXTFILE OUT_BASENAME
import fs from 'node:fs'; import crypto from 'node:crypto'; import {execFileSync} from 'node:child_process';
const [model, voice, textFile, out] = process.argv.slice(2);
const receipt = out + '.request.json'; if (fs.existsSync(receipt)) throw new Error('receipt exists; inspect first');
const rec = {model, voice, requested_at: new Date().toISOString(), status: 'submitted_or_unknown'}; fs.writeFileSync(receipt, JSON.stringify(rec, null, 2), {flag: 'wx'});
try {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {method: 'POST', headers: {'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY},
    body: JSON.stringify({contents: [{role: 'user', parts: [{text: fs.readFileSync(textFile, 'utf8')}]}], generationConfig: {responseModalities: ['AUDIO'], speechConfig: {voiceConfig: {prebuiltVoiceConfig: {voiceName: voice}}}}})});
  if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + (await r.text()).slice(0, 300));
  const d = await r.json(); const p = (d.candidates?.[0]?.content?.parts || []).map(x => x.inlineData).find(x => x?.mimeType?.startsWith('audio/'));
  if (!p) throw new Error('no audio part; finish=' + d.candidates?.[0]?.finishReason);
  rec.mimeType = p.mimeType; rec.usage = d.usageMetadata; const b = Buffer.from(p.data, 'base64');
  let wav = out + '.wav';
  if (/L16|pcm/i.test(p.mimeType)) { const rate = Number(p.mimeType.match(/rate=(\d+)/)?.[1] || 24000); fs.writeFileSync(out + '.raw', b); execFileSync('ffmpeg', ['-v','error','-f','s16le','-ar',String(rate),'-ac','1','-i',out+'.raw',wav]); fs.unlinkSync(out+'.raw'); }
  else { const ext = p.mimeType.split('/')[1].split(';')[0]; const src = out + '.native.' + ext; fs.writeFileSync(src, b); execFileSync('ffmpeg', ['-v','error','-i',src,'-ar','24000','-ac','1',wav]); rec.native = src; }
  Object.assign(rec, {status: 'complete', output: wav, sha256: crypto.createHash('sha256').update(fs.readFileSync(wav)).digest('hex')});
} catch (e) { rec.status = 'failed'; rec.error = e.message; console.error(e.message); process.exitCode = 1; }
finally { fs.writeFileSync(receipt, JSON.stringify(rec, null, 2)); }
console.log(JSON.stringify(rec));
