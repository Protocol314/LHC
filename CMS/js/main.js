// Entry point: registers the patterns and the parts of CMS, then starts the page
import { start } from '../../shared/js/app.js'; // first, so the shared modules load in their usual order
import './patterns.js';
import './detector/index.js';
import { config } from './config.js';
import { texts } from '../../shared/locales/index.js';
import en from '../../shared/locales/en/cms.js';

start(config, () => texts(en, () => import('../../shared/locales/ko/cms.js')));
