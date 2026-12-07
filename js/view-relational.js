// Vue « Relationnelle » (§5) : langage ME, stratégies de délimitation, carte dyadique, hybridation.
import { parseME, printME, glossME, arity, occurrences, strategies, dyadicCell, DYAD_COLS, DOMAINS, OPS, MEError } from './me.js';
import { ME_EXAMPLES, ME_HYBRIDS } from './data.js';
import { $, esc, store, caretHTML } from './util.js';

const OP_NAMES = { bi: 'interaction bidirectionnelle', to: 'agit sur', from: 'perçoit', sum: 'relation non précisée' };
const PALETTE = ['P', 'L', 'S', 'C', 'M', 'H', 'Δ', '/', '↔', '→', '←', '+', '(', ')', '{', '}', ','];
const FIELDS = ['C', 'P', 'L', 'S', 'M', 'H'];
const ROWS = ['P', 'L', 'S', 'C', 'M', 'H', 'Δ'];

const tree = n => {
  if (n.type === 'dom') {
    const d = DOMAINS[n.id];
    return `<span class="dom" style="--k:${d ? d.color : 'var(--mute)'}"><b>${esc(n.id)}</b><small>${esc(d ? d.label : 'pôle')}</small></span>`;
  }
  if (n.type === 'impl') return `<span class="impl"><span class="lvl">${tree(n.top)}</span><span class="by">mis en œuvre par</span><span class="lvl">${tree(n.base)}</span></span>`;
  if (n.type === 'set') return `<span class="mset">${n.items.map(tree).join('')}</span>`;
  return `<span class="rel">${tree(n.left)}<span class="op"><b>${OPS[n.op]}</b><small>${OP_NAMES[n.op]}</small></span>${tree(n.right)}</span>`;
};

const mark = v => (v === true ? '<span class="yes">oui</span>' : v === 'partial' ? '<span class="part">non tranché</span>' : '<span class="no">non</span>');

