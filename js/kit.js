// 장면 부품: 장마다 끝 상태의 DOM을 만들고, play()가 처음 상태에서 끝 상태로 움직인다(Web Animations API).
// 미리보기(발표자 창의 「다음 장」)는 play() 대신 still()로 끝 상태만 보여 준다.
export const px = v => v + 'px';
export const EASE = 'cubic-bezier(.2,.8,.2,1)';
const SPRING = 'cubic-bezier(.34,1.45,.55,1)';
export const HAND = n => `media/hand/${n}.webp`;
export const ART = n => `media/art/${n}.webp`;
export const APP = n => `media/app/${n}.jpg`;

export function h(parent, cls, style = {}, html) {
  const d = document.createElement('div');
  if (cls) d.className = cls;
  Object.assign(d.style, style);
  if (html != null) d.innerHTML = html;
  parent.appendChild(d);
  return d;
}
export function img(parent, src, cls, style = {}) {
  const i = document.createElement('img');
  i.src = src; i.alt = ''; i.draggable = false;
  if (cls) i.className = cls;
  Object.assign(i.style, style);
  parent.appendChild(i);
  return i;
}

// 속도: 등장 움직임은 TK배, 단계가 저절로 넘어가는 간격(after)은 SK배로 줄인다(장면 코드의 ms 숫자는 그대로 두고 여기서 한 번에)
const TK = 0.5, SK = 0.62;
// 장마다 deck.json의 head(결론 제목) · lead(결론 한 줄) · kick(위 작은 글)이 있으면 장면 코드의 제목 대신 쓴다.
// deck.js가 장을 만들기 직전에 setCur(그 장)로 알려 준다.
let CUR = null;
export const setCur = it => { CUR = it; };
// 지금 덱에서 그 장이 몇 번째인지(장 순서를 바꿔도 안내 번호가 따라가게)
export const pageOf = id => (window.DECK?.ids?.indexOf(id) ?? -1) + 1;

export function scene(root) {
  const el = h(root, 'mg');
  const list = [], timers = [], plays = [], stills = [], leaves = [];
  const fx = new Set();   // 떠 있는 확대 그림(spotlight) — 장을 떠나거나 다시 재생하면 바로 치운다
  let running = [];
  const s = {
    el, fx,
    rise(node, at = 0, o = {}) { list.push([node, [{ opacity: 0, transform: `translateY(${o.dy ?? 34}px) scale(${o.s ?? 1})` }, { opacity: 1, transform: 'none' }], at, o.dur ?? 650, o.ease ?? EASE]); return node; },
    pop(node, at = 0, o = {}) { list.push([node, [{ opacity: 0, transform: `scale(${o.s ?? .6})` }, { opacity: 1, transform: 'none' }], at, o.dur ?? 700, SPRING]); return node; },
    slide(node, at = 0, dx = 120, o = {}) { list.push([node, [{ opacity: 0, transform: `translateX(${dx}px)` }, { opacity: 1, transform: 'none' }], at, o.dur ?? 700, EASE]); return node; },
    fade(node, at = 0, dur = 500) { list.push([node, [{ opacity: 0 }, { opacity: 1 }], at, dur, 'ease']); return node; },
    grow(node, at = 0, dur = 600, origin = 'left') { node.style.transformOrigin = origin; list.push([node, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], at, dur, EASE]); return node; },
    custom(node, frames, at, dur, ease = EASE, o = {}) { list.push([node, frames, at, dur, ease, o]); return node; },
    // 숫자 세기(끝 값이 기본으로 보이고, play 때 처음부터 센다)
    count(node, to, at = 0, dur = 1100, fmt = v => Math.round(v).toLocaleString('ko-KR'), from = 0) { node._count = [to, at, dur, fmt, from]; node.textContent = fmt(to); return node; },
    at(t, fn) { timers.push([t, fn]); },       // play 뒤 t ms에 실행(장면을 만들 때 등록)
    after(t, fn) { running.push({ id: setTimeout(fn, t * SK) }); },   // onPlay 안에서 쓰는 타이머(떠날 때 취소)
    onPlay(fn) { plays.push(fn); }, onStill(fn) { stills.push(fn); }, onLeave(fn) { leaves.push(fn); },
    play() {
      s.stop();
      for (const [node, frames, at, dur, ease, o = {}] of list) running.push(node.animate(frames, { duration: dur * TK, delay: at * TK, easing: ease, fill: 'both', ...o }));
      for (const n of el.querySelectorAll('*')) if (n._count) {
        const [to, at, dur, fmt, from] = n._count; n.textContent = fmt(from);
        const t0 = performance.now() + at * TK;
        const tick = now => { const k = Math.min(1, Math.max(0, (now - t0) / (dur * TK))); n.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) n._raf = requestAnimationFrame(tick); };
        n._raf = requestAnimationFrame(tick);
      }
      for (const [t, fn] of timers) running.push({ id: setTimeout(fn, t * TK) });
      plays.forEach(f => f());
    },
    still() { stills.forEach(f => f()); },
    stop() {
      for (const r of running) r.id ? clearTimeout(r.id) : r.cancel?.();
      running = [];
      fx.forEach(f => f(true)); fx.clear();
      for (const n of el.querySelectorAll('*')) if (n._raf) cancelAnimationFrame(n._raf);
    },
    leave() { s.stop(); leaves.forEach(f => f()); },
    // 반복 애니메이션(장이 켜져 있는 동안)
    loop(node, frames, o) { s.onPlay(() => running.push(node.animate(frames, { iterations: Infinity, ...o }))); return node; },
  };
  return s;
}

