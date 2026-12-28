// Entry point of the ATLAS page. app.js has to come first: it puts the panels on the page
import { start } from '../../shared/js/app.js';
import './patterns.js';
import './detector/index.js';
import { config } from './config.js';

start(config);
