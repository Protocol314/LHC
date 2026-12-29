// Short explanations of the words these pages use most. The same eight on every page
import { el } from './util.js';
import { say, getLocale, onLocaleChange } from './i18n.js';

export const WORDS = ['bunch', 'injection', 'cavity', 'dipole', 'quadrupole', 'transfer', 'dump', 'detector'];
/** The same contents as plain text, without 3D. root: the way to the first folder of the site */
export function textLink(root) { const a = say(el('a'), 'ui.text'), to = () => { a.href = `${root}text/${getLocale()}.html`; }; to(); onLocaleChange(to); return el('p', { className: 'sub' }, a); }
/** One closed box with a line per word. Each line opens on its own */
export const wordList = () => el('details', { className: 'words' }, say(el('summary'), 'ui.words'),
  ...WORDS.map(w => { const d = el('details', {}, say(el('summary'), `word.${w}.name`), say(el('p'), `word.${w}.text`)); d.dataset.word = w; return d; }));
