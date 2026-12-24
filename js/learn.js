// What the learner already knows. Feed, sentence building, scenes, listening lessons and the daily minute all draw from here,
// so nothing shows up before it was taught.
import { state } from './store.js';
import { C } from './content.js';
import { zeroLessons, fromZero } from './path.js';

export const lessonDone = id => !fromZero() || !!state.zero[id];
export const wordLessons = () => zeroLessons().filter(l => l.kind !== 'letter');
export const openBlocks = () => (C.v2.blocks?.blocks || []).filter(b => lessonDone(b.after));
export const openScenes = () => (C.v2.scenes?.scenes || []).filter(s => lessonDone(s.after));
export const nextBlock = () => openBlocks().find(b => !state.build[b.id]);
export const nextScene = () => openScenes().find(s => !state.scenes[s.id]);
export const nextEar = () => wordLessons().filter(l => lessonDone(l.id)).find(l => !state.ear[l.id]);
export const put = (tpl, x) => tpl.replace('{}', x);
