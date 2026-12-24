import { s, calme } from './dom.js';

const NUIT = '#0B3B24', CLAIR = '#E9F2EC', VERT = '#3DCD58';
const trait = { stroke: NUIT, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };

/** Disjoncteur de 60 × 64. L'état se lit à la position de la manette et au voyant. */
export function disjoncteur(id, x, y, k = 1) {
  return s('g', { class: 'dj', 'data-id': id, 'data-etat': 'ouvert', transform: `translate(${x} ${y}) scale(${k})` },
    s('rect', { class: 'cible', x: -4, y: -4, width: 68, height: 72, rx: 9, fill: 'none', stroke: '#fff', 'stroke-width': 4 }),
    s('rect', { width: 60, height: 64, rx: 6, fill: CLAIR, ...trait }),
    s('rect', { x: 8, y: 8, width: 14, height: 48, rx: 5, fill: NUIT }),
    s('g', { class: 'manette' }, s('rect', { x: 5, y: 10, width: 20, height: 16, rx: 4, fill: '#fff', ...trait }), s('path', { d: 'M11 18h8', ...trait })),
    s('circle', { class: 'voyant', cx: 43, cy: 20, r: 8, ...trait }),
    s('path', { class: 'barre', d: 'M34 29L52 11', stroke: '#B3261E', 'stroke-width': 4, 'stroke-linecap': 'round' }),
    s('text', { x: 43, y: 50, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 900, fill: NUIT }, `Q${id}`));
}

/** Centrale de 400 × 190. Un groupe de quatre lumières par chapitre. */
export function centrale(x, y, k) {
  const lum = (ch, tag, a) => s(tag, { class: 'lum', 'data-ch': ch, ...a });
  const rang = f => [0, 1, 2, 3].flatMap(f);
  return s('g', { class: 'centrale', transform: `translate(${x} ${y}) scale(${k})` },
    s('g', { class: 'vapeur', fill: '#fff' }, s('circle', { cx: 66, cy: 26, r: 13 }), s('circle', { cx: 84, cy: 24, r: 16 }), s('circle', { cx: 100, cy: 28, r: 12 })),
    s('path', { d: 'M46 34h72c-5 46 2 92 16 150H30c14-58 21-104 16-150z', fill: '#C3D1CA', ...trait }),
    s('path', { d: 'M46 34h72l1 16H47z', fill: '#fff', ...trait }),
    s('path', { d: 'M150 184V92a36 36 0 0 1 72 0v92z', fill: CLAIR, ...trait }),
    s('path', { d: 'M150 112h72', ...trait }),
    // Salle de commande
    s('rect', { x: 158, y: 142, width: 58, height: 26, rx: 3, fill: NUIT }),
    rang(n => lum(2, 'rect', { x: 162 + n * 13, y: 146, width: 11, height: 18, fill: '#FFD84A' })),
    // Salle des machines et turbine
    s('path', { d: 'M222 184V116l14-12h84v80z', fill: '#C3D1CA', ...trait }),
    s('circle', { cx: 274, cy: 132, r: 21, fill: NUIT }),
    rang(n => lum(4, 'path', { d: 'M274 132V115a17 17 0 0 1 14 8z', fill: VERT, transform: `rotate(${n * 90} 274 132)` })),
    // Pompes
    rang(n => [s('circle', { cx: 237 + n * 23, cy: 172, r: 9, fill: '#fff', ...trait }), lum(3, 'circle', { cx: 237 + n * 23, cy: 172, r: 5.5, fill: VERT })]),
    // Ligne haute tension
    s('path', { d: 'M344 184l16-126 16 126M348 150l24-20M372 150l-24-20M340 76h40M344 100h32', fill: 'none', class: 'fil', ...trait }),
    rang(n => [
      s('path', { d: `M${[340, 380, 344, 376][n]} ${[76, 76, 100, 100][n]}Q${392 + n} ${98 + n * 7} 408 ${64 + n * 13}`, fill: 'none', stroke: '#8FA39A', 'stroke-width': 2 }),
      lum(5, 'path', { d: `M${[340, 380, 344, 376][n]} ${[76, 76, 100, 100][n]}Q${392 + n} ${98 + n * 7} 408 ${64 + n * 13}`, fill: 'none', stroke: VERT, 'stroke-width': 4, 'stroke-linecap': 'round' })]),
    // Éclairage du site
    s('path', { d: 'M4 184h400', class: 'fil', ...trait }),
    rang(n => {
      const px = [14, 142, 330, 392][n];
      return [s('path', { d: `M${px} 184v-34`, class: 'fil', ...trait }), s('circle', { cx: px, cy: 146, r: 6, fill: '#fff', ...trait }),
        lum(1, 'circle', { cx: px, cy: 146, r: 6, fill: '#FFD84A', ...trait })];
    }));
}

