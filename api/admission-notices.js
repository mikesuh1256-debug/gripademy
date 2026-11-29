const gripHub = 'https://staff.megrip.com';
const mathWorkshopId = 'khpaFqjS5ln4vFnp3TrX';

// Only forms selected for public homepage promotion belong in this list.
// Order determines which open form is highlighted for each subject.
const publishedForms = [
  { id: mathWorkshopId, subject: 'math', kind: '특강', title: '예비초6 수학 무료특강' },
  { id: 'hZJzRns7Mnx9c91zUSLu', subject: 'math', kind: '특강', title: '2027 겨울방학 수학특강' },
  { id: 'CHV6u0m3S5GLYwn6TU2p', subject: 'english', kind: '특강', title: '겨울방학 영어특강' },
  { id: 'VxdHorIvti1Qd895PO3w', subject: 'all', kind: '특강', title: '겨울방학 모닝스터디' },
  { id: '7o3HEr84HprFnalgxF2O', subject: 'all', kind: '설명회', title: '11월 14일 예비중1 학부모 설명회' },
];

function linkedFormPosters(form, formId) {
  return (Array.isArray(form.posterImages) ? form.posterImages : []).flatMap(poster => {
    try {
      const url = new URL(poster.url);
      const path = decodeURIComponent(url.pathname);
      if (url.origin === 'https://firebasestorage.googleapis.com'
        && path.includes('/o/application-form-posters/' + formId + '/')) return [url.href];
    } catch { /* Skip invalid image URLs. */ }
    return [];
  }).slice(0, 5);
}

async function readNotice(entry, today) {
  const response = await fetch(`${gripHub}/api/application-forms/${entry.id}`, {
    signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) throw new Error(`Form request returned ${response.status}`);
  const { form } = await response.json();
  if (form?.id !== entry.id || typeof form.closedReason !== 'string') {
    throw new Error('Unexpected application form response');
  }
  const closed = form.active === false || (entry.lastDay && today > entry.lastDay);
  const upcoming = !closed && form.startDate && today < form.startDate;
  const status = upcoming ? 'upcoming' : closed || form.closedReason ? 'closed' : 'open';
  return {
    id: entry.id,
    subject: entry.subject,
    kind: entry.kind,
    title: entry.title,
    detail: form.subtitle,
    endDate: form.endDate,
    status,
    formPosters: linkedFormPosters(form, entry.id),
    ...(status === 'open' ? { applyUrl: `${gripHub}/apply/${entry.id}` } : {}),
  };
}

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
  const [results, feed] = await Promise.all([
    Promise.allSettled(publishedForms.map(entry => readNotice(entry, today))),
    fetch(gripHub+'/api/homepage-notices',{signal:AbortSignal.timeout(4500)}).then(r=>r.ok?r.json():null).catch(()=>null)
  ]);
  const legacy = results.filter(result => result.status === 'fulfilled').map(result => result.value);
  let partial = legacy.length !== publishedForms.length || !Array.isArray(feed?.notices);
  const selected = await Promise.all((feed?.notices||[]).map(async n=>{
    const linked=n.formId || String(n.link||'').match(/^https:\/\/(?:my|staff)\.megrip\.com\/apply\/([\w-]+)\/?(?:[?#].*)?$/)?.[1];
    let form=legacy.find(f=>f.id===linked);
    if(linked && !form && /^[\w-]+$/.test(linked)) {
      try{form=await readNotice({id:linked,subject:n.subject},today)}catch{partial=true}
    }
    const status=linked?(form?.status||'unavailable'):'notice';
    const subject=n.subject==='all' && form?.subject ? form.subject : n.subject;
    const sectioned = String(n.detail || '').startsWith('## ');
    const title = String(n.title || '');
    return {...n,subject,title:sectioned ? title : title.replace(/^\[(?:매쓰그립수학|잉그립영어|씨앤에이논술)\]\s*/,''),formId:linked,status,endDate:form?.endDate||'',applyUrl:linked?form?.applyUrl:n.link,
      ...(form && (linked===mathWorkshopId || sectioned) ? {formPosters:form.formPosters} : {})};
  }));
  const notices=[...selected,...legacy.filter(f=>f.id!==mathWorkshopId && !selected.some(n=>n.formId===f.id))];
  res.setHeader('Cache-Control', partial ? 'no-store' : 'public, max-age=0, s-maxage=30');
  return res.status(notices.length || !partial ? 200 : 503).json({ notices, partial });
};
