(() => {
  const highlights = [...document.querySelectorAll('[data-admission-highlight]')];
  const list = document.querySelector('[data-admission-list]');
  const mainNews = document.querySelector('[data-main-news]');
  const message = document.querySelector('[data-admission-message]');
  const workshopSlot = document.querySelector('[data-math-workshop]');
  const workshopId = 'khpaFqjS5ln4vFnp3TrX';

  function element(tag, content, className) {
    const node = document.createElement(tag);
    node.textContent = content;
    if (className) node.className = className;
    return node;
  }

  function applyLink(notice, label, className) {
    const link = element('a', label, className);
    link.href = notice.applyUrl;
    return link;
  }

  function renderWorkshop(notice) {
    const url = new URL(notice.applyUrl);
    if (url.origin !== 'https://staff.megrip.com' || url.pathname !== '/apply/' + workshopId) return;

    const card = element('article', '', 'workshop-card');
    const facts = String(notice.detail || '').split('\n');
    card.append(element('h3', notice.title));
    if (notice.detail) card.append(element('p', notice.detail, 'admission-notice-detail'));
    const cardLink = applyLink(notice, '무료특강 신청하기 →', 'admission-apply');
    card.append(cardLink);
    workshopSlot.append(card);
    workshopSlot.hidden = false;

    const dayKey = 'grip-workshop-day-' + workshopId;
    const visitKey = 'grip-workshop-visit-' + workshopId;
    const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
    try {
      if (localStorage.getItem(dayKey) === today || sessionStorage.getItem(visitKey) === today) return;
    } catch { /* Storage may be unavailable in some browsers. */ }
    if (document.querySelector('#exitOverlay.show, dialog[open]')) return;

    const dialog = element('dialog', '', 'workshop-dialog');
    dialog.setAttribute('aria-labelledby', 'workshop-dialog-title');
    const heading = element('h2', notice.title);
    heading.id = 'workshop-dialog-title';
    const close = element('button', '닫기', 'workshop-close');
    close.type = 'button';
    close.autofocus = true;
    close.addEventListener('click', () => dialog.close());
    const skip = element('button', '오늘 하루 보지 않기', 'workshop-close');
    skip.type = 'button';
    skip.addEventListener('click', () => {
      try { localStorage.setItem(dayKey, today); } catch { /* Closing still works. */ }
      dialog.close();
    });
    const footer = element('div', '', 'workshop-actions');
    footer.append(skip, close);
    dialog.append(heading);
    if (facts[0]) dialog.append(element('p', facts[0]));
    dialog.append(applyLink(notice, '무료특강 신청하기 →', 'admission-apply'), footer);
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    document.body.append(dialog);
    if (typeof dialog.showModal !== 'function') { dialog.remove(); return; }
    dialog.showModal();
    try { sessionStorage.setItem(visitKey, today); } catch { /* The card remains available. */ }
  }

  function renderNotice(notice) {
    const item = element('article', '', 'admission-notice');
    item.id = 'notice-'+notice.id;
    const subjects = { math: '매쓰그립', english: '잉그립', all: '그립학원' };
    const states = { open: '접수 중', upcoming: '접수 예정', closed: '신청완료', notice:'안내', unavailable:'접수 확인 중' };
    const header = element('div', '', 'admission-notice-meta');
    header.append(
      element('span', `${subjects[notice.subject]} · ${notice.kind}`),
      element('span', states[notice.status], `admission-status admission-status--${notice.status}`),
    );
    item.append(header, element('h3', notice.title));
    if(notice.status==='closed') {item.classList.add('admission-ended');item.replaceChildren(element('h3',notice.title),element('span','신청완료','admission-status'));return item}
    if (notice.detail) item.append(element('p', notice.detail, 'admission-notice-detail'));
    for(const src of notice.images||[]){const img=document.createElement('img');img.src=src;img.alt=notice.title+' 첨부 이미지';img.loading='lazy';img.style.maxWidth='100%';item.append(img)}
    if(notice.status==='notice' && notice.applyUrl) item.append(applyLink(notice,'관련 링크 →','admission-apply'));
    if (notice.endDate) item.append(element('p', `접수 마감 ${notice.endDate.replaceAll('-', '.')}`));
    if (notice.status === 'open') {
      const topic = /설문/.test(notice.title) ? '설문 참여하기' : /모닝\s*스터디/.test(notice.title) ? '모닝스터디 신청하기' : /설명회/.test(notice.title) ? '설명회 신청하기' : /특강/.test(notice.title) ? (({math:'수학',english:'영어',essay:'논술'})[notice.subject] || (notice.title.match(/수학|영어|논술/)||[''])[0])+'특강 신청하기' : '신청하기';
      item.append(applyLink(notice, topic+' →', 'admission-apply'));
    }
    return item;
  }

  async function load() {
    try {
      const response = await fetch('/api/admission-notices');
      if (!response.ok) throw new Error('Notice feed unavailable');
      const { notices, partial } = await response.json();
      const open = notices.filter(notice => notice.status === 'open');
      const workshop = open.find(notice => (notice.formId || notice.id) === workshopId && notice.applyUrl);
      if (workshopSlot && workshop) renderWorkshop(workshop);
      if(mainNews){
        for(const n of notices.filter(n=>n.featured && ['open','upcoming','notice'].includes(n.status)).slice(0,2)){
          const a=element('a','','news-row');a.href='/notices.html#notice-'+encodeURIComponent(n.id);
          a.append(element('span',({math:'수학',english:'영어',all:'학원'})[n.subject]||'학원',n.subject),element('b',n.title),element('small',n.status==='open'?'신청 중 ›':n.status==='upcoming'?'접수 예정 ›':'안내 ›'));
          mainNews.append(a);mainNews.hidden=false;
        }
      }
      for (const slot of highlights) {
        const notice = open.find(item => item.subject === slot.dataset.admissionHighlight && (!workshopSlot || item !== workshop))
          || open.find(item => item.subject === 'all' && item.kind === '설명회');
        if (!notice) continue;
        slot.append(applyLink(notice, `${notice.title} 신청하기 →`, 'admission-highlight'));
        slot.hidden = false;
      }
      if (list) {
        const groups = [
          ['접수 중 · 접수 예정', notices.filter(notice => notice.status !== 'closed')],
          ['지난 소식', notices.filter(notice => notice.status === 'closed')],
        ];
        for (const [title, entries] of groups) {
          if (!entries.length) continue;
          const section = element('section', '', 'admission-notice-group');
          section.append(element('h2', title), ...entries.map(renderNotice));
          list.append(section);
        }
        if(location.hash.startsWith('#notice-'))document.getElementById(location.hash.slice(1))?.scrollIntoView();
        message.textContent = partial ? '일부 소식을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.'
          : notices.length ? '' : '등록된 소식이 없습니다.';
      }
    } catch {
      if (message) message.textContent = '소식을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.';
    }
  }

  if (highlights.length || list || workshopSlot) load();
})();
