// 05 코드 쉽게 보기(1학년 눈높이) + 마무리. 코드 줄은 레포(main 995fb71) 원문 — 한 장에 핵심 2~3줄만, 크게.
import { stepper, instant } from './process.js';
import { h, px, scene, title, note, memo, art, box, tag, wire, runner, say, code, term, divider, icon, pic, ICON } from './kit.js';

const RUN = await fetch('data/run.json').then(r => (r.ok ? r.json() : null)).catch(() => null);
const K = '05 · 코드 쉽게 보기';
const chip = (s, html, cls, x, y, at) => s.pop(h(s.el, 'chip ' + (cls || ''), { left: px(x), top: px(y) }, html), at, { s: .8 });
const big = (s, html, x, y, size, at, o = {}) => s.rise(h(s.el, 'big', { left: px(x), top: px(y), fontSize: px(size), color: o.color || null }, html), at);

export const CODE_SCENES = {
  div5(root) { const s = scene(root); divider(s, '05', '코드 쉽게 보기', '폴더 구조 → 설계 → 실제 코드 한 줄씩'); art(s, 'v4-fox-read', 1040, 230, 780, { at: 300, float: true }); return s; },

  cmap(root) {
    const s = scene(root);
    title(s, K, '파일마다 <em>맡은 일</em>이 있다', null, { size: 72 });
    const T = [['pipeline.c', '전체 순서'], ['fauna.h', '설계도'], ['image.c', '사진'], ['platform.c', '실행 · 취소'], ['references.c', '인터넷 검색'], ['shape · volume', '모양 보완'], ['simplify.c', '면 줄이기'], ['style.c', '각진 스타일'], ['mesh.c', '3D 기본기'], ['export.c', '파일 저장'], ['tests.c', '테스트'], ['App.m', 'Mac 화면']];
    T.forEach(([f, d], i) => {
      const x = 110 + (i % 4) * 440, y = 270 + Math.floor(i / 4) * 255;
      const t = icon(s, ICON('files', i + 1), x, y, 210, null, { at: 300 + i * 110 });
      t.style.display = 'flex'; t.style.alignItems = 'center'; t.style.gap = '6px'; t.style.width = '440px'; t.querySelector('img').style.width = '210px';
      t.insertAdjacentHTML('beforeend', `<div style="text-align:left"><div style="font:800 24px var(--mono);color:${i === 0 ? 'var(--fox)' : 'var(--c)'}">${f}</div><div class="icon-lab" style="font-size:34px;margin:0">${d}</div></div>`);
    });
    return s;
  },
  cstruct(root) {
    const s = scene(root), el = s.el;
    title(s, K, '<em>struct</em> = 여러 값을 한 묶음으로', null, { size: 72 });
    art(s, 'struct-form', 120, 250, 520, { at: 200 });
    art(s, 'lockers', 1180, 240, 640, { at: 400 });
    s.pop(h(el, 'note', { left: '640px', top: '300px', width: '420px', padding: '22px 28px', rotate: '-2deg' }, '<b style="font-size:32px">점 한 개</b><div style="font:700 26px/1.8 var(--mono);margin-top:6px">위치 (x, y, z)<br>색 (R, G, B, A)</div>'), 900);
    s.pop(h(el, 'note', { left: '1260px', top: '600px', width: '460px', padding: '22px 28px', rotate: '2deg' }, '<b style="font-size:32px">삼각형 한 개</b><div style="font:800 40px var(--mono);margin-top:8px;color:var(--fox)">{5, 9, 2}</div><div class="tm" style="font-size:22px">점 번호 3개만</div>'), 1300);
    code(s, 140, 790, 1100, { file: 'native/fauna.h  19', start: 19, size: 30, nums: false, lines: ['typedef struct { uint32_t v[3]; } Triangle;'], hl: [0], at: 1800 });
    return s;
  },
  cindex(root) {
    const s = scene(root), el = s.el;
    title(s, K, '번호표로 <em>점을 찾아간다</em>', null, { size: 72 });
    // 왼쪽: 코드 세 줄(지금 단계 줄만 진하게)
    const rows = [['m->triangles[0].v[0]', '5', '삼각형 0번의 첫 점 번호'], ['m->vertices[5]', '5번 점', '그 번호의 사물함 열기'], ['m->vertices[5].p[1]', 'y 좌표', '안에 든 값 꺼내기']].map(([c, v, d], i) => {
      const y = 320 + i * 190;
      const box = h(el, '', { position: 'absolute', left: '140px', top: px(y), whiteSpace: 'nowrap' }); s.rise(box, 300 + i * 150);
      const r = h(box, 'lg', {}, `<div style="display:flex;align-items:center;gap:26px"><code style="font:700 40px var(--mono);background:#17211E;color:#E8EFEA;padding:16px 26px;border-radius:14px">${c}</code><span style="font-size:42px;font-weight:900;color:var(--fox)">→ ${v}</span></div><div style="font-size:26px;font-weight:700;color:var(--muted);margin:14px 0 0 6px">${d}</div>`);
      return r;
    });
    // 오른쪽 위: 삼각형 목록(점 번호 3개씩 · 예시 값)
    const TX = 960, TS = 278;
    h(el, 'lab', { left: px(TX), top: '282px', fontSize: '24px' }, 'm->triangles · 삼각형 목록 <span style="font-size:20px">(예시 값)</span>');
    const TV = [[5, 9, 2], [5, 2, 7], [9, 4, 2]];
    const tris = TV.map((v, i) => {
      const d = h(el, 'tcard lg', { left: px(TX + i * TS), top: '330px' }, `<i>[${i}]</i>` + v.map(n => `<b>${n}</b>`).join(''));
      s.pop(d, 600 + i * 120, { s: .8 }); return d;
    });
    // 오른쪽 아래: 점 목록 = 사물함 10칸
    h(el, 'lab', { left: px(TX), top: '726px', fontSize: '24px' }, 'm->vertices · 점 목록(사물함)');
    const lockers = Array.from({ length: 10 }, (_, i) => { const d = h(el, 'locker', { left: px(TX + i * 82), top: '600px' }, `<i>${i}</i>`); s.fade(d, 900 + i * 40, 300); return d; });
    const L5 = TX + 5 * 82 + 37;
    const pop = h(el, 'lpop', { left: px(L5 - 230), top: '772px' }, '<span><i>p[0]</i>x</span><span class="y"><i>p[1]</i>y</span><span><i>p[2]</i>z</span>');
    // 번호 → 사물함 화살표
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'wires'); svg.setAttribute('viewBox', '0 0 1920 1080'); el.appendChild(svg);
    const arrowTo = (x0) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', `M${x0},448 C${x0},540 ${L5},520 ${L5},592`); p.setAttribute('class', 'jump'); svg.appendChild(p); return p; };
    const A0 = arrowTo(TX + 100), A1 = arrowTo(TX + TS + 100);   // 각 카드의 첫 칸(v[0]) 가운데
    const bub = h(el, 'say', { left: '140px', top: '900px', fontSize: '30px', opacity: 0, transition: 'opacity .5s' }, '이웃 삼각형이 <b>같은 5번 점</b>을 같이 쓴다 → 점 하나만 옮겨도 둘 다 따라온다');
    const show = (i, anim) => {
      const go = () => {
        rows.forEach((r, j) => (r.style.opacity = i < 0 ? .35 : j === Math.min(i, 2) ? 1 : .35));
        tris.forEach((d, j) => { d.classList.toggle('on', (j === 0 && i >= 0) || (j === 1 && i >= 3)); });
        lockers.forEach((d, j) => d.classList.toggle('open', j === 5 && i >= 1));
        A0.classList.toggle('on', i >= 1); A1.classList.toggle('on', i >= 3);
        pop.classList.toggle('on', i >= 2);
        bub.style.opacity = i >= 3 ? 1 : 0;
      };
      if (anim) go(); else instant(el, go);
    };
    stepper(s, show, [2600, 2600, 3000, 4200], { start: 1500 });
    return s;
  },
  cmalloc(root) {
    const s = scene(root), el = s.el;
    title(s, K, '<em>빌리고</em>(malloc) <em>돌려준다</em>(free)', null, { size: 72 });
    art(s, 'storage-key', 1300, 250, 520, { at: 200 });
    const c = code(s, 140, 262, 1080, { file: 'native/mesh.c  12 · 9 (일부)', start: 12, size: 24, nums: false, lines: ['d->vertices=malloc((size_t)s->vertex_count*sizeof(Vertex));', '/* ... 다 쓰고 나면 ... */', 'free(m->vertices);free(m->triangles);'], at: 300 });
    // 메모리 칸 20개: 0~3·16~19는 이미 다른 데 쓰는 칸, 4~15가 빌릴 자리
    const N = 20, CW = 50, GAP = 4, MX = 140, MY = 560, A = 4, B = 15;
    h(el, 'lab', { left: px(MX), top: px(MY - 40), fontSize: '22px' }, '컴퓨터 메모리(칸 하나 = 상자 하나)');
    const cells = Array.from({ length: N }, (_, i) => {
      const d = h(el, 'mcell' + (i < A || i > B ? ' busy' : ''), { left: px(MX + i * (CW + GAP)), top: px(MY) });
      s.fade(d, 700 + i * 25, 300);
      if (i >= A && i <= B) { h(d, 'dot', { transitionDelay: ((i - A) * 90) + 'ms' }); }
      return d;
    });
    const bx = MX + A * (CW + GAP), bw = (B - A + 1) * (CW + GAP) - GAP;
    const brace = h(el, 'mbrace', { left: px(bx), top: px(MY + 104), width: px(bw) }, '<span>1,500개 × 72바이트 = <b>108,000바이트</b></span>');
    const ptr = h(el, 'mptr', { left: px(bx - 6), top: px(MY + 176) }, 'd->vertices');
    const cap = h(el, 'big', { left: '140px', top: '880px', fontSize: '40px' }, '');
    s.rise(cap, 900);
    const ST = [
      [0, '① 몇 칸 필요한지 센다 — 점 <span class="tf">1,500</span>개 × <span class="tf">72</span>바이트'],
      [0, '② <span class="tc">malloc</span> — 그만큼 <span class="tc">빌리고</span>, 시작 위치를 받는다'],
      [-1, '③ 빌린 자리에 점을 <span class="tc">차례로 채운다</span>'],
      [2, '④ <span class="tf">free</span> — 다 쓰면 <span class="tf">돌려준다</span> → 다른 곳에서 다시 쓴다'],
    ];
    const show = (i, anim) => {
      const go = () => {
        cells.forEach((d, j) => { const mine = j >= A && j <= B; d.classList.toggle('mine', mine && (i === 1 || i === 2)); d.classList.toggle('full', mine && i === 2); d.classList.toggle('want', mine && i === 0); });
        brace.style.opacity = i >= 0 && i <= 2 ? 1 : 0;
        ptr.style.opacity = i === 1 || i === 2 ? 1 : i === 3 ? .35 : 0; ptr.classList.toggle('gone', i === 3);
        c._rows.forEach((r, j) => r.classList.toggle('hl', i >= 0 && ST[i][0] === j));
      };
      if (anim) go(); else instant(el, go);
      cap.innerHTML = i < 0 ? '' : ST[i][1];
      if (anim && i >= 0) cap.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    };
    stepper(s, show, [3200, 3200, 3400, 3600], { start: 1400, still: 2 });
    return s;
  },
  cloop(root) {
    const s = scene(root), el = s.el;
    title(s, K, 'for문 두 번으로 <em>모든 칸</em>을 본다', null, { size: 72 });
    code(s, 140, 270, 1020, { file: 'native/image.c  60–61', start: 60, size: 22, nums: false, lines: ['for(uint32_t y=0;y<p->height;y++)for(uint32_t x=0;x<p->width;x++) {', '    if(p->rgba[((size_t)y*p->width+x)*4+3]>32){'], hl: [0, 1], at: 200 });
    const M = ['........', '..##....', '.#####..', '..######', '..#..#..', '........'];
    const GW = 8, GH = 6, CS = 72, G = 8, X0 = 1200, Y0 = 290;
    const cells = [];
    M.forEach((row, y) => [...row].forEach((c, x) => cells.push(h(el, '', { position: 'absolute', left: px(X0 + x * (CS + G)), top: px(Y0 + y * (CS + G)), width: px(CS), height: px(CS), borderRadius: '10px', background: '#E6E1D5' }))));
    cells.forEach(c => s.fade(c, 300));
    const cur = h(el, '', { position: 'absolute', width: px(CS + 10), height: px(CS + 10), border: '5px solid #16201D', borderRadius: '12px', zIndex: 4, opacity: 0 });
    const bb = h(el, '', { position: 'absolute', border: '6px solid var(--fox)', borderRadius: '12px', zIndex: 3, opacity: 0 });
    const read = h(el, '', { position: 'absolute', left: '140px', top: '520px', font: '800 44px/1.6 var(--font)', whiteSpace: 'pre' }, ''); s.fade(read, 600);
    const show = (x, y, mn) => {
      Object.assign(cur.style, { left: px(X0 + x * (CS + G) - 5), top: px(Y0 + y * (CS + G) - 5), opacity: 1 });
      const on = M[y][x] === '#';
      if (on) cells[y * GW + x].style.background = 'var(--fox)';
      read.innerHTML = `y = ${y},  x = ${x}\n${on ? '<span style="color:var(--c)">동물 칸! → 상자 넓히기</span>' : '<span style="color:#A39C8C">빈칸 → 지나가기</span>'}`;
      if (mn) Object.assign(bb.style, { left: px(X0 + mn[0] * (CS + G) - 10), top: px(Y0 + mn[1] * (CS + G) - 10), width: px((mn[2] - mn[0] + 1) * (CS + G) + 12), height: px((mn[3] - mn[1] + 1) * (CS + G) + 12), opacity: 1 });
    };
    s.onPlay(() => {
      cells.forEach(c => (c.style.background = '#E6E1D5')); bb.style.opacity = 0;
      let k = 0, mn = null;
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) s.after(900 + k++ * 140, () => { if (M[y][x] === '#') mn = mn ? [Math.min(mn[0], x), Math.min(mn[1], y), Math.max(mn[2], x), Math.max(mn[3], y)] : [x, y, x, y]; show(x, y, mn); });
    });
    s.onStill(() => { M.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') cells[y * GW + x].style.background = 'var(--fox)'; })); show(1, 2, [1, 1, 7, 4]); });
    big(s, '바깥 for = 줄(y) · 안쪽 for = 칸(x)', 140, 800, 36, 1200);
    return s;
  },
  cfile(root) {
    const s = scene(root), el = s.el;
    title(s, K, '<em>상자 규격</em>대로 쓰고, 확인하며 읽는다', null, { size: 72 });
    art(s, 'parcel', 1220, 240, 600, { at: 200 });
    code(s, 140, 270, 1040, { file: 'native/image.c  17 · 25 (일부)', start: 17, size: 22, nums: false, lines: ['fwrite(header, 4, 3, f)==3 && fwrite(p->rgba, 1, n, f)==n;', '/* ... 읽는 쪽 ... */', 'if (fread(h,4,3,f)!=3 || h[0]!=0x31475246 ...) goto bad;'], hl: [0, 2], at: 300 });
    big(s, '여우 사진(960×640) 파일의 맨 앞 12바이트', 140, 560, 30, 1200);
    const b = h(el, 'bytes', { left: '140px', top: '620px', transform: 'scale(1.3)', transformOrigin: 'left top' });
    b.innerHTML = ['46', '52', '47', '31'].map(t => `<span class="m">${t}</span>`).join('') + ['C0', '03', '00', '00'].map(t => `<span class="h">${t}</span>`).join('') + ['80', '02', '00', '00'].map(t => `<span class="h">${t}</span>`).join('');
    [...b.children].forEach((c, k) => s.custom(c, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], 1400 + k * 90, 300));
    [['F R G 1', 140, 'var(--warn)'], ['너비 960', 490, 'var(--c)'], ['높이 640', 820, 'var(--c)']].forEach(([t, x, c], i) => big(s, t, x, 730, 32, 2600 + i * 200, { color: c }));
    big(s, '이름표가 다르면 <span class="tf">읽지 않는다</span>', 140, 850, 40, 3300);
    return s;
  },
  cspawn(root) {
    const s = scene(root), el = s.el;
    title(s, K, 'AI는 <em>다른 프로그램</em>에게 맡긴다', null, { size: 72 });
    pic(s, 'v4-pipe', 310, 215, 1300, { at: 200 });
    const words = ['python', 'triposr_bridge.py', 'infer', '--input', 'prepared.rgba', '--output', 'mesh.raw'];
    const row = h(el, '', { position: 'absolute', left: '140px', top: '880px', display: 'flex', gap: '12px' });
    words.forEach((w, i) => s.pop(h(row, '', { font: '700 28px var(--mono)', padding: '12px 18px', borderRadius: '12px', background: i === 2 ? 'var(--fox-soft)' : '#fff', border: `3px solid ${i === 2 ? 'var(--fox)' : 'var(--line)'}` }, w), 1000 + i * 120, { s: .7 }));
    s.rise(h(el, 'lab', { left: '146px', top: '960px', fontSize: '24px' }, 'C가 명령어를 단어 배열(char *args[])로 만들어 실행 · 진행 문구는 관(pipe)으로 받음'), 2000);
    return s;
  },
  ccancel(root) {
    const s = scene(root), el = s.el;
    title(s, K, '멈출 땐 <em>깃발 하나</em>만 올린다', null, { size: 72 });
    art(s, 'v4-fox-flag', 1380, 200, 440, { at: 200 });
    const lanes = [['화면', 'c'], ['작업', 'fox'], ['AI 프로그램', 'ai']];
    lanes.forEach(([n, c], i) => { const y = 320 + i * 170; chip(s, n, c === 'c' ? 'c' : c === 'ai' ? 'ai' : '', 140, y, 200 + i * 150); s.grow(h(el, '', { position: 'absolute', left: '440px', top: px(y + 30), width: '880px', height: '8px', borderRadius: '4px', background: '#D5CFC1' }), 400 + i * 150, 900); });
    const ev = [[0, 560, '취소 클릭'], [1, 800, '깃발 발견!'], [2, 1040, '그만해!'], [2, 1260, '2초 뒤 강제 종료']];
    ev.forEach(([lane, x, t], i) => {
      const y = 320 + lane * 170;
      s.pop(h(el, '', { position: 'absolute', left: px(x - 18), top: px(y + 16), width: '36px', height: '36px', borderRadius: '50%', background: ['var(--c)', 'var(--fox)', 'var(--ai)', '#B91C1C'][i], zIndex: 2 }), 1400 + i * 700);
      s.rise(h(el, 'lab', { left: px(x - 70), top: px(y + 66), fontSize: '26px', color: '#16201D' }, t), 1500 + i * 700);
    });
    code(s, 140, 860, 1200, { file: 'native/platform.c  73', start: 73, size: 26, nums: false, lines: ['void fs_cancel_set(FsCancel *c){if(c)atomic_store(&c->signaled,1);}'], hl: [0], at: 4200 });
    return s;
  },
  ctest(root) {
    const s = scene(root);
    title(s, K, '코드가 맞는지 <em>코드로 확인</em>한다', null, { size: 72 });
    const L = [['$ ./native-tests', 300, 'p'], ['PASS C QEM: 4096 -> 1600, closed topology', 900, 'ok'], ['PASS GLB roundtrip', 1200, 'ok'], ['PASS cancellation is honored', 1500, 'ok'], ['PASS all 15 export selections …', 1800, 'ok'], ['… PASS 20개', 2100, ''], ['All native tests passed.', 2500, 'ok']];
    term(s, 140, 280, 980, 520, L, { size: 28, at: 200 });
    art(s, 'test-gate', 1180, 260, 640, { at: 600 });
    s.rise(h(s.el, 'big', { left: '140px', top: '860px', fontSize: '40px' }, '정답을 아는 <span class="tf">도넛 모양</span>으로 먼저 시험 · 1.2초'), 2900);
    return s;
  },

  limits(root) {
    const s = scene(root);
    title(s, '06 · 마무리', '한계와 <em>다음 단계</em>', null, { size: 76 });
    pic(s, 'v2-scene-fog', 120, 230, 1180, { at: 200 });
    chip(s, '가려진 곳은 <b>추측</b>', '', 1340, 330, 900);
    chip(s, '참고 사진 = <b>힌트</b>', '', 1340, 450, 1100);
    chip(s, '생성 시간은 <b>PC마다 다름</b>', '', 1340, 570, 1300);
    memo(s, 1380, 690, 340, '다음 단계<br><span style="font-size:28px;font-weight:700">TBD</span>', { rot: 3, at: 1600, size: 40, pin: true });
    return s;
  },
  sources(root) {
    const s = scene(root), el = s.el;
    title(s, '06 · 출처', '참고자료와 <em>출처</em>', null, { size: 76 });
    const R = [['R1', 'TripoSR 논문·공식 모델', 'arxiv.org/abs/2403.02151'], ['R2', 'QEM 원리 · Garland·Heckbert', 'cs.cmu.edu/~garland/quadrics'], ['R3', 'Depth Anything V2 Small', 'huggingface.co/depth-anything/Depth-Anything-V2-Small-hf'], ['R4', 'cJSON', 'github.com/DaveGamble/cJSON'], ['R5', 'cgltf', 'github.com/jkuhlmann/cgltf'], ['R6', '여우 사진 · Uoaei1', 'commons.wikimedia.org/wiki/File:Vulpes_vulpes_Mallnitz_01.jpg'], ['R7', 'CC BY-SA 4.0', 'creativecommons.org/licenses/by-sa/4.0']];
    R.forEach(([k, a, b], i) => { const r = h(el, '', { position: 'absolute', left: '140px', top: px(280 + i * 92), whiteSpace: 'nowrap' }, `<b style="color:var(--c);font-size:22px;margin-right:22px">${k}</b><b style="font-size:26px">${a}</b><div style="margin-left:56px;font:600 19px var(--mono);color:var(--muted)">${b}</div>`); s.custom(r, [{ opacity: 0 }, { opacity: 1 }], 200 + i * 100, 400); });
    note(s, 1260, 290, 540, '<h4>사진 크레딧</h4>Uoaei1, “Vulpes vulpes Mallnitz 01.jpg”, CC BY-SA 4.0 · 참고 사진은 각 장에 저자·라이선스 표기', { at: 900, size: 22 });
    note(s, 1260, 600, 540, '<h4>이 발표의 그림</h4>앱 화면 · 3D 모델 · 숫자 = 실제 실행·기획서 기록<br>종이접기 그림 = gpt-image 설명용', { at: 1100, size: 22, rot: 1 });
    s.rise(h(el, 'lab', { left: '140px', top: '960px', fontSize: '20px' }, '코드: github.com/HighDpsHotCat/aaanimal-studio (main 995fb71)'), 1400);
    return s;
  },
  end(root) {
    const s = scene(root), el = s.el;
    s.rise(h(el, 'title', { left: '140px', top: '330px', fontSize: '140px' }, '감사합니다'), 100);
    s.rise(h(el, 'sub', { left: '146px', top: '520px', fontSize: '40px', color: '#16201D', fontWeight: '700' }, '질문 받겠습니다'), 300);
    art(s, 'fox-wave', 1060, 170, 760, { at: 300, float: true });
    return s;
  },
};
