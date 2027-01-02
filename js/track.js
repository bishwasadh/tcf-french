// Many short clips as one long recording, so that a lesson goes on when the phone is locked: a locked phone stops every timer, but not a recording that plays.
// All our clips have the same shape (mp3, 44.1 kHz, mono, 80 kbit/s), so their frames can stand one after the other. Nothing is decoded and no sound is changed.
import { atPace, stop } from './speech.js';
import { watch } from './wave.js';
import { countPlayer } from './hours.js';
const FRAME = 1152 / 44100, SIZE = [261, 262], QUIET = Uint8Array.from({ length: SIZE[0] }, (_, i) => [0xFF, 0xFB, 0x60, 0xC0][i] || 0);      // a frame without any sound

// The frames of a clip. The tag in front and the first frame that only describes the file stay out. null = the clip has another shape.
export function framesOf(b) {
  let i = b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33 ? 10 + (b[6] << 21 | b[7] << 14 | b[8] << 7 | b[9]) : 0, from = i; const at = [];
  while (i + 4 <= b.length && b[i] === 0xFF && b[i + 1] >> 5 === 7) {
    if (b[i + 1] !== 0xFB || (b[i + 2] & 0xFC) !== 0x60 || b[i + 3] >> 6 !== 3) return null;
    at.push(i); i += SIZE[b[i + 2] >> 1 & 1];
  }
  if (!at.length) return null; if (i > b.length) i = at.pop();      // a last frame that is cut off
  const tag = String.fromCharCode(...b.slice(from + 21, from + 25)); if (tag === 'Info' || tag === 'Xing') at.shift();
  return { data: b.subarray(at[0] ?? i, i), n: at.length, at };
}
const files = new Map();
const load = u => { if (!files.has(u)) files.set(u, fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.arrayBuffer(); }).then(b => framesOf(new Uint8Array(b))).catch(e => { files.delete(u); throw e; })); return files.get(u); };

// parts of a step: { url } a clip, { url, cut: [first frame, frames] } a piece of a longer file, { gap: ms } silence, { mark: true } the moment when the answer may be read.
export async function buildTrack(steps) {
  const urls = [...new Set(steps.flatMap(s => s.parts.map(p => p.url)).filter(Boolean))], F = new Map(); let k = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { while (k < urls.length) { const u = urls[k++], f = await load(u); if (!f) throw new Error('another shape: ' + u); F.set(u, f); } }));
  const out = [], at = [], mark = []; let n = 0;
  for (const s of steps) {
    at.push(n * FRAME); let m = n;
    for (const p of s.parts) {
      if (p.gap) for (let g = Math.round(p.gap / 1000 / FRAME); g > 0; g--) { out.push(QUIET); n++; }
      else if (p.mark) m = n;
      else { const f = F.get(p.url); if (p.cut) { const [a, c] = p.cut, z = f.at[a + c] ?? f.at[0] + f.data.length; out.push(f.data.subarray(f.at[a] - f.at[0], z - f.at[0])); n += c; } else { out.push(f.data); n += f.n; } }
    }
    mark.push(m * FRAME);
  }
  return { blob: new Blob(out, { type: 'audio/mpeg' }), at, mark, sec: n * FRAME };
}

// One player for the whole time, so that an iPhone lets the next lesson start by itself. The buttons of the locked screen and of the headphones work, too.
const player = watch(new Audio()); countPlayer(player); let url = '', H = {};
const session = navigator.mediaSession;
// WebKit forgets a place that is set before the recording is read, and some versions also one that is set while it is paused: they begin at the start.
// So the wanted place is kept until the player really is there, and asked for again when it starts to play.
let want = null, tries = 0; const jump = () => { if (want === null) return; if (Math.abs(player.currentTime - want) < .6 || tries > 4) { want = null; return; } tries++; player.currentTime = want; };
for (const e of ['loadedmetadata', 'playing', 'seeked']) player.addEventListener(e, () => { if (e !== 'seeked' || !player.paused || Math.abs(player.currentTime - want) < .6) jump(); });
player.addEventListener('timeupdate', () => { if (want === null && !player.seeking) H.time?.(player.currentTime); }); player.addEventListener('ended', () => H.end?.());
for (const e of ['play', 'pause']) player.addEventListener(e, () => H.state?.(!player.paused));
const handler = (k, f) => { try { session?.setActionHandler(k, f); } catch { } };
export const track = {
  open(blob, { title, time, end, state, back, next }) {
    want = null; H = { time, end, state }; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob); player.src = url; atPace(player, track.rate);
    if (session && window.MediaMetadata) session.metadata = new window.MediaMetadata({ title, artist: 'TCF French', album: 'Lessons for your ears', artwork: [{ src: new URL('icons/icon-512.png', document.baseURI).href, sizes: '512x512', type: 'image/png' }] });
    handler('play', () => track.play()); handler('pause', () => player.pause()); handler('previoustrack', back); handler('nexttrack', next);
  },
  // In the tap, while the sound is still being put together: afterwards an iPhone lets it start by itself.
  warm() { stop(); if (url) URL.revokeObjectURL(url); player.src = url = URL.createObjectURL(new Blob([QUIET, QUIET, QUIET], { type: 'audio/mpeg' })); player.play().catch(() => { }); },
  play: async () => { stop(); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } atPace(player, track.rate); await player.play().catch(() => H.state?.(false)); },
  pause() { player.pause(); },
  seek(t) { want = t + .01; tries = 0; if (player.readyState) jump(); },
  close() { want = null; H = {}; if (!url) return; player.pause(); player.removeAttribute('src'); URL.revokeObjectURL(url); url = ''; for (const k of ['play', 'pause', 'previoustrack', 'nexttrack']) handler(k, null); if (session) session.metadata = null; try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch { } },
  rate: .9,
};
