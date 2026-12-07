import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseME, printME, glossME, arity, strategies, dyadicCell, MEError } from '../js/me.js';
import { ME_EXAMPLES, ME_HYBRIDS } from '../js/data.js';

const p = s => parseME(s);

test('tous les exemples de l’article s’analysent', () => {
  for (const e of [...ME_EXAMPLES, ...ME_HYBRIDS]) assert.doesNotThrow(() => p(e.expr), e.expr);
});

test('priorités : / lie plus fort que ↔, associativité à droite', () => {
  assert.equal(printME(p('S/(C↔L/C)')), 'S/(C ↔ L/C)');
  assert.equal(printME(p('(S/C)→P')), 'S/C → P');
  assert.equal(printME(p('S/L/C')), 'S/L/C');
  assert.equal(printME(p('(S/L)/C')), '(S/L)/C');
  assert.equal(printME(p('C <- P')), 'C ← P');
  assert.equal(printME(p('Co « P')), 'C ↔ P');
});

test('paraphrases', () => {
  assert.equal(glossME(p('S/C')), 'la mise en œuvre du social par l’informatique');
  assert.equal(glossME(p('C←P')), 'la perception du physique par l’informatique');
  assert.equal(glossME(p('L/(L↔P)')), 'la mise en œuvre du vivant par l’interaction entre le vivant et le physique');
});

test('arité', () => {
  assert.equal(arity(p('C')), 'monadique');
  assert.equal(arity(p('S/C')), 'dyadique');
  assert.equal(arity(p('S/(C↔L/C)')), 'polyadique');
});

test('stratégies de délimitation pour l’informatique (§5)', () => {
  const s = e => strategies(p(e), 'C');
  assert.deepEqual(s('C'), { pure: true, service: true, poly: true });
  assert.equal(s('C/P').service, true);
  assert.equal(s('C←P').service, true);
  assert.equal(s('P→C').service, true);
  assert.equal(s('S/C').service, false);
  assert.equal(s('C→P').service, false);
  assert.equal(s('S↔C').service, 'partial');
  assert.equal(s('L/P').poly, false);
});

test('carte dyadique', () => {
  assert.deepEqual(dyadicCell(p('C/P'), 'C'), { col: 'implby', other: 'P' });
  assert.deepEqual(dyadicCell(p('S/C'), 'C'), { col: 'impls', other: 'S' });
  assert.deepEqual(dyadicCell(p('C←P'), 'C'), { col: 'senses', other: 'P' });
  assert.deepEqual(dyadicCell(p('C→P'), 'C'), { col: 'acts', other: 'P' });
  assert.equal(dyadicCell(p('S/L/C'), 'C'), null);
});

test('erreurs localisées', () => {
  assert.throws(() => p('S/'), MEError);
  assert.throws(() => p('S C'), e => e instanceof MEError && e.pos === 2);
  assert.throws(() => p('(S/C'), MEError);
  assert.throws(() => p('S # C'), e => e.pos === 2);
});
