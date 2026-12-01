// 발표자 화면: 지금 청중 화면(실시간) · 다음 장 · 대본 · 타이머. 키보드·리모컨으로 넘기면 청중 창이 따라온다.
import { notesOf, saveNote, exportDeck, NOTES_KEY } from './notes.js';
const chan = new BroadcastChannel('aaanimal-deck');
const DECK = await fetch('data/deck.json').then(r => r.json());
const N = DECK.length;
const $ = id => document.getElementById(id);
let cur = Math.max(0, (+(location.hash.match(/#\/(\d+)/) || [])[1] || 1) - 1), black = false;
// 장 안의 단계: k = 지금 단계(-1 = 처음), n = 단계 수. 실시간 화면(또는 청중 창)이 state로 알려 준다
let k = -1, n = 0;
$('live').src = `index.html?preview&live#/${cur + 1}`;

// 대본 보기: ▶ 클릭마다 문단을 나누고, 지금 단계 문단을 주황으로 · 지난 문단은 흐리게 · 지금 문단이 보이게 스크롤
function script() {
  const parts = notesOf(DECK, cur).split('▶ 클릭').map(t => t.trim());
  const at = k + 1;
  $('script').innerHTML = parts.map((t, j) => `<p class="${j < at ? 'past' : j === at ? 'now' : ''}">${j ? `<span class="ck">▶ 클릭 ${j}</span>` : ''}${t.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`).join('') || '<p class="now">(대본 없음)</p>';
  $('script').querySelector('.now')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
function render() {
  script();
  $('num').textContent = `${cur + 1} / ${N}` + (n ? ` · 단계 ${k + 1}/${n}` : '');
  $('title').textContent = '— ' + DECK[cur].title;
  if (document.activeElement !== $('notes')) $('notes').value = notesOf(DECK, cur);
  $('saved').textContent = notesOf(DECK, cur) === (DECK[cur].notes ?? '') ? '원래 대본(초안)' : '고친 대본 · 이 브라우저에 저장됨';
  $('nextF').src = cur + 1 < N ? `index.html?preview&i=${cur + 1}` : 'about:blank';
  history.replaceState(null, '', '#/' + (cur + 1));
}
function go(i, send = true, end = false) {
  cur = Math.max(0, Math.min(N - 1, i)); k = -1; n = 0;
  if (send) chan.postMessage({ type: 'go', i: cur, end, role: 'presenter' });
  render();
}
// 다음 = 다음 단계(다 보면 다음 장) · 이전 = 한 단계 뒤로(처음이면 앞 장의 마지막 단계)
function step(j) { k = j; chan.postMessage({ type: 'step', i: cur, k, role: 'presenter' }); render(); }
function next() { if (k < n - 1) step(k + 1); else if (cur < N - 1) go(cur + 1); }
function prev() { if (k > -1) step(k - 1); else if (cur > 0) go(cur - 1, true, true); }
chan.onmessage = ({ data }) => {
  if (!data) return;
  if (data.type === 'hello') { chan.postMessage({ type: 'go', i: cur, role: 'presenter' }); if (k > -1) chan.postMessage({ type: 'step', i: cur, k, role: 'presenter' }); }
  if (data.type === 'state' && (data.role === 'live' || data.role === 'aud-state')) { if (data.i === cur) { k = data.k; n = data.n; render(); } return; }
  if (data.role !== 'aud') return;
  if (data.type === 'go' && data.i !== cur) go(data.i, false);
  if (data.type === 'step') { if (data.i !== cur) go(data.i, false); k = data.k; render(); }
  if (data.type === 'black') { black = data.on; $('black').classList.toggle('on', black); }
};
function setBlack(on) { black = on; $('black').classList.toggle('on', on); chan.postMessage({ type: 'black', on, role: 'presenter' }); }
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.tagName === 'TEXTAREA') { if (e.key === 'Escape') e.target.blur(); return; }
  const key = e.key;
  if (['ArrowRight', 'PageDown', ' ', 'Enter', 'ArrowDown'].includes(key)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'PageUp', 'ArrowUp', 'Backspace'].includes(key)) { e.preventDefault(); prev(); }
  else if (key === 'Home') go(0);
  else if (key === 'End') go(N - 1);
  else if (key === 'b' || key === 'B' || key === '.') setBlack(!black);
});
$('prev').onclick = () => prev();
$('next').onclick = () => next();
$('black').onclick = () => setBlack(!black);
$('openAud').onclick = async () => {
  let feat = 'popup,width=1280,height=720';
  try {
    if ('getScreenDetails' in window) {
      const sd = await window.getScreenDetails();
      const other = sd.screens.find(s => s !== sd.currentScreen);
      if (other) feat = `popup,left=${other.availLeft},top=${other.availTop},width=${other.availWidth},height=${other.availHeight}`;
    }
  } catch {}
  window.open(`index.html?aud#/${cur + 1}`, 'aaanimal-aud', feat);
};
// 고치기: 대본 보기 ↔ 글 상자
$('editNote').onclick = () => {
  const ed = $('notes').hidden;
  $('notes').hidden = !ed; $('script').hidden = ed; $('editNote').textContent = ed ? '다 고침' : '고치기';
  if (ed) { $('notes').value = notesOf(DECK, cur); $('notes').focus(); } else render();
};
$('notes').addEventListener('input', e => { saveNote(DECK, cur, e.target.value); $('saved').textContent = '고친 대본 · 이 브라우저에 저장됨'; });
$('resetNote').onclick = () => { saveNote(DECK, cur, DECK[cur].notes ?? ''); $('notes').value = DECK[cur].notes ?? ''; render(); };
$('saveFile').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(exportDeck(DECK), null, 1)], { type: 'application/json' }));
  a.download = 'deck.json'; a.click();
};
addEventListener('storage', e => { if (e.key === NOTES_KEY) render(); });
// 타이머: 처음 넘길 때 시작, 누르면 0으로
let t0 = null;
const startTimer = () => { if (!t0) t0 = Date.now(); };
chan.addEventListener('message', startTimer); addEventListener('keydown', startTimer);
setInterval(() => { const s = t0 ? Math.floor((Date.now() - t0) / 1000) : 0; $('timer').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }, 500);
$('timer').onclick = () => { t0 = null; };
render();
chan.postMessage({ type: 'go', i: cur, role: 'presenter' });
