(() => {
  const brand=document.currentScript?.dataset.brand;
  const intake=document.currentScript?.dataset.intake==="1";
  if(!["main","math","english","cna"].includes(brand))return;
  const origin="https://staff.megrip.com", params=new URLSearchParams(location.search);
  const preview=params.get("grip-editor")==="1" && window.parent!==window && (()=>{try{return new URL(document.referrer).origin===origin}catch{return false}})();
  const labels={math:"매쓰그립수학",english:"잉그립영어",cna:"씨앤에이논술 가재울"};
  const colors={math:"#1e2a6d",english:"#00391e",cna:"#703d78",main:"#26314d"};
  const endpoint=origin+"/api/homepage/reviews";
  const reviewLinks={math:"https://www.megrip.com/review-math.html",english:"https://www.megrip.com/review-english.html",cna:"https://cnagajaeul.kr/review-cna.html"};
  const grades=["초1","초2","초3","초4","초5","초6","중1","중2","중3","고1","고2","고3"],durations=["3개월 미만","3~6개월","6개월~1년","1년 이상"],features={"math":["개념 설명","오답 관리","문제 풀이 지도","개별 맞춤 지도","학습 습관","실력 향상"],"english":["문법·구문 지도","독해 지도","어휘·단어 관리","말하기·쓰기 지도","학습 습관","실력 향상"],"cna":["독서 습관","토론·발표","글쓰기 지도","생각 표현","맞춤 첨삭","어휘·문해력"]};
  if(!intake&&!preview&&params.get("review")==="1"&&reviewLinks[brand]){location.replace(reviewLinks[brand]);return;}
  const formatDate=raw=>{const t=Date.parse(raw);return Number.isFinite(t)?new Date(t+9*3600000).toISOString().slice(0,10):"";};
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
  const more=button("후기 더보기");more.hidden=true;more.style.marginTop="16px";
  const form=make("form");form.hidden=true;form.style.cssText="margin-top:18px;display:none;gap:12px;max-width:680px";
  const subject=make("select");subject.setAttribute("aria-label","수강 과목");subject.style.cssText="padding:10px;border:1px solid #aab3c0;border-radius:6px;color:#182230;background:#fff;font:inherit";
  for(const b of brand==="main"?["math","english","cna"]:[brand]){const opt=make("option",labels[b]);opt.value=b;subject.append(opt)}
  function optionalSelect(title,values){
    const label=make("div");label.style.cssText="display:grid;gap:6px;";
    label.append(make("strong",title));const el=make("select");el.setAttribute("aria-label",title);el.style.cssText=subject.style.cssText;
    const empty=make("option","선택 안 함");empty.value="";el.append(empty);
    for(const value of values){const opt=make("option",value);opt.value=value;el.append(opt);}label.append(el);return {label,el};
  }
  const grade=optionalSelect("수강 학년 (선택)",grades),duration=optionalSelect("수강 기간 (선택)",durations);
  const metadata=make("div");metadata.style.cssText="display:grid;gap:10px";metadata.append(grade.label,duration.label);
  const featureHeading=make("strong","수업에서 경험한 특징 (선택, 최대 3개)");
  const featureDescription=make("p","실제 경험과 맞는 특징만 자유롭게 선택해 주세요. 선택하지 않아도 제출할 수 있습니다.");
  featureDescription.style.cssText="font-size:14px;color:#475569;margin:0";
  const featureBox=make("div");featureBox.style.cssText="display:flex;flex-wrap:wrap;gap:8px";
  const featureStatus=make("small");featureStatus.setAttribute("aria-live","polite");
  const chosenFeatures=new Set();
  function updateFeatureState(){
    for(const b of featureBox.querySelectorAll("button")){const selected=chosenFeatures.has(b.dataset.feature);b.setAttribute("aria-pressed",String(selected));b.style.cssText="border:1px solid "+colors[subject.value]+";border-radius:20px;padding:7px 12px;font:inherit;cursor:pointer;background:"+(selected?colors[subject.value]:"#fff")+";color:"+(selected?"#fff":colors[subject.value]);}
    featureStatus.textContent=chosenFeatures.size+"/3개 선택";
  }
  function drawFeatures(){
    featureBox.replaceChildren();
    for(const item of features[subject.value]||[]){const b=button(item);b.dataset.feature=item;b.onclick=()=>{if(chosenFeatures.has(item))chosenFeatures.delete(item);else if(chosenFeatures.size<3)chosenFeatures.add(item);else {featureStatus.textContent="최대 3개까지 선택할 수 있습니다.";return;}updateFeatureState();};featureBox.append(b);}
    updateFeatureState();
  }
  subject.addEventListener("change",()=>{chosenFeatures.clear();drawFeatures()});drawFeatures();
  metadata.append(featureHeading,featureDescription,featureBox,featureStatus,make("small","학생 이름·학교·반 등 식별 정보는 작성하지 마세요. 작성일은 제출 시 자동 기록됩니다."));
  const text=make("textarea");text.placeholder="① 처음 학원을 선택한 이유 ② 수업·학습관리에서 좋았던 점 ③ 아이의 변화와 실제 경험을 구체적으로 적어 주세요.";text.required=true;text.rows=7;text.minLength=100;text.maxLength=800;text.setAttribute("aria-label","학부모 후기");text.style.cssText="width:100%;padding:12px;border:1px solid #aab3c0;border-radius:6px;color:#182230;background:white;font:inherit";
  const guide=make("div");guide.style.cssText="padding:12px;border-radius:8px;background:#f1f5f9;color:#182230;font-size:14px;line-height:1.65";
  guide.append(make("strong","후기 작성 안내"),make("p","최소 100자, 권장 150~300자 (공백 포함). 실제 경험을 바탕으로 학원 선택 이유, 수업·관리, 아이의 변화 중 편하게 적어 주세요. 만족스러운 점뿐 아니라 아쉬웠던 점도 자유롭게 작성해 주세요."));
  const counter=make("p","현재 0자 / 최소 100자");counter.id="review-character-count";counter.setAttribute("aria-live","polite");counter.style.cssText="margin:0;text-align:right;font-size:14px;font-weight:700";
  text.setAttribute("aria-describedby",counter.id);
  const photoGuide=make("div");photoGuide.style.cssText="padding:12px;border:1px solid #f1c27d;border-radius:8px;background:#fff7e6;color:#7a3f00;font-size:14px;line-height:1.65";
  photoGuide.append(make("strong","사진 2장 이상 첨부 (최대 4장)"),make("p","교재·공부한 노트·학습 활동·작품 등 직접 촬영한 사진을 권장합니다. 업로드 전에 학생·학부모·교사 등 타인의 얼굴, 이름, 학교·반, 성적표·연락처·명찰·주소 등 개인정보를 모자이크하거나 잘라 주세요. 공개 권한이 없는 사진은 보내지 마세요. 첨부 사진은 후기의 일부로 원장 검토 후 홈페이지에 함께 공개됩니다."));
  const fileInput=make("input");fileInput.type="file";fileInput.accept="image/*";fileInput.multiple=true;fileInput.setAttribute("aria-label","후기 사진 추가 (최소 2장)");fileInput.style.cssText="font:inherit;max-width:100%";
  const photos=[];let processing=false,sending=false;
  const photoCount=make("p","사진 0장 / 최소 2장");photoCount.setAttribute("aria-live","polite");photoCount.style.cssText="font-size:14px;font-weight:700;margin:0";
  const imageList=make("div");imageList.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:8px";
  const photoStatus=make("p");photoStatus.setAttribute("role","status");photoStatus.style.cssText="margin:0;font-size:13px;color:#9a3412";
  const consent=make("input");consent.type="checkbox";consent.required=true;const consentLabel=make("label");consentLabel.append(consent,document.createTextNode(" 작성자가 실제 학부모이고, 글에 개인정보가 없고, 익명 후기의 원장 검토 후 홈페이지 공개 및 의미를 바꾸지 않는 문구 편집에 동의합니다."));

  const hp=make("input");hp.name="website";hp.tabIndex=-1;hp.autocomplete="off";hp.style.display="none";hp.setAttribute("aria-hidden","true");
  const submit=button("후기 제출");submit.type="submit";
  const status=make("p");status.setAttribute("role","status");
  function validity(){
    const n=text.value.trim().length,p=photos.length;
    counter.textContent="현재 "+n+"자 / 최소 100자 · 최대 800자";counter.style.color=n>=100?"#166534":"#a33e13";
    photoCount.textContent="사진 "+p+"장 / 최소 2장 · 최대 4장";photoCount.style.color=p>=2?"#166534":"#a33e13";
    const disabled=processing||sending||n<100||n>800||p<2||p>4||!consent.checked;
    submit.disabled=disabled;submit.style.opacity=disabled?".5":"1";fileInput.disabled=processing||sending||p>=4;
  }
  function showPhotos(){
    imageList.replaceChildren();
    photos.forEach((src,i)=>{const item=make("div");item.style.cssText="display:grid;gap:5px";
      const img=make("img");img.src=src;img.alt="첨부 사진 "+(i+1);img.style.cssText="width:100%;height:130px;object-fit:contain;background:#f1f5f9;border-radius:6px";
      const remove=button("사진 "+(i+1)+" 삭제");remove.style.cssText="padding:6px;border:1px solid #cbd5e1;background:white;border-radius:6px;color:#334155;font:inherit";remove.onclick=()=>{if(sending||processing)return;photos.splice(i,1);consent.checked=false;showPhotos();validity()};
      item.append(img,remove);imageList.append(item);
    });validity();
  }
  async function resizePhoto(file){
    if(!file.type.startsWith("image/")||file.size>20*1024*1024)throw Error("20MB 이하의 이미지 파일을 선택해 주세요.");
    const url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();const scale=Math.min(1,1200/Math.max(img.width,img.height));const c=document.createElement("canvas");c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));const ctx=c.getContext("2d");if(!ctx)throw Error();ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);
      for(const q of [.82,.72,.62,.52,.42,.32]){const data=c.toDataURL("image/jpeg",q);if(data.length<=420000&&data.startsWith("data:image/jpeg;base64,"))return data;}throw Error("사진이 너무 큽니다. 좀 더 작은 사진을 선택해 주세요.");
    }finally{URL.revokeObjectURL(url)}
  }
  fileInput.addEventListener("change",async()=>{if(processing||sending)return;const files=[...fileInput.files];fileInput.value="";if(!files.length)return;if(photos.length+files.length>4){photoStatus.textContent="사진은 최대 4장까지 선택할 수 있습니다.";return}
    processing=true;photoStatus.textContent="사진 준비 중입니다.";validity();try{let failed=0;for(const file of files){try{const data=await resizePhoto(file);if(photos.includes(data)){failed++;continue}photos.push(data)}catch{failed++}}photoStatus.textContent=failed?`${failed}장 첨부 실패 또는 중복. 선택된 사진은 유지됩니다. 다른 JPG/PNG 사진을 선택해 주세요. 카카오톡에서 문제가 계속되면 Safari로 열어주세요.`:"사진을 다시 확인하고 공개 동의에 체크해 주세요."}finally{processing=false;consent.checked=false;showPhotos()}
  });
  [text,consent].forEach(el=>el.addEventListener("input",validity));validity();
  form.append(subject,metadata,guide,text,counter,photoGuide,fileInput,photoCount,imageList,photoStatus,consentLabel,hp,submit,status);
  if(intake){box.style.cssText="margin:0;color:#182230";box.append(form);base.append(box);subject.disabled=true;form.style.maxWidth="none";form.hidden=false;form.style.display="grid";}else{box.append(title,list,more);base.append(box);}
  const reviewStyle=make("style");reviewStyle.textContent=".grip-published-review-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:12px!important}@media(max-width:950px){.grip-published-review-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}@media(max-width:680px){.grip-published-review-grid{grid-template-columns:1fr!important}}";document.head.append(reviewStyle);list.className="grip-published-review-grid";
  form.addEventListener("submit",async e=>{e.preventDefault();if(!intake||preview||submit.disabled)return;sending=true;validity();status.textContent="제출 중입니다.";try{
    const res=await fetch(endpoint,{method:"POST",mode:"cors",headers:{"Content-Type":"application/json"},body:JSON.stringify({brand:subject.value,text:text.value,consent:consent.checked,photoConsent:consent.checked,photos,grade:grade.el.value,duration:duration.el.value,features:[...chosenFeatures],website:hp.value})});
    if(!res.ok){const d=await res.json().catch(()=>({}));throw Error(d.error==="duplicate"?"이미 동일한 후기가 접수되었습니다.":d.error==="limit"?"접수 한도에 도달했습니다. 학원에 문의해 주세요.":d.error==="invalid_review"?"100~800자·사진 2~4장·동의 항목을 확인하고 개인정보와 링크 없이 작성해 주세요.":"지금은 후기를 접수할 수 없습니다. 잠시 후 다시 시도해 주세요.")}
    status.textContent="후기가 접수되었습니다. 원장님 검토 후 공개됩니다. 감사합니다.";text.value="";grade.el.value="";duration.el.value="";chosenFeatures.clear();drawFeatures();consent.checked=false;photos.splice(0);showPhotos();
  }catch(e){status.textContent=e.message||"접수에 실패했습니다."}finally{sending=false;validity()}});
  if(intake)return;
  function safePhotoURL(raw,review){try{const u=new URL(raw);return u.origin===origin&&u.pathname==="/api/homepage/reviews"&&u.searchParams.get("brand")===review.brand&&u.searchParams.get("id")===review.id&&/^\d$/.test(u.searchParams.get("photo")||"")?u.href:null}catch{return null}}
  fetch(endpoint+"?brand="+brand,{mode:"cors",credentials:"omit",cache:"no-store"}).then(r=>r.ok?r.json():Promise.reject()).then(d=>{
    if(!Array.isArray(d.reviews))return;
    if(!d.reviews.length){list.append(make("p","새로 공개된 후기가 아직 없습니다."));return}
    const approved=d.reviews.filter(r=>typeof r.text==="string"&&labels[r.brand]);
    let visible=0;
    function nextPage(){
    for(const r of approved.slice(visible,visible+6)){const card=make("article");card.style.cssText="border:1px solid #e2e8f0;border-radius:8px;padding:16px;background:#f8fafc";const tag=make("strong",labels[r.brand]);tag.style.color=colors[r.brand];card.append(tag);
      const info=make("p",[grades.includes(r.grade)?r.grade:"",durations.includes(r.duration)?r.duration:"",typeof r.reviewDate==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(r.reviewDate)?r.reviewDate:formatDate(r.createdAt)].filter(Boolean).join(" · "));info.style.cssText="font-size:13px;color:#475569;margin:5px 0";card.append(info);
      if(Array.isArray(r.features)){const chips=make("div");chips.style.cssText="display:flex;flex-wrap:wrap;gap:5px;margin:8px 0";for(const value of [...new Set(r.features)].filter(v=>features[r.brand]?.includes(v)).slice(0,3)){const chip=make("span",value);chip.style.cssText="background:#edf2f7;border:1px solid #dbe2ed;border-radius:16px;font-size:13px;padding:4px 8px;color:"+colors[r.brand];chips.append(chip);}if(chips.childElementCount)card.append(chips);}
      if(typeof r.title==="string"&&r.title.trim()){const heading=make("h4",r.title);heading.style.cssText="font-size:17px;margin:8px 0";card.append(heading)}
      const grid=make("div");grid.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:10px 0";
      for(const url of Array.isArray(r.photos)?r.photos:[]){const safe=safePhotoURL(url,r);if(!safe)continue;const img=make("img");img.src=safe;img.alt="학부모가 공유한 학습 활동 사진";img.loading="lazy";img.style.cssText="display:block;width:100%;height:135px;object-fit:contain;background:#fff;border-radius:6px";const link=make("a");link.href=safe;link.target="_blank";link.rel="noopener noreferrer";link.setAttribute("aria-label","학습 활동 사진 크게 보기");link.style.cssText="display:block;min-width:0;cursor:zoom-in";link.append(img);grid.append(link)}
      if(grid.childElementCount)card.append(grid);const quote=make("p",r.text);quote.style.whiteSpace="pre-wrap";card.append(quote,make("small",({direct:"학부모 직접 작성",naver:"네이버 플레이스 후기",other:"학부모 후기 (기타 출처)"})[r.source]||"학부모 직접 작성"));list.append(card)}
    visible=Math.min(visible+6,approved.length);more.hidden=visible>=approved.length;more.textContent="후기 더보기 ("+visible+"/"+approved.length+")";}
    more.onclick=nextPage;nextPage();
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
