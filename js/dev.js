// 7차: 「그림·캐릭터로만 꾸민 장」을 실제 개발 자료로 다시 만든 장면.
// 자료: 레포 HighDpsHotCat/aaanimal-studio(main 995fb71)의 원문 줄 · 이 Mac 실제 실행 결과 폴더
//       (~/Documents/AAAnimal Studio/20261130-190144-9a9a51f4)의 실제 파일 크기·첫 바이트 · native-tests 재실행 출력.
// 3D 그림(media/dev/r-*.webp)은 실제 GLB·FMS1 파일을 그대로 렌더한 것, 노트북 테두리만 gpt-image(v7-macbook).
import { h, img, px, scene, title, code, hlC, ART, APP, pageOf, fox3d, divider, spotlight } from './kit.js';
import { stepper, instant } from './process.js';

const RUN = await fetch('data/run.json').then(r => (r.ok ? r.json() : null)).catch(() => null);
const DEV = n => `media/dev/${n}.webp`;
const MODEL = n => `media/models/${n}.glb`;
const NS = 'http://www.w3.org/2000/svg';
const swapIn = n => n.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' });

// 등장 움직임은 바깥 상자에, 강조(class 'on')는 안쪽 카드에 — 같은 요소면 WAAPI fill 때문에 transform이 안 먹는다
function wcard(s, x, y, w, hh, html, at, cls = '') {
  const o = h(s.el, '', { position: 'absolute', left: px(x), top: px(y), width: px(w) });
  s.rise(o, at, { dy: 30 });
  return h(o, 'dcard ' + cls, { height: hh ? px(hh) : null }, html);
}
const hl = (list, i) => list.forEach((c, k) => c.classList.toggle('on', k === i));
const hlRows = (c, list) => c._rows.forEach((r, i) => r.classList.toggle('hl', list.includes(i)));
const capLine = (s, y = 960) => { const c = h(s.el, 'big', { left: '140px', top: px(y), fontSize: '32px', whiteSpace: 'normal', width: '1640px', lineHeight: '1.3' }, ''); s.rise(c, 500); return c; };
const setCap = (c, html, anim) => { c.innerHTML = html; if (anim) swapIn(c); };
// 실제 바이트: 4개씩 묶어 색(이름표 · 숫자 · 숫자)
const hex = (str, cls = ['m', 'h', 'h']) => `<span class="hx">${str.split(' ').map((b, i) => `<i class="${cls[Math.floor(i / 4)] || ''}">${b}</i>`).join('')}</span>`;
// 줄 번호가 띄엄띄엄인 코드 카드: lines = [[번호, 코드], …]
function codeN(s, x, y, w, lines, o) {
  const c = code(s, x, y, w, { ...o, lines: lines.map(l => l[1]) });
  c._rows.forEach((r, i) => (r.dataset.n = lines[i][0]));
  return c;
}
// 노트북 테두리(gpt-image) 안에 실제 화면(캡처·영상)을 끼운다. 화면 자리: 1600×900 중 (262,63)–(1337,738)
function laptop(s, x, y, w, src, o = {}) {
  const box = h(s.el, '', { position: 'absolute', left: px(x), top: px(y), width: px(w), height: px(w * 900 / 1600) });
  img(box, ART('v7-macbook'), '', { position: 'absolute', inset: '0', width: '100%', mixBlendMode: 'multiply' });
  const scr = h(box, '', { position: 'absolute', left: (262 / 16) + '%', top: (63 / 9) + '%', width: (1076 / 16) + '%', height: (676 / 9) + '%', background: '#0D0D0D', overflow: 'hidden' });
  if (o.video) {
    const v = document.createElement('video');
    Object.assign(v, { src, muted: true, loop: true, playsInline: true, preload: 'auto' });
    Object.assign(v.style, { width: '100%', height: '100%', objectFit: 'contain', display: 'block' });
    scr.appendChild(v); s.onPlay(() => { v.currentTime = 0; v.play().catch(() => {}); }); s.onLeave(() => v.pause());
  } else img(scr, src, '', { width: '100%', height: '100%', objectFit: 'contain', display: 'block' });
  s.rise(box, o.at ?? 200, { dy: 40 });
  return box;
}
// 화살표 층(SVG): 단계마다 켜는 경로
function arrows(s) {
  const v = document.createElementNS(NS, 'svg'); v.setAttribute('class', 'wires'); v.setAttribute('viewBox', '0 0 1920 1080');
  v.innerHTML = '<defs><marker id="dvh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#B8B0A0"/></marker><marker id="dvo" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#E0742C"/></marker></defs>';
  s.el.appendChild(v); s.fade(v, 500, 400);
  return (d, both) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', 'aw'); p.setAttribute('marker-end', 'url(#dvh)'); if (both) p.setAttribute('marker-start', 'url(#dvh)'); v.appendChild(p); return p; };
}
const lit = (p, on) => { p.classList.toggle('on', on); const m = on ? 'url(#dvo)' : 'url(#dvh)'; p.setAttribute('marker-end', m); if (p.hasAttribute('marker-start')) p.setAttribute('marker-start', m); };

// 장 구분: 왼쪽 번호·이름·결론, 오른쪽 그 장의 실제 자료
const divv = (no, name, right) => root => { const s = scene(root); divider(s, no, name, ''); right(s); return s; };
const prt = (s, x, y, w, hh, src, capTxt, at, o = {}) => {
  const c = h(s.el, 'print', { left: px(x), top: px(y), width: px(w), rotate: (o.rot || 0) + 'deg' });
  img(c, src, '', { width: '100%', height: px(hh), objectFit: o.fit || 'cover', background: o.bg || '#fff' });
  if (capTxt) h(c, 'cap', {}, capTxt);
  s.rise(c, at, { dy: 30 });
  return c;
};

export const DEV_SCENES = {
  // ---------- 결론부터: 세 줄(실제 사진 · 실제 줄 수 · 실제 호출 순서) ----------
  summary(root) {
    const s = scene(root);
    title(s, '결론부터', '이 프로젝트를 <em>세 줄</em>로', null, { size: 76 });
    const X = [140, 700, 1260], W = 520, Y = 290, H = 640;
    const c1 = wcard(s, X[0], Y, W, H, `<div class="sk"><span class="no">1</span>무엇을</div>
      <div class="spair"><figure><img src="media/real/red-fox.jpg"><figcaption>넣은 사진</figcaption></figure><b>→</b><figure><img src="${DEV('r-model')}" class="fit"><figcaption>앱이 만든 3D</figcaption></figure></div>
      <div class="sb">사진 1장 → <em>3D 동물</em></div><div class="sd">돌려 보고 GLB · STL · STEP · 3MF<br>4가지 파일로 저장하는 맥 앱</div>`, 250);
    const L = [['C', 3671, 'c'], ['Python', 600, 'ai'], ['Obj-C', 171, 'gr']], T = 4442;
    const c2 = wcard(s, X[1], Y, W, H, `<div class="sk"><span class="no">2</span>누가</div>
      <div class="sbars">${L.map(([n, v, c]) => `<div><span>${n}</span><u><i class="${c}" style="width:${(v / T * 100).toFixed(1)}%"></i></u><b>${v.toLocaleString('ko-KR')}줄</b></div>`).join('')}<small>실제 저장소 코드 줄 수 · C가 약 83%</small></div>
      <div class="sb">C가 <em>지휘</em>, AI는 계산만</div><div class="sd">C: 순서 · 사진 정리 · 모양 다듬기 · 저장<br>Python: AI 모델 실행(3D 추측 · 종 판별)</div>`, 400);
    const CH = [['fs_generate()', 'pipeline.c'], ['├ photo_load()', 'image.c'], ['├ photo_prepare()', 'image.c'], ['├ fs_python("infer")', 'platform.c'], ['├ mesh_form_model()', 'form.c'], ['└ mesh_export()', 'export.c']];
    const c3 = wcard(s, X[2], Y, W, H, `<div class="sk"><span class="no">3</span>어떻게</div>
      <div class="schain">${CH.map(([a, b], i) => `<div style="padding-left:${i ? 18 : 0}px"><span>${a}</span><small>${b}</small></div>`).join('')}</div>
      <div class="sb">C 파일 20개가 <em>한 가지씩</em></div><div class="sd">지휘 함수 하나(fs_generate)가<br>다른 파일의 함수를 순서대로 부른다</div>`, 550);
    const vis = [c1.querySelector('.spair'), c2.querySelector('.sbars'), c3.querySelector('.schain')];
    stepper(s, (i, anim) => { hl([c1, c2, c3], i); if (anim && i >= 0) spotlight(s, vis[i], { hold: 1700 }); }, [3800, 3800, 4000], { start: 1600, still: -1 });
    return s;
  },

  // ---------- 목차: 장마다 결론 + 그 장의 실제 자료 미리보기 ----------
  toc(root) {
    const s = scene(root), el = s.el;
    title(s, null, '목차', null, { size: 96, y: 100 });
    const L = [['01', '기획', '사진 1장 → 3D 동물 맥 앱 · 만들기 전에 6가지를 정했다'], ['02', '구조', 'C가 순서를 지휘하고, AI는 계산만 한다'], ['03', 'C 핵심', '사진 정리 · 모양 다듬기 · 면 줄이기 · 저장은 C가 한다'], ['04', '결과', 'AI 원본 삼각형 68,844개 → C가 900개로 정리한 3D 여우'], ['05', '코드 쉽게 보기', '파일 20개가 한 가지씩, 함수 하나가 지휘한다'], ['06', '마무리', '가려진 곳은 추측 — 한계와 다음 단계']];
    L.forEach(([n, t, c], i) => {
      const y = 245 + i * 124;
      const r = h(el, '', { position: 'absolute', left: '140px', top: px(y), whiteSpace: 'nowrap' }, `<div style="display:flex;align-items:baseline;gap:34px"><b style="font-size:54px;font-weight:900;letter-spacing:-.04em;width:96px;color:var(--c)">${n}</b><span style="font-size:52px;font-weight:800;letter-spacing:-.04em">${t}</span></div><div style="margin:2px 0 0 130px;font-size:26px;font-weight:700;color:#4A5550">${c}</div>`);
      s.custom(r, [{ opacity: 0, transform: 'translateX(-30px)' }, { opacity: 1, transform: 'none' }], 250 + i * 130, 550);
      h(el, '', { position: 'absolute', left: '140px', top: px(y + 112), width: '960px', borderTop: '1px dashed #C9C2B2' });
    });
    const T = [
      `<img src="${APP('app_done')}">`,
      `<div class="tmini">${hex('46 52 47 31 e7 03 00 00 e7 03 00 00')}<p>C ↔ Python 파일의 이름표</p></div>`,
      `<img src="${DEV('prep-ref')}">`,
      `<img src="${DEV('r-model')}" class="fit">`,
      `<div class="tmini code">${hlC('if(!photo_prepare(&cutout,')}<br>${hlC('    &normalized,job->error))')}<br>${hlC('  goto done;')}</div>`,
      `<img src="${DEV('r-original-back')}" class="fit">`,
    ];
    const th = T.map((html, i) => s.pop(h(el, 'tthumb', { left: px(1180 + (i % 2) * 310), top: px(250 + Math.floor(i / 2) * 248) }, `${html}<span class="no">${i + 1}</span>`), 300 + i * 130, { s: .85 }));
    const TC = ['01 기획 — 실제 앱 화면', '02 구조 — C ↔ Python 파일의 이름표', '03 C 핵심 — C가 정리한 실제 사진 파일', '04 결과 — 삼각형 900개 3D', '05 코드 — 실패하면 goto done', '06 마무리 — 뒷면은 추측'];
    stepper(s, (i, anim) => { if (anim && i >= 0) spotlight(s, th[i], { hold: 1500, cap: TC[i] }); }, th.map(() => 2900), { start: 2600, still: -1 });
    return s;
  },

  // ---------- 장 구분: 오른쪽에 그 장의 실제 자료 ----------
  div1: divv('01', '기획', s => {
    laptop(s, 1000, 250, 840, APP('app_done'), { at: 300 });
    s.rise(h(s.el, 'lab', { left: '1180px', top: '745px', fontSize: '24px' }, '실제 앱 화면 · 이 Mac에서 실행'), 700);
  }),
  div2: divv('02', '구조', s => {
    prt(s, 1010, 250, 330, 330, DEV('prep-ref'), 'C가 쓴 사진 파일 · <b>FRG1</b>', 300, { rot: -2 });
    prt(s, 1460, 250, 330, 330, DEV('r-shape1'), 'Python이 돌려준 3D · <b>FMS1</b>', 600, { rot: 2, fit: 'contain' });
    s.rise(h(s.el, 'big', { left: '1360px', top: '380px', fontSize: '64px', color: 'var(--fox)' }, '⇄'), 450);
    s.rise(h(s.el, 'status cmd', { left: '1010px', top: '690px' }, 'python triposr_bridge.py infer --input … --output …'), 800);
  }),
  div3: divv('03', 'C 핵심', s => {
    const c = prt(s, 1100, 180, 560, 560, DEV('prep-ref'), 'C가 칸(픽셀)마다 다룬 실제 사진 파일 · 999 × 999', 300, { rot: 1.5 });
    h(c, 'pxgrid', { top: '14px', left: '14px', width: '560px', height: '560px' });
  }),
  div4: divv('04', '결과', s => {
    const fr = h(s.el, 'print', { left: '1060px', top: '170px', width: '700px', height: '600px', rotate: '1deg' }); s.rise(fr, 200);
    fox3d(s, MODEL('run-model'), 1074, 184, 672, 520, { at: 300, yaw: -0.6, spin: .5, flat: true });
    h(fr, 'cap', { position: 'absolute', left: '18px', bottom: '12px' }, '이번 실행의 최종 결과 · 삼각형 900개 (직접 돌려 보기)');
  }),
  div5: divv('05', '코드 쉽게 보기', s => {
    codeN(s, 1000, 190, 800, [[25, 'if(… !photo_load(job->input,&photo,job->error) …)goto done;'], [28, 'if(!fs_python(job,L"segment",input,mask,log) …)goto done;'], [31, 'if(!references_collect(job,directory,input))goto done;'], [33, 'if(… !photo_prepare(&cutout,&normalized,job->error) …)goto done;'], [34, 'if(!fs_python(job,L"infer",prepared,raw,log) …)goto done;']], { file: 'native/pipeline.c · fs_generate (일부)', size: 18, at: 300, hl: [3] });
  }),

  // ---------- 기획: 정한 6가지 → 코드에 남은 실제 흔적 ----------
  plan(root) {
    const s = scene(root);
    title(s, '01 · 기획', '만들기 전에 정한 <em>6가지</em>', null, { size: 76 });
    const P = [
      ['입력과 출력', '사진 1장을 받아 → 결과 폴더에 3D 파일', 'wchar_t root[FS_PATH], input[FS_PATH], output[FS_PATH], result[FS_PATH];', 'native/fauna.h : 40'],
      ['역할 나누기', 'C = native/ 20개 파일 · AI = Python 프로그램 1개(모드 7가지)', 'choices=["segment", "infer", "infer-batch", "classify", "analyse", "context", "depth"]', 'ai/triposr_bridge.py : 238'],
      ['주고받을 약속', '파일 맨 앞 12바이트 = 이름표 4글자 + 너비 + 높이', 'FRG1: <4sII followed by width*height*4 RGBA bytes.', 'ai/triposr_bridge.py : 3'],
      ['처리 순서', '함수 하나가 차례로 부르고, 실패하면 바로 정리', 'if(!fs_python(job,L"infer",prepared,raw,log)||…)goto done;', 'native/pipeline.c : 34'],
      ['품질 검사', '그림자 겹침 0.94 이상 · 깊이 차이 0.05 이하면 통과', 'if(j->quality.silhouette_iou>=.94&&j->quality.depth_rmse<=.05)break;', 'native/style.c : 392'],
      ['보여 주고 저장', '저장 형식 4가지를 1 · 2 · 4 · 8 비트로 골라 저장', 'enum { EXPORT_GLB=1, EXPORT_STL=2, EXPORT_STEP=4, EXPORT_3MF=8, EXPORT_ALL=15 };', 'native/fauna.h : 37'],
    ];
    const cards = P.map(([a, b, c, f], i) => wcard(s, 140 + (i % 2) * 840, 285 + Math.floor(i / 2) * 230, 800, 206,
      `<div class="pt"><span class="no">${i + 1}</span>${a}<small>${f}</small></div><div class="ps">${b}</div><div class="pcode">${hlC(c)}</div>`, 250 + i * 110));
    stepper(s, i => hl(cards, i), [2600, 2600, 2600, 2600, 2600, 3000], { start: 1600, still: -1 });
    return s;
  },

  // ---------- 구조: 실제 구성도(화면 · C 코어 · Python · 인터넷 · 결과 폴더) ----------
  arch(root) {
    const s = scene(root), el = s.el;
    title(s, '02 · 구조', 'C가 <em>지휘</em>하고, AI는 <em>계산만</em> 한다', null, { size: 76 });
    const box = (x, y, w, hh, cls, head, body, at) => { const o = h(el, '', { position: 'absolute', left: px(x), top: px(y), width: px(w) }); s.rise(o, at, { dy: 30 }); return h(o, 'abox ' + cls, { height: px(hh) }, `<div class="ah">${head}</div>${body}`); };
    const A = box(140, 330, 330, 440, 'gr', '화면 <small>Objective-C</small>', `<p class="af">macos/App.m</p><p>171줄 · 창 · 버튼 · SceneKit 3D 보기</p><img src="${APP('app_done')}">`, 250);
    const files = ['pipeline.c', 'image.c', 'platform.c', 'references.c', 'mesh.c', 'shape.c', 'observed.c', 'volume.c', 'form.c', 'style.c', 'simplify.c', 'export.c'];
    const B = box(620, 290, 580, 560, 'c', 'C 코어 <small>native/</small>', `<p class="af">C 파일 20개 · 3,671줄 → libaaanimal_core.a</p><div class="afiles">${files.map((f, i) => `<span class="${i ? '' : 'lf'}">${f}${i ? '' : ' · 지휘'}</span>`).join('')}<span class="more">외 8개</span></div>`, 400);
    const P = box(1370, 280, 410, 250, 'ai', 'Python <small>ai/triposr_bridge.py</small>', '<p>모드 7가지: segment · infer · infer-batch · classify · analyse · context · depth</p><p class="am">TripoSR · U²-Net · BioCLIP · CLIP · BLIP · Depth Anything V2 · RTMPose</p>', 550);
    const N = box(1370, 555, 410, 160, 'gr', '인터넷 <small>HTTPS · libcurl</small>', '<p class="am">Wikidata · Wikimedia Commons · GBIF · iNaturalist</p>', 650);
    const F = box(1370, 740, 410, 150, 'gr', '결과 폴더 <small>fwrite</small>', '<p class="af">model.glb · .stl · .step · .3mf</p>', 750);
    const ar = arrows(s);
    const pA = ar('M475,560 L612,560'), pP = ar('M1205,405 L1362,405', true), pN = ar('M1205,635 L1362,635'), pF = ar('M1205,815 L1362,815');
    const lab = (t, x, y, at) => s.rise(h(el, 'alab', { left: px(x), top: px(y) }, t), at);
    lab('fs_generate(j)<br>App.m:117', 478, 488, 900); lab('파일 FRG1 →<br>← FMS1', 1212, 336, 950); lab('사진 · 이름', 1212, 590, 1000); lab('저장', 1212, 770, 1050);
    const cap = capLine(s, 925);
    const steps = [
      [[A, B], [pA], '① 버튼을 누르면 화면 코드(App.m)가 C 함수 <b>fs_generate</b> 하나를 부른다'],
      [[B, P], [pP], '② AI 계산이 필요하면 C가 Python 프로그램을 따로 실행하고, 사진 · 3D를 <b>파일</b>로 주고받는다'],
      [[B, N], [pN], '③ 같은 종의 참고 사진과 이름은 C가 직접 인터넷에서 받아 온다'],
      [[B, F], [pF], '④ 마지막에 C가 결과를 4가지 파일로 저장한다'],
    ];
    const all = [A, B, P, N, F], paths = [pA, pP, pN, pF];
    stepper(s, (i, anim) => {
      all.forEach(b => b.classList.toggle('on', i >= 0 && steps[i][0].includes(b)));
      paths.forEach(p => lit(p, i >= 0 && steps[i][1].includes(p)));
      setCap(cap, i >= 0 ? steps[i][2] : '', anim && i >= 0);
    }, [3000, 3200, 2800, 2800], { start: 1600, still: 1 });
    return s;
  },

  // ---------- 9단계: 단계마다 실제 결과물 + 맡은 파일 ----------
  flow(root) {
    const s = scene(root);
    title(s, '02 · 처리 순서', '사진이 3D가 되는 <em>9단계</em>', null, { size: 72 });
    const tile = (b, sub, em) => `<div class="ftile"><b>${b}</b><span>${sub}</span>${em ? `<em>${em}</em>` : ''}</div>`;
    const S = [
      ['사진 읽기', 'c', 'image.c · photo_load', `<img src="media/real/red-fox.jpg">`],
      ['배경 지우기', 'ai', 'Python segment (U²-Net)', `<img src="media/pdf/cutout.png" class="fit chk">`],
      ['어떤 동물?', 'ai', 'Python classify (BioCLIP) → references.c', tile('붉은여우', 'Vulpes vulpes', '79.7%')],
      ['3D 만들기', 'ai', 'Python infer (TripoSR) → mesh.c', `<img src="${DEV('r-original')}" class="fit">`],
      ['색 맞추기', 'c', 'pipeline.c · 참고 사진 색 뒷면에 15%', `<img src="media/run/t-reference-0.jpg">`],
      ['깊이 보정', 'ai', 'Python depth → observed.c', `<img src="media/run/depth.jpg">`],
      ['머리 · 다리', 'ai', 'Python context (RTMPose) → shape.c · volume.c', `<img src="media/run/pose.jpg">`],
      ['면 줄이기', 'c', 'style.c · simplify.c → 900개', `<img src="${DEV('r-model')}" class="fit">`],
      ['저장', 'c', 'export.c · mesh.c', tile('model.glb', 'model.stl · model.step', 'model.3mf')],
    ];
    const cards = S.map(([t, who, f, th], i) => wcard(s, 140 + (i % 3) * 560, 280 + Math.floor(i / 3) * 228, 530, 206,
      `<div class="fth">${th}</div><div class="fbody"><div class="ft"><span class="no">${i + 1}</span>${t}</div><span class="who ${who}">${who === 'c' ? 'C가 직접' : 'AI → C'}</span><code>${f}</code></div>`, 250 + i * 90));
    stepper(s, (i, anim) => { hl(cards, i); if (anim && i >= 0) spotlight(s, cards[i].querySelector('.fth'), { hold: 1500, cap: `${i + 1} · ${S[i][0]} — ${S[i][2]}` }); }, S.map((_, i) => (i === 8 ? 3600 : 3200)), { start: 1400, still: -1 });
    return s;
  },

  // ---------- C ↔ Python: 실제 파일 세 개의 맨 앞 12바이트 ----------
  binary(root) {
    const s = scene(root), el = s.el;
    title(s, '03 · C ↔ Python', '<em>이름표 붙은 파일</em>로 주고받는다', null, { size: 72 });
    const R = [
      ['shape-1.rgba', '사진', '46 52 47 31 e7 03 00 00 e7 03 00 00', '<b>FRG1</b> · 너비 999 · 높이 999', '12 + 999 × 999 × 4 = <b>3,992,016</b> 바이트 ✓', DEV('prep-ref'), ''],
      ['shape-1.raw', '3D', '46 4d 53 31 0e b4 00 00 ec 67 01 00', '<b>FMS1</b> · 점 46,094 · 삼각형 92,140', '12 + 46,094 × 16 + 92,140 × 12 = <b>1,843,196</b> ✓', DEV('r-shape1'), 'fit'],
      ['observed-depth.bin', '깊이', '46 44 50 31 c0 03 00 00 80 02 00 00', '<b>FDP1</b> · 너비 960 · 높이 640', '12 + 960 × 640 × 4 = <b>2,457,612</b> 바이트 ✓', 'media/run/depth.jpg', ''],
    ];
    const rows = R.map(([f, k, b, d, m, th, fit], i) => wcard(s, 140, 280 + i * 158, 1640, 142,
      `<div class="bf"><code>${f}</code><span>${k} 파일 · 이번 실행 결과 폴더</span></div>${hex(b)}<div class="bd"><div>${d}</div><small>${m}</small></div><img src="${th}" class="${fit}">`, 250 + i * 150, 'brow'));
    s.rise(h(el, 'lab', { left: '640px', top: '760px', fontSize: '21px' }, '이름표 4바이트 · 숫자 4바이트 · 숫자 4바이트 — 숫자는 작은 자리부터 (e7 03 → 0x03e7 = 999)'), 900);
    codeN(s, 140, 805, 800, [[17, 'fwrite(header, 4, 3, f)==3 && fwrite(p->rgba, 1, n, f)==n;'], [25, 'if (fread(h,4,3,f)!=3 || h[0]!=0x31475246 ...) goto bad;']], { file: 'C · native/image.c  (쓰기 · 읽기)', size: 19, at: 1100 });
    codeN(s, 980, 805, 800, [[73, 'magic, width, height = struct.unpack("<4sII", stream.read(12))'], [74, 'if magic != b"FRG1" or not (0 < width <= 8192 ...):']], { file: 'Python · ai/triposr_bridge.py  (같은 12바이트를 읽는다)', size: 19, at: 1250 });
    stepper(s, (i, anim) => { hl(rows, i); if (anim && i >= 0) spotlight(s, rows[i].querySelector('img'), { hold: 1300, cap: `${R[i][0]} — ${R[i][3]}` }); }, [3200, 3200, 3400], { start: 1600, still: -1 });
    return s;
  },

  // ---------- 참고 사진: C가 보내는 실제 요청 ----------
  refs(root) {
    const s = scene(root);
    title(s, '03 · 인터넷 검색', '참고 사진도 <em>C가 직접</em> 찾아온다', null, { size: 72 });
    const S = [
      ['이름 확인', 'Wikidata', 'action=wbsearchentities&search=Vulpes vulpes', 'Q8332 · 붉은여우 · references.c:42'],
      ['사진 검색', 'Wikimedia Commons · GBIF · iNaturalist', 'generator=search&gsrnamespace=6&gsrsearch=…', 'references.c:71 · 104 · 121'],
      ['받고 기록', '12장 다운로드', '저자 · 라이선스 · 원본 주소를 함께 저장', 'references.json'],
      ['골라 쓰기', '4장만 사용', '자세 · 방향이 맞는 사진 → 뒷면 색 참고', `다음 장(${pageOf('refpick') || ''}장)`],
    ];
    const cards = S.map(([t, w, q, f], i) => wcard(s, 140, 285 + i * 168, 860, 150, `<div class="rt"><span class="no">${i + 1}</span>${t}<em>${w}</em></div><code>${q}</code><small>${f}</small>`, 250 + i * 140, 'rq'));
    (RUN?.refs || []).slice(0, 4).forEach((p, i) => prt(s, 1060 + (i % 2) * 370, 285 + Math.floor(i / 2) * 330, 340, 210, p.src, p.cap.split(' · ').join('<br><span class="tm" style="font-size:17px">') + '</span>', 900 + i * 140, { rot: [-2, 1.5, -1, 2][i] }));
    stepper(s, i => hl(cards, i), [2400, 2400, 2400, 2800], { start: 1600, still: -1 });
    return s;
  },

  // ---------- 모양 다듬기: 실제 원본 → 실제 보완본 ----------
  surface(root) {
    const s = scene(root);
    title(s, '03 · 모양 다듬기', 'AI는 <em>힌트</em>, 모양은 <em>C</em>가 만든다', null, { size: 72 });
    const P1 = prt(s, 140, 285, 330, 220, 'media/run/depth.jpg', '깊이 힌트 · Depth Anything', 200, { rot: -2 });
    const P2 = prt(s, 140, 600, 330, 220, 'media/run/pose.jpg', '관절 힌트 · RTMPose', 350, { rot: 1.5 });
    const P3 = prt(s, 560, 285, 520, 470, DEV('r-original'), `TripoSR 원본 · 사진과 겹침 <b>${(RUN?.observedBefore ?? .87).toFixed(2)}</b>`, 500, { fit: 'contain' });
    s.rise(h(s.el, 'big', { left: '1110px', top: '470px', fontSize: '72px', color: 'var(--fox)' }, '→'), 800);
    const P4 = prt(s, 1240, 285, 540, 470, DEV('r-completed'), `C가 보완한 뒤 · 겹침 <b>${(RUN?.observedAfter ?? .95).toFixed(2)}</b>`, 900, { fit: 'contain', rot: 1 });
    const SC = ['① 깊이 힌트: 밝을수록 가깝다', '② 관절 힌트: 머리 · 다리 위치', '③ TripoSR 원본 — 사진과 덜 겹친다', '④ C가 힌트로 이어 붙인 뒤'];
    stepper(s, (i, anim) => { if (anim && i >= 0) spotlight(s, [P1, P2, P3, P4][i], { hold: 1500, cap: SC[i] }); }, [2900, 2900, 2900, 3200], { start: 2600, still: -1 });
    codeN(s, 560, 830, 1220, [[43, 'if(fs_python(job,L"depth",depth_input,depth_path,log)){'], [45, '    if(!mesh_observed(job,&cutout,depth_path,&colored,&observed))goto done;'], [48, 'if(!references_volume(job,directory,&cutout,&colored,&observed))goto done;']], { file: 'native/pipeline.c · 힌트 받기(Python) → 표면 잇기(C, observed.c · shape.c)', size: 19, at: 1200, hl: [1, 2] });
    return s;
  },

  // ---------- 저장: 실제 파일 4개의 크기와 첫 바이트 ----------
  export(root) {
    const s = scene(root);
    title(s, '03 · 저장', '한 모델, <em>4가지 파일</em>', null, { size: 76 });
    const R = [
      ['GLB', 'model.glb', '123,240 B', hex('67 6c 54 46 02 00 00 00 68 e1 01 00'), '<b>glTF</b> · 버전 2 · 전체 길이 123,240', '색 있는 3D · 웹 · 뷰어', 'mesh_write_glb · mesh.c:148'],
      ['STL', 'model.stl', '45,084 B', '<span class="tx">AAAnimal Studio | millimetres | Z up | longest side 100 mm</span>', '머리말 80B + 삼각형 수 4B + <b>900 × 50B</b> = 45,084 ✓', '3D 프린터 · 모양만', 'mesh_write_stl · export.c:35'],
      ['STEP', 'model.step', '379,736 B', '<span class="tx">ISO-10303-21; HEADER; FILE_DESCRIPTION((\'AAAnimal Studio planar …</span>', '사람이 읽을 수 있는 <b>글자</b> 파일', 'CAD 설계 프로그램', 'mesh_write_step · export.c:62'],
      ['3MF', 'model.3mf', '180,600 B', hex('50 4b 03 04', ['m']), '<b>PK</b> = zip 압축 · 안에 3D/3dmodel.model', '색 있는 3D 인쇄', 'mesh_write_3mf · export.c:154'],
    ];
    const rows = R.map(([k, f, b, x, d, u, fn], i) => wcard(s, 140, 280 + i * 172, 1640, 152,
      `<span class="xk">${k}</span><div class="xf"><code>${f}</code><b>${b}</b></div><div class="xb">${x}<small>${d}</small></div><div class="xu"><b>${u}</b><code>${fn}</code></div>`, 250 + i * 150));
    stepper(s, i => hl(rows, i), [2400, 2600, 2400, 2600], { start: 1600, still: -1 });
    return s;
  },

  // ---------- 기계학습 수업: 개념 → 이 프로젝트의 실제 값 ----------
  ml(root) {
    const s = scene(root);
    title(s, '04 · 수업 연결', '기계학습 시간에 배운 <em>그대로</em>', null, { size: 76 });
    const R = [
      ['전처리', `<img src="${DEV('prep-ref')}">`, '동물만 잘라 회색 정사각형으로', 'C · image.c:56 photo_prepare'],
      ['유사도', '<div class="mtile"><b>79.7%</b><span>Vulpes vulpes</span></div>', 'BioCLIP 점수로 종 판별 → 붉은여우', '옛 학명 Canis vulpes 62.6% + 17.0% 합산'],
      ['사전학습 모델', `<img src="${DEV('r-original')}" class="fit">`, 'TripoSR(stabilityai)를 새로 학습하지 않고 사용', 'Python · ai/triposr_bridge.py'],
      ['추론', '<div class="mtile dark"><code>infer</code><span>CPU · 해상도 320</span></div>', '처음 보는 사진 → 삼각형 68,844개', '실제 실행 기록 inference.log'],
      ['평가 지표', `<div class="mtile"><b>${(RUN?.iou ?? .953).toFixed(3)}</b><span>IoU</span></div>`, `6방향 그림자 겹침 IoU · 깊이 RMSE ${(RUN?.rmse ?? .03).toFixed(3)}`, '0.94 이상이어야 통과 · style.c:392'],
    ];
    const rows = R.map(([a, th, b, c], i) => wcard(s, 140, 280 + i * 136, 1640, 120, `<span class="chip soft">${a}</span><span class="ma">→</span><div class="mth">${th}</div><div class="mb"><b>${b}</b><small>${c}</small></div>`, 250 + i * 130));
    stepper(s, (i, anim) => { hl(rows, i); if (anim && i >= 0) spotlight(s, rows[i].querySelector('.mth'), { hold: 1300, cap: `${R[i][0]} — ${R[i][2]}` }); }, [3000, 3000, 3000, 3000, 3200], { start: 1600, still: -1 });
    return s;
  },

  // ---------- 오픈소스: 빌린 것(어디서 부르나) + 직접 만든 C(줄 수) ----------
  oss(root) {
    const s = scene(root), el = s.el;
    title(s, '04 · 오픈소스', '빌린 부품 + <em>직접 만든 C</em>', null, { size: 76 });
    const B = [['TripoSR', '사진 → 3D', 'triposr_bridge.py infer'], ['U²-Net (rembg)', '배경 지우기', 'triposr_bridge.py segment'], ['BioCLIP', '종 판별', 'classifier.py'], ['CLIP · BLIP', '방향 · 사진 설명', 'photo_context.py · bridge'], ['Depth Anything V2', '깊이', 'triposr_bridge.py depth'], ['RTMPose', '관절 17점', 'ai/animal_pose.py'], ['cJSON', 'JSON 읽기 (C)', 'vendor/'], ['cgltf', 'GLB 읽기 (C)', 'mesh.c'], ['libcurl', '인터넷 요청 (C)', 'http.inc']];
    s.rise(h(el, 'big', { left: '140px', top: '280px', fontSize: '30px', color: 'var(--ai)' }, '빌린 것 — 하는 일 — 부르는 코드'), 200);
    B.forEach(([n, d, f], i) => s.custom(h(el, 'orow', { left: '140px', top: px(330 + i * 70) }, `<b>${n}</b><span>${d}</span><code>${f}</code>`), [{ opacity: 0, transform: 'translateX(-24px)' }, { opacity: 1, transform: 'none' }], 300 + i * 90, 400));
    s.rise(h(el, 'big', { left: '1180px', top: '280px', fontSize: '30px', color: 'var(--c)' }, '직접 만든 C — 줄 수'), 300);
    const F = [['style.c', 402], ['tests.c', 378], ['references.c', 364], ['shape.c', 318], ['export.c', 252], ['detail.c', 244], ['volume.c', 241], ['simplify.c', 194], ['mesh.c', 183], ['pipeline.c', 150]];
    F.forEach(([n, v], i) => { const r = h(el, 'obar', { left: '1180px', top: px(334 + i * 58) }, `<code>${n}</code><u><i style="width:${v / 402 * 100}%"></i></u><b>${v}</b>`); s.custom(r, [{ opacity: 0 }, { opacity: 1 }], 500 + i * 80, 300); s.grow(r.querySelector('i'), 600 + i * 80, 500); });
    s.rise(h(el, 'lab', { left: '1180px', top: '930px', fontSize: '24px', color: 'var(--ink)' }, '외 10개 파일 · C 전체 <b>20개 · 3,671줄</b>'), 1400);
    return s;
  },

  // ---------- 05장 맨 앞: 설계 규칙 4가지(그림 대신 실제 코드 조각) ----------
  cdesign(root) {
    const s = scene(root);
    title(s, '05 · 코드 설계 한눈에', '코드 설계 <em>규칙 4가지</em>', null, { size: 72 });
    const R = [
      ['파일마다<br><em>한 가지 일</em>', '<div class="mfile"><span>image.c</span><i>사진</i><span>references.c</span><i>참고 사진</i><span>simplify.c</span><i>면 줄이기</i><span>export.c</span><i>저장</i></div>', ['ctree', 'cbuild']],
      ['함수 하나가<br><em>순서대로</em> 부른다', `<div class="mchain">${['fs_generate()', '→ photo_load()', '→ photo_prepare()', '→ fs_python("infer")', '→ …', '→ mesh_export()'].map(t => `<span>${t}</span>`).join('')}</div>`, ['ccall']],
      ['실패하면<br><em>한 곳</em>에서 정리', `<div class="mcode">${hlC('if(!photo_prepare(...))')}<br>${hlC('    goto done;')}<br>${hlC('...')}<br>${hlC('done:')}<br>${hlC('  photo_free(&photo);')}</div>`, ['cgoto']],
      ['AI와는<br><em>파일</em>로 주고받는다', `<div class="mhex">${hex('46 52 47 31 e7 03 00 00 e7 03 00 00')}<p>FRG1 · 999 · 999</p></div>`, ['cfile', 'ccancel']],
    ];
    const cards = R.map(([t, vis, pg], i) => {
      const n = pg.map(pageOf);
      return wcard(s, 140 + i * 418, 290, 390, 600, `<div class="rt"><span class="no">${i + 1}</span><span>${t}</span></div><div class="rv">${vis}</div><div class="pg">→ ${n.length > 1 ? `${n[0]}–${n[1]}` : n[0]}장에서 실제 코드</div>`, 250 + i * 140, 'rcard2');
    });
    stepper(s, i => hl(cards, i), [3000, 3000, 3000, 3400], { start: 1600, still: -1 });
    return s;
  },

  // ---------- 파일마다 맡은 일: 실제 줄 수 + 대표 함수 ----------
  cmap(root) {
    const s = scene(root);
    title(s, '05 · 설계 ① 파일 나누기', '파일마다 <em>맡은 일</em>이 있다', null, { size: 72 });
    const T = [['pipeline.c', 150, 'fs_generate()', '전체 순서(지휘)'], ['fauna.h', 128, 'Vertex · Triangle · Mesh', '공통 약속(구조체)'], ['image.c', 77, 'photo_prepare()', '사진 정리'], ['platform.c', 119, 'fs_python()', 'Python 실행 · 취소'],
      ['references.c', 364, 'references_collect()', '참고 사진 검색'], ['shape.c', 318, 'references_volume()', '머리 · 다리 보완'], ['simplify.c', 194, 'mesh_simplify()', '면 줄이기'], ['style.c', 402, 'mesh_form_surface()', '각진 스타일'],
      ['mesh.c', 183, 'mesh_read_raw()', '3D 읽기 · GLB 쓰기'], ['export.c', 252, 'mesh_export()', '파일 4가지 저장'], ['tests.c', 378, 'main()', '시험 20개'], ['App.m', 171, 'fs_generate(j) 호출', 'Mac 화면']];
    T.forEach(([f, n, fn, d], i) => wcard(s, 140 + (i % 4) * 415, 285 + Math.floor(i / 4) * 222, 395, 200,
      `<div class="mt"><code>${f}</code><small>${n}줄</small></div><div class="md">${d}</div><code class="mf">${fn}</code>`, 250 + i * 70, i === 0 ? 'on' : ''));
    return s;
  },

  // ---------- AI는 다른 프로그램: posix_spawn + pipe(실제 인자 · 실제 진행 문구) ----------
  cspawn(root) {
    const s = scene(root), el = s.el;
    title(s, '05 · 설계 ④ AI와 파일로', 'AI는 <em>다른 프로그램</em>에게 맡긴다', null, { size: 72 });
    const A = ['.venv/bin/python', '-X', 'utf8', '-u', 'ai/triposr_bridge.py', 'infer', '--input', 'prepared.rgba', '--output', 'mesh.raw', '--resolution', '320', 'NULL'];
    const args = h(el, 'argv', { left: '140px', top: '300px', width: '1640px' }, `<b>char *args[] =</b>${A.map((a, i) => `<span class="${[5, 7, 9].includes(i) ? 'k' : ''}"><i>${i}</i>${a}</span>`).join('')}`);
    s.rise(args, 250);
    const cBox = h(el, 'pbox c', { left: '140px', top: '470px', width: '520px', height: '330px' }, '<div class="ah">C 프로그램 <small>AAAnimal Studio</small></div><p><code>posix_spawn(&pid, p, …, args, environ)</code></p><p class="am">새 프로그램을 따로 실행 → 끝날 때까지 진행 문구를 읽는다</p>');
    const pBox = h(el, 'pbox ai', { left: '1260px', top: '470px', width: '520px', height: '330px' }, '<div class="ah">Python 프로그램 <small>pid 따로</small></div><p><code>triposr_bridge.py infer</code></p><p class="am">prepared.rgba(FRG1) 읽기 → TripoSR → mesh.raw(FMS1) 쓰기</p>');
    s.rise(cBox, 400); s.rise(pBox, 550);
    const pipe = h(el, 'pipeview', { left: '700px', top: '470px', width: '520px', height: '330px' }, '<div class="ph">← pipe(관) · 표준 출력 한 줄씩</div><div class="pl"></div>');
    s.rise(pipe, 700);
    const lines = pipe.querySelector('.pl');
    const LOG = ['TripoSR 준비 중 · CPU', 'TripoSR 입체 형상 추론 중 · 1/1', 'TripoSR 표면·색상 추출 중 · 해상도 320', 'TripoSR 완료 · 삼각형 68,844개'];
    codeN(s, 140, 840, 1640, [[111, 'char *args[]={p,"-X","utf8","-u",s,m,"--input",in,"--output",out,"--resolution",res,NULL};int pipefd[2];if(pipe(pipefd))return 0;'], [113, '… posix_spawnattr_setpgroup(&attr,0);pid_t pid;int code=posix_spawn(&pid,p,&actions,&attr,args,environ); …']], { file: 'native/platform.c · fs_python (일부) · 진행 문구는 inference.log와 앱 상태 줄에 그대로', size: 18, at: 900 });
    const show = (i, anim) => {
      const apply = () => {
        args.classList.toggle('on', i === 0);
        cBox.classList.toggle('on', i === 1); pBox.classList.toggle('on', i >= 1 && i <= 2);
        lines.innerHTML = i >= 2 ? LOG.map((t, k) => `<div style="${anim && i === 2 ? `animation:pl .3s ${k * .45}s both` : ''}">${t}</div>`).join('') : '';
        pipe.classList.toggle('on', i >= 2);
        if (i === 3) lines.insertAdjacentHTML('beforeend', '<div class="done">→ C가 mesh.raw를 읽는다 (mesh_read_raw)</div>');
      };
      i < 0 ? instant(el, apply) : apply();
    };
    stepper(s, show, [2400, 2400, 3400, 3000], { start: 1400, still: 3 });
    return s;
  },

  // ---------- 취소: 깃발 하나(실제 코드 3줄) ----------
  ccancel(root) {
    const s = scene(root), el = s.el;
    title(s, '05 · 설계 ④ AI와 파일로', '취소 버튼은 <em>깃발 하나</em>만 올린다', null, { size: 72 });
    const lanes = [['화면', 'c'], ['C 작업', ''], ['Python', 'ai']];
    lanes.forEach(([n, c], i) => { const y = 300 + i * 140; s.pop(h(el, 'chip ' + c, { left: '140px', top: px(y) }, n), 200 + i * 120, { s: .8 }); s.grow(h(el, '', { position: 'absolute', left: '400px', top: px(y + 30), width: '1380px', height: '8px', borderRadius: '4px', background: '#D5CFC1' }), 300 + i * 120, 700); });
    const ev = [[0, 520, '취소 클릭 → 깃발'], [1, 820, '틈틈이 확인 → 깃발 발견'], [2, 1120, 'SIGTERM: 그만해'], [2, 1500, '2초 지나면 SIGKILL']];
    ev.forEach(([lane, x, t], i) => {
      const y = 300 + lane * 140;
      s.pop(h(el, '', { position: 'absolute', left: px(x - 18), top: px(y + 16), width: '36px', height: '36px', borderRadius: '50%', background: ['var(--c)', 'var(--fox)', 'var(--ai)', '#B91C1C'][i], zIndex: 2 }), 1000 + i * 500);
      s.rise(h(el, 'lab', { left: px(x - 90), top: px(y + 62), fontSize: '24px', color: '#16201D' }, t), 1100 + i * 500);
    });
    codeN(s, 140, 730, 1640, [[73, 'void fs_cancel_set(FsCancel *c){if(c)atomic_store(&c->signaled,1);}'], [105, 'int fs_cancelled(Job *j){if(j->cancel&&fs_cancel_wait(j->cancel,0)==0){fs_error(j->error,L"생성을 취소했습니다.");return 1;}return 0;}'], [115, 'if(fs_cancelled(j)&&!cancelled){kill(-pid,SIGTERM);cancelled=1;deadline=fs_milliseconds()+2000;}'], [115, 'if(cancelled&&!ended&&fs_milliseconds()>deadline)kill(-pid,SIGKILL);']], { file: 'native/platform.c · 깃발 올리기(73) · 확인하기(105) · Python 끝내기(115) — fs_cancelled는 C 코드 곳곳에서 38번 불린다', size: 19, at: 2800, hl: [0, 1, 2, 3] });
    return s;
  },

  // ---------- C 문법이 쓰인 곳: 문법마다 움직이는 작은 그림 + 실제 코드 한 줄 ----------
  cgram(root) {
    const s = scene(root);
    title(s, '05 · C 문법이 쓰인 곳', '수업에서 배운 C 문법, <em>여기에</em> 썼다', null, { size: 72 });
    const V = [
      ['struct', '여러 값을 한 묶음으로', '<div class="gv g1"><div class="tb"><b>Triangle</b><span><i>v[0]</i>5</span><span><i>v[1]</i>9</span><span><i>v[2]</i>2</span></div></div>', 'typedef struct { uint32_t v[3]; } Triangle;', 'fauna.h:20', ['cstruct']],
      ['배열[번호]', '번호로 칸을 찾아간다', `<div class="gv g2"><em>v[0] = 5</em><div class="lks">${[0, 1, 2, 3, 4, 5, 6, 7].map(n => `<span class="${n === 5 ? 't' : ''}">${n}</span>`).join('')}</div><i class="ar"></i></div>`, 'm->vertices[ m->triangles[i].v[k] ]', 'export.c:42 (일부)', ['cindex']],
      ['malloc · free', '빌리고 돌려준다', `<div class="gv g3"><div class="cells">${Array.from({ length: 16 }, (_, i) => `<span class="${i >= 4 && i < 12 ? 'b' : ''}"></span>`).join('')}</div><b class="m1">malloc → 빌림</b><b class="m2">free → 돌려줌</b></div>`, 'd->vertices=malloc((size_t)s->vertex_count*sizeof(Vertex));', 'mesh.c:12', ['cmalloc']],
      ['for 안에 for', '줄(y)마다 칸(x)을 끝까지', `<div class="gv g4"><div class="gg">${Array.from({ length: 32 }, () => '<span></span>').join('')}</div><i class="cur"></i><small>바깥 for = 줄 · 안쪽 for = 칸</small></div>`, 'for(uint32_t y=0;y<p->height;y++)for(uint32_t x=0;x<p->width;x++)', 'image.c:60', ['cloop', 'cwalk']],
      ['for + break', '통과하면 바로 멈춘다', '<div class="gv g5"><span class="a">900</span><span>1,350</span><span>1,800</span><span>2,400</span><i class="ok">✓ 0.953</i><b class="bk">break →</b></div>', 'if(j->quality.silhouette_iou>=.94&&j->quality.depth_rmse<=.05)break;', 'style.c:392', ['cbudget']],
    ];
    const pos = [[140, 280], [700, 280], [1260, 280], [420, 640], [980, 640]];
    const cards = V.map(([k, t, vis, c, f, pg], i) => wcard(s, pos[i][0], pos[i][1], 520, 330,
      `<div class="gh"><span class="no">${i + 1}</span><code>${k}</code><b>${t}</b><small>${pg.map(pageOf).join(' · ')}장</small></div>${vis}<div class="gcode">${hlC(c)}<small>${f}</small></div>`, 250 + i * 120, 'gcard'));
    stepper(s, i => hl(cards, i), [2600, 2600, 2600, 2600, 3000], { start: 1600, still: -1 });
    return s;
  },

  // ---------- #include를 그림으로: 그 줄 자리에 fauna.h 내용이 붙어 들어간다 ----------
  vinclude(root) {
    const s = scene(root), el = s.el;
    title(s, '05 · 설계 ① 파일 나누기', '<em>#include</em> = 그 자리에 붙여 넣기', null, { size: 72 });
    const FA = [[1, '#ifndef FAUNA_H'], [2, '#define FAUNA_H'], [20, 'typedef struct { uint32_t v[3]; } Triangle;'], [22, 'typedef struct { unsigned char *rgba; uint32_t width, height; } Photo;'], [100, 'int photo_prepare(const Photo *source, Photo *out, wchar_t *error);'], [128, '#endif']];
    const ln = (n, c, cls = '') => `<div class="vl ${cls}"><i>${n}</i><span>${hlC(c)}</span></div>`;
    const fa = h(el, 'vi-pane', { left: '140px', top: '285px', width: '800px' }, `<div class="vh">native/fauna.h <small>함께 쓸 약속(선언)만 모아 둔 파일</small></div>${FA.map(([n, c], i) => ln(n, c, i === 3 || i === 4 ? 'key' : '')).join('')}`);
    s.rise(fa, 250);
    const ic = h(el, 'vi-pane', { left: '1000px', top: '285px', width: '780px' }, `<div class="vh">native/image.c <small>컴파일러가 실제로 읽는 모습</small></div>${ln(2, '#include "fauna.h"', 'incl')}<div class="vpaste"><div class="vtag">fauna.h에서 붙어 들어온 줄</div>${FA.map(([n, c], i) => ln(n, c, i === 3 || i === 4 ? 'key' : '')).join('')}</div>${ln(3, '#include <stdlib.h>')}${ln(4, '#include <string.h>')}${ln('…', '')}${ln(56, 'int photo_prepare(const Photo *p, Photo *out, wchar_t *error) {', 'def')}`);
    s.rise(ic, 400);
    const ok = h(el, 'vi-ok', { left: '1000px', top: '820px' }, '✓ 선언(fauna.h:100)과 정의(image.c:56)의 모양이 같다 — 컴파일러가 확인');
    const F19 = ['body.c', 'cli.c', 'detail.c', 'export.c', 'form.c', 'gbif.c', 'image.c', 'mesh.c', 'observed.c', 'pipeline.c', 'platform.c', 'platform_tests.c', 'references.c', 'shape.c', 'simplify.c', 'style.c', 'tests.c', 'volume.c', 'App.m'];
    const row = h(el, 'vi-19', { left: '140px', top: '700px', width: '800px' }, F19.map((f, i) => `<span style="transition-delay:${i * 45}ms">${f}</span>`).join(''));
    s.rise(row, 700);
    const cap = capLine(s, 950);
    const C = ['① image.c 2번째 줄 #include "fauna.h" — 「여기에 fauna.h를 넣어 줘」라는 뜻',
      '② 컴파일하기 전에 전처리기가 그 줄을 지우고, fauna.h 내용을 그 자리에 그대로 붙여 넣는다',
      '③ 그래서 image.c는 Photo 모양과 photo_prepare 선언을 알고, 56번째 줄 정의가 선언과 같은지 확인된다',
      '④ #include "fauna.h"를 쓰는 19개 파일 모두 같은 일이 일어난다 — 약속은 fauna.h 한 곳에만 적으면 된다'];
    const show = (i, anim) => {
      const apply = () => {
        ic.querySelector('.incl').classList.toggle('on', i === 0); ic.querySelector('.incl').classList.toggle('gone', i >= 1);
        ic.querySelector('.vpaste').classList.toggle('open', i >= 1); fa.classList.toggle('on', i === 1);
        el.querySelectorAll('.vi-pane .key, .vi-pane .def').forEach(n => n.classList.toggle('on', i === 2));
        ok.classList.toggle('on', i >= 2); row.classList.toggle('on', i === 3);
        setCap(cap, i >= 0 ? C[i] : '', anim && i >= 0);
      };
      i < 0 ? instant(el, apply) : apply();
    };
    stepper(s, show, [3000, 3600, 3600, 3400], { start: 1400, still: 2 });
    return s;
  },

  // ---------- fwrite · fread를 그림으로(실제 파일 reference-0.rgba) ----------
  cfile(root) {
    const s = scene(root), el = s.el;
    title(s, '05 · 설계 ④ AI와 파일로', 'fwrite · fread를 <em>그림으로</em>', null, { size: 72 });
    const cd = codeN(s, 140, 275, 1640, [[14, 'uint32_t header[3] = {0x31475246, p->width, p->height};'], [17, 'int ok = fwrite(header, 4, 3, f)==3 && fwrite(p->rgba, 1, n, f)==n;'], [25, 'if (fread(h,4,3,f)!=3 || h[0]!=0x31475246 || !h[1] || !h[2] || h[1]>8192 || h[2]>8192) goto bad;']], { file: 'native/image.c · photo_write(14 일부 · 17) / photo_read(25)', size: 22, at: 200 });
    const cell = (k, v, sub) => `<div class="mc"><i>${k}</i><b>${v}</b><small>${sub || ''}</small></div>`;
    const mem = h(el, 'vf-mem', { left: '140px', top: '505px', width: '520px' }, `<div class="vh">메모리 · header[3]</div><div class="mcs">${cell('[0]', 'FRG1', '0x31475246')}${cell('[1]', '960', '너비')}${cell('[2]', '640', '높이')}</div>`);
    const BY = '46 52 47 31 c0 03 00 00 80 02 00 00'.split(' ');
    const file = h(el, 'vf-file', { left: '720px', top: '505px', width: '1060px' }, `<div class="vh">reference-0.rgba · 이번 실행의 실제 파일</div><div class="fb">${BY.map((b, i) => `<span class="${i < 4 ? 'm' : 'h'}" style="transition-delay:${(i % 4) * 60 + Math.floor(i / 4) * 280}ms">${b}</span>`).join('')}<span class="px">픽셀 RGBA × 960 × 640<br><b>2,457,600바이트</b></span></div><div class="tot">합계 12 + 2,457,600 = <b>2,457,612바이트</b> = 실제 파일 크기 ✓</div>`);
    const rd = h(el, 'vf-mem rd', { left: '140px', top: '730px', width: '520px' }, `<div class="vh">읽는 쪽 · h[3]</div><div class="mcs">${cell('[0]', '?', '')}${cell('[1]', '?', '')}${cell('[2]', '?', '')}</div>`);
    const chk = h(el, 'vf-chk', { left: '720px', top: '760px', width: '1060px' }, '');
    [mem, file, rd, chk].forEach((n, i) => s.rise(n, 400 + i * 120));
    const cap = capLine(s, 955);
    const C = ['① 이름표 · 너비 · 높이를 정수 3개짜리 배열 header에 담는다 (0x31475246을 바이트로 쓰면 F R G 1)',
      '② fwrite(header, 4, 3, f): 4바이트짜리 3개 → 파일 맨 앞 12바이트. 숫자는 작은 자리부터: 960 = 0x03c0 → c0 03 00 00',
      '③ 이어서 사진 칸을 그대로 쓴다: 960 × 640 × 4 = 2,457,600바이트 → 합계가 실제 파일 크기와 같다',
      '④ 읽을 때는 fread(h, 4, 3, f)로 맨 앞 12바이트를 h[3]에 다시 담는다',
      '⑤ h[0]이 FRG1이면 계속 읽고, 아니면 goto bad — 엉뚱한 파일을 사진으로 읽지 않는다',
      '만약 3D 파일(FMS1)을 사진으로 열면? 이름표가 달라 바로 goto bad'];
    const setRd = vals => rd.querySelectorAll('.mc b').forEach((b, k) => (b.textContent = vals[k]));
    const show = (i, anim) => {
      const apply = () => {
        mem.classList.toggle('on', i >= 0); mem.classList.toggle('hot', i === 0 || i === 1);
        file.classList.toggle('wb', i >= 1); file.classList.toggle('pix', i >= 2); file.classList.toggle('hot', i === 3);
        rd.classList.toggle('on', i >= 3); setRd(i === 5 ? ['FMS1', '46094', '92140'] : i >= 3 ? ['FRG1', '960', '640'] : ['?', '?', '?']);
        chk.className = 'vf-chk' + (i === 4 ? ' good' : i === 5 ? ' bad' : '');
        chk.innerHTML = i === 4 ? 'h[0] == 0x31475246 (FRG1) ? <b>✓ 맞다 → 픽셀을 읽는다</b>' : i === 5 ? 'h[0] == 0x31475246 (FRG1) ? <b>✗ FMS1 → goto bad</b>' : 'h[0] == 0x31475246 (FRG1) ?';
        const L = [[0], [1], [1], [2], [2], [2]][i] || [];
        hlRows(cd, L);
        setCap(cap, i >= 0 ? C[i] : '', anim && i >= 0);
      };
      i < 0 ? instant(el, apply) : apply();
    };
    stepper(s, show, [2800, 3600, 3000, 3000, 2800, 3000], { start: 1400, still: 4 });
    return s;
  },

  // ---------- goto done을 그림으로: 빈 상자 → 빌림 → 실패 → done에서 한꺼번에 free ----------
  vgoto(root) {
    const s = scene(root), el = s.el;
    title(s, '05 · 설계 ③ 실패 정리', '<em>goto done</em>을 그림으로', null, { size: 72 });
    const ST = [['photo_load()', 'image.c', 0], ['fs_python("segment")', 'platform.c', 1], ['references_collect()', 'references.c', -1], ['photo_prepare()', 'image.c', 2], ['fs_python("infer") …', 'platform.c', 3]];
    const rows = ST.map(([f, file], i) => { const r = h(el, 'vg-row', { left: '140px', top: px(285 + i * 92) }, `<span class="no">${i + 1}</span><code>if(!${f}) goto done;</code><small>${file}</small><b class="r"></b>`); s.rise(r, 250 + i * 90); return r; });
    const done = h(el, 'vg-done', { left: '140px', top: '760px', width: '820px' }, '<div class="vh">done: <small>pipeline.c 144 – 149</small></div><code>photo_free(&amp;photo); photo_free(&amp;cutout); photo_free(&amp;normalized); … mesh_free(&amp;original); … return ok;</code>');
    s.rise(done, 750);
    const SL = ['photo', 'cutout', 'normalized', 'original'];
    const shelf = h(el, 'vg-shelf', { left: '1040px', top: '285px', width: '740px' }, `<div class="vh">빌린 메모리 <small>pipeline.c 11: 처음엔 전부 {0} = 빈 상자</small></div><div class="sl">${SL.map(n => `<div class="slot"><b>${n}</b><span>{0}</span></div>`).join('')}</div>`);
    s.rise(shelf, 500);
    const msg = h(el, 'vg-msg', { left: '1040px', top: '610px', width: '740px' }, '');
    s.rise(msg, 650);
    const ar = arrows(s);
    const jump = ar('M965,599 C1015,599 1015,800 968,800');
    const cap = capLine(s, 955);
    const boxes = [...shelf.querySelectorAll('.slot')];
    const setBox = (k, st) => { const b = boxes[k]; b.className = 'slot ' + st; b.querySelector('span').textContent = st === 'full' ? '빌림 (malloc)' : st === 'freed' ? 'free ✓' : st === 'skip' ? '빈 상자 → 그냥 지나감' : '{0}'; };
    const C = ['① 시작: 빌릴 상자를 전부 {0}, 즉 빈 상자로 만든다',
      '② photo_load 성공(1) → 사진 픽셀을 빌려 photo에 담는다',
      '③ 배경 지우기 성공(1) → cutout에 담는다',
      '④ 참고 사진 수집도 성공(1)',
      '⑤ photo_prepare가 0(실패) → goto done: 남은 줄은 건너뛰고 done으로 바로 간다',
      '⑥ done에서 전부 free — 빌린 것은 돌려주고, 빈 상자는 아무 일 없이 지나간다 → return 0',
      '⑦ 성공해도 마지막엔 done을 지나 정리한다 → return 1 · 정리하는 곳이 한 군데라 빠뜨릴 일이 없다'];
    const show = (i, anim) => {
      const apply = () => {
        rows.forEach((r, k) => { const res = i === 6 ? 'ok' : k < Math.min(i, 3) ? 'ok' : k === 3 && i >= 4 ? 'bad' : k === 4 && i >= 4 ? 'skip' : ''; r.className = 'vg-row ' + res; r.querySelector('.r').textContent = res === 'ok' ? '1 ✓' : res === 'bad' ? '0 ✗' : res === 'skip' ? '건너뜀' : ''; });
        SL.forEach((_, k) => {
          const st = i === 6 ? 'freed' : i === 5 ? (k < 2 ? 'freed' : 'skip') : (ST.findIndex(x => x[2] === k) < i && i >= 1 && k < 2 ? 'full' : '');
          setBox(k, st);
        });
        lit(jump, i === 4 || i === 5);
        done.classList.toggle('on', i >= 5);
        msg.className = 'vg-msg' + (i >= 4 && i <= 5 ? ' bad' : i === 6 ? ' good' : '');
        msg.innerHTML = i === 4 || i === 5 ? '<small>image.c:65 → 앱 화면에 뜨는 실제 문구</small>피사체를 찾지 못했습니다. 배경과 구분되는 사진을 선택하세요.' + (i === 5 ? '<b>return 0</b>' : '') : i === 6 ? '<small>모두 성공했을 때</small>ok = 1 → 생성 완료<b>return 1</b>' : '';
        setCap(cap, i >= 0 ? C[i] : '', anim && i >= 0);
      };
      i < 0 ? instant(el, apply) : apply();
    };
    stepper(s, show, [3000, 2600, 2400, 2400, 3600, 3800, 3800], { start: 1400, still: 5 });
    return s;
  },

  // ---------- struct: 실제 Vertex 72바이트 배치 + 실제 파일의 0번 점 ----------
  cstruct(root) {
    const s = scene(root), el = s.el;
    title(s, '05 · C 문법 ① struct', '<em>struct</em> = 여러 값을 한 묶음으로', null, { size: 72 });
    codeN(s, 140, 280, 860, [[12, 'typedef struct {'], [13, '    float p[3], n[3]; unsigned char color[4]; float detail;'], [15, '    float photo_uv[2]; int photo_uv_valid;'], [16, '    float limb; uint32_t limb_id;'], [17, '    float face, source_uv[2], smooth;'], [18, '    int observed;'], [19, '} Vertex;'], [20, 'typedef struct { uint32_t v[3]; } Triangle;']], { file: 'native/fauna.h  12 – 20 (14줄 주석 뺌)', size: 19, at: 250 });
    // 실제 파일 shape-1.raw(FMS1)의 0번 점과 0번 삼각형
    wcard(s, 1060, 280, 720, 190, '<div class="sth"><b>실제 파일에서 읽은 0번 점</b><small>shape-1.raw</small></div><code class="sv">p = (-0.210, -0.074, -0.068)<br>color = (73, 58, 56, 255)</code>', 600);
    wcard(s, 1060, 490, 720, 150, '<div class="sth"><b>실제 0번 삼각형</b><small>점 번호 3개</small></div><code class="sv">v = { 0, 1, 2 }</code>', 800);
    // 72바이트 막대: 필드마다 몇 바이트인지
    const FL = [['p[3]', 12, 'c'], ['n[3]', 12, 'c'], ['color[4]', 4, 'f'], ['detail', 4, ''], ['photo_uv[2]', 8, ''], ['valid', 4, ''], ['limb', 4, ''], ['limb_id', 4, ''], ['face', 4, ''], ['source_uv[2]', 8, ''], ['smooth', 4, ''], ['observed', 4, '']];
    const bar = h(el, 'vbar', { left: '140px', top: '760px', width: '1640px' }); s.fade(bar, 900, 300);
    let at = 1000;
    FL.forEach(([n, b, c]) => { const d = h(bar, 'vf ' + c, { flex: String(b) }, `<i></i><span>${n}<br><b>${b}</b></span>`); s.custom(d.querySelector('i'), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], at, 260); at += 120; });
    s.rise(h(el, 'big', { left: '140px', top: '690px', fontSize: '32px' }, 'Vertex 한 개 = <span class="tf">72바이트</span> · 점 1,500개면 1,500 × 72 = 108,000바이트'), 900);
    s.rise(h(el, 'lab', { left: '140px', top: '880px', fontSize: '22px' }, '파일(FMS1)에는 p와 color만 들어 있고, 나머지 칸은 C가 읽은 뒤 계산해서 채운다 · Triangle 한 개 = 4바이트 × 3 = 12바이트'), at);
    return s;
  },

  // ---------- 시험: 이 Mac에서 다시 돌린 실제 출력 ----------
  ctest(root) {
    const s = scene(root);
    title(s, '05 · 시험', '코드가 맞는지 <em>코드로 확인</em>한다', null, { size: 72 });
    const OUT = [['$ ./native-tests', 'p'], ['PASS GBIF exact taxon, media-level licence, attribution …', 'ok'], ['Observed test: applied=1 photo IoU 0.860742 -> 0.925573', ''], ['PASS photo silhouette/depth reconstruction: closed surface …', 'ok'], ['QEM quality: IoU 0.989040, depth 0.028077', ''], ['PASS C QEM: 4096 -> 1600, six-view IoU 0.989040, depth 0.028077 …', 'ok'], ['PASS GLB roundtrip: geometry, linear/sRGB vertex colors …', 'ok'], ['PASS cancellation is honored', 'ok'], ['PASS all 15 export selections, no selection, invalid size …', 'ok'], ['PASS existing model save without AI/photo …', 'ok'], ['PASS zero/one reference continues …', 'ok'], ['PASS reference geometry changes hidden depth …', 'ok'], ['PASS same-species/same-pose selection …', 'ok'], ['PASS unavailable anatomical evidence preserves source …', 'ok'], ['PASS bounded face/crease relief, front-only photo colour …', 'ok'], ['PASS four separated leg branches, no cross-leg QEM collapse …', 'ok'], ['PASS flat face normals and constant face colors …', 'ok'], ['PASS eye paint removal, unchanged source/coat …', 'ok'], ['PASS raw collapsed-face cleanup; invalid indices …', 'ok'], ['PASS adaptive low-poly budget preserves shape …', 'ok'], ['PASS detailed surface retains low-count geometry …', 'ok'], ['PASS microscopic islands removed …', 'ok'], ['PASS image crop/compositing, binary roundtrip …', 'ok'], ['All native tests passed.   (1.35초)', 'ok']];
    const t = h(s.el, 'term', { left: '140px', top: '280px', width: '1060px', height: '700px', fontSize: '17px', lineHeight: '1.5', padding: '46px 26px 18px' }); s.rise(t, 200);
    OUT.forEach(([x, c], i) => { const d = h(t, c, { display: 'block' }, x); s.custom(d, [{ opacity: 0 }, { opacity: 1 }], 500 + i * 110, 120, 'linear'); });
    const K = [['20개', '시험이 모두 통과 · 1.35초', 'c'], ['도넛(토러스)', '정답을 아는 모양으로 면 줄이기 시험: 4,096 → 1,600면 · IoU 0.989', ''], ['깨진 파일', '이름표가 틀린 파일 · NaN · 잘못된 번호는 거절하는지', ''], ['취소', '취소 버튼이 실제로 멈추는지', '']];
    K.forEach(([a, b, c], i) => wcard(s, 1240, 280 + i * 178, 540, 160, `<div class="tk ${c}">${a}</div><div class="td">${b}</div>`, 800 + i * 300));
    return s;
  },

  // ---------- 한계: 앱이 스스로 적어 둔 report.json 문장 + 실제 뒷면 ----------
  limits(root) {
    const s = scene(root), el = s.el;
    title(s, '06 · 마무리', '한계와 <em>다음 단계</em>', null, { size: 76 });
    prt(s, 140, 285, 360, 380, DEV('r-original-back'), 'AI 원본의 뒷면 · 추측이라 흐릿', 200, { fit: 'contain', rot: -1.5 });
    prt(s, 540, 285, 360, 380, DEV('r-model-back'), '최종 결과의 뒷면', 350, { fit: 'contain', rot: 1.5 });
    const Q = [['가려진 머리 · 다리', 'anatomy prior from another individual, not measured hidden anatomy', '다른 여우 사진에서 빌린 추정 — 실제로 잰 것이 아니다'], ['깊이', 'relative single-image depth cue, not metric measurement', '사진 한 장의 상대적인 앞뒤 — 실제 거리(cm)가 아니다'], ['품질 점수 0.953', 'simplification preservation of completed geometry, not accuracy against a real animal', '줄이기 전후가 닮은 정도 — 실제 여우와의 정확도가 아니다']];
    Q.forEach(([k, en, ko], i) => wcard(s, 960, 285 + i * 168, 820, 152, `<div class="lk">${k}</div><code class="le">“${en}”</code><div class="lo">${ko}</div>`, 500 + i * 200));
    s.rise(h(el, 'lab', { left: '960px', top: '790px', fontSize: '20px' }, '따옴표 안 = 앱이 결과 폴더의 report.json에 스스로 적어 둔 문장(이번 실행)'), 1200);
    s.rise(h(el, 'lab', { left: '140px', top: '770px', fontSize: '24px', color: 'var(--ink)' }, '생성 시간 약 9분 (CPU · 첫 실행에 모델 내려받기 포함) — PC마다 다름'), 1300);
    const m = h(el, 'memo', { left: '1420px', top: '830px', width: '330px', minHeight: '150px', rotate: '3deg', fontSize: '34px' }, '다음 단계<br><span style="font-size:26px;font-weight:700">TBD</span>'); s.rise(m, 1500);
    return s;
  },
};
