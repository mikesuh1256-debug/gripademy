(() => {
  const $ = s => document.querySelector(s);
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  let selected='all', expanded=false, visible=5;
  let loadedNotices=[], liveContent=[], noticeOk=false, noticePartial=false, journalOk=false, journalPartial=false, loading=true;
  const kinds={notice:'공지',column:'칼럼',class:'수업현장',sns:'SNS'}, subjects={math:'매쓰그립',english:'잉그립',all:'그립학원'};
  const srcs={math:'/assets/images/math-evidence/mistake-materials.jpg',english:'/assets/images/english-evidence/blank-test-adjective-comparison-cropped.png',all:'/assets/images/math-evidence/dd-class-wide.jpg'};
  const fallback=[
    {kind:'column',subject:'math',title:'예비중1 겨울방학 분수 10분이면 체크',url:'https://blog.naver.com/mikesuh7/224515986038',date:'2026-12-14T09:56:44Z',platform:'네이버 블로그'},
    {kind:'column',subject:'english',title:'중1 영어내신, 서술형에서 점수 갈리는 이유',url:'https://blog.naver.com/engrip/224522334018',date:'2026-12-18T18:23:42Z',platform:'네이버 블로그'},
    {kind:'column',subject:'math',title:'중3 수학 내신, 아는 문제에서 실수를 줄인 오답 공부법',url:'https://blog.naver.com/mikesuh7/224503900818',platform:'네이버 블로그'},
    {kind:'sns',subject:'all',title:'아는데 왜 계산 실수할까?',url:'https://www.youtube.com/watch?v=2J5kr-uHYL4',date:'2026-12-21T15:10:30Z',image:'https://i.ytimg.com/vi/2J5kr-uHYL4/hqdefault.jpg',platform:'YouTube'},
    {kind:'sns',subject:'math',title:'원의 넓이, 공식은 다 외웠는데 왜 틀릴까요?',url:'https://www.instagram.com/reel/DhJpuS3ugkz/',platform:'Instagram',image:'https://i.ytimg.com/vi/F96omgjIuRw/hqdefault.jpg',otherUrl:'https://youtube.com/shorts/F96omgjIuRw'},
    {kind:'class',subject:'math',title:'각기둥과 각뿔 · 수학특강 영상',url:'https://naver.me/Ffsh6XII',image:'/assets/images/math-evidence/IMG_7968.jpg',platform:'네이버 클립'},
    {kind:'sns',subject:'math',title:'매쓰그립수학학원 소개',url:'https://naver.me/5Jqb0fxS',image:'/assets/images/math-evidence/dd-class-wide.jpg',platform:'네이버 클립'},
  ];
  const fallbackTitles={all:'학원 소식과 교육 이야기',notice:'공지사항',column:'학습 칼럼',class:'수업 현장',sns:'공식 SNS'};
  function node(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;}
  function dateNumber(x){const n=typeof x==='number'?x:Date.parse(x||'');return Number.isFinite(n)?n:0;}
  function dateLabel(x){const n=dateNumber(x);if(!n)return '';return new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'2-digit',day:'2-digit'}).format(n);}
  function safeUrl(raw){try{const u=new URL(raw,location.origin);if(u.origin===location.origin&&u.pathname==='/notices.html')return u.href;const h=u.hostname;return u.protocol==='https:'&&['blog.naver.com','m.blog.naver.com','www.youtube.com','youtube.com','youtu.be','www.instagram.com','instagram.com','naver.me'].includes(h)?u.href:null;}catch{return null;}}
  function safeImage(raw){try{const u=new URL(raw,location.origin);if(u.origin===location.origin&&u.pathname.startsWith('/assets/images/'))return u.href;return u.protocol==='https:'&&['i.ytimg.com','firebasestorage.googleapis.com','blogthumb.pstatic.net'].includes(u.hostname)?u.href:null;}catch{return null;}}
  function noticeImage(n){const vals=[...(Array.isArray(n.formPosters)?n.formPosters:[]),...(Array.isArray(n.images)?n.images:[])];for(const v of vals){const u=safeImage(typeof v==='string'?v:v?.url||v?.src);if(u)return u;}return null;}
  function noticeItems(data){
    const arr=Array.isArray(data?.notices)?data.notices:[];
    return arr.filter(n=>n&&['open','upcoming','notice'].includes(n.status)&&typeof n.id==='string'&&n.id&&typeof n.title==='string'&&n.title.trim())
      .map((n,index)=>({kind:'notice',subject:subjects[n.subject]?n.subject:'all',title:n.title.trim().slice(0,180),url:'/notices.html#notice-'+encodeURIComponent(n.id),date:n.publishedAt||null,featured:n.featured===true,status:({open:'접수 중',upcoming:'접수 예정',notice:'안내'})[n.status],image:noticeImage(n),platform:'그립학원 공지',index}));
  }
  function noticeSort(a,b){return Number(b.featured)-Number(a.featured)||dateNumber(b.date)-dateNumber(a.date)||a.index-b.index;}
  function normalize(c){if(!c||!kinds[c.kind]||typeof c.title!=='string'||!c.title.trim()||!safeUrl(c.url))return null;return {...c,title:c.title.trim().slice(0,180),subject:subjects[c.subject]?c.subject:'all'};}
  function sortContent(a,b){return dateNumber(b.date)-dateNumber(a.date);}
  function sameUrl(a,b){return safeUrl(a.url)===safeUrl(b.url);}
  function mergeContent(){const rows=[...liveContent,...fallback].map(normalize).filter(Boolean);const result=[];for(const r of rows){if(!result.some(x=>sameUrl(x,r))) result.push(r);}return result.sort(sortContent);}
  function getList(){
    const notices=loadedNotices.slice().sort(noticeSort), content=mergeContent();
    if(selected==='notice')return notices;
    if(selected==='sns'){
      const social=content.filter(x=>x.kind==='sns'||x.platform==='YouTube');
      const first=[social.find(x=>x.platform==='YouTube'),social.find(x=>x.platform==='Instagram'),social.find(x=>x.platform==='네이버 클립')].filter(Boolean);
      return [...first,...social.filter(x=>!first.some(y=>sameUrl(x,y)))];
    }
    if(selected!=='all')return content.filter(x=>x.kind===selected);
    // One editorial lead, then a real current notice and a balanced mix.
    const result=[], keep=x=>{if(x&&!result.some(p=>sameUrl(p,x)))result.push(x);};
    keep(content.find(x=>x.kind==='column')||notices[0]||content[0]);keep(notices[0]);
    const intro=result.find(x=>x.kind==='column');
    keep(content.find(x=>x.kind==='column'&&x.subject!==intro?.subject));
    keep(content.find(x=>x.kind==='sns'));keep(content.find(x=>x.kind==='class'));
    for(const x of [...notices,...content])keep(x);
    return result;
  }
  function detailLabel(item){
    const date=dateLabel(item.date);return [subjects[item.subject],item.status||item.platform,date].filter(Boolean).join(' · ');
  }
  function buildLink(item,cls){const a=node('a',null,cls);a.href=safeUrl(item.url)||'/channels.html';if(a.origin!==location.origin){a.target='_blank';a.rel='noopener noreferrer';}return a;}
  function imageBox(item,isLead){
    const box=node('div',null,'card-image');
    const img=node('img');const own=safeImage(item.image);img.src=own||srcs[item.subject]||srcs.all;
    img.alt=own?('공개 자료: '+item.title):'그립학원의 관련 공개 학습 자료';img.loading=isLead?'eager':'lazy';img.decoding='async';
    img.addEventListener('error',()=>{if(!img.dataset.fallback){img.dataset.fallback='1';img.src=srcs[item.subject]||srcs.all;}else{img.hidden=true;}});
    box.append(img);return box;
  }
  function makeFeature(item){
    const a=buildLink(item,'feature');a.dataset.subject=item.subject;a.append(imageBox(item,true));const body=node('div',null,'feature-body');
    const meta=node('div',null,'feature-meta');meta.append(node('span',kinds[item.kind],'badge'),node('span',detailLabel(item)));body.append(meta,node('h2',item.title));
    body.append(node('p',item.status?'현재 공개된 신청·안내 내용을 확인하세요.':item.platform+'에서 원문을 확인할 수 있습니다.'),node('span','원문 보기','feature-link'));a.append(body);return a;
  }
  function makeStory(item){
    const a=buildLink(item,'story');a.dataset.subject=item.subject;a.append(imageBox(item,false));
    const body=node('div',null,'story-body');body.append(node('div',kinds[item.kind]+' · '+detailLabel(item),'story-meta'),node('h3',item.title),node('p',item.status||'원문 보기','source'));a.append(body);return a;
  }
  function display(){
    const all=getList(), grid=$('#feed-grid');grid.replaceChildren();
    tabs.forEach(t=>{const active=t.dataset.kind===selected;t.setAttribute('aria-selected',String(active));t.setAttribute('tabindex',active?'0':'-1');});
    if(!all.length){const e=node('div',null,'empty');e.append(node('h2',fallbackTitles[selected]+'을 확인하세요.'),node('p',selected==='notice'?'공지 목록에서 최신 공개 상태를 확인할 수 있습니다.':'공식 채널에서 공개된 게시물 원문을 확인할 수 있습니다.'));const l=node('a',selected==='notice'?'공지사항 전체 보기':'공식 채널 보기','btn');l.href=selected==='notice'?'/notices.html':'/channels.html';e.append(l);grid.append(e);}
    else{grid.append(makeFeature(all[0]));const side=node('div',null,'feed-side'+(expanded?' expanded':''));all.slice(1,visible).forEach(i=>side.append(makeStory(i)));grid.append(side);}
    const button=$('#show-more');button.hidden=all.length<=1||(expanded&&visible>=all.length);button.textContent=expanded?'소식 더 보기':'그립 소식 더 보기';
    const profiles=$('.profile-links');if(profiles)profiles.hidden=selected!=='sns';
    const msg=[];if(loading)msg.push('최신 공개 소식 불러오는 중');else{if(!noticeOk||noticePartial)msg.push('공지 일부를 불러오지 못했습니다. 공지사항 원문에서 확인하세요.');if(!journalOk||journalPartial)msg.push('일부 채널을 불러오지 못해 기존 공개 링크를 표시합니다.');}
    if(selected==='sns')msg.push('인스타그램은 확인된 공개 게시물과 공식 프로필로 연결합니다.');
    $('#feed-status').textContent=msg.join(' · ');
    const strip=$('#pinned-notice');const pin=loadedNotices.slice().sort(noticeSort)[0];strip.textContent=pin?pin.title+(pin.status?' · '+pin.status:''):'학원 공지 및 입학 안내';strip.href=pin?safeUrl(pin.url):'/notices.html';
  }
  tabs.forEach(t=>t.addEventListener('click',()=>{selected=t.dataset.kind;visible=5;expanded=false;display();}));
  $('#feed-tabs').addEventListener('keydown',e=>{if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;e.preventDefault();let n=tabs.findIndex(t=>t.dataset.kind===selected);n=e.key==='Home'?0:e.key==='End'?tabs.length-1:(n+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[n].click();tabs[n].focus();});
  $('#show-more').addEventListener('click',()=>{expanded=true;visible+=6;display();});
  const menu=$('#menu-toggle'), nav=$('#primary-nav');
  menu.addEventListener('click',()=>{const isOpen=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!isOpen));nav.classList.toggle('open',!isOpen);});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu.click();menu.focus();}});
  if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){nav.querySelectorAll('a').forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id));}}},{rootMargin:'-15% 0px -55% 0px',threshold:0});document.querySelectorAll('main section[id]').forEach(s=>observer.observe(s));}
  const read=async url=>{const r=await fetch(url,{signal:AbortSignal.timeout(8500),headers:{Accept:'application/json'}});if(!r.ok&&r.status!==503)throw Error('network');const d=await r.json();return {ok:r.ok,data:d};};
  display();
  Promise.allSettled([read('/api/admission-notices'),read('/api/homepage-journal')]).then(([a,b])=>{
    if(a.status==='fulfilled'){noticeOk=a.value.ok;noticePartial=!!a.value.data.partial;loadedNotices=noticeItems(a.value.data);}
    if(b.status==='fulfilled'){journalOk=b.value.ok;journalPartial=!!b.value.data.partial;liveContent=(Array.isArray(b.value.data.items)?b.value.data.items:[]).map(normalize).filter(Boolean);}
    loading=false;display();
  });
})();