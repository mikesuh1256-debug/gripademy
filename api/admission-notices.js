const gripHub = 'https://staff.megrip.com';
const mathWorkshopId = 'khpaFqjS5ln4vFnp3TrX';

async function readFeed(path) {
  try {
    const response = await fetch(gripHub + path, { signal: AbortSignal.timeout(4500) });
    if (!response.ok) return null;
    const feed = await response.json();
    return Array.isArray(feed?.notices) ? feed : null;
  } catch {
    return null;
  }
}

function applyUrl(form) {
  return form.status === 'open' ? `${gripHub}/apply/${encodeURIComponent(form.id)}` : undefined;
}

function linkedFormId(notice) {
  return notice.formId || String(notice.link || '')
    .match(/^https:\/\/(?:my|staff)\.megrip\.com\/apply\/([\w-]+)\/?(?:[?#].*)?$/)?.[1];
}

function hasSections(post) {
  return String(post.detail || '').startsWith('## ');
}

async function readFormPosters(id) {
  try {
    const response = await fetch(`${gripHub}/api/application-forms/${encodeURIComponent(id)}`, {
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return [];
    const { form } = await response.json();
    if (form?.id !== id || !Array.isArray(form.posterImages)) return [];
    return form.posterImages.flatMap(poster => {
      try {
        const url = new URL(poster.url);
        const path = decodeURIComponent(url.pathname);
        if (url.origin === 'https://firebasestorage.googleapis.com'
          && path.includes('/o/application-form-posters/' + id + '/')) return [url.href];
      } catch { /* Skip invalid image URLs. */ }
      return [];
    }).slice(0, 2);
  } catch {
    return [];
  }
}

async function combineNotices(posts, forms) {
  const formsById = new Map(forms.map(form => [form.id, form]));
  const posterIds = new Set();
  for (const post of posts) {
    const form = formsById.get(linkedFormId(post));
    if (form && form.status !== 'closed' && hasSections(post) && !form.workshopPosters?.length) {
      posterIds.add(form.id);
    }
  }
  // Linked notices for the same form share one request, with a bounded number of poster lookups.
  const posters = new Map(await Promise.all([...posterIds].slice(0, 5)
    .map(async id => [id, await readFormPosters(id)])));
  const coveredForms = new Set();
  const notices = [];
  for (const post of posts) {
    const formId = linkedFormId(post);
    const form = formId ? formsById.get(formId) : null;
    if (formId && !form) continue;
    if (form) coveredForms.add(form.id);
    const sectioned = hasSections(post);
    const title = String(post.title || '');
    notices.push({
      ...post,
      subject: post.subject === 'all' && form ? form.subject : post.subject,
      title: sectioned ? title : title.replace(/^\[(?:매쓰그립수학|잉그립영어|씨앤에이논술)\]\s*/, ''),
      formId,
      status: form?.status || 'notice',
      endDate: form?.endDate || '',
      applyUrl: form ? applyUrl(form) : post.link,
      ...(form && (formId === mathWorkshopId || sectioned)
        ? { formPosters: form.workshopPosters || posters.get(formId) || [] } : {}),
    });
  }

  for (const form of forms) {
    if (!coveredForms.has(form.id)) notices.push({ ...form, applyUrl: applyUrl(form), formPosters: form.workshopPosters });
  }
  return notices;
}

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  const [posts, forms] = await Promise.all([
    readFeed('/api/homepage-notices?homepage=1'),
    readFeed('/api/homepage-application-forms'),
  ]);
  const partial = posts === null || forms === null;
  const notices = await combineNotices(posts?.notices || [], forms?.notices || []);
  res.setHeader('Cache-Control', partial ? 'no-store' : 'public, max-age=0, s-maxage=30');
  return res.status(notices.length || !partial ? 200 : 503).json({ notices, partial, homepage: posts?.homepage });
};
