import { h } from './dom.js';
import * as etat from './state.js';
import * as mascotte from './mascotte.js';
import { jouer, silence } from './audio.js';
import { jouerFinale } from './finale.js';
import { creerArmoire } from './armoire.js';
import { lancer } from './quiz.js';
import { afficherResultat } from './resultats.js';

const ecran = document.querySelector('#ecran');
let donnees, ids, arreter = () => {};

const bouton = (texte, click, classe = 'btn') => h('button', { type: 'button', class: classe, on: { click } }, texte);

function accueil() {
  arreter(); arreter = () => {};
  const partie = etat.evaluation(ids), finie = partie && partie.index >= ids.length;
  const enCours = partie && !finie && (partie.index > 0 || partie.reponses[ids[0]]);
  const armoire = creerArmoire('complete', donnees.questions);
  armoire.maj(id => etat.etatDe(partie, id));
  const vitrine = h('div', { class: 'vitrine' }, armoire.svg);
  const titre = h('h1', { tabindex: -1 }, 'Mettez la centrale sous tension');
  ecran.replaceChildren(h('section', { class: 'accueil' },
    h('div', {}, titre,
      h('p', {}, `${ids.length} questions, ${donnees.chapitres.length} chapitres. Chaque bonne réponse enclenche un disjoncteur, et il en faut ${donnees.meta.seuil} pour démarrer la centrale. Comptez environ 15 minutes.`),
      h('p', {}, 'Pas de chronomètre : ici, la sûreté passe avant la vitesse.'),
      h('div', { class: 'actions' },
        enCours && bouton(`Reprendre à la question ${partie.index + 1}`, () => jouerSession(partie)),
        finie && bouton('Voir mon résultat', () => resultat(partie)),
        bouton(enCours || finie ? 'Recommencer' : 'Commencer', commencer, enCours || finie ? 'btn second' : 'btn'),
        bouton('M\'entraîner', entrainement, 'btn second'))),
    vitrine));
  mascotte.placer(vitrine.appendChild(h('div')));
  mascotte.humeur('idle', 'Bonjour ! On met cette centrale sous tension ?');
}

function entrainement() {
  const titre = h('h1', { tabindex: -1 }, 'Quel chapitre travailler ?');
  const vitrine = document.querySelector('.vitrine');
  ecran.replaceChildren(h('section', { class: 'accueil' },
    h('div', {}, titre, h('p', {}, 'L\'entraînement ne change pas votre score d\'évaluation.'),
      h('ul', { class: 'chapitres' }, donnees.chapitres.map(c => h('li', {},
        h('button', { type: 'button', on: { click: () => jouerSession(etat.nouvelleSession('entrainement', donnees.questions.filter(q => q.chapitre === c.id).map(q => q.id))) } }, h('b', {}, `${c.id}. ${c.titre}`), h('span', {}, c.accroche))))),
      h('div', { class: 'actions' }, bouton('Retour', accueil, 'btn second'))),
    vitrine));
  titre.focus({ preventScroll: true });
  scrollTo(0, 0);
}

const commencer = () => jouerSession(etat.nouvelleSession('evaluation', ids));

function jouerSession(session) {
  arreter();
  arreter = lancer(ecran, donnees, session, s => {
    if (s.mode === 'evaluation') terminer(s);
    else finAnnexe(s);
  });
}

function terminer(s) {
  if (etat.score(s) < donnees.meta.seuil) { resultat(s); return; }
  jouer('montee');
  arreter = jouerFinale(ecran, donnees, s, () => { silence(); resultat(s); });
}

function finAnnexe(s) {
  const revision = s.mode === 'revision', titre = h('h2', { tabindex: -1 }, revision ? 'Révision terminée' : 'Entraînement terminé');
  ecran.replaceChildren(h('section', { class: 'message' }, titre,
    h('p', {}, `${etat.score(s)} sur ${s.ids.length} cette fois-ci. Votre score d'évaluation n'a pas changé.`),
    h('div', { class: 'actions' },
      revision ? bouton('Revenir au résultat', () => resultat(etat.evaluation(ids))) : bouton('Choisir un autre chapitre', () => { accueil(); entrainement(); }),
      bouton('Accueil', accueil, 'btn second'))));
  titre.focus({ preventScroll: true });
}

function resultat(session) {
  arreter = () => document.body.classList.remove('nuit');
  afficherResultat(ecran, donnees, session, { revoir: rates => jouerSession(etat.nouvelleSession('revision', rates)), recommencer: commencer });
}

async function demarrer() {
  try {
    const r = await fetch('./data/questions.json');
    if (!r.ok) throw new Error(String(r.status));
    donnees = await r.json();
    ids = donnees.questions.map(q => q.id);
  } catch {
    ecran.replaceChildren(h('section', { class: 'message', role: 'alert' }, h('h2', {}, 'Les questions n\'ont pas pu être chargées'),
      h('p', {}, 'Vérifiez votre connexion, puis réessayez.'), h('div', { class: 'actions' }, bouton('Réessayer', demarrer))));
    return;
  }
  accueil();
}

// En-tête
const logo = document.querySelector('#logo');
const montrerLogo = () => { logo.hidden = logo.naturalWidth <= 1; };
logo.addEventListener('load', montrerLogo);
if (logo.complete) montrerLogo();
document.querySelector('#accueil').addEventListener('click', () => donnees && accueil());
const son = document.querySelector('#son');
const majSon = () => { son.textContent = etat.son.actif ? 'Son activé' : 'Son coupé'; son.setAttribute('aria-pressed', etat.son.actif); };
son.addEventListener('click', () => { if (!etat.son.basculer()) silence(); majSon(); });
majSon();

// Une animation n'impose jamais d'attente : un clic termine toutes celles qui ont une fin.
addEventListener('pointerdown', () => {
  for (const a of document.getAnimations()) if (Number.isFinite(a.effect?.getComputedTiming().endTime)) a.finish();
}, { capture: true });

await mascotte.preparer().catch(() => {});
demarrer();
