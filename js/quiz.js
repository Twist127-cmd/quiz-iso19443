import { h, icone, annoncer } from './dom.js';
import * as etat from './state.js';
import * as mascotte from './mascotte.js';
import { jouer } from './audio.js';
import { creerArmoire } from './armoire.js';
import { chargerScene } from './scenes.js';
import * as qcm from './types/qcm.js';
import * as multi from './types/multi.js';
import * as ordre from './types/ordre.js';
import * as association from './types/association.js';
import * as inspection from './types/inspection.js';

const TYPES = { qcm, vrai_faux: qcm, multi, ordre, association, inspection };

/** Déroule une session de questions dans « ecran », puis appelle « fin ». */
export function lancer(ecran, donnees, session, fin) {
  const { questions, chapitres } = donnees;
  const armoire = creerArmoire('bandeau', questions);
  const etatDj = id => etat.etatDe(session, id);
  const numero = h('b'), points = h('b');
  const segments = questions.map(() => h('i'));
  const visuel = h('div'), guide = h('div', { class: 'guide' }), colonne = h('div');
  const controle = new AbortController();
  let reflexion, passage;

  ecran.replaceChildren(
    h('div', { class: 'tableau' }, armoire.svg,
      h('div', { class: 'compteurs' }, h('p', {}, 'Question ', numero), h('p', {}, 'Bonnes réponses ', points)),
      h('div', { class: 'segments', 'aria-hidden': 'true' }, segments)),
    h('div', { class: 'plateau' }, h('div', {}, visuel, guide), colonne));
  mascotte.placer(guide);

  function compteurs(q) {
    numero.textContent = `${Math.min(session.index + 1, session.ids.length)} sur ${session.ids.length}`;
    points.textContent = etat.score(session);
    segments.forEach((x, n) => { x.className = `${etatDj(questions[n].id)} ${questions[n].id === q.id && !session.reponses[q.id] ? 'courant' : ''}`; });
  }
  const chapitreDe = q => chapitres.find(c => c.id === q.chapitre);
  function vueCellule(q) {
    const c = creerArmoire('cellule', questions, q.chapitre);
    c.maj(etatDj); c.viser(q.id);
    return c;
  }

  function ouvrirChapitre(q) {
    const c = chapitreDe(q), vue = vueCellule(q);
    vue.viser(null);
    visuel.replaceChildren(h('div', { class: 'scene' }, vue.svg));
    const suite = () => { clearTimeout(passage); if (!controle.signal.aborted) afficher(q); };
    const titre = h('h2', { tabindex: -1 }, c.titre);
    colonne.replaceChildren(h('p', { class: 'consigne' }, `Chapitre ${c.id} sur ${chapitres.length}`), titre, h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn', on: { click: suite } }, 'Continuer')));
    armoire.activer(c.id); armoire.viser(null);
    requestAnimationFrame(() => requestAnimationFrame(() => vue.activer(c.id)));
    mascotte.humeur('point', c.accroche);
    titre.focus({ preventScroll: true });
    scrollTo(0, 0);
    passage = setTimeout(suite, 1900);
  }

  async function afficher(q) {
    const type = TYPES[q.type], c = chapitreDe(q);
    const scene = await chargerScene(q);
    if (controle.signal.aborted) return;
    armoire.activer(q.chapitre); armoire.viser(q.id);

    const cadre = h('div', { class: 'cadre-zoom' }, scene || vueCellule(q).svg);
    const boite = h('div', { class: 'scene' }, cadre);
    const legende = h('p', { class: 'legende', hidden: true }, q.image.legende);
    visuel.replaceChildren(boite);
    if (q.type === 'inspection') {
      const zoom = h('button', { type: 'button', class: 'btn-discret btn-zoom', 'aria-pressed': 'false', on: { click: () => {
        const oui = boite.classList.toggle('zoom');
        zoom.setAttribute('aria-pressed', oui);
        zoom.textContent = oui ? 'Réduire l\'image' : 'Agrandir l\'image';
      } } }, 'Agrandir l\'image');
      visuel.append(zoom);
    }
    if (scene) visuel.append(legende);

    if (!session.ordres[q.id]) etat.memoriserOrdre(session, q.id, type.ordreInitial(q));
    const saisie = type.creer(q, { ordre: session.ordres[q.id], cadre: scene && cadre });
    const titre = h('h2', { tabindex: -1 }, q.question);
    const manque = h('p', { class: 'manque', role: 'status' });
    const valider = h('button', { type: 'submit', class: 'btn' }, 'Valider');
    const actions = h('div', { class: 'actions' }, valider);
    const champs = h('fieldset', {}, h('legend', {}, titre), saisie.consigne && h('p', { class: 'consigne' }, saisie.consigne), saisie.el);
    const formulaire = h('form', { on: { submit: e => {
      e.preventDefault();
      const valeur = saisie.lire();
      if (!valeur) { manque.textContent = saisie.manque; return; }
      const ok = type.juste(q, valeur);
      etat.repondre(session, q.id, valeur, ok);
      jouer(ok ? 'juste' : 'faux');
      armoire.jouer(q.id, ok, etatDj);
      expliquer(true);
    } } }, h('p', { class: 'consigne' }, `Chapitre ${q.chapitre}, ${c.titre}`), champs, manque, actions);
    champs.addEventListener('keydown', e => {
      if (/^[1-9]$/.test(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey && !session.reponses[q.id]) saisie.raccourci?.(e.key - 1);
    });
    colonne.replaceChildren(formulaire);

    function expliquer(enDirect) {
      clearTimeout(reflexion);
      const { valeur, ok } = session.reponses[q.id];
      saisie.reveler(valeur);
      champs.classList.add('corrige');
      actions.remove(); manque.remove();
      const dernier = session.index === session.ids.length - 1;
      const suite = h('button', { type: 'button', class: 'btn', on: { click: () => { etat.avancer(session); etape(); } } }, dernier ? 'Voir le résultat' : 'Question suivante');
      const verdict = h('p', { class: `verdict ${ok ? 'oui' : 'non'}`, tabindex: -1 }, icone(ok ? 'oui' : 'non'), ok ? 'Bonne réponse' : 'Réponse incorrecte');
      formulaire.append(h('section', { class: 'explication', 'aria-label': 'Explication' }, verdict,
        h('p', {}, q.explication),
        h('div', { class: 'terrain' }, h('h3', {}, 'Sur le terrain'), h('p', {}, q.terrain)),
        h('p', { class: 'retenir' }, `À retenir : ${q.aRetenir}`),
        h('p', { class: 'article' }, /^\d/.test(q.article) ? `ISO 19443:2018, article${q.article.includes(' et ') ? 's' : ''} ${q.article}` : `ISO 19443:2018, ${q.article.toLowerCase()}`),
        h('div', { class: 'actions' }, suite)));
      if (scene) { scene.dataset.phase = 'explication'; legende.hidden = false; }
      else visuel.querySelector('.scene').replaceChildren(vueCellule(q).svg);
      compteurs(q);
      if (enDirect) {
        annoncer(`${ok ? 'Bonne réponse' : 'Réponse incorrecte'}. ${q.explication}`);
        suite.focus({ preventScroll: true });
        verdict.scrollIntoView({ block: 'nearest' });
        mascotte.humeur(ok ? 'correct' : 'wrong', mascotte.replique(ok ? 'juste' : 'faux'), { humeur: ok ? 'idle' : 'point', apres: ok ? 1500 : 1300 });
      }
    }

    compteurs(q);
    titre.focus({ preventScroll: true });
    scrollTo(0, 0);
    if (session.reponses[q.id]) { mascotte.humeur('idle', 'On reprend ici.'); expliquer(false); return; }
    mascotte.humeur('idle', 'Prends ton temps.');
    const attendre = () => {
      clearTimeout(reflexion);
      reflexion = setTimeout(() => mascotte.humeur('think', 'Rien ne presse. Relis bien chaque réponse.'), 12000);
    };
    attendre();
    colonne.oninput = colonne.onclick = () => { if (!session.reponses[q.id]) { mascotte.humeur('idle'); attendre(); } };
  }

  function etape() {
    clearTimeout(reflexion);
    if (session.index >= session.ids.length) { arreter(); fin(session); return; }
    const q = questions.find(x => x.id === session.ids[session.index]);
    const avant = questions.find(x => x.id === session.ids[session.index - 1]);
    armoire.maj(etatDj);
    compteurs(q);
    if (session.mode !== 'revision' && !session.reponses[q.id] && avant?.chapitre !== q.chapitre) ouvrirChapitre(q);
    else afficher(q);
  }
  function arreter() { controle.abort(); clearTimeout(reflexion); clearTimeout(passage); }
  etape();
  return arreter;
}
