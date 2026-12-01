// 코드 장 「그림 먼저」: 처음엔 비유 그림을 크게 보여 주며 그림 속 사물 → 코드 뜻을 짚고,
// 다음을 누르면 그림이 오른쪽 위로 작아지고(누르면 다시 크게) 원래 코드 설명이 올라온다.
// 장 안의 단계(s.steps)는 맨 앞에 「그림」 한 단계를 끼워 넣은 것으로 바꾼다.
import { h, px, ART } from './kit.js';
import { instant } from './process.js';

const BIG = { x: 140, y: 300, w: 880 };      // 그림(4:3) 크게
const THUMB = { x: 1500, y: 40, w: 280 };    // 코드 설명 중 오른쪽 위

export function addCover(s, { img, rows, thumb = {} }) {
  const el = s.el, T = { ...THUMB, ...thumb };
  // 가림판은 결론 한 줄 바로 아래부터(그 아래에서 시작하는 코드 패널 머리가 비치지 않게)
  const lead = el.querySelector('.lead');
  const top = lead ? parseFloat(lead.style.top) + 44 : 250;
  h(el, 'cv-bg', { top: px(top) }).style.setProperty('--t', px(-top));   // 종이 결을 장 전체와 맞춘다
  const pic = h(el, 'cv-pic', { left: px(BIG.x), top: px(BIG.y), width: px(BIG.w), height: px(BIG.w * .75) }, `<img src="${ART(img)}">`);
  h(el, 'cv-rows', {}, rows.map(([a, b], i) => `<div style="animation-delay:${200 + i * 110}ms"><span class="no">${i + 1}</span><div><b>${a}</b><p>${b}</p></div></div>`).join(''));
  const small = `translate(${T.x - BIG.x}px, ${T.y - BIG.y}px) scale(${T.w / BIG.w})`;
  let on = true;
  const set = (v, anim) => {
    on = v;
    const apply = () => { el.classList.toggle('cv-on', v); pic.style.transform = v ? 'none' : small; pic.firstChild.classList.toggle('q9-zoom', !v); };
    anim ? apply() : instant(el, apply);
  };
  // 그림을 걷을 때 코드 쪽 등장 움직임을 처음부터 다시 보여 준다(그림에 가려 못 본 움직임)
  const reveal = () => { s.play(); set(false, true); };
  const inner = s.steps;
  s.steps = inner ? {
    n: inner.n + 1,
    get i() { return on ? -1 : inner.i + 1; },
    set: k => { if (k < 0) { set(true, true); inner.set(-1); return; } if (on) { reveal(); if (k > 0) inner.set(k - 1); } else inner.set(k - 1); },
    end: () => { set(false, false); inner.end(); },
  } : {
    n: 1,
    get i() { return on ? -1 : 0; },
    set: k => (k < 0 ? set(true, true) : on && reveal()),
    end: () => set(false, false),
  };
  s.onPlay(() => set(true, false));
  s.onStill(() => set(true, false));
  return s;
}

