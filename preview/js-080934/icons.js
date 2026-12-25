// Own line icons (24×24, drawn with the text colour). Older screens still write emoji in their HTML;
// iconize() swaps those for these icons, so the whole app has one style. Emoji inside French content are left alone.
const P = {
  sound: '<path d="M4 9.5v5h3.5L12 18.5V5.5L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',
  slow: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l-3 2.5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
  person: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c.8-4 3.9-6 7.5-6s6.7 2 7.5 6"/>',
  letters: '<path d="M3 18 7.5 6 12 18M4.5 14h6"/><circle cx="17" cy="14.5" r="3.5"/><path d="M20.5 11v7"/>',
  cards: '<rect x="3.5" y="7" width="13" height="13" rx="2.5"/><path d="M8 3.5h9.5a3 3 0 0 1 3 3V16"/>',
  head: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6.5" rx="1.5"/><rect x="17" y="14" width="4" height="6.5" rx="1.5"/>',
  book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5V20"/>',
  rule: '<path d="M4 19.5h16L4 4.5zM8 15.5h4.2L8 11.5z"/>',
  talk: '<path d="M4 5h16v11H11l-4.5 4v-4H4z"/>',
  pen: '<path d="M4 20l1-4.5L16.5 4 20 7.5 8.5 19zM14 6.5 17.5 10"/>',
  paper: '<path d="M6 3h8.5L19 7.5V21H6zM14 3v5h5M9 13h6M9 16.5h6"/>',
  note: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 3.5v17M12.5 8.5H16"/>',
  loop: '<path d="M4.5 11a7.5 7.5 0 0 1 13-4l2 2M19.5 4.5V9H15M19.5 13a7.5 7.5 0 0 1-13 4l-2-2M4.5 19.5V15H9"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/>',
  radio: '<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M7 9l10-5"/><circle cx="8.5" cy="14.5" r="2.3"/><path d="M14 13h4M14 16h4"/>',
  flame: '<path d="M12 3c.5 3.5 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2 1-3.5 2.2-4.5.3 1.5 1 2.3 1.8 2.5C10.5 9 10.5 6 12 3z"/>',
  leaf: '<path d="M12 21v-5M12 3l2 3.5 2.5-1-.5 4 3.5-1-1 2.5 2.5 1.5-4 3 .5 1.5L12 16l-5.5 1 .5-1.5-4-3L5.5 11l-1-2.5 3.5 1-.5-4 2.5 1z"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  bin: '<path d="M4.5 6.5h15M9 6.5V4h6v2.5M6.5 6.5 7.5 20h9l1-13.5M10 10.5v6M14 10.5v6"/>',
  pin: '<path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0C5.5 15 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/>',
  bulb: '<path d="M9 17.5h6M10 20.5h4M12 3.5a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2v1.1h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3.5z"/>',
  done: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.8 2.8L16.2 9.5"/>',
  play: '<path d="M7.5 5v14l11-7z" fill="currentColor"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="1.5" fill="currentColor"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="3"/>',
  back1: '<path d="M18 6v12l-9-6zM6.5 6v12"/>', fwd1: '<path d="M6 6v12l9-6zM17.5 6v12"/>',
  star: '<path d="M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8L7 19l1.1-5.5L4 9.7 9.6 9z"/>',
  down: '<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/>', up: '<path d="M12 15.5V4.5M7.5 9 12 4.5 16.5 9M5 20h14"/>',
  swipe: '<rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M12 16V8.5M9 11l3-3 3 3"/>',
  pieces: '<rect x="3.5" y="4.5" width="9" height="6.5" rx="2"/><rect x="11.5" y="13" width="9" height="6.5" rx="2"/><path d="M15.500 5v5M13 7.500h5"/>',
  scene: '<path d="M4 9h16l-1.5 11h-13zM8 9c0-3 1.5-5 4-5s4 2 4 5"/>',
  cross: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>', warn: '<path d="M12 4 3 19.5h18zM12 10v4.5M12 17v.3"/>', hash: '<path d="M9 4 7 20M17 4l-2 16M4.5 9H20M4 15h15.5"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>',
  split: '<path d="M7 20V9M7 9a3 3 0 1 0 0-.1M17 4v11M17 15a3 3 0 1 0 0 .1"/>', ear: '<path d="M7 10a5 5 0 0 1 10 0c0 4-4 4.5-4 8a2.5 2.5 0 0 1-5 0M9.8 10a2.2 2.2 0 0 1 4.4 0c0 1.5-1.7 1.8-1.7 3.5"/>',
};
export const icon = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || P.done}</svg>`;
const MAP = { '⏱': 'slow', '🏙': 'scene', '🔊': 'sound', '🐢': 'slow', '🎤': 'mic', '🎙': 'mic', '🔤': 'letters', '🃏': 'cards', '🎧': 'head', '📖': 'book', '📐': 'rule', '🗣': 'talk', '✍': 'pen', '📝': 'paper', '📒': 'note',
  '🔁': 'loop', '🎯': 'target', '💬': 'talk', '📻': 'radio', '🔥': 'flame', '🍁': 'leaf', '📋': 'copy', '🗑': 'bin', '📍': 'pin', '💡': 'bulb', '🎉': 'done', '▶': 'play', '■': 'stop', '⏮': 'back1', '⏭': 'fwd1',
  '⭐': 'star', '📕': 'book', '⬇': 'down', '⬆': 'up', '🔒': 'lock', '🔎': 'search', '⚠': 'warn', '🔢': 'hash', '🔗': 'link', '⚥': 'split', '👂': 'ear', '👤': 'person', '✕': 'cross' };
const RE = new RegExp('(' + Object.keys(MAP).join('|') + ')\\ufe0f?\\ufe0e?', 'u');
function swap(node) {
  if (!node.parentNode) return;      // already replaced by a newer text
  if (node.nodeType === 3) {
    if (/ [?!:;»]/.test(node.data) && node.parentElement?.closest('[lang=fr]')) node.data = node.data.replace(/ ([?!:;»])/g, '\u00a0$1');   // French keeps “ ?” on the same line
    const t = node.data;
    if (t.length > 4000 || node.parentElement?.closest('[lang=fr],textarea,option,script,style')) return;
    const m = RE.exec(t); if (!m) return;
    const box = document.createElement('template'); box.innerHTML = icon(MAP[m[1]]);
    const rest = node.splitText(m.index); rest.data = rest.data.slice(m[0].length);
    const b = node.parentElement.closest('button'); node.parentNode.insertBefore(box.content, rest); if (m[1] === '🔊' && b && !b.textContent.trim() && !b.hasAttribute('aria-label')) b.setAttribute('aria-label', 'Listen');      // a screen reader needs a name
    swap(rest);
  } else if (node.nodeType === 1) [...node.childNodes].forEach(swap);
}
// Runs before the browser paints, so the emoji are never visible.
export function initIcons() {
  swap(document.body);
  new MutationObserver(l => l.forEach(m => (m.type === 'characterData' ? swap(m.target) : m.addedNodes.forEach(swap)))).observe(document.body, { childList: true, subtree: true, characterData: true });
}
