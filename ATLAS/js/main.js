// Entry point of the ATLAS page. app.js has to come first: it puts the panels on the page
import { start } from '../../shared/js/app.js';
import './patterns.js';
import './detector/index.js';
import { config } from './config.js';
import { texts } from '../../shared/locales/index.js';
import en from '../../shared/locales/en/atlas.js';

start(config, () => texts(en, () => import('../../shared/locales/ko/atlas.js')));
