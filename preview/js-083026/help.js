// English help for beginners (v2.1): how much English to show, tip cards, skill colours.
import { state, today } from './store.js';
import { latest } from './v2.js';
import { nclc } from './scoring.js';
import { esc } from './ui.js';
import { stage } from './path.js';

// 'lots' = English always shown · 'some' = tap "English" to show · 'none' = French only.
// 'auto' (default) starts at Lots and steps down as your mock/placement levels go up.
export function enMode() {
  const m = state.settings.enHelp || 'auto';
  if (m !== 'auto') return m;
  if (stage() < 2) return 'lots';
  const lv = ['listening', 'reading'].map(k => { const l = latest(k); return l ? nclc(k, l.score) : null; }).filter(x => x != null);
  if (!lv.length) return 'lots';
  const avg = lv.reduce((a, b) => a + b, 0) / lv.length;
  return avg >= 6 ? 'none' : avg >= 4 ? 'some' : 'lots';
}
export const EN_LABEL = { lots: 'Lots', some: 'Some', none: 'None' };

// Which colour a plan block or screen uses.
export const SKILL_OF = { words: 'words', listening: 'listening', reading: 'reading', speaking: 'speaking', writing: 'writing',
  grammar: 'grammar', shadowing: 'speaking', zero: 'grammar', build: 'grammar', scenes: 'listening', ear: 'listening', prac: 'listening', repeat: 'speaking', mockLR: 'mock', mockWS: 'mock' };

// Reading text types, in English.
export const KIND_EN = { article: 'news article', courriel: 'email', annonce: 'ad / notice', avis: 'public notice', message: 'message',
  panneau: 'sign', menu: 'menu', texto: 'text message', horaire: 'timetable', 'carte postale': 'postcard', 'étiquette': 'label',
  'témoignage': 'personal story', 'règlement': 'rules', lettre: 'letter', 'publicité': 'advert', forum: 'forum post', opinion: 'opinion piece',
  'courrier des lecteurs': 'letter to the editor', affiche: 'poster' };

// Short tips in plain English, one per question type.
export const TIPS = {
  number: ['Numbers', 'Listen for the whole number. 70 = soixante-dix (60+10), 80 = quatre-vingts (4×20), 90 = quatre-vingt-dix. Prices: "cinq dollars cinquante" = $5.50. Times often use 24 h: "dix-sept heures" = 5 p.m.'],
  detail: ['Details', 'Read the question first and find the key word (who? when? where? how many?). Then listen or read only for that piece of information.'],
  vocab: ['New words', 'You don\'t need every word. Look at the words around it to guess the meaning. Tap any French word to see it in English.'],
  gist: ['Main idea', 'Ask yourself: what is this text or talk mostly about, and why was it made? Ignore small details.'],
  inference: ['Hidden meaning', 'The answer is not said directly. Look at tone words (heureux = happy, déçu = disappointed, malheureusement = unfortunately).'],
  speed: ['Fast speech', 'French links words together: "les amis" sounds like "lé-za-mi". Quebec speakers also squeeze words: "chu" = je suis, "t\'es" = tu es, "faque" = so. Slow the voice down (0.8×) and replay one sentence at a time.'],
};
// Show the tip open the first time you see that type today, closed after that.
export function tipCard(tag) {
  const t = TIPS[tag]; if (!t || enMode() === 'none') return '';
  state.tipsSeen ||= {};
  const key = today() + '|' + tag; const first = !state.tipsSeen[key];
  state.tipsSeen = Object.fromEntries(Object.entries(state.tipsSeen).filter(([k]) => k.startsWith(today())));
  state.tipsSeen[key] = true;
  return `<details class="tip" ${first ? 'open' : ''}><summary>Tip: ${esc(t[0])}</summary><p>${esc(t[1])}</p></details>`;
}
// English line under French (hidden unless shown).
export const enHtml = (s, cls = 'en') => s ? `<span class="${cls}" lang="en">${esc(s)}</span>` : '';
