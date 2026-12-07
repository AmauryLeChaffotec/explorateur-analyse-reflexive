import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCA, compareCA, summarize, renderCA, labelPath, CAError } from '../js/ca.js';
import { CA_PRESETS } from '../js/data.js';

const [CM, AZ] = CA_PRESETS.map(p => parseCA(p.expr));

test('les deux expressions de l’article s’analysent', () => {
  assert.deepEqual([...CM.children.keys()], ['A', 'E', 'G', 'I', 'U', 'O']);
  assert.equal(CM.children.get('I').children.get('L').doses, 3);
  const c = CM.children.get('E').children.get('T').children.get('C');
  assert.equal(c.children.get('1').doses, 2);
  assert.equal(c.children.get('n').doses, null);
});

test('comparaison conforme au récit du §4', () => {
  const rows = compareCA(CM, AZ);
  const key = r => r.path.join('.');
  const cmAhead = rows.filter(r => r.a > r.b).map(key);
  const azAhead = rows.filter(r => r.b > r.a).map(key);
  assert.deepEqual(cmAhead, ['E.T.R.1d', 'E.T.R.n', 'G.P.gl', 'I.L.g']);
  assert.deepEqual(azAhead, ['A.C', 'E.T.C.n', 'G.P.gs', 'O.Sa']);
  const s = summarize(rows);
  assert.equal(s.a, 4);
  assert.equal(s.b, 4);
});

test('notation acceptée : ^, exposants Unicode, crochets facultatifs', () => {
  const a = parseCA('A(P^2, C²), IL3');
  assert.equal(a.children.get('A').children.get('C').doses, 2);
  assert.equal(a.children.get('I').children.get('L').doses, 3);
});

test('rendu fidèle à la notation de l’article', () => {
  assert.equal(renderCA(CM), '[A(P<sup>2</sup>, C<sup>2</sup>, R), E(T(C(<i>1</i><sup>2</sup>, <i>n</i>), R<sup>3</sup>), S(<i>1</i>, <i>n</i><sup>2</sup>)), G(P(<i>a</i><sup>3</sup>, <i>gs</i><sup>2</sup>, <i>gl</i><sup>3</sup>), E), IL<sup>3</sup>, U<sup>2</sup>, O<sup>2</sup>]');
});

test('libellés : sens connus et non développés', () => {
  const l = labelPath(['E', 'T', 'C', '1']);
  assert.deepEqual(l.map(x => x.text), ['Efficience', 'temporelle', 'combinatoire', 'une seule solution recherchée']);
  assert.equal(labelPath(['O', 'Ef'])[1].known, false);
});

test('erreurs localisées', () => {
  assert.throws(() => parseCA('[A(P2, C2'), e => e instanceof CAError && e.pos === 9);
  assert.throws(() => parseCA('A, A'), CAError);
  assert.throws(() => parseCA(''), CAError);
});
