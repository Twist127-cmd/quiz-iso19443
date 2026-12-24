import { h, etiquette, melanger } from '../dom.js';

/** Choix unique, vrai/faux et choix multiple partagent la même liste d'options. */
export function creerChoix(q, { ordre, multiple }) {
  const attendu = q.options.filter(o => o.correct).length;
  const lignes = ordre.map(i => {
    const input = h('input', { type: multiple ? 'checkbox' : 'radio', name: `q${q.id}`, value: i });
    return { i, input, el: h('label', { class: 'option' }, input, h('span', { class: 'txt' }, q.options[i].texte)) };
  });
  const el = h('div', { class: q.type === 'vrai_faux' ? 'deux' : 'liste' }, lignes.map(l => l.el));
  const choisis = () => lignes.filter(l => l.input.checked).map(l => l.i).sort((a, b) => a - b);
  return {
    el,
    consigne: multiple ? `Choisissez ${attendu} réponses.` : null,
    lire: () => choisis().length === attendu ? choisis() : null,
    manque: multiple ? `Il faut exactement ${attendu} réponses.` : 'Choisissez une réponse avant de valider.',
    raccourci(n) { if (lignes[n]) { lignes[n].input.click(); lignes[n].input.focus(); } },
    reveler(valeur) {
      for (const { i, input, el: ligne } of lignes) {
        const pris = valeur.includes(i), bon = q.options[i].correct;
        input.checked = pris; input.disabled = true;
        if (!pris && !bon) continue;
        ligne.classList.add(bon ? 'est-juste' : 'est-faux');
        ligne.append(etiquette(bon, bon ? (pris ? 'Votre choix, juste' : 'Bonne réponse') : 'Votre choix, incorrect'));
      }
    },
  };
}
const indices = q => q.options.map((_, i) => i);
export const juste = (q, v) => q.options.every((o, i) => o.correct === v.includes(i));
export const ordreInitial = q => q.type === 'vrai_faux' ? indices(q) : melanger(indices(q));
export const creer = (q, o) => creerChoix(q, { ...o, multiple: false });
