// 장면 모음(표지 ~ 04 결과). 05 코드 쉽게 보기는 code.js.
// 원칙: 한 장 = 큰 그림 하나 + 짧은 제목 + 짧은 이름표 몇 개. 긴 설명은 대본(data/deck.json)으로.
// 그림: 실제 앱 캡처 · 실제 C 실행 결과 · 기획서 PDF의 실제 렌더 · gpt-image 종이접기 그림(설명용)
import { h, img, px, scene, title, print, note, arrow, art, win, box, tag, wire, runner, num, say, fox3d, divider, icon, pic, ICON, APP, ART } from './kit.js';
import { CODE_SCENES } from './code.js';
import { REAL_SCENES } from './real.js';
import { PROCESS_SCENES, stepper } from './process.js';
import { DESIGN_SCENES } from './design.js';

const RUN = await fetch('data/run.json').then(r => (r.ok ? r.json() : null)).catch(() => null);
const PDF = n => `media/pdf/${n}.jpg`;
const MODEL = n => `media/models/${n}.glb`;
const fmt = v => Math.round(v).toLocaleString('ko-KR');
const chip = (s, html, cls, x, y, at) => s.pop(h(s.el, 'chip ' + (cls || ''), { left: px(x), top: px(y) }, html), at, { s: .8 });
const big = (s, html, x, y, size, at, o = {}) => s.rise(h(s.el, 'big', { left: px(x), top: px(y), fontSize: px(size), color: o.color || null, textAlign: o.align || null, width: o.w ? px(o.w) : null }, html), at);

function div(no, name, sub, artName, w = 760, y = 180) {
  return root => { const s = scene(root); divider(s, no, name, sub); art(s, artName, 1060, y, w, { at: 300, float: true }); return s; };
}

