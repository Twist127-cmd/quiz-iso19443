// Une session : { mode, ids, index, ordres: {id: [...]}, reponses: {id: {valeur, ok}} }
const CLE = 'quiz-iso19443-v1';

function lire() {
  try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; }
}
const memoire = lire();
function ecrire() {
  try { localStorage.setItem(CLE, JSON.stringify(memoire)); } catch { /* stockage indisponible : la partie continue en mémoire */ }
}

export const son = {
  get actif() { return memoire.son !== false; },
  basculer() { memoire.son = !this.actif; ecrire(); return this.actif; },
};

export function nouvelleSession(mode, ids) {
  const session = { mode, ids, index: 0, ordres: {}, reponses: {} };
  if (mode === 'evaluation') { memoire.evaluation = session; ecrire(); }
  return session;
}

/** La partie enregistrée, si elle correspond encore aux questions du fichier de données. */
export function evaluation(ids) {
  const e = memoire.evaluation;
  const valide = e && Array.isArray(e.ids) && e.ids.join() === ids.join()
    && Number.isInteger(e.index) && e.index >= 0 && e.index <= ids.length && e.reponses && e.ordres
    && e.ids.slice(0, e.index).every(id => e.reponses[id]);
  return valide ? e : null;
}

export function memoriserOrdre(session, id, ordre) { session.ordres[id] = ordre; ecrire(); }

/** Seul le premier essai compte. */
export function repondre(session, id, valeur, ok) {
  if (session.reponses[id]) return;
  session.reponses[id] = { valeur, ok };
  ecrire();
}
export function avancer(session) {
  session.index++;
  if (session.index >= session.ids.length) session.fin = new Date().toISOString();
  ecrire();
}
export const score = session => Object.values(session.reponses).filter(r => r.ok).length;
export const etatDe = (session, id) => {
  const r = session?.reponses[id];
  return r ? (r.ok ? 'enclenche' : 'declenche') : 'ouvert';
};
