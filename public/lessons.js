// Both entry points use the same public catalog and booking rules.
export const DAYS = [...'월화수목금토일'];
export const STATUS = {
  open:    { label:'모집중',    action:'이 시간 체험 신청', trial:true },
  soon:    { label:'마감 임박', action:'이 시간 체험 신청', trial:true },
  consult: { label:'상담 문의', action:'상담 신청' },
  wait:    { label:'대기',     action:'대기 상담' },
  closed:  { label:'마감',     action:'상담 신청' },
};
export const hours = l => l.startTime + '–' + l.endTime;
export const lessonWish = l => [l.day + '요일 ' + hours(l), l.name, l.grade].join(' · ');
// Some legacy class names still mention enrollment. Keep the class id for matching.
const publicLabel = text => text.replace(/정규\s*(?:반\s*)?(?:신청|수강|등록|수업|과정)?/g,'수업 ').replace(/\s+/g,' ').trim();
const fields = ['id','category','day','startTime','endTime','name','grade','place','registrationStatus'];
export function stillListed(data, selected) {
  return data?.stale === false && selected &&
    data.lessons.some(l => fields.every(key => l[key] === selected[key]));
}

export async function readSchedule() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch('/api/public-schedule', {cache:'no-store', signal:controller.signal});
    if (!res.ok) throw Error('Schedule unavailable');
    return normalizeSchedule(await res.json());
  } finally {
    clearTimeout(timer);
  }
}

export function normalizeSchedule({lessons, checkedAt, sourceAt, stale}) {
  if (!Array.isArray(lessons) || !checkedAt || !sourceAt ||
      [checkedAt,sourceAt].some(t => !Number.isFinite(new Date(t).getTime()))) {
    throw Error('Invalid schedule');
  }
  const list = lessons.filter(l => ['basketball','soccer'].includes(l.category));
  const ids = new Set();
  for (const l of list) {
    if (fields.some(k => typeof l[k] !== 'string' || !l[k].trim()) ||
        !DAYS.includes(l.day) || !Object.hasOwn(STATUS,l.registrationStatus) ||
        ids.has(l.id) || ![l.startTime,l.endTime].every(t => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t))) {
      throw Error('Invalid lesson');
    }
    ids.add(l.id);
  }
  list.sort((a,b) => a.startTime.localeCompare(b.startTime) || a.grade.localeCompare(b.grade,'ko'));
  const visible = list.map(l => ({...l, name:publicLabel(l.name), grade:publicLabel(l.grade), place:publicLabel(l.place)}));
  return {lessons:visible, checkedAt, sourceAt, stale:stale !== false};
}
