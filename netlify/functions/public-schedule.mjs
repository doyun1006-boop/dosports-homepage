// The two site layouts use the same read-only public catalog.
export default async function handler(request) {
  const headers = { 'Cache-Control':'no-store' };
  if (request.method !== 'GET') return new Response(null, { status:405, headers });
  try {
    const response = await fetch('https://dosportstt.netlify.app/.netlify/functions/schedule', {
      cache:'no-store', signal:AbortSignal.timeout(9000)
    });
    if (!response.ok) throw Error();
    const { lessons, sourceAt, checkedAt, managed, stale } = await response.json();
    if (!managed || !checkedAt || !sourceAt || !Array.isArray(lessons)) throw Error();
    const ids = new Set();
    const safe = lessons.map(({id,category,day,startTime,endTime,place,name,grade,registrationStatus,vacant}) => {
      if (!id || ids.has(id) || !['open','soon','closed','consult','wait'].includes(registrationStatus) ||
          !['basketball','soccer','kids'].includes(category) || !'월화수목금토일'.includes(day) ||
          !startTime || !endTime || !name || !place || !grade) throw Error();
      ids.add(id);
      return {id,category,day,startTime,endTime,place,name,grade,registrationStatus,vacant:vacant===true && registrationStatus==='open'};
    });
    return Response.json({ lessons:safe, sourceAt, checkedAt, stale:stale !== false || Date.now()-checkedAt>600000 },{headers});
  } catch {
    return Response.json({error:'schedule unavailable'}, {status:503, headers});
  }
}
export const config = { path:'/api/public-schedule' };