export function initRelational() {
  const input = $('#me-input');
  input.value = store.get('me.input', 'S/(C↔L/C)');
  let field = store.get('me.field', 'C');
  if (!FIELDS.includes(field)) field = 'C';

  $('#me-palette').innerHTML = PALETTE.map(t => `<button type="button" class="key" data-ins="${esc(t)}">${esc(t)}</button>`).join('') +
    '<button type="button" class="key wide" data-clear>Effacer</button>';
  $('#me-palette').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-clear')) { input.value = ''; input.focus(); run(); return; }
    const t = b.dataset.ins;
    const s = input.selectionStart ?? input.value.length;
    const en = input.selectionEnd ?? s;
    input.setRangeText(t, s, en, 'end');
    input.focus();
    run();
  });
  input.addEventListener('input', run);

  const exampleBtn = e => `<li><button type="button" class="ex" data-expr="${esc(e.expr)}"><code>${esc(e.expr)}</code><span><b>${esc(e.name)}</b>${e.text ? `<small>${esc(e.text)}</small>` : ''}</span></button></li>`;
  $('#me-examples').innerHTML = ME_EXAMPLES.map(exampleBtn).join('');
  $('#me-hybrids').innerHTML = ME_HYBRIDS.map(exampleBtn).join('');
  for (const id of ['#me-examples', '#me-hybrids', '#me-strat-table']) {
    $(id).addEventListener('click', e => {
      const b = e.target.closest('[data-expr]');
      if (!b) return;
      input.value = b.dataset.expr;
      run();
      $('#me-work').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  $('#me-field').innerHTML = FIELDS.map(f => `<option value="${f}">${f} · ${esc(DOMAINS[f].field)}</option>`).join('');
  $('#me-field').value = field;
  $('#me-field').addEventListener('change', e => { field = e.target.value; store.set('me.field', field); run(); });

  function run() {
    const src = input.value;
    store.set('me.input', src);
    let ast = null;
    try {
      ast = src.trim() ? parseME(src) : null;
    } catch (err) {
      $('#me-tree').innerHTML = `<div class="is-err">${err instanceof MEError ? caretHTML(src, err.pos, err.message) : esc(String(err))}</div>`;
      $('#me-gloss').textContent = '';
      $('#me-facts').innerHTML = '';
      input.setAttribute('aria-invalid', 'true');
    }
    if (ast) {
      input.removeAttribute('aria-invalid');
      const g = glossME(ast);
      $('#me-tree').innerHTML = tree(ast);
      $('#me-gloss').textContent = g.charAt(0).toUpperCase() + g.slice(1) + '.';
      const doms = [...new Set(occurrences(ast))];
      $('#me-facts').innerHTML = `
        <div><dt>Forme canonique</dt><dd><code>${esc(printME(ast))}</code></dd></div>
        <div><dt>Arité</dt><dd>${arity(ast)} · ${occurrences(ast).length} occurrence${occurrences(ast).length > 1 ? 's' : ''}</dd></div>
        <div><dt>Domaines</dt><dd>${doms.map(d => esc(DOMAINS[d] ? `${d} ${DOMAINS[d].label}` : `${d} (pôle)`)).join(', ')}</dd></div>`;
    } else if (!src.trim()) {
      $('#me-tree').innerHTML = '<p class="note">Saisissez une expression ou choisissez un exemple.</p>';
      $('#me-gloss').textContent = '';
      $('#me-facts').innerHTML = '';
    }
    renderStrategies(ast);
    renderDyad(ast);
  }

  function renderStrategies(ast) {
    const F = field;
    const s = ast ? strategies(ast, F) : null;
    const cards = [
      ['pure', 'Pure', `Seulement ${F} : les autres domaines sont relégués ailleurs.`],
      ['service', 'Au service', `${F}, ${F}/Δ et ${F}←Δ : le travail interdisciplinaire qui porte sur ${F}.`],
      ['poly', 'Polyadique', `Toute expression où ${F} apparaît : la frontière la plus large, défendue par l’auteur.`],
    ];
    $('#me-strat').innerHTML = cards.map(([k, name, text]) => `
      <article class="card strat${s && s[k] === true ? ' is-in' : ''}">
        <h3>${name}</h3><p>${esc(text)}</p>
        <p class="sv">${s ? `Expression courante : ${mark(s[k])}` : '<span class="note">Aucune expression valide</span>'}</p>
      </article>`).join('');
    $('#me-strat-table').innerHTML = `<thead><tr><th>Exemple</th><th>Pure</th><th>Au service</th><th>Polyadique</th></tr></thead><tbody>${
      ME_EXAMPLES.map(e => {
        const r = strategies(parseME(e.expr), F);
        return `<tr><td><button type="button" class="link" data-expr="${esc(e.expr)}"><code>${esc(printME(parseME(e.expr)))}</code></button> ${esc(e.name)}</td><td>${mark(r.pure)}</td><td>${mark(r.service)}</td><td>${mark(r.poly)}</td></tr>`;
      }).join('')}</tbody>`;
  }

  function renderDyad(ast) {
    const F = field;
    const items = ME_EXAMPLES.map(e => ({ ...e, ast: parseME(e.expr), mine: false }));
    if (ast && !items.some(i => printME(i.ast) === printME(ast))) items.push({ expr: printME(ast), name: 'Votre expression', ast, mine: true });
    const cells = {};
    for (const it of items) {
      const c = dyadicCell(it.ast, F);
      if (!c) continue;
      (cells[`${c.other}|${c.col}`] ||= []).push(it);
    }
    $('#me-dyad').innerHTML = `<thead><tr><th>X</th>${DYAD_COLS.map(c => `<th><code>${esc(c.head.replace(/F/g, F))}</code><small>${esc(DOMAINS[F].label)} ${esc(c.label)}</small></th>`).join('')}</tr></thead><tbody>${
      ROWS.filter(r => ['P', 'L', 'S', 'C', 'Δ'].includes(r) || Object.keys(cells).some(k => k.startsWith(r + '|'))).map(r => `<tr><th scope="row">${r} <small>${esc(DOMAINS[r].label)}</small></th>${
        DYAD_COLS.map(c => `<td>${(cells[`${r}|${c.id}`] || []).map(it => `<span class="cell${it.mine ? ' mine' : ''}"><code>${esc(printME(it.ast))}</code>${esc(it.name)}</span>`).join('')}</td>`).join('')}</tr>`).join('')
    }</tbody>`;
  }

  run();
}
