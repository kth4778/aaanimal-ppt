// AAAnimal Studio 웹 발표 엔진: 1920×1080 무대에 장을 겹쳐 놓고 한 장씩 보여 준다.
// 주소 옵션
//   (없음)          혼자 넘겨 보기. 아래 조작 띠 + 대본 패널
//   ?aud            발표자 창이 연 청중 창. 발표자 창을 따라간다
//   ?preview&live   발표자 창의 「지금 화면」. 따라가며 연출도 재생
//   ?preview&i=N    발표자 창의 「다음 장」. 움직임 없이 끝 상태만
// 창끼리는 BroadcastChannel('aaanimal-deck')로 {type:'go', i} · {type:'black', on}을 주고받는다.
import { SCENES } from './slides.js';
import { h, setCur, zoomNode } from './kit.js';
import { notesOf, saveNote } from './notes.js';

const q = new URLSearchParams(location.search);
const AUD = q.has('aud') || /^#aud\b/.test(location.hash), PREVIEW = q.has('preview'), LIVE = q.has('live');
const SOLO = !AUD && !PREVIEW;
const ROLE = AUD ? 'aud' : PREVIEW ? 'preview' : 'solo';
const stage = document.getElementById('stage'), blackout = document.getElementById('blackout');
if (AUD) document.body.classList.add('aud');
if (PREVIEW) document.body.classList.add('preview');

function fit() {
  const vp = document.getElementById('viewport');
  const s = Math.min(vp.clientWidth / 1920, vp.clientHeight / 1080);
  stage.style.transform = `translate(-50%, -50%) scale(${s})`;
}
addEventListener('resize', fit); fit();

const DECK = await fetch('data/deck.json', { cache: 'no-store' }).then(r => r.json());
const N = DECK.length;
const SL = DECK.map(it => ({ it, built: null }));
let cur = -1;

function build(i) {
  const it = DECK[i];
  const d = h(stage, 'slide');
  const fn = SCENES[it.id];
  setCur(it);
  const s = fn ? fn(d, it) : (() => { const m = { el: h(d, 'mg'), play() {}, still() {}, leave() {} }; h(m.el, 'title', { left: '140px', top: '140px', fontSize: '64px' }, `(장면 없음) ${it.id}`); return m; })();
  setCur(null);
  if (i > 0 && !it.nopg) h(s.el, 'pgno', {}, `${String(i + 1).padStart(2, '0')} / ${N}`);
  return { el: d, s };
}
const get = i => SL[i].built || (SL[i].built = build(i));

// 그림 · 코드 카드를 누르면 크게(누르거나 Esc · 장 이동이면 닫힘)
const ZSEL = '.print, .tthumb, .win, .code, .term, .fth, .mth, .brow > img, .bfox, .zoom, .xb, .spair figure, .sbars, .schain, .rv, .abox img, .argv, .pipeview, .gc, img.art, img.pic, canvas, .vi-pane, .vf-mem, .vg-shelf, .q9-app, .q9-zoom';
let zoomClose = null;
const unzoom = now => { if (zoomClose) { zoomClose(now); zoomClose = null; return true; } return false; };
function tryZoom(e) {
  if (unzoom()) return true;
  const t = e.target.closest(ZSEL);
  if (!t || !t.closest('.slide.on') || t.closest('.v3d') || t.closest('.spot-clone')) return false;
  if (t.classList.contains('print') && !t.querySelector('img, canvas, video')) return false;   // 3D 액자(빈 틀)는 제외
  zoomClose = zoomNode(t.closest('.mg'), t, { box: [140, 80, 1640, 900], max: 5, cls: 'lightbox' });
  return true;
}

// end: 앞 장으로 돌아갈 때처럼 그 장을 마지막 단계(끝 상태)로 연다
function show(i, animate = true, end = false) {
  i = Math.max(0, Math.min(N - 1, i));
  if (i === cur) return;
  unzoom(true);
  if (cur >= 0) { const p = get(cur); p.el.classList.remove('on'); p.s.leave(); }
  cur = i;
  const c = get(i);
  c.el.classList.add('on');
  if (end) { c.s.still(); c.s.steps?.end(); } else animate ? c.s.play() : c.s.still();
  if (!PREVIEW || LIVE) setTimeout(() => { if (i + 1 < N) get(i + 1); }, 400);
  if (!PREVIEW) history.replaceState(null, '', location.pathname + location.search + '#/' + (i + 1));
  updateBar(); report();
  dispatchEvent(new CustomEvent('deck:slide', { detail: { i } }));
}
const chan = PREVIEW && !LIVE ? null : new BroadcastChannel('aaanimal-deck');
function go(i, from = 'me', end = false) {
  i = Math.max(0, Math.min(N - 1, i));
  if (chan && from === 'me' && ROLE !== 'preview') chan.postMessage({ type: 'go', i, end, role: ROLE });
  show(i, true, end);
}
// 장 안의 단계(움직임): 다음 = 다음 단계, 다 보면 다음 장 / 이전 = 한 단계 뒤로, 처음이면 앞 장의 마지막 단계
const steps = () => (cur >= 0 ? get(cur).s.steps : null);
function stepTo(k, from = 'me') {
  const st = steps(); if (!st) return;
  unzoom(true); st.set(k);
  if (chan && from === 'me' && ROLE !== 'preview') chan.postMessage({ type: 'step', i: cur, k: st.i, role: ROLE });
  updateBar(); report();
}
function next() { const st = steps(); if (st && st.i < st.n - 1) stepTo(st.i + 1); else if (cur < N - 1) go(cur + 1); }
function prev() { const st = steps(); if (st && st.i > -1) stepTo(st.i - 1); else if (cur > 0) go(cur - 1, 'me', true); }
// 발표자 창이 「지금 몇 단계인지」 알 수 있게 알린다(청중 창 · 발표자 창 안의 실시간 화면)
function report() { if (chan && (LIVE || AUD)) { const st = steps(); chan.postMessage({ type: 'state', i: cur, k: st ? st.i : -1, n: st ? st.n : 0, role: LIVE ? 'live' : 'aud-state' }); } }
function setBlack(on) { blackout.classList.toggle('on', on); if (chan) chan.postMessage({ type: 'black', on, role: ROLE }); }
if (chan) chan.onmessage = ({ data }) => {
  if (!data || (data.role !== 'presenter' && data.role !== 'aud')) return;   // 혼자 보기 창끼리는 서로 따라가지 않는다
  if (data.type === 'go') show(data.i, true, !!data.end);
  if (data.type === 'step') { if (data.i !== cur) show(data.i, false); stepTo(data.k, 'remote'); }
  if (data.type === 'black') blackout.classList.toggle('on', data.on);
};

