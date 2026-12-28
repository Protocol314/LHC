// Dimensions used by several parts of the ATLAS model
import { OCT } from '../../shared/js/util.js';

export const FLOOR = -13.4;                // cavern floor height (m)
export const DECKS = [-9,-5,-1,3,7,11];    // walkway heights (m)
export const LG = k => OCT*k, SM = k => OCT*(k+.5), K8 = [0,1,2,3,4,5,6,7]; // azimuths of the eight large and eight small sectors
