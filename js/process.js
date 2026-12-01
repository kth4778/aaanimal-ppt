// 「과정」을 움직임으로 보여 주는 장면: 한 단계씩 저절로 넘어가며(멈추면 다시 처음부터) 무엇이 바뀌는지 보여 준다.
// journey: 이 Mac에서 돌린 실제 실행 순서(data/run.json의 앱 상태 줄 + 실제 중간 결과물)
// relay:   C와 AI(Python)가 파일 상자로 일을 주고받는 순서
import { h, img, px, scene, title, wire, fox3d } from './kit.js';

const RUN = await fetch('data/run.json').then(r => (r.ok ? r.json() : null)).catch(() => null);

// 단계 진행기. 기본은 발표자가 넘긴다: 다음(→ · 클릭 · 리모컨) = 다음 단계, 마지막 단계 뒤에는 다음 장.
// 이전(←) = 한 단계 뒤로, 처음 상태(-1)에서는 앞 장(그 장의 마지막 단계로). deck.js가 s.steps로 조작한다.
// 주소에 ?auto를 붙이면 예전처럼 durs[i] ms마다 저절로 넘어가며 되풀이한다.
// show(i, animate): i = -1 은 처음(아무것도 안 한) 상태. 미리보기(still)는 o.still 단계.
const AUTO = new URLSearchParams(location.search).has('auto');
export function stepper(s, show, durs, o = {}) {
  const n = durs.length;
  let cur = -1, live = false;
  const set = (i, anim) => { cur = Math.max(-1, Math.min(n - 1, i)); show(cur, anim); };
  s.steps = { n, get i() { return cur; }, set: i => { live = false; set(i, true); }, end: () => { live = false; set(n - 1, false); } };
  const run = i => { if (!live) return; set(i, true); s.after(durs[i], () => run((i + 1) % n)); };
  s.onPlay(() => { set(-1, false); if (AUTO) { live = true; s.after(o.start ?? 900, () => run(0)); } });
  s.onStill(() => { live = false; set(o.still ?? n - 1, false); });
  s.onLeave(() => { live = false; });
  return { jump: i => s.steps.set(i) };
}
// 전환 없이 바로 바꾸기(처음 상태로 되돌릴 때)
export const instant = (el, fn) => { el.classList.add('notr'); fn(); void el.offsetWidth; el.classList.remove('notr'); };
// 글자를 하나씩 쳐 넣기. 단계가 바뀌면(token) 멈춘다
export function typer(s) {
  let token = 0;
  return (node, text, animate, step = 22) => {
    const my = ++token;
    if (!animate) { node.textContent = text; return; }
    node.textContent = '';
    [...text].forEach((c, i) => s.after(i * step, () => { if (my === token) node.textContent += c; }));
  };
}
const swapIn = n => n.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });

