(() => {
  const brand=document.currentScript?.dataset.brand;
  if(!["main","math","english","cna"].includes(brand))return;
  const origin="https://staff.megrip.com", params=new URLSearchParams(location.search);
  const preview=params.get("grip-editor")==="1" && window.parent!==window && (()=>{try{return new URL(document.referrer).origin===origin}catch{return false}})();
  const labels={math:"매쓰그립수학",english:"잉그립영어",cna:"씨앤에이논술 가재울"};
  const colors={math:"#1e2a6d",english:"#00391e",cna:"#703d78",main:"#26314d"};
  const endpoint=origin+"/api/homepage/reviews";
  const make=(tag,text)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el};
  const button=(text)=>{const el=make("button",text);el.type="button";el.style.cssText="background:"+colors[brand]+";color:#fff;border:0;border-radius:7px;padding:10px 14px;font:inherit;cursor:pointer";return el};
  let section=document.getElementById("reviews");
  if(!section){
    section=make("section");section.id="reviews";section.style.cssText="background:#f7f8fa;padding:64px 20px;color:#182230";
    const contact=document.getElementById("contact")||document.getElementById("visit")||document.querySelector("footer");
    if(contact)contact.before(section);else document.body.append(section);
    const inner=make("div");inner.className="grip-review-content";inner.style.cssText="max-width:1050px;margin:0 auto";
    const eyebrow=make("p","PARENTS’ VOICES");eyebrow.style.cssText="letter-spacing:.12em;font-weight:700;color:"+colors[brand];
    const heading=make("h2","학부모님이 남긴 이야기");heading.style.cssText="font-size:clamp(25px,4vw,36px);font-weight:800;margin:12px 0;color:"+colors[brand];
    inner.append(eyebrow,heading,make("p","학부모님이 직접 작성하고 공개에 동의한 후기를 원장 검토 후 소개합니다."));section.append(inner);
  }
  const base=section.querySelector(".grip-review-content")||section.querySelector(".wrap")||section;
  const box=make("div");box.style.cssText="margin-top:22px;padding:16px;border:1px solid #dbe2ed;border-radius:12px;background:#fff;color:#182230";
  const title=make("h3","학부모님이 직접 남긴 후기");title.style.cssText="font:inherit;font-weight:800;font-size:19px;margin:0 0 12px;color:"+colors[brand];
  const list=make("div");list.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px";
  const opener=button("학부모 후기 작성");
  const note=make("p","후기는 공개 동의 후 제출되며 원장 검토를 거쳐 홈페이지에 반영됩니다.");note.style.cssText="font-size:14px;margin:12px 0";
  const form=make("form");form.hidden=true;form.style.cssText="margin-top:18px;display:none;gap:12px;max-width:680px";
  const subject=make("select");subject.setAttribute("aria-label","수강 과목");subject.style.cssText="padding:10px;border:1px solid #aab3c0;border-radius:6px;color:#182230;background:#fff;font:inherit";
  for(const b of brand==="main"?["math","english","cna"]:[brand]){const opt=make("option",labels[b]);opt.value=b;subject.append(opt)}
  const text=make("textarea");text.placeholder="학원의 수업, 학습 변화, 소통 등 직접 경험한 내용을 작성해 주세요. 학생 이름, 전화번호 등 개인정보는 적지 마세요.";text.required=true;text.rows=6;text.minLength=20;text.maxLength=800;text.setAttribute("aria-label","학부모 후기");text.style.cssText="width:100%;padding:12px;border:1px solid #aab3c0;border-radius:6px;color:#182230;background:white;font:inherit";
  const consent=make("input");consent.type="checkbox";consent.required=true;const consentLabel=make("label");consentLabel.append(consent,document.createTextNode(" 작성자가 실제 학부모이며 개인정보를 포함하지 않았고 익명으로 홈페이지에 공개되는 것에 동의합니다."));
  const hp=make("input");hp.name="website";hp.tabIndex=-1;hp.autocomplete="off";hp.style.display="none";hp.setAttribute("aria-hidden","true");
  const submit=button("후기 제출");submit.type="submit";
  const status=make("p");status.setAttribute("role","status");
  form.append(subject,text,consentLabel,hp,submit,status);
  box.append(title,list,note,opener,form);base.append(box);
  const openForm=()=>{form.hidden=false;form.style.display="grid";opener.hidden=true;};
  opener.addEventListener("click",()=>preview?window.parent.postMessage({type:"grip-homepage-edit",brand,field:"reviews"},origin):openForm());
  if(params.get("review")==="1"&&!preview){openForm();setTimeout(()=>section.scrollIntoView({block:"start"}),100);}
  form.addEventListener("submit",async e=>{e.preventDefault();if(preview)return;submit.disabled=true;status.textContent="제출 중입니다.";try{
    const res=await fetch(endpoint,{method:"POST",mode:"cors",headers:{"Content-Type":"application/json"},body:JSON.stringify({brand:subject.value,text:text.value,consent:consent.checked,website:hp.value})});
    if(!res.ok){const d=await res.json().catch(()=>({}));throw Error(d.error==="duplicate"?"이미 동일한 후기가 접수되었습니다.":d.error==="limit"?"접수 한도에 도달했습니다. 학원에 문의해 주세요.":d.error==="invalid_review"?"20~800자 이내로 개인정보와 링크 없이 작성하고 동의 항목에 체크해 주세요.":"지금은 후기를 접수할 수 없습니다. 잠시 후 다시 시도해 주세요.")}
    status.textContent="후기가 접수되었습니다. 검토 후 공개됩니다. 감사합니다.";text.value="";consent.checked=false;
  }catch(e){status.textContent=e.message||"접수에 실패했습니다."}finally{submit.disabled=false}});
  fetch(endpoint+"?brand="+brand,{mode:"cors",credentials:"omit",cache:"no-store"}).then(r=>r.ok?r.json():Promise.reject()).then(d=>{
    if(!Array.isArray(d.reviews))return;
    if(!d.reviews.length){list.append(make("p","새로 공개된 후기가 아직 없습니다."));return}
    for(const r of d.reviews){if(typeof r.text!=="string"||!labels[r.brand])continue;const card=make("article");card.style.cssText="border:1px solid #e2e8f0;border-radius:8px;padding:16px;background:#f8fafc";const tag=make("strong",labels[r.brand]);tag.style.color=colors[r.brand];const quote=make("p",r.text);quote.style.whiteSpace="pre-wrap";card.append(tag,quote,make("small","학부모 직접 작성 · "+String(r.createdAt||"").slice(0,10)));list.append(card)}
  }).catch(()=>list.append(make("p","새 후기를 불러오지 못했습니다.")));
  if(!preview)return;
  // Parent is the authenticated editor. Do not navigate or submit external forms in preview.
  document.addEventListener("click",e=>{const a=e.target.closest?.("a");if(a&&a.getAttribute("href")&&!a.getAttribute("href").startsWith("#"))e.preventDefault()},true);
  document.addEventListener("submit",e=>e.preventDefault(),true);
  const nodes={heroTitle:document.querySelector("[data-cms-title]"),heroDescription:document.querySelector("[data-cms-description]"),hero:document.querySelector('[data-cms-image="hero"]'),evidence1:document.querySelector('[data-cms-image="evidence1"]'),evidence2:document.querySelector('[data-cms-image="evidence2"]'),reviews:title};
  if(brand==="cna")nodes.daangnUrl=document.querySelector("[data-daangn]")?.parentElement||null;
  const originals={};
  for(const [key,el] of Object.entries(nodes))if(el)originals[key]={html:el.innerHTML,src:el.getAttribute("src"),poster:el.getAttribute("poster"),alt:el.getAttribute("alt"),caption:document.querySelector('[data-cms-caption="'+key+'"]')?.cloneNode(true)};
  const getText=el=>{if(!el)return "";const clone=el.cloneNode(true);clone.querySelectorAll(".sr-only").forEach(e=>e.remove());clone.querySelectorAll("br").forEach(e=>e.replaceWith("\n"));return clone.textContent.trim()};
  const defaults={heroTitle:getText(nodes.heroTitle),heroDescription:getText(nodes.heroDescription)};
  function ready(){window.parent.postMessage({type:"grip-homepage-ready",brand,defaults},origin)}
  const markers=[];
  const markerTitles={heroTitle:"편집 가능 · 제목",heroDescription:"편집 가능 · 소개",hero:"편집 가능 · 대표 사진",evidence1:"편집 가능 · 사진 1",evidence2:"편집 가능 · 사진 2",reviews:"편집 가능 · 후기 관리",daangnUrl:"편집 가능 · 당근 링크"};
  for(const [key,el] of Object.entries(nodes)){if(!el)continue;const badge=make("button",markerTitles[key]);badge.type="button";badge.style.cssText="position:absolute;z-index:9999;background:#2563eb;color:#fff;border:2px solid #fff;border-radius:7px;font:600 13px sans-serif;padding:7px 9px;cursor:pointer;box-shadow:0 2px 8px #0004;white-space:nowrap";badge.setAttribute("aria-label",markerTitles[key]);badge.onclick=()=>window.parent.postMessage({type:"grip-homepage-edit",brand,field:key},origin);document.body.append(badge);markers.push({el,badge,editable:true});el.style.outline="2px dashed #2563eb";el.style.outlineOffset="2px";}
  // Mark only real page sections, without taking space or turning the read-only copy into controls.
  const editableNodes=Object.values(nodes).filter(Boolean);
  const areas=[...document.querySelectorAll("header,nav,section,footer")].filter(el=>!(el.tagName==="NAV"&&el.closest("header"))&&!el.closest("aside")&&!el.classList.contains("cms-photo-label"));
  for(const el of areas){
    const partial=editableNodes.some(node=>el.contains(node));
    const badge=make("span",partial?"파란 표시 외 편집 불가능":"편집 불가능");
    badge.style.cssText="position:absolute;z-index:9998;background:#475569;color:white;border:1px solid #fff;border-radius:6px;font:600 12px sans-serif;padding:5px 8px;white-space:nowrap;pointer-events:none;box-shadow:0 1px 4px #0002";
    badge.setAttribute("role","note");document.body.append(badge);markers.push({el,badge,editable:false});
  }
  function positions(){for(const {el,badge,editable} of markers){const r=el.getBoundingClientRect();badge.hidden=r.width<1||r.height<1;
    const left=editable?r.right+scrollX-badge.offsetWidth:r.left+scrollX+12;
    badge.style.left=Math.max(4,Math.min(left,document.documentElement.clientWidth-badge.offsetWidth-5))+"px";
    badge.style.top=Math.max(4,r.top+scrollY+(editable?-29:9))+"px";
  }}
  const ro=new ResizeObserver(positions);ro.observe(document.body);markers.forEach(m=>ro.observe(m.el));window.addEventListener("resize",positions);setTimeout(positions,100);setTimeout(positions,1000);
  function setLines(el,original,value){if(!el||!original)return;el.innerHTML=original.html;if(typeof value!=="string"||!value.trim())return;const sr=el.querySelector(".sr-only")?.cloneNode(true);el.replaceChildren();value.split(/\r?\n/).slice(0,6).forEach((l,i)=>{if(i)el.append(make("br"));el.append(document.createTextNode(l))});if(sr)el.append(sr)}
  function apply(d){if(!d||typeof d!=="object")return;setLines(nodes.heroTitle,originals.heroTitle,d.fields?.heroTitle);setLines(nodes.heroDescription,originals.heroDescription,d.fields?.heroDescription);
    for(const k of ["hero","evidence1","evidence2"]){const el=nodes[k],o=originals[k];if(!el||!o)continue;const p=d.images?.[k];const value=typeof p?.dataUrl==="string"&&/^data:image\/jpeg;base64,\/9j\//.test(p.dataUrl)?p.dataUrl:null;
      const attr=el.tagName==="VIDEO"?"poster":"src";const original=el.tagName==="VIDEO"?o.poster:o.src;
      if(value)el.setAttribute(attr,value);else if(original)el.setAttribute(attr,original);else el.removeAttribute(attr);
      if(el.tagName!=="VIDEO")el.setAttribute("alt",value?String(p.alt||""):(o.alt||""));
      const cap=document.querySelector('[data-cms-caption="'+k+'"]');if(cap){if(value){cap.textContent=p.kind==="ai"?"AI 연출 이미지":String(p.alt||"");cap.hidden=false;}else if(o.caption){cap.textContent=o.caption.textContent;cap.hidden=o.caption.hidden;}}
    }
    if(brand==="cna"){const raw=d.fields?.daangnUrl;let url="";try{const u=new URL(raw);if(u.protocol==="https:"&&["daangn.com","www.daangn.com"].includes(u.hostname)&&u.pathname.startsWith("/kr/local-profile/"))url=u.href}catch{}document.querySelectorAll("[data-daangn]").forEach(a=>{a.hidden=!url;if(url)a.href=url;})}
    positions();
  }
  window.addEventListener("message",e=>{if(e.origin!==origin||e.source!==window.parent||e.data?.brand!==brand)return;if(e.data.type==="grip-homepage-hello")ready();if(e.data.type==="grip-homepage-preview")apply(e.data.draft);if(e.data.type==="grip-homepage-focus"){nodes[e.data.field]?.scrollIntoView({behavior:"smooth",block:"center"});positions()}});
  ready();
})();
