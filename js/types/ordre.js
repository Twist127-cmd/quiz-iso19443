import { h, icone, etiquette, melanger, annoncer } from '../dom.js';

export const juste = (q, v) => v.every((e, n) => e === n);
export function ordreInitial(q) {
  let o;
  do o = melanger(q.elements.map((_, i) => i)); while (juste(q, o));
  return o;
}
export function creer(q, { ordre }) {
  const liste = h('ol', { class: 'ordre' });
  const lignes = () => [...liste.children];
  const bornes = () => lignes().forEach((li, n, t) => {
    li.querySelector('.monter').disabled = n === 0;
    li.querySelector('.descendre').disabled = n === t.length - 1;
  });
  function deplacer(li, sens) {
    const voisin = sens < 0 ? li.previousElementSibling : li.nextElementSibling;
    if (!voisin) return;
    if (sens < 0) voisin.before(li); else voisin.after(li);
    bornes();
    const b = li.querySelector(sens < 0 ? '.monter' : '.descendre');
    (b.disabled ? li.querySelector(sens < 0 ? '.descendre' : '.monter') : b).focus();
    annoncer(`${q.elements[li.dataset.i]} : position ${lignes().indexOf(li) + 1}`);
  }
  for (const i of ordre) {
    const nom = q.elements[i];
    const li = h('li', { 'data-i': i },
      h('span', { class: 'poignee', 'aria-hidden': 'true' }, icone('saisir')), h('span', { class: 'txt' }, nom),
      h('button', { type: 'button', class: 'carre monter', 'aria-label': `Monter : ${nom}`, on: { click: () => deplacer(li, -1) } }, icone('haut')),
      h('button', { type: 'button', class: 'carre descendre', 'aria-label': `Descendre : ${nom}`, on: { click: () => deplacer(li, 1) } }, icone('bas')));
    const poignee = li.querySelector('.poignee');
    poignee.addEventListener('pointerdown', e => {
      if (liste.classList.contains('fige')) return;
      e.preventDefault();
      li.classList.add('tenu');
      const bouger = ev => {
        const cible = lignes().find(x => { const r = x.getBoundingClientRect(); return x !== li && ev.clientY > r.top && ev.clientY < r.bottom; });
        if (!cible) return;
        const r = cible.getBoundingClientRect(), avant = lignes().indexOf(cible) < lignes().indexOf(li);
        if (avant && ev.clientY < r.top + r.height / 2) cible.before(li);
        else if (!avant && ev.clientY > r.top + r.height / 2) cible.after(li);
      };
      const lacher = () => {
        li.classList.remove('tenu'); bornes();
        removeEventListener('pointermove', bouger); removeEventListener('pointerup', lacher); removeEventListener('pointercancel', lacher);
      };
      addEventListener('pointermove', bouger); addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher);
    });
    liste.append(li);
  }
  bornes();
  return {
    el: liste,
    consigne: 'Faites glisser les étapes par leur poignée, ou utilisez les flèches.',
    lire: () => lignes().map(li => +li.dataset.i),
    reveler(valeur) {
      liste.classList.add('fige');
      liste.append(...valeur.map(i => lignes().find(li => +li.dataset.i === i)));
      lignes().forEach((li, n) => {
        const i = +li.dataset.i;
        li.querySelectorAll('button,.poignee').forEach(b => b.remove());
        li.classList.add(i === n ? 'est-juste' : 'est-faux');
        li.append(etiquette(i === n, i === n ? 'Bien placé' : `Place correcte : ${i + 1}`));
      });
    },
  };
}
