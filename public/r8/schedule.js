'use strict';
const $ = id => document.getElementById(id);
const sports = {all:'전체',basketball:'농구',soccer:'축구',kids:'키즈',vacant:'빈자리'};
const programs = {basketball:'농구교실',soccer:'축구교실',kids:'키즈스포츠'};
const statuses = {open:'참여 가능',soon:'마감 임박 · 상담',wait:'대기 접수',consult:'상담 필요',closed:'마감'};
const params = new URLSearchParams(location.search);
const days = [...'월화수목금토일'];
const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hours = l => l.startTime+'–'+l.endTime;
const format = t => new Date(t).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
let sport = Object.hasOwn(sports,params.get('sport')) ? params.get('sport') : 'all';
let day = days.includes(params.get('day')) ? params.get('day') : '전체';
let mode = params.get('mode') === 'regular' ? 'regular' : 'trial';
let wanted = params.get('lesson'), data, active, loading=false, sending=false, received=false;
const key = 'do-verified-schedule-v1';
const label = l => l.vacant && l.registrationStatus==='open' ? '빈자리 · 신청 가능' : statuses[l.registrationStatus];
const tag = l => '<span class="tag '+l.registrationStatus+'">'+esc(label(l))+'</span>';
function controls(id,options,current,handler) {
  const el=$(id);
  for(const [v,label] of Object.entries(options)){
    const btn=document.createElement('button');
    btn.type='button';btn.textContent=label;btn.value=v;
    btn.setAttribute('aria-pressed',String(v===current));
    btn.onclick=()=>{
      for(const x of el.children) x.setAttribute('aria-pressed',String(x===btn));
      handler(v);render();
    };
    el.append(btn);
  }
}
controls('sports',sports,sport,v=>sport=v);
controls('days',Object.fromEntries(['전체',...days].map(d=>[d,d])),day,v=>day=v);
function render(){
  const board=$('board');
  const list=(data?.lessons||[]).filter(l=>(sport==='all'||sport===l.category||
    (sport==='vacant'&&!data.stale&&l.vacant&&l.registrationStatus==='open'))&&(day==='전체'||day===l.day))
    .sort((a,b)=>a.startTime.localeCompare(b.startTime)||a.place.localeCompare(b.place,'ko')||a.id.localeCompare(b.id));
  $('heading').textContent=sports[sport]+' 수업 · '+list.length+'개';
  $('time').textContent=data?.checkedAt ? format(data.checkedAt)+' 확인' : '';
  const offline=!data||data.stale;
  $('alert').hidden=!offline;
  $('alert').textContent=!data?'시간표를 불러올 수 없습니다. 잠시 후 다시 시도해 주세요.':
    offline?'이전에 저장된 시간표입니다. 최신 정보가 확인될 때까지 온라인 신청은 잠시 쉬어 갑니다.':'';
  board.className=day==='전체'?'':'single';
  if(!list.length){
    board.className='empty';
    board.innerHTML=data?'<p>선택한 조건의 수업이 없습니다. 다른 요일이나 종목을 선택해 주세요.</p>':'';
    return;
  }
  board.innerHTML=days.filter(d=>day==='전체'||d===day).map(d=>{
    const items=list.filter(l=>l.day===d);
    return '<section class="day"><h3>'+d+'요일 <small>'+items.length+'개</small></h3><div class="cards">'+
      items.map(l=>'<button type="button" class="card '+l.category+'" data-id="'+esc(l.id)+'" aria-haspopup="dialog" aria-label="'+
        esc([d+'요일',hours(l),sports[l.category],l.name,l.grade,l.place,offline?'확인 중':label(l)].join(' '))+'">'+
        '<span class="itemhead">'+hours(l)+'<span aria-hidden="true">↗</span></span><small>'+sports[l.category]+' · '+esc(l.place)+'</small><b>'+esc(l.grade)+'</b><small>'+esc(l.name)+'</small>'+
        (offline?'<span class="tag">확인 중</span>':tag(l))+'</button>').join('')+'</div></section>';
  }).join('');
}
function updateMode(){
  for(const b of $('modes').children) b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  const suffix=active?.registrationStatus==='wait'?' 대기 신청':active?.registrationStatus==='open'?' 신청':' 상담 신청';
  $('send').textContent=(mode==='trial'?'체험':'정규 수강')+suffix;
}
function message(t){$('result').textContent=t}
function show(id){
  const l=data?.lessons.find(l=>l.id===id);
  if(!l){$('alert').hidden=false;$('alert').textContent='현재 공개 중인 수업이 아닙니다. 시간표에서 다시 선택해 주세요.';return}
  active=l;received=false;
  $('apply').reset();$('send').disabled=false;
  $('subject').textContent=sports[l.category]+' · '+l.day+'요일 '+hours(l);
  $('title').textContent=l.name+' · '+l.grade;
  $('where').textContent=l.place;
  $('tag').innerHTML=data.stale?'':tag(l);
  $('apply').hidden=data.stale||l.registrationStatus==='closed';
  message(data.stale?'최신 정보 확인 후 신청해 주세요.':l.registrationStatus==='closed'?'이 반은 현재 모집이 마감되었습니다.':
    l.registrationStatus==='wait'?'대기 신청 후 자리가 생기면 안내드립니다.':'신청 후 학원에서 수업 가능 여부와 일정을 안내합니다.');
  updateMode();$('sheet').showModal();$('sheet').scrollTop=0;
}
$('board').onclick=e=>{const b=e.target.closest('[data-id]');if(b) show(b.dataset.id)};
$('modes').onclick=e=>{if(e.target.dataset.mode&&!sending){mode=e.target.dataset.mode;updateMode()}};
$('close').onclick=()=>{if(!sending)$('sheet').close()};
$('sheet').oncancel=e=>{if(sending)e.preventDefault()};
$('sheet').onclose=()=>{$('apply').reset();active=null;received=false};
async function read(){
  const res=await fetch('/api/public-schedule',{cache:'no-store',signal:AbortSignal.timeout(12000)});
  if(!res.ok) throw Error();
  const d=await res.json();
  if(!Array.isArray(d.lessons)||!d.checkedAt||!d.sourceAt) throw Error();
  if(!d.stale) try{localStorage.setItem(key,JSON.stringify(d))}catch{}
  return d;
}
function unchanged(next){
  return next&&!next.stale&&active&&next.lessons.some(l=>l.id===active.id&&JSON.stringify(l)===JSON.stringify(active));
}
function hold(){
  $('apply').hidden=true;
  $('tag').textContent='';
  message('시간표 또는 모집 상태가 변경되었거나 확인되지 않았습니다. 이 창을 닫고 최신 시간표에서 다시 선택해 주세요.');
}
async function refresh(){
  if(loading||sending)return;
  loading=true;$('retry').disabled=true;
  const before=data;
  try{data=await read()}catch{
    try{data=data||JSON.parse(localStorage.getItem(key))}catch{}
    if(data)data={...data,stale:true};
  }finally{loading=false;$('retry').disabled=false}
  if(active&&!received&&!unchanged(data))hold();
  if(!before||!data||before.stale!==data.stale||JSON.stringify(before.lessons)!==JSON.stringify(data.lessons))render();
  else $('time').textContent=format(data.checkedAt)+' 확인';
  if(wanted&&data&&!data.stale){const id=wanted;wanted=null;show(id)}
}
$('apply').onsubmit=async e=>{
  e.preventDefault();
  if(!active||sending||received||$('apply').hidden)return;
  if(loading){message('시간표 갱신 중입니다. 잠시 후 다시 눌러 주세요.');return}
  const body=new URLSearchParams(new FormData(e.target));
  if(!body.get('이름').trim()||body.get('연락처').trim().length<3){message('이름과 연락처를 확인해 주세요.');return}
  if(body.get('bot-field')||!body.get('개인정보동의'))return;
  sending=true;$('send').disabled=true;$('close').disabled=true;
  let attempted=false;
  try {
    const next=await read();
    if(!unchanged(next)){data=next;render();hold();return}
    const l=active;
    const detail=['['+$('send').textContent+']',sports[l.category],l.day+'요일',hours(l),l.name,l.grade,l.place,'('+l.id+')'].join(' ');
    body.set('관심프로그램',programs[l.category]);
    body.set('상담내용',detail+'\n'+body.get('메모').trim());
    body.delete('메모');
    attempted=true;
    const response=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body,signal:AbortSignal.timeout(15000)});
    if(!response.ok)throw Error();
    received=true;e.target.reset();e.target.hidden=true;
    message('신청을 접수했습니다. 학원의 안내를 받은 뒤 수업이 확정됩니다.');
  }catch{
    if(attempted) message('접수 결과를 확인할 수 없습니다. 중복 신청 전 학원으로 문의해 주세요.');
    else hold();
  }finally{sending=false;$('send').disabled=false;$('close').disabled=false}
};
$('retry').onclick=refresh;
refresh();
setInterval(()=>{if(!document.hidden)refresh()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
