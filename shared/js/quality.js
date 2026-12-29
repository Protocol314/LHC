// Resolution that follows the speed of the computer, one step at a time
/** levels: number of steps, 0 is the best. down, up: mean time between two pictures (ms) above which a step down and below which a step up follows. soon, calm: how long that has to last. hold: nothing is measured for this long after a change */
export function createQuality({ levels = 4, down = 34, up = 24, soon = 400, calm = 2000, hold = 1000 } = {}) {
  let level = 0, sum = 0, n = 0, good = 0, wait = 0, patience = calm, risen = false;
  const change = d => { if (d > 0) { patience = risen ? Math.min(patience*2, 8*calm) : patience; risen = false; } else risen = true; level += d; sum = n = good = 0; wait = hold; return level; }; // a step up that has to be taken back is tried again later and later, so that the picture does not flicker
  return {
    get level() { return level; },
    /** ms: true time since the picture before. Call it only for pictures that follow each other directly */
    frame(ms) {
      if (!(ms > 0) || ms > 1000) { sum = n = 0; return level; } if (wait > 0) { wait -= ms; return level; }
      sum += ms; n++; if (sum < soon || n < 5) return level; const mean = sum/n; good = mean < up ? good+sum : 0; sum = n = 0;
      return mean > down && level < levels-1 ? change(1) : good >= patience && level > 0 ? change(-1) : level;
    },
    /** After a pause the measurement starts again, the step stays */
    pause() { sum = n = 0; },
    reset() { level = sum = n = good = wait = 0; patience = calm; risen = false; },
  };
}
/** One sharp picture after everything has come to rest. moved(now) is called with every picture, still(now) while nothing is drawn. still returns true once */
export function createRest(delay = 150) { let since = null; return { moved(now) { since = now; }, still(now) { if (since === null || now-since < delay) return false; since = null; return true; } }; }