function cellule(ch, x, y, l, ht, djs) {
  return s('g', { class: 'cellule', 'data-cellule': ch }, s('rect', { class: 'fondc', x, y, width: l, height: ht, rx: 8 }), djs);
}

/** format : « complete » (accueil, résultat), « bandeau » (pendant le quiz) ou « cellule » (ouverture de chapitre). */
export function creerArmoire(format, questions, chapitre) {
  const de = ch => questions.filter(q => q.chapitre === ch).map(q => q.id);
  let svg, depart, bus;
  const cinq = [1, 2, 3, 4, 5];
  if (format === 'complete') {
    svg = s('svg', { viewBox: '0 0 560 640' },
      s('path', { d: 'M280 212V284', stroke: '#8FA39A', 'stroke-width': 8 }),
      centrale(60, 8, 1.1),
      s('rect', { class: 'coffret', x: 40, y: 262, width: 480, height: 370, rx: 16, fill: NUIT }),
      s('path', { d: 'M64 284H496', stroke: '#8FA39A', 'stroke-width': 6, 'stroke-linecap': 'round' }),
      cinq.map(c => cellule(c, 56 + (c - 1) * 91, 302, 84, 314, de(c).map((id, n) => disjoncteur(id, 68 + (c - 1) * 91, 310 + n * 76)))));
    depart = (c, n) => `M${98 + (c - 1) * 91} ${310 + n * 76}V284H280V218`;
  } else if (format === 'bandeau') {
    svg = s('svg', { viewBox: '0 0 946 142' },
      s('rect', { width: 652, height: 142, rx: 12, fill: NUIT }),
      s('path', { d: 'M12 10H672V134H690', fill: 'none', stroke: '#8FA39A', 'stroke-width': 5, 'stroke-linejoin': 'round' }),
      cinq.map(c => cellule(c, 10 + (c - 1) * 128, 18, 120, 118, de(c).map((id, n) => disjoncteur(id, 17 + (c - 1) * 128 + n % 2 * 56, 23 + (n >> 1) * 56, .83)))),
      centrale(672, 10, .66));
    depart = (c, n) => `M${42 + (c - 1) * 128 + n % 2 * 56} ${23 + (n >> 1) * 56}V10H672V134H690`;
  } else {
    svg = s('svg', { viewBox: '0 0 640 480' },
      s('rect', { width: 640, height: 480, fill: NUIT }), s('path', { d: 'M0 60H640', stroke: '#8FA39A', 'stroke-width': 12 }),
      cellule(chapitre, 60, 110, 520, 300, de(chapitre).map((id, n) => disjoncteur(id, 86 + n * 122, 192, 1.72))));
  }
  svg.setAttribute('role', 'img');
  bus = s('path', { class: 'impulsion', pathLength: 100 });
  svg.append(bus);

  const maj = etat => { // etat(id) → ouvert | enclenche | declenche
    let total = 0;
    svg.querySelectorAll('.dj').forEach(d => { d.dataset.etat = etat(+d.dataset.id); });
    cinq.forEach(c => {
      const bons = de(c).filter(id => etat(id) === 'enclenche').length;
      total += bons;
      svg.querySelectorAll(`.lum[data-ch="${c}"]`).forEach((l, n) => l.classList.toggle('on', n < bons));
    });
    svg.setAttribute('aria-label', `Armoire électrique : ${total} disjoncteur${total > 1 ? 's' : ''} enclenché${total > 1 ? 's' : ''}`);
    return total;
  };
  return {
    svg, maj,
    marche: oui => svg.classList.toggle('marche', oui),
    activer: c => svg.querySelectorAll('.cellule').forEach(x => x.classList.toggle('active', +x.dataset.cellule === c)),
    viser: id => svg.querySelectorAll('.dj').forEach(x => x.classList.toggle('courant', +x.dataset.id === id)),
    /** Anime la réponse puis applique l'état. */
    jouer(id, ok, etat) {
      const q = questions.find(x => x.id === id), dj = svg.querySelector(`[data-id="${id}"]`);
      if (calme() || !dj) { maj(etat); return; }
      if (!ok) {
        dj.querySelector('.manette').animate([{ transform: 'translateY(20px)' }, { transform: 'translateY(0)', offset: .45 }, { transform: 'translateY(10px)' }], { duration: 500, easing: 'cubic-bezier(.2,.8,.2,1)' });
        maj(etat);
        return;
      }
      dj.dataset.etat = 'enclenche';
      if (!depart) return;
      bus.setAttribute('d', depart(q.chapitre, de(q.chapitre).indexOf(id)));
      bus.animate([{ strokeDashoffset: 15, opacity: 1 }, { strokeDashoffset: -100, opacity: 1 }], { duration: 650, delay: 200, easing: 'ease-in' })
        .finished.then(() => maj(etat), () => maj(etat));
    },
  };
}
