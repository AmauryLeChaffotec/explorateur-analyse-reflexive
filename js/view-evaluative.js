// Vue « Évaluative » (§4) : analyse et comparaison d'expressions du langage CA.
import { parseCA, compareCA, summarize, renderCA, labelPath, CAError } from './ca.js';
import { CA_PRESETS, CA_TOP } from './data.js';
import { $, esc, store, caretHTML } from './util.js';

export function initEvaluative() {
  const saved = store.get('ca.inputs', null);
  const sides = ['a', 'b'].map((s, i) => ({
    s,
    el: $(`#ca-${s}`),
    sel: $(`#ca-${s}-preset`),
    tree: null,
    value: saved && typeof saved[i] === 'string' ? saved[i] : CA_PRESETS[i].expr,
  }));
  let diffOnly = store.get('ca.diffOnly', false);

  for (const side of sides) {
    side.sel.innerHTML = CA_PRESETS.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('') + '<option value="">Expression libre</option>';
    side.el.value = side.value;
    side.el.addEventListener('input', () => { side.value = side.el.value; run(); });
    side.sel.addEventListener('change', () => {
      const p = CA_PRESETS.find(x => x.id === side.sel.value);
      if (p) { side.value = side.el.value = p.expr; run(); }
    });
  }
  $('#ca-swap').addEventListener('click', () => {
    [sides[0].value, sides[1].value] = [sides[1].value, sides[0].value];
    sides.forEach(s => { s.el.value = s.value; });
    run();
  });
  $('#ca-diff').checked = diffOnly;
  $('#ca-diff').addEventListener('change', e => { diffOnly = e.target.checked; store.set('ca.diffOnly', diffOnly); run(); });

  const nameOf = side => {
    const p = CA_PRESETS.find(x => x.expr === side.value.trim());
    return p ? p.name : `Expression ${side.s.toUpperCase()}`;
  };

  function run() {
    store.set('ca.inputs', sides.map(s => s.value));
    for (const side of sides) {
      const out = $(`#ca-${side.s}-out`);
      const p = CA_PRESETS.find(x => x.expr === side.value.trim());
      side.sel.value = p ? p.id : '';
      try {
        side.tree = parseCA(side.value);
        out.className = 'ca-render';
        out.innerHTML = renderCA(side.tree, esc);
        side.el.removeAttribute('aria-invalid');
      } catch (err) {
        side.tree = null;
        out.className = 'ca-render is-err';
        out.innerHTML = err instanceof CAError ? caretHTML(side.value, err.pos, err.message) : esc(String(err));
        side.el.setAttribute('aria-invalid', 'true');
      }
    }
    const [A, B] = sides;
    $('#ca-name-a').textContent = nameOf(A);
    $('#ca-name-b').textContent = nameOf(B);
    if (!A.tree || !B.tree) {
      $('#ca-summary').innerHTML = '<p class="note">Corrigez l’expression signalée pour lancer la comparaison.</p>';
      $('#ca-rows').innerHTML = '';
      return;
    }
    const rows = compareCA(A.tree, B.tree);
    const sum = summarize(rows);
    $('#ca-summary').innerHTML = `
      <div class="fig-n r1"><b>${sum.a}</b><span>cas où ${esc(nameOf(A))} a l’avantage</span></div>
      <div class="fig-n r2"><b>${sum.b}</b><span>cas où ${esc(nameOf(B))} a l’avantage</span></div>
      <div class="fig-n"><b>${sum.tie}</b><span>cas à égalité, sur ${rows.length} au total</span></div>`;
    const shown = diffOnly ? rows.filter(r => r.a !== r.b) : rows;
    $('#ca-rows').innerHTML = shown.length ? shown.map(r => {
      const labels = labelPath(r.path);
      const lo = Math.min(r.a, r.b), hi = Math.max(r.a, r.b);
      const who = r.a > r.b ? 'r1' : r.b > r.a ? 'r2' : '';
      const pct = v => `${((v / sum.max) * 100).toFixed(1)}%`;
      return `<tr class="${who ? 'diff' : ''}">
        <td><span class="path">${labels.map(l => `<span${l.known ? '' : ' class="unk" title="Non développé dans l’article"'}>${esc(l.text)}</span>`).join('<span class="sep">›</span>')}</span>
          <code class="pcode">${esc(r.path.join('·'))}</code></td>
        <td class="num">${r.a}</td><td class="num">${r.b}</td>
        <td class="dbc"><div class="db" aria-hidden="true">${Array.from({ length: sum.max + 1 }, (_, i) => `<i style="left:${pct(i)}"></i>`).join('')}
          <span class="bar ${who}" style="left:${pct(lo)};width:${pct(hi - lo)}"></span>
          <span class="pt pa" style="left:${pct(r.a)}"></span><span class="pt pb" style="left:${pct(r.b)}"></span></div></td>
        <td>${who ? `<span class="win ${who}">${esc(who === 'r1' ? nameOf(A) : nameOf(B))}</span>` : '<span class="note">égalité</span>'}</td>
      </tr>`;
    }).join('') : '<tr><td colspan="5" class="note">Aucune différence entre les deux expressions.</td></tr>';
  }

  $('#ca-top').innerHTML = CA_TOP.map(([k, n, d]) => `<li><b class="k">${k}</b><span><b>${esc(n)}</b>${d ? ` · ${esc(d)}` : ''}</span></li>`).join('');
  run();
}