// ---------- 확대 · 축소 ----------
// node를 복제해 제자리에서 box 안 가장 크게(가운데)로 키웠다가, close()로 제자리로 줄이며 사라진다.
// mg: 장의 .mg(1920×1080 좌표). 무대가 화면에 맞춰 줄어 있으므로 화면 좌표를 무대 좌표로 나눠 계산한다.
const ZCOPY = ['objectFit', 'objectPosition', 'borderRadius', 'backgroundColor', 'backgroundImage', 'backgroundSize', 'backgroundPosition', 'backgroundRepeat', 'padding', 'boxSizing', 'border', 'color', 'font', 'lineHeight', 'letterSpacing', 'whiteSpace', 'display', 'flexDirection', 'alignItems', 'justifyContent', 'gap', 'imageRendering', 'overflow'];
export function zoomNode(mg, node, o = {}) {
  const K = mg.getBoundingClientRect(), z = K.width / 1920, R = node.getBoundingClientRect();
  const r = { x: (R.left - K.left) / z, y: (R.top - K.top) / z, w: R.width / z, h: R.height / z };
  if (r.w < 4 || r.h < 4) return () => {};
  const [bx, by, bw, bh] = o.box || [240, 170, 1440, 760];
  const k = Math.min(bw / r.w, bh / r.h, o.max ?? 4.5);
  const W = r.w * k, H = r.h * k, X = bx + (bw - W) / 2, Y = by + (bh - H) / 2;
  const dim = h(mg, 'spot-dim' + (o.dark ? ' dark' : ''));
  const c = node.cloneNode(true), cs = getComputedStyle(node);
  ZCOPY.forEach(p => { c.style[p] = cs[p]; });
  // 바탕이 투명한 그림 · 카드는 흰 바탕을 깐다(뒤 장면이 비쳐 겹쳐 보이지 않게)
  if (/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor) && cs.backgroundImage === 'none') { c.style.backgroundColor = '#fff'; c.style.borderRadius = cs.borderRadius === '0px' ? '14px' : cs.borderRadius; }
  // 2D 캔버스는 복제하면 비므로 그림을 옮겨 그린다
  const src = node.tagName === 'CANVAS' ? [node] : [...node.querySelectorAll('canvas')], dst = c.tagName === 'CANVAS' ? [c] : [...c.querySelectorAll('canvas')];
  src.forEach((sv, i) => { try { dst[i].getContext('2d').drawImage(sv, 0, 0); } catch { } });
  c.querySelectorAll('video').forEach(v => { v.muted = true; v.play?.().catch(() => {}); });
  c.classList.add('spot-clone'); if (o.cls) c.classList.add(o.cls);
  Object.assign(c.style, { position: 'absolute', left: px(r.x), top: px(r.y), width: px(r.w), height: px(r.h), margin: '0', rotate: 'none', translate: 'none', transformOrigin: '0 0', zIndex: '61', opacity: '1' });
  mg.appendChild(c);
  const cap = o.cap ? h(mg, 'spot-cap', { left: px(X), top: px(Y + H + 16), width: px(W) }, o.cap) : null;
  const T = `translate(${X - r.x}px, ${Y - r.y}px) scale(${k})`;
  c.animate([{ transform: 'none' }, { transform: T }], { duration: 440, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
  dim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'forwards' });
  cap?.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 280, delay: 260, fill: 'both' });
  let done = false;
  return now => {
    if (done) return; done = true;
    if (now) { c.remove(); dim.remove(); cap?.remove(); return; }
    cap?.remove();
    c.animate([{ transform: T, opacity: 1 }, { transform: 'none', opacity: 0 }], { duration: 360, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).finished.finally(() => c.remove());   // 줄어들며 사라져 원본과 겹쳐 보이지 않게
    dim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: 'forwards' }).finished.finally(() => dim.remove());
  };
}
// 발표 중 저절로: 작은 그림을 잠깐 크게 보여 주고(hold ms) 제자리로. 단계 진행(stepper) 안에서 부른다
export function spotlight(s, node, o = {}) {
  if (!node) return;
  s.fx.forEach(f => f(true)); s.fx.clear();
  const close = zoomNode(s.el, node, o);
  s.fx.add(close);
  s.after((o.hold ?? 1500) * 2, () => { s.fx.delete(close); close(); });   // 수동 넘기기: 보고 읽을 시간
}