// 39장 이후 코드 장: 그림(gpt-image) · 그림 속 사물 → 코드 뜻
export const COVERS = {
  cheader: { img: 'v10-menu-kitchen', rows: [['메뉴판', '<code>.h</code> = 선언 — 무엇을 하는지'], ['주방', '<code>.c</code> = 정의 — 어떻게 하는지'], ['손님은 메뉴판만 본다', '다른 파일은 <code>fauna.h</code>만 #include']] },
  vinclude: { img: 'v10-paste', rows: [['빈자리', '<code>#include "fauna.h"</code> 줄'], ['붙일 종이', '<code>fauna.h</code>에 적힌 내용'], ['풀칠', '컴파일 전에 전처리기가 그대로 복사']] },
  cbuild: { img: 'v10-library-box', rows: [['작은 부품', '<code>.c</code> 파일 16개 → <code>.o</code>'], ['큰 상자 하나', '코어 라이브러리 <code>libaaanimal_core.a</code>'], ['기계 3대', '맥 앱 · 터미널 · 시험 프로그램이 같이 쓴다']] },
  ccall: { img: 'v10-conveyor', rows: [['컨베이어', '<code>fs_generate()</code> 함수 하나'], ['작업대', '다른 파일의 함수 10개'], ['지나가는 사진', '차례로 거치며 3D가 된다']] },
  cgoto: { img: 'v10-detour', rows: [['검문소', '<code>if(!함수())</code> 로 성공 확인'], ['내려간 차단기', '0이 돌아옴 = 실패'], ['반납 창구', '<code>done:</code> 에서 빌린 것을 free']] },
  vgoto: { img: 'v10-boxes-return', rows: [['빈 상자', '처음엔 전부 <code>{0}</code>'], ['채운 상자', '성공한 단계만 메모리를 빌린다'], ['반납 수레', '<code>done</code>에서 한꺼번에 free']] },
  cfile: { img: 'v10-parcel-label', rows: [['송장', '맨 앞 12바이트 <code>header[3]</code>'], ['상자 속 타일', '사진 픽셀(RGBA)'], ['받는 사람', '송장부터 확인하고 연다 (<code>fread</code>)']] },
  cspawn: { img: 'v10-two-workshops', rows: [['공방 두 곳', 'C 프로그램 · Python 프로그램'], ['따로 일한다', '<code>posix_spawn</code>으로 따로 실행'], ['쪽지가 흐르는 관', '<code>pipe</code> — 진행 문구를 받는다']] },
  ccancel: { img: 'v10-flag-stop', rows: [['빨간 버튼', '앱의 취소 버튼'], ['올라간 깃발', '취소 표시 하나만 바꾼다'], ['일하다 깃발 확인', '<code>fs_cancelled()</code> 38곳에서 보고 멈춘다']] },
  cstruct: { img: 'v10-bento', rows: [['도시락 하나', '<code>struct Vertex</code> = 점 1개'], ['칸마다 다른 것', '<code>p[3]</code> 좌표 · <code>color[4]</code> 색 · …'], ['도시락 크기', '점 1개 = 72바이트']] },
  cindex: { img: 'v10-lockers', rows: [['사물함 벽', '점 배열 <code>m->vertices</code>'], ['번호표', '삼각형이 가진 번호 <code>v[0]</code>'], ['열린 칸', '<code>vertices[5]</code> → 좌표가 나온다']] },
  cmalloc: { img: 'v10-rental', rows: [['창고 상자', '<code>malloc</code> — 점 개수만큼 빌린다'], ['필요한 만큼만', '사진마다 점 개수가 달라서'], ['반납구', '<code>free</code> — 다 쓰면 돌려준다']] },
  cloop: { img: 'v10-grid-scan', rows: [['격자 판', '사진의 픽셀 칸'], ['돋보기가 한 줄씩', '바깥 <code>for</code> = 줄(y) · 안쪽 <code>for</code> = 칸(x)'], ['주황 칸', '동물 칸을 만나면 상자를 넓힌다']] },
  cwalk: { img: 'v10-crop-square', rows: [['점선 네모', '동물을 감싼 상자 <code>xmin~xmax</code>'], ['가위', '그 부분만 잘라 낸다'], ['회색 판', '정사각형 가운데에 놓는다']] },
  cbudget: { img: 'v10-detail-steps', rows: [['조각이 적은 조각상', '삼각형 900개로 먼저'], ['점점 자세히', '1,350 → 1,800 → 2,400개'], ['체크 표시', '닮음 0.94 이상이면 <code>break</code>']] },
  ctest: { img: 'v10-donut-test', rows: [['도넛 모형', '정답을 아는 모양으로 시험'], ['자로 재기', '결과를 숫자로 확인'], ['체크 표시', '시험 20개 통과 (1.35초)']] },
};
