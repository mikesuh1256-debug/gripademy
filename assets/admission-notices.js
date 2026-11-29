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

  function sectionedNotice(detail) {
    if (typeof detail !== 'string' || !detail.startsWith('## ')) return null;
    const content = element('div', '', 'workshop-content sectioned-notice');
    for (const section of detail.slice(3).split(/\n## /)) {
      const [title, ...lines] = section.split('\n');
      const group = element('section', '');
      group.append(element('h4', title), element('p', lines.join('\n').trim(), 'admission-notice-detail'));
      content.append(group);
    }
    return content;
  }

  function workshopContent(notice) {
    const shared = sectionedNotice(notice.detail);
    if (shared) return shared;
    const content = element('div', '', 'workshop-content');
    const [schedule, audience, seats, venue] = String(notice.detail || '').split('\n')[0].split(' · ');
    content.append(element('p', '“이 상자는 왜 각기둥이라고 할까요?” 이름을 맞히는 건 쉬워도 이유를 설명하려면 도형을 한 번 더 보게 됩니다. 가재울·서대문 초5 학생들과 이 질문으로 6학년 1학기 ‘각기둥과 각뿔’ 단원을 시작합니다.', 'workshop-intro'));
    const info = element('dl', '', 'workshop-facts');
    for (const [label, value] of [['일시', schedule], ['대상', audience], ['정원', seats], ['참가비', '무료'], ['장소', venue]]) {
      if (!value) continue;
      const fact = element('div', '', 'workshop-fact');
      fact.append(element('dt', label), element('dd', value));
      info.append(fact);
    }
    content.append(info);
    const steps = element('ol', '', 'workshop-steps');
    for (const [title, detail] of [
      ['개념과 공식 정리', '각기둥과 각뿔이 어떻게 다른지 살펴보고 핵심 개념과 공식을 정리합니다.'],
      ['서술형 풀이', '답과 함께 왜 그렇게 풀었는지 자기 말로 설명해 봅니다.'],
      ['개인별 진단 테스트', '수업에서 다룬 내용을 바탕으로 아이가 이해한 부분과 더 연습할 부분을 확인합니다.'],
    ]) {
      const step = element('li', '');
      step.append(element('strong', title));
      step.append(element('span', detail));
      steps.append(step);
    }
    content.append(steps, element('p', '친구와 함께 참여할 수 있습니다. 학생마다 신청서를 한 장씩 제출해 주세요. 수업이나 신청이 궁금하시면 학원으로 문의해 주세요.', 'workshop-note'));
    const contact = element('a', '매쓰그립수학학원 문의 010-5612-5673', 'workshop-contact');
    contact.href = 'tel:010-5612-5673';
    content.append(contact);
    return content;
  }

  function appendWorkshopPosters(parent, notice) {
    for (const src of notice.formPosters || []) {
      const image = element('img', '', 'workshop-poster');
      image.src = src;
      image.alt = notice.title + ' 안내 포스터';
      image.loading = 'lazy';
      parent.append(image);
    }
  }

  function renderWorkshop(notice) {
    if (notice.applyUrl !== 'https://staff.megrip.com/apply/' + workshopId) return;

    const card = element('article', '', 'workshop-card');
    card.append(element('h3', notice.title), workshopContent(notice));
    const label = (notice.linkLabel || '무료특강 신청하기') + ' →';
    const cardLink = applyLink(notice, label, 'admission-apply');
    card.append(cardLink);
    appendWorkshopPosters(card, notice);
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
    const body = element('div', '', 'workshop-dialog-body');
    body.tabIndex = 0;
    body.setAttribute('role', 'region');
    body.setAttribute('aria-label', '특강 상세 안내와 포스터');
    body.append(workshopContent(notice));
    appendWorkshopPosters(body, notice);
    dialog.append(heading, body, applyLink(notice, label, 'admission-apply'), footer);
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
    const isWorkshop = (notice.formId || notice.id) === workshopId;
    if (isWorkshop) item.append(workshopContent(notice));
    else if (notice.detail) item.append(sectionedNotice(notice.detail) || element('p', notice.detail, 'admission-notice-detail'));
    const appendImages = () => {
      for (const src of notice.images || []) {
        const img = element('img', '', 'workshop-poster');
        img.src = src;
        img.alt = notice.title + ' 첨부 이미지';
        img.loading = 'lazy';
        item.append(img);
      }
    };
    const sectioned = notice.detail?.startsWith('## ');
    if (!isWorkshop && !sectioned) appendImages();
    if(notice.status==='notice' && notice.applyUrl) item.append(applyLink(notice,(notice.linkLabel || '관련 링크')+' →','admission-apply'));
    if (notice.endDate) item.append(element('p', `접수 마감 ${notice.endDate.replaceAll('-', '.')}`));
    if (notice.status === 'open') {
      const topic = /설문/.test(notice.title) ? '설문 참여하기' : /모닝\s*스터디/.test(notice.title) ? '모닝스터디 신청하기' : /설명회/.test(notice.title) ? '설명회 신청하기' : /특강/.test(notice.title) ? (({math:'수학',english:'영어',essay:'논술'})[notice.subject] || (notice.title.match(/수학|영어|논술/)||[''])[0])+'특강 신청하기' : '신청하기';
      item.append(applyLink(notice, (notice.linkLabel || (isWorkshop ? '무료특강 신청하기' : topic))+' →', 'admission-apply'));
    }
    if (isWorkshop) appendWorkshopPosters(item, notice);
    else if (sectioned) { appendImages(); appendWorkshopPosters(item, notice); }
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
