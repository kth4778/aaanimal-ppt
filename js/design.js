// 05 코드 설계 — 1학년 C 수업 눈높이로 「실제 폴더 → 파일 나누기 → 컴파일·링크 → 함수 호출 순서 → 실패 처리 → 함수 한 줄씩」.
// 숫자·줄 번호는 레포(HighDpsHotCat/aaanimal-studio main 995fb71) 원문 기준(wc -l, grep). 오른쪽 위 그림은 gpt-image 비유 그림.
import { h, img, px, scene, title, code, ART, pageOf } from './kit.js';
import { stepper, instant, typer } from './process.js';

const RUN = await fetch('data/run.json').then(r => (r.ok ? r.json() : null)).catch(() => null);

const K = '05 · 코드 설계';
const swapIn = n => n.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
// 오른쪽 위 비유 그림(종이 바탕에 곱하기)
const headArt = (s, name, w = 440, x = 1360, y = 34) => s.rise(img(s.el, ART(name), 'art', { left: px(x), top: px(y), width: px(w) }), 200, { dy: 30 });
// 아래 설명 한 줄(단계마다 바뀜)
const capLine = (s, y = 900) => { const c = h(s.el, 'big', { left: '140px', top: px(y), fontSize: '36px', whiteSpace: 'normal', width: '1640px', lineHeight: '1.3' }, ''); s.rise(c, 600); return c; };
const setCap = (c, html, anim) => { c.innerHTML = html; if (anim) swapIn(c); };
// 줄 번호가 띄엄띄엄인 코드 카드: lines = [[번호, 코드], …]
function codeN(s, x, y, w, lines, o) {
  const c = code(s, x, y, w, { ...o, lines: lines.map(l => l[1]) });
  c._rows.forEach((r, i) => (r.dataset.n = lines[i][0]));
  return c;
}
const hlRows = (c, list) => c._rows.forEach((r, i) => r.classList.toggle('hl', list.includes(i)));

// 넓이 = 줄 수인 사각형 지도(squarified treemap)
function squarify(items, x, y, w, h) {
  const out = [], total = items.reduce((a, b) => a + b.v, 0), k = (w * h) / total;
  let rest = items.map(it => ({ ...it, a: it.v * k }));
  const worst = (row, s) => { const sum = row.reduce((a, b) => a + b.a, 0), mx = Math.max(...row.map(r => r.a)), mn = Math.min(...row.map(r => r.a)); return Math.max((s * s * mx) / (sum * sum), (sum * sum) / (s * s * mn)); };
  while (rest.length) {
    const s = Math.min(w, h); let row = [rest[0]], best = worst(row, s), i = 1;
    while (i < rest.length) { const t = [...row, rest[i]], v = worst(t, s); if (v <= best) { row = t; best = v; i++; } else break; }
    const sum = row.reduce((a, b) => a + b.a, 0);
    if (w >= h) { const cw = sum / h; let cy = y; row.forEach(r => { const rh = r.a / cw; out.push({ ...r, x, y: cy, w: cw, h: rh }); cy += rh; }); x += cw; w -= cw; }
    else { const rh = sum / w; let cx = x; row.forEach(r => { const rw = r.a / rh; out.push({ ...r, x: cx, y, w: rw, h: rh }); cx += rw; }); y += rh; h -= rh; }
    rest = rest.slice(row.length);
  }
  return out;
}

