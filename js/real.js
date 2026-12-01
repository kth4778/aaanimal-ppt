// 「백문이불여일견」 장면 8개: 이 Mac에서 실제로 돌린 결과(data/real2.json · media/models/run-*.glb)와
// 실제 코드의 작동 원리(QEM 모서리 접기 · 6방향 그림자 비교)를 움직이는 그림으로 보여 준다.
import { h, img, px, scene, title, print, art, wire, num, say, code, fox3d, spotlight } from './kit.js';
import { stepper } from './process.js';

const R = await fetch('data/real2.json').then(r => (r.ok ? r.json() : null)).catch(() => null);
const fmt = v => Math.round(v).toLocaleString('ko-KR');
const chip = (s, html, cls, x, y, at) => s.pop(h(s.el, 'chip ' + (cls || ''), { left: px(x), top: px(y) }, html), at, { s: .8 });
const big = (s, html, x, y, size, at, o = {}) => s.rise(h(s.el, 'big', { left: px(x), top: px(y), fontSize: px(size), color: o.color || null }, html), at);
const KO = { front: '앞', side: '옆', rear: '뒤', top: '위', oblique: '비스듬히', whole: '전신', partial: '일부', occluded: '가려짐', closeup: '얼굴 가까이', head: '머리만', standing: '서 있음', sitting: '앉음', moving: '움직임', lying: '누움', supine: '뒤집힘', uncertain: '?' };
const ko = k => KO[k] || k;
// 막대 하나(이름 · 막대 · 숫자). 끝 상태가 기본이고 play 때 0에서 자란다
function bar(s, parent, label, v, max, w, at, color, o = {}) {
  const r = h(parent, '', { display: 'flex', alignItems: 'center', gap: '18px', margin: '0 0 16px', whiteSpace: 'nowrap' });
  h(r, '', { width: px(o.lw || 200), fontSize: px(o.size || 28), fontWeight: o.bold ? '900' : '700', color: o.bold ? 'var(--ink)' : '#3D4440', textAlign: 'right' }, label);
  const b = h(r, '', { height: px(o.h || 30), width: px(Math.max(6, v / max * w)), borderRadius: '8px', background: color, transformOrigin: 'left' });
  const n = h(r, '', { fontSize: px(o.size || 28), fontWeight: '900', color, fontVariantNumeric: 'tabular-nums' });
  s.grow(b, at, 800); s.count(n, v * 100, at, 800, x => x.toFixed(1) + '%'); s.fade(n, at, 300);
  return r;
}

