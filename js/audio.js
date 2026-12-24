import { son } from './state.js';

let ctx;
function note(freq, debut, duree, { type = 'sine', volume = .12, vers } = {}) {
  const t = ctx.currentTime + debut, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (vers) o.frequency.exponentialRampToValueAtTime(vers, t + duree);
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + .008);
  g.gain.exponentialRampToValueAtTime(.0001, t + duree);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + duree + .02);
}
const PARTITIONS = {
  juste() { note(150, 0, .12, { type: 'triangle', vers: 55, volume: .3 }); note(587, .16, .5); note(880, .26, .6, { volume: .07 }); },
  faux() { note(130, 0, .16, { type: 'triangle', vers: 60, volume: .25 }); note(98, .14, .22, { type: 'triangle', volume: .16 }); },
  montee() { [196, 247, 294, 392, 494, 587, 784].forEach((f, n) => note(f, n * .85, 1.6, { volume: .08 })); },
};
export function jouer(nom) {
  if (!son.actif) return;
  try {
    ctx ??= new AudioContext(); // toujours appelé depuis un geste de l'utilisateur
    ctx.resume();
    PARTITIONS[nom]();
  } catch { /* pas de son : le quiz reste utilisable */ }
}
/** Coupe tout de suite les sons en cours ou programmés. */
export function silence() { ctx?.close().catch(() => {}); ctx = undefined; }
