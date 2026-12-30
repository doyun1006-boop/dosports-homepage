import { DAYS, hours, lessonWish, readSchedule, stillListed } from '../lessons.js';
import { createSchedule, gradesOf, bandOf, lessonStatus } from '../schedule.js';

(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let reduce = preference.matches;
const params = new URLSearchParams(location.search);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nw = s => `<span class="nw">${s}</span>`;
const P = {
  apply:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  schedule:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  chat:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  shirt:'<path d="M8 3l-5 3 2 5 3-1v11h8V10l3 1 2-5-5-3a4 4 0 0 1-8 0z"/>',
  bus:'<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M8 18v3M16 18v3"/><circle cx="8" cy="14.5" r=".8"/><circle cx="16" cy="14.5" r=".8"/>',
  pin:'<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
};
const ic = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
const TRIAL_FAQ = () => ['체험 수업이 있나요?', '체험·상담 신청을 남겨 주시면 가능한 반과 일정을 안내해 드려요.'];
const S = {
  basketball:{
    key:'basketball', name:'DO basketball', local:'농구교실', word:['DO','basketball'], short:'농구',
    tag:'즐겁게 시작하는 DO 농구부터, 개인 기술을 다듬는 심화·대표반까지.',
    map:'https://map.naver.com/p/search/%EC%84%9C%EC%9A%B8%20%EC%86%A1%ED%8C%8C%EA%B5%AC%20%EC%82%BC%EC%A0%84%EB%A1%9C%2072-1', highlight:'스킬 트레이닝 · 심화·대표반',
    addr:'서울 송파구 삼전로 72-1', addrSub:'대치해법수학 건물', facility:'실내 전용 코트',
    photo:'/assets/facility-basketball.webp', photoAlt:'농구교실 실내 전용 코트',
    tel:'02-425-3278', telHref:'tel:02-425-3278', kakao:'https://pf.kakao.com/_rxjYLb/chat',
    fees:true, bus:true,
    process:[
      ['DO','취미','공과 친해지고 게임을 즐기는 흥미 중심 수업'],
      ['DEVELOP','성장','드리블·패스·슈팅 기본기 + 기초체력 + 5:5 팀플레이'],
      ['OVERCOME','심화·대표','개인 기술을 집중적으로 다듬는 심화 수업과 대표반 과정'],
    ],
    faq:[
      ['대회에도 나가나요?','제7회 송파구청장배 농구대회에 U9~U12 여러 팀이 출전했습니다.'],
      ['유니폼은 어떻게 신청하나요?',"신청 센터의 '다니고 있어요'에서 종목별 유니폼 신청서로 접수합니다."],
      ['차량 운행이 되나요?','엘스·트리지움·리센츠 등 단지별 정류장이 있습니다. 차량 배정과 노선은 상담 때 안내합니다. 3개월 선납 시 차량비가 면제됩니다.'],
    ],
  },
  soccer:{
    key:'soccer', name:'STOPIA FC', local:'축구교실', word:['STOPIA','FC'], short:'축구',
    tag:'취미(기초)부터 성장·심화·대표반까지, 전 과정을 STOPIA FC 커리큘럼으로 배웁니다.',
    map:'https://map.naver.com/p/search/%EC%84%9C%EC%9A%B8%20%EC%86%A1%ED%8C%8C%EA%B5%AC%20%EC%84%9D%EC%B4%8C%ED%98%B8%EC%88%98%EB%A1%9C%2092', highlight:'연령·수준별 수업',
    addr:'서울 송파구 석촌호수로 92', addrSub:'KB국민은행 · 필즈더클래스 건물', facility:'실내 인조잔디 100평',
    photo:'/assets/facility-soccer.webp', photoAlt:'STOPIA FC 실내 인조잔디 구장',
    tel:'02-420-3278', telHref:'tel:02-420-3278',
    process:[
      ['DO','취미·기초','공과 친해지고 놀이와 미니 게임으로 축구의 기본 동작을 배웁니다.'],
      ['DEVELOP','성장','볼 터치·패스·드리블을 연습하고 팀플레이를 익힙니다.'],
      ['OVERCOME','심화·대표반','경기 상황에 맞는 전술을 연습하고 대회 출전을 준비합니다.'],
    ],
    faq:[
      ['축구를 처음 배워도 STOPIA FC 수업을 들을 수 있나요?','네. 취미(기초)부터 성장·심화·대표반까지 전 과정을 STOPIA FC 커리큘럼으로 운영합니다. 처음 시작하는 아이는 연령과 수준에 맞는 기초반에서 배울 수 있습니다.'],
      ['어디에서 수업하나요?','석촌호수로 92 실내 인조잔디 100평 구장에서 수업합니다.'],
      ['문의 연락처가 농구교실과 다른가요?','네. 축구교실은 02-420-3278로 전화해 주세요.'],
    ],
  },
};
const ORDER = Object.keys(S);
ORDER.forEach(k => S[k].faq.push(TRIAL_FAQ(k)));
const FORMS = {
  membership: () => 'https://docs.google.com/forms/d/e/1FAIpQLSei66NBV9sAb4VYtTs1YrjGKy6UbBY1Wb343fRVLV4VsrYB4A/viewform?usp=header',
  special:    () => 'https://docs.google.com/forms/d/1yTh77MtHvM2AvD4Dyq1pRTf5t-_stKnjQ8hQmJBEg60/viewform',
  uniform:    k => ({ basketball:'https://forms.gle/eRoAjdTH8Be9Tvxg6', soccer:'https://forms.gle/8AhjpJpz3G3CST7A6' })[k],
};
const formLink = (id, k, cls, inner, attrs="") =>
  `<a ${attrs} class="${cls}" href="${FORMS[id](k)}" target="_blank" rel="noopener">${inner}<span class="sr-only"> (새 창)</span></a>`;
const crestSrc = "/assets/stopia-fc-shield.webp";
function teamMark(k){
  const paired = k === 'soccer';
  const label = paired ? "DO × STOPIA FOOTBALL CLUB · JAMSIL" : "DO · JAMSIL";
  return `<span class="wall${paired ? " pair" : ""}" role="img" aria-label="${label}">
    <span class="insignia"><span class="do-mark" aria-hidden="true"></span>${paired ? `<span class="cross" aria-hidden="true"></span><span class="crest"><img width="480" height="512" src="${crestSrc}" alt="STOPIA FOOTBALL CLUB 독수리 방패"></span>` : ""}</span>
    <span class="sign-caption" aria-hidden="true"><b>JAMSIL</b></span>
  </span>`;
}
const partnerMark = `<figure class="partner-sign">${teamMark('soccer')}</figure>`;
const wordHTML = k => `${esc(S[k].word[0])} <em>${esc(S[k].word[1])}</em>`;
const sShort = k => S[k].short;
const localName = s => s.local || s.name;
const pickName = s => `${s.short} · <strong class="nw">${s.name}</strong>`;
const FEES_2027 = `<p class="fee-note">${ic('info')}<span>2027년 교육비 조정 예정 · 신규 1월·기존 4월 적용 · 교육비는 상담 때 안내합니다. <a href="#news/fees">자세히</a></span></p>`;
const WINTER_BUS = '특강 차량은 주 2회 이상 신청 시 배정 · 26-27 겨울방학특강 전용 기준';
const FLOWS = {
  trial: {t:'체험·상담 신청', g:'new', i:'star', d:'체험수업과 반 배정 상담을 한 번에'},
  membership: {t:'유소년 신규회원가입서', g:'new', i:'apply', d:'상담 후 등록하는 아이의 가입 정보와 희망 수업', badge:'상담 후 작성'},
  special: {t:'26-27 겨울방학특강 신청', g:'cur new', i:'bolt', d:'회당 60분 3만원 · 80분 4만원', badge:'모집중', hot:true},
  uniform: {t:'유니폼 신청',     g:'cur', i:'shirt', d:'재원생 유니폼 사이즈 신청', badge:'구글 신청서'},
  bus:     {t:'차량 신청',       g:'cur', i:'bus',   d:'엘스·트리지움·리센츠 등 단지별 정류장', badge:'배정·노선 상담 시 안내'},
};
const st = { sport: 'basketball', view: 'home', applyTab: 'new', seen: false };
let tt;
function toast(msg){ const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(()=>t.classList.remove('on'), 2600); }
const telText = k => nw(esc(S[k].tel));
const telLink = k => `<a class="tel-link" data-sport="${k}" href="${S[k].telHref}" aria-label="${esc(S[k].name)} 전화 걸기 ${esc(S[k].tel)}">${telText(k)}</a>`;
function telBtn(k, cls='btn btn-ghost', label='전화 걸기'){
  const s=S[k];
  return `<a class="${cls}" href="${s.telHref}" aria-label="${esc(s.name)} 전화 걸기 ${esc(s.tel)}">${ic('phone')}<span>${esc(label)}</span></a>`;
}
function kakaoBtn(k, cls='btn btn-ghost', label='카톡', short=false){
  const s = S[k];
  if (s.kakao) return `<a class="${cls}" href="${s.kakao}" target="_blank" rel="noopener" aria-label="${esc(s.name)} 카톡 상담">${ic('chat')}<span>${esc(label)}</span></a>`;
  return '';
}
function markNav(){
  $$('[data-nav]').forEach(a => {
    a.dataset.nav === st.view ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current');
    if (a.dataset.nav === 'sport') a.setAttribute('href', '#sport/' + st.sport);
  });
  $$('.rail-sports button').forEach(b => st.view==='sport' && b.dataset.go===st.sport ? b.setAttribute('aria-current','true') : b.removeAttribute('aria-current'));
}
const keepBrands = text => esc(text).replace(/02-\d{3,4}-\d{4}|DO SPORTS|DO basketball|STOPIA FC|DO × [A-Z ]+/g, nw);
const secFor = k => [['s-about','위치·시설'],['s-course','과정·요금'],...(S[k].bus?[['s-bus','차량']]:[]),['s-faq','FAQ']];
function feeBlock(k){
  if (!S[k].fees) return `
      <section class="blk wide" aria-labelledby="b-fee">
        <p class="lbl">정규반 · 특강</p>
        <h3 id="b-fee">수강료</h3>
        <p>수강료는 수업 요일과 반에 맞춰 상담 때 안내합니다.</p>
        ${FEES_2027}<div class="row-btns">${telBtn(k,"btn btn-ink","축구교실 전화 상담")}</div>
      </section>`;
  return `
      <section class="blk wide" aria-labelledby="b-fee">
        <p class="lbl">정규반</p>
        <h3 id="b-fee">정규반 수강료</h3><p class="fee-period">2026년 12월 31일까지 등록한 회원 기준 · 2027년 3월분까지</p><p>2027년 1월 이후 신규 등록 교육비는 상담 때 안내합니다.</p>
        <dl class="fees">
          <div><dt><b>정규 · 평일</b><small>60분 수업 · 월 4회</small></dt><dd><span class="num">100,000</span><small>원</small></dd></div>
          <div><dt><b>정규 · 주말</b><small>70분 수업 · 월 4회</small></dt><dd><span class="num">120,000</span><small>원</small></dd></div>
        </dl>
        <p class="fee-note">${ic('info')}<span>DO 수업 주 2회 이상 + 3개월 선납 시 10% 추가 할인 · 3개월 선납 시 차량비 면제</span></p>
        <p class="fee-note">${ic("info")}<span>기존 회원은 2027년 4월부터 교육비가 조정됩니다. <a href="#news/fees">자세히</a></span></p>
      </section>
      <section class="blk wide" aria-labelledby="b-winter"><p class="lbl">26-27 겨울방학특강 · 모집중</p><h3 id="b-winter">특강 수강료</h3><dl class="fees">
          <div><dt><b>특강 · 60분</b><small>회당</small></dt><dd><span class="num">30,000</span><small>원</small></dd></div>
          <div><dt><b>특강 · 80분</b><small>회당</small></dt><dd><span class="num">40,000</span><small>원</small></dd></div>
        </dl>
        <p class="fee-note">${ic("bus")}<span>${WINTER_BUS}</span></p>
        <div class="row-btns">${formLink("special",k,"btn btn-ink","특강 신청")}<a href="#news/winter" class="btn btn-ghost">특강 안내</a></div>
      </section>`;
}
function busBlock(k){
  if(!S[k].bus) return '';
  return `
      <section class="blk wide" id="s-bus" aria-labelledby="b-bus">
        <p class="lbl">차량</p>
        <h3 id="b-bus">단지별 정류장 운행</h3>
        <ul class="bus-list">
          <li>${STOPS.slice(0,-1).join(" · ")}</li>
          <li>노선과 탑승 시간은 상담 후 확정됩니다.</li>
          <li>3개월 선납 시 차량비 면제</li>
        </ul>
        <div class="row-btns"><button type="button" class="btn btn-ghost" data-flow="bus" data-preset="${k}">${ic('bus')}차량 신청</button></div>
      </section>`;
}
function renderSport(){
  const k = st.sport, s = S[k], fc = k === 'soccer';
  const v = $('#view-sport');
  v.dataset.sport = k;
  v.setAttribute('aria-labelledby','h-sport');
  const steps =
    `<ol class="course-list">${s.process.map(([stage,level,desc])=>`<li>
          <div><h4><b>${stage}</b> <span>(${esc(level)})</span></h4> <p>${keepBrands(desc)}</p></div>
        </li>`).join('')}</ol>`;
  v.innerHTML = `
  <header class="hero team-hero" data-sport="${k}">
    <div class="switch" role="group" aria-label="종목 바꾸기">
      ${ORDER.map(x=>`<button type="button" data-go="${x}" aria-pressed="${x===k}" aria-label="${sShort(x)}">${esc(S[x].short)}</button>`).join('')}
    </div>
    <div class="team-sign">${teamMark(k)}</div>
    <div class="hero-txt">
      <div class="team-title">
        <h1 class="word" id="h-sport"><span class="sr-only">${esc(s.name)}</span><span aria-hidden="true">${wordHTML(k)}</span></h1>
        <p class="kname">${esc(localName(s))}</p>
      </div>
      <p class="tag">${keepBrands(s.tag)}</p>
      <div class="quick-facts"><span>${esc(s.facility)}</span><span>${esc(s.highlight)}</span></div>
    </div>
  </header>
  <nav class="secnav" aria-label="종목 정보 바로가기">${secFor(k).map(([id,l],i)=>`<a href="#sport/${k}/${id}" data-sec="${id}" ${i===0?'aria-current="true"':''}>${l}</a>`).join('')}</nav>
  <div class="sport-grid">
    <div class="sport-col">
      <section class="blk wide" id="s-about" aria-labelledby="b-loc">
        <p class="lbl">위치 · 시설</p>
        <h3 id="b-loc">${nw(esc(s.addr))}</h3>
        <p>${s.addrSub ? esc(s.addrSub) + ' · ' : ''}${esc(s.facility)}</p>
        <div class="loc-media">
          <figure class="loc-photo"><img src="${s.photo}" alt="${esc(s.photoAlt)}" loading="lazy"></figure>
        </div>
        <div class="row-btns">
          <a class="btn btn-ink" href="${s.map}" target="_blank" rel="noopener">${ic("pin")}네이버 지도</a>
          <button type="button" class="btn btn-ghost" data-copy="${esc(s.addr)}">${ic('copy')}주소 복사</button>
        </div>
      </section>
      <section class="blk wide" id="s-course" aria-labelledby="b-proc">
        <p class="lbl">성장 과정</p>
        <h3 id="b-proc">${esc(s.name)} 단계별 과정</h3>
        ${fc ? partnerMark : ''}
        ${steps}
      </section>
      ${feeBlock(k)}
      <div class="inline-actions"><a class="btn btn-ghost" href="#schedule" data-schsport="${k}">실시간 시간표 보기 →</a>${formLink("membership",k,"btn btn-acc",FLOWS.membership.t)}</div>
      ${busBlock(k)}
      <section class="blk wide" id="s-faq" aria-labelledby="b-faq">
        <p class="lbl">자주 묻는 질문</p>
        <h3 id="b-faq">${esc(s.name)} FAQ</h3>
        <a href="#home/parents" class="family-link">학부모 FAQ ${ic('arrow')}</a>${s.faq.map(([q,a],i)=>`<details ${i===0?'open':''}><summary>${esc(q)}</summary><p>${keepBrands(a).replace(telText(k),()=>telLink(k))}</p></details>`).join('')}
      </section>
    </div>
    <aside class="action-card" data-sport="${k}" aria-label="${esc(s.name)} 신청·연락">
      <div class="ac-w" aria-hidden="true">${wordHTML(k)}</div>
      <p>${esc(localName(s))} 담당에게 문의하세요.</p>
      <button type="button" class="btn btn-ink" aria-label="${esc(s.name)} ${FLOWS.trial.t}" data-flow="trial" data-preset="${k}">${ic('star')}${FLOWS.trial.t}</button>
      ${formLink("membership",k,"btn btn-ghost",FLOWS.membership.t)}
      <div class="line"></div>
      <span class="tel">${telLink(k)}</span>
      ${telBtn(k,'btn btn-ghost','전화 걸기')}
      ${kakaoBtn(k,'btn btn-ghost','카톡 상담')}
      <a class="btn btn-ghost" href="#schedule" data-schsport="${k}">${ic('schedule')}실시간 시간표 보기</a>
    </aside>
  </div>`;
  const bar = $('#action-bar');
  bar.dataset.sport = k;
  bar.innerHTML = `<button type="button" class="btn btn-acc" aria-label="${esc(s.name)} ${FLOWS.trial.t}" data-flow="trial" data-preset="${k}">${FLOWS.trial.t}</button>
    ${telBtn(k,'btn btn-ghost sq')}${kakaoBtn(k,'btn btn-ghost sq')}`;
}
function markSec(id){ $$('.secnav a').forEach(a => a.dataset.sec === id ? a.setAttribute('aria-current','true') : a.removeAttribute('aria-current')); }
let secMotion = 0;
function finishSecMotion(){
  if (!secMotion) return;
  clearTimeout(secMotion); secMotion = 0;
  requestSecUpdate();
}
function updateSec(){
  if (st.view !== 'sport' || secMotion) return; const SEC=secFor(st.sport);
  let cur = SEC[0][0]; const th = innerHeight * .35;
  for (const [id] of SEC){ const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= th) cur = id; }
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = SEC[SEC.length-1][0];
  markSec(cur);
}
let secRaf = 0;
function requestSecUpdate(){
  if (st.view === 'sport' && !secRaf) secRaf = requestAnimationFrame(() => { secRaf = 0; updateSec(); });
}
addEventListener('scroll',requestSecUpdate,{passive:true});
addEventListener('resize',requestSecUpdate);
for (const event of ['scrollend','wheel','pointerdown','keydown']){
  addEventListener(event,finishSecMotion,{passive:true});
}
function goSec(id, smooth){
  const el = document.getElementById(id); if (!el) return;
  const animate = smooth && !reduce;
  clearTimeout(secMotion);
  secMotion = animate ? setTimeout(finishSecMotion, 1200) : 0;
  markSec(id);
  { const h = $('h3',el); h.tabIndex = -1; h.focus({preventScroll:true}); }
  el.scrollIntoView({behavior: animate ? 'smooth' : 'auto', block:'start'});
}
function sportSwitch(k, inSheet=false){
  return `<div class="sport-select" role="group" aria-label="신청 종목">
    ${ORDER.map(x=>`<button type="button" data-sport="${x}" data-${inSheet?'flowsport':'appsport'}="${x}" aria-pressed="${k===x}" tabindex="${k===x?0:-1}"><i aria-hidden="true"></i>${sShort(x)}</button>`).join('')}
  </div>`;
}
function setApplySport(k){
  if (!ORDER.includes(k)) return returnHome();
  st.sport=k; st.seen=true; document.body.dataset.sport=k;
  history.replaceState({sport:k},'', location.href);
  markNav(); renderApply();
  $(`[data-appsport="${k}"]`).focus({preventScroll:true});
}
function renderApply(){
  const g = st.applyTab;
  $('#view-apply').innerHTML = `
  <div class="page-head"><p class="eyebrow rule">APPLICATION CENTER</p>
    <div class="apply-head"><h1 class="h1" id="h-apply">신청 센터</h1>${sportSwitch(st.sport)}</div>
    <p class="lead">체험과 상담은 한 번에 신청할 수 있어요. 가입서·특강·유니폼은 구글 신청서에서 작성해 주세요.</p>
  </div>
  <div class="seg" role="tablist" aria-label="신청 구분">
    <button type="button" role="tab" id="t-new" aria-selected="${g==='new'}" aria-controls="p-flows" data-apptab="new" tabindex="${g==='new'?0:-1}">처음이에요</button>
    <button type="button" role="tab" id="t-cur" aria-selected="${g==='cur'}" aria-controls="p-flows" data-apptab="cur" tabindex="${g==='cur'?0:-1}">다니고 있어요</button>
  </div>
  <div class="flows" id="p-flows" role="tabpanel" aria-labelledby="t-${g}">
    ${Object.entries(FLOWS).filter(([id,f])=>f.g.split(" ").includes(g) && (id!=="bus" || S[st.sport].bus)).map(([id,f])=>{const inner=`
        <span class="ic">${ic(f.i)}</span>
        <span><span class="ft"><b>${esc(f.t)}</b>${f.badge?`<span class="badge">${esc(f.badge)}</span>`:""}</span><span class="fd">${esc(f.d)}</span></span>
        ${ic('arrow','fa')}
        <span class="go-txt" aria-hidden="true">${id==='membership'?'작성하기':'시작하기'} ${ic('arrow')}</span>
      `; const cls="flow"+(f.hot?" hot":""),label=`aria-label="${esc(S[st.sport].name)} ${esc(f.t)}"`;return FORMS[id]?formLink(id,st.sport,cls,inner,label):`<button type="button" class="${cls}" ${label} data-flow="${id}" data-preset="${st.sport}">${inner}</button>`}).join("")}
  </div>
  `;
}
const schedule = createSchedule({
  host: $('#view-schedule'), sports:S, esc,
  isActive: () => st.view === 'schedule' && !isOpen(),
  onSport(k) {
    if (!ORDER.includes(k)) return;
    st.sport = k; st.seen = true;
    document.body.dataset.sport = k;
    history.replaceState({sport:k}, '', location.href);
    markNav(); schedule.enter(k);
  },
  onLesson: openLesson,
});

