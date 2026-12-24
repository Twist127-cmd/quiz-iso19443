const NS = 'http://www.w3.org/2000/svg';

function creer(el, props, enfants) {
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'on') for (const [e, f] of Object.entries(v)) el.addEventListener(e, f);
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...enfants.flat(Infinity).filter(x => x != null && x !== false)); // append() insère du texte, jamais du HTML
  return el;
}
export const h = (tag, props, ...enfants) => creer(document.createElement(tag), props, enfants);
export const s = (tag, props, ...enfants) => creer(document.createElementNS(NS, tag), props, enfants);

const TRACES = {
  oui: 'M4 12.5l5.5 5.5L20 6.5', non: 'M6 6l12 12M18 6L6 18', haut: 'M12 19V5M6 11l6-6 6 6',
  bas: 'M12 5v14M6 13l6 6 6-6', saisir: 'M5 8h14M5 12h14M5 16h14',
};
export const icone = nom => s('svg', { class: 'ico', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, s('path', { d: TRACES[nom] }));

export function etiquette(juste, mot) {
  return h('span', { class: 'etiq' }, icone(juste ? 'oui' : 'non'), mot);
}

export async function chargerSvg(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} : ${r.status}`);
  const doc = new DOMParser().parseFromString(await r.text(), 'image/svg+xml');
  if (doc.querySelector('parsererror')) throw new Error(`${url} : SVG invalide`);
  return document.importNode(doc.documentElement, true);
}

export const annoncer = texte => { document.querySelector('#annonce').textContent = texte; };
export const calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

export function melanger(liste) {
  const l = [...liste];
  for (let n = l.length - 1; n > 0; n--) {
    const r = Math.floor(Math.random() * (n + 1));
    [l[n], l[r]] = [l[r], l[n]];
  }
  return l;
}
