// Rendu SVG du cube des trois dichotomies centrales, avec rotation, aplatissement animé
// des dichotomies désactivées, régions, chemin de distance et repères A/B.
import { LOCS, bitsOf, collapse } from './model.js';
import { DIMS } from './data.js';
import { esc, onResize, reducedMotion } from './util.js';

const EDGES = [];
for (let i = 0; i < LOCS.length; i++) {
  for (let j = i + 1; j < LOCS.length; j++) {
    const diff = [0, 1, 2].filter(k => LOCS[i][k] !== LOCS[j][k]);
    if (diff.length === 1) EDGES.push({ a: LOCS[i], b: LOCS[j], axis: diff[0] });
  }
}

const VIEW = { yaw: -0.62, pitch: 0.42 };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function createCube(svg, opts = {}) {
  const st = {
    ...VIEW,
    active: [true, true, true],
    k: [1, 1, 1],
    labels: () => [],
    count: () => 0,
    paint: () => null,
    faces: [],
    path: null,
    marks: [],
    focus: null,
    onFocus: null,
    ...opts,
  };
  let animating = false;
  let frame = 0;
  let drag = null;

  const rotate = (x, y, z) => {
    const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
  };
  const place = key => {
    const b = bitsOf(key);
    return rotate((b[0] - 0.5) * st.k[0], (b[1] - 0.5) * st.k[1], -(b[2] - 0.5) * st.k[2]);
  };

  function draw() {
    const W = svg.clientWidth;
    const H = svg.clientHeight;
    if (!W || !H) return;
    const narrow = W < 520;
    const S = narrow ? Math.min(W * 0.5, H * 0.5) : Math.min(W * 0.31, H * 0.44);
    const cx = W / 2;
    const cy = H / 2 + (narrow ? 0 : 6);
    const toScreen = ([x, y, z]) => {
      const f = 3.4 / (3.4 - z);
      return { x: cx + x * S * f, y: cy - y * S * f, z, f };
    };
    const P = Object.fromEntries(LOCS.map(k => [k, toScreen(place(k))]));
    const C0 = toScreen(rotate(0, 0, 0));
    const depth = z => clamp(0.3 + 0.7 * ((z + 0.9) / 1.8), 0.25, 1);
    const pts = list => list.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    let out = '';

    // Faces des régions, de l'arrière vers l'avant.
    st.faces
      .map(f => ({ ...f, z: f.corners.reduce((s, k) => s + P[k].z, 0) / 4 }))
      .sort((a, b) => a.z - b.z)
      .forEach(f => {
        out += `<polygon points="${pts(f.corners.map(k => P[k]))}" fill="${f.color}" fill-opacity=".16" stroke="${f.color}" stroke-opacity=".5"/>`;
      });

    // Arêtes, colorées selon la dichotomie qu'elles traversent.
    EDGES.filter(e => st.k[e.axis] > 0.02)
      .map(e => ({ ...e, z: (P[e.a].z + P[e.b].z) / 2 }))
      .sort((a, b) => a.z - b.z)
      .forEach(e => {
        const a = P[e.a], b = P[e.b];
        out += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${DIMS[e.axis].color}" stroke-width="${(2.2 * e.z + 2.6).toFixed(2)}" stroke-opacity="${depth(e.z).toFixed(2)}" stroke-linecap="round"/>`;
      });

    // Chemin de distance.
    if (st.path && st.path.length > 1) {
      const line = pts(st.path.map(k => P[k]));
      out += `<polyline points="${line}" fill="none" stroke="var(--bg)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
      out += `<polyline points="${line}" fill="none" stroke="var(--ink)" stroke-width="3.5" stroke-dasharray="1 7" stroke-linecap="round" stroke-linejoin="round"/>`;
    }

    // Coins : on ne dessine qu'un représentant par lieu fusionné.
    const reps = LOCS.filter(k => bitsOf(k).every((b, i) => b === 0 || st.k[i] > 0.02));
    const markAt = {};
    for (const m of st.marks) markAt[m.key] = (markAt[m.key] || '') + m.text;
    const groupKey = k => collapse(k, st.active);
    const markFor = k => LOCS.filter(o => groupKey(o) === groupKey(k)).map(o => markAt[o] || '').join('');
    reps
      .map(k => ({ k, p: P[k] }))
      .sort((a, b) => a.p.z - b.p.z)
      .forEach(({ k, p }) => {
        const ck = groupKey(k);
        const paint = st.paint(k) || {};
        const n = st.count(ck);
        const r = (narrow ? 9 : 7) * p.f;
        const fill = paint.fill || (n ? 'var(--ink)' : 'var(--bg)');
        (paint.rings || []).forEach((c, i) => {
          out += `<circle cx="${p.x}" cy="${p.y}" r="${r + 5 + i * 4}" fill="none" stroke="${c}" stroke-width="2.5"/>`;
        });
        if (st.focus && groupKey(st.focus) === ck) {
          out += `<circle cx="${p.x}" cy="${p.y}" r="${r + 13}" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="3 4"/>`;
        }
        const mark = markFor(k);
        if (mark) {
          out += `<circle cx="${p.x}" cy="${p.y}" r="${mark.length > 1 ? 15 : 12}" fill="var(--ink)" stroke="var(--bg)" stroke-width="2"/>`;
          out += `<text x="${p.x}" y="${p.y + 4.5}" text-anchor="middle" class="mk">${esc(mark)}</text>`;
        } else {
          out += `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${fill}" stroke="${paint.stroke || 'var(--ink)'}" stroke-width="1.6"/>`;
          if (narrow && n) out += `<text x="${p.x}" y="${p.y + 4}" text-anchor="middle" class="cnt">${n}</text>`;
        }
        out += `<circle cx="${p.x}" cy="${p.y}" r="22" fill="transparent" data-key="${k}" class="hit"><title>${esc(ck)}</title></circle>`;
      });

    // Étiquettes des lieux, poussées vers l'extérieur du cube.
    if (!animating && !narrow) {
      for (const k of reps) {
        const lines = st.labels(groupKey(k));
        if (!lines.length) continue;
        const p = P[k];
        let dx = p.x - C0.x;
        let dy = p.y - C0.y;
        const len = Math.hypot(dx, dy);
        if (len < 1) { dx = 1; dy = 0; } else { dx /= len; dy /= len; }
        let lx = p.x + dx * 20;
        const ly = p.y + dy * 18;
        const anchor = Math.abs(dx) < 0.35 ? 'middle' : dx > 0 ? 'start' : 'end';
        const lh = 17;
        let y0 = dy < -0.35 ? ly - 2 - (lines.length - 1) * lh : dy > 0.35 ? ly + 13 : ly + 4 - ((lines.length - 1) * lh) / 2;
        // Garde l'étiquette entière dans le cadre.
        const tw = Math.max(...lines.map(t => t.length)) * 7.4;
        const left = anchor === 'start' ? lx : anchor === 'end' ? lx - tw : lx - tw / 2;
        if (left < 8) lx += 8 - left;
        if (left + tw > W - 8) lx -= left + tw - (W - 8);
        y0 = clamp(y0, 18, H - 8 - (lines.length - 1) * lh);
        out += `<text class="lbl" text-anchor="${anchor}">${lines
          .map((t, i) => `<tspan x="${lx.toFixed(1)}" y="${(y0 + i * lh).toFixed(1)}"${t.startsWith('+') ? ' class="more"' : ''}>${esc(t)}</tspan>`)
          .join('')}</text>`;
      }
    }

    // Nom de chaque dichotomie le long de l'arête la plus extérieure.
    if (!animating) {
      for (let i = 0; i < 3; i++) {
        if (!st.active[i]) continue;
        const best = EDGES.filter(e => e.axis === i)
          .map(e => {
            const a = P[e.a], b = P[e.b];
            const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
            return { a, b, mx, my, d: Math.hypot(mx - C0.x, my - C0.y) + (a.z + b.z) * 4 };
          })
          .sort((u, v) => v.d - u.d)[0];
        const vx = best.b.x - best.a.x, vy = best.b.y - best.a.y;
        const L = Math.hypot(vx, vy);
        const D = DIMS[i];
        const flip = vx < 0;
        let text = flip ? `${D.poles[1]}  ↔  ${D.poles[0]}` : `${D.poles[0]}  ↔  ${D.poles[1]}`;
        if (text.length * 7 > L) text = flip ? `${D.short[1]} ↔ ${D.short[0]}` : `${D.short[0]} ↔ ${D.short[1]}`;
        if (text.length * 7 > L + 30) continue;
        let nx = -vy / L, ny = vx / L;
        if ((best.mx - C0.x) * nx + (best.my - C0.y) * ny < 0) { nx = -nx; ny = -ny; }
        const tx = best.mx + nx * 15, ty = best.my + ny * 15;
        let ang = (Math.atan2(vy, vx) * 180) / Math.PI;
        if (ang > 90) ang -= 180;
        if (ang < -90) ang += 180;
        out += `<text class="ax" x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" fill="${D.color}" text-anchor="middle" dominant-baseline="middle" transform="rotate(${ang.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})">${esc(text)}</text>`;
      }
    }

    svg.innerHTML = out;
  }

  function setActive(active) {
    st.active = active.slice();
    const target = active.map(a => (a ? 1 : 0));
    cancelAnimationFrame(frame);
    if (reducedMotion()) {
      st.k = target;
      animating = false;
      draw();
      return;
    }
    const from = st.k.slice();
    const t0 = performance.now();
    const step = now => {
      const t = Math.min(1, (now - t0) / 420);
      const e = t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
      st.k = from.map((f, i) => f + (target[i] - f) * e);
      animating = t < 1;
      draw();
      if (animating) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  svg.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch, moved: false };
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
    if (!drag.moved) return;
    st.yaw = drag.yaw + dx * 0.008;
    st.pitch = clamp(drag.pitch + dy * 0.008, -1.25, 1.25);
    draw();
  });
  const release = e => {
    if (drag && !drag.moved && e.type === 'pointerup') {
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const key = hit && hit.closest && hit.closest('[data-key]');
      if (key && st.onFocus) st.onFocus(key.dataset.key);
    }
    drag = null;
  };
  svg.addEventListener('pointerup', release);
  svg.addEventListener('pointercancel', release);
  svg.addEventListener('keydown', e => {
    const moves = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] };
    const m = moves[e.key];
    if (!m) return;
    e.preventDefault();
    st.yaw += m[0];
    st.pitch = clamp(st.pitch + m[1], -1.25, 1.25);
    draw();
  });

  // L'observateur est rattaché à l'élément pour ne pas être récupéré par le ramasse-miettes.
  svg.sizeWatcher = onResize(svg, draw);
  requestAnimationFrame(() => draw());

  return {
    st,
    draw,
    setActive,
    set(patch) {
      Object.assign(st, patch);
      draw();
    },
    resetView() {
      Object.assign(st, VIEW);
      draw();
    },
  };
}

// Coupe un libellé en lignes courtes.
export function wrap(text, max = 22) {
  const lines = [];
  let cur = '';
  for (const w of String(text).split(/\s+/)) {
    if (cur && (cur + ' ' + w).length > max) {
      lines.push(cur);
      cur = w;
    } else {
      cur = cur ? cur + ' ' + w : w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}
