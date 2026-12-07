import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LOCS, distance, pathBetween, collapse, countLocations, facesWithin, compareRegions } from '../js/model.js';
import { POINTS, REGIONS } from '../js/data.js';

const at = id => POINTS.find(p => p.id === id).at;
const region = id => REGIONS.find(r => r.id === id).at;

test('huit lieux, origine ANM, opposé SCD', () => {
  assert.equal(LOCS.length, 8);
  assert.equal(LOCS[0], 'ANM');
  assert.equal(LOCS[7], 'SCD');
});

test('distances citées au §3', () => {
  assert.equal(distance(at('ffnn'), at('plan')), 3);
  assert.equal(distance(at('boltz'), at('dtree')), 3);
  assert.equal(distance(at('mono'), at('nnf')), 3);
  assert.equal(distance(at('ffnn'), at('soar')), 1);
  assert.equal(distance(at('soar'), at('plan')), 2);
});

test('les dichotomies désactivées ne comptent pas', () => {
  assert.equal(distance('ANM', 'SCD', [true, false, false]), 1);
  assert.equal(collapse('SCD', [true, false, true]), 'S*D');
  assert.equal(countLocations([true, true, false]), 4);
});

test('chemin le long des arêtes', () => {
  assert.deepEqual(pathBetween('ANM', 'SCD'), ['ANM', 'SNM', 'SCM', 'SCD']);
  assert.deepEqual(pathBetween('ANM', 'AND'), ['ANM', 'AND']);
});

test('Modèle commun et AlphaZero partagent la moitié asymétrique', () => {
  const c = compareRegions(region('cm'), region('az'));
  assert.deepEqual(c.both, ['ANM', 'AND', 'ACM', 'ACD']);
  assert.deepEqual(c.onlyA, ['SNM', 'SND']);
  assert.deepEqual(c.onlyB, ['SCM', 'SCD']);
  const faces = facesWithin(region('cm')).map(f => `${f.axis}${f.pole}`);
  assert.deepEqual(faces, ['0A', '1N']);
});

test('explicite et implicite sont complémentaires', () => {
  const c = compareRegions(region('explicit'), region('implicit'));
  assert.equal(c.both.length, 0);
  assert.equal(c.none.length, 0);
});
