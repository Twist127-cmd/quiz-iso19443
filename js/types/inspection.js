import { h, icone, etiquette } from '../dom.js';

// valeur : identifiants des zones signalées
export const juste = (q, v) => q.zones.every(z => z.correct === v.includes(z.id));
export const ordreInitial = q => q.zones.map((_, i) => i);

/** Les zones sont des boutons posés sur l'image, doublés d'une liste de cases synchronisée. */
export function creer(q, { cadre }) {
  const attendu = q.zones.filter(z => z.correct).length;
  const svg = cadre?.querySelector('svg');
  const zones = q.zones.map(z => {
    const input = h('input', { type: 'checkbox', value: z.id, on: { change: () => regler(input.checked) } });
    const ligne = h('label', { class: 'option' }, input, h('span', { class: 'txt' }, z.nomNeutre));
    const r = svg?.querySelector(`[data-zone="${z.id}"]`);
    const bouton = r && h('button', { type: 'button', class: 'zone', 'aria-label': z.nomNeutre, 'aria-pressed': 'false', on: { click: () => regler(!input.checked) } });
    if (bouton) {
      const v = n => +r.getAttribute(n);
      Object.assign(bouton.style, { left: `${v('x') / 6.4}%`, top: `${v('y') / 4.8}%`, width: `${v('width') / 6.4}%`, height: `${v('height') / 4.8}%` });
      cadre.append(bouton);
    }
    function regler(oui) { input.checked = oui; bouton?.setAttribute('aria-pressed', oui); }
    return { z, input, ligne, bouton, regler };
  });
  const el = h('div', {}, zones.map(x => x.ligne));
  return {
    el,
    consigne: `Touchez les ${attendu} zones suspectes sur l'image, ou cochez-les ici.`,
    lire: () => { const v = zones.filter(x => x.input.checked).map(x => x.z.id); return v.length === attendu ? v : null; },
    manque: `Signalez exactement ${attendu} zones.`,
    reveler(valeur) {
      for (const { z, input, ligne, bouton, regler } of zones) {
        const pris = valeur.includes(z.id);
        regler(pris); input.disabled = true;
        ligne.querySelector('.txt').append(h('br'), h('small', {}, z.retour));
        if (z.correct || pris) {
          ligne.classList.add(z.correct ? 'est-juste' : 'est-faux');
          ligne.append(etiquette(z.correct, z.correct ? (pris ? 'Indice repéré' : 'Indice manqué') : 'Zone normale'));
        }
        if (!bouton) continue;
        bouton.disabled = true;
        bouton.classList.add(z.correct ? 'z-juste' : pris ? 'z-faux' : 'z-saine');
        if (!z.correct) { const i = icone('oui'); i.classList.add('badge'); bouton.append(i); }
      }
    },
  };
}