export const REAL_SCENES = {
  // ---------- 3D가 만들어지는 순서: 실제 중간 파일 ----------
  stages(root) {
    const s = scene(root), el = s.el;
    title(s, '02 · 실제 중간 결과', '3D가 <em>만들어지는 순서</em> — 실제 파일로', null, { size: 68 });
    print(s, 'media/real/red-fox.jpg', 140, 300, 380, 254, { rot: -2, cap: '① 넣은 사진', at: 200 });
    const fr = h(el, 'print', { left: '580px', top: '280px', width: '860px', height: '680px' }); s.rise(fr, 300);
    const v = fox3d(s, 'media/models/run-original.glb', 594, 294, 832, 590, { at: 400, yaw: -0.9, spin: 0.3, camY: .35 });
    const cap = h(fr, 'cap', { position: 'absolute', left: '18px', bottom: '14px', fontSize: '26px' }, '');
    const L = [['run-original', 68844, '② TripoSR가 만든 원본', 'var(--ai)', false], ['run-completed', 294220, '③ C가 머리·다리를 보완', 'var(--c)', false], ['run-model', 900, '④ C가 각진 스타일로 정리', 'var(--fox)', true]];
    const rows = L.map(([, n, t, c], i) => {
      const r = h(el, '', { position: 'absolute', left: '1490px', top: px(300 + i * 220), width: '330px', padding: '16px 20px', borderRadius: '16px', transition: 'background .3s, box-shadow .3s' });
      h(r, 'num', { position: 'static', fontSize: '64px', color: c }, '');
      s.count(r.firstChild, n, 600 + i * 400, 1200);
      h(r, '', { fontSize: '25px', fontWeight: '800', marginTop: '6px' }, t + '<br><span class="tm" style="font-size:20px">삼각형 수</span>');
      s.rise(r, 500 + i * 400);
      return r;
    });
    const pick = i => { v.setModel(`media/models/${L[i][0]}.glb`); v.viewer()?.setSpin(.3); cap.innerHTML = `${L[i][2]} · ${fmt(L[i][1])}개`; rows.forEach((r, j) => { r.style.background = j === i ? '#fff' : 'transparent'; r.style.boxShadow = j === i ? '0 12px 28px rgba(40,35,25,.12)' : 'none'; }); };
    stepper(s, i => pick(i + 1), [2600, 2600], { still: -1 });   // 처음 = 원본, 다음마다 보완 → 900개
    rows.forEach((r, i) => { r.style.cursor = 'pointer'; r.addEventListener('click', e => { e.stopPropagation(); pick(i); }); });
    return s;
  },

  // ---------- AI가 이 사진을 본 결과 ----------
  aisees(root) {
    const s = scene(root), el = s.el;
    title(s, '03 · 실제 분석', 'AI는 이 사진을 <em>이렇게</em> 봤다', null, { size: 68 });
    print(s, 'media/real/red-fox.jpg', 140, 290, 760, 506, { rot: -1.5, at: 200 });
    const b = say(s, 200, 870, null, '', { at: 700, size: 34 });
    b.innerHTML = '<span style="font:700 30px var(--mono)" class="ty"></span><div class="tm" style="font-size:22px;margin-top:6px">BLIP이 쓴 설명 · 「바위 언덕에 서 있는 붉은여우」</div>';
    const ty = b.querySelector('.ty'), text = '"' + (R?.caption || '') + '"';
    s.onPlay(() => { ty.textContent = ''; [...text].forEach((c, i) => s.after(900 + i * 45, () => (ty.textContent += c))); });
    s.onStill(() => (ty.textContent = text));
    if (R) {
      const box = h(el, '', { position: 'absolute', left: '1000px', top: '300px', width: '820px' }); s.rise(box, 400);
      h(box, '', { fontSize: '30px', fontWeight: '900', margin: '0 0 18px' }, '어느 방향에서 찍었나 <span class="tm" style="font-size:22px">(CLIP 점수)</span>');
      const vs = Object.entries(R.view.scores).sort((a, b) => b[1] - a[1]);
      vs.forEach(([k, v], i) => bar(s, box, ko(k), v, vs[0][1], 380, 800 + i * 200, i === 0 ? 'var(--fox)' : '#C9C2B2', { bold: i === 0, lw: 160 }));
      h(box, '', { fontSize: '30px', fontWeight: '900', margin: '30px 0 18px' }, '얼마나 담겼나');
      const fs = Object.entries(R.framing.scores).sort((a, b) => b[1] - a[1]).slice(0, 3);
      fs.forEach(([k, v], i) => bar(s, box, ko(k), v, fs[0][1], 380, 2000 + i * 200, i === 0 ? 'var(--c)' : '#C9C2B2', { bold: i === 0, lw: 160 }));
    }
    return s;
  },

  // ---------- 종 판별: AI가 헷갈린 걸 C가 정리 ----------
  species(root) {
    const s = scene(root), el = s.el;
    title(s, '03 · 실제 분석', 'AI가 헷갈린 이름, <em>C가 정리</em>한다', null, { size: 68 });
    print(s, 'media/real/red-fox.jpg', 140, 300, 680, 453, { rot: -1.5, cap: '입력 사진 → Python classify(BioCLIP)가 낸 후보 점수', at: 200 });
    if (R) {
      const box = h(el, '', { position: 'absolute', left: '920px', top: '290px', width: '900px' }); s.rise(box, 300);
      h(box, '', { fontSize: '28px', fontWeight: '900', margin: '0 0 18px' }, 'BioCLIP의 후보 <span class="tm" style="font-size:22px">(실제 점수)</span>');
      const top = R.species.slice(0, 3), color = ['var(--fox)', '#C9C2B2', 'var(--fox)'];
      top.forEach((c, i) => bar(s, box, `<i style="font-style:italic">${c.scientific}</i><div class="tm" style="font-size:18px">${c.common}</div>`, c.score, top[0].score, 330, 600 + i * 250, color[i], { lw: 280, size: 26 }));
      const m = h(el, '', { position: 'absolute', left: '920px', top: '640px', width: '880px' });
      chip(s, 'C가 Wikidata로 확인: <i>Canis vulpes</i> = <i>Vulpes vulpes</i>의 <b>옛 학명</b>', 'soft', 920, 650, 2200);
      const fin = h(m, '', { position: 'absolute', top: '120px', left: '0', display: 'flex', alignItems: 'center', gap: '20px', whiteSpace: 'nowrap' });
      fin.innerHTML = `<span style="font-size:34px;font-weight:900">붉은여우 <i style="font-weight:700">Vulpes vulpes</i></span>`;
      const fb = h(fin, '', { height: '40px', width: '330px', borderRadius: '10px', background: 'var(--c)', transformOrigin: 'left' });
      const fn = h(fin, '', { fontSize: '40px', fontWeight: '900', color: 'var(--c)' });
      s.rise(fin, 2900); s.grow(fb, 3000, 900); s.count(fn, R.final.score * 100, 3000, 900, x => x.toFixed(1) + '%');
      s.rise(h(el, 'lab', { left: '920px', top: '850px', fontSize: '24px' }, `같은 동물 점수를 합침: ${(top[0].score * 100).toFixed(1)}% + ${(top[2].score * 100).toFixed(1)}% → ${(R.final.score * 100).toFixed(1)}%`), 3600);
    }
    return s;
  },

  // ---------- 참고 사진 12장 중 4장 ----------
  refpick(root) {
    const s = scene(root), el = s.el;
    title(s, '03 · 실제 선별', '찾아온 12장 중 <em>4장만</em> 쓴다', null, { size: 68 });
    if (!R) return s;
    const cards = R.refs.map((r, i) => {
      const x = 140 + (i % 6) * 280, y = 290 + Math.floor(i / 6) * 330;
      const c = h(el, 'print', { left: px(x), top: px(y), width: '250px', padding: '10px 10px 12px', transition: 'opacity .4s, filter .4s, box-shadow .4s' });
      img(c, r.src, '', { width: '100%', height: '170px', objectFit: 'cover' });
      h(c, 'cap', { fontSize: '19px', paddingTop: '8px' }, `${ko(r.view)} · ${ko(r.pose)}`);
      h(c, '', { fontSize: '15px', color: '#8A938E', fontWeight: '600', lineHeight: '1.3', wordBreak: 'break-word' }, `${r.author} · ${r.license}`);
      const st = h(c, '', { position: 'absolute', right: '-12px', top: '-12px', width: '58px', height: '58px', borderRadius: '50%', display: 'grid', placeItems: 'center', font: '900 34px var(--font)', color: '#fff', background: r.sel ? 'var(--c)' : '#B91C1C', opacity: 0 }, r.sel ? '✓' : '✕');
      s.pop(c, 200 + i * 90, { s: .85 });
      return [c, st, r.sel];
    });
    const decide = on => cards.forEach(([c, st, sel]) => { st.style.opacity = on ? 1 : 0; c.style.opacity = on && !sel ? .38 : 1; c.style.filter = on && !sel ? 'grayscale(1)' : 'none'; c.style.boxShadow = on && sel ? '0 0 0 6px var(--c), 0 18px 36px rgba(40,35,25,.2)' : ''; });
    const sweep = h(el, '', { position: 'absolute', left: '120px', top: '270px', width: '10px', height: '660px', background: 'linear-gradient(var(--fox), transparent)', borderRadius: '5px', opacity: 0, zIndex: 5 });
    s.custom(sweep, [{ opacity: 1, transform: 'translateX(0)' }, { opacity: 1, transform: 'translateX(1700px)', offset: .95 }, { opacity: 0, transform: 'translateX(1700px)' }], 1400, 1800, 'ease-in-out');
    // 도장이 찍힌 뒤 골라 쓴 4장을 하나씩 크게
    const picked = cards.filter(c => c[2]).map(c => c[0]);
    s.onPlay(() => { decide(false); s.after(3300, () => decide(true)); picked.forEach((c, k) => s.after(4600 + k * 2900, () => spotlight(s, c, { hold: 1600, cap: `골라 쓴 사진 ${k + 1} / ${picked.length} · ${c.querySelector('.cap').textContent}` }))); });
    s.onStill(() => decide(true));
    chip(s, '같은 종 · 자세·방향 판독 → <b>뒷면 색 참고</b>로만 사용', 'soft', 140, 975, 3600);
    return s;
  },

  // ---------- 관절 17점 ----------
  pose(root) {
    const s = scene(root), el = s.el;
    title(s, '03 · 실제 분석', '관절 <em>17개</em>를 점으로 찍는다', null, { size: 68 });
    const X = 140, Y = 280, W = 1080, H = 720;
    const fr = h(el, 'print', { left: px(X - 14), top: px(Y - 14), width: px(W + 28), height: px(H + 28), rotate: '-.8deg' }); s.rise(fr, 200);
    img(fr, 'media/real/red-fox.jpg', '', { width: px(W), height: px(H), objectFit: 'cover' });
    code(s, 1260, 290, 540, { file: 'native/fauna.h : 23 (한 줄을 나눠 보임)', nums: false, size: 21, lines: ['typedef struct {', '    float xy[17][2];', '    float score[17];', '} AnimalPose;'], at: 400 });
    [['xy', '관절 17개의 (x, y) 위치'], ['score', '그 점을 얼마나 믿을지 (0 ~ 1)'], ['C', '믿을 만한 점만 머리 방향 · 다리 모양에 사용']].forEach(([k, t], i) => big(s, `<span style="font-family:var(--mono);color:var(--c)">${k}</span>  ${t}`, 1260, 610 + i * 80, 26, 1200 + i * 250));
    if (!R) return s;
    const P = {}; R.points.forEach(p => (P[p.n] = p));
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); Object.assign(svg.style, { position: 'absolute', left: '14px', top: '14px', width: px(W), height: px(H), overflow: 'visible' });
    fr.appendChild(svg);
    const E = [['left_eye', 'right_eye'], ['left_eye', 'nose'], ['right_eye', 'nose'], ['nose', 'neck'], ['neck', 'tail_root'], ['neck', 'left_shoulder'], ['left_shoulder', 'left_elbow'], ['left_elbow', 'left_front_paw'], ['neck', 'right_shoulder'], ['right_shoulder', 'right_elbow'], ['right_elbow', 'right_front_paw'], ['tail_root', 'left_hip'], ['left_hip', 'left_knee'], ['left_knee', 'left_back_paw'], ['tail_root', 'right_hip'], ['right_hip', 'right_knee'], ['right_knee', 'right_back_paw']];
    const ok = n => P[n] && P[n].s >= .3, xy = n => [P[n].x * W, P[n].y * H];
    E.filter(([a, b]) => ok(a) && ok(b)).forEach(([a, b], i) => {
      const l = document.createElementNS(svg.namespaceURI, 'line'); const [x1, y1] = xy(a), [x2, y2] = xy(b);
      Object.entries({ x1, y1, x2, y2, stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round' }).forEach(([k, v]) => l.setAttribute(k, v));
      svg.appendChild(l); const len = Math.hypot(x2 - x1, y2 - y1); l.style.strokeDasharray = len;
      s.custom(l, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], 2600 + i * 90, 350, 'ease-out');
    });
    const names = [];   // 이름은 점을 다 그린 뒤 맨 위에 얹는다(뒤에 그린 점이 글자를 가리지 않게)
    const NAME = { left_eye: '눈', nose: '코', neck: '목', tail_root: '꼬리', left_shoulder: '어깨', left_front_paw: '앞발', left_knee: '무릎', left_back_paw: '뒷발' };
    R.points.filter(p => p.s >= .3).forEach((p, i) => {
      const [x, y] = xy(p.n);
      const c = document.createElementNS(svg.namespaceURI, 'circle');
      Object.entries({ cx: x, cy: y, r: 13, fill: '#E0742C', stroke: '#fff', 'stroke-width': 4 }).forEach(([k, v]) => c.setAttribute(k, v));
      svg.appendChild(c); c.style.transformOrigin = `${x}px ${y}px`; c.style.transformBox = 'view-box';
      s.custom(c, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.5)', opacity: 1, offset: .6 }, { transform: 'scale(1)', opacity: 1 }], 600 + i * 110, 450);
      if (NAME[p.n]) { const t = document.createElementNS(svg.namespaceURI, 'text'); Object.entries({ x: x + 18, y: y - 16, fill: '#fff', 'font-size': 26, 'font-weight': 800, stroke: '#16201D', 'stroke-width': 5, 'paint-order': 'stroke' }).forEach(([k, v]) => t.setAttribute(k, v)); t.textContent = NAME[p.n]; names.push(t); s.fade(t, 700 + i * 110, 300); }
    });
    names.forEach(t => svg.appendChild(t));
    chip(s, 'RTMPose · 머리 정렬과 다리 모양의 <b>힌트</b>', 'aisoft', 1270, 900, 3600);
    return s;
  },

  // ---------- 깊이: 사진이 입체로 솟는다 ----------
  depth3d(root) {
    const s = scene(root), el = s.el;
    title(s, '03 · 실제 분석', '사진에 <em>깊이</em>를 더하면', null, { size: 68 });
    print(s, 'media/real/red-fox.jpg', 150, 300, 420, 280, { rot: 1.5, cap: '입력 사진 → Python depth', at: 200 });
    print(s, 'media/run/depth.jpg', 150, 680, 420, 280, { rot: -2, cap: '깊이 지도 · 밝을수록 가깝다', at: 500 });
    const box = h(el, '', { position: 'absolute', left: '700px', top: '250px', width: '1120px', height: '760px' }); s.fade(box, 300);
    let r3 = null, raf = 0;
    const mount = async animate => {
      if (!R) return;
      const THREE = await import('three');
      if (!r3) {
        const { w, h: hh, v } = R.depth, n = w * hh, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), dz = new Float32Array(n);
        for (let i = 0; i < n; i++) { const x = i % w, y = Math.floor(i / w); pos[i * 3] = (x / w - .5) * 3; pos[i * 3 + 1] = -(y / hh - .5) * 2; dz[i] = v[i * 4] * .9; for (let c = 0; c < 3; c++) col[i * 3 + c] = Math.pow(v[i * 4 + 1 + c] / 255, 2.2); }   // 사진 색(sRGB)을 선형으로 바꿔 넣어야 바래지 않는다
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: .036, vertexColors: true }));
        const scn = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1120 / 760, .01, 50); cam.position.set(0, 0, 4.4); scn.add(pts);
        const ren = new THREE.WebGLRenderer({ antialias: true, alpha: true }); ren.setPixelRatio(Math.min(2, devicePixelRatio)); ren.setSize(1120, 760, false); ren.domElement.style.cssText = 'width:100%;height:100%;display:block';
        box.appendChild(ren.domElement);
        r3 = { THREE, ren, scn, cam, pts, pos, dz };
      }
      const { ren, scn, cam, pts, pos, dz } = r3, t0 = performance.now();
      const frame = now => {
        const t = animate ? Math.min(1, (now - t0 - 600) / 2600) : 1, e = t < 0 ? 0 : 1 - Math.pow(1 - t, 3);
        for (let i = 0; i < dz.length; i++) pos[i * 3 + 2] = dz[i] * e;
        pts.geometry.attributes.position.needsUpdate = true;
        const a = animate ? Math.sin((now - t0) / 2600) * .55 : .45;
        pts.rotation.y = a * Math.min(1, Math.max(0, (now - t0 - 1200) / 1500)) + (animate ? 0 : 0); if (!animate) pts.rotation.y = .45;
        ren.render(scn, cam); if (animate) raf = requestAnimationFrame(frame);
      };
      cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    };
    s.onPlay(() => mount(true)); s.onStill(() => mount(false));
    s.onLeave(() => { cancelAnimationFrame(raf); if (r3) { r3.ren.dispose(); r3.ren.forceContextLoss?.(); r3.ren.domElement.remove(); r3 = null; } });
    chip(s, 'Depth Anything V2 · 점 24,576개 (실제 결과를 줄인 것)', 'aisoft', 760, 985, 3400);
    return s;
  },

  // ---------- QEM: 모서리 하나 접기(코드 원리) ----------
  collapse(root) {
    const s = scene(root), el = s.el;
    title(s, '03 · 코드 원리', '면 줄이기 = <em>모서리 하나</em>씩 접기', null, { size: 68 });
    print(s, 'media/dev/r-model.webp', 1240, 270, 560, 400, { rot: 1, cap: '이 접기를 반복한 이번 실행의 실제 결과 · 삼각형 900개', at: 200, fit: 'contain', bg: '#fff' });
    // 작은 메시: 가운데 점 + 둘레 6개 + 바깥 6개
    const C0 = [560, 600], P = [C0];
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .2; P.push([C0[0] + Math.cos(a) * 170, C0[1] + Math.sin(a) * 150]); }
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .72; P.push([C0[0] + Math.cos(a) * 360, C0[1] + Math.sin(a) * 300]); }
    let T = []; for (let i = 0; i < 6; i++) { const a = 1 + i, b = 1 + (i + 1) % 6, o = 7 + i; T.push([0, a, b], [a, o, b]); if (true) T.push([b, o, 7 + (i + 1) % 6]); }
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 1920 1080'); Object.assign(svg.style, { position: 'absolute', left: 0, top: 0, width: '1920px', height: '1080px' }); el.appendChild(svg);
    const cnt = h(el, 'big', { left: '140px', top: '275px', fontSize: '44px' }, ''); s.fade(cnt, 400);
    const step = h(el, 'big', { left: '140px', top: '960px', fontSize: '34px', color: 'var(--fox)' }, ''); s.fade(step, 600);
    let V, alive, hot = null;
    const draw = () => {
      svg.innerHTML = '';
      T.forEach((t, i) => { if (!alive[i]) return; const p = document.createElementNS(svg.namespaceURI, 'polygon'); p.setAttribute('points', t.map(k => V[k].join(',')).join(' ')); p.setAttribute('fill', ['#F6D9C4', '#E2EFEA', '#E5ECFA'][i % 3]); p.setAttribute('stroke', '#16201D'); p.setAttribute('stroke-width', 3); p.setAttribute('stroke-linejoin', 'round'); svg.appendChild(p); });
      if (hot) { const l = document.createElementNS(svg.namespaceURI, 'line'); const [a, b] = hot; Object.entries({ x1: V[a][0], y1: V[a][1], x2: V[b][0], y2: V[b][1], stroke: '#E0742C', 'stroke-width': 12, 'stroke-linecap': 'round' }).forEach(([k, v]) => l.setAttribute(k, v)); svg.appendChild(l); }
      V.forEach((v, i) => { if (!used(i)) return; const c = document.createElementNS(svg.namespaceURI, 'circle'); Object.entries({ cx: v[0], cy: v[1], r: 9, fill: '#16201D' }).forEach(([k, val]) => c.setAttribute(k, val)); svg.appendChild(c); });
      cnt.innerHTML = `삼각형 <span class="tf">${alive.filter(Boolean).length}</span>개`;
    };
    const used = i => T.some((t, j) => alive[j] && t.includes(i));
    const reset = () => { V = P.map(p => [...p]); alive = T.map(() => true); hot = null; step.textContent = ''; draw(); };
    // 접을 모서리(b를 a로): 가운데 근처의 짧은 모서리부터
    const plan = [[1, 2], [4, 5], [0, 3]];
    let tok = 0;
    const collapse = (a, b, t0) => {
      const my = tok;
      s.after(t0, () => { if (my !== tok) return; hot = [a, b]; step.textContent = '① 제일 싼 모서리 고르기'; draw(); });
      const from = [...P[b]];
      for (let f = 1; f <= 20; f++) s.after(t0 + 900 + f * 35, () => { if (my !== tok) return; const k = f / 20; V[b] = [from[0] + (V[a][0] - from[0]) * k, from[1] + (V[a][1] - from[1]) * k]; if (f === 1) step.textContent = '② 점 b를 점 a로 합치기'; draw(); });
      s.after(t0 + 1800, () => { if (my !== tok) return; T = T.map(t => t.map(k => (k === b ? a : k))); alive = alive.map((al, i) => al && new Set(T[i]).size === 3); hot = null; step.textContent = '③ 납작해진 삼각형 지우기'; draw(); });
    };
    const T0 = T.map(t => [...t]);
    const snap = (a, b) => { V[b] = [...V[a]]; T = T.map(t => t.map(k => (k === b ? a : k))); alive = alive.map((al, i) => al && new Set(T[i]).size === 3); };
    stepper(s, (i, anim) => {
      tok++; T = T0.map(t => [...t]); reset();
      for (let j = 0; j < i; j++) snap(...plan[j]);
      if (i >= 0 && anim) collapse(...plan[i], 0); else if (i >= 0) { snap(...plan[i]); step.textContent = '③ 납작해진 삼각형 지우기'; }
      draw();
    }, [2600, 2600, 2600], { still: -1 });
    code(s, 1080, 800, 760, { file: 'native/simplify.c  80 · 129 (줄바꿈만 정리)', size: 18, nums: false, lines: ['qsort(edges,count,sizeof(*edges),by_cost);', 'if(t->v[0]==t->v[1]||t->v[1]==t->v[2]||t->v[2]==t->v[0])', '    {dead[ti]=1;removed++;}'], hl: [0, 1], at: 1200 });
    return s;
  },

  // ---------- 6방향 그림자 비교(실제 계산) ----------
  iou6(root) {
    const s = scene(root), el = s.el;
    title(s, '03 · 코드 원리', '6방향 <em>그림자</em>로 닮은 정도를 잰다', null, { size: 68 });
    const bigC = document.createElement('canvas'); bigC.width = bigC.height = 128;
    Object.assign(bigC.style, { position: 'absolute', left: '140px', top: '285px', width: '400px', height: '400px', borderRadius: '16px', background: '#fff', imageRendering: 'pixelated', boxShadow: '0 12px 26px rgba(40,35,25,.12)' });
    el.appendChild(bigC); s.pop(bigC, 300, { s: .9 });
    const bigL = h(el, '', { position: 'absolute', left: '570px', top: '300px', width: '260px', font: '800 26px/1.55 var(--font)' }, ''); s.fade(bigL, 900);
    const legend = h(el, '', { position: 'absolute', left: '140px', top: '700px', fontSize: '26px', fontWeight: '800', lineHeight: '1.9' }, '<span style="color:#E0742C">■</span> 원본에만 있는 부분<br><span style="color:#13695A">■</span> 줄인 모델에만 있는 부분<br><span style="color:#16201D">■</span> 겹친 부분');
    s.rise(legend, 800);
    s.rise(h(el, 'lab', { left: '140px', top: '880px', fontSize: '24px', whiteSpace: 'normal', width: '640px' }, '닮은 정도(IoU) = 겹친 부분 ÷ 둘 중 하나라도 있는 부분<br>여섯 방향 중 <b>가장 낮은 값</b>이 0.94 이상이어야 통과'), 1000);
    const names = ['앞', '뒤', '왼쪽', '오른쪽', '위', '아래'], cvs = [], labs = [];
    names.forEach((n, i) => {
      const x = 860 + (i % 3) * 330, y = 280 + Math.floor(i / 3) * 330;
      const c = document.createElement('canvas'); c.width = c.height = 128; Object.assign(c.style, { position: 'absolute', left: px(x), top: px(y), width: '280px', height: '280px', borderRadius: '14px', background: '#fff', imageRendering: 'pixelated', boxShadow: '0 10px 24px rgba(40,35,25,.10)' });
      el.appendChild(c); cvs.push(c); s.pop(c, 400 + i * 120, { s: .85 });
      labs.push(h(el, '', { position: 'absolute', left: px(x + 12), top: px(y + 8), font: '800 22px var(--font)', zIndex: 2 }, n));
    });
    const res = h(el, 'big', { left: '860px', top: '950px', fontSize: '40px' }, ''); s.fade(res, 1600);
    const L = [['fox_s1200', '1,200면', .959012], ['fox_s300', '300면', .867196]];
    let ctx = null;
    const run = async i => {
      const THREE = await import('three'), { GLTFLoader } = await import('../vendor/three/jsm/loaders/GLTFLoader.js');
      if (!ctx) {
        const ren = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); ren.setSize(128, 128, false); ren.setPixelRatio(1);
        const load = u => new GLTFLoader().loadAsync(u).then(g => g.scene);
        ctx = { THREE, ren, load, cache: {} };
      }
      const { ren, load, cache } = ctx;
      const get = async n => cache[n] || (cache[n] = await load(`media/models/${n}.glb`));
      const [A, B] = await Promise.all([get('fox-3000'), get(L[i][0])]);
      const white = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
      const box = new THREE.Box3().setFromObject(A), c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2;
      const dirs = [[0, 0, 1], [0, 0, -1], [-1, 0, 0], [1, 0, 0], [0, 1, 0], [0, -1, 0]];
      const mask = (obj, d) => {
        const scn = new THREE.Scene(); const o = obj.clone(true); o.traverse(m => { if (m.isMesh) m.material = white; }); scn.add(o);
        const cam = new THREE.OrthographicCamera(-r, r, r, -r, .01, r * 4); cam.position.set(c.x + d[0] * r * 2, c.y + d[1] * r * 2, c.z + d[2] * r * 2); cam.up.set(0, Math.abs(d[1]) ? 0 : 1, Math.abs(d[1]) ? 1 : 0); cam.lookAt(c);
        ren.setClearColor(0x000000, 1); ren.render(scn, cam);
        const gl = ren.getContext(), px8 = new Uint8Array(128 * 128 * 4); gl.readPixels(0, 0, 128, 128, gl.RGBA, gl.UNSIGNED_BYTE, px8); return px8;
      };
      let minIoU = 1;
      dirs.forEach((d, j) => {
        const a = mask(A, d), b = mask(B, d), g = cvs[j].getContext('2d'), out = g.createImageData(128, 128);
        let inter = 0, uni = 0;
        for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
          const si = ((127 - y) * 128 + x) * 4, di = (y * 128 + x) * 4, ia = a[si] > 127, ib = b[si] > 127;
          if (ia || ib) uni++; if (ia && ib) inter++;
          const col = ia && ib ? [22, 32, 29] : ia ? [224, 116, 44] : ib ? [19, 105, 90] : [255, 255, 255];
          out.data[di] = col[0]; out.data[di + 1] = col[1]; out.data[di + 2] = col[2]; out.data[di + 3] = 255;
        }
        g.putImageData(out, 0, 0);
        const iou = uni ? inter / uni : 1; minIoU = Math.min(minIoU, iou);
        if (j === 0) { bigC.getContext('2d').putImageData(out, 0, 0); bigL.innerHTML = `「앞」 크게 보기<br><span class="tm" style="font-size:22px">128 × 128칸</span><br>겹친 칸 <b>${inter.toLocaleString('ko-KR')}</b><br>÷ 칠해진 칸 <b>${uni.toLocaleString('ko-KR')}</b><br>= <b class="${iou >= .94 ? 'tc' : 'tf'}">${iou.toFixed(3)}</b>`; }   // 기준(0.94) 미달이면 주황
        labs[j].innerHTML = `${names[j]} <span style="color:${iou >= .94 ? 'var(--c)' : 'var(--warn)'}">${iou.toFixed(3)}</span>`;
      });
      res.innerHTML = `원본 3,000면 vs <span class="tf">${L[i][1]}</span> · 가장 낮은 값 <span style="color:${minIoU >= .94 ? 'var(--c)' : 'var(--warn)'}">${minIoU.toFixed(3)}</span> <span class="tm" style="font-size:24px">(C 프로그램: ${L[i][2].toFixed(3)})</span>`;
    };
    stepper(s, i => run(i + 1), [2800], { still: -1 });   // 처음 = 1,200면, 다음 = 300면
    s.onLeave(() => { if (ctx) { ctx.ren.dispose(); ctx.ren.forceContextLoss?.(); ctx = null; } });
    return s;
  },
};
