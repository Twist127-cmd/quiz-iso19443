import { chargerSvg } from './dom.js';

const DISPONIBLES = new Set([1, 10, 14]);
let bibliotheque;

/** Charge la scène d'une question. Rend null s'il n'y en a pas : l'écran affiche alors la cellule du chapitre. */
export async function chargerScene(q) {
  if (!DISPONIBLES.has(q.id)) return null;
  try {
    bibliotheque ??= chargerSvg('./assets/scenes/bibliotheque.svg').then(b => document.querySelector('#bibliotheque').append(b));
    const [svg] = await Promise.all([chargerSvg(`./assets/scenes/q${String(q.id).padStart(2, '0')}.svg`), bibliotheque]);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', q.image.alt);
    svg.dataset.phase = 'question';
    return svg;
  } catch { bibliotheque = undefined; return null; }
}
