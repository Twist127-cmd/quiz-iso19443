import { chargerSvg } from './dom.js';

let bibliotheque;

/** Charge la scène d'une question. Rend null en cas d’échec du chargement : l'écran affiche alors la cellule du chapitre. */
export async function chargerScene(q, phase = 'question') {
  try {
    bibliotheque ??= chargerSvg('./assets/scenes/bibliotheque.svg').then(b => document.querySelector('#bibliotheque').append(b));
    const [svg] = await Promise.all([chargerSvg(`./assets/scenes/q${String(q.id).padStart(2, '0')}.svg`), bibliotheque]);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', q.image.alt);
    svg.dataset.phase = phase;
    return svg;
  } catch { bibliotheque = undefined; return null; }
}