function openLesson(l) {
  const status = lessonStatus(l), k = l.category;
  sheetKind = {k:'lesson', sport:k, id:l.id};
  const rows = [['요일',l.day+'요일'],['시간',hours(l)],['학년',l.grade],['장소',l.place]];
  plainSheet(S[k].name,
    `<div class="lesson-summary">
       <span class="slot-status" data-status="${l.unconfirmed?'pending':l.registrationStatus}">${status.label}</span>
       <h3>${esc(l.name)}</h3>
     </div>
     <dl class="sum">${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
     <p class="sub">${status.trial ? '체험 일정은 상담 후 확정됩니다.' : '상담 후 수업 가능 여부를 안내해 드립니다.'}</p>`,
    `<button type="button" class="btn btn-acc" data-lessonflow>${status.action} ${ic('arrow')}</button>`,k);
  $('[data-lessonflow]').onclick = () => {
    if (schedule.valid(l)) openFlow('trial', k, l);
    else {
      closeSheet();
      toast('시간표가 변경됐어요. 수업을 다시 선택해 주세요.');
      schedule.refresh(true);
    }
  };
}

function pickedLesson() {
  const l = F.lesson;
  return `<div class="picked-lesson">
    <b>선택한 수업 · ${esc(l.day)}요일 ${hours(l)}</b>
    <span>${esc(l.name)} · ${esc(l.grade)}</span>
    ${F.step===2 ? `<button type="button" data-unlesson>${isLesson()?'다른 시간으로 신청':'수업 선택 해제'}</button>` : ''}
  </div>`;
}
const PHOTOS=[["/assets/winter-2627-1-info.webp","26-27 겨울방학특강 1/5 모집 안내: 기간 1차 1.4~1.29, 2차 2.15~2.26, 종목 농구·축구·배드민턴, 60분 30,000원·80분 40,000원"],["/assets/winter-2627-2-schedule.webp","26-27 겨울방학특강 2/5 시간표: 농구·축구·배드민턴 시간대별 수업과 대상"],["/assets/winter-2627-3-guide.webp","26-27 겨울방학특강 3/5 교육비·팀수업·환불 안내"],["/assets/winter-2627-4-curriculum.webp","26-27 겨울방학특강 4/5 종목·레벨별 커리큘럼"],["/assets/winter-2627-5-apply.webp","26-27 겨울방학특강 5/5 신청 방법: dosportsclub.com 온라인 신청 후 상담·반 배정, 결제, 차량·수업 안내"],["/assets/tournament-songpa7-01.webp","제7회 송파구청장배 농구대회: 대회 첫날 경기 전, 상대 팀과 나란히 선 U12 친구들"],["/assets/tournament-songpa7-02.webp","제7회 송파구청장배 농구대회: 형광 조끼를 입고 줄을 맞춰 선 친구들"],["/assets/tournament-songpa7-03.webp","제7회 송파구청장배 농구대회: 경기 사이 코치님과 작전 회의"],["/assets/tournament-songpa7-04.webp","제7회 송파구청장배 농구대회: 상대 슛을 막으려 손을 높이 뻗은 수비"],["/assets/tournament-songpa7-05.webp","제7회 송파구청장배 농구대회: 드리블로 수비를 뚫고 나가는 모습"],["/assets/tournament-songpa7-06.webp","제7회 송파구청장배 농구대회: 행운상을 받은 친구들"],["/assets/tournament-songpa7-07.webp","제7회 송파구청장배 농구대회: 둘째 날, 코치님과 손을 모아 힘을 내는 U9 친구들"],["/assets/tournament-songpa7-08.webp","제7회 송파구청장배 농구대회: 몸을 풀며 드리블 연습"],["/assets/tournament-songpa7-09.webp","제7회 송파구청장배 농구대회: U11 경기, 공을 지키며 다음 움직임을 살피는 모습"],["/assets/tournament-songpa7-10.webp","제7회 송파구청장배 농구대회: 메달을 걸고 대회 현수막 앞에서 단체 사진"],["/assets/tournament-songpa7-11.webp","제7회 송파구청장배 농구대회: U11 친구들도 메달을 들고 활짝"]];
const photoGroups=[[0,5,"26-27 겨울방학특강"],[5,16,"대회 사진"]];
function newsGallery(g){
 const [start,end,title]=photoGroups[g];
 return `<div class="photos g${g}" role="group" aria-label="${title}">${PHOTOS.slice(start,end).map(([src,alt],i)=>`<button type="button" data-gallery="${start+i}" aria-label="${esc(alt)} 크게 보기"><img loading="lazy" src="${src.replace('.webp','-thumb.webp')}" alt=""><span>${i+1} / ${end-start}</span></button>`).join('')}</div>`;
}
function openPhoto(i){
 if(!PHOTOS[i])return;
 sheetKind = {k:'photo',i};
 const [src,alt]=PHOTOS[i], [start,end,title]=photoGroups.find(([a,b])=>i>=a&&i<b);
 plainSheet(`${title} · ${i+1-start}/${end-start}`,`<figure class="lightbox" style="margin:0"><a href="${src}" target="_blank" rel="noopener" aria-label="원본 열기"><img src="${src}" alt="${esc(alt)}"></a><p>${esc(alt)}</p><a href="${src}" target="_blank" rel="noopener">원본 크게 보기 ↗</a></figure>`,
 `<button type="button" class="btn btn-ghost" data-gallery="${i===start?end-1:i-1}">이전 사진</button><button type="button" class="btn btn-ink" data-gallery="${i===end-1?start:i+1}">다음 사진</button>`);
}
// Dates are local to the club. Month keys and event ranges come from the published schedule.
async function mountCalendar(host) {
  try {
    const res = await fetch('/data/calendar.json', {cache:'no-cache', signal:AbortSignal.timeout(8000)});
    if (!res.ok) throw Error('Calendar unavailable');
    const data = await res.json();
    if (host.isConnected) showCalendar(host, data);
  } catch {
    host.innerHTML = '<p role="status">월간 일정을 불러오지 못했어요. 다시 시도하거나 문의해 주세요.</p><button type="button" class="btn btn-ghost">다시 시도</button> <button type="button" class="btn btn-ghost" data-open="contact">전화·상담 문의</button>';
    $('button', host).onclick = () => {
      host.textContent = '일정을 불러오고 있어요.';
      mountCalendar(host);
    };
  }
}

