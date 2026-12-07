// Vue « Essentielle » (§2) : espace définitionnel du symbole, trois intelligences, essences, approches.
import { SYMBOL_ASPECTS, INTELLIGENCE, ESSENCES, APPROACHES } from './data.js';
import { $, esc, store } from './util.js';

const CLASSIC = ['comp', 'desi', 'interp'];
const PRESETS = [
  ['Symboles traditionnels', ['comp', 'desi', 'interp']],
  ['Réseaux de neurones', ['hyb']],
  ['Couverture complète', ['comp', 'desi', 'interp', 'hyb']],
  ['Essence seule', []],
];

function verdict(on) {
  const classic = CLASSIC.every(x => on.has(x));
  const anyClassic = CLASSIC.some(x => on.has(x));
  const hyb = on.has('hyb');
  if (classic && hyb) return ['Couverture complète', 'Des symboles composables, désignants, interprétables et porteurs de métadonnées. C’est en élargissant l’espace jusque-là, assez pour accueillir systèmes symboliques et réseaux de neurones, que l’article formule l’hypothèse des systèmes symboliques hybrides (Rosenbloom, 2023).'];
  if (classic) return ['Symboles traditionnels', 'Composition, désignation et interprétation : ce que l’hypothèse des systèmes symboliques physiques (Newell & Simon, 1976) tient pour nécessaire à un esprit.'];
  if (hyb && !anyClassic) return ['Position des réseaux de neurones', 'Les métadonnées sont tenues pour nécessaires, les trois autres aspects dépréciés. L’article note pourtant qu’un réseau en dépend a minima : composition en vecteurs, désignation par les nœuds d’entrée, interprétation par les nœuds cachés et de sortie.'];
  if (!hyb && !anyClassic) return ['L’essence seule', 'Un atome ou un marqueur, sans plus : la part sur laquelle il y a consensus.'];
  return ['Hybride à grain fin', 'Un usage sélectif des aspects optionnels, là où ils servent : l’une des positions intermédiaires que l’espace définitionnel rend exprimables.'];
}

export function initEssential() {
  const on = new Set(store.get('ess.sym', ['comp', 'desi', 'interp']));
  let lvl = 'full';

  $('#sym-flower').insertAdjacentHTML('beforeend', SYMBOL_ASPECTS.map((a, i) => `
    <button type="button" class="petal p${i}" data-asp="${a.id}" aria-pressed="false">
      <b>${esc(a.name)}</b><small>${esc(a.text)}</small>
    </button>`).join(''));
  $('#sym-presets').innerHTML = PRESETS.map(([name], i) => `<button type="button" class="btn" data-preset="${i}">${esc(name)}</button>`).join('');

  $('#sym-flower').addEventListener('click', e => {
    const b = e.target.closest('[data-asp]');
    if (!b) return;
    const id = b.dataset.asp;
    if (on.has(id)) on.delete(id); else on.add(id);
    renderSymbol();
  });
  $('#sym-presets').addEventListener('click', e => {
    const b = e.target.closest('[data-preset]');
    if (!b) return;
    on.clear();
    PRESETS[Number(b.dataset.preset)][1].forEach(x => on.add(x));
    renderSymbol();
  });

  function renderSymbol() {
    store.set('ess.sym', [...on]);
    document.querySelectorAll('.petal').forEach(b => b.setAttribute('aria-pressed', String(on.has(b.dataset.asp))));
    const [title, text] = verdict(on);
    $('#sym-verdict').innerHTML = `<p class="count"><b>${on.size}</b> aspect${on.size > 1 ? 's' : ''} sur 4</p><h3>${esc(title)}</h3><p>${esc(text)}</p>`;
    document.querySelectorAll('#sym-presets [data-preset]').forEach((b, i) => {
      const ids = PRESETS[i][1];
      b.setAttribute('aria-pressed', String(ids.length === on.size && ids.every(x => on.has(x))));
    });
  }

  // Trois intelligences emboîtées.
  const [imm, cum, full] = INTELLIGENCE;
  $('#intel-rings').innerHTML = `
    <div class="ring ring3${lvl === 'full' ? ' is-sel' : ''}"><button type="button" data-lvl="full">${esc(full.name)}</button>
      <div class="ring ring2"><button type="button" data-lvl="cum">${esc(cum.name)}</button>
        <div class="ring ring1"><button type="button" data-lvl="imm">${esc(imm.name)}</button></div>
      </div>
    </div>`;
  $('#intel-rings').addEventListener('click', e => {
    const b = e.target.closest('[data-lvl]');
    if (b) { lvl = b.dataset.lvl; renderIntel(); }
  });
  function renderIntel() {
    document.querySelectorAll('#intel-rings [data-lvl]').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.lvl === lvl));
      b.parentElement.classList.toggle('is-sel', b.dataset.lvl === lvl);
    });
    const I = INTELLIGENCE.find(x => x.id === lvl);
    $('#intel-detail').innerHTML = `<h3>Intelligence ${esc(I.name.toLowerCase())}</h3>
      <p><span class="lbl-s">Essence</span> ${esc(I.essence)}.</p><p>${esc(I.text)}</p>
      ${I.adds ? `<ul class="chips">${I.adds.map(a => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}`;
  }

  $('#ess-table').innerHTML = `<thead><tr><th>Concept</th><th>Essence</th><th>Approche</th></tr></thead><tbody>${
    ESSENCES.map(([c, e, a]) => `<tr><td><b>${esc(c)}</b></td><td>${esc(e)}</td><td>${esc(a)}</td></tr>`).join('')}</tbody>`;
  $('#app-table').innerHTML = `<thead><tr><th>Approche</th><th>Point de départ</th><th>Mode</th><th>Exemple</th></tr></thead><tbody>${
    APPROACHES.map(([n, s, m, x]) => `<tr><td><b>${esc(n)}</b></td><td>${esc(s)}</td><td>${esc(m)}</td><td>${esc(x)}</td></tr>`).join('')}</tbody>`;

  renderSymbol();
  renderIntel();
}