if (!PREVIEW) {
  addEventListener('keydown', e => {
    if (e.target.closest?.('textarea, input, [contenteditable]')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === 'Escape') { unzoom(); return; }
    if (['ArrowRight', 'PageDown', ' ', 'Enter', 'ArrowDown'].includes(k)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp', 'ArrowUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0);
    else if (k === 'End') go(N - 1);
    else if (k === 'b' || k === 'B' || k === '.') setBlack(!blackout.classList.contains('on'));
    else if (k === 'f' || k === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
  });
  stage.addEventListener('click', e => { if (tryZoom(e)) return; if (!e.target.closest('.v3d, button')) next(); });
}
if (AUD) {
  const hint = document.getElementById('hint');
  hint.textContent = '클릭하면 전체 화면 · 발표자 창에서 넘기세요'; hint.style.display = 'block';
  addEventListener('click', () => { document.documentElement.requestFullscreen().catch(() => {}); hint.style.display = 'none'; }, { once: true });
}

// 혼자 보기 조작 띠 + 대본 패널
let bar = null, hideT = null, panel = null;
function updateBar() {
  if (!bar) return;
  bar.querySelector('.num').textContent = `${cur + 1} / ${N}`;
  const st = steps(), dots = bar.querySelector('.steps');
  dots.innerHTML = st ? Array.from({ length: st.n }, (_, k) => `<i class="${k <= st.i ? 'on' : ''}"></i>`).join('') : '';
  bar.querySelector('.prog i').style.width = ((cur + 1) / N * 100) + '%';
  if (panel) { panel.querySelector('b').textContent = `${cur + 1}. ${DECK[cur].title}`; panel.querySelector('textarea').value = notesOf(DECK, cur); }
}
if (SOLO) {
  bar = document.getElementById('bar'); bar.hidden = false;
  bar.innerHTML = '<button data-a="prev">◀</button><span class="num"></span><span class="steps" title="이 장의 단계"></span><button data-a="next">▶</button><div class="prog"><i></i></div><button data-a="notes">대본</button><button data-a="pres">발표자 창</button><button data-a="full">⤢</button>';
  panel = h(document.body, '', {}, '<b></b><small>초안 — 고치면 이 브라우저에 저장돼요</small><textarea spellcheck="false"></textarea>');
  panel.id = 'notesPanel';
  panel.querySelector('textarea').addEventListener('input', e => saveNote(DECK, cur, e.target.value));
  bar.addEventListener('click', e => {
    e.stopPropagation();
    const a = e.target.closest('button')?.dataset.a;
    if (a === 'prev') prev();
    if (a === 'next') next();
    if (a === 'full') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
    if (a === 'pres') window.open('presenter.html#/' + (cur + 1), 'aaanimal-presenter');
    if (a === 'notes') { document.body.classList.toggle('notes-open'); fit(); }
    const pr = e.target.closest('.prog'); if (pr) { const r = pr.getBoundingClientRect(); go(Math.floor((e.clientX - r.left) / r.width * N)); }
  });
  const wake = () => { bar.classList.remove('hide'); clearTimeout(hideT); hideT = setTimeout(() => bar.classList.add('hide'), 2600); };
  addEventListener('mousemove', wake); wake();
}

window.DECK = { count: N, go: i => go(i), show: (i, a) => show(i, a), next, prev, get cur() { return cur; }, get step() { const st = steps(); return st ? [st.i, st.n] : null; }, ids: DECK.map(d => d.id) };
const startAt = q.has('i') ? +q.get('i') : (+(location.hash.match(/#\/?(\d+)/) || [])[1] || 1) - 1;
show(startAt, !(PREVIEW && !LIVE));
if (chan && (AUD || LIVE)) chan.postMessage({ type: 'hello', role: ROLE });
