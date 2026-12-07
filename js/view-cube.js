// Vue « Le cube » : analyse dichotomique (§3), régions et systèmes, technologies de l'utilisateur.
import { createCube, wrap } from './cube.js';
import { LOCS, POLES, collapse, distance, differing, pathBetween, countLocations, facesWithin, compareRegions } from './model.js';
import { DIMS, POINTS, REGIONS, COMPARE_NOTES, DICHOTOMY_SETS } from './data.js';
import { $, $$, esc, store } from './util.js';

const KEY_CUSTOM = 'cube.custom.v1';
const KEY_STATE = 'cube.state.v1';

export const placeName = (key, active = [true, true, true]) => {
  const parts = [...key].map((ch, i) => (active[i] ? DIMS[i].poles[POLES[i].indexOf(ch)] : null)).filter(Boolean);
  return parts.length ? parts.join(' · ') : 'tous les lieux confondus';
};
const code = ck => ck.replace(/\*/g, '·');
const srcTag = src => `<span class="tag${src === 'déduit' ? ' tag-warn' : src === 'vous' ? ' tag-you' : ''}">${esc(src)}</span>`;

export function initCube() {
  const saved = store.get(KEY_STATE, {});
  const state = {
    active: [true, true, true],
    a: saved.a || 'ffnn',
    b: saved.b || 'soar',
    r1: saved.r1 ?? '',
    r2: saved.r2 ?? '',
    focus: LOCS.includes(saved.focus) ? saved.focus : 'ANM',
    custom: store.get(KEY_CUSTOM, []).filter(p => p && LOCS.includes(p.at) && p.name),
  };
  const points = () => [...POINTS, ...state.custom];
  const pointById = id => points().find(p => p.id === id);
  if (!pointById(state.a)) state.a = 'ffnn';
  if (!pointById(state.b)) state.b = 'soar';
  const regionById = id => REGIONS.find(r => r.id === id);
  const at = ck => points().filter(p => collapse(p.at, state.active) === ck);

  const cube = createCube($('#cube-svg'), {
    onFocus: key => { state.focus = key; update(); },
    count: ck => at(ck).length,
    labels: ck => {
      const lines = at(ck).flatMap(p => wrap(p.short, 22));
      return lines.length > 5 ? [...lines.slice(0, 4), `+ ${lines.length - 4} lignes`] : lines;
    },
  });

  // Commandes : dichotomies, distance, régions.
  $('#dim-toggles').innerHTML = DIMS.map((d, i) => `
    <button type="button" class="dim" data-i="${i}" aria-pressed="true" style="--c:${d.color}">
      <span class="sw"></span><span><b>${esc(d.name)}</b><small>${esc(d.poles[0])} / ${esc(d.poles[1])}</small></span>
    </button>`).join('');
  $('#dim-toggles').addEventListener('click', e => {
    const btn = e.target.closest('.dim');
    if (!btn) return;
    const i = Number(btn.dataset.i);
    state.active[i] = !state.active[i];
    cube.setActive(state.active);
    update();
  });
  $('#cube-reset').addEventListener('click', () => cube.resetView());

  const fillPointSelect = sel => {
    const mine = state.custom;
    sel.innerHTML = `<optgroup label="Dans l’article">${POINTS.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</optgroup>` +
      (mine.length ? `<optgroup label="Vos technologies">${mine.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</optgroup>` : '');
  };
  const regionOptions = none => `<option value="">${none}</option>` +
    ['Système', 'Technologie large', 'Composant', 'Essence (§7)']
      .map(kind => `<optgroup label="${kind}">${REGIONS.filter(r => r.kind === kind).map(r => `<option value="${r.id}">${esc(r.name)}</option>`).join('')}</optgroup>`)
      .join('');
  $('#reg-a').innerHTML = regionOptions('Aucune');
  $('#reg-b').innerHTML = regionOptions('Aucune comparaison');
  for (const [id, prop] of [['#dist-a', 'a'], ['#dist-b', 'b'], ['#reg-a', 'r1'], ['#reg-b', 'r2']]) {
    $(id).addEventListener('change', e => { state[prop] = e.target.value; update(); });
  }
  $('#reg-presets').addEventListener('click', e => {
    const b = e.target.closest('[data-r1]');
    if (!b) return;
    state.r1 = b.dataset.r1;
    state.r2 = b.dataset.r2;
    update();
  });

  // Ajout d'une technologie.
  $('#tech-form').innerHTML = `
    <label class="field"><span>Nom</span><input id="tech-name" type="text" maxlength="60" placeholder="ex. Transformeurs" autocomplete="off" required></label>
    ${DIMS.map((d, i) => `
      <fieldset class="seg" style="--c:${d.color}"><legend>${esc(d.name)}</legend>
        ${d.poles.map((p, j) => `<label><input type="radio" name="tech-${d.id}" value="${POLES[i][j]}"${j === 0 ? ' checked' : ''}><span>${esc(p)}</span></label>`).join('')}
      </fieldset>`).join('')}
    <button class="btn btn-main" type="submit">Placer dans le cube</button>`;
  $('#tech-form').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#tech-name').value.trim();
    if (!name) return;
    const key = DIMS.map(d => $(`input[name="tech-${d.id}"]:checked`).value).join('');
    const p = { id: 'u' + Date.now().toString(36), name, short: name, at: key, src: 'vous' };
    state.custom.push(p);
    store.set(KEY_CUSTOM, state.custom);
    state.b = p.id;
    state.focus = key;
    $('#tech-name').value = '';
    update();
  });
  $('#locs').addEventListener('click', e => {
    const del = e.target.closest('[data-del]');
    if (del) {
      state.custom = state.custom.filter(p => p.id !== del.dataset.del);
      store.set(KEY_CUSTOM, state.custom);
      if (!pointById(state.a)) state.a = 'ffnn';
      if (!pointById(state.b)) state.b = 'soar';
      update();
      return;
    }
    const loc = e.target.closest('[data-loc]');
    if (loc) { state.focus = loc.dataset.loc; update(); }
  });
  $('#cube-inspect').addEventListener('click', e => {
    const pick = e.target.closest('[data-pick]');
    if (pick) { state.b = pick.dataset.pick; update(); }
  });

  // Ensembles de dichotomies (contenu fixe).
  $('#dich-sets').innerHTML = DIMS.map((d, i) => {
    const set = DICHOTOMY_SETS[d.id];
    return `<article class="card set" style="--c:${d.color}">
      <h3><span class="sw"></span>${esc(d.name)}</h3>
      <p class="big"><b>${d.count}</b> dichotomies, dont ${set.pairs.length} citées dans l’article</p>
      <ul class="pairs">${set.pairs.map(([x, y]) => `<li><span>${esc(x)}</span><span class="vs">/</span><span>${esc(y)}</span></li>`).join('')}</ul>
      <p class="hyb"><b>L’enjamber :</b> ${esc(set.hybrid)}</p>
    </article>`;
  }).join('');

  function renderControls() {
    $$('.dim').forEach((b, i) => b.setAttribute('aria-pressed', String(state.active[i])));
    const n = state.active.filter(Boolean).length;
    $('#dim-count').textContent = n === 0
      ? 'Aucune dichotomie : un seul lieu, plus rien ne distingue les technologies.'
      : `${n} dichotomie${n > 1 ? 's' : ''} croisée${n > 1 ? 's' : ''} → ${countLocations(state.active)} lieux (carte ${n}D).`;
    fillPointSelect($('#dist-a'));
    fillPointSelect($('#dist-b'));
    $('#dist-a').value = state.a;
    $('#dist-b').value = state.b;
    $('#reg-a').value = state.r1;
    $('#reg-b').value = state.r2;
  }

  function renderDistance() {
    const A = pointById(state.a), B = pointById(state.b);
    const d = distance(A.at, B.at, state.active);
    const diff = differing(A.at, B.at, state.active);
    const same = [0, 1, 2].filter(i => state.active[i] && !diff.includes(i));
    const n = state.active.filter(Boolean).length;
    $('#dist-out').innerHTML = `
      <div class="dist"><b>${d}</b><span>sur ${n} dichotomie${n > 1 ? 's' : ''} active${n > 1 ? 's' : ''}</span></div>
      ${diff.length ? `<p><span class="lbl-s">S’opposent sur</span> ${diff.map(i => `<span class="chip" style="--c:${DIMS[i].color}">${esc(DIMS[i].name)}</span>`).join(' ')}</p>` : ''}
      ${same.length ? `<p><span class="lbl-s">Partagent</span> ${same.map(i => `<span class="chip ghost" style="--c:${DIMS[i].color}">${esc(DIMS[i].poles[POLES[i].indexOf(A.at[i])])}</span>`).join(' ')}</p>` : ''}
      ${[A, B].filter((p, i, arr) => p.note && arr.indexOf(p) === i).map(p => `<p class="note">${esc(p.note)}</p>`).join('')}`;
  }

  function renderRegions() {
    const R1 = regionById(state.r1), R2 = regionById(state.r2);
    let html = '';
    if (R1 && R2 && R1 !== R2) {
      const c = compareRegions(R1.at, R2.at);
      const note = COMPARE_NOTES[`${R1.id}|${R2.id}`] || COMPARE_NOTES[`${R2.id}|${R1.id}`];
      html = `<ul class="legend">
          <li><span class="dot both"></span>Les deux · ${c.both.length} lieu${c.both.length > 1 ? 'x' : ''}</li>
          <li><span class="dot r1"></span>${esc(R1.name)} seul · ${c.onlyA.length}</li>
          <li><span class="dot r2"></span>${esc(R2.name)} seul · ${c.onlyB.length}</li>
        </ul>${note ? `<p>${esc(note)}</p>` : ''}
        <details><summary>Ce que l’article dit de chacun</summary>
          <p><b>${esc(R1.name)}.</b> ${esc(R1.text)} ${srcTag(R1.src)}</p>
          <p><b>${esc(R2.name)}.</b> ${esc(R2.text)} ${srcTag(R2.src)}</p></details>`;
    } else if (R1) {
      html = `<ul class="legend"><li><span class="dot r1"></span>${R1.at.length} lieu${R1.at.length > 1 ? 'x' : ''} couvert${R1.at.length > 1 ? 's' : ''}</li></ul>
        <p>${esc(R1.text)} ${srcTag(R1.src)}</p>`;
    } else {
      html = '<p class="note">Choisissez un système, une technologie large ou une essence pour l’afficher sur le cube.</p>';
    }
    $('#reg-out').innerHTML = html;
  }

  function renderInspector() {
    const ck = collapse(state.focus, state.active);
    const here = at(ck);
    const covers = REGIONS.filter(r => r.at.some(k => collapse(k, state.active) === ck));
    const near = points().filter(p => distance(p.at, state.focus, state.active) === 1);
    $('#cube-inspect').innerHTML = `
      <p class="code">${esc(code(ck))}</p>
      <h3>${esc(placeName(ck, state.active))}</h3>
      ${here.length ? `<ul class="techs">${here.map(p => `<li><button type="button" class="link" data-pick="${p.id}" title="Choisir comme B">${esc(p.name)}</button> ${srcTag(p.src)}</li>`).join('')}</ul>`
        : '<p class="note">Aucune technologie de ce lieu n’est nommée dans l’article.</p>'}
      ${covers.length ? `<p><span class="lbl-s">Couvert par</span> ${covers.map(r => esc(r.name)).join(', ')}</p>` : ''}
      ${near.length ? `<p><span class="lbl-s">À distance 1</span> ${near.map(p => esc(p.name)).join(', ')}</p>` : ''}`;
  }

  function renderLocs() {
    $('#locs').innerHTML = LOCS.map(k => {
      const list = points().filter(p => p.at === k);
      const covers = REGIONS.filter(r => r.at.includes(k) && r.kind !== 'Essence (§7)');
      return `<article class="loc${k === state.focus ? ' is-focus' : ''}">
        <button type="button" class="loc-head" data-loc="${k}"><span class="code">${[...k].map((ch, i) => `<i style="color:${DIMS[i].color}">${ch}</i>`).join('')}</span>${esc(placeName(k))}</button>
        <ul>${list.length ? list.map(p => `<li>${esc(p.name)} ${srcTag(p.src)}${p.src === 'vous' ? ` <button type="button" class="x" data-del="${p.id}" aria-label="Retirer ${esc(p.name)}">Retirer</button>` : ''}</li>`).join('') : '<li class="note">Aucune technologie nommée</li>'}</ul>
        ${covers.length ? `<p class="cov">${covers.map(r => esc(r.name)).join(' · ')}</p>` : ''}
      </article>`;
    }).join('');
  }

  function pushToCube() {
    const A = pointById(state.a), B = pointById(state.b);
    const R1 = regionById(state.r1), R2 = regionById(state.r2) === R1 ? null : regionById(state.r2);
    const in1 = k => R1 && R1.at.includes(k);
    const in2 = k => R2 && R2.at.includes(k);
    cube.set({
      paint: k => {
        if (!R1 && !R2) return null;
        const rings = [in1(k) && 'var(--r1)', in2(k) && 'var(--r2)'].filter(Boolean);
        if (!rings.length) return { fill: 'var(--bg)', stroke: 'var(--line2)' };
        return { fill: rings.length === 2 ? 'var(--ink)' : rings[0], rings };
      },
      faces: [
        ...(R1 ? facesWithin(R1.at).map(f => ({ corners: f.corners, color: 'var(--r1)' })) : []),
        ...(R2 ? facesWithin(R2.at).map(f => ({ corners: f.corners, color: 'var(--r2)' })) : []),
      ],
      path: pathBetween(A.at, B.at, state.active),
      marks: [{ key: A.at, text: 'A' }, { key: B.at, text: 'B' }],
      focus: state.focus,
    });
  }

  function update() {
    store.set(KEY_STATE, { a: state.a, b: state.b, r1: state.r1, r2: state.r2, focus: state.focus });
    renderControls();
    renderDistance();
    renderRegions();
    renderInspector();
    renderLocs();
    pushToCube();
  }

  update();
}

