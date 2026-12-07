// Modèle pur de la carte dichotomique (§3 de l'article).
// Une clé de lieu = trois lettres, une par dichotomie centrale :
//   (a)symétrique : A | S    (non) contrôlé : N | C    (méta)données : M | D
// L'« origine » de la carte est ANM (asymétrique, non contrôlé, métadonnées).

export const POLES = [['A', 'S'], ['N', 'C'], ['M', 'D']];

export const LOCS = (() => {
  const out = [];
  for (const a of POLES[0]) for (const c of POLES[1]) for (const d of POLES[2]) out.push(a + c + d);
  return out;
})();

export const ALL = [true, true, true];

export const bitsOf = key => [...key].map((ch, i) => POLES[i].indexOf(ch));
export const keyOf = bits => bits.map((b, i) => POLES[i][b]).join('');

// Lieu vu à travers les seules dichotomies actives ('*' pour une dichotomie ignorée).
export const collapse = (key, active = ALL) => [...key].map((ch, i) => (active[i] ? ch : '*')).join('');

export function differing(k1, k2, active = ALL) {
  const out = [];
  for (let i = 0; i < 3; i++) if (active[i] && k1[i] !== k2[i]) out.push(i);
  return out;
}

// Distance rectilinéaire (de Manhattan) entre deux lieux.
export const distance = (k1, k2, active = ALL) => differing(k1, k2, active).length;

// Chemin le long des arêtes, une dichotomie basculée à la fois.
export function pathBetween(k1, k2, active = ALL) {
  const cur = [...k1];
  const path = [k1];
  for (const i of differing(k1, k2, active)) {
    cur[i] = k2[i];
    path.push(cur.join(''));
  }
  return path;
}

export const countLocations = active => 2 ** active.filter(Boolean).length;

// Faces du cube dont les quatre coins appartiennent à un ensemble de lieux.
export function facesWithin(keys) {
  const set = new Set(keys);
  const out = [];
  for (let i = 0; i < 3; i++) {
    for (const p of POLES[i]) {
      const corners = LOCS.filter(k => k[i] === p);
      if (corners.every(k => set.has(k))) out.push({ axis: i, pole: p, corners: faceOrder(corners, i) });
    }
  }
  return out;
}

// Ordonne les quatre coins d'une face pour former un polygone.
function faceOrder(corners, axis) {
  const [j, k] = [0, 1, 2].filter(x => x !== axis);
  const at = (bj, bk) => corners.find(c => bitsOf(c)[j] === bj && bitsOf(c)[k] === bk);
  return [at(0, 0), at(0, 1), at(1, 1), at(1, 0)];
}

// Comparaison de deux régions : lieux communs, propres à l'une, propres à l'autre.
export function compareRegions(a, b) {
  const A = new Set(a);
  const B = new Set(b);
  return {
    both: LOCS.filter(k => A.has(k) && B.has(k)),
    onlyA: LOCS.filter(k => A.has(k) && !B.has(k)),
    onlyB: LOCS.filter(k => B.has(k) && !A.has(k)),
    none: LOCS.filter(k => !A.has(k) && !B.has(k)),
  };
}
