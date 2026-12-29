// Short explanations of the words these pages use most. The same eight on every page
import { el } from './util.js';
import { say } from './i18n.js';

export const WORDS = ['bunch', 'injection', 'cavity', 'dipole', 'quadrupole', 'transfer', 'dump', 'detector'];
/** One closed box with a line per word. Each line opens on its own */
export const wordList = () => el('details', { className: 'words' }, say(el('summary'), 'ui.words'),
  ...WORDS.map(w => { const d = el('details', {}, say(el('summary'), `word.${w}.name`), say(el('p'), `word.${w}.text`)); d.dataset.word = w; return d; }));
