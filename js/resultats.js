import { h } from './dom.js';
import * as etat from './state.js';
import * as mascotte from './mascotte.js';
import { creerArmoire } from './armoire.js';

export function afficherResultat(ecran, donnees, session, { revoir, recommencer }) {
  const { questions, chapitres, meta } = donnees;
  const total = etat.score(session), reussi = total >= meta.seuil;
  const rates = session.ids.filter(id => !session.reponses[id].ok);
  const armoire = creerArmoire('complete', questions);
  armoire.maj(id => etat.etatDe(session, id));
  armoire.marche(reussi);

  const parChapitre = chapitres.map(c => {
    const ids = questions.filter(q => q.chapitre === c.id).map(q => q.id);
    return { c, sur: ids.length, bons: ids.filter(id => session.reponses[id].ok).length };
  });
  const faible = parChapitre.reduce((a, b) => b.bons / b.sur < a.bons / a.sur ? b : a);
  const titre = h('h1', { tabindex: -1 }, reussi ? 'La centrale est sous tension' : 'La centrale reste en veille');
  const vitrine = h('div', { class: 'vitrine' }, armoire.svg);

  ecran.replaceChildren(h('section', { class: 'resultat' },
    h('div', {}, titre,
      h('p', { class: 'note' }, String(total), h('small', {}, ` sur ${questions.length}`)),
      h('p', {}, reussi ? `Le seuil de ${meta.seuil} bonnes réponses est atteint.` : `Il faut ${meta.seuil} bonnes réponses pour la démarrer. Ce qui est déjà éclairé, vous le maîtrisez.`),
      h('ul', { class: 'barres' }, parChapitre.map(({ c, bons, sur }) => {
        const jauge = h('i'); jauge.style.width = `${bons / sur * 100}%`;
        return h('li', {}, h('span', {}, c.titre), h('b', {}, `${bons} sur ${sur}`), h('span', { class: 'piste', 'aria-hidden': 'true' }, jauge));
      })),
      h('p', {}, rates.length ? `Chapitre à consolider : ${faible.c.titre}.` : 'Aucune erreur : rien à revoir.'),
      h('div', { class: 'actions' },
        rates.length > 0 && h('button', { type: 'button', class: 'btn', on: { click: () => revoir(rates) } }, 'Revoir mes erreurs'),
        h('button', { type: 'button', class: rates.length ? 'btn second' : 'btn', on: { click: recommencer } }, 'Recommencer'))),
    vitrine));
  mascotte.placer(vitrine.appendChild(h('div')));
  mascotte.humeur(reussi ? 'celebrate' : 'point', reussi ? 'Centrale en service. Beau travail !' : 'On révise les points à consolider ?');
  titre.focus({ preventScroll: true });
  scrollTo(0, 0);
}
