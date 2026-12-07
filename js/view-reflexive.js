// Vue « Analyse réflexive » : figure 1 animée (§6), parcours, cœurs et structures.
import { PROCESSES, LINKS, PATHWAYS, CORES, STEPS6 } from './data.js';
import { $, esc, onResize, reducedMotion, store } from './util.js';
import { wrap } from './cube.js';

const FULL = {
  id: 'Identifier & définir les sujets',
  am: 'Collecter & ranger les exemples',
  st: 'Structurer les sujets',
  dc: 'Tirer des conclusions',
};

export function initReflexive() {
  const svg = $('#fig1-svg');
  const saved = store.get('refl.pw', 'etude');
  const state = { pw: PATHWAYS.some(p => p.id === saved) ? saved : 'etude', step: 0, proc: 'id' };
  let timer = 0;
  let tokenFrame = 0;
  const pathway = () => PATHWAYS.find(p => p.id === state.pw);

  $('#pw-tabs').innerHTML = PATHWAYS.map(p => `<button type="button" class="btn" data-pw="${p.id}" aria-pressed="false">${esc(p.name)}</button>`).join('');
  $('#pw-tabs').addEventListener('click', e => {
    const b = e.target.closest('[data-pw]');
    if (b) setPathway(b.dataset.pw);
  });
  $('#pw-prev').addEventListener('click', () => go(state.step - 1));
  $('#pw-next').addEventListener('click', () => go(state.step + 1));
  $('#pw-play').addEventListener('click', togglePlay);
  $('#pw-steps').addEventListener('click', e => {
    const li = e.target.closest('[data-step]');
    if (li) go(Number(li.dataset.step));
  });
  svg.addEventListener('click', e => {
    const g = e.target.closest('[data-proc]');
    if (g) { state.proc = g.dataset.proc; renderProcess(); draw(); }
  });
  svg.addEventListener('keydown', e => {
    const g = e.target.closest('[data-proc]');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); state.proc = g.dataset.proc; renderProcess(); draw(); }
  });
  window.addEventListener('pathway', e => setPathway(e.detail));

  function setPathway(id) {
    stop();
    state.pw = id;
    state.step = 0;
    store.set('refl.pw', id);
    renderAll();
  }
  function go(i) {
    const n = pathway().steps.length;
    state.step = Math.max(0, Math.min(n - 1, i));
    renderSteps();
    draw(true);
  }
  function togglePlay() {
    if (timer) { stop(); return; }
    if (state.step >= pathway().steps.length - 1) go(0);
    $('#pw-play').textContent = 'Pause';
    $('#pw-play').setAttribute('aria-pressed', 'true');
    timer = setInterval(() => {
      if (state.step >= pathway().steps.length - 1) { stop(); return; }
      go(state.step + 1);
    }, 2400);
  }
  function stop() {
    clearInterval(timer);
    timer = 0;
    $('#pw-play').textContent = 'Lecture';
    $('#pw-play').setAttribute('aria-pressed', 'false');
  }

  function layout(W, H) {
    const narrow = W < 600;
    const pad = 12;
    const bw = narrow ? Math.min(180, (W - 2 * pad - 44) / 2) : Math.min(230, Math.max(170, W * 0.23));
    const maxChars = Math.floor((bw - 16) / 7.3);
    const names = Object.fromEntries(Object.keys(FULL).map(k => [k, wrap(FULL[k], maxChars)]));
    const lines = Math.max(...Object.values(names).map(n => n.length));
    const bh = 18 + lines * 18 + 2 * 26 + 10;
    const pos = narrow
      ? { id: [pad + bw / 2, bh / 2 + 8], am: [W - pad - bw / 2, bh / 2 + 8], st: [W / 2, H / 2 + 6], dc: [W / 2, H - bh / 2 - 8] }
      : { id: [pad + bw / 2, bh / 2 + 10], am: [pad + bw / 2, H - bh / 2 - 10], st: [W / 2, H / 2], dc: [W - pad - bw / 2, H / 2] };
    const box = k => {
      const [x, y] = pos[k];
      return { x, y, l: x - bw / 2, r: x + bw / 2, t: y - bh / 2, b: y + bh / 2 };
    };
    const B = { id: box('id'), am: box('am'), st: box('st'), dc: box('dc') };
    const line = (x1, y1, x2, y2) => ({ d: `M${x1},${y1} L${x2},${y2}`, mid: [(x1 + x2) / 2, (y1 + y2) / 2] });
    const curve = (x1, y1, cx, cy, x2, y2) => ({ d: `M${x1},${y1} Q${cx},${cy} ${x2},${y2}`, mid: [0.25 * x1 + 0.5 * cx + 0.25 * x2, 0.25 * y1 + 0.5 * cy + 0.25 * y2] });
    const { id, am, st, dc } = B;
    const L = narrow
      ? {
        '1>': line(id.r, id.y - 12, am.l, am.y - 12),
        '1<': line(am.l, am.y + 12, id.r, id.y + 12),
        3: line(id.x + bw * 0.2, id.b, st.x - bw * 0.2, st.t),
        5: line(st.x + bw * 0.2, st.t, am.x - bw * 0.2, am.b),
        6: line(st.x, st.b, dc.x, dc.t),
        2: curve(id.x - bw * 0.3, id.b, id.x - bw * 0.3, dc.y, dc.l, dc.y),
        4: curve(am.x + bw * 0.3, am.b, am.x + bw * 0.3, dc.y, dc.r, dc.y),
      }
      : {
        '1>': line(id.x - 18, id.b, am.x - 18, am.t),
        '1<': line(am.x + 18, am.t, id.x + 18, id.b),
        3: line(id.r, id.y + bh * 0.28, st.l, st.y - bh * 0.22),
        5: line(st.l, st.y + bh * 0.22, am.r, am.y - bh * 0.28),
        6: line(st.r, st.y, dc.l, dc.y),
        2: curve(id.r, id.y - bh * 0.18, dc.x, id.y - bh * 0.18, dc.x, dc.t),
        4: curve(am.r, am.y + bh * 0.18, dc.x, am.y + bh * 0.18, dc.x, dc.b),
      };
    const badge1 = narrow ? [(id.r + am.l) / 2, id.y] : [id.x, (id.b + am.t) / 2];
    return { narrow, bw, bh, B, L, names, badge1 };
  }

  function draw(animateToken = false) {
    const W = svg.clientWidth;
    const H = svg.clientHeight;
    if (!W || !H) return;
    const g = layout(W, H);
    const pw = pathway();
    const used = new Set(pw.steps.filter(s => s.link).map(s => s.link));
    const done = new Set(pw.steps.slice(0, state.step + 1).filter(s => s.link).map(s => s.link));
    const cur = pw.steps[state.step];
    const curLink = cur.link || null;
    const curProc = cur.link ? LINKS[cur.link].to : cur.at;
    const linkState = id => (id === curLink ? 'now' : done.has(id) ? 'done' : used.has(id) ? 'used' : 'idle');
    let out = `<defs>${['idle', 'used', 'done', 'now'].map(s => `<marker id="ah-${s}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah-${s}"/></marker>`).join('')}</defs>`;

    for (const [id, L] of Object.entries(g.L)) {
      const s = linkState(id);
      out += `<path id="lk-${id.replace(/[<>]/g, m => (m === '>' ? 'f' : 'b'))}" d="${L.d}" class="lk lk-${s}" marker-end="url(#ah-${s})"/>`;
    }
    const badges = Object.entries(g.L).filter(([id]) => !id.startsWith('1')).map(([id, L]) => [String(LINKS[id].n), L.mid, linkState(id)]);
    const s1 = ['1>', '1<'].map(linkState);
    badges.push(['1', g.badge1, s1.includes('now') ? 'now' : s1.includes('done') ? 'done' : s1.includes('used') ? 'used' : 'idle']);
    for (const [n, [x, y], s] of badges) {
      out += `<g class="bd bd-${s}"><circle cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y + 4.5}" text-anchor="middle">${n}</text></g>`;
    }

    for (const [k, b] of Object.entries(g.B)) {
      const P = PROCESSES[k];
      const lines = g.names[k];
      const cls = ['box', `box-${P.role}`, k === curProc ? 'is-now' : '', k === state.proc ? 'is-sel' : ''].join(' ');
      out += `<g class="${cls}" data-proc="${k}" tabindex="0" role="button" aria-label="${esc(FULL[k])}">`;
      out += `<rect x="${b.l}" y="${b.t}" width="${g.bw}" height="${g.bh}" rx="14"/>`;
      lines.forEach((t, i) => { out += `<text class="bx-name" x="${b.x}" y="${b.t + 26 + i * 18}" text-anchor="middle">${esc(t)}</text>`; });
      const ty = b.t + 22 + lines.length * 18;
      P.cores.forEach((c, i) => {
        const on = pw.cores.includes(c);
        out += `<g class="core${on ? ' on' : ''}"><rect x="${b.l + 10}" y="${ty + i * 26}" width="${g.bw - 20}" height="22" rx="11"/><text x="${b.x}" y="${ty + i * 26 + 15.5}" text-anchor="middle">${esc(CORES[c].name.toLowerCase())}</text></g>`;
      });
      if (!P.cores.length) out += `<text class="bx-none" x="${b.x}" y="${ty + 15}" text-anchor="middle">aucun cœur propre</text>`;
      out += '</g>';
    }
    out += '<circle id="fig1-token" r="7" class="token" cx="-20" cy="-20"/>';
    svg.innerHTML = out;
    if (curLink) moveToken(curLink, animateToken);
  }

  function moveToken(link, animate) {
    const path = svg.querySelector(`#lk-${link.replace(/[<>]/g, m => (m === '>' ? 'f' : 'b'))}`);
    const tok = svg.querySelector('#fig1-token');
    if (!path || !tok) return;
    const len = path.getTotalLength();
    const put = t => {
      const p = path.getPointAtLength(len * t);
      tok.setAttribute('cx', p.x);
      tok.setAttribute('cy', p.y);
    };
    cancelAnimationFrame(tokenFrame);
    if (!animate || reducedMotion()) { put(0.55); return; }
    const t0 = performance.now();
    const step = now => {
      const t = Math.min(1, (now - t0) / 800);
      put(0.08 + 0.84 * (1 - (1 - t) ** 3));
      if (t < 1) tokenFrame = requestAnimationFrame(step);
    };
    tokenFrame = requestAnimationFrame(step);
  }

  function renderSteps() {
    const pw = pathway();
    $('#pw-steps').innerHTML = pw.steps.map((s, i) => {
      const tag = s.link ? `lien ${LINKS[s.link].n}${s.link === '1>' ? ' →' : s.link === '1<' ? ' ←' : ''}` : 'départ';
      return `<li data-step="${i}" class="${i === state.step ? 'is-now' : i < state.step ? 'is-done' : ''}"${i === state.step ? ' aria-current="step"' : ''}>
        <button type="button"><span class="tag">${tag}</span>${esc(s.text)}</button></li>`;
    }).join('');
    $('#pw-prev').disabled = state.step === 0;
    $('#pw-next').disabled = state.step === pw.steps.length - 1;
    $('#pw-cores').innerHTML = pw.cores.length
      ? `Cœurs mobilisés : ${pw.cores.map(c => `<span class="chip">${esc(CORES[c].name)}</span>`).join(' ')}`
      : 'Avant l’identification des cœurs : la méthode d’origine, en étapes.';
  }

  function renderProcess() {
    const P = PROCESSES[state.proc];
    $('#proc-detail').innerHTML = `
      <h3>${esc(FULL[state.proc])}</h3>
      <p class="en">${esc(P.en)}${P.role === 'start' ? ' · point de départ possible' : P.role === 'end' ? ' · fin du pipeline' : ''}</p>
      <p><span class="lbl-s">Étapes d’origine</span></p>
      <ol class="steps6">${P.steps.map(n => `<li value="${n}">${esc(STEPS6[n - 1])}</li>`).join('')}</ol>
      ${P.cores.length ? P.cores.map(c => `<p><b>Cœur ${esc(CORES[c].name.toLowerCase())}.</b> ${esc(CORES[c].criterion)}</p>`).join('')
        : '<p class="note">Aucun cœur analytique n’y est logé : ce processus alimente les autres en exemples et reçoit les structures pour y ranger ces exemples.</p>'}`;
  }

  function renderAll() {
    [...$('#pw-tabs').children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pw === state.pw)));
    renderSteps();
    renderProcess();
    draw(true);
  }

  // Tableau des cœurs (contenu fixe).
  $('#cores-table').innerHTML = `<thead><tr><th>Cœur</th><th>Controverse</th><th>Structure obtenue</th><th>Processus</th><th>Quand l’appliquer</th></tr></thead><tbody>${
    Object.values(CORES).map(c => `<tr><td><b>${esc(c.name)}</b></td><td>${esc(c.controversy)}</td><td>${esc(c.structure)}</td><td>${esc(FULL[c.process])}</td><td>${esc(c.criterion)}</td></tr>`).join('')
  }</tbody>`;

  svg.sizeWatcher = onResize(svg, () => draw(false));
  renderAll();
}
