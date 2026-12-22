// Public CNA headquarters resources. Only fixed HTTPS CNA endpoints and known public asset hosts are used.
const origin = 'https://rainbownonsul.net';
const levels = ['elementary','middle'];
function decode(s){return String(s||'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&nbsp;/g,' ').replace(/&#(\d+);/g,(_,n)=>{let x=+n;return x>0&&x<=0x10ffff&&!(x>=0xd800&&x<=0xdfff)?String.fromCodePoint(x):''})}
function plain(s){return decode(s.replace(/<[^>]+>/g,'')).replace(/\s+/g,' ').trim().slice(0,180)}
async function get(path){const r=await fetch(origin+path,{signal:AbortSignal.timeout(8000),redirect:'error',headers:{'User-Agent':'GripAcademy public reading archive/1.0','Accept':'text/html'}});if(!r.ok)throw Error('HQ unavailable');const n=Number(r.headers.get('content-length'));if(n>4000000)throw Error('response too large');let html=await r.text();if(html.length>4000000)throw Error('response too large');return html}
function attribute(tag,key){const m=tag.match(new RegExp('(?:^|\\s)'+key+'\\s*=\\s*["\']([^"\']+)["\']','i'));return m?decode(m[1]):''}
function allowed(raw){try{let u=new URL(raw,origin);if(u.protocol!=='https:'||u.username||u.password)return null;if(u.hostname==='storage.googleapis.com'&&u.pathname.startsWith('/cna-storage/'))return u.href;if(u.hostname==='rainbownonsul.net'&&/^\/editor\/image\/\d+$/.test(u.pathname))return u.href}catch{}return null}
module.exports=async (req,res)=>{
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({ok:false})}
 res.setHeader('Cache-Control','public, max-age=600, s-maxage=3600, stale-while-revalidate=86400');
 const level=typeof req.query.level==='string'?req.query.level:'',id=typeof req.query.id==='string'?req.query.id:'';
 try{
  if(level||id){if(!levels.includes(level)||!/^\d{1,6}$/.test(id))return res.status(400).json({ok:false});
    const html=await get('/'+level+'/community/'+id),main=html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0]||html;
    const images=[];for(const tag of main.match(/<img\b[^>]*>/gi)||[]){let src=allowed(attribute(tag,'src'));if(src&&/\.(?:jpg|jpeg|png|webp)(?:\?|$)|\/editor\/image\/\d+$/i.test(src)&&!images.includes(src))images.push(src);if(images.length>=32)break}
    const attachments=[];for(const m of main.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)){let url=allowed(attribute(m[1],'href'));if(url&&/\.(?:pdf|zip|docx?|hwp|hwpx)(?:\?|$)/i.test(url)&&!attachments.some(a=>a.url===url))attachments.push({url,name:plain(m[2])||'원본 자료 다운로드'});if(attachments.length>=25)break}
    return res.status(200).json({ok:true,images,attachments});
  }
  const lists=await Promise.all(levels.map(async level=>{const html=await get('/'+level+'/community'),found=[];for(const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)){const href=attribute(m[1],'href'),title=plain(m[2]);let path;try{const u=new URL(href,origin);if(u.origin!==origin)continue;path=u.pathname}catch{continue}const link=path.match(new RegExp('^/'+level+'/community/(\\d+)$'));const date=title.match(/(20\d\d)년\s*(\d{1,2})월/);if(link&&date&&/선정\s*도서/.test(title)&&+date[2]>=1&&+date[2]<=12)found.push({level,year:+date[1],month:+date[2],id:+link[1]})}return found}));
  const entries=lists.flat();if(!entries.length)throw Error('No listing');return res.status(200).json({ok:true,entries})
 }catch(e){res.setHeader('Cache-Control','no-store');return res.status(502).json({ok:false,error:'본사 자료 접속이 지연되고 있습니다.'})}
};