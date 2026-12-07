// Vue « Étude de cas » (§7) : procédural/déclaratif et implicite/explicite.
import { createCube } from './cube.js';
import { DICHOTOMY_SETS } from './data.js';
import { $, esc, store } from './util.js';

const HOW_WHAT = [
  ['représentations', 'savoir comment / savoir quoi'],
  ['mémoires', 'stocker comment / stocker quoi'],
  ['apprentissage', 'apprendre comment / apprendre quoi'],
  ['programmation', 'spécifier comment / spécifier quoi'],
  ['sémantique', 'définir le sens par le comment / par le quoi'],
];

export function initCase() {
  let essence = store.get('case.essence', 'asym');

  $('#pd-choice').addEventListener('click', e => {
    const b = e.target.closest('[data-ess]');
    if (b) { essence = b.dataset.ess; store.set('case.essence', essence); render(); }
  });

  function render() {
    document.querySelectorAll('#pd-choice [data-ess]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ess === essence)));
    const pairs = DICHOTOMY_SETS.a.pairs;
    $('#pd-space').innerHTML = essence === 'how'
      ? `<p class="big"><b>5</b> dichotomies procédural / déclaratif</p>
         <ul class="pairs">${HOW_WHAT.map(([k, v]) => `<li><span><b>${esc(k)}</b></span><span>${esc(v)}</span></li>`).join('')}</ul>
         <p class="note">Une variation compacte autour de l’essence.</p>`
      : `<p class="big"><b>31</b> dichotomies, dont ${pairs.length} citées</p>
         <ul class="pairs">${pairs.map(([x, y]) => `<li><span>${esc(x)}</span><span class="vs">/</span><span>${esc(y)}</span></li>`).join('')}</ul>
         <p class="note">Beaucoup ne ressemblent pas, en surface, à « comment / quoi » ; l’essence (a)symétrique fait le lien.</p>`;
  }

  createCube($('#case-svg'), {
    yaw: -0.5,
    pitch: 0.38,
    count: ck => (ck === 'SCD' ? 1 : 0),
    labels: ck => (ck === 'SCD' ? ['explicite', 'mémoire de travail'] : ck === 'ANM' ? ['implicite au plus loin'] : []),
    paint: k => (k === 'SCD' ? { fill: 'var(--rose)', rings: ['var(--rose)'] } : { fill: 'var(--panel2)', stroke: 'var(--line2)' }),
    faces: [],
  });

  render();
}