// ---------- 제목 ----------
export function title(s, kicker, html, sub, o = {}) {
  kicker = CUR?.kick ?? kicker; html = CUR?.head ?? html;
  const x = o.x ?? 140, y = o.y ?? 70, size = o.size ?? 72;
  if (kicker) s.rise(h(s.el, 'kicker', { left: px(x), top: px(y) }, kicker), 0);
  const ty = y + (kicker ? 46 : 0);
  const t = s.rise(h(s.el, 'title', { left: px(x), top: px(ty), fontSize: px(size), width: o.w ? px(o.w) : null, whiteSpace: o.w ? 'normal' : null }, html), 90);
  let bottom = ty + size * 1.14 * (o.lines || 1);
  if (sub) { s.rise(h(s.el, 'sub', { left: px(x), top: px(bottom + 14), fontSize: o.subSize ? px(o.subSize) : null }, sub), 220); bottom += 14 + (o.subSize || 30) * 1.45; }
  // 결론 한 줄: 이 장에서 기억할 한 문장(두괄식)
  if (CUR?.lead) s.rise(h(s.el, 'lead', { left: px(x), top: px(bottom + 12), width: CUR.leadW ? px(CUR.leadW) : null, whiteSpace: CUR.leadW ? 'normal' : null }, CUR.lead), 160);
  return t;
}

// ---------- 종이 소품 ----------
export function tape(parent, x, y, w = 140, rot = -4) {
  return img(parent, HAND('tape'), 'tape', { left: px(x), top: px(y), width: px(w), rotate: rot + 'deg' });
}
const drop = (s, el, at, rot = 0) => s.custom(el, [{ opacity: 0, transform: `translateY(-26px) rotate(${rot > 0 ? -4 : 4}deg) scale(1.04)` }, { opacity: 1, transform: 'none' }], at, 650);

// 인화지 사진(흰 테두리 + 테이프 + 설명)
export function print(s, src, x, y, w, hh, o = {}) {
  const c = h(s.el, 'print', { left: px(x), top: px(y), width: px(w), rotate: (o.rot || 0) + 'deg' });
  img(c, src, '', { width: '100%', height: px(hh), objectFit: o.fit || 'cover', objectPosition: o.pos || 'center', background: o.bg || null });
  if (o.cap) h(c, 'cap', {}, o.cap);
  if (o.tape !== false) tape(c, w / 2 - 70, -18, 140, (o.rot || 0) * -1.5 - 2);
  drop(s, c, o.at || 0, o.rot || 0);
  return c;
}
export function note(s, x, y, w, html, o = {}) {
  const c = h(s.el, 'note', { left: px(x), top: px(y), width: px(w), rotate: (o.rot || 0) + 'deg', fontSize: o.size ? px(o.size) : null }, html);
  if (o.tape !== false) tape(c, w / 2 - 60, -16, 120, (o.rot || 0) * -2 - 3);
  drop(s, c, o.at || 0, o.rot || 0);
  return c;
}
export function memo(s, x, y, w, html, o = {}) {
  const c = h(s.el, 'memo', { left: px(x), top: px(y), width: px(w), minHeight: px(o.mh || w), rotate: (o.rot || 0) + 'deg', fontSize: px(o.size || 34) }, html);
  if (o.pin) img(c, HAND('pin'), '', { position: 'absolute', left: '50%', top: '-34px', width: '54px', translate: '-50% 0' });
  drop(s, c, o.at || 0, o.rot || 0);
  return c;
}
// 마커: 손으로 긋듯 왼쪽부터
function stroke(s, name, x, y, w, hh, at, rot = 0, dur = 650) {
  const m = img(s.el, HAND(name), 'mark', { left: px(x), top: px(y), width: px(w), height: hh ? px(hh) : 'auto', rotate: rot + 'deg' });
  s.custom(m, [{ clipPath: 'inset(0 100% 0 0)', opacity: 1 }, { clipPath: 'inset(0 0% 0 0)', opacity: 1 }], at, dur, 'cubic-bezier(.4,.1,.3,1)');
  return m;
}
export const ring = (s, x, y, w, hh, at, rot = -3) => stroke(s, 'circle', x, y, w, hh, at, rot, 800);
export const under = (s, x, y, w, at, rot = 0) => stroke(s, 'underline', x, y, w, w * 0.12, at, rot, 500);
export const arrow = (s, x, y, w, at, rot = 0) => stroke(s, 'arrow', x, y, w, null, at, rot, 600);
export const check = (s, x, y, w, at) => s.pop(img(s.el, HAND('check'), 'mark', { left: px(x), top: px(y), width: px(w) }), at);

