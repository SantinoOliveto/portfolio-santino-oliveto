// Señal "la intro terminó": el loader la dispara al soltar la pantalla (o enseguida si se saltea)
// y el hero arranca su entrada con ella. Llega tarde o temprano, el callback corre una sola vez.
let done = false;
const waiting = new Set<() => void>();

export function onIntro(cb: () => void) {
  if (done) {
    cb();
    return () => {};
  }
  waiting.add(cb);
  return () => void waiting.delete(cb);
}

export function finishIntro() {
  if (done) return;
  done = true;
  waiting.forEach((cb) => cb());
  waiting.clear();
}

// Lo lee el script inline del <head> antes de pintar: si está, el loader no aparece.
export const INTRO_KEY = "tato-intro";