export const PROCESS_SCENES = {
  // ---------- 사진 한 장의 여행: 실제 실행 순서 ----------
  journey(root) {
    const s = scene(root), el = s.el;
    title(s, '02 · 실제 실행 순서', '사진 한 장이 <em>3D</em>가 되기까지', null, { size: 68 });
    const ST = RUN?.statuses || [];
    // st: 그 단계에서 앱 상태 줄에 실제로 뜬 문구(run.json statuses 번호)
    const L = [
      { t: '사진 읽기', who: 'c', wl: 'C 프로그램', st: [0], ex: '사진을 <b>색 점(픽셀)의 표</b>로 읽고<br>방향과 크기를 맞춘다' },
      { t: '무슨 동물?', who: 'ai', wl: 'AI 추측 → C 확정', st: [1], ex: 'AI가 후보 이름을 말하면<br>C가 <b>같은 동물끼리 합쳐</b> 확정한다' },
      { t: '참고 사진', who: 'c', wl: 'C 프로그램', st: [2], ex: '인터넷에서 같은 동물 사진을<br><b>12장</b> 받아 <b>4장</b>만 골라 쓴다' },
      { t: '배경 지우기', who: 'c', wl: 'C 프로그램', st: [4], ex: '동물만 남기고<br><b>배경은 투명</b>하게 지운다' },
      { t: '3D 추측', who: 'ai', wl: 'AI (TripoSR)', st: [5], ex: '사진 한 장만 보고<br><b>안 보이는 뒷면</b>까지 추측한다' },
      { t: '깊이 · 관절', who: 'ai', wl: 'AI (힌트만)', st: [6], ex: '<b>어디가 가까운지</b>, <b>관절이 어디인지</b><br>힌트를 받는다' },
      { t: '머리 · 다리', who: 'c', wl: 'C 프로그램', st: [8], ex: '힌트를 보고 C가<br><b>머리와 다리</b>를 이어 붙인다' },
      { t: '줄이고 저장', who: 'c', wl: 'C 프로그램', st: [9, 10], ex: '삼각형을 <b>900개</b>로 줄이고<br><b>파일 4가지</b>로 저장한다' },
    ];
    // 위: 정거장 8개와 진행 띠
    const X0 = 220, X1 = 1700, dx = (X1 - X0) / (L.length - 1), RY = 262;
    const rail = h(el, 'rail', { left: px(X0), top: px(RY + 27), width: px(X1 - X0) }); const fill = h(rail, '');
    s.fade(rail, 200, 400);
    const sts = L.map((t, i) => { const d = h(el, 'st', { left: px(X0 + i * dx), top: px(RY) }, `<b>${i + 1}</b><span>${t.t}</span>`); s.pop(d, 300 + i * 80, { s: .7 }); return d; });

    // 왼쪽: 결과물 카드(단계마다 바뀐다)
    const CX = 140, CY = 430, CW = 1000, CH = 530;
    const fr = h(el, 'print', { left: px(CX), top: px(CY), width: px(CW), height: px(CH) }); s.rise(fr, 400);
    const box = h(fr, '', { position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#F1EDE4' });
    const lays = [];
    const lay = (cls = '') => { const d = h(box, 'lay ' + cls); lays.push(d); return d; };
    const full = { position: 'absolute', inset: '0', width: '100%', height: '100%', objectFit: 'cover' };
    const tagAt = (d, html, o = {}) => h(d, 'chip', { left: o.r ? 'auto' : '22px', right: o.r ? '22px' : 'auto', top: 'auto', bottom: '22px' }, html);
    // 1 사진 + 픽셀 돋보기
    { const d = lay(); img(d, 'media/real/red-fox.jpg', '', full);
      // 사진의 (505~535, 285~315) 칸 = 털 부분을 10배로. 카드에서는 1000/960배, 위아래 68px 잘림
      h(d, 'jpop', { position: 'absolute', left: '524px', top: '228px', width: '32px', height: '32px', border: '3px solid #fff', boxShadow: '0 0 0 2px rgba(0,0,0,.35)' });
      const lens = h(d, 'jpop', { position: 'absolute', left: '690px', top: '26px', width: '270px', height: '270px', borderRadius: '50%', border: '8px solid #fff', boxShadow: '0 14px 30px rgba(0,0,0,.25)', backgroundImage: 'url(media/real/red-fox.jpg)', backgroundSize: '9600px 6400px', backgroundPosition: '-5065px -2865px', imageRendering: 'pixelated', transitionDelay: '.3s' });
      h(lens, '', { position: 'absolute', inset: '0', borderRadius: '50%', backgroundImage: 'linear-gradient(rgba(255,255,255,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.35) 1px, transparent 1px)', backgroundSize: '10px 10px' });
      tagAt(d, '<b>960 × 640</b> 칸의 색 점'); }
    // 2 이름표
    { const d = lay(); img(d, 'media/real/red-fox.jpg', '', full);
      h(d, '', { position: 'absolute', right: '26px', bottom: '26px', width: '440px', background: '#fff', borderRadius: '18px', padding: '18px 24px 20px', boxShadow: '0 14px 30px rgba(40,35,25,.2)' },
        '<div style="font-size:20px;font-weight:800;color:var(--muted)">C가 붙인 이름표</div>' +
        '<div style="font-size:42px;font-weight:900;letter-spacing:-.03em;margin:2px 0 8px">붉은여우 <i style="font-size:22px;color:var(--muted);font-weight:700">Vulpes vulpes</i></div>' +
        '<div style="display:flex;align-items:center;gap:14px"><div style="flex:1;height:22px;border-radius:6px;background:#EEE9DE;overflow:hidden"><div class="jgrow" style="height:100%;width:79.7%;background:var(--c);border-radius:6px"></div></div><b style="font-size:30px;color:var(--c)">79.7%</b></div>'); }
    // 3 참고 사진 4장
    { const d = lay(); const g = h(d, '', { position: 'absolute', inset: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: '14px' });
      (RUN?.refs || []).forEach((r, i) => { const c = h(g, 'jpop', { position: 'relative', overflow: 'hidden', borderRadius: '10px', transitionDelay: (i * 120) + 'ms' }); img(c, r.src, '', full); h(c, '', { position: 'absolute', right: '10px', top: '10px', width: '46px', height: '46px', borderRadius: '50%', background: 'var(--c)', color: '#fff', display: 'grid', placeItems: 'center', font: '900 28px var(--font)' }, '✓'); });
      h(d, 'chip', { left: '50%', top: '50%', translate: '-50% -50%' }, '받은 <b>12장</b> 중 <b>4장</b> 사용'); }
    // 4 배경 지우기(바둑판 = 투명)
    { const d = lay('checker'); img(d, 'media/pdf/cutout.png', 'jpop', { position: 'absolute', left: '50%', top: '47%', height: '86%', translate: '-50% -50%' }); tagAt(d, '바둑판 무늬 = <b>지워진 배경</b>'); }
    // 5·7·8 3D(아래 viewer가 위에 뜬다)
    const blank = () => { lay().style.background = '#fff'; };
    blank();
    // 6 깊이 + 관절
    { const d = lay(); const g = h(d, '', { position: 'absolute', inset: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', alignItems: 'center' });
      [['media/run/depth.jpg', '깊이 · 밝을수록 가깝다'], ['media/run/pose.jpg', '관절 17개 · 점과 선']].forEach(([src, t], i) => { const c = h(g, 'jpop', { transitionDelay: (i * 200) + 'ms' }); img(c, src, '', { width: '100%', borderRadius: '10px', display: 'block' }); h(c, '', { fontSize: '26px', fontWeight: '800', textAlign: 'center', marginTop: '12px' }, t); }); }
    blank(); blank();
    const LAY = [0, 1, 2, 3, 4, 5, 6, 7];
    // 3D 보기(카드 안쪽 자리에 겹친다) + 그 위 이름표
    const v = fox3d(s, 'media/models/run-original.glb', CX + 14, CY + 14, CW, CH, { at: 500, yaw: -0.9, spin: 0.35, camY: .35 });
    const ov = h(el, '', { position: 'absolute', left: px(CX + 14), top: px(CY + 14), width: px(CW), height: px(CH), pointerEvents: 'none' });
    const M3 = { 4: ['run-original', 'AI가 만든 원본 · 삼각형 <b>68,844</b>개'], 6: ['run-completed', 'C가 보완 · 삼각형 <b>294,220</b>개'], 7: ['run-model', '완성 · 삼각형 <b>900</b>개'] };
    const cap3 = h(ov, 'chip', { left: '22px', top: 'auto', bottom: '22px', opacity: 0, transition: 'opacity .4s' }, '');
    const files = h(ov, '', { position: 'absolute', right: '22px', top: '22px', display: 'flex', flexDirection: 'column', gap: '12px', opacity: 0, transition: 'opacity .5s' });
    ['GLB', 'STL', 'STEP', '3MF'].forEach(f => h(files, '', { padding: '10px 22px', borderRadius: '12px', background: 'var(--c)', color: '#fff', font: '900 26px var(--mono)', textAlign: 'center' }, f));

    // 오른쪽: 지금 단계 설명 + 앱 상태 줄에 실제로 뜬 문구
    const RX = 1230;
    const cnt = h(el, 'big', { left: px(RX), top: '432px', fontSize: '28px', color: 'var(--muted)' }, '');
    const nm = h(el, 'big', { left: px(RX), top: '476px', fontSize: '64px' }, '');
    const who = h(el, 'chip', { left: px(RX), top: '566px' }, '');
    const ex = h(el, '', { position: 'absolute', left: px(RX), top: '664px', width: '560px', fontSize: '31px', fontWeight: '700', lineHeight: '1.5', wordBreak: 'keep-all' }, '');
    const stt = h(el, 'status', { left: px(RX), top: '808px', width: '510px' }, '<span></span>');
    [cnt, nm, who, ex, stt].forEach((n, i) => s.rise(n, 600 + i * 90));
    const type = typer(s), sline = stt.firstChild;

    const show = (i, anim) => {
      const k = Math.max(0, i);
      const apply = () => {
        fill.style.transform = `scaleX(${i < 0 ? 0 : k / (L.length - 1)})`;
        sts.forEach((d, j) => { d.classList.toggle('on', i >= 0 && j === k); d.classList.toggle('done', i >= 0 && j < k); });
        lays.forEach((d, j) => d.classList.toggle('on', i >= 0 ? LAY[k] === j : j === 0));   // 처음엔 넣은 사진
        const m = i >= 0 && M3[k];
        v.style.visibility = m ? 'visible' : 'hidden';
        if (m) { v.setModel(`media/models/${m[0]}.glb`); cap3.innerHTML = m[1]; }
        cap3.style.opacity = m ? 1 : 0;
        files.style.opacity = i >= 0 && k === 7 ? 1 : 0;
      };
      if (anim) apply(); else instant(el, apply);
      stt.style.visibility = i < 0 ? 'hidden' : 'visible';
      if (i < 0) { cnt.innerHTML = ''; nm.innerHTML = '사진 1장에서'; ex.innerHTML = '위 <b>8단계</b>를 차례로 지나며<br><b>3D 모델</b>이 된다'; who.style.visibility = 'hidden'; sline.textContent = ''; return; }
      const t = L[k];
      cnt.innerHTML = `단계 <b style="color:var(--fox)">${k + 1}</b> / ${L.length}`;
      nm.innerHTML = t.t; who.style.visibility = 'visible';
      who.className = 'chip ' + t.who; who.textContent = t.wl; ex.innerHTML = t.ex;
      if (anim) [nm, who, ex].forEach(swapIn);
      type(sline, t.st.map(j => ST[j] || '').join('\n→ '), anim);
    };
    const ctl = stepper(s, show, [3600, 3800, 3800, 3400, 4400, 3800, 4400, 6500]);
    sts.forEach((d, i) => d.addEventListener('click', e => { e.stopPropagation(); ctl.jump(i); }));
    return s;
  },

  // ---------- C ↔ AI: 파일 상자로 주고받기 ----------
  relay(root) {
    const s = scene(root), el = s.el;
    title(s, '02 · 주고받는 순서', 'C는 <em>파일</em>로 맡기고, <em>파일</em>로 돌려받는다', null, { size: 68 });
    // 두 일꾼
    const card = (x, cls, name, sub, artName, at) => {
      const c = h(el, '', { position: 'absolute', left: px(x), top: '262px', width: '470px', height: '380px', borderRadius: '24px', border: `4px solid var(--${cls})`, overflow: 'hidden' });
      h(c, '', { padding: '14px 24px', background: `var(--${cls})`, color: '#fff', fontSize: '34px', fontWeight: '900', whiteSpace: 'nowrap' }, `${name}<span style="font-size:22px;font-weight:700;opacity:.85;margin-left:12px">${sub}</span>`);
      img(c, artName, '', { position: 'absolute', left: '50%', bottom: '14px', height: '255px', translate: '-50% 0', borderRadius: '10px' });
      s.rise(c, at); return c;
    };
    const cC = card(140, 'c', 'C 프로그램', '지휘 · 확인', 'media/dev/prep-ref.webp', 200);   // 실제 FRG1 파일(정리된 사진)
    const cA = card(1310, 'ai', 'AI 프로그램', 'Python', 'media/dev/r-original.webp', 350);   // TripoSR가 돌려준 실제 3D
    // 가운데 길 두 개
    wire(s, [[640, 400], [1290, 400]], { at: 600, dash: '4 16', width: 5, color: '#B8B0A0', label: ['사진 상자 →', 880, 292] });
    wire(s, [[1290, 560], [640, 560]], { at: 700, dash: '4 16', width: 5, color: '#B8B0A0', label: ['← 3D 상자', 900, 626] });
    const parcel = (x, y, cls, tag, what) => { const p = h(el, 'parcel', { left: px(x), top: px(y) }, `<b style="background:var(--${cls})">${tag}</b><span>${what}</span>`); return p; };
    const P1 = parcel(650, 340, 'c', 'FRG1', '정리한 사진');
    const P2 = parcel(1090, 500, 'ai', 'FMS1', '3D · 삼각형 68,844');
    const D = 440;
    // AI 쪽: 계산 진행 막대
    const prog = h(cA, '', { position: 'absolute', left: '24px', right: '24px', top: '74px', display: 'flex', alignItems: 'center', gap: '14px', fontSize: '22px', fontWeight: '800', color: 'var(--ai)', opacity: 0, transition: 'opacity .3s' }, '<span style="white-space:nowrap">계산 중</span><div style="flex:1;height:14px;border-radius:7px;background:var(--ai-soft);overflow:hidden"><i style="display:block;height:100%;width:0;background:var(--ai);transition:width 2.4s linear"></i></div>');
    const bar = prog.querySelector('i');
    // C 쪽: 이름표 확인 도장
    const stamp = h(cC, '', { position: 'absolute', right: '18px', top: '74px', padding: '8px 16px', borderRadius: '12px', border: '4px solid var(--c)', color: 'var(--c)', font: '900 26px var(--font)', background: '#fff', rotate: '-6deg', opacity: 0, transform: 'scale(1.6)', transition: 'opacity .3s, transform .4s cubic-bezier(.34,1.45,.55,1)' }, 'FMS1 ✓ 맞음');
    // 아래: 6단계 띠
    const SQ = [
      ['c', '사진을 <b>사진 상자</b>에<br>담아 파일로 쓴다', 'prepared.rgba'],
      ['c', 'AI 프로그램을<br><b>실행</b>한다', 'posix_spawn'],
      ['ai', '파일을 열어<br><b>3D 모양</b>을 계산', 'TripoSR'],
      ['ai', '결과를 <b>3D 상자</b>에<br>담아 파일로 쓴다', 'mesh.raw'],
      ['c', '돌아온 상자의<br><b>이름표</b>부터 확인', "'F','M','S','1'"],
      ['c', '점 · 삼각형을 꺼내<br><b>다음 단계</b>로', '면 줄이기'],
    ];
    const steps = SQ.map(([w, t, m], i) => { const wrap = h(el, '', { position: 'absolute', left: px(140 + i * 276), top: '676px' }); s.rise(wrap, 800 + i * 110); const d = h(wrap, 'lg', { width: '256px', padding: '16px 18px', borderRadius: '18px', fontSize: '25px', fontWeight: '700', lineHeight: '1.42', wordBreak: 'keep-all' }, `<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><span style="display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--${w});color:#fff;font:900 22px var(--font)">${i + 1}</span><span style="font-size:20px;font-weight:900;color:var(--${w})">${w === 'c' ? 'C' : 'AI'}</span></div>${t}<div style="margin-top:8px;font:700 18px var(--mono);color:var(--muted)">${m}</div>`); return d; });   // 흐리게·강조는 안쪽(d)에, 등장 움직임은 바깥(wrap)에
    // 맨 아래: C가 실제로 실행하는 명령
    const tm = h(el, 'status', { left: '140px', top: '904px', width: '1590px', padding: '14px 24px' }, '<span></span>');
    tm.classList.add('cmd'); s.rise(tm, 1300);
    const CMD = 'python triposr_bridge.py infer --input prepared.rgba --output mesh.raw';
    const type = typer(s), line = tm.firstChild;

    const show = (i, anim) => {
      const apply = () => {
        P1.style.opacity = i >= 0 && i <= 2 ? 1 : 0; P1.style.transform = i >= 2 ? `translateX(${D}px)` : 'none';
        P2.style.opacity = i >= 3 && i <= 4 ? 1 : 0; P2.style.transform = i >= 4 ? `translateX(${-D}px)` : 'none';
        prog.style.opacity = i >= 2 ? 1 : 0; bar.style.width = i >= 2 ? '100%' : '0';
        stamp.style.opacity = i >= 4 ? 1 : 0; stamp.style.transform = i >= 4 ? 'none' : 'scale(1.6)';
        if (anim && i === 4) { stamp.style.transitionDelay = '.8s'; } else stamp.style.transitionDelay = '0s';
        steps.forEach((d, j) => { d.style.opacity = i < 0 || j <= i ? 1 : .3; d.style.background = j === i ? '#fff' : 'transparent'; d.style.boxShadow = j === i ? '0 14px 30px rgba(40,35,25,.13)' : 'none'; d.style.transform = j === i ? 'translateY(-8px)' : 'none'; });
        if (i < 0) steps.forEach(d => (d.style.opacity = .3));
      };
      if (anim) apply(); else instant(el, apply);
      tm.style.visibility = i >= 1 ? 'visible' : 'hidden';   // 명령을 실행하는 단계부터
      if (i < 0) line.textContent = '';
      else if (i === 1) type(line, CMD, anim, 28);
      else if (!anim || i > 1) line.textContent = CMD;
      [cC, cA].forEach((c, j) => { c.style.boxShadow = i >= 0 && SQ[i][0] === (j ? 'ai' : 'c') ? `0 0 0 10px var(--${j ? 'ai' : 'c'}-soft)` : 'none'; });
    };
    stepper(s, show, [2400, 3000, 3200, 2200, 3000, 3200], { still: 4 });
    return s;
  },
};