// gpt-image 그림(종이 바탕을 곱하기로 녹인다)
export function art(s, name, x, y, w, o = {}) {
  const a = img(s.el, ART(name), 'art', { left: px(x), top: px(y), width: px(w), rotate: (o.rot || 0) + 'deg' });
  s.rise(a, o.at ?? 200, { dy: 50, s: .96, dur: 800 });
  if (o.float) s.loop(a, [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 4200, easing: 'ease-in-out', delay: 900 });
  return a;
}
// 실제 앱 창 캡처(창 테두리 포함, 원본 2360×1664)
export function win(s, src, x, y, w, o = {}) {
  const k = o.ratio || 1664 / 2360;
  const c = h(s.el, 'win', { left: px(x), top: px(y), width: px(w), height: px(w * k), rotate: (o.rot || 0) + 'deg' });
  img(c, src);
  s.rise(c, o.at ?? 200, { dy: 70 });
  return c;
}
// 실제 화면의 한 부분을 크게: 원본 너비 nw 의 crop=[x,y,w,h]를 너비 w 로
export function zoom(s, src, nw, crop, x, y, w, o = {}) {
  const [cx, cy, cw, ch] = crop, k = w / cw;
  const c = h(s.el, 'zoom', { left: px(x), top: px(y), width: px(w), height: px(ch * k), backgroundImage: `url(${src})`, backgroundSize: `${nw * k}px auto`, backgroundPosition: `${-cx * k}px ${-cy * k}px`, rotate: (o.rot || 0) + 'deg' });
  if (o.cap) h(c, 'zoom-cap', {}, o.cap);
  s.pop(c, o.at || 0, { s: .85 });
  return c;
}

// ---------- 도식 ----------
export function box(s, x, y, w, hh, cls, b, sub, at = 0) {
  const d = h(s.el, 'box ' + (cls || ''), { left: px(x), top: px(y), width: px(w), height: px(hh) }, `<b>${b}</b>${sub ? `<span>${sub}</span>` : ''}`);
  s.pop(d, at, { s: .85 });
  return d;
}
export function tag(s, text, cls, x, y, at = 0) {
  return s.pop(h(s.el, 'tag ' + (cls || ''), { left: px(x), top: px(y) }, `<i></i>${text}`), at, { s: .8 });
}
// 선: 점 목록을 잇는 선이 그려지듯(끝에 화살촉)
export function wire(s, pts, o = {}) {
  let svg = s.el.querySelector('svg.wires');
  if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'wires'); svg.setAttribute('viewBox', '0 0 1920 1080'); s.el.appendChild(svg); }
  const color = o.color || '#5E6A64';
  const id = 'ah' + Math.random().toString(36).slice(2, 7);
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  defs.innerHTML = `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="${o.head || 5}" markerHeight="${o.head || 5}" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${color}"/></marker>`;
  svg.appendChild(defs);
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', o.d || 'M' + pts.map(q => q.join(',')).join(' L'));
  Object.entries({ fill: 'none', stroke: color, 'stroke-width': o.width || 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }).forEach(([k, v]) => p.setAttribute(k, v));
  if (o.arrow !== false) p.setAttribute('marker-end', `url(#${id})`);
  if (o.dash) p.setAttribute('stroke-dasharray', o.dash);
  svg.appendChild(p);
  const len = p.getTotalLength ? (() => { try { return p.getTotalLength(); } catch { return 2000; } })() : 2000;
  if (!o.dash) { p.style.strokeDasharray = len; s.custom(p, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], o.at || 0, o.dur || 600, 'ease-in-out'); }
  else s.fade(p, o.at || 0, 400);
  if (o.label) { const l = h(s.el, 'lab', { left: px(o.label[1]), top: px(o.label[2]), fontSize: '22px' }, o.label[0]); s.fade(l, (o.at || 0) + 300); }
  return p;
}
// 점 하나가 경로를 따라 이동(데이터가 흐르는 모습). 반복
export function runner(s, pts, o = {}) {
  const d = h(s.el, 'dotrun', { left: '0', top: '0', background: o.color || null, boxShadow: o.color ? `0 0 0 8px ${o.color}33` : null });
  d.style.opacity = 0;
  const frames = pts.map(([x, y], i) => ({ transform: `translate(${x - 13}px, ${y - 13}px)`, opacity: i === 0 || i === pts.length - 1 ? 0 : 1, offset: i / (pts.length - 1) }));
  s.loop(d, frames, { duration: (o.dur || 4000) * SK, delay: (o.at || 600) * TK, easing: 'linear' });
  return d;
}

