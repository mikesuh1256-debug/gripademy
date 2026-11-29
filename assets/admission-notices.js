(() => {
  const highlights = [...document.querySelectorAll('[data-admission-highlight]')];
  const list = document.querySelector('[data-admission-list]');
  const mainNews = document.querySelector('[data-main-news]');
  const homeTitle = document.querySelector('[data-home-title]');
  const message = document.querySelector('[data-admission-message]');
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
      const text = lines.join('\n').trim();
      const facts = text.split('\n').map(line => line.split('　'));
      group.append(element('h4', title));
      if (title === '참여 안내' && facts.length && facts.every(([label, value, extra]) => label && value && extra === undefined)) {
        const table = element('dl', '', 'sectioned-notice-facts');
        for (const [label, value] of facts) table.append(element('dt', label), element('dd', value));
        group.append(table);
      } else {
        group.append(element('p', text, 'admission-notice-detail'));
      }
      content.append(group);
    }
    return content;
  }

  function workshopContent(notice) {
    return sectionedNotice(notice.detail) || element('p', notice.detail || '', 'admission-notice-detail');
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

  function renderHomepage(notices, settings, partial) {
    const available = notices.filter(notice => ['open', 'upcoming', 'notice'].includes(notice.status));
    const recruiting = available.some(notice => {
      const text = notice.kind + ' ' + notice.title;
      return (notice.status === 'open' || notice.status === 'notice')
        && !/설문|만족도|강사\s*모집/.test(text) && /설명회|모집|특강|모닝\s*스터디|윈터\s*스쿨/.test(text);
    });
    const preview = new URLSearchParams(location.search).get('layout');
    const mode = preview === '1' || preview === '2' ? preview : settings?.mode;
    const layout = mode === '1' || mode === '2' ? mode : recruiting || partial ? '2' : '1';
    const defaultEnding = layout === '1' ? '성장이 보입니다.' : '아이의 성장이 보입니다.';
    const headline = settings?.['headline' + layout] || '공부가 손에 잡히면,\n' + defaultEnding;
    homeTitle.replaceChildren(...headline.split('\n').flatMap((line, i) => i ? [' ', element('span', line)] : [element('span', line)]));
    document.documentElement.dataset.homeLayout = layout;
    document.querySelector('[data-home-nav-notices]').hidden = layout !== '1';
    mainNews.hidden = layout !== '2';
    if (layout === '1') {
      for (const slot of highlights) {
        const notice = available.find(item => item.status === 'open' && item.subject === slot.dataset.admissionHighlight);
        if (!notice) continue;
        const link = element('a', notice.title + ' →', 'home-subject-notice');
        link.href = '/notices.html#notice-' + encodeURIComponent(notice.id);
        slot.replaceChildren(link);
        slot.hidden = false;
      }
      return;
    }
    const rows = mainNews.querySelector('[data-home-news-rows]');
    const leading = available.slice(0, 2);
    const third = available.find(item => item.subject === 'english' && !leading.some(n => n.subject === 'english'))
      || available[2];
    if (third && !leading.includes(third)) leading.push(third);
    rows.replaceChildren(...leading.map(notice => {
      const link = element('a', '', 'home-news-row');
      link.href = '/notices.html#notice-' + encodeURIComponent(notice.id);
      const subject = { math: '수학', english: '영어', essay: '논술' }[notice.subject] || '학원';
      const arrow = element('small', '›');
      arrow.setAttribute('aria-hidden', 'true');
      link.append(element('span', subject, notice.subject), element('strong', notice.title), arrow);
      return link;
    }));
    if (!leading.length) rows.append(element('p', partial ? '공지사항에서 소식을 확인해 주세요.' : '현재 게시된 주요 안내가 없습니다.'));
  }

  async function load() {
    try {
      const response = await fetch('/api/admission-notices');
      if (!response.ok) throw new Error('Notice feed unavailable');
      const { notices, partial, homepage } = await response.json();
      if (homeTitle) renderHomepage(notices, homepage, partial);
      if (list) {
        const groups = [
          ['', notices.filter(notice => notice.status !== 'closed')],
          ['지난 소식', notices.filter(notice => notice.status === 'closed')],
        ];
        for (const [title, entries] of groups) {
          if (!entries.length) continue;
          const section = element('section', '', 'admission-notice-group');
          if (title) section.append(element('h2', title));
          section.append(...entries.map(renderNotice));
          list.append(section);
        }
        if(location.hash.startsWith('#notice-'))document.getElementById(location.hash.slice(1))?.scrollIntoView();
        message.textContent = partial ? '일부 소식을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.'
          : notices.length ? '' : '등록된 소식이 없습니다.';
      }
    } catch {
      if (homeTitle) renderHomepage([], null, true);
      if (message) message.textContent = '소식을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.';
    }
  }

  if (homeTitle || list) load();
})();