export const DESIGN_SCENES = {
  // ---------- 실제 폴더 구조 + 줄 수 지도 ----------
  ctree(root) {
    const s = scene(root), el = s.el;
    title(s, K, '실제 폴더 구조 — <em>C가 83%</em>', null, { size: 72 });
    headArt(s, 'v5-cabinet', 420);
    const T = [
      ['aaanimal-studio/', '', 'root'],
      ['├─ native/', 'C 코어 · 파일 20개', 'c'],
      ['├─ macos/', '맥 앱 화면 · App.m', 'oc'],
      ['├─ ai/', 'AI 창구 · Python', 'py'],
      ['├─ *.py (3개)', 'AI 모델 도우미 · Python', 'py'],
      ['├─ vendor/', '빌려 온 C 라이브러리 (cJSON · cgltf)', 'lib'],
      ['├─ CMakeLists.txt', '빌드 설명서', 'lib'],
      ['├─ *.sh, run.command', '설치 · 실행 도우미', 'lib'],
      ['└─ README.md', '사용 설명서', 'lib'],
    ];
    T.forEach(([n, d, k], i) => {
      const r = h(el, 'trow ' + k, { left: '140px', top: px(296 + i * 64) }, `<i></i><code>${n}</code><span>${d}</span>`);
      s.custom(r, [{ opacity: 0, transform: 'translateX(-24px)' }, { opacity: 1, transform: 'none' }], 300 + i * 120, 450);
    });
    // 넓이 = 줄 수. C는 초록, Python은 파랑, Objective-C는 주황
    const C = [['style.c', 402], ['tests.c', 378], ['references.c', 364], ['shape.c', 318], ['export.c', 252], ['detail.c', 244], ['volume.c', 241], ['simplify.c', 194], ['mesh.c', 183], ['body.c', 158], ['pipeline.c', 150], ['observed.c', 132], ['fauna.h', 128], ['platform.c', 119], ['form.c', 102], ['image.c', 77], ['cli.c', 76], ['portable.h', 56], ['gbif.c', 49], ['platform_tests.c', 48]];
    const P = [['triposr_bridge.py', 252], ['photo_context.py', 144], ['classifier.py', 105], ['animal_pose.py', 72], ['model_cache.py', 14], ['device.py', 13]];
    const O = [['App.m', 171]];
    const MX = 1000, MY = 300, MW = 780, MH = 520;
    const groups = squarify([{ v: 3671, k: 'c', L: C }, { v: 600, k: 'py', L: P }, { v: 171, k: 'oc', L: O }], MX, MY, MW, MH);
    let n = 0;
    groups.forEach(g => squarify(g.L.map(([name, v]) => ({ name, v })), g.x, g.y, g.w, g.h).forEach(t => {
      const lab = t.w > 118 && t.h > 58 ? `<b>${t.name}</b><span>${t.v}줄</span>` : t.w > 86 && t.h > 30 ? `<b>${t.name}</b>` : '';
      const d = h(el, 'tile ' + g.k, { left: px(t.x + 2), top: px(t.y + 2), width: px(t.w - 4), height: px(t.h - 4) }, lab);
      s.pop(d, 1300 + n++ * 55, { s: .5 });
    }));
    const st = h(el, 'big', { left: '1000px', top: '842px', fontSize: '30px' }, '<span class="tc">C 3,671줄</span> · <span class="ta">Python 600줄</span> · <span class="tf">Objective-C 171줄</span>');
    s.rise(st, 2900);
    s.rise(h(el, 'lab', { left: '1000px', top: '890px', fontSize: '22px' }, '네모 넓이 = 그 파일의 줄 수 (wc -l)'), 3000);
    s.rise(h(el, 'big', { left: '140px', top: '900px', fontSize: '34px' }, '화면 · AI는 바깥에, <span class="tc">처리 대부분은 native/의 C</span>'), 2400);
    return s;
  },

  // ---------- .h 는 메뉴판, .c 는 주방 ----------
  cheader(root) {
    const s = scene(root), el = s.el;
    title(s, K, '<em>.h</em>는 메뉴판, <em>.c</em>는 주방', null, { size: 72 });
    headArt(s, 'v5-menu', 420);
    const H = codeN(s, 140, 280, 860, [[1, '#ifndef FAUNA_H'], [20, 'typedef struct { uint32_t v[3]; } Triangle;'], [22, 'typedef struct { unsigned char *rgba; uint32_t width, height; } Photo;'], [100, 'int photo_prepare(const Photo *source, Photo *out, wchar_t *error);'], [104, 'void mesh_free(Mesh *mesh);'], [128, '#endif']], { file: 'native/fauna.h  (128줄 중 일부)', size: 18, at: 300 });
    // 오른쪽: #include "fauna.h" 하는 파일 19개(native/*.c 18개 + macos/App.m)
    const F = ['body.c', 'cli.c', 'detail.c', 'export.c', 'form.c', 'gbif.c', 'image.c', 'mesh.c', 'observed.c', 'pipeline.c', 'platform.c', 'platform_tests.c', 'references.c', 'shape.c', 'simplify.c', 'style.c', 'tests.c', 'volume.c', 'App.m'];
    const chips = F.map((f, i) => { const d = h(el, 'inc', { left: px(1060 + (i % 4) * 182), top: px(300 + Math.floor(i / 4) * 62) }, f); s.fade(d, 500 + i * 30, 300); return d; });
    const cnt = h(el, 'big', { left: '1060px', top: '614px', fontSize: '30px', opacity: 0, transition: 'opacity .4s' }, '<span class="tf" style="font-size:44px">19</span>개 파일 맨 위에 <code style="font:800 26px var(--mono)">#include "fauna.h"</code>');
    // 아래: 같은 함수의 선언(.h)과 정의(.c)
    const pair = h(el, 'pairrow', { left: '140px', top: '690px', width: '1640px', opacity: 0, transition: 'opacity .5s' });
    pair.innerHTML = '<div class="pc"><em>선언 · 메뉴판</em><code>int photo_prepare(const Photo *source, Photo *out, wchar_t *error);</code><span>fauna.h:100 · 이름 · 받는 것 · 돌려주는 것만</span></div>' +
      '<div class="pc def"><em>정의 · 주방</em><code>int photo_prepare(const Photo *p, Photo *out, wchar_t *error) {<br>&nbsp;&nbsp;&nbsp;&nbsp;/* 실제로 하는 일 20줄 */<br>}</code><span>image.c:56~77 · 실제 요리법</span></div>';
    const cap = capLine(s, 905);
    const show = (i, anim) => {
      const go = () => {
        hlRows(H, i === 0 ? [1, 2, 3, 4] : i === 2 ? [3] : []);
        chips.forEach((d, j) => { d.classList.toggle('on', i >= 1); d.style.transitionDelay = anim && i === 1 ? j * 70 + 'ms' : '0ms'; });
        cnt.style.opacity = i >= 1 ? 1 : 0; pair.style.opacity = i >= 2 ? 1 : 0;
      };
      if (anim) go(); else instant(el, go);
      setCap(cap, ['', '① 여러 파일이 같이 쓸 <span class="tc">구조체 모양</span>과 <span class="tc">함수 이름</span>을 fauna.h 한 곳에 적어 둔다', '② 다른 파일은 <span class="tf">#include</span> 한 줄로 그 약속을 가져다 쓴다 — 고칠 곳이 한 군데뿐', '③ .h에는 <span class="tc">선언</span>(무엇을 하나), .c에는 <span class="tf">정의</span>(어떻게 하나)'][i + 1], anim && i >= 0);
    };
    stepper(s, show, [3200, 3600, 4400], { start: 1200 });
    return s;
  },

  // ---------- 컴파일 → 묶기 → 링크 ----------
  cbuild(root) {
    const s = scene(root), el = s.el;
    title(s, K, '.c 파일들이 <em>프로그램</em>이 되기까지', null, { size: 72 });
    headArt(s, 'v5-factory', 430);
    // CMakeLists.txt add_library(aaanimal_core …) 의 소스 16개
    const SRC = ['platform', 'image', 'mesh', 'simplify', 'style', 'body', 'shape', 'detail', 'observed', 'volume', 'form', 'export', 'pipeline', 'references', 'gbif', 'cJSON'];
    const chips = SRC.map((n, i) => { const d = h(el, 'src' + (n === 'cJSON' ? ' lent' : ''), { left: px(140 + (i % 2) * 190), top: px(290 + Math.floor(i / 2) * 56) }, `<b data-c="${n}.c" data-o="${n}.o"></b>`); s.fade(d, 300 + i * 40, 300); return d; });
    const cc = h(el, 'stage-box', { left: '560px', top: '400px', width: '190px', height: '160px' }, '<b>컴파일러</b><span>clang</span>'); s.pop(cc, 900);
    const lib = h(el, 'stage-box lib', { left: '830px', top: '370px', width: '300px', height: '220px' }, '<b>코어 라이브러리</b><span>libaaanimal_core.a</span><i>.o <em>0</em>개</i>'); s.pop(lib, 1100);
    const libN = lib.querySelector('em');
    // 코어 + 입구 파일 하나 = 실행 프로그램(CMakeLists.txt add_executable 4개)
    const OUT = [['macos/App.m', 'AAAnimal Studio.app', '맥 앱'], ['native/cli.c', 'aaanimal-cli', '터미널 명령'], ['native/tests.c', 'native-tests', 'C 시험'], ['native/platform_tests.c', 'platform-tests', '경로 · 취소 시험']];
    const outs = OUT.map(([e, p, d], i) => h(el, 'outrow', { left: '1250px', top: px(310 + i * 118) }, `<div><code>${e}</code><i>+ 코어</i></div><div>→ <b>${p}</b><span>${d}</span></div>`));
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'wires'); svg.setAttribute('viewBox', '0 0 1920 1080'); el.appendChild(svg);
    const path = (d) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); p.setAttribute('class', 'jump'); svg.appendChild(p); return p; };
    const A1 = path('M520,480 L556,480'), A2 = path('M752,480 L826,480'), LK = OUT.map((_, i) => path(`M1132,480 C1190,480 1190,${360 + i * 118} 1246,${360 + i * 118}`));   // 코어 상자 → 각 프로그램 카드
    const term = h(el, 'status cmd', { left: '140px', top: '760px', width: '980px' }, '<span></span>'); s.rise(term, 1300);
    term.firstChild.textContent = 'cmake --build build --parallel   # build_macos.sh';
    const cap = capLine(s, 905);
    const show = (i, anim) => {
      const go = () => {
        chips.forEach((d, j) => { d.classList.toggle('obj', i >= 0); d.classList.toggle('packed', i >= 1); d.style.transitionDelay = anim && i === 0 ? j * 90 + 'ms' : anim && i === 1 ? j * 50 + 'ms' : '0ms'; });
        cc.classList.toggle('on', i === 0); lib.classList.toggle('on', i === 1 || i === 3);
        A1.classList.toggle('on', i >= 0); A2.classList.toggle('on', i >= 1);
        LK.forEach((p, j) => { p.classList.toggle('on', i >= 2); p.style.transitionDelay = anim && i === 2 ? j * 350 + 'ms' : '0ms'; });
        outs.forEach((o, j) => { o.classList.toggle('on', i >= 2); o.style.transitionDelay = anim && i === 2 ? j * 350 + 200 + 'ms' : '0ms'; });
        libN.textContent = i >= 1 ? '16' : '0';
      };
      if (anim) go(); else instant(el, go);
      setCap(cap, ['', '① <span class="tc">컴파일</span> — .c 파일 하나하나를 기계어 조각(.o)으로 바꾼다', '② <span class="tc">묶기</span> — 조각 16개를 상자 하나(코어 라이브러리)에 담는다', '③ <span class="tf">링크</span> — 코어 + 입구 파일 하나 = 실행 프로그램 하나', '설계 포인트 — 핵심 코드는 <span class="tf">한 번만</span> 만들고, 앱 · 터미널 · 시험이 같이 쓴다'][i + 1], anim && i >= 0);
    };
    stepper(s, show, [3400, 3000, 3800, 4200], { start: 1300 });
    return s;
  },

  // ---------- 버튼 한 번 → 함수들이 차례로 ----------
  ccall(root) {
    const s = scene(root), el = s.el;
    title(s, K, '버튼 한 번 → <em>함수들이 차례로</em>', null, { size: 72 });
    headArt(s, 'v5-train', 440);
    s.rise(h(el, 'chip', { left: '140px', top: '256px' }, '맥 앱 버튼 → <b style="font-family:var(--mono)">App.m:117 fs_generate(j)</b>'), 300);
    const L = [[25, 'photo_load(job->input,&photo,job->error)'], [28, 'fs_python(job,L"segment",input,mask,log)'], [31, 'references_collect(job,directory,input)'], [33, 'photo_prepare(&cutout,&normalized,job->error)'], [34, 'mesh_read_raw(raw,&original,job->error)'], [36, 'references_complete(job,directory,&original,&colored)'], [45, 'mesh_observed(job,&cutout,depth_path,&colored,&observed)'], [48, 'references_volume(job,directory,&cutout,&colored,&observed)'], [51, 'mesh_form_model(job,directory,&cutout,&colored,&reduced)'], [135, 'mesh_export(directory,result,job->formats, … )']];
    const FS = 19, C = codeN(s, 140, 340, 800, L, { file: 'native/pipeline.c · fs_generate 안에서 부르는 함수만', size: FS, at: 400 });
    const FL = [['image.c', '사진'], ['platform.c', 'Python 실행'], ['references.c', '인터넷 · 참고 사진'], ['mesh.c', '3D 읽기 · 쓰기'], ['shape.c', '뒷면 · 머리다리'], ['observed.c', '앞면 깊이'], ['form.c', '각진 스타일'], ['export.c', '파일 저장']];
    const cards = FL.map(([f, d], i) => { const c = h(el, 'fcard', { left: px(1010 + (i % 2) * 390), top: px(330 + Math.floor(i / 2) * 124) }, `<code>${f}</code><span>${d}</span>`); s.pop(c, 600 + i * 70, { s: .8 }); return c; });
    // 단계: [코드 줄, 파일 카드, 설명]
    const ST = [[0, 0, 'photo_load → <code>image.c:38</code> · 사진 파일을 색 점 표로 읽기'], [1, 1, 'fs_python → <code>platform.c:108</code> · Python에게 배경 지우기 맡기기'], [2, 2, 'references_collect → <code>references.c:181</code> · 무슨 동물인지 확인 · 참고 사진 모으기'], [3, 0, 'photo_prepare → <code>image.c:56</code> · 동물만 잘라 가운데 놓기'], [4, 3, 'mesh_read_raw → <code>mesh.c:48</code> · AI가 만든 3D 파일 읽기'], [5, 4, 'references_complete → <code>shape.c:236</code> · 참고 사진으로 뒷면 보완'], [6, 5, 'mesh_observed → <code>observed.c:74</code> · 깊이 힌트로 앞면 다시 세우기'], [7, 4, 'references_volume → <code>shape.c:106</code> · 머리 · 다리 부피 보완'], [8, 6, 'mesh_form_model → <code>form.c:99</code> · 각진 로우폴리로 정리'], [9, 7, 'mesh_export → <code>export.c:193</code> · GLB · STL · STEP · 3MF로 저장']];
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'wires'); svg.setAttribute('viewBox', '0 0 1920 1080'); el.appendChild(svg);
    const link = document.createElementNS('http://www.w3.org/2000/svg', 'path'); link.setAttribute('class', 'link'); svg.appendChild(link);
    const cap = capLine(s, 905);
    const rowY = r => 340 + 26 + 30 + r * FS * 1.62 + FS * .81;   // 카드 안쪽 여백 26 + 첫 줄 앞 30, 줄 높이 = 글자 × 1.62
    const show = (i, anim) => {
      const go = () => {
        hlRows(C, i >= 0 ? [ST[i][0]] : []);
        cards.forEach((c, j) => c.classList.toggle('on', i >= 0 && ST[i][1] === j));
        if (i >= 0) { const [r, f] = ST[i], cx = 1010 + (f % 2) * 390, cy = 330 + Math.floor(f / 2) * 124 + 50, y0 = rowY(r); link.setAttribute('d', `M944,${y0} C980,${y0} ${cx - 40},${cy} ${cx - 4},${cy}`); }
        link.style.opacity = i >= 0 ? 1 : 0;
      };
      if (anim) go(); else instant(el, go);
      setCap(cap, i < 0 ? '' : `<span class="tf">${i + 1}</span> · ${ST[i][2]}`, anim && i >= 0);
    };
    stepper(s, show, ST.map((_, i) => (i === ST.length - 1 ? 3600 : 2300)), { start: 1300, still: 3 });
    return s;
  },

  // ---------- 성공 1, 실패 0 → goto done ----------
  cgoto(root) {
    const s = scene(root), el = s.el;
    title(s, K, '실패하면 <em>정리하러 간다</em> (goto done)', null, { size: 72 });
    headArt(s, 'v5-stones', 440);
    const L = [[25, 'if(… !photo_load(job->input,&photo,job->error) …)goto done;'], [31, 'if(!references_collect(job,directory,input))goto done;'], [33, 'if(… !photo_prepare(&cutout,&normalized,job->error) …)goto done;'], [34, 'if(!fs_python(job,L"infer",prepared,raw,log) …)goto done;'], ['', '/* … 모든 단계가 같은 모양 … */'], [143, '… ok=1;fs_status(job,L"생성 완료");'], [144, 'done:'], [149, 'photo_free(&photo); … mesh_free(&original); … return ok;']];
    const C = codeN(s, 140, 290, 1000, L, { file: 'native/pipeline.c  (일부)', size: 21, at: 300 });
    const marks = [0, 1, 2, 3].map(r => { const m = h(el, 'mark2', { left: '1150px', top: px(290 + 30 + 26 + r * 34 + 2) }, ''); return m; });
    // 오른쪽: 함수 약속 — 성공 1, 실패 0 + 이유
    const P = codeN(s, 1220, 560, 560, [[65, 'if(xmin>xmax||ymin>ymax){'], [65, '  fs_error(error,L"피사체를 찾지 못했습니다. …");'], [65, '  return 0;}'], [76, 'return 1;']], { file: 'native/image.c · photo_prepare 끝부분', size: 18, at: 500 });
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'wires'); svg.setAttribute('viewBox', '0 0 1920 1080'); el.appendChild(svg);
    const ry = r => 290 + 30 + 26 + r * 34 + 17;
    const jump = document.createElementNS('http://www.w3.org/2000/svg', 'path'); jump.setAttribute('class', 'jump'); jump.setAttribute('d', `M1146,${ry(2)} C1210,${ry(2) + 40} 1210,${ry(6) - 30} 1146,${ry(6)}`); svg.appendChild(jump);
    const toast = h(el, 'status', { left: '1220px', top: '300px', width: '520px', opacity: 0, transition: 'opacity .4s' }, '<span>피사체를 찾지 못했습니다. 배경과 구분되는 사진을 선택하세요.</span>');
    const cap = capLine(s, 905);
    const show = (i, anim) => {
      const go = () => {
        hlRows(C, i < 0 ? [] : i <= 2 ? [i] : i === 3 ? [6] : [7]);
        hlRows(P, i === 2 ? [0, 1, 2] : i < 2 && i >= 0 ? [3] : []);
        marks.forEach((m, j) => { m.className = 'mark2' + (i >= j && j < 2 ? ' ok' : '') + (i >= 2 && j === 2 ? ' bad' : '') + (i >= 3 && j === 3 ? ' skip' : ''); });
        jump.classList.toggle('on', i >= 3); toast.style.opacity = i >= 4 ? 1 : 0;
      };
      if (anim) go(); else instant(el, go);
      setCap(cap, ['', '① 함수는 성공하면 <span class="tc">1</span>을 돌려주고, 그러면 다음 줄로', '② 다음 단계도 성공(<span class="tc">1</span>) → 계속 내려간다', '③ 예: 사진에 동물이 없으면 photo_prepare가 이유를 적고 <span class="tf">0</span>을 돌려준다', '④ 0이면 <span class="tf">goto done</span> — 남은 단계를 건너뛰고 정리하는 곳으로', '⑤ 빌린 메모리를 모두 돌려주고(free), 화면에 이유를 보여 준다'][i + 1], anim && i >= 0);
    };
    stepper(s, show, [2600, 2400, 3400, 2800, 4200], { start: 1200 });
    return s;
  },

  // ---------- 함수 하나 끝까지: photo_prepare 한 줄씩 ----------
  cwalk(root) {
    const s = scene(root), el = s.el;
    title(s, '05 · 코드 쉽게 보기', '함수 하나 끝까지: <em>photo_prepare</em>', null, { size: 64 });
    headArt(s, 'v5-recipe', 380, 1400, 40);
    const L = [[58, 'uint32_t xmin=p->width,ymin=p->height,xmax=0,ymax=0;'], [60, 'for(uint32_t y=0;y<p->height;y++)for(uint32_t x=0;x<p->width;x++) {'], [61, '  if(p->rgba[((size_t)y*p->width+x)*4+3]>32){'], [62, '    if(x<xmin)xmin=x;if(x>xmax)xmax=x;if(y<ymin)ymin=y;if(y>ymax)ymax=y;'], [65, 'if(xmin>xmax||ymin>ymax){fs_error(error,L"피사체를 …");return 0;}'], [66, 'uint32_t w=xmax-xmin+1,h=ymax-ymin+1;'], [67, 'uint32_t side=(uint32_t)ceil((w>h?w:h)/0.85), ox=(side-w)/2,oy=(side-h)/2;'], [68, 'out->rgba=malloc((size_t)side*side*4); …'], [70, 'for(i…side*side…){memset(out->rgba+4*i,128,3);out->rgba[4*i+3]=255;}'], [71, 'for(uint32_t y=0;y<h;y++)for(uint32_t x=0;x<w;x++) {'], [74, '  for(c…3…)d[c]=(s[c]*s[3]+128*(255-s[3])+127)/255;']];
    const C = codeN(s, 140, 250, 960, L, { file: 'native/image.c  56 · 77 (일부)', size: 18, at: 300 });
    // 변수 상자
    const VN = ['xmin', 'xmax', 'ymin', 'ymax', 'w', 'h', 'side', 'ox', 'oy', '빌린 바이트'];
    const wbox = h(el, 'watch', { left: '140px', top: '660px' }); s.rise(wbox, 500);
    h(wbox, 'wt', {}, '변수 상자 <span>(칸 단위)</span>');
    const V = {}; VN.forEach(n => { const d = h(wbox, 'wv', {}, `<i>${n}</i><b>-</b>`); V[n] = d; });
    const setV = (o, anim) => Object.entries(o).forEach(([k, v]) => { const d = V[k], b = d.lastChild, t = v == null ? '-' : String(v); if (b.textContent !== t) { b.textContent = t; if (anim) d.animate([{ background: '#FBE9DC' }, { background: '#fff' }], { duration: 700 }); } });
    // 오른쪽: 배경 지운 사진(예시: 40×30칸 안에 32×24칸 여우) → 결과 정사각형
    const GW = 40, GH = 30, OX = 4, OY = 4, CS = 14, X0 = 1180, Y0 = 300;
    const cv = document.createElement('canvas'); cv.width = GW * CS; cv.height = GH * CS; Object.assign(cv.style, { position: 'absolute', left: px(X0), top: px(Y0), borderRadius: '10px', boxShadow: '0 14px 30px rgba(40,35,25,.14)', transition: 'opacity .5s' }); const cvw = h(el, '', { position: 'absolute', left: '0', top: '0' }); cvw.appendChild(cv); s.fade(cvw, 400);
    const out = document.createElement('canvas'); out.width = out.height = 418; Object.assign(out.style, { position: 'absolute', left: px(X0 + 71), top: px(Y0 + 1), borderRadius: '10px', boxShadow: '0 14px 30px rgba(40,35,25,.14)', opacity: 0, transition: 'opacity .5s' }); el.appendChild(out);
    const cvLab = h(el, 'lab', { left: px(X0), top: px(Y0 + GH * CS + 14), fontSize: '21px' }, ''); s.fade(cvLab, 600);
    const band = h(el, 'scanband', { left: px(X0), width: px(GW * CS), height: px(CS), top: px(Y0) });
    const box = h(el, 'bbox', {});
    const sq = h(el, 'sqbox', {}, '<span>정사각형 · 동물이 85%</span>');
    const cap = capLine(s, 905);
    let G = null; const ready = fetch('data/cutgrid.json').then(r => r.json()).then(d => { G = d; });
    const cell = (x, y) => { const gx = x - OX, gy = y - OY; return gx < 0 || gy < 0 || gx >= G.w || gy >= G.h ? [0, 0, 0, 0] : G.cells[gy * G.w + gx]; };
    const g = cv.getContext('2d'), o = out.getContext('2d');
    const drawIn = () => { for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const c = cell(x, y); g.fillStyle = c[3] > 32 ? `rgb(${c[0]},${c[1]},${c[2]})` : ((x + y) % 2 ? '#EFEBE2' : '#FAF8F3'); g.fillRect(x * CS, y * CS, CS, CS); } g.strokeStyle = 'rgba(0,0,0,.05)'; for (let x = 0; x <= GW; x++) { g.beginPath(); g.moveTo(x * CS, 0); g.lineTo(x * CS, GH * CS); g.stroke(); } for (let y = 0; y <= GH; y++) { g.beginPath(); g.moveTo(0, y * CS); g.lineTo(GW * CS, y * CS); g.stroke(); } };
    // 실제 코드와 같은 계산(이 예시 칸 기준)
    const scanTo = rows => { let a = GW, b = 0, c = GH, d = 0; for (let y = 0; y < rows; y++) for (let x = 0; x < GW; x++) if (cell(x, y)[3] > 32) { if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y; } return [a, b, c, d]; };
    const setBox = ([a, b, c, d]) => { if (a > b) { box.style.opacity = 0; return; } Object.assign(box.style, { opacity: 1, left: px(X0 + a * CS - 3), top: px(Y0 + c * CS - 3), width: px((b - a + 1) * CS + 6), height: px((d - c + 1) * CS + 6) }); };
    const geo = () => { const [a, b, c, d] = scanTo(GH), w = b - a + 1, hh = d - c + 1, side = Math.ceil(Math.max(w, hh) / 0.85); return { a, b, c, d, w, hh, side, ox: Math.floor((side - w) / 2), oy: Math.floor((side - hh) / 2) }; };
    const drawOut = rows => { const q = geo(), k = 418 / q.side; o.fillStyle = 'rgb(128,128,128)'; o.fillRect(0, 0, 418, 418); for (let y = 0; y < Math.min(rows, q.hh); y++) for (let x = 0; x < q.w; x++) { const c = cell(x + q.a, y + q.c), A = c[3]; const m = v => Math.floor((v * A + 128 * (255 - A) + 127) / 255); o.fillStyle = `rgb(${m(c[0])},${m(c[1])},${m(c[2])})`; o.fillRect((x + q.ox) * k, (y + q.oy) * k, k + .5, k + .5); } };
    const CAP = ['① 상자 경계를 <span class="tf">반대 끝</span>에서 시작한다 — 최솟값은 큰 수로, 최댓값은 0으로', '② 모든 칸을 돌며 <span class="tc">불투명(알파 > 32)</span>한 칸을 만나면 상자를 넓힌다', '③ 한 칸도 못 찾았으면 이유를 적고 <span class="tf">0(실패)</span> — 이번엔 찾았으니 통과', '④ 동물이 <span class="tc">85%</span>를 차지하는 정사각형 크기(side)와 가운데 자리(ox, oy)', '⑤ 결과 사진 메모리를 <span class="tc">malloc</span>으로 빌린다 — 칸 수 × 4바이트(R · G · B · A)', '⑥ 모든 칸을 <span class="tc">회색 128</span>로 칠한다', '⑦ 동물 칸을 가운데로 옮겨 그리고, 반투명한 가장자리는 <span class="tf">회색과 섞는다</span>'];
    const ROWS = [[0], [1, 2, 3], [4], [5, 6], [7], [8], [9, 10]];
    const show = async (i, anim) => {
      await ready; const q = geo();
      const go = () => {
        hlRows(C, i >= 0 ? ROWS[i] : []);
        cv.style.opacity = i >= 5 ? 0 : 1; out.style.opacity = i >= 5 ? 1 : 0;
        cvLab.textContent = i >= 5 ? `결과 · ${q.side}×${q.side}칸 정사각형 (가운데에 동물, 나머지는 회색)` : '예시 · 배경 지운 여우 사진을 40×30칸으로 줄인 것';
        sq.style.opacity = i >= 3 && i <= 4 ? 1 : 0; band.style.opacity = 0;
        if (i < 1) box.style.opacity = 0; else if (!(anim && i === 1)) setBox([q.a, q.b, q.c, q.d]);
        if (i >= 5) box.style.opacity = 0;
        Object.assign(sq.style, { left: px(X0 + (q.a - q.ox) * CS - 4), top: px(Y0 + (q.c - q.oy) * CS - 4), width: px(q.side * CS + 8), height: px(q.side * CS + 8) });
      };
      if (anim) go(); else instant(el, go);
      drawIn();
      const base = { xmin: GW, xmax: 0, ymin: GH, ymax: 0, w: null, h: null, side: null, ox: null, oy: null, '빌린 바이트': null };
      if (i < 0) { setV(base, false); return; }
      if (i === 0) { setV(base, anim); setCap(cap, CAP[0], anim); return; }
      setCap(cap, CAP[i], anim);
      const found = { xmin: q.a, xmax: q.b, ymin: q.c, ymax: q.d };
      if (i === 1 && anim) {
        for (let y = 0; y <= GH; y++) s.after(y * 110, () => { const [a, b, c, d] = scanTo(y); band.style.opacity = y < GH ? 1 : 0; band.style.top = px(Y0 + Math.min(y, GH - 1) * CS); setBox([a, b, c, d]); setV(a > b ? base : { ...base, xmin: a, xmax: b, ymin: c, ymax: d }, true); });
        return;
      }
      const v = { ...base, ...found };
      if (i >= 3) Object.assign(v, { w: q.w, h: q.hh, side: q.side, ox: q.ox, oy: q.oy });
      if (i >= 4) v['빌린 바이트'] = (q.side * q.side * 4).toLocaleString('ko-KR');
      setV(v, anim);
      if (i === 5) drawOut(0);
      if (i === 6) { if (anim) { drawOut(0); for (let y = 1; y <= q.hh; y++) s.after(y * 110, () => drawOut(y)); } else drawOut(q.hh); }
    };
    stepper(s, show, [3000, 4600, 2800, 3800, 3000, 2400, 4600], { start: 1200 });
    return s;
  },

  // ---------- 05장 맨 앞: 코드 설계 규칙 4가지(두괄식). 카드가 하나씩 앞으로 나온다 ----------
  cdesign(root) {
    const s = scene(root), el = s.el;
    title(s, '05 · 코드 설계 한눈에', '코드 설계 <em>규칙 4가지</em>', null, { size: 72 });
    const R = [
      ['v6-rule-split', '파일마다<br><em>한 가지 일</em>', 'image.c  → 사진\nexport.c → 저장', ['ctree', 'cbuild']],
      ['v6-rule-conduct', '함수 하나가<br><em>순서대로</em> 부른다', 'fs_generate()\n → 함수 10개', ['ccall']],
      ['v6-rule-cleanup', '실패하면<br><em>한 곳</em>에서 정리', 'return 0;  // 실패\ngoto done; → free()', ['cgoto']],
      ['v6-rule-parcel', 'AI와는<br><em>파일</em>로 주고받는다', 'FRG1 사진  →\n← FMS1 3D 모양', ['cfile', 'ccancel']],
    ];
    const cards = R.map(([a, t, c, pg], i) => {
      const w = h(el, '', { position: 'absolute', left: px(140 + i * 418), top: '290px', width: '390px' });
      s.rise(w, 250 + i * 140, { dy: 50 });
      const n = pg.map(pageOf);
      return h(w, 'rcard', {}, `<img src="${ART(a)}" alt=""><div class="rt"><span class="no">${i + 1}</span><span>${t}</span></div><pre class="rc">${c}</pre><div class="pg">→ ${n.length > 1 ? `${n[0]}–${n[1]}` : n[0]}장에서 실제 코드</div>`);
    });
    stepper(s, i => cards.forEach((c, k) => c.classList.toggle('on', k === i)), [3200, 3200, 3200, 3600], { start: 1600, still: -1 });
    return s;
  },

  // ---------- C 문법 지도: 수업 문법이 실제로 어디에 쓰였나 ----------
  cgram(root) {
    const s = scene(root), el = s.el;
    title(s, '05 · C 문법이 쓰인 곳', '수업에서 배운 C 문법, <em>여기에</em> 썼다', null, { size: 72 });
    s.rise(img(el, ART('v6-toolbox'), 'art', { left: '80px', top: '330px', width: '840px' }), 200, { dy: 40 });
    const R = [
      ['struct', '점 · 삼각형을 한 묶음으로', ['cstruct']],
      ['배열[번호]', '삼각형이 점 번호로 칸을 찾는다', ['cindex']],
      ['malloc · free', '필요한 만큼 빌리고 돌려준다', ['cmalloc']],
      ['for 안에 for', '사진의 모든 칸을 훑는다', ['cloop', 'cwalk']],
      ['for + break', '통과하면 바로 멈춘다', ['cbudget']],
    ];
    const rows = R.map(([c, t, pg], i) => {
      const w = h(el, '', { position: 'absolute', left: '960px', top: px(290 + i * 124), width: '840px' });
      s.custom(w, [{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], 300 + i * 120, 500);
      const n = pg.map(pageOf);
      return h(w, 'gram', {}, `<span class="no">${i + 1}</span><code>${c}</code><span>${t}</span><small>${n.join(' · ')}장</small>`);
    });
    stepper(s, i => rows.forEach((r, k) => r.classList.toggle('on', k === i)), [2600, 2600, 2600, 2600, 3000], { start: 1600, still: -1 });
    return s;
  },

  // ---------- 면 예산: 삼각형 900개로 먼저 → 닮았으면 break, 아니면 다음 칸 ----------
  // native/style.c 383–392 · fauna.h:10–11(BASE 900, MAX 2400) · 실제 실행 값은 data/run.json(iou 0.953, rmse 0.030, final 900)
  cbudget(root) {
    const s = scene(root), el = s.el;
    title(s, '05 · C 문법 ⑤ for + break', '삼각형 <em>900개</em>로 먼저, 덜 닮으면 늘린다', null, { size: 72 });
    const N = [900, 1350, 1800, 2400];
    const foxes = N.map((n, i) => {
      const w = h(el, '', { position: 'absolute', left: px(140 + i * 282), top: '290px', width: '262px' });
      s.rise(w, 250 + i * 110, { dy: 40 });
      return h(w, 'bfox', {}, `<img src="${ART('v6-budget-' + (i + 1))}" alt=""><div class="t">시도 ${'①②③④'[i]}</div><div class="n">${n.toLocaleString('ko-KR')}개</div><div class="x">안 해도 됨</div>`);
    });
    // 오른쪽: 닮음 검사(막대는 0.80~1.00 / 0~0.10 구간을 확대해서 보여 준다)
    const g = h(el, 'gate', { left: '1310px', top: '290px', width: '470px' },
      '<h4>닮음 검사</h4>' +
      '<div class="m"><span>그림자 겹침</span><b>-</b><div class="bar"><i></i><u style="left:70%"></u></div><small>기준선: 0.94 이상</small></div>' +
      '<div class="m"><span>깊이 차이</span><b>-</b><div class="bar"><i></i><u style="left:50%"></u></div><small>기준선: 0.05 이하</small></div>' +
      '<div class="stamp">통과 ✓ → break</div>');
    s.rise(g, 700);
    const [mI, mD] = g.querySelectorAll('.m'), stamp = g.querySelector('.stamp');
    const iou = RUN?.iou ?? 0.953, rmse = RUN?.rmse ?? 0.030;
    const meter = (m, v, pct) => { m.querySelector('b').textContent = v == null ? '-' : v.toFixed(3); m.querySelector('i').style.width = v == null ? '0' : pct + '%'; };
    const cap = capLine(s, 690);
    const cd = codeN(s, 140, 770, 1640, [
      [383, 'const uint32_t budgets[]={FS_FORM_BASE_TRIANGLES,1350,1800,FS_FORM_MAX_TRIANGLES};'],
      [384, 'for(unsigned attempt=0;attempt<sizeof(budgets)/sizeof(budgets[0]);attempt++){'],
      [387, '    if(!mesh_simplify(out,budgets[attempt],j->cancel,j->error))goto fail;'],
      [391, '    j->quality=mesh_compare(&conditioned,out);'],
      [392, '    if(j->quality.silhouette_iou>=.94&&j->quality.depth_rmse<=.05)break;'],
    ], { file: 'native/style.c  383 – 392 (일부)', size: 20, at: 900 });
    // 줄마다 오른쪽에 뜻(발표용 설명, 원문 아님)
    ['시도할 개수 4칸', '칸 수(4)만큼 반복', '그 개수로 줄이기', '원래 모양과 비교', '닮았으면 멈춤'].forEach((t, i) =>
      h(cd, 'cnote', { top: px(56 + i * 32.4) }, '← ' + t));
    const show = (i, anim) => {
      const apply = () => {
        foxes.forEach((f, k) => { f.classList.toggle('cur', (i === 1 || i === 2 || i === 3) && k === 0); f.classList.toggle('skip', i === 3 && k > 0); f.classList.toggle('ghost', i === 4 && k === 1); });
        meter(mI, i >= 2 ? iou : null, Math.max(0, Math.min(100, (iou - 0.8) / 0.2 * 100)));
        meter(mD, i >= 2 ? rmse : null, Math.max(0, Math.min(100, rmse / 0.1 * 100)));
        g.style.opacity = i === 4 ? '.45' : '1';
        stamp.classList.toggle('on', i === 3);
      };
      i < 0 ? instant(el, apply) : apply();   // 처음으로 돌아갈 때는 전환 없이
      hlRows(cd, [[], [0], [1, 2], [3], [4], [1]][i + 1]);
      setCap(cap, ['',
        '① 시도할 개수 4칸을 배열에 적어 둔다 <span class="tm">(900 · 2,400은 fauna.h에 정한 이름)</span>',
        '② for문이 첫 칸을 꺼내 삼각형을 <b class="tf">900개</b>로 줄인다',
        `③ 원래 모양과 비교 — 겹침 <b class="tc">${iou.toFixed(3)}</b>, 깊이 차이 <b class="tc">${rmse.toFixed(3)}</b>`,
        '④ 두 기준 모두 통과 → <b class="tf">break</b> · 나머지 칸은 시도하지 않는다',
        '만약 떨어졌다면? → 다음 칸 <b class="tf">1,350개</b>로 다시 (최대 2,400개)'][i + 1], anim && i >= 0);
    };
    stepper(s, show, [3400, 3200, 3600, 3800, 3600], { start: 1600, still: 3 });
    return s;
  },
};