function showCalendar(host, {version, defaultMonth, months, events}) {
  const validDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
  const keys = Object.keys(months).filter(k => validDate(k + '-01') && months[k]).sort();
  if (version !== 1 || !keys.length || !Array.isArray(events)) throw Error('Invalid calendar');
  const types = {class:'수업 회차',off:'휴무','no-class':'수업 없음','cross-month':'다른 달 수업',special:'겨울방학특강'};
  const valid = events.filter(e => e && typeof e.type === 'string' && Object.hasOwn(types, e.type) && e.label &&
    validDate(e.start) && (!e.end || (validDate(e.end) && e.end >= e.start)) &&
    (!e.weekdays || Array.isArray(e.weekdays)));
  const today = new Date().toLocaleDateString('sv-SE', {timeZone:'Asia/Seoul'});
  const current = today.slice(0,7);
  const weekdays = [...'일월화수목금토'];
  const monthNames = keys.map(key => `${key.slice(0,4)}년 ${Number(key.slice(5))}월`);
  const initial = keys.includes(defaultMonth) && current < defaultMonth ? defaultMonth : current;
  let index = keys.findIndex(key => key >= initial);
  if (index < 0) index = keys.length - 1;

  // Weekday entries use parentheses for the month a lesson counts towards.
  function weekdayDates(dates) {
    return String(dates).split(' · ').map(date => /\(\d+월 /.test(date)
      ? `<strong class="cal-shift">${esc(date)}</strong>` : esc(date)).join(' · ');
  }

  function draw() {
    const key = keys[index];
    const [year, month] = key.split('-').map(Number);
    const {summary, otherDates, notes = [], weekdays: schedule = {}, winter} = months[key];
    const offset = new Date(year, month - 1, 1).getDay();
    const count = new Date(year, month, 0).getDate();
    const days = Array.from({length:count}, (_,i) => {
      const n = i + 1, weekday = (i + offset) % 7;
      const iso = key + '-' + String(n).padStart(2,'0');
      const items = valid.filter(e => e.start <= iso && iso <= (e.end || e.start) && (!e.weekdays || e.weekdays.includes(weekday)));
      return {date:`${month}월 ${n}일(${weekdays[weekday]})`, items};
    });
    const todayNum = current === key ? Number(today.slice(-2)) : 0;
    const tabStop = todayNum || 1;
    const legend = Object.entries(types).filter(([type]) => days.some(d => d.items.some(e => e.type === type)));

    function cell(n) {
      if (n < 1 || n > count) return '<td></td>';
      const {date, items} = days[n-1], main = items[0];
      const title = items.map(e => e.holiday ? `${e.label}, ${e.holiday} 정상 수업` : e.label).join(', ') || '공지된 일정 없음';
      const tags = items.map(e => {
        const label = esc(e.label);
        const text = e.short ? `<span class="cal-wide">${label}</span><span class="cal-short">${esc(e.short)}</span>` : label;
        return `<span class="cal-tag" data-kind="${e.type}" ${e.off ? 'data-off' : ''}>${text}</span>` +
          (e.holiday ? '<span class="cal-tag cal-normal">정상 수업</span>' : '');
      });
      return `<td><button type="button" data-date="${n}" data-kind="${main?.type || 'none'}"
        aria-label="${date} ${esc(title)}" aria-pressed="${n === todayNum}" tabindex="${n === tabStop ? 0 : -1}" ${n === todayNum ? 'aria-current="date"' : ''}>
        <b>${n}</b>${tags.join('')}</button></td>`;
    }
    const rows = Array.from({length:Math.ceil((count+offset)/7)}, (_,r) =>
      '<tr>' + weekdays.map((_,c) => cell(7*r + c - offset + 1)).join('') + '</tr>');
    host.innerHTML = `
      <div class="cal-board">
        <div class="cal-head">
          <h2 class="h2" id="cal-title">월간 일정 달력</h2>
          <div class="cal-nav">
            <button type="button" aria-label="이전 달" data-month="-1" ${index === 0 ? 'disabled' : ''}>${ic('arrow')}</button>
            <select aria-label="월 선택">
              ${monthNames.map((name, i) => `<option value="${keys[i]}" ${i === index ? 'selected' : ''}>${name}</option>`).join('')}
            </select>
            <span class="sr-only" id="cal-month" aria-live="polite">${monthNames[index]}</span>
            <button type="button" aria-label="다음 달" data-month="1" ${index === keys.length-1 ? 'disabled' : ''}>${ic('arrow')}</button>
          </div>
        </div>
        ${otherDates ? `<p class="cal-other-dates">${esc(otherDates)}</p>` : ''}
        <table class="cal-grid" aria-labelledby="cal-month cal-title">
          <thead><tr>${weekdays.map(d => `<th scope="col">${d}</th>`).join('')}</tr></thead>
          <tbody>${rows.join('')}</tbody>
        </table>
        <div class="cal-key">${legend.map(([type, label]) => `<span data-kind="${type}">${label}</span>`).join('')}</div>
      </div>
      <div class="cal-side">
        <div class="cal-day" role="status" aria-atomic="true"></div>
        <div class="cal-notes">
          <h3>${month}월 주요 일정</h3>
          ${summary ? `<p>${esc(summary)}</p>` : ''}
          ${notes.length ? `<ul>${notes.map(text => `<li>${esc(text)}</li>`).join('')}</ul>` : ''}
          ${winter ? `<p class="cal-winter">${esc(winter)}</p>` : ''}
          <h3>요일별 수업일</h3>
          <dl>${Object.entries(schedule).map(([day, dates]) =>
            `<div><dt>${esc(day)}</dt><dd>${weekdayDates(dates)}</dd></div>`).join('')}</dl>
          <a href="#schedule">실시간 시간표 보기 ${ic('arrow')}</a>
        </div>
      </div>`;

    function select(n) {
      const {date, items} = days[n-1];
      const old = $('.cal-grid [tabindex="0"]', host), active = $(`[data-date="${n}"]`, host);
      old.setAttribute('aria-pressed','false');
      old.tabIndex = -1;
      active.setAttribute('aria-pressed','true');
      active.tabIndex = 0;
      const detail = $('.cal-day', host);
      detail.innerHTML = `<h3>${date}</h3>` + (items.map(e =>
        `<p><b data-kind="${e.type}">${esc(e.label)}</b>${e.detail ? `<span>${esc(e.detail)}</span>` : ''}</p>`
      ).join('') || '<p>공지된 일정이 없습니다.</p>');
    }
    if (todayNum) select(todayNum);
    else {
      $('.cal-day',host).innerHTML = '<h3>날짜별 일정</h3><p>날짜를 누르면 그날의 수업을 확인할 수 있어요.</p>';
    }
    $('.cal-nav select', host).onchange = event => {
      index = event.target.selectedIndex;
      draw();
      $('.cal-nav select', host).focus({preventScroll:true});
    };
    $('.cal-nav', host).onclick = event => {
      const btn = event.target.closest('[data-month]');
      if (!btn || btn.disabled) return;
      index += Number(btn.dataset.month);
      draw();
      const same = $(`[data-month="${btn.dataset.month}"]`,host);
      (same.disabled ? $('[data-month]:enabled',host) : same)?.focus({preventScroll:true});
    };
    $('.cal-grid',host).onkeydown = event => {
      const step = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[event.key];
      if (!step || !event.target.dataset.date) return;
      event.preventDefault();
      const n = Number(event.target.dataset.date) + step;
      if (n < 1 || n > count) return;
      select(n);
      $(`[data-date="${n}"]`, host).focus();
    };
    $('.cal-grid',host).onclick = event => {
      const btn = event.target.closest('[data-date]');
      if (!btn) return;
      select(Number(btn.dataset.date));
      const detail = $('.cal-day', host);
      if (detail.getBoundingClientRect().bottom > innerHeight - $('.tabbar').offsetHeight) {
        detail.scrollIntoView({block:'nearest', behavior:reduce ? 'instant' : 'smooth'});
      }
    };
  }
  draw();
}

function renderNews(){
  $('#view-news').innerHTML = `
  <div class="page-head"><p class="eyebrow rule">NEWS · 대회</p><h1 class="h1" id="h-news">디오스포츠 소식</h1></div>
  <section class="calendar card" aria-label="월간 일정"><p role="status">일정을 불러오고 있어요.</p></section>
  <article class="news-feature" aria-labelledby="n-w">
    <div>
      <p class="nf-meta"><span class="badge hot">모집중</span> 농구 · 축구 · 배드민턴</p>
      <h2 class="k" id="n-w"><span class="sr-only">26-27 겨울방학특강 </span><span aria-hidden="true">WINTER<em>SPECIAL</em></span></h2>
      <p>26-27 겨울방학특강</p><p>회당 ${nw("60분 3만원")} · ${nw("80분 4만원")}</p>
      <p>농구 초1~중등 · 축구 초1~초6 · 배드민턴 초4~6</p><p>1차 1.4~1.29(4주) · 2차 2.15~2.26(2주)</p><p>2월 1~5일 이벤트 기간 · 2월 8~12일 설 연휴 휴강</p>
      <p class="winter-bus">${WINTER_BUS}</p>
    </div>
    <div class="row-btns">${formLink("special",st.sport,"btn btn-acc","특강 신청")}<button type="button" class="btn" data-open="contact">문의</button></div>${newsGallery(0)}
  </article>
  <div class="news-list">
    <article class="card group-news" aria-labelledby="group-news-title">
      <p class="eyebrow rule">2027 · 안내</p>
      <h2 class="h2" id="group-news-title">DO SPORTS Group 개편과 5주년 소식</h2>
      <p>${keepBrands('2022년에 시작한 DO SPORTS가 2027년 5주년을 맞습니다. '+(Date.now()>=Date.parse('2027-01-01T00:00:00+09:00')?'2027년부터':'새해부터')+' 농구교실은 DO basketball, 축구교실은 STOPIA FC로 운영합니다. 5주년 기념 이벤트는 추후 안내합니다.')}</p>
      <p class="muted"><b>교육비 조정</b> · 신규 회원은 2027년 1월부터 새 교육비가 적용됩니다. 2026년 12월 31일까지 등록한 기존 회원은 3월분까지 현재 교육비를 유지하고 4월부터 변경됩니다. 인상 금액은 확정 후 안내합니다.</p>
    </article>
    <section class="card guide"><p class="eyebrow">GUIDE</p><h2 class="h2">이용 안내</h2><div><h3>3개월 선납 혜택</h3><p>DO 수업 주 2회 이상 + 3개월 선납 시 10% 추가 할인 · 농구교실 3개월 선납 시 차량비 면제</p></div><div><h3>결석 · 보강</h3><p>같은 종목의 다른 수업에 합류해 보강합니다. 농구는 <a href="${S.basketball.kakao}" target="_blank" rel="noopener">카카오톡</a>으로, 축구는 ${telLink("soccer")}로 연락해 주세요.</p></div><div><h3>반 배정 기준</h3><p>가능한 시간을 가장 먼저 보고, 그다음 실력과 나이를 고려해 맞는 반을 추천해 드려요.</p></div></section>
    <section class="card tournament" aria-labelledby="n-t">
      <p class="eyebrow">대회 · 농구교실</p>
      <h2 class="h2" id="n-t" style="margin-top:4px">제7회 송파구청장배 농구대회</h2>
      <p class="muted" style="margin-top:4px">U9~U12 여러 팀 출전 · 사진을 누르면 크게 볼 수 있어요</p>
    ${newsGallery(1)}<a class="post-link" href="https://blog.naver.com/do_sports/224503570528" target="_blank" rel="noopener">대회 이야기 읽기 ↗</a>
    </section>
<div class="social"><a class="btn btn-ghost" href="https://blog.naver.com/do_sports" target="_blank" rel="noopener">네이버 블로그 ↗</a><a class="btn btn-ghost" href="https://www.instagram.com/dosports.official" target="_blank" rel="noopener">인스타그램 ↗</a></div>
  </div>`;
  const calendar = $('#view-news .calendar');
  mountCalendar(calendar).then(() => {
    if (!calendar.isConnected || st.view !== "news" || scrollY || isOpen()) return;
    const target = location.hash === "#news/calendar" ? $("#cal-title") : location.hash === "#news/winter" ? $("#n-w") : location.hash === "#news/fees" ? $("#group-news-title") : null;
    if (target) {
      target.tabIndex = -1;
      target.focus({preventScroll:true});
      target.closest("article, .calendar").scrollIntoView({block:"start"});
    }
  });
}
const F = {};
const PURPOSES = ['체험수업 신청','상담만 받기'];
let lastFocus = null, afterClose = null;
const STOPS=['엘스','트리지움','리센츠','레이크팰리스','5단지','아시아선수촌','장미아파트','그 외 지역'];
const AGES=['유치부','초1','초2','초3','초4','초5','초6','중등','그 외'];
const SUBJECTS=k=>['반 배정·과정','수강료',...(S[k].bus?['차량']:[]),'기타'];
const BANDS=['오전','오후','저녁'];
const isLesson=()=>F.type==='trial'&&F.purpose==='trial';
const methods=k=>S[k].kakao?['전화','카톡']:['전화'];
const STEP_LABELS=()=>[F.type==='bus'?'아이 정보':'신청 유형·기본 정보',F.type==='bus'?'정류장·요일':isLesson()?'희망 시간·연락 방법':'문의 내용·연락 방법','신청 내용 확인'];
const flowTitle=()=>FLOWS[F.type].t;
let stepLock=false,lockTimer=0;
function clearOptions(){
 Object.assign(F,{days:[],band:'',opt:'',arrange:false,errs:{},subject:'',callTime:'',method:'전화',consent:false,notice:''});
}
function purge(){
 clearTimeout(lockTimer);stepLock=false;
 if(F.child){F.child.name=F.child.age=F.child.phone='';}
 for(const key of Object.keys(F))delete F[key];
}
function freshFlow(type,sport){
 purge();
 Object.assign(F,{type,sport,step:1,child:{name:'',age:'',phone:''},purpose:'trial'});
 clearOptions();
}
function openFlow(type,preset,lesson=null){
 const sport=preset||st.sport;
 if(sending||!ORDER.includes(sport)||!['trial','bus'].includes(type)||(type==='bus'&&!S[sport].bus))return;
 freshFlow(type,sport);
 F.defaulted=!preset&&!st.seen&&sport==='basketball';
 if (lesson && type==='trial' && lesson.category===sport) {
   F.lesson=lesson;
   const levels=gradesOf(lesson.grade);
   if (levels.length===1) F.child.age=levels[0]==='성인'?'그 외':levels[0];
   if (!lessonStatus(lesson).trial) {
     F.purpose='talk';
     F.subject=SUBJECTS(sport)[0];
   }
 }
 sheetKind={k:'flow',type,sport,lessonId:F.lesson?.id};
 renderFlow();openSheet();$('.sh-body').scrollTop=0;focusStep();
}
function syncInput(){
 for(const el of $$('#sheet [data-f]'))F.child[el.dataset.f]=el.value;
 const c=$('[data-consent]');
 if(c)F.consent=c.checked;
}
function quickContact(k){
 return `<div class="quick-contact">${telBtn(k,'btn btn-ghost',S[k].tel)}${kakaoBtn(k,'btn btn-ghost','카톡 상담')}</div>`;
}
function contactOptions(k){
 const phone=S[k].kakao?`<div class="grp method"><b>편한 연락 방법</b>${chipRow('연락 방법',methods(k),'method')}</div>`:`<p class="method">${telLink(k)} 담당자가 전화로 연락드려요.</p>`;
 return phone+(!isLesson()&&F.method==='전화'?`<div class="grp"><b>통화하기 편한 시간 <small>선택 사항</small></b>${chipRow('통화하기 편한 시간',BANDS,'callTime')}</div>`:'');
}
function optionsStep(k){
 const days=label=>`<div class="grp"><b>${label} <small>복수 선택 가능</small></b>${chipRow(label,DAYS,'days')}</div>`;
 if(F.type==='bus')return `<h3>어디에서 탑승할까요?</h3><p class="sub">노선과 탑승 시간은 상담 후 확정됩니다.</p>
 <div class="grp"><b>정류장</b>${chipRow('정류장',STOPS,'opt')}</div>${days('이용 요일')}`;
 if(!isLesson())return `<h3>무엇이 궁금하세요?</h3><div class="grp"><b>문의 주제</b>${chipRow('문의 주제',SUBJECTS(k),'subject')}</div>${contactOptions(k)}`;
 if(F.lesson)return `<h3>선택한 수업을 확인해 주세요</h3><p class="sub">체험 일정은 상담 후 확정됩니다.</p>${contactOptions(k)}`;
 return `<h3>언제가 좋을까요?</h3><p class="sub">수업은 상담 후 확정됩니다. <a target="_blank" rel="noopener" href="/schedule?sport=${k}">실시간 시간표 보기 ↗</a></p>
 ${days('희망 요일')}<div class="grp"><b>희망 시간대</b>${chipRow('희망 시간대',BANDS,'band')}</div>
 <button type="button" class="arrange" data-arrange aria-pressed="${F.arrange}"><i aria-hidden="true"></i>시간은 상담 시 조율</button>${contactOptions(k)}`;
}
const isOpen = () => $('#sheet').classList.contains('open');
let fxTarget = '';
let sheetKind = null, restoring = false;
function openSheet(){
  if (fxTarget) cancelFx();
  const state = { sheet:1, sport:st.sport, kind: sheetKind };
  if (isOpen()){ if (history.state?.sheet) history.replaceState(state, '', location.href); return; }
  if (!restoring) lastFocus = document.activeElement;
  $('#sheet').classList.add('open'); document.body.style.overflow='hidden';
  if (!restoring) history.pushState(state, '', location.href);
}
function restoreSheet(kind){
  restoring = true;
  try {
    if (!kind) return;
    if (kind.k === 'contact') openContact();
    else if (kind.k === 'photo') openPhoto(kind.i);
    else if (kind.k==='lesson') {
      const lesson=schedule.find(kind.id);
      if (lesson) openLesson(lesson);
      else history.replaceState({sport:st.sport},'',location.href);
    } else if(kind.k==='flow')openFlow(kind.type,kind.sport,schedule.find(kind.lessonId));
    else history.replaceState({sport:st.sport},'',location.href);
  } finally { restoring = false; }
}
function hideSheet(){
  purge();sheetKind=null;$('.sh-body').replaceChildren();$('.sh-foot').replaceChildren();
  $('#sheet').classList.remove('open'); document.body.style.overflow='';
  if(st.view==='apply' && !history.state?.sheet) history.replaceState({sport:st.sport},'',location.href);
  const go = afterClose; afterClose = null;
  if (go) { if(location.hash===go) route(); else location.hash=go; return; }
  lastFocus?.focus?.({preventScroll:true});
  if (st.view==='schedule') {
    history.replaceState({sport:st.sport},'',location.href);
    schedule.resume();
  }
}
function closeSheet(go){
  if (!isOpen() || sending) return;
  afterClose = go || null;
  if (history.state?.sheet) history.back(); else hideSheet();
}
addEventListener('popstate', e => {
  const s = e.state;
  if(sending){if(!s?.sheet)history.pushState({sheet:1,sport:st.sport,kind:sheetKind},'',location.href);return}
  if (isOpen() && !s?.sheet) hideSheet();
  else if (!isOpen() && s?.sheet) restoreSheet(s.kind);
});
function plainSheet(title, body, foot, sport){
  const sh = $('#sheet');
  $('.panel', sh).dataset.sport = sport || st.sport;
  $('#sheet-title').textContent = title;
  $('.sh-steps', sh).hidden = true;
  $('.sh-body', sh).innerHTML = body;
  $('.sh-foot', sh).innerHTML = foot || `<button type="button" class="btn btn-ghost" data-close style="grid-column:1/-1">닫기</button>`;
  openSheet();
  $('.sh-body', sh).scrollTop = 0;
  setTimeout(()=>{if (isOpen() && sheetKind?.k !== 'flow' && !sh.contains(document.activeElement)) $('.sh-body',sh).focus()},30);
}
const PHONE_RE = /^0\d{1,2}-?\d{3,4}-?\d{4}$/;
function validate(step){
  const e = {};
  if (step === 1){
    if (!F.child.name.trim()) e.name = '아이 이름을 입력해 주세요';
    if (!AGES.includes(F.child.age)) e.age = '학년을 골라주세요';
    const p = F.child.phone.trim();
    if (!p) e.phone = '보호자 연락처를 입력해 주세요';
    else if (!PHONE_RE.test(p.replace(/\s/g,''))) e.phone = '010-1234-5678 형식으로 입력해 주세요';
  }
  if (step === 2){
    const t = F.type;
    if (t==='bus'){ if (!STOPS.includes(F.opt)) e.s3 = '정류장을 골라주세요'; else if (!F.days.length) e.s3 = '이용 요일을 1개 이상 골라주세요'; }
    if (t==='trial'){
      if (!isLesson() && !SUBJECTS(F.sport).includes(F.subject)) e.s3='문의 주제를 골라주세요.';
      else if (!methods(F.sport).includes(F.method)) e.s3='연락 방법을 골라주세요.';
    }
    if (isLesson()){
      if(!F.lesson&&!F.arrange&&(!F.days.length||!BANDS.includes(F.band)))e.s3='희망 요일과 시간대를 선택하거나 시간은 상담 시 조율을 선택해 주세요.';
    }
  }
  return e;
}
function focusStep(){
  const stepHeading = $('#sheet .sh-body h3');
  setTimeout(() => {
    if (!isOpen() || !stepHeading?.isConnected || document.activeElement?.closest('#sheet .sh-body :is(input,select,button,a)')) return;
    const body = $('#sheet .sh-body'); if (!body) return;
    const bad = body.querySelector('[aria-invalid="true"]');
    const target = bad || body.querySelector('h3');
    if (target){ if (target.tagName === 'H3') target.setAttribute('tabindex','-1'); target.focus({preventScroll:true}); }
  }, 30);
}
function renderFlow(){
  const sh=$('#sheet'), k=F.sport;
  $('.panel', sh).dataset.sport=k;
  $('#sheet-title').textContent=flowTitle();
  const labels=STEP_LABELS(), index=Math.min(F.step,3);
  const steps=$('.sh-steps',sh); steps.hidden=F.step>3; steps.dataset.step=String(index);
  $('.stepper',sh).innerHTML=labels.map((l,i)=>`<li class="${i+1<index?'done':i+1===index?'now':''}" ${i+1===index?'aria-current="step"':''}><span class="sr-only">${i+1}단계 ${l}</span></li>`).join('');
  $('.stepper',sh).setAttribute('aria-label',`3단계 중 ${index}단계`);
  $('.sh-count',sh).innerHTML=`<b>0${index}</b> <span>/ 03 · ${esc(labels[index-1])}</span>`;
  const body=$('.sh-body',sh), foot=$('.sh-foot',sh);
  const info=F.defaulted && F.step===1?'농구교실로 신청 중이에요. 축구라면 위에서 바꿔주세요.':F.notice;
  const top=F.type==="bus"?`<p class="ctx">농구교실 · 차량 신청</p>`:F.step<3?`<div class="fl-top"><b>신청 종목</b>${sportSwitch(k,true)}</div>
    ${info?`<p class="switch-notice" role="status">${esc(info)}</p>`:''}
    `:"";
  const E = F.errs;
  const errP = (id, m) => m ? `<span class="err" id="${id}" role="alert">${esc(m)}</span>` : '';
  let html = '';
  if (F.step === 1){
    const inv = (n, id) => E[n] ? `aria-invalid="true" aria-describedby="${id}"` : '';
    const purpose=F.type!=='trial' ? '' : F.lesson && !lessonStatus(F.lesson).trial
      ? `<p class="ctx">신청 유형 · ${lessonStatus(F.lesson).action}</p>`
      : `<div class="grp intent"><b>신청 유형</b>${chipRow("신청 유형",PURPOSES,"intent")}</div>`;
    html=`<h3>함께할 아이를 알려주세요</h3><p class="sub">보호자께서 작성해 주세요. 확인 후 연락드릴게요.</p>${purpose}
      <div class="basic-info">
      <div class="field"><label for="f-name">아이 이름</label><input id="f-name" maxlength="40" aria-required="true" data-f="name" autocomplete="off" value="${esc(F.child.name)}" placeholder="예) 김디오" ${inv('name','e-name')}>${errP('e-name',E.name)}</div>
      <div class="field"><label for="f-age">학년</label><select id="f-age" aria-required="true" data-f="age" ${inv('age','e-age')}><option value="">선택</option>${AGES.map(o=>`<option ${F.child.age===o?'selected':''}>${o}</option>`).join('')}</select>${errP('e-age',E.age)}</div>
      <div class="field"><label for="f-phone">보호자 연락처</label><input id="f-phone" maxlength="18" aria-required="true" data-f="phone" type="tel" inputmode="tel" autocomplete="off" value="${esc(F.child.phone)}" placeholder="010-0000-0000" ${inv('phone','e-phone')}>${errP('e-phone',E.phone)}</div></div>`;
 }else if(F.step===2){
   html=optionsStep(k)+ (E.s3?`<p tabindex="-1" id="e-s3" class="err" role="alert">${esc(E.s3)}</p>`:'');
 }else{
   const lead=leadBody(F,S[k].local);
   const rows=[['신청 종목',S[k].name],['신청 유형',F.type==='bus'?'차량 신청':isLesson()?'체험수업':'상담만 받기'],['아이 이름',lead.get('이름')+' · '+lead.get('학년')],['보호자 연락처',lead.get('연락처')],[F.type==='bus'?'정류장·요일':F.lesson?'선택한 수업':isLesson()?'희망 일정':'문의 주제',lead.get('희망일정')],['연락 방법',lead.get('연락방법')]];
   html=`<h3>신청 내용을 확인해 주세요</h3>
   <dl class="sum">${rows.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
   <label class="consent"><input type="checkbox" name="개인정보동의" value="동의함" data-consent required ${F.consent?'checked':''} aria-describedby="consent-info">
   <span>보호자이며, 개인정보 수집·이용에 동의합니다. <em>(필수)</em></span></label>
   <details class="consent-info" id="consent-info"><summary>수집·이용 내용 보기</summary>
   <p>만 14세 미만은 법정대리인이 직접 신청해 주세요.</p>
   <p><b>수집 항목</b> 아이 이름, 학년, 보호자 연락처, 관심 종목, 신청 유형, 희망 요일·시간대 또는 선택한 수업, 문의 주제, 연락 방법과 통화 희망 시간, 차량 신청 시 정류장·이용 요일</p>
   <p><b>목적</b> 체험·수강 상담, 차량 배정 상담과 결과 안내</p>
   <p><b>보유 기간</b> 상담 완료 후 1년, 동의 철회 시 즉시 파기</p>
   <p><b>처리 위탁·국외 이전</b> Netlify, Inc.(미국)에 신청서 제출 시 입력 항목을 전송해 접수·보관합니다.</p>
   <p>동의 및 국외 이전을 거부할 수 있습니다. 이 경우 온라인 접수가 제한되며 전화로 신청하실 수 있습니다.</p>
   <a href="/privacy/" target="_blank" rel="noopener">개인정보처리방침 ↗</a></details>
   <p class="hp" aria-hidden="true"><label>이 칸은 비워두세요<input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
   <p tabindex="-1" data-send-status role="status" aria-live="polite"></p>`;
 }
 body.innerHTML=top+(F.lesson&&F.step<3?pickedLesson():'')+html+quickContact(k);
 foot.innerHTML=`<button type="button" class="btn btn-ghost" ${F.step===1?'data-close>닫기':'data-back>이전'}</button><button type="button" class="btn btn-acc" data-next>${F.step===3?'신청 보내기':'다음 단계'}${ic('arrow')}</button>`;
}
function chipRow(name, opts, kind){
  return `<div class="chips" role="group" aria-label="${name}">${opts.map((o,i)=>{
    const on=kind==='days'?F.days.includes(o):kind==='intent'?F.purpose===(i?'talk':'trial'):F[kind]===o;
    return `<button type="button" class="chip" data-chip="${kind}" data-val="${esc(o)}" aria-pressed="${on}">${esc(o)}</button>`;
  }).join('')}</div>`;
}
const LEAD_FORM = 'consult';
const LEAD_TYPES = { trial:'체험·상담 신청', bus:'차량 신청' };
let sending = false;
function leadBody(F, sportName, hp = '') {
  const type = F.type === 'bus' ? LEAD_TYPES.bus
    : `${LEAD_TYPES.trial} · ${F.purpose === 'trial' ? '체험수업' : '상담'}`;
  const picked = F.lesson ? lessonWish(F.lesson) : '';
  const wish = F.type === 'bus' ? `${F.opt} / ${F.days.join('·')}`
    : picked ? [F.subject,picked].filter(Boolean).join(' / ')
    : F.purpose !== 'trial' ? (F.subject || '')
    : F.arrange ? '시간은 상담 시 조율' : `${F.days.join('·')} / ${F.band || '시간대 무관'}`;
  const method = [F.method || '전화', F.callTime].filter(Boolean).join(' · ');
  const name = F.child.name.trim(), phone = F.child.phone.trim();
  return new URLSearchParams({
    'form-name': LEAD_FORM, 'bot-field': hp,
    '이름': name, '연락처': phone, '관심프로그램': sportName,
    '상담내용': [`[${type}]`, `아이: ${name} (${F.child.age})`, `희망: ${wish}`, ...(picked ? [`선택 수업: ${F.lesson.place} · ${lessonStatus(F.lesson).label}`] : []), `연락: ${method}`].join('\n'),
    '개인정보동의': F.consent ? '동의함' : '',
    '신청유형': type, '학년': F.child.age, '희망일정': wish, '연락방법': method,
  });
}
function setSending(lock){
 sending=lock;
 const panel=$('.panel'),btn=$('[data-next]');
 panel.setAttribute('aria-busy',String(lock));
 for(const e of $$('#sheet button,#sheet input'))e.disabled=lock;
 btn.innerHTML=lock?'보내는 중…':'신청 보내기'+ic('arrow');
}
function statusText(text,focus){
 const el=$('[data-send-status]');
 el.textContent=text;
 if(focus){el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'});}
}
async function sendLead(){
 if(sending)return;
 const c=$('[data-consent]');
 if(!F.consent||!c.checked){
   statusText('개인정보 수집·이용에 동의해 주세요.');
   c.setAttribute('aria-invalid','true');c.focus();c.scrollIntoView({block:'center'});return;
 }
 const k=F.sport;
 const hp=$('#sheet [name="bot-field"]').value;
 setSending(true);statusText('보내는 중…');
 if (F.lesson && isLesson()) {
   const catalog = await readSchedule().catch(()=>null);
   if (!stillListed(catalog,F.lesson)) {
     setSending(false);
     statusText('수업이나 모집 상태가 변경되었거나 확인되지 않았어요. 신청을 보내지 않았습니다. 시간표에서 다시 선택해 주세요.',true);
     schedule.refresh(true);
     return;
   }
 }
 let result='unknown';
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 try{
   const res=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:leadBody(F,S[k].local,hp).toString(),signal:controller.signal});
   result=res.ok?'ok':'rejected';
 }catch{}finally{clearTimeout(timer);setSending(false)}
 if(result==='ok'){
   purge();sheetKind={k:'done',sport:k};
   plainSheet('신청 완료',`<div class="done-hero" data-sport="${k}"><p class="big" aria-hidden="true">${wordHTML(k)}</p></div><h3 tabindex="-1">신청이 접수됐어요</h3>
     <p class="sub">담당자가 확인 후 연락드릴게요. 수업은 상담 후 확정됩니다.</p>${quickContact(k)}`,
     `<button type="button" class="btn btn-ghost" data-close>닫기</button><a class="btn btn-ink" href="#apply" data-schsport="${k}" data-close>다른 신청 보기</a>`,k);
   $('.sh-body h3').focus({preventScroll:true});
 }else{
   statusText(result==='rejected'?'전송하지 못했어요. 다시 시도하거나 전화로 신청해 주세요.':'접수 여부를 확인하지 못했어요. 다시 보내기 전에 전화로 확인해 주세요.',true);
   $('#sheet .quick-contact').scrollIntoView({block:'nearest'});
 }
}
document.addEventListener('change',e=>{
 if(e.target.matches('[data-consent]')){F.consent=e.target.checked;e.target.removeAttribute('aria-invalid');statusText('');}
});
function goStep(n){
  if (stepLock) return;
  stepLock = true; lockTimer=setTimeout(() => stepLock = false, 400);
  F.notice=''; F.step = n; renderFlow(); $('.sh-body').scrollTop = 0; focusStep();
}
function flowNext(){
  if (stepLock || sending) return;syncInput();
  if (F.step <= 3){
    for (let s = 1; s <= Math.min(F.step, 2); s++){
      const e = validate(s);
      if (Object.keys(e).length){ F.errs = e; if (s !== F.step){ F.step = s; } renderFlow(); focusStep(); const bad=$(".sh-body [aria-invalid=true], #e-s3"); bad?.scrollIntoView({block:"nearest"}); return; }
    }
  }
  F.errs = {};
  if(F.step===3){sendLead();return;} goStep(F.step + 1);
}
function openContact(){
  sheetKind = { k:'contact' };
  plainSheet('종목별 연락처', `<p class="sub">DO SPORTS Group · 종목별 담당자에게 문의하세요.</p>` + ORDER.map(k=>`
    <div class="contact-sport" data-sport="${k}"><b><i></i>${pickName(S[k])}</b>
      <div class="contact-row">${telBtn(k,'btn btn-ghost',S[k].tel)}${kakaoBtn(k)}
        <button type="button" class="btn btn-ghost" data-flow="trial" data-preset="${k}" aria-label="${esc(S[k].name)} ${FLOWS.trial.t}">${FLOWS.trial.t} ${ic('arrow')}</button>
      </div></div>`).join(''));
}
const fx = $('#fx');
let motion = [];
function cancelFx(){
  fxTarget='';
  motion.forEach(a=>a.cancel()); motion=[];
  fx.className='';
  fx.removeAttribute('data-sport');
  fx.replaceChildren();
  document.body.classList.remove('in-entry');
}
function showTeam(k){
  if(reduce || !Element.prototype.animate || isOpen()) return;
  const slot=$('.team-sign');
  if (!slot || !slot.offsetWidth) return;
  const poster=slot.cloneNode(true);
  const shade=document.createElement('div'), label=document.createElement('span');
  shade.className='entry-shade';
  label.className='entry-label'; label.textContent=S[k].name;
  poster.classList.add('entry-sign');
  fx.replaceChildren(shade,poster,label);
  fx.dataset.sport=k;
  fxTarget='#sport/'+k;
  document.body.classList.add('in-entry');
  fx.className='team-entry on';
  const dest=slot.getBoundingClientRect(), src=poster.getBoundingClientRect();
  const dx=dest.left+dest.width/2-src.left-src.width/2;
  const dy=dest.top+dest.height/2-src.top-src.height/2;
  const duration=1220;
  const ease='cubic-bezier(.49,.02,.15,1)';
  const play=(el,keyframes)=>{
    const a=el.animate(keyframes,{duration,fill:'both'});
    motion.push(a);
    return a;
  };
  play(shade,[{opacity:1,offset:.68,easing:'ease-in-out'},{opacity:0}]);
  play(label,[{opacity:.84,transform:'translateY(5px)'},{opacity:1,transform:'none',offset:.19},
    {opacity:1,offset:.54,easing:'ease-out'},{opacity:0,offset:.68},{opacity:0}]);
  const land=play(poster,[
    {transform:'scale(.90)',easing:'cubic-bezier(.15,.72,.21,1)'},
    {transform:'scale(1)',offset:.32},
    {transform:'scale(1)',offset:.6,easing:ease},
    {transform:'translate('+dx+'px,'+dy+'px) scale('+dest.width/src.width+')'}
  ]);
  land.onfinish=()=>{if(motion.includes(land))cancelFx()};
}
function goSport(k){
  if (!ORDER.includes(k)) return returnHome();
  cancelFx();
  const target='#sport/'+k;
  if(location.hash!==target)history.pushState(null,'',target);
  route(true);
  showTeam(k);
}
fx.addEventListener('click',cancelFx);
addEventListener('keydown',()=>{if(motion.length)cancelFx()});
addEventListener('resize',()=>{if(motion.length)cancelFx()});
addEventListener('scroll',()=>{if(motion.length && scrollY>1)cancelFx()},{passive:true});
preference.addEventListener('change',()=>{
  reduce=preference.matches;
  if(reduce && fxTarget){ const dest=fxTarget; cancelFx(); if(location.hash!==dest)location.hash=dest; }
});
let booted = false;
function returnHome(){
  cancelFx();
  if (isOpen()){ afterClose = null; hideSheet(); }
  sheetKind = null;
  freshFlow(null,null);
  st.sport = ORDER[0]; st.seen = false;
  params.delete('sport');
  const url=new URL(location.href); url.searchParams.delete('sport'); url.hash='home'; history.replaceState(null,'',url.href);
  route(booted);
}
// Each home history entry keeps its own origin, including #home/programs and #home/parents.
// The home markup is static, so the exact initiating control survives view changes.
history.scrollRestoration = 'manual';
const homeVisits = new Map();
let activeHome = null;
function enterHome(visit){
  activeHome = visit || { y:0, trigger:null };
  if (!visit) {
    const homeId = `${performance.timeOrigin}-${homeVisits.size}`;
    homeVisits.set(homeId, activeHome);
    history.replaceState({...history.state, homeId}, '');
  }
}
function route(focus = true, visit = null){
  if(location.hash==="#sport/soccer/s-bus")history.replaceState(null,"","#sport/soccer");
  if (fxTarget && location.hash !== fxTarget) cancelFx();
  const parts = (location.hash.slice(1) || 'home').split('/');
  const [view, a, sec] = parts;
  const knownRoute = view === 'sport'
    ? ORDER.includes(a) && (parts.length === 2 || (parts.length === 3 && secFor(a).some(([id])=>id === sec)))
    : view === 'home' ? (parts.length === 1 || (parts.length === 2 && ['programs','parents'].includes(a)))
    : view === 'news' ? parts.length === 1 || (parts.length === 2 && ['calendar','winter','fees'].includes(a))
    : parts.length === 1 && ['apply','schedule'].includes(view);
  const saved=history.state, selection=saved?.kind;
  if (!booted && saved?.sheet) history.replaceState({sport:saved.sport},"",location.href);
  if (!knownRoute || !ORDER.includes(st.sport)
      || [saved?.sport, selection?.sport, ...params.getAll('sport')].some(x => x != null && !ORDER.includes(x))) return returnHome();
  if (view === 'sport'){ st.sport = a; st.seen = true; }
  if(view==='schedule'||view==='apply'){
    st.sport=saved?.sport || (!booted && params.get("sport")) || st.sport;
    if(st.sport==='soccer') st.seen=true;
    if(!history.state?.sheet) history.replaceState({sport:st.sport},"",location.href);
  }
  if (activeHome) activeHome.y = window.scrollY;
  activeHome = null;
  st.view = view;
  document.body.dataset.view = view;
  document.body.dataset.sport = st.sport;
  if (view === 'sport') renderSport();
  if (view === 'apply') renderApply();
  if (view === 'schedule') schedule.enter(st.sport);
  if (view === 'news') renderNews();
  $$('.view').forEach(s => s.hidden = s.dataset.view !== view);
  $('#action-bar').hidden = view !== 'sport';
  markNav();
  if (view === 'home'){
    enterHome(visit);
    if (visit) {
      visit.trigger?.focus({preventScroll:true});
      window.scrollTo(0, visit.y);
      return;
    }
  }
  window.scrollTo(0, 0);
  if (view === 'home' && ['programs','parents'].includes(a)){
    const area = document.getElementById(a), label = $('h2',area);
    area.scrollIntoView({block:'start'});
    label.focus({preventScroll:true});
  }
  else if (view === 'sport' && sec && document.getElementById(sec)){ goSec(sec, false); }
  else if (focus && booted){ const h = $(`#view-${view} h1`); if (h){ h.setAttribute('tabindex','-1'); h.focus({preventScroll:true}); } }
}
document.addEventListener('click', e => {
  const t = e.target.closest('button, a, [data-close]');
  if(!t)return;if(sending && !t.matches('a[target=_blank],a[href^=tel]')){e.preventDefault();return;}
  if (t.dataset.schsport && !ORDER.includes(t.dataset.schsport)){e.preventDefault(); return returnHome()}
  if (fxTarget && t.closest('.app,.action-bar,.tabbar')) cancelFx();
  if (t.matches('.skip-link')){ e.preventDefault(); const h = $(`#view-${st.view} h1`) || $('#main'); h.setAttribute('tabindex','-1'); h.focus(); return; }
  if (activeHome && !isOpen() && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey
      && (t.matches('a[href^="#"],[data-go]'))) {
    activeHome.trigger = t;
    activeHome.y = window.scrollY;
  }
  if (t.matches('[data-close]')){
    if (t.matches('a')){ e.preventDefault(); if (t.dataset.schsport) st.sport = t.dataset.schsport; closeSheet(t.getAttribute('href')); }
    else closeSheet();
    return;
  }
  if (t.matches('.ascent') && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey){
    e.preventDefault();
    if (location.hash !== t.hash) history.pushState(null, '', t.hash);
    enterHome();
    $('#why').focus({preventScroll:true});
    $('#programs').scrollIntoView({block:'start',behavior:reduce?'instant':'smooth'});
    return;
  }
  if (t.matches('a[href^="#home"]') && location.hash === t.hash){ e.preventDefault(); route(true); return; }
  if (t.dataset.sec){ e.preventDefault(); history.replaceState(history.state, '', t.getAttribute('href')); goSec(t.dataset.sec, true); return; }
  if (t.matches('a[data-nav="sport"]') && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey){
    e.preventDefault(); goSport(st.sport); return;
  }
  if (t.dataset.go){ e.preventDefault(); goSport(t.dataset.go); return; }
  if (t.dataset.flow){ openFlow(t.dataset.flow, t.dataset.preset); return; }
  if (t.dataset.open === 'contact'){ openContact(); return; }
  if (t.dataset.gallery !== undefined){ openPhoto(+t.dataset.gallery); return; }
  if(t.dataset.copy){(async()=>{try{await navigator.clipboard.writeText(t.dataset.copy);toast('주소를 복사했어요')}catch{toast(t.dataset.copy)}})();return;}
  if (t.dataset.apptab){ st.applyTab = t.dataset.apptab; renderApply(); $(`[data-apptab="${st.applyTab}"]`).focus(); return; }
  if (t.dataset.schsport && t.matches('a')){ st.sport = t.dataset.schsport; return; }
  if(t.dataset.appsport){setApplySport(t.dataset.appsport);return;}
  if(t.dataset.flowsport){switchFlowSport(t.dataset.flowsport);return;}
  if (t.matches('[data-unlesson]') && F.lesson) {
    const lesson=F.lesson;
    delete F.lesson; delete sheetKind.lessonId;
    F.consent=false; F.errs={};
    if (isLesson()) { F.days=[lesson.day]; F.band=bandOf(lesson); }
    history.replaceState({...history.state,kind:sheetKind},'',location.href);
    renderFlow(); focusStep(); return;
  }
  if(t.matches('[data-arrange]')){
    F.arrange=!F.arrange;
    F.days=[]; F.band=''; F.errs={}; F.notice=''; F.consent=false;
    const y=t.getBoundingClientRect().top;
    renderFlow();
    const b=$('[data-arrange]');
    $('.sh-body').scrollTop+=b.getBoundingClientRect().top-y;
    b.focus({preventScroll:true});
    return;
  }
  if(t.dataset.chip){
    const {chip:kind,val:v,day}=t.dataset;
    syncInput();F.notice='';F.consent=false;
    if(kind==='intent'){
      F.purpose=v===PURPOSES[0]?'trial':'talk';clearOptions();
      if (F.lesson && !isLesson()) F.subject=SUBJECTS(F.sport)[0];
    }
    else if(kind==='subject') F.subject=v;
    else if(kind==='method'){
      if(!methods(F.sport).includes(v)) return;
      F.method=v;
      if(v!=='전화') F.callTime='';
    }
    else if(kind==='callTime') F.callTime=F.callTime===v?'':v;
    else if(kind==='band'){F.arrange=false;F.band=v;}
    else if(kind==='days'){F.arrange=false;F.days=F.days.includes(v)?F.days.filter(d=>d!==v):[...F.days,v].sort((a,b)=>DAYS.indexOf(a)-DAYS.indexOf(b));
    }else if(kind==='opt') F.opt=v;
    F.errs={};
    const body=$('.sh-body'), y=body.scrollTop;
    renderFlow(); body.scrollTop=y;
    const target=$$('[data-chip]').find(e=>e.dataset.chip===kind && e.dataset.val===v && e.dataset.day===day);
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:'nearest'});
    return;
  }
  if (t.matches('[data-next]')){ flowNext(); return; }
  if (t.matches('[data-back]')){ F.errs = {}; goStep(Math.max(1, F.step-1)); return; }
});
function switchFlowSport(x){
  if(!ORDER.includes(x)) return returnHome();
  if(F.type!=="trial" || F.step>2 || (F.sport===x && !F.defaulted)) return;
  if(x!==F.sport){
    syncInput();const had=F.lesson||F.days.length||F.subject||F.band||F.arrange||F.callTime||F.method==='카톡';
    clearOptions(); delete F.lesson; delete sheetKind.lessonId;
    Object.assign(F,{sport:x,
      notice:had?`${S[x].short}로 바꿨어요. 선택 항목을 다시 골라주세요.`:''});
  }
  F.defaulted=false;
  if(['home','news','apply','schedule'].includes(st.view)){
    st.sport=x; st.seen=true; document.body.dataset.sport=x;
    markNav();
    if(st.view==='schedule'){
      schedule.enter(x);
      lastFocus=$('[data-ttsport][aria-pressed=true]');
    }
    if(st.view==='apply'){
      renderApply();
      lastFocus=$(`#p-flows [data-flow="${F.type}"]`)||$('[data-appsport][aria-pressed=true]');
    }
    if(history.state?.sheet) history.replaceState({...history.state,sport:x,kind:{...sheetKind,sport:x}},'',location.href);
  }
  sheetKind.sport=x;history.replaceState({...history.state,kind:sheetKind},'',location.href);renderFlow();$('.sh-body').scrollTop=0;
  $(`[data-flowsport="${x}"]`).focus({preventScroll:true});
}
document.addEventListener('input', e => { const f = e.target.dataset?.f; if (f) { F.child[f] = e.target.value; } });
document.addEventListener('change', e => { const f = e.target.dataset?.f; if (f) { F.child[f] = e.target.value; } });
document.addEventListener('keydown', e => {
  const open = isOpen();
  if (e.key === 'Escape' && open){ closeSheet(); return; }
  if (e.key === 'Tab' && open){
    const f = $$('#sheet .panel button:not([disabled]), #sheet .panel a, #sheet .panel input, #sheet .panel select, #sheet .panel summary').filter(x=>x.offsetParent && x.tabIndex >= 0);
    const first = f[0], last = f[f.length-1];
    if (!f.length){e.preventDefault();return;} if (e.shiftKey && (document.activeElement === first || document.activeElement === $('#sheet .sh-body'))){ e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
  }
  if(e.target.matches?.('[data-flowsport],[data-appsport]') && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();
    const key=e.target.dataset.flowsport||e.target.dataset.appsport;
    const x=ORDER[(ORDER.indexOf(key)+1)%ORDER.length];
    if(e.target.dataset.flowsport) switchFlowSport(x); else setApplySport(x);
    return;
  }
  if (['ArrowLeft','ArrowRight'].includes(e.key) && e.target.matches('[role=tab]')){
    st.applyTab = st.applyTab==='new'?'cur':'new'; renderApply(); $(`[data-apptab="${st.applyTab}"]`).focus();
  }
});
window.addEventListener('hashchange', () => {
  if (fxTarget && location.hash !== fxTarget) cancelFx();
  route(true, homeVisits.get(history.state?.homeId));
});
document.addEventListener('focusin', ({target}) => {
  if (activeHome && !isOpen() && target.matches('a,button,summary')) activeHome.trigger = target;
  if (!target.closest('.view') || !target.matches('a,button,summary') || isOpen() || !target.matches(':focus-visible')) return;
  const box = target.getBoundingClientRect();
  const top = Math.max(0,$('.topbar').getBoundingClientRect().bottom);
  const nav = $('.secnav'), extra = nav && !target.closest('.secnav,.hero') ? nav.offsetHeight : 0;
  const bottom = innerHeight - $('.tabbar').offsetHeight - $('#action-bar').offsetHeight;
  if (box.top < top+extra || box.bottom > bottom) target.scrollIntoView({block:'center'});
});
function boot(){
  // The remote font sheet must not block the first render or the home controls.
  $('#web-font').media = 'all';
  const fontsReady = new Promise(resolve => {
    window.addEventListener('load', () => resolve(document.fonts.ready), {once:true});
  });
  const PATHS = { '/apply':'apply', '/link':'apply', '/schedule':'schedule', '/news':'news', '/programs':'home/programs', '/contact':'home', '/together':'home' };
  const OLD_HASH = { '#contact':'home', '#locations':'home', '#programs':'home/programs', '#steps':'home/programs', '#why':'home/programs', '#insta':'home' };
  const entryPath = location.pathname.replace(/\/+$/, '') || '/';
  const entryHash = location.hash;
  const mapped = OLD_HASH[entryHash] || (!entryHash && PATHS[entryPath]);
  if (mapped) history.replaceState(null, '', '/' + location.search + '#' + mapped);
  route(false); booted = true;
  if ((entryPath==='/contact' && !entryHash) || ['#contact','#locations'].includes(entryHash)) openContact();
  else if ((entryPath==='/together' && !entryHash) || entryHash==='#insta'){
    fontsReady.then(()=>$('#together').scrollIntoView({block:'end'}));
  }
  fontsReady.then(()=>{
    if (![...document.fonts].some(face=>face.family.includes("Pretendard") && face.status==="loaded")) document.documentElement.classList.add("system-font");
  });
  const initial = location.hash, y = scrollY;
  if (/^#(?:home\/(?:programs|parents)|sport\/(?:basketball|soccer)\/s-)/.test(initial)){
    fontsReady.then(()=>{
      if (initial !== location.hash || isOpen() || Math.abs(y-scrollY)>100) return;
      const section = document.getElementById(initial.split('/').pop());
      section?.scrollIntoView({block:'start'});
    });
  }
  if (!mapped && /^#sport\/(soccer|basketball)$/.test(initial) && !reduce) showTeam(st.sport);
}
boot();
})();
