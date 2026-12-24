import { h, chargerSvg, calme } from './dom.js';

const REPLIQUES = {
  juste: ['Disjoncteur enclenché !', 'Bien vu, le courant passe.', 'Exact. Un voyant vert de plus.', 'C\'est ça ! La centrale te remercie.', 'Bonne réponse, belle rigueur.', 'Parfait, on continue.'],
  faux: ['Pas tout à fait. Regarde pourquoi.', 'Celle-ci est piégeuse. Voyons ça.', 'On apprend aussi comme ça.', 'Presque. L\'explication t\'attend.', 'Prenons un instant pour comprendre.', 'Pas cette fois. La suite va t\'éclairer.'],
};
const derniere = {};
export function replique(genre) {
  const choix = REPLIQUES[genre].filter(r => r !== derniere[genre]);
  return derniere[genre] = choix[Math.floor(Math.random() * choix.length)];
}

let svg, minuterie;
const texte = h('p', { class: 'bulle' });
const bouton = h('button', { type: 'button', class: 'nuc-btn', 'aria-label': 'Nuc, la mascotte : la faire sauter' });
const corps = h('div', { class: 'mascotte' }, bouton);

export async function preparer() {
  svg = await chargerSvg('./assets/mascotte/mascotte-nuc.svg');
  bouton.append(svg);
  bouton.addEventListener('click', () => {
    if (!calme()) svg.animate([{ transform: 'none' }, { transform: 'translateY(-22px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  });
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) suivreCurseur();
}

/** Place l'unique mascotte et sa bulle dans un écran. */
export function placer(conteneur) { conteneur.append(corps, texte); }

export function humeur(nom, phrase, puis) {
  clearTimeout(minuterie);
  if (phrase) texte.textContent = phrase;
  if (!svg) return;
  if (nom !== 'idle') { svg.style.removeProperty('--px'); svg.style.removeProperty('--py'); }
  svg.dataset.mood = nom;
  if (puis) minuterie = setTimeout(() => humeur(puis.humeur, puis.phrase), puis.apres);
}

function suivreCurseur() {
  let cx = 0, cy = 0, x = 0, y = 0, image = 0;
  const pas = () => {
    x += (cx - x) * .18; y += (cy - y) * .18;
    if (svg.dataset.mood === 'idle') { svg.style.setProperty('--px', `${x.toFixed(2)}px`); svg.style.setProperty('--py', `${y.toFixed(2)}px`); }
    image = Math.abs(cx - x) + Math.abs(cy - y) > .05 ? requestAnimationFrame(pas) : 0;
  };
  addEventListener('pointermove', e => {
    const r = svg.getBoundingClientRect();
    if (!r.width) return;
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .45), d = Math.hypot(dx, dy) || 1;
    const force = Math.min(1, d / 200) * 7;
    cx = dx / d * force; cy = dy / d * force;
    image ||= requestAnimationFrame(pas);
  }, { passive: true });
}
