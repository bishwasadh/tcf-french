// The real-looking pictures that stand still: photos of things and places, and the pictures of js/people.js without movement. No drawing is lost: it stands under every picture and is shown when a file can't be loaded.
// Knows nothing about the page, so that js/art.js can use it anywhere. js/content.js says which pictures there are.
let live = null, photos = null, city = null;
export const setPhotos = (l, p, c) => { live = l; photos = p; city = c; };
const place = id => live?.places?.[id], at = f => live.dir + f;
export const hasLive = id => !!place(id);
// The same picture without movement, for covers and lists. drawn = what is shown when the file can't be loaded.
const drawings = new Map();
export const photo = (src, drawn, cls = '') => { drawings.set(src, drawn); return `<img class="art ${cls}" src="${src}" alt="" decoding="async" data-real>`; };
export const stillOf = (id, drawn) => (place(id) ? photo(at(place(id).still), drawn) : drawn);
export const thumbOf = (id, drawn) => (place(id) ? photo(at(place(id).thumb), drawn, 'mini') : drawn);
// Real photos of things (data/v2/photos.json, made by tools/pictures/words.py), by the name of the drawn thing in art.js.
// Drawn things that have no photo of their own but look like another one.
const SAME = { web: 'laptop', tools: 'wrench', trap: 'warn', route: 'map', arrow: 'right', photo: 'camera', timer: 'stopw', moretime: 'clock', week: 'cal', calyes: 'cal', bubble: 'talk', handshake: 'two', nametag: 'badge', goout: 'door', comein: 'door', arrowup: 'up', cards: 'book', cv: 'paper', form: 'paper', charger: 'plug', sit: 'chair', me: 'p3', bowl: 'soup', toobig: 'coat', weigh: 'scales', spray: 'broom', hurry: 'clock', voice: 'lips', apps: 'phone', recipe: 'book', near: 'beside', bigs: 'tower', face: 'two', addbowl: 'pot', turn: 'detour', thumbdown: 'no', fall: 'warn' };
const own = n => !!(photos?.of[n] || live?.faces?.[n]), real = n => (own(n) ? n : SAME[n]);
export const hasPhoto = n => own(n) || own(SAME[n]);
export const photoSrc = (n0, small, n = real(n0)) => (photos?.of[n] ? photos.dir + photos.of[n][small ? 1 : 0] : at(live.faces[n][small ? 1 : 0]));      // things, or people with a job or a feeling (live.faces)
export const photoOf = (n, drawn, small, cls = '') => (hasPhoto(n) ? photo(photoSrc(n, small), drawn, `${photos?.of[real(n)] ? 'thing ' : ''}${small ? 'mini ' : ''}${cls}`) : drawn);
// Things without anything behind them, to stand in front of a room: the radio of a recording.
export const cutOf = (n, drawn) => (live?.cut?.[n] ? photo(at(live.cut[n]), drawn, 'mini cut') : drawn);
// The rooms behind a person who asks something, out of focus like everything behind people here.
const ROOMS = ['s03', 's06', 's10', 's13', 's15', 'r03', 'r07', 'r01', 's01', 'r19'];
export const roomOf = (k, drawn) => { const L = ROOMS.filter(hasLive); return live?.solo && L.length ? photo(at(place(L[k % L.length]).bg), drawn) : drawn; };
// One person alone, without a place: the teacher, the examiner, the people of a recording (talker and asker in js/art.js give the name and the drawing). mood: '' · 'joy' · 'sad'
export const alone = new Map();
export const soloHtml = (n, drawn, { mood = '', cls = '' } = {}) => { if (!live?.solo?.[n]) return drawn; alone.set(n + mood, drawn); return `<canvas class="acts solo ${cls}" data-solo="${n}" data-mood="${mood}" aria-hidden="true"></canvas>`; };
// Real things that carry a word (tools/pictures/signs.py): a street sign, a blackboard, wooden letters... { src, at: [[x, y, w, h] ...] } in parts of the picture, or null. js/art.js writes on them.
export const signOf = k => (live?.signs?.[k] ? { src: at(live.signs[k][0]), at: live.signs[k][1] } : null);
export const keepDrawn = (k, drawn) => { drawings.set(k, drawn); return k; };
globalThis.document?.addEventListener('error', e => { const i = e.target; if (i.matches?.('image[data-sign]')) { const s = i.closest('svg'); if (s) s.outerHTML = drawings.get(i.dataset.sign) || ''; return; } if (i.matches?.('img[data-real]')) i.outerHTML = drawings.get(i.getAttribute('src')) || ''; }, true);
// All pictures are saved for later, one by one, when the app has been open for a while: then they are there without internet too.
export async function savePictures() {
  if (!navigator.serviceWorker?.controller || navigator.connection?.saveData || !live) return;
  const box = await caches.open('tcf-pic'), have = new Set((await box.keys()).map(r => new URL(r.url).pathname.split('/').pop()));
  const L = [...Object.values(live.places).flatMap(p => [p.thumb, p.still, p.bg]), ...Object.values(live.cut || {}), ...Object.values(live.signs || {}).map(x => x[0]), ...Object.values(live.people).flatMap(q => [q.face, q.body[0], q.head[0], q.mouth[0], q.eyes[0]]), ...Object.values(live.solo || {}).flatMap(q => [q.body[0], q.head[0], q.mouth[0], q.eyes[0], q.moods[0]]), ...Object.values(live.faces || {}).flat()].filter(f => f && !have.has(f));
  const T = Object.values(photos?.of || {}), things = [...T.map(x => x[1]), ...T.map(x => x[0])].filter(f => !have.has(f)).map(f => photos.dir + f);
  const sounds = ['talk', 'hall', 'bus', 'metro', 'street', 'park', 'kitchen', 'sea', 'wind'].filter(n => !have.has(n + '.mp3')).map(n => `data/pic/sound/${n}.mp3`);
  for (const f of [...L.map(at), ...['off', 'on'].filter(k => city && !have.has(city[k])).map(k => at(city[k])), ...things, ...sounds]) { try { await fetch(f); } catch { return; } await new Promise(r => setTimeout(r, 250)); }
}