// ---------- 표 ----------
export function sheet(s, x, y, w, cols, rows, o = {}) {
  const d = h(s.el, 'sheet', { left: px(x), top: px(y), width: px(w) });
  const widths = o.widths ? `<colgroup>${o.widths.map(v => `<col style="width:${v}">`).join('')}</colgroup>` : '';
  d.innerHTML = `<table style="${o.size ? 'font-size:' + o.size + 'px' : ''}">${widths}<tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr>${rows.map((r, i) => `<tr class="${(o.hl || []).includes(i) ? 'hl' : ''}">${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
  const at = o.at ?? 300;
  s.rise(d, at);
  d.querySelectorAll('tr').forEach((tr, i) => i && s.custom(tr, [{ opacity: 0, transform: 'translateX(-20px)' }, { opacity: 1, transform: 'none' }], at + 250 + i * (o.step || 160), 400));
  return d;
}
export function num(s, x, y, value, o = {}) {
  const n = h(s.el, 'num', { left: px(x), top: px(y), fontSize: px(o.size || 160), color: o.color || null });
  s.count(n, value, o.at ?? 300, o.dur || 1200, o.fmt, o.from || 0);
  s.fade(n, o.at ?? 300, 300);
  if (o.label) s.rise(h(s.el, 'lab', { left: px(x + 6), top: px(y + (o.size || 160) * 1.02) }, o.label), (o.at ?? 300) + 200);
  return n;
}
export function say(s, x, y, w, html, o = {}) {
  const b = h(s.el, 'say ' + (o.side || ''), { left: px(x), top: px(y), width: w ? px(w) : null, fontSize: o.size ? px(o.size) : null }, html);
  s.pop(b, o.at ?? 400, { s: .8 });
  return b;
}

// ---------- 코드 카드(C 문법 색칠) ----------
const KW = /\b(typedef|struct|unsigned|char|int|float|double|void|return|if|else|for|while|do|static|const|sizeof|break|continue|goto|NULL|enum|uint8_t|uint16_t|uint32_t|int32_t|size_t|FILE|wchar_t|pid_t)\b/g;
export function hlC(line) {
  let t = line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const keep = [];
  // 주석·문자열을 잠시 숫자 없는 글자(사용자 영역 문자)로 바꿔 두어, 뒤의 숫자 색칠이 건드리지 않게 한다
  const stash = (re, cls) => { t = t.replace(re, m => { keep.push(`<span class="${cls}">${m}</span>`); return String.fromCharCode(0xE000 + keep.length - 1); }); };
  stash(/\/\*.*?\*\/|\/\/.*$/g, 'cm');
  stash(/L?"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)'/g, 's');
  t = t.replace(KW, m => `<span class="k">${m}</span>`)
    .replace(/\b([A-Z][A-Za-z0-9_]*)\b(?![^<]*>)/g, '<span class="t">$1</span>')
    .replace(/\b([a-z_][a-z0-9_]*)(?=\()/g, '<span class="f">$1</span>')
    .replace(/\b(\d+(?:\.\d+)?f?|0x[0-9a-fA-F]+)\b(?![^<]*>)/g, '<span class="n">$1</span>');
  return t.replace(/[-]/g, c => keep[c.charCodeAt(0) - 0xE000]);
}
// lines: 코드 줄 배열, start: 첫 줄 번호, hl: 강조할 줄(0부터), file: 위 띠에 보일 파일 경로
export function code(s, x, y, w, o) {
  const c = h(s.el, 'code', { left: px(x), top: px(y), width: px(w), fontSize: o.size ? px(o.size) : null });
  h(c, 'fn', {}, `<i></i><i></i><i></i>${o.file || ''}`);
  const pre = document.createElement('pre'); c.appendChild(pre);
  const rows = o.lines.map((ln, i) => {
    const d = document.createElement('span');
    d.className = 'ln'; d.dataset.n = o.nums === false ? '' : (o.start ? o.start + i : i + 1);
    d.innerHTML = hlC(ln) || ' ';
    pre.appendChild(d); return d;
  });
  const at = o.at ?? 300;
  s.rise(c, at);
  rows.forEach((r, i) => s.custom(r, [{ opacity: 0 }, { opacity: 1 }], at + 200 + i * (o.step ?? 45), 250));
  (o.hl || []).forEach((i, k) => { const r = rows[i]; if (!r) return; s.at(at + 300 + rows.length * (o.step ?? 45) + k * 450, () => r.classList.add('hl')); s.onStill(() => r.classList.add('hl')); s.onPlay(() => r.classList.remove('hl')); });
  c._rows = rows;
  return c;
}
// 터미널: lines = [[글, 나타날 시각ms, 'ok'|'p'|'']]
export function term(s, x, y, w, hh, lines, o = {}) {
  const t = h(s.el, 'term', { left: px(x), top: px(y), width: px(w), height: hh ? px(hh) : null, fontSize: o.size ? px(o.size) : null });
  s.rise(t, o.at ?? 200);
  lines.forEach(([txt, at, cls]) => { const d = h(t, cls || '', { display: 'block' }, txt); s.custom(d, [{ opacity: 0 }, { opacity: 1 }], at, 120, 'linear'); });
  return t;
}

// ---------- 3D(실제 GLB) ----------
// 장이 켜질 때 그리고, 떠날 때 지운다(WebGL 창 수 제한 때문)
export function fox3d(s, url, x, y, w, hh, o = {}) {
  const box = h(s.el, 'v3d', { left: px(x), top: px(y), width: px(w), height: px(hh) });
  if (o.label) h(box, 'v3d-label', {}, o.label);
  s.fade(box, o.at ?? 200, 600);
  let v = null;
  const mount = async animate => { const { viewer } = await import('./fox3d.js'); if (!v) v = viewer(box, url, o); v.mount(animate); };
  s.onPlay(() => mount(true)); s.onStill(() => mount(false)); s.onLeave(() => v?.unmount());
  box.setModel = u => { url = u; v?.set(u); };
  box.viewer = () => v;
  return box;
}

// ---------- 장 구분 ----------
export function divider(s, no, name, sub, o = {}) {
  sub = CUR?.lead ?? sub;
  s.rise(h(s.el, 'divno', { left: '140px', top: '210px' }, no), 0);
  s.rise(h(s.el, 'title', { left: '140px', top: '560px', fontSize: '130px' }, name), 150);
  if (sub) s.rise(h(s.el, 'sub', { left: '146px', top: '730px', fontSize: '38px', color: 'var(--ink)', fontWeight: '700' }, sub), 300);
  under(s, 140, 800, 380, 700);
}

// ---------- 아이콘 타일(gpt-image 아이콘 묶음에서 잘라 낸 그림 + 짧은 이름) ----------
export const ICON = (sheet, n) => `media/icons/${sheet}-${n}.webp`;
export function icon(s, src, x, y, w, label, o = {}) {
  const d = h(s.el, 'icon ' + (o.cls || ''), { left: px(x), top: px(y), width: px(w) });
  img(d, src);
  if (o.no) h(d, 'icon-no', {}, o.no);
  if (label) h(d, 'icon-lab', { fontSize: o.size ? px(o.size) : null }, label);
  if (o.sub) h(d, 'icon-sub', {}, o.sub);
  s.pop(d, o.at ?? 300, { s: .7 });
  return d;
}
// 큰 장면 그림(가장자리 녹임 없이 종이 위에 곱하기)
export function pic(s, name, x, y, w, o = {}) {
  const a = img(s.el, `media/art/${name}.webp`, 'pic', { left: px(x), top: px(y), width: px(w) });
  s.rise(a, o.at ?? 200, { dy: 40, s: .97, dur: 800 });
  return a;
}
