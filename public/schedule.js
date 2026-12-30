import { DAYS, STATUS, hours, lessonWish, readSchedule } from './lessons.js';

export const lessonStatus = l => l.unconfirmed
  ? {label:'확인 중', action:'상담 신청'} : STATUS[l.registrationStatus];

const grades = ['유치부','초1','초2','초3','초4','초5','초6','중등','성인'];
export function gradesOf(text) {
  const value = text.replace(/\s/g,'');
  if (value.includes('성인')) return ['성인'];
  if (/유치부|^\d세/.test(value)) return ['유치부'];
  if (/^초등부?$/.test(value)) return grades.slice(1,7);
  const range = value.match(/^초([1-6])?(?:~(?:초)?([1-6]|중등))?$/);
  if (range && (range[1] || range[2])) {
    const from = Number(range[1] || 1);
    const to = range[2] === '중등' ? 7 : Number(range[2] || from);
    return grades.slice(from,to+1);
  }
  return value.includes('중등') ? ['중등'] : [];
}

function course(l) {
  if (/성인/.test(l.grade + l.name)) return '성인반';
  if (/여학생/.test(l.name)) return '여학생반';
  if (/팀반|대표반/.test(l.name)) return '팀·대표반';
  return '오픈과정';
}
export const bandOf = l => l.startTime < '12:00' ? '오전' : l.startTime < '18:00' ? '오후' : '저녁';
const stamp = new Intl.DateTimeFormat('ko-KR',{
  timeZone:'Asia/Seoul', month:'numeric', day:'numeric', hour:'2-digit', minute:'2-digit', hourCycle:'h23'
});
function nearestDay(list) {
  const today = new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',weekday:'short'}).format(new Date());
  const i = DAYS.indexOf(today);
  return [...DAYS.slice(i), ...DAYS.slice(0,i)].find(d => list.some(l => l.day === d)) || DAYS[0];
}