export const SCENES = {
  cover(root) {
    const s = scene(root), el = s.el;
    s.rise(h(el, 'kicker', { left: '140px', top: '190px' }, 'C언어 팀 프로젝트 · AAAnimal Studio'), 0);
    s.rise(h(el, 'title', { left: '140px', top: '250px', fontSize: '118px', lineHeight: '1.1' }, '사진 한 장을<br><em>3D 동물</em>로'), 120);
    s.rise(h(el, 'sub', { left: '146px', top: '540px', fontSize: '36px', color: '#16201D', fontWeight: '700' }, 'C와 오픈소스로 만든 동물 3D 모델링 프로그램'), 320);
    s.rise(h(el, 'sub', { left: '146px', top: '930px', fontSize: '26px' }, '발표 · 팀원 이름 TBD'), 900);
    art(s, 'hero-photo-to-3d', 880, 230, 1000, { at: 250, float: true });
    return s;
  },
  oneline(root) {
    const s = scene(root), el = s.el;
    title(s, '한 줄 요약', '사진을 넣으면 <em>3D 모델</em>이 나온다', null, { size: 76 });
    print(s, 'media/real/red-fox.jpg', 140, 290, 720, 480, { rot: -2, cap: '넣는 것 · 여우 사진 한 장', at: 300 });
    arrow(s, 900, 500, 150, 900);
    const fr = h(el, 'print', { left: '1090px', top: '280px', width: '690px', height: '570px', rotate: '1.5deg' }); s.rise(fr, 500);
    h(fr, 'cap', { position: 'absolute', left: '18px', bottom: '14px' }, '나오는 것 · 돌려 볼 수 있는 3D 모델');
    fox3d(s, MODEL('fox-3000'), 1104, 295, 662, 480, { at: 700, yaw: -0.6, spin: 0.45, camY: 0.35 });
    chip(s, '<span>C</span> 처리 · 저장', 'c', 140, 920, 1300);
    chip(s, '<span>AI</span> 3D 모양 추측', 'ai', 470, 920, 1450);
    return s;
  },
  // ---------- 결론부터: 세 줄 요약(카드가 하나씩 앞으로 나온다) ----------
  summary(root) {
    const s = scene(root), el = s.el;
    title(s, '결론부터', '이 프로젝트를 <em>세 줄</em>로', null, { size: 76 });
    const C = [
      ['무엇을', 'hero-photo-to-3d', '사진 1장 → <em>3D 동물</em>', '돌려 보고 GLB · STL · STEP · 3MF<br>4가지 파일로 저장하는 맥 앱'],
      ['누가', 'v4-arch', 'C가 <em>지휘</em>, AI는 계산만', 'C: 순서 · 사진 정리 · 모양 다듬기 · 저장<br>AI(Python): 3D 모양 추측'],
      ['어떻게', 'v6-rule-split', 'C 파일 20개가 <em>한 가지씩</em>', '함수 하나(fs_generate)가 차례로 부른다<br>C가 전체 코드의 83% (3,671줄)'],
    ];
    const cards = C.map(([k, a, b, d], i) => {
      const w = h(el, '', { position: 'absolute', left: px(140 + i * 560), top: '300px', width: '520px' });
      s.rise(w, 250 + i * 160, { dy: 50 });
      return h(w, 'scard', {}, `<img src="${ART(a)}" alt=""><div><span class="no">${i + 1}</span><span class="k">${k}</span></div><div class="b">${b}</div><div class="d">${d}</div>`);
    });
    stepper(s, i => cards.forEach((c, k) => c.classList.toggle('on', k === i)), [3200, 3200, 3600], { start: 1600, still: -1 });
    return s;
  },
  toc(root) {
    const s = scene(root), el = s.el;
    title(s, null, '목차', null, { size: 96, y: 100 });
    // 장마다 결론 한 줄(두괄식 목차)
    const L = [['01', '기획', '사진 1장 → 3D 동물 맥 앱 · 만들기 전에 6가지를 정했다'], ['02', '구조', 'C가 순서를 지휘하고, AI는 계산만 한다'], ['03', 'C 핵심', '사진 정리 · 모양 다듬기 · 면 줄이기 · 저장은 C가 한다'], ['04', '결과', 'AI 원본 삼각형 68,844개 → C가 900개로 정리한 3D 여우'], ['05', '코드 쉽게 보기', '파일 20개가 한 가지씩, 함수 하나가 지휘한다'], ['06', '마무리', '가려진 곳은 추측 — 한계와 다음 단계']];
    L.forEach(([n, t, c], i) => {
      const y = 245 + i * 124;
      const r = h(el, '', { position: 'absolute', left: '140px', top: px(y), whiteSpace: 'nowrap' }, `<div style="display:flex;align-items:baseline;gap:34px"><b style="font-size:54px;font-weight:900;letter-spacing:-.04em;width:96px;color:var(--c)">${n}</b><span style="font-size:52px;font-weight:800;letter-spacing:-.04em">${t}</span></div><div style="margin:2px 0 0 130px;font-size:26px;font-weight:700;color:#4A5550">${c}</div>`);
      s.custom(r, [{ opacity: 0, transform: 'translateX(-30px)' }, { opacity: 1, transform: 'none' }], 250 + i * 130, 550);
      h(el, '', { position: 'absolute', left: '140px', top: px(y + 112), width: '960px', borderTop: '1px dashed #C9C2B2' });
    });
    art(s, 'v4-fox-look', 1180, 190, 640, { at: 400, float: true });
    return s;
  },
  div1: div('01', '기획', '만들기 전에 정한 것들', 'struct-form', 700, 200),

  // ---------- 기획: 6가지 아이콘 길 ----------
  plan(root) {
    const s = scene(root);
    title(s, '01 · 기획', '만들기 전에 정한 <em>6가지</em>', null, { size: 76 });
    const L = [['입력 · 출력', '사진 → 3D'], ['역할 나누기', 'C | AI'], ['주고받을 약속', '정해진 파일'], ['처리 순서', '9단계'], ['품질 검사', '6방향 비교'], ['보여 주고 저장', '4가지 파일']];
    L.forEach(([a, b], i) => {
      const x = 120 + i * 285, y = 360 + (i % 2) * 120;
      icon(s, ICON('plan', i + 1), x, y, 260, a, { no: i + 1, sub: b, at: 300 + i * 260, cls: i === 1 || i === 3 ? 'fox' : 'c' });
      if (i < 5) wire(s, [[x + 250, y + 130], [x + 300, y + 130 + (i % 2 ? -120 : 120)]], { at: 450 + i * 260, dash: '6 10', width: 4, color: '#B8B0A0' });
    });
    return s;
  },
  // ---------- 실제 앱 화면 ----------
  apptour(root) {
    const s = scene(root), el = s.el;
    title(s, '01 · 실제 앱', '버튼 몇 번이면 <em>끝</em>', null, { size: 76 });
    const X = 120, Y = 270, WW = 1140, K = WW / 2360;
    win(s, APP('app_loaded'), X, Y, WW, { at: 200 });
    const P = [[60, 180, 520, 380, '사진 넣기'], [40, 640, 580, 330, '파일 형식 고르기'], [40, 1010, 580, 110, '3D 생성하기'], [650, 190, 1640, 1350, '돌려 보기']];
    P.forEach(([x, y, w, hh, t], i) => {
      const at = 800 + i * 600;
      const r = h(el, '', { position: 'absolute', left: px(X + x * K), top: px(Y + y * K), width: px(w * K), height: px(hh * K), border: '6px solid var(--fox)', borderRadius: '14px' });
      s.custom(r, [{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'none' }], at, 450);
      const b = h(el, '', { position: 'absolute', left: px(X + x * K + 10), top: px(Y + y * K + 10), width: '54px', height: '54px', borderRadius: '50%', background: 'var(--fox)', color: '#fff', display: 'grid', placeItems: 'center', font: '900 28px var(--font)', zIndex: 3 }, String(i + 1));
      s.pop(b, at + 100);
      big(s, `<span class="tf">${i + 1}</span>  ${t}`, 1340, 330 + i * 150, 46, at + 150);
    });
    return s;
  },
  div2: div('02', '구조', 'C가 지휘하고, AI는 일만 한다', 'expert-robot', 640, 170),

  // ---------- 구조: 지휘자 여우와 AI 로봇 ----------
  arch(root) {
    const s = scene(root);
    title(s, '02 · 구조', 'C가 <em>지휘</em>하고, AI는 <em>계산만</em> 한다', null, { size: 76 });
    pic(s, 'v4-arch', 180, 250, 1560, { at: 200 });
    chip(s, '<span>C 프로그램</span> · 순서 · 처리 · 저장', 'c', 330, 470, 1000);
    chip(s, '<span>AI (Python)</span> · 3D 모양 추측', 'ai', 1200, 470, 1200);
    say(s, 720, 270, 480, '주고받는 건 <b>정해진 모양의 파일</b>', { at: 1600, size: 28 });
    return s;
  },
  // ---------- 9단계: 아이콘 지그재그 ----------
  flow(root) {
    const s = scene(root);
    title(s, '02 · 처리 순서', '사진이 3D가 되는 <em>9단계</em>', null, { size: 72 });
    chip(s, 'C', 'c', 1500, 120, 200); chip(s, 'AI + C', 'ai', 1610, 120, 300);
    const L = [['사진 읽기', 'c'], ['배경 지우기', 'ai'], ['어떤 동물?', 'ai'], ['3D 만들기', 'ai'], ['색 맞추기', 'c'], ['깊이 보정', 'ai'], ['머리 · 다리', 'ai'], ['면 줄이기', 'c'], ['저장', 'c']];
    const X = [380, 860, 1340], Y = [240, 500, 760], W = 190;
    const pos = [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [0, 1], [0, 2], [1, 2], [2, 2]];
    const centers = pos.map(([c, r]) => [X[c] + W / 2, Y[r] + W / 2]);
    pos.forEach(([c, r], i) => icon(s, ICON('flow', i + 1), X[c], Y[r], W, L[i][0], { no: i + 1, at: 300 + i * 200, cls: L[i][1], size: 30 }));
    // 화살표: 같은 줄은 그림 사이, 줄이 바뀌면 이름표 아래에서 다음 그림 위로
    for (let i = 0; i < 8; i++) { const [a, b] = [centers[i], centers[i + 1]]; const same = a[1] === b[1], dir = b[0] > a[0] ? 1 : -1; wire(s, same ? [[a[0] + dir * 130, a[1]], [b[0] - dir * 130, b[1]]] : [[a[0] + 120, a[1] + 40], [b[0] + 120, b[1] - 40]], { at: 500 + i * 200, width: 4, color: '#9C9483' }); }
    runner(s, centers, { at: 2400, dur: 9000 });
    return s;
  },
  // ---------- 실제 생성 ----------
  demo(root) {
    const s = scene(root);
    title(s, '02 · 실제로 돌려 보기', '이 Mac에서 <em>직접 만든</em> 과정', null, { size: 72 });
    const w = win(s, APP('app_loaded'), 120, 270, 1100, { at: 200 });
    if (RUN?.video) {
      const v = document.createElement('video');
      Object.assign(v, { src: RUN.video, muted: true, loop: true, playsInline: true, preload: 'auto' });
      w.innerHTML = ''; w.appendChild(v);
      s.onPlay(() => { v.currentTime = 0; v.play().catch(() => {}); }); s.onLeave(() => v.pause());
    }
    const steps = [[1, '사진 정리'], [3, '어떤 동물인지'], [4, '3D 만들기'], [7, '모양 보완'], [9, '저장 완료']];
    steps.forEach(([n, t], i) => icon(s, ICON('flow', n), 1300, 270 + i * 150, 130, null, { at: 600 + i * 800 }).insertAdjacentHTML('beforeend', `<div class="icon-lab" style="position:absolute;left:150px;top:44px;font-size:32px">${t}</div>`));
    if (RUN) big(s, `약 ${RUN.minutes}분 → <span class="tf">23초</span>`, 1300, 150, 40, 400);
    return s;
  },
  div3: div('03', 'C 핵심', '구조체 · 픽셀 · 파일 · 네트워크 · 면 줄이기', 'pixel-magnifier', 760, 230),

  // ---------- 점과 삼각형 ----------
  struct(root) {
    const s = scene(root), el = s.el;
    title(s, '03 · 3D 데이터', '3D 모델은 <em>점</em>과 <em>삼각형</em>', null, { size: 76 });
    const P = [[260, 420], [600, 360], [470, 640], [820, 600], [240, 760]], T = [[0, 1, 2], [1, 3, 2], [0, 2, 4]], C3 = ['#E0742C', '#13695A', '#3563C9'];
    T.forEach((t, i) => wire(s, [...t.map(k => P[k]), P[t[0]]], { at: 800 + i * 300, arrow: false, color: C3[i], width: 6 }));
    P.forEach(([x, y], i) => s.pop(h(el, '', { position: 'absolute', left: px(x - 26), top: px(y - 26), width: '52px', height: '52px', borderRadius: '50%', background: '#16201D', color: '#fff', display: 'grid', placeItems: 'center', font: '800 24px var(--mono)', zIndex: 3 }, String(i)), 400 + i * 90));
    const tri = h(el, '', { position: 'absolute', left: '160px', top: '860px', display: 'flex', gap: '16px' });
    T.forEach((t, i) => s.pop(h(tri, '', { padding: '10px 20px', borderRadius: '12px', font: '800 30px var(--mono)', background: '#fff', border: `4px solid ${C3[i]}` }, `{${t.join(',')}}`), 1600 + i * 250));
    big(s, '삼각형 = 점 <span class="tf">번호 3개</span>', 160, 950, 34, 2300);
    const fr = h(el, 'print', { left: '1000px', top: '270px', width: '780px', height: '640px', rotate: '1deg' }); s.rise(fr, 300);
    fox3d(s, MODEL('fox-3000'), 1014, 284, 752, 560, { at: 400, yaw: -0.7, spin: 0.25, flat: true, wire: .35, camY: .3 });
    h(fr, 'cap', { position: 'absolute', left: '18px', bottom: '12px' }, '예제 여우 · 점 1,500개 · 삼각형 3,000개');
    return s;
  },
  // ---------- 픽셀 훑기 ----------
  pixel(root) {
    const s = scene(root), el = s.el;
    title(s, '03 · 사진 정리', '칸을 하나씩 훑어 <em>동물만</em> 남긴다', null, { size: 72 });
    print(s, 'media/real/red-fox.jpg', 140, 290, 360, 240, { rot: -3, cap: '원본', at: 200 });
    print(s, 'media/pdf/cutout.png', 560, 300, 360, 268, { rot: 2, cap: '배경 지운 뒤', at: 350, fit: 'contain', bg: '#EEE9DE' });
    [['동물 칸 찾기', 500], ['상자 그리기', 3600], ['여백 두기', 4600], ['회색 배경', 5400]].forEach(([t, at], i) => chip(s, `<b>${i + 1}</b> ${t}`, '', 150 + (i % 2) * 400, 700 + Math.floor(i / 2) * 110, at));
    const GW = 40, GH = 40, OX = 4, OY = 8, CS = 15, gap = 2, G0x = 1060, G0y = 270;
    const grid = h(el, '', { position: 'absolute', left: px(G0x), top: px(G0y), width: px(GW * (CS + gap)), height: px(GH * (CS + gap)) });
    s.fade(grid, 300);
    const cells = [];
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) cells.push(h(grid, '', { position: 'absolute', left: px(x * (CS + gap)), top: px(y * (CS + gap)), width: px(CS), height: px(CS), borderRadius: '3px', background: '#E6E1D5' }));
    const scan = h(el, '', { position: 'absolute', left: px(G0x - 8), width: px(GW * (CS + gap) + 16), height: px(CS + 6), border: '3px solid #16201D', borderRadius: '6px', top: px(G0y - 3), opacity: 0, zIndex: 3 });
    const bb = h(el, '', { position: 'absolute', border: '5px solid var(--fox)', borderRadius: '6px', opacity: 0, zIndex: 3 });
    const sq = h(el, '', { position: 'absolute', border: '4px dashed #13695A', borderRadius: '6px', opacity: 0, zIndex: 3 });
    let data = null;
    const ready = fetch('data/cutgrid.json').then(r => r.json()).then(d => { data = d; });
    const cellOf = (x, y) => { const gx = x - OX, gy = y - OY; if (gx < 0 || gy < 0 || gx >= data.w || gy >= data.h) return null; return data.cells[gy * data.w + gx]; };
    const setBox = (node, x0, y0, x1, y1) => Object.assign(node.style, { left: px(G0x + x0 * (CS + gap) - 6), top: px(G0y + y0 * (CS + gap) - 6), width: px((x1 - x0 + 1) * (CS + gap) + 8), height: px((y1 - y0 + 1) * (CS + gap) + 8), opacity: 1 });
    const paintRow = (y, final) => { for (let x = 0; x < GW; x++) { const c = cellOf(x, y), e = cells[y * GW + x]; e.style.background = c && c[3] > 32 ? `rgb(${c[0]},${c[1]},${c[2]})` : (final ? 'rgb(128,128,128)' : '#E6E1D5'); } };
    const reset = () => { cells.forEach(c => (c.style.background = '#E6E1D5')); [scan, bb, sq].forEach(n => (n.style.opacity = 0)); };
    const x0 = OX, x1 = OX + 31, y0 = OY, y1 = OY + 23;
    const squareBox = () => { const side = Math.ceil(Math.max(x1 - x0 + 1, y1 - y0 + 1) / 0.85), a = Math.round((x0 + x1) / 2 - side / 2 + .5), b = Math.round((y0 + y1) / 2 - side / 2 + .5); setBox(sq, a, b, a + side - 1, b + side - 1); };
    s.onPlay(async () => {
      await ready; reset();
      for (let y = 0; y < GH; y++) s.after(700 + y * 70, () => { scan.style.opacity = 1; scan.style.top = px(G0y + y * (CS + gap) - 3); paintRow(y, false); if (y >= y0) setBox(bb, x0, y0, x1, Math.min(y, y1)); });
      s.after(700 + GH * 70 + 200, () => { scan.style.opacity = 0; });
      s.after(4600, squareBox);
      s.after(5400, () => { for (let y = 0; y < GH; y++) paintRow(y, true); });
    });
    s.onStill(async () => { await ready; for (let y = 0; y < GH; y++) paintRow(y, true); setBox(bb, x0, y0, x1, y1); squareBox(); });
    return s;
  },
  // ---------- 약속된 상자 ----------
  binary(root) {
    const s = scene(root), el = s.el;
    title(s, '03 · C ↔ Python', '<em>약속된 상자</em>에 담아 주고받는다', null, { size: 72 });
    art(s, 'parcel', 120, 260, 760, { at: 200 });
    const b = h(el, 'bytes', { left: '960px', top: '400px', transform: 'scale(1.25)', transformOrigin: 'left top' });
    b.innerHTML = ['F', 'R', 'G', '1'].map(t => `<span class="m">${t}</span>`).join('') + ['너비', '높이'].map(t => `<span class="h" style="min-width:90px">${t}</span>`).join('') + ['R', 'G', 'B', 'A', '…'].map(t => `<span class="d">${t}</span>`).join('');
    [...b.children].forEach((c, k) => s.custom(c, [{ opacity: 0, transform: 'translateX(-60px)' }, { opacity: 1, transform: 'none' }], 500 + k * 110, 380));
    [['이름표', 960, 'var(--warn)', 1700], ['크기', 1255, 'var(--c)', 1900], ['내용(점 색깔)', 1500, '#4A524E', 2100]].forEach(([t, x, c, at]) => big(s, t, x, 330, 32, at, { color: c }));
    big(s, '받는 쪽은 <span class="tf">이름표부터</span> 확인', 960, 560, 40, 2500);
    [['FRG1', '사진'], ['FMS1', '3D 모양'], ['FDP1', '깊이']].forEach(([a, t], i) => chip(s, `<span style="font-family:var(--mono)">${a}</span> ${t}`, i ? 'soft' : 'c', 960 + i * 290, 720, 3000 + i * 200));
    return s;
  },
  // ---------- 참고 사진 ----------
  refs(root) {
    const s = scene(root);
    title(s, '03 · 인터넷 검색', '참고 사진도 <em>C가 직접</em> 찾아온다', null, { size: 72 });
    pic(s, 'v4-refs', 100, 250, 900, { at: 200 });
    const pics = RUN?.refs || [];
    pics.slice(0, 4).forEach((p, i) => print(s, p.src, 1060 + (i % 2) * 380, 270 + Math.floor(i / 2) * 300, 340, 200, { rot: [-2, 1.5, -1, 2][i], cap: p.cap.split(' · ').join('<br><span class="tm" style="font-size:17px">') + '</span>', at: 1000 + i * 160, tape: i % 2 === 0 }));
    if (RUN) big(s, `${RUN.downloaded}장 찾아서 → <span class="tf">${RUN.used}장</span> 골라 씀`, 140, 900, 52, 2000);
    return s;
  },
  // ---------- 힌트 → 모양 ----------
  surface(root) {
    const s = scene(root), el = s.el;
    title(s, '03 · 모양 다듬기', 'AI는 <em>힌트</em>, 모양은 <em>C</em>가 만든다', null, { size: 72 });
    if (RUN?.depth) print(s, RUN.depth, 140, 280, 400, 266, { rot: -2, cap: '깊이 힌트', at: 300 });
    if (RUN?.pose) print(s, RUN.pose, 140, 650, 400, 266, { rot: 1.5, cap: '관절 힌트', at: 500 });
    arrow(s, 600, 560, 170, 1100);
    pic(s, 'v4-sculpt', 780, 260, 620, { at: 900 });
    if (RUN?.glb) {
      const fr = h(el, 'print', { left: '1420px', top: '380px', width: '380px', height: '420px', rotate: '1.5deg' }); s.rise(fr, 1400);
      fox3d(s, RUN.glb, 1432, 392, 356, 340, { at: 1500, yaw: -0.6, spin: .5, flat: true, dist: 4.2 });
      h(fr, 'cap', { position: 'absolute', left: '14px', bottom: '10px' }, 'C가 이어 붙인 결과');
    }
    if (RUN) chip(s, `사진과 겹침 <b>${RUN.observedBefore.toFixed(2)} → ${RUN.observedAfter.toFixed(2)}</b>`, '', 800, 900, 2000);
    return s;
  },
  // ---------- 면 줄이기(실제 C 실행) ----------
  qem(root) {
    const s = scene(root), el = s.el;
    title(s, '03 · 면 줄이기', '면을 줄여도 <em>모양은 지킨다</em>', null, { size: 72 });
    const L = [['fox-3000', 3000, 1, 0], ['fox_s2000', 2000, .983129, .016311], ['fox_s1200', 1200, .959012, .020201], ['fox_s600', 600, .928776, .030832], ['fox_s300', 300, .867196, .038453]];
    const fr = h(el, 'print', { left: '140px', top: '270px', width: '900px', height: '680px' }); s.rise(fr, 200);
    const v = fox3d(s, MODEL('fox-3000'), 154, 284, 872, 600, { at: 300, yaw: -0.7, spin: 0.25, flat: true, wire: .22, camY: .3 });
    const capN = h(el, '', { position: 'absolute', left: '170px', top: '890px', font: '900 44px var(--font)', whiteSpace: 'nowrap', zIndex: 3 }, '');
    const T = h(el, '', { position: 'absolute', left: '1100px', top: '290px', width: '700px' }); s.rise(T, 400);
    T.innerHTML = `<div style="display:flex;font-size:22px;font-weight:800;color:var(--muted);padding:0 0 10px 8px"><span style="width:170px">삼각형</span><span style="width:330px">원래 모양과 닮은 정도</span><span>판정</span></div>`;
    const rows = L.map(([, n, iou]) => {
      const pass = iou >= .94;
      return h(T, '', { display: 'flex', alignItems: 'center', padding: '16px 8px', borderTop: '1px dashed #CFC8B8', fontSize: '32px', fontWeight: '800', borderRadius: '8px', transition: 'background .3s' },
        `<span style="width:170px;font-weight:900">${fmt(n)}</span><span style="width:330px;display:flex;align-items:center;gap:12px"><i style="display:block;height:18px;width:${Math.round((iou - .8) / .2 * 200)}px;background:${pass ? 'var(--c)' : 'var(--fox)'};border-radius:9px"></i><span style="font-size:24px">${iou === 1 ? '원본' : Math.round(iou * 100) + '%'}</span></span><span style="color:${pass ? 'var(--c)' : 'var(--warn)'}">${iou === 1 ? '' : pass ? '통과' : '다시'}</span>`);
    });
    chip(s, '닮은 정도 <b>94%</b> 아래면 면을 늘려 다시', '', 1100, 820, 1300);
    let k = 0, timer = null;
    const pick = i => { k = i; v.setModel(MODEL(L[i][0])); capN.textContent = `삼각형 ${fmt(L[i][1])}개`; rows.forEach((r, j) => (r.style.background = j === i ? 'rgba(224,116,44,.16)' : 'transparent')); };
    rows.forEach((r, i) => { r.style.cursor = 'pointer'; r.addEventListener('click', e => { e.stopPropagation(); clearInterval(timer); pick(i); }); });
    s.onPlay(() => { pick(0); clearInterval(timer); timer = setInterval(() => pick((k + 1) % L.length), 1700); });
    s.onStill(() => pick(0));
    s.onLeave(() => clearInterval(timer));
    return s;
  },
  // ---------- 4가지 파일 ----------
  export(root) {
    const s = scene(root);
    title(s, '03 · 저장', '한 모델, <em>4가지 파일</em>', null, { size: 76 });
    const C = [['GLB', '색 있는 3D', '73KB'], ['STL', '3D 프린터용', '150KB'], ['STEP', '설계 도면(CAD)', '1.3MB'], ['3MF', '색 있는 인쇄', '382KB']];
    C.forEach(([f, d, kb], i) => {
      const x = 160 + (i % 2) * 820, y = 250 + Math.floor(i / 2) * 400;
      icon(s, ICON('export', i + 1), x, y, 360, null, { at: 300 + i * 300 });
      big(s, f, x + 390, y + 110, 72, 400 + i * 300, { color: 'var(--c)' });
      big(s, d, x + 392, y + 200, 34, 500 + i * 300);
      s.rise(h(s.el, 'lab', { left: px(x + 394), top: px(y + 252), fontSize: '22px', fontFamily: 'var(--mono)' }, kb), 600 + i * 300);
    });
    return s;
  },
  div4: div('04', '결과', '여우 예제 · 여러 방향 · 연결된 수업', 'facets-3stage', 820, 300),

  fox(root) {
    const s = scene(root), el = s.el;
    title(s, '04 · 여우 예제', '여우 사진 한 장의 <em>결과</em>', null, { size: 76 });
    print(s, 'media/real/red-fox.jpg', 140, 290, 500, 333, { rot: -2, cap: '입력 사진', at: 200 });
    print(s, PDF('render-c12000'), 700, 280, 440, 440, { rot: 1.5, cap: '초기 C 버전 결과', at: 400, bg: '#ABABAB' });
    big(s, '43,064 → <span class="tc">12,000</span>', 700, 800, 54, 900);
    s.rise(h(el, 'lab', { left: '704px', top: '880px', fontSize: '24px' }, '삼각형 수 · 약 72% 줄임 (팀 검증 기록)'), 1100);
    if (RUN?.glb) {
      const fr = h(el, 'print', { left: '1220px', top: '280px', width: '560px', height: '470px', rotate: '-1deg' }); s.rise(fr, 1400);
      fox3d(s, RUN.glb, 1234, 294, 532, 390, { at: 1500, yaw: -0.6, spin: .4, flat: true });
      h(fr, 'cap', { position: 'absolute', left: '18px', bottom: '12px' }, '오늘 최신판으로 다시 만든 결과');
      big(s, `${fmt(RUN.original)} → <span class="tc">${fmt(RUN.final)}</span>`, 1260, 800, 54, 1800);
      s.rise(h(el, 'lab', { left: '1264px', top: '875px', fontSize: '24px' }, '삼각형 수 · 각진 로우폴리 스타일'), 2000);
    }
    return s;
  },
  views(root) {
    const s = scene(root);
    title(s, '04 · 여러 방향', '돌려 보면 <em>한계</em>도 보인다', null, { size: 76 });
    [['view-34', '비스듬히'], ['view-front', '머리 쪽'], ['view-back', '반대쪽']].forEach(([n, c], i) => print(s, PDF(n), 140 + i * 570, 280, 500, 450, { rot: [-1.5, 1, -1][i], cap: c, at: 200 + i * 220, bg: '#ABABAB', tape: i !== 1 }));
    chip(s, '가려진 뒷면·다리는 <b>추측</b>', '', 140, 880, 1200);
    chip(s, '눈·입 무늬 ≠ <b>입체</b>', '', 760, 880, 1400);
    return s;
  },
  ml(root) {
    const s = scene(root), el = s.el;
    title(s, '04 · 수업 연결', '기계학습 시간에 배운 <em>그대로</em>', null, { size: 76 });
    art(s, 'expert-robot', 120, 280, 620, { at: 200, float: true });
    [['전처리', '배경 지우고 크기 맞추기'], ['유사도', '어떤 동물인지 찾기'], ['사전학습 모델', 'TripoSR로 3D 추측'], ['추론', '처음 보는 사진에도 적용'], ['평가 지표', '닮은 정도(IoU)로 검사']].forEach(([a, b], i) => {
      const r = h(el, '', { position: 'absolute', left: '820px', top: px(290 + i * 132), display: 'flex', alignItems: 'center', gap: '24px', whiteSpace: 'nowrap' }, `<span class="chip soft" style="position:static;width:260px;justify-content:center">${a}</span><span style="font-size:34px;color:#B8B0A0">→</span><span style="font-size:34px;font-weight:800">${b}</span>`);
      s.custom(r, [{ opacity: 0, transform: 'translateX(-30px)' }, { opacity: 1, transform: 'none' }], 500 + i * 250, 500);
    });
    return s;
  },
  oss(root) {
    const s = scene(root);
    title(s, '04 · 오픈소스', '빌린 부품 + <em>직접 만든 C</em>', null, { size: 76 });
    pic(s, 'v4-blocks', 460, 280, 1000, { at: 200 });
    ['TripoSR', 'BioCLIP · CLIP', 'U²-Net', 'Depth Anything', 'RTMPose', 'cJSON · cgltf'].forEach((t, i) => chip(s, t, 'aisoft', 120, 340 + i * 105, 600 + i * 150));
    ['처리 순서', '사진 정리', '참고 수집', '모양 보완', '면 줄이기', '파일 저장'].forEach((t, i) => chip(s, t, 'soft', 1560, 340 + i * 105, 700 + i * 150));
    big(s, '빌린 것', 124, 285, 30, 500, { color: 'var(--ai)' }); big(s, '우리가 만든 C', 1564, 285, 30, 600, { color: 'var(--c)' });
    return s;
  },
  ...CODE_SCENES,
  ...REAL_SCENES, ...PROCESS_SCENES, ...DESIGN_SCENES,
};
