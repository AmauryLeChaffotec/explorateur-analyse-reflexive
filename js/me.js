// Langage ME (Metascience Expression), §5 de l'article.
// Domaines : P physique, L vivant, S social, C informatique, M mathématiques, H humanités, Δ tout domaine.
// Relations : implémentation « / » (à travers les niveaux) et interaction « ↔ », « → », « ← » (à un même niveau).
// Pour l'hybridation des dichotomies : « + » (relation non précisée) et { A, B } (ensemble non connecté).
// Priorités : « / » lie plus fort que les interactions ; « / » est associatif à droite, les interactions à gauche.

export const DOMAINS = {
  P: { label: 'physique', np: 'le physique', field: 'sciences physiques', color: 'var(--dp)' },
  L: { label: 'vivant', np: 'le vivant', field: 'sciences de la vie', color: 'var(--dl)' },
  S: { label: 'social', np: 'le social', field: 'sciences sociales', color: 'var(--ds)' },
  C: { label: 'informatique', np: 'l’informatique', field: 'informatique', color: 'var(--dc)' },
  M: { label: 'mathématiques', np: 'les mathématiques', field: 'mathématiques', color: 'var(--dm)' },
  H: { label: 'humanités', np: 'les humanités', field: 'humanités', color: 'var(--dh)' },
  'Δ': { label: 'tout domaine', np: 'n’importe quel domaine', field: 'toute science', color: 'var(--dx)' },
};

export const OPS = { bi: '↔', to: '→', from: '←', sum: '+' };

const ALIAS = { Co: 'C' };
const OPMAP = [
  ['<->', 'bi'], ['<>', 'bi'], ['↔', 'bi'], ['⟷', 'bi'], ['«', 'bi'],
  ['->', 'to'], ['→', 'to'], ['®', 'to'],
  ['<-', 'from'], ['←', 'from'], ['¬', 'from'],
  ['+', 'sum'],
];

export class MEError extends Error {
  constructor(message, pos) {
    super(message);
    this.pos = pos;
  }
}

function tokenize(src) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) { i++; continue; }
    if ('/(){},'.includes(ch)) { out.push({ t: ch, pos: i }); i++; continue; }
    const op = OPMAP.find(([s]) => src.startsWith(s, i));
    if (op) { out.push({ t: 'op', op: op[1], pos: i }); i += op[0].length; continue; }
    if ('Δ∆*'.includes(ch)) { out.push({ t: 'id', id: 'Δ', pos: i }); i++; continue; }
    const m = /^[A-Z][a-z]*/.exec(src.slice(i));
    if (m) { out.push({ t: 'id', id: ALIAS[m[0]] || m[0], pos: i }); i += m[0].length; continue; }
    throw new MEError(`Caractère inattendu « ${ch} »`, i);
  }
  return out;
}

export function parseME(src) {
  const toks = tokenize(src);
  if (!toks.length) throw new MEError('Expression vide', 0);
  let p = 0;
  const peek = () => toks[p];
  const end = () => src.length;
  const fail = (msg, tok) => { throw new MEError(msg, tok ? tok.pos : end()); };

  function expr() {
    let left = impl();
    while (peek() && peek().t === 'op') {
      const op = toks[p++].op;
      const right = impl();
      left = { type: 'rel', op, left, right };
    }
    return left;
  }
  function impl() {
    const top = primary();
    if (peek() && peek().t === '/') {
      p++;
      return { type: 'impl', top, base: impl() };
    }
    return top;
  }
  function primary() {
    const k = toks[p++];
    if (!k) fail('Domaine ou « ( » attendu en fin d’expression');
    if (k.t === 'id') return { type: 'dom', id: k.id };
    if (k.t === '(') {
      const e = expr();
      const c = toks[p++];
      if (!c || c.t !== ')') fail('« ) » attendu', c);
      return e;
    }
    if (k.t === '{') {
      const items = [expr()];
      while (peek() && peek().t === ',') { p++; items.push(expr()); }
      const c = toks[p++];
      if (!c || c.t !== '}') fail('« } » attendu', c);
      return { type: 'set', items };
    }
    fail('Domaine attendu', k);
  }

  const tree = expr();
  if (p < toks.length) fail('Opérateur attendu (/, ↔, →, ← ou +)', toks[p]);
  return tree;
}

