import { h, s, calme } from './dom.js';
import * as etat from './state.js';
import * as mascotte from './mascotte.js';
import { disjoncteur, centrale } from './armoire.js';

const CLAIR = '#B9C9C0', VERT = '#3DCD58';
// Immeubles de la ville : x, largeur, hauteur
const VILLE = [[1018, 52, 74], [1074, 40, 156], [1118, 50, 104], [1172, 34, 138]];
const SOL = 520;

/** Mise sous tension : 7 secondes, que l'on peut passer. Rend une fonction d'annulation. */
export function jouerFinale(ecran, donnees, session, fin) {
  const a = (t, n = 0) => ({ style: `--t:${t + n}ms` });
  const cellules = donnees.chapitres.map((c, k) => {
    const ids = donnees.questions.filter(q => q.chapitre === c.id).map(q => q.id), x = 40 + k * 76;
    return s('g', {}, s('rect', { x, y: 262, width: 70, height: 246, rx: 7, fill: '#1C5037' }),
      s('rect', { class: 'fa', ...a(1400 + k * 500), x, y: 262, width: 70, height: 246, rx: 7, fill: '#2F8A55' }),
      ids.map((id, n) => disjoncteur(id, x + 9, 269 + n * 60, .86)));
  });
  const usine = centrale(462, 266, 1.38);
  usine.querySelectorAll('.lum').forEach((l, n) => { l.classList.add('fa'); l.style.setProperty('--t', `${1700 + (l.dataset.ch - 1) * 500 + n % 4 * 80}ms`); });
  const svg = s('svg', { viewBox: '0 0 1220 600', role: 'img', 'aria-label': 'La centrale démarre et la ville s\'éclaire' },
    s('g', { fill: '#fff' }, Array.from({ length: 26 }, (_, n) => s('circle', { cx: (n * 197 + 60) % 1200, cy: 20 + (n * 83) % 190, r: n % 3 ? 1.5 : 2.5, opacity: .6 }))),
    s('path', { d: `M430 ${SOL}Q620 380 820 470T1220 430V${SOL}z`, fill: '#134A2F' }),
    // Ville
    VILLE.map(([x, l, ht], n) => [s('rect', { x, y: SOL - ht, width: l, height: ht, fill: '#1C5037', stroke: '#2F7450', 'stroke-width': 3 }),
      s('g', { class: 'fa', ...a(5000, n * 170), fill: '#FFD84A' }, Array.from({ length: Math.floor(ht / 24) * 2 }, (_, k) =>
        (k * 7 + n) % 5 ? s('rect', { x: x + 8 + k % 2 * (l - 25), y: SOL - ht + 12 + (k >> 1) * 23, width: 9, height: 12 }) : null).filter(Boolean))]),
    // Ligne haute tension jusqu'à la ville
    [0, 1].map(n => [s('path', { d: `M${987 - n * 28} ${371 + n * 33}Q${1035} ${440 - n * 4} 1094 ${364 + n * 30}`, class: 'hors', fill: 'none' }),
      s('path', { class: 'ft', pathLength: 1, ...a(4300, n * 150), d: `M${987 - n * 28} ${371 + n * 33}Q${1035} ${440 - n * 4} 1094 ${364 + n * 30}`, fill: 'none', stroke: VERT, 'stroke-width': 5 })]),
    usine,
    s('path', { d: `M0 ${SOL}H1220`, stroke: CLAIR, 'stroke-width': 4 }),
    // Armoire et disjoncteur général
    s('rect', { x: 24, y: 128, width: 406, height: 392, rx: 12, fill: '#0F4A2E', stroke: CLAIR, 'stroke-width': 4 }),
    s('path', { d: `M227 214V244M44 246H410`, stroke: '#5E7A6D', 'stroke-width': 7, 'stroke-linecap': 'round', fill: 'none' }),
    s('path', { class: 'ft', pathLength: 1, ...a(1100), d: 'M227 214V246H44', fill: 'none', stroke: VERT, 'stroke-width': 7, 'stroke-linecap': 'round' }),
    s('path', { class: 'ft', pathLength: 1, ...a(1100), d: 'M227 214V246H410', fill: 'none', stroke: VERT, 'stroke-width': 7, 'stroke-linecap': 'round' }),
    s('g', { transform: 'translate(157 142)' }, s('rect', { width: 140, height: 72, rx: 8, fill: '#E9F2EC' }),
      s('rect', { x: 12, y: 24, width: 74, height: 24, rx: 12, fill: '#0B3B24' }),
      s('rect', { class: 'levier', ...a(600), x: 10, y: 14, width: 30, height: 44, rx: 6, fill: '#fff', stroke: '#0B3B24', 'stroke-width': 4 }),
      s('circle', { cx: 114, cy: 36, r: 13, fill: '#fff', stroke: '#0B3B24', 'stroke-width': 4 }), s('circle', { class: 'fa', ...a(950), cx: 114, cy: 36, r: 10, fill: VERT })),
    cellules,
    s('path', { class: 'ft', pathLength: 1, ...a(1500), d: `M430 ${SOL + 26}H1160`, fill: 'none', stroke: VERT, 'stroke-width': 6 }));
  svg.querySelectorAll('.dj').forEach(d => { d.dataset.etat = etat.etatDe(session, +d.dataset.id); });

  const nuc = h('div', { class: 'finale-nuc' });
  const passer = h('button', { type: 'button', class: 'btn', on: { click: () => finir() } }, 'Passer');
  document.body.classList.add('nuit');
  ecran.replaceChildren(h('section', { class: 'finale' }, svg, h('div', { class: 'finale-bas' }, nuc, passer)));
  mascotte.placer(nuc);
  mascotte.humeur('idle', 'Attention, on ferme le disjoncteur général…');
  passer.focus({ preventScroll: true });
  scrollTo(0, 0);

  const minuteries = [];
  const plus = (t, f) => minuteries.push(setTimeout(f, t));
  const nettoyer = () => minuteries.forEach(clearTimeout);
  function finir() { nettoyer(); fin(); }
  requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.add('joue')));
  const court = calme();
  plus(court ? 0 : 3900, () => svg.classList.add('marche'));
  plus(court ? 200 : 5400, () => mascotte.humeur('celebrate', 'Centrale en service. Beau travail !'));
  plus(court ? 3500 : 7800, finir);
  return () => { nettoyer(); document.body.classList.remove('nuit'); };
}
