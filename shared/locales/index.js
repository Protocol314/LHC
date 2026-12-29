// Brings in the texts of one page. Every page also uses the common ones
import { addTexts } from '../js/i18n.js';
import common from './en/common.js';

export const texts = (en, ko) => Promise.all([addTexts(common, () => import('./ko/common.js')), addTexts(en, ko)]);