// Forme canonique, avec le minimum de parenthèses.
export function printME(n, prec = 0) {
  let s;
  let mine;
  if (n.type === 'dom') return n.id;
  if (n.type === 'set') return '{' + n.items.map(x => printME(x)).join(', ') + '}';
  if (n.type === 'impl') { s = printME(n.top, 3) + '/' + printME(n.base, 2); mine = 2; }
  else { s = printME(n.left, 1) + ' ' + OPS[n.op] + ' ' + printME(n.right, 2); mine = 1; }
  return mine < prec ? '(' + s + ')' : s;
}

function de(np) {
  if (np.startsWith('le ')) return 'du ' + np.slice(3);
  if (np.startsWith('les ')) return 'des ' + np.slice(4);
  return 'de ' + np;
}

// Paraphrase en français.
export function glossME(n) {
  switch (n.type) {
    case 'dom': return DOMAINS[n.id] ? DOMAINS[n.id].np : `le pôle « ${n.id} »`;
    case 'impl': return `la mise en œuvre ${de(glossME(n.top))} par ${glossME(n.base)}`;
    case 'set': return `des modules juxtaposés sans interaction (${n.items.map(glossME).join(' ; ')})`;
    default:
      if (n.op === 'bi') return `l’interaction entre ${glossME(n.left)} et ${glossME(n.right)}`;
      if (n.op === 'to') return `l’action ${de(glossME(n.left))} sur ${glossME(n.right)}`;
      if (n.op === 'from') return `la perception ${de(glossME(n.right))} par ${glossME(n.left)}`;
      return `la coexistence ${de(glossME(n.left))} et ${de(glossME(n.right))}, sans relation précisée`;
  }
}

export function occurrences(n) {
  if (n.type === 'dom') return [n.id];
  if (n.type === 'set') return n.items.flatMap(occurrences);
  if (n.type === 'impl') return [...occurrences(n.top), ...occurrences(n.base)];
  return [...occurrences(n.left), ...occurrences(n.right)];
}

export function arity(n) {
  const k = occurrences(n).length;
  return k === 1 ? 'monadique' : k === 2 ? 'dyadique' : 'polyadique';
}

const isDom = (x, F) => x.type === 'dom' && x.id === F;

// Les trois stratégies de délimitation d'une discipline F (§5).
//  pure : l'expression monadique F seule ;
//  au service : F, F/Δ et F←Δ (l'article ne tranche pas l'interaction bidirectionnelle) ;
//  polyadique : F apparaît n'importe où dans l'expression.
export function strategies(n, F) {
  const pure = isDom(n, F);
  let service = pure;
  if (!service && n.type === 'impl' && isDom(n.top, F)) service = true;
  if (!service && n.type === 'rel') {
    if ((n.op === 'from' && isDom(n.left, F)) || (n.op === 'to' && isDom(n.right, F))) service = true;
    else if (n.op === 'bi' && (isDom(n.left, F) || isDom(n.right, F))) service = 'partial';
  }
  return { pure, service, poly: occurrences(n).includes(F) };
}

export const DYAD_COLS = [
  { id: 'implby', head: 'F/X', label: 'mis en œuvre par X' },
  { id: 'impls', head: 'X/F', label: 'met en œuvre X' },
  { id: 'bi', head: 'F ↔ X', label: 'interagit avec X' },
  { id: 'senses', head: 'F ← X', label: 'perçoit X' },
  { id: 'acts', head: 'F → X', label: 'agit sur X' },
];

// Case de la carte dyadique (domaine focal F × relation × autre domaine), ou null.
export function dyadicCell(n, F) {
  if (n.type === 'impl' && n.top.type === 'dom' && n.base.type === 'dom') {
    if (n.top.id === F) return { col: 'implby', other: n.base.id };
    if (n.base.id === F) return { col: 'impls', other: n.top.id };
  }
  if (n.type === 'rel' && n.op !== 'sum' && n.left.type === 'dom' && n.right.type === 'dom') {
    const L = n.left.id;
    const R = n.right.id;
    if (n.op === 'bi' && (L === F || R === F)) return { col: 'bi', other: L === F ? R : L };
    if (n.op === 'from' && L === F) return { col: 'senses', other: R };
    if (n.op === 'to' && R === F) return { col: 'senses', other: L };
    if (n.op === 'to' && L === F) return { col: 'acts', other: R };
    if (n.op === 'from' && R === F) return { col: 'acts', other: L };
  }
  return null;
}
