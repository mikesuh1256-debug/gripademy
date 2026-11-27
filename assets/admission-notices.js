(() => {
  const highlights = [...document.querySelectorAll('[data-admission-highlight]')];
  const list = document.querySelector('[data-admission-list]');
  const message = document.querySelector('[data-admission-message]');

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

  function renderNotice(notice) {
    const item = element('article', '', 'admission-notice');
    const subjects = { math: '매쓰그립', english: '잉그립', all: '그립학원' };
    const states = { open: '접수 중', upcoming: '접수 예정', closed: '신청완료' };
    const header = element('div', '', 'admission-notice-meta');
    header.append(
      element('span', `${subjects[notice.subject]} · ${notice.kind}`),
      element('span', states[notice.status], `admission-status admission-status--${notice.status}`),
    );
    item.append(header, element('h3', notice.title));
    if (notice.detail) item.append(element('p', notice.detail, 'admission-notice-detail'));
    if (notice.endDate) item.append(element('p', `접수 마감 ${notice.endDate.replaceAll('-', '.')}`));
    if (notice.status === 'open') item.append(applyLink(notice, '외부생 신청하기 →', 'admission-apply'));
    return item;
  }

  async function load() {
    try {
      const response = await fetch('/api/admission-notices');
      if (!response.ok) throw new Error('Notice feed unavailable');
      const { notices, partial } = await response.json();
      const open = notices.filter(notice => notice.status === 'open');
      for (const slot of highlights) {
        const notice = open.find(item => item.subject === slot.dataset.admissionHighlight)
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
        message.textContent = partial ? '일부 소식을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.'
          : notices.length ? '' : '등록된 소식이 없습니다.';
      }
    } catch {
      if (message) message.textContent = '소식을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.';
    }
  }

  if (highlights.length || list) load();
})();
