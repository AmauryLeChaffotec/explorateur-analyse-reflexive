// Routage par ancre (#cube, #reflexive, …) et initialisation paresseuse des vues.
import { initCube } from './view-cube.js';
import { initReflexive } from './view-reflexive.js';
import { initEssential } from './view-essential.js';
import { initEvaluative } from './view-evaluative.js';
import { initRelational } from './view-relational.js';
import { initCase } from './view-case.js';
import { $, $$, store } from './util.js';

const VIEWS = {
  cube: initCube,
  reflexive: initReflexive,
  essentielle: initEssential,
  evaluative: initEvaluative,
  relationnelle: initRelational,
  etude: initCase,
};
const ready = new Set();

function show(scroll) {
  const want = location.hash.slice(1);
  const name = want in VIEWS ? want : 'cube';
  for (const v of Object.keys(VIEWS)) $(`#v-${v}`).hidden = v !== name;
  $$('.tabs a').forEach(a => {
    if (a.getAttribute('href') === `#${name}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  if (!ready.has(name)) {
    ready.add(name);
    try {
      VIEWS[name]();
    } catch (err) {
      console.error(err);
      $(`#v-${name}`).insertAdjacentHTML('afterbegin', '<p class="band is-err">Cette vue n’a pas pu se charger.</p>');
    }
  }
  if (scroll) window.scrollTo({ top: 0 });
}

// Liens qui ouvrent la figure 1 sur un parcours donné.
document.addEventListener('click', e => {
  const a = e.target.closest('[data-pathway]');
  if (!a) return;
  store.set('refl.pw', a.dataset.pathway);
  window.dispatchEvent(new CustomEvent('pathway', { detail: a.dataset.pathway }));
});

// Sur téléphone, les tableaux .stack affichent l'en-tête de colonne devant chaque cellule.
function labelCells() {
  for (const td of document.querySelectorAll('.stack td:not([data-l])')) {
    let i = 0;
    let p = td;
    while ((p = p.previousElementSibling)) i += p.colSpan;
    const head = td.closest('table').querySelector('thead tr');
    td.dataset.l = head && head.cells[i] ? head.cells[i].textContent : '';
  }
}
const cellLabeler = new MutationObserver(labelCells);
cellLabeler.observe(document.body, { childList: true, subtree: true });

window.addEventListener('hashchange', () => show(true));
show(false);
labelCells();
