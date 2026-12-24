import { h, icone, chargerSvg } from './dom.js';
import * as etat from './state.js';
import * as mascotte from './mascotte.js';
import { creerArmoire } from './armoire.js';
import { chargerScene } from './scenes.js';

const bouton = (texte, click, classe = 'btn second') => h('button', { type: 'button', class: classe, on: { click } }, texte);
const refArticle = a => /^\d/.test(a) ? `article${a.includes(' et ') ? 's' : ''} ${a}` : a.toLowerCase();

export function afficherResultat(ecran, donnees, session, actions) {
  const { questions, chapitres, meta } = donnees;
  const total = etat.score(session), reussi = total >= meta.seuil;
  const rates = session.ids.filter(id => !session.reponses[id].ok);
  const armoire = creerArmoire('complete', questions);
  armoire.maj(id => etat.etatDe(session, id));
  armoire.marche(reussi);
  document.body.classList.toggle('nuit', reussi);

  const parChapitre = chapitres.map(c => {
    const ids = questions.filter(q => q.chapitre === c.id).map(q => q.id);
    return { c, sur: ids.length, bons: ids.filter(id => session.reponses[id].ok).length };
  });
  const faible = parChapitre.reduce((a, b) => b.bons / b.sur < a.bons / a.sur ? b : a);
  const titre = h('h1', { tabindex: -1 }, reussi ? 'La centrale est sous tension' : 'La centrale reste en veille');
  const vitrine = h('div', { class: 'vitrine' }, armoire.svg);
  const retour = () => afficherResultat(ecran, donnees, session, actions);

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
        rates.length > 0 && bouton('Revoir mes erreurs', () => actions.revoir(rates), 'btn'),
        bouton('Relire toutes les explications', () => afficherExplications(ecran, donnees, session, retour)),
        bouton('Obtenir mon attestation', () => afficherAttestation(ecran, donnees, session, retour)),
        bouton('Recommencer', actions.recommencer))),
    vitrine));
  mascotte.placer(vitrine.appendChild(h('div')));
  mascotte.humeur(reussi ? 'celebrate' : 'point', reussi ? 'Centrale en service. Beau travail !' : 'On révise les points à consolider ?');
  titre.focus({ preventScroll: true });
  scrollTo(0, 0);
}

function bonneReponse(q) {
  const lignes = q.options ? q.options.filter(o => o.correct).map(o => o.texte)
    : q.elements ? q.elements
      : q.paires ? q.paires.map(p => `${p.terme} : ${p.definition}`)
        : q.zones.filter(z => z.correct).map(z => `${z.nomNeutre} : ${z.retour}`);
  return h(q.elements ? 'ol' : 'ul', { class: 'reponse' }, lignes.map(l => h('li', {}, l)));
}

function afficherExplications(ecran, donnees, session, retour) {
  document.body.classList.remove('nuit');
  const titre = h('h1', { tabindex: -1 }, 'Toutes les explications');
  const fiche = q => {
    const ok = session.reponses[q.id].ok, image = h('div', { class: 'scene' });
    const details = h('details', { on: { toggle: async () => {
      if (!details.open || image.firstChild) return;
      const scene = await chargerScene(q, 'explication');
      if (scene && !image.firstChild) image.append(scene);
    } } },
    h('summary', {}, h('span', { class: `etiq ${ok ? 'oui' : 'non'}` }, icone(ok ? 'oui' : 'non'), h('span', { class: 'sr' }, ok ? 'Réussie' : 'Ratée')), h('span', {}, `${q.id}. ${q.question}`)),
    h('div', { class: 'fiche' }, h('div', {}, image, h('p', { class: 'legende' }, q.image.legende)),
      h('div', {}, h('h4', {}, 'Bonne réponse'), bonneReponse(q), h('p', {}, q.explication),
        h('div', { class: 'terrain' }, h('h4', {}, 'Sur le terrain'), h('p', {}, q.terrain)),
        h('p', { class: 'retenir' }, `À retenir : ${q.aRetenir}`), h('p', { class: 'article' }, `ISO 19443:2018, ${refArticle(q.article)}`))));
    return details;
  };
  ecran.replaceChildren(h('section', { class: 'relecture' }, titre, h('p', {}, 'Ouvrez une question pour revoir son image et son explication.'),
    donnees.chapitres.map(c => [h('h2', {}, c.titre), donnees.questions.filter(q => q.chapitre === c.id).map(fiche)]),
    h('div', { class: 'actions' }, bouton('Revenir au résultat', retour, 'btn'))));
  titre.focus({ preventScroll: true });
  scrollTo(0, 0);
}

async function afficherAttestation(ecran, donnees, session, retour) {
  document.body.classList.remove('nuit');
  const date = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(session.fin ? new Date(session.fin) : new Date());
  const nom = h('p', { class: 'att-nom' }, 'Votre nom');
  const erreur = h('p', { class: 'manque', role: 'status' });
  const champ = h('input', { type: 'text', id: 'nom', maxlength: 60, autocomplete: 'name', on: { input: () => { nom.textContent = champ.value.trim() || 'Votre nom'; erreur.textContent = ''; } } });
  const image = h('div', { class: 'att-nuc' });
  const titre = h('h1', { tabindex: -1 }, 'Votre attestation');
  ecran.replaceChildren(h('section', { class: 'attestation' },
    h('form', { class: 'att-saisie', on: { submit: e => {
      e.preventDefault();
      if (!champ.value.trim()) { erreur.textContent = 'Indiquez votre nom avant d\'imprimer.'; champ.focus(); return; }
      print();
    } } }, titre,
    h('p', {}, 'Votre nom n\'est ni envoyé ni enregistré. Dans la fenêtre d\'impression, vous pouvez aussi choisir le format PDF.'),
    h('label', { for: 'nom' }, 'Prénom et nom'), champ, erreur,
    h('div', { class: 'actions' }, h('button', { type: 'submit', class: 'btn' }, 'Imprimer'), bouton('Revenir au résultat', retour))),
    h('article', { class: 'feuille', 'aria-label': 'Aperçu de l\'attestation' },
      h('div', { class: 'att-texte' }, h('p', { class: 'att-marque' }, donnees.meta.titre), h('h2', {}, 'Attestation de participation'),
        h('p', {}, 'Décernée à'), nom, h('p', {}, `pour sa participation au quiz de sensibilisation à l'${donnees.meta.norme}.`),
        h('dl', {}, h('div', {}, h('dt', {}, 'Score'), h('dd', {}, `${etat.score(session)} sur ${session.ids.length}`)), h('div', {}, h('dt', {}, 'Date'), h('dd', {}, date)))),
      image,
      h('p', { class: 'att-mention' }, 'Document de sensibilisation interne, sans valeur de certification'))));
  titre.focus({ preventScroll: true });
  scrollTo(0, 0);
  try { image.append(await chargerSvg('./assets/mascotte/mascotte-nuc.svg')); } catch { /* l'attestation reste valable sans la mascotte */ }
}
