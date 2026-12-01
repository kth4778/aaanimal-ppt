// 장면 모음(표지 ~ 04 결과). 05 코드 쉽게 보기는 code.js.
// 원칙: 한 장 = 큰 그림 하나 + 짧은 제목 + 짧은 이름표 몇 개. 긴 설명은 대본(data/deck.json)으로.
// 그림: 실제 앱 캡처 · 실제 C 실행 결과 · 기획서 PDF의 실제 렌더 · gpt-image 종이접기 그림(설명용)
import { h, px, scene, title, print, note, arrow, art, win, box, tag, wire, num, fox3d, APP } from './kit.js';
import { CODE_SCENES } from './code.js';
import { REAL_SCENES } from './real.js';
import { PROCESS_SCENES, stepper } from './process.js';
import { DEV_SCENES } from './dev.js';
import { DESIGN_SCENES } from './design.js';
import { addCover, COVERS } from './cover.js';

const RUN = await fetch('data/run.json').then(r => (r.ok ? r.json() : null)).catch(() => null);
const PDF = n => `media/pdf/${n}.jpg`;
const MODEL = n => `media/models/${n}.glb`;
const fmt = v => Math.round(v).toLocaleString('ko-KR');
const chip = (s, html, cls, x, y, at) => s.pop(h(s.el, 'chip ' + (cls || ''), { left: px(x), top: px(y) }, html), at, { s: .8 });
const big = (s, html, x, y, size, at, o = {}) => s.rise(h(s.el, 'big', { left: px(x), top: px(y), fontSize: px(size), color: o.color || null, textAlign: o.align || null, width: o.w ? px(o.w) : null }, html), at);

