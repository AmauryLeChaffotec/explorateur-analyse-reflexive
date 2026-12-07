// Langage CA (Criterial Advantage), §4 de l'article.
// Exemple : [A(P2, C2, R), E(T(C(12, n), R3), S(1, n2)), G(P(a3, gs2, gl3), E), IL3, U2, O2]
//  - une lettre capitale par critère ; « IL » = sous-critère L de I (hiérarchie par concaténation) ;
//  - chiffres après un nom = nombre de « doses » (exposant dans l'article), 1 par défaut ;
//  - noms en minuscule ou commençant par un chiffre = restrictions de portée (indices dans l'article).
// On accepte aussi « P^2 » et les exposants Unicode « P² ».

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';

export class CAError extends Error {
  constructor(message, pos) {
    super(message);
    this.pos = pos;
  }
}

export const isRestriction = name => /^[a-z0-9]/.test(name);

function tokenize(src) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) { i++; continue; }
    if ('[](),'.includes(ch)) { out.push({ t: ch, pos: i }); i++; continue; }
    const rest = src.slice(i);
    const m = /^(?:[A-Z][a-z]*)+/.exec(rest) || /^[0-9][a-z]*/.exec(rest) || /^[a-z]+/.exec(rest);
    if (!m) throw new CAError(`Caractère inattendu « ${ch} »`, i);
    const name = m[0];
    let j = i + name.length;
    let doses = null;
    const plain = /^\^?([0-9]+)/.exec(src.slice(j));
    const sup = /^[⁰¹²³⁴⁵⁶⁷⁸⁹]+/.exec(src.slice(j));
    if (plain) { doses = Number(plain[1]); j += plain[0].length; }
    else if (sup) { doses = Number([...sup[0]].map(c => SUP.indexOf(c)).join('')); j += sup[0].length; }
    const segs = /^[A-Z]/.test(name) ? name.match(/[A-Z][a-z]*/g) : [name];
    out.push({ t: 'name', name, segs, doses, pos: i });
    i = j;
  }
  return out;
}

const node = (name, doses = null, children = null) => ({ name, doses, children });

export function parseCA(src) {
  const toks = tokenize(src);
  if (!toks.length) throw new CAError('Expression vide', 0);
  let p = 0;
  const fail = (msg, tok) => { throw new CAError(msg, tok ? tok.pos : src.length); };
  const peek = () => toks[p];

  function list() {
    const items = [term()];
    while (peek() && peek().t === ',') { p++; items.push(term()); }
    return items;
  }
  function term() {
    const k = toks[p++];
    if (!k || k.t !== 'name') fail('Nom de critère attendu', k);
    if (k.doses === 0) fail('Une dose nulle s’écrit en omettant le critère', k);
    let children = null;
    if (peek() && peek().t === '(') {
      p++;
      children = list();
      const c = toks[p++];
      if (!c || c.t !== ')') fail('« ) » attendu', c);
    }
    // « IL3 » devient I(L³) ; doses et enfants vont au dernier segment.
    let leaf = node(k.segs[k.segs.length - 1], k.doses, children ? merge(children, k) : null);
    for (let s = k.segs.length - 2; s >= 0; s--) leaf = node(k.segs[s], null, new Map([[leaf.name, leaf]]));
    leaf.pos = k.pos;
    return leaf;
  }
  function merge(items, tok) {
    const map = new Map();
    for (const it of items) {
      const prev = map.get(it.name);
      if (!prev) { map.set(it.name, it); continue; }
      if (prev.children && it.children) {
        prev.children = merge([...prev.children.values(), ...it.children.values()], tok);
      } else {
        fail(`Critère « ${it.name} » répété`, it.pos !== undefined ? { pos: it.pos } : tok);
      }
    }
    return map;
  }

  let items;
  if (peek().t === '[') {
    p++;
    items = list();
    const c = toks[p++];
    if (!c || c.t !== ']') fail('« ] » attendu', c);
  } else {
    items = list();
  }
  if (p < toks.length) fail('Virgule ou fin d’expression attendue', toks[p]);
  return node('', null, merge(items));
}

const dosesOf = n => (n ? n.doses ?? 1 : 0);
const kids = n => (n && n.children && n.children.size ? n.children : null);

// Compare deux expressions feuille par feuille. Une feuille sans subdivision
// (« R³ ») vaut pour chacun des cas que l'autre expression distingue (« R(1c³, 1d², n²) »).
export function compareCA(a, b) {
  const rows = [];
  (function walk(na, nb, path) {
    const ca = kids(na);
    const cb = kids(nb);
    if (!ca && !cb) { rows.push({ path, a: dosesOf(na), b: dosesOf(nb) }); return; }
    const names = [...new Set([...(ca ? ca.keys() : []), ...(cb ? cb.keys() : [])])];
    for (const name of names) {
      const childA = ca ? ca.get(name) ?? null : na ? node(name, na.doses) : null;
      const childB = cb ? cb.get(name) ?? null : nb ? node(name, nb.doses) : null;
      walk(childA, childB, [...path, name]);
    }
  })(a, b, []);
  return rows;
}

export function summarize(rows) {
  return {
    a: rows.filter(r => r.a > r.b).length,
    b: rows.filter(r => r.b > r.a).length,
    tie: rows.filter(r => r.a === r.b).length,
    max: Math.max(3, ...rows.map(r => Math.max(r.a, r.b))),
  };
}

// Glossaire : seuls les sens donnés par l'article sont développés.
export const CRITERIA = {
  A: 'Exactitude', 'A.P': 'précision', 'A.C': 'justesse', 'A.R': 'robustesse',
  E: 'Efficience', 'E.T': 'temporelle', 'E.T.C': 'combinatoire', 'E.T.R': 'temps réel',
  G: 'Généralité', 'G.P': 'de problème',
  S: 'Simplicité',
  I: 'Améliorabilité', 'I.L': 'apprenabilité',
  U: 'Utilisabilité',
  O: 'Opérabilité', 'O.Sa': 'sécurité',
};
export const RESTRICTIONS = { 1: 'une seule solution recherchée', n: 'plusieurs solutions liées recherchées' };

export function labelPath(path) {
  return path.map((name, i) => {
    const key = path.slice(0, i + 1).join('.');
    if (CRITERIA[key]) return { name, text: CRITERIA[key], known: true };
    if (isRestriction(name) && RESTRICTIONS[name]) return { name, text: RESTRICTIONS[name], known: true };
    return { name, text: isRestriction(name) ? `cas ${name}` : name, known: false };
  });
}

// Rendu fidèle à la notation de l'article (IL³ plutôt que I(L³)).
export function renderCA(root, esc = s => s) {
  const one = n => {
    const name = isRestriction(n.name) ? `<i>${esc(n.name)}</i>` : esc(n.name);
    const sup = n.doses && n.doses > 1 ? `<sup>${n.doses}</sup>` : '';
    const ch = kids(n);
    if (!ch) return name + sup;
    const list = [...ch.values()];
    if (list.length === 1 && n.doses == null && !isRestriction(list[0].name)) return name + one(list[0]);
    return `${name}${sup}(${list.map(one).join(', ')})`;
  };
  return '[' + [...root.children.values()].map(one).join(', ') + ']';
}
