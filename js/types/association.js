import { h, etiquette, melanger, annoncer } from '../dom.js';

// valeur : pour chaque terme, l'indice de la définition choisie
export const juste = (q, v) => v.every((d, t) => d === t);
export const ordreInitial = q => melanger(q.paires.map((_, i) => i));

export function creer(q, { ordre }) {
  const liens = q.paires.map(() => null);
  let choix = null; // { cote, i }
  const carte = (cote, i, texte) => h('button', { type: 'button', class: 'terme', 'aria-pressed': 'false', on: { click: () => choisir(cote, i) } },
    h('span', { class: 'pastille', 'aria-hidden': 'true' }), h('span', { class: 'txt' }, texte), h('span', { class: 'sr lien' }));
  const termes = q.paires.map((p, i) => carte('t', i, p.terme));
  const defs = q.paires.map((p, i) => carte('d', i, p.definition));

  function dessiner() {
    termes.forEach((b, i) => {
      b.setAttribute('aria-pressed', choix?.cote === 't' && choix.i === i);
      b.querySelector('.pastille').textContent = i + 1;
      b.querySelector('.lien').textContent = liens[i] == null ? ', non associé' : `, associé à : ${q.paires[liens[i]].definition}`;
    });
    defs.forEach((b, i) => {
      const t = liens.indexOf(i);
      b.setAttribute('aria-pressed', choix?.cote === 'd' && choix.i === i);
      b.querySelector('.pastille').textContent = t < 0 ? '' : t + 1;
      b.querySelector('.lien').textContent = t < 0 ? ', non associée' : `, associée à : ${q.paires[t].terme}`;
    });
  }
  function choisir(cote, i) {
    if (!choix || choix.cote === cote) choix = choix?.i === i && choix.cote === cote ? null : { cote, i };
    else {
      const t = cote === 't' ? i : choix.i, d = cote === 'd' ? i : choix.i;
      const ancien = liens.indexOf(d);
      if (ancien >= 0) liens[ancien] = null;
      liens[t] = d; choix = null;
      annoncer(`${q.paires[t].terme} associé à : ${q.paires[d].definition}`);
    }
    dessiner();
  }
  dessiner();
  return {
    el: h('div', { class: 'assoc' }, h('div', {}, h('h3', {}, 'Termes'), termes), h('div', {}, h('h3', {}, 'Définitions'), ordre.map(i => defs[i]))),
    consigne: 'Choisissez un terme, puis sa définition. Le numéro indique l\'association.',
    lire: () => liens.includes(null) ? null : [...liens],
    manque: 'Associez les trois termes avant de valider.',
    reveler(valeur) {
      choix = null; valeur.forEach((d, t) => { liens[t] = d; });
      dessiner();
      [...termes, ...defs].forEach(b => { b.disabled = true; });
      defs.forEach((b, i) => {
        const ok = valeur[i] === i;
        b.classList.add(ok ? 'est-juste' : 'est-faux');
        b.append(etiquette(ok, ok ? q.paires[i].terme : `C'était : ${q.paires[i].terme}`));
      });
    },
  };
}