export const SCENES = {
  cover(root) {
    const s = scene(root), el = s.el;
    s.rise(h(el, 'kicker', { left: '140px', top: '190px' }, 'C언어 팀 프로젝트 · AAAnimal Studio'), 0);
    s.rise(h(el, 'title', { left: '140px', top: '250px', fontSize: '118px', lineHeight: '1.1' }, '사진 한 장을<br><em>3D 동물</em>로'), 120);
    s.rise(h(el, 'sub', { left: '146px', top: '540px', fontSize: '36px', color: '#16201D', fontWeight: '700' }, 'C와 오픈소스로 만든 동물 3D 모델링 프로그램'), 320);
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

  // ---------- 실제 앱 화면 ----------
  apptour(root) {
    const s = scene(root), el = s.el;
    title(s, '01 · 실제 앱', '버튼 몇 번이면 <em>끝</em>', null, { size: 76 });
    const X = 140, Y = 262, WW = 1060, K = WW / 2360;
    win(s, APP('app_loaded'), X, Y, WW, { at: 200 });
    const P = [[60, 180, 520, 380, '사진 넣기'], [40, 640, 580, 330, '파일 형식 고르기'], [40, 1010, 580, 110, '3D 생성하기'], [650, 190, 1640, 1350, '돌려 보기']];
    P.forEach(([x, y, w, hh, t], i) => {
      const at = 800 + i * 600;
      const r = h(el, '', { position: 'absolute', left: px(X + x * K), top: px(Y + y * K), width: px(w * K), height: px(hh * K), border: '6px solid var(--fox)', borderRadius: '14px' });
      s.custom(r, [{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'none' }], at, 450);
      const b = h(el, '', { position: 'absolute', left: px(X + x * K - 30), top: px(Y + y * K - 22),   // 번호는 틀 바깥 왼쪽 위(앱 글자를 가리지 않게)
      width: '54px', height: '54px', borderRadius: '50%', background: 'var(--fox)', color: '#fff', display: 'grid', placeItems: 'center', font: '900 28px var(--font)', zIndex: 3 }, String(i + 1));
      s.pop(b, at + 100);
      big(s, `<span class="tf">${i + 1}</span>  ${t}`, 1340, 330 + i * 150, 46, at + 150);
    });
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
    // 오른쪽: 이 실행에서 앱 상태 줄에 실제로 뜬 문구(data/run.json)
    s.rise(h(s.el, 'lab', { left: '1270px', top: '268px', fontSize: '21px' }, '● 앱 상태 줄에 실제로 뜬 문구'), 400);
    // 카드 길이가 달라도 간격이 같게: 세로로 쌓는 목록 안에 넣는다
    const list = h(s.el, '', { position: 'absolute', left: '1270px', top: '310px', width: '510px', display: 'flex', flexDirection: 'column', gap: '14px' });
    (RUN?.statuses || []).filter((_, i) => [0, 1, 2, 5, 9, 10].includes(i)).forEach((t, i) =>
      s.rise(h(list, 'dstat', { position: 'relative' }, `<b>${i + 1}</b><span>${t}</span>`), 600 + i * 450));
    if (RUN) big(s, `약 ${RUN.minutes}분 → <span class="tf">23초</span>`, 1300, 150, 40, 400);
    return s;
  },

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
    let data = null, x0 = OX, x1 = OX + 31, y0 = OY, y1 = OY + 23;
    // 상자 = 실제 동물 칸(투명도 > 32)의 맨 왼쪽 · 오른쪽 · 위 · 아래
    const ready = fetch('data/cutgrid.json').then(r => r.json()).then(d => {
      data = d; let a = 1e9, b = 1e9, c = -1, e = -1;
      for (let gy = 0; gy < d.h; gy++) for (let gx = 0; gx < d.w; gx++) if (d.cells[gy * d.w + gx][3] > 32) { a = Math.min(a, gx); c = Math.max(c, gx); b = Math.min(b, gy); e = Math.max(e, gy); }
      if (c >= 0) { x0 = OX + a; x1 = OX + c; y0 = OY + b; y1 = OY + e; }
    });
    const cellOf = (x, y) => { const gx = x - OX, gy = y - OY; if (gx < 0 || gy < 0 || gx >= data.w || gy >= data.h) return null; return data.cells[gy * data.w + gx]; };
    const setBox = (node, x0, y0, x1, y1) => Object.assign(node.style, { left: px(G0x + x0 * (CS + gap) - 6), top: px(G0y + y0 * (CS + gap) - 6), width: px((x1 - x0 + 1) * (CS + gap) + 8), height: px((y1 - y0 + 1) * (CS + gap) + 8), opacity: 1 });
    const paintRow = (y, final) => { for (let x = 0; x < GW; x++) { const c = cellOf(x, y), e = cells[y * GW + x]; e.style.background = c && c[3] > 32 ? `rgb(${c[0]},${c[1]},${c[2]})` : (final ? 'rgb(128,128,128)' : '#E6E1D5'); } };
    const reset = () => { cells.forEach(c => (c.style.background = '#E6E1D5')); [scan, bb, sq].forEach(n => (n.style.opacity = 0)); };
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
    const pick = i => { v.setModel(MODEL(L[i][0])); capN.textContent = `삼각형 ${fmt(L[i][1])}개`; rows.forEach((r, j) => (r.style.background = j === i ? 'rgba(224,116,44,.16)' : 'transparent')); };
    rows.forEach((r, i) => { r.style.cursor = 'pointer'; r.addEventListener('click', e => { e.stopPropagation(); pick(i); }); });
    stepper(s, i => pick(i + 1), L.slice(1).map(() => 1700), { still: -1 });   // 처음 = 3,000면, 다음마다 더 줄인 결과
    return s;
  },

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
  ...CODE_SCENES,
  ...REAL_SCENES, ...PROCESS_SCENES, ...DESIGN_SCENES,
  ...DEV_SCENES,   // 7차: 실제 개발 자료로 다시 만든 장(같은 id면 이쪽이 쓰인다)
};

// 39장 이후 코드 장: 맨 앞에 「그림 먼저」 단계를 붙인다(cover.js)
for (const [id, cfg] of Object.entries(COVERS)) { const f = SCENES[id]; if (f) SCENES[id] = (root, it) => addCover(f(root, it), cfg); }
