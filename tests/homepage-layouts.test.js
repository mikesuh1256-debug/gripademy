const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const script = fs.readFileSync(path.join(__dirname, '../assets/admission-notices.js'), 'utf8');

async function displayHomepage(notices, { mode = 'auto', search = '' } = {}) {
  const node = () => ({
    children: [],
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = children; },
    setAttribute() {},
  });
  const root = { dataset: {} };
  const title = node();
  const nav = node();
  const rows = node();
  const news = { ...node(), querySelector: () => rows };
  const math = { ...node(), dataset: { admissionHighlight: 'math' } };
  const elements = { '[data-main-news]': news, '[data-home-title]': title, '[data-home-nav-notices]': nav };
  vm.runInNewContext(script, {
    URLSearchParams,
    location: { search },
    document: { documentElement: root, querySelector: key => elements[key], querySelectorAll: () => [math], createElement: node },
    fetch: async () => ({
      ok: true,
      json: async () => ({ notices, homepage: { mode, headline1: '1안 문구', headline2: '2안 문구' } }),
    }),
  });
  await new Promise(resolve => setImmediate(resolve));
  return { layout: root.dataset.homeLayout, title: title.children[0].textContent, nav, news, rows, math };
}

const open = (id, subject, title) => ({ id, status: 'open', subject, title });

test('recruitment uses layout 2 with three public notices and a subject mix', async () => {
  const page = await displayHomepage([
    open('workshop', 'math', '수학 무료특강'),
    open('middle', 'math', '중등 수학특강'),
    open('elementary', 'math', '초등 수학특강'),
    open('english', 'english', '겨울방학 영어특강'),
    { id: 'past', status: 'closed', title: '지난 설명회' },
  ]);
  assert.equal(page.layout, '2');
  assert.equal(page.title, '2안 문구');
  assert.equal(page.nav.hidden, true);
  assert.equal(page.news.hidden, false);
  assert.deepEqual(page.rows.children.map(row => row.href), [
    '/notices.html#notice-workshop', '/notices.html#notice-middle', '/notices.html#notice-english',
  ]);
});

test('automatic mode falls back to layout 1 once recruitment ends', async () => {
  const page = await displayHomepage([{ id: 'past', status: 'closed', title: '지난 설명회' }]);
  assert.equal(page.layout, '1');
  assert.equal(page.title, '1안 문구');
  assert.equal(page.nav.hidden, false);
  assert.equal(page.news.hidden, true);
});

test('fixed modes and preview links override automatic selection', async () => {
  const fixedOne = await displayHomepage([open('workshop', 'math', '수학특강')], { mode: '1' });
  assert.equal(fixedOne.layout, '1');
  assert.equal(fixedOne.math.children[0].href, '/notices.html#notice-workshop');
  assert.equal((await displayHomepage([], { mode: '2' })).layout, '2');
  assert.equal((await displayHomepage([], { mode: '2', search: '?layout=1' })).layout, '1');
});