export function createSchedule({host, sports, esc, onSport, onLesson, isActive}) {
  let sport, day, grade, track, data, loading = false, pending = false, receivedAt = 0;
  const fresh = () => data && !data.stale && Date.now() - receivedAt < 600000;
  function find(id) {
    const item = data?.lessons.find(l => l.category === sport && l.id === id);
    return item && {...item,unconfirmed:!fresh()};
  }
  const valid = lesson => JSON.stringify(find(lesson.id)) === JSON.stringify(lesson);

  function enter(key) {
    if (key !== sport) {
      sport = key;
      day = grade = track = '';
    }
    host.innerHTML = `<div class="week-head">
      <div><p class="eyebrow rule">SCHEDULE</p><h1 class="h1" id="h-schedule">실시간 시간표</h1></div>
      <div class="week-sports" role="group" aria-label="시간표 종목">
        ${Object.keys(sports).map(k => `<button type="button" data-ttsport="${k}" aria-pressed="${sport === k}">${esc(sports[k].name)}</button>`).join('')}
      </div>
    </div>
    <div class="week-sub">
      <p class="week-help">원하는 수업을 눌러 체험·상담을 신청하세요.</p>
      <a href="#news/calendar">월간 일정 달력 →</a>
    </div>
    <div class="week-body"></div>`;
    paint();
    refresh();
  }

  function fallback(title) {
    const s = sports[sport];
    return `<div class="week-error" role="status">
      <h2>${title}</h2><p>${data?.lessons.length && !fresh() ? '아래 시간표는 참고용입니다. ' : ''}${s.local} 담당자가 가능한 시간을 안내해 드려요.</p>
      <div><button type="button" class="btn btn-acc" data-flow="trial" data-preset="${sport}">체험·상담 신청</button>
      <a class="btn btn-ghost" href="${s.telHref}">전화 ${s.tel}</a></div>
      <button type="button" data-ttretry ${loading?'disabled':''}>${loading?'확인 중…':'다시 불러오기'}</button></div>`;
  }

  function pick(key, label, options, selected) {
    return `<label>${label}<select data-tt="${key}"><option value="">전체</option>
      ${options.map(v => `<option${v===selected?' selected':''}>${v}</option>`).join('')}</select></label>`;
  }
  function slot(l) {
    const status = lessonStatus(l).label;
    const note = course(l)==='여학생반' ? '여학생반' : /대표반/.test(l.name) ? '대표반' :
      /팀반|성인/.test(l.name) ? l.name : '';
    const label = [lessonWish(l), l.place, status].join(' · ');
    return `<button type="button" class="lesson" data-lesson="${esc(l.id)}" data-status="${l.unconfirmed?'pending':l.registrationStatus}"
      aria-haspopup="dialog" aria-label="${esc(label)}" title="${esc(label)}">
      <span class="slot-time">${hours(l)}</span>
      <strong>${esc(l.grade)}</strong>
      ${note?`<span class="slot-name">${esc(note)}</span>`:''}
      <span class="slot-status">${status}</span>
    </button>`;
  }

  function week(list) {
    const byDay = DAYS.map(d => list.filter(l => l.day === d));
    const times = [...new Set(list.map(l => l.startTime.slice(0,2)))];
    const bands = ['오전','오후','저녁'];
    const summary = DAYS.map((d,i) => {
      const total = byDay[i].length;
      const counts = bands.map(b => byDay[i].filter(l => bandOf(l) === b).length);
      return `<button type="button" data-ttday="${d}" aria-pressed="${day===d}"
        aria-label="${d}요일 수업 ${total}개, ${bands.map((b,j) => b+' '+counts[j]+'개').join(', ')}">
        <b>${d}</b>${counts.map(n => `<span>${n || '·'}</span>`).join('')}</button>`;
    });
    // One button per class, including simultaneous classes in the same day/hour cell.
    const rows = times.map(h => `<tr><th scope="row">${h}시</th>${byDay.map((items,i) => {
      const cell = items.filter(l => l.startTime.startsWith(h));
      return `<td${DAYS[i]===day && cell.length?' class="selected-day"':''}>${cell.map(slot).join('')}</td>`;
    }).join('')}</tr>`);
    const n = byDay[DAYS.indexOf(day)].length;
    return `<div class="week-days" role="group" aria-label="요일별 시간대 수업 수">
      <div aria-hidden="true"><b>요일</b>${bands.map(b => `<span>${b}</span>`).join('')}</div>${summary.join('')}
    </div>
    <h2 class="day-title">${day}요일 <small>${n ? n+'개 수업' : '선택한 요일에 수업이 없어요.'}</small></h2>
    <table class="week-table" aria-label="${sports[sport].name} 주간 시간표">
      <thead><tr><th scope="col">시작</th>${DAYS.map((d,i) => `<th scope="col">${d} <small>${byDay[i].length}개</small></th>`).join('')}</tr></thead>
      <tbody>${rows.join('')}</tbody>
    </table>`;
  }

  function paint() {
    pending = false;
    const body = host.querySelector('.week-body');
    if (!body) return;
    if (!data && (loading || data===undefined)) {
      body.innerHTML = '<p class="week-loading" role="status">시간표를 불러오고 있어요…</p>';
      return;
    }
    const old = !fresh();
    const all = data?.lessons.filter(l => l.category === sport).map(l => ({...l,unconfirmed:old}));
    if (!all?.length) {
      body.innerHTML = fallback(!data ? '시간표를 불러오지 못했어요' : '공개된 수업이 없어요');
      return;
    }
    const tracks = [...new Set(all.map(course))];
    const levels = grades.filter(g => all.some(l => gradesOf(l.grade).includes(g)));
    if (!tracks.includes(track)) track = '';
    if (!levels.includes(grade)) grade = '';
    const list = all.filter(l => {
      const levels = gradesOf(l.grade);
      return (!grade || levels.includes(grade) || (!levels.length && grade!=='성인')) && (!track || course(l)===track);
    });
    if (!day) day = nearestDay(list);
    const keys = Object.keys(STATUS).filter(k => STATUS[k].trial || k==='consult' || all.some(l => l.registrationStatus===k));
    body.innerHTML = `${old?fallback('최신 모집 상태를 확인하지 못했어요'):''}
    <div class="week-tools">
      ${pick('grade','학년',levels,grade)}${pick('course','과정',tracks,track)}
      <p role="status"><b>${list.length}개 수업</b>
      <span title="원본 기준 ${stamp.format(new Date(data.sourceAt))}">${stamp.format(new Date(data.checkedAt))} 확인</span></p>
    </div>
    ${old?'':`<ul class="week-key" aria-label="모집 상태">${keys.map(k => `<li data-status="${k}">${STATUS[k].label}</li>`).join('')}</ul>`}
    ${list.length ? week(list) : '<p class="week-empty">조건에 맞는 수업이 없어요. <button type="button" data-ttreset>전체 보기</button></p>'}`;
  }

  async function refresh(force=false) {
    if (loading || (!force && fresh() && Date.now()-receivedAt < 60000)) return;
    loading = true;
    if (!fresh()) paint();
    const before = data;
    try { data = await readSchedule(); receivedAt = Date.now(); }
    catch { data = before ? {...before,stale:true} : null; }
    finally { loading = false; }
    if (!isActive()) { pending = true; return; }
    const time = host.querySelector('.week-tools span');
    if (time && fresh() && before && !host.querySelector('.week-error') && JSON.stringify(data.lessons) === JSON.stringify(before.lessons)) {
      time.textContent = stamp.format(new Date(data.checkedAt)) + ' 확인';
      time.title = '원본 기준 ' + stamp.format(new Date(data.sourceAt));
    } else {
      const focus = document.activeElement;
      paint();
      if (focus?.dataset.lesson) [...host.querySelectorAll('[data-lesson]')].find(b => b.dataset.lesson===focus.dataset.lesson)?.focus({preventScroll:true});
    }
  }

  host.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const {ttsport,ttday,lesson,ttretry,ttreset} = button.dataset;
    if (ttsport) {
      if (ttsport !== sport) onSport(ttsport);
      host.querySelector('[aria-pressed=true][data-ttsport]').focus({preventScroll:true});
    } else if (ttday) {
      day = ttday; paint();
      host.querySelector('[aria-pressed=true][data-ttday]')?.focus({preventScroll:true});
    } else if (lesson) {
      const item = find(lesson);
      if (item) onLesson(item); else refresh(true);
    } else if (ttretry !== undefined) refresh(true);
    else if (ttreset !== undefined) {
      day = grade = track = ''; paint();
      host.querySelector('[data-tt=grade]')?.focus({preventScroll:true});
    }
  });
  host.addEventListener('change', event => {
    const key = event.target.dataset.tt;
    if (key === 'grade') grade = event.target.value;
    else if (key === 'course') track = event.target.value;
    else return;
    day = ''; paint();
    host.querySelector(`[data-tt="${key}"]`)?.focus({preventScroll:true});
  });
  const update = () => { if (!document.hidden && isActive()) refresh(); };
  setInterval(update, 60000);
  document.addEventListener('visibilitychange', update);
  function resume() {
    if (pending) paint();
    refresh();
  }
  return { enter, valid, find, refresh, resume };
}
