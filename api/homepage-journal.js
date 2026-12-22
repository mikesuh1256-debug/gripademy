// Public RSS only. Never needs account credentials or staff data.
// Both link and ID are checked before returning sanitized headlines.
const sources = [
  { key: 'mathBlog', subject: 'math', account: 'mikesuh7', type: 'blog', url: 'https://rss.blog.naver.com/mikesuh7.xml' },
  { key: 'englishBlog', subject: 'english', account: 'engrip', type: 'blog', url: 'https://rss.blog.naver.com/engrip.xml' },
  { key: 'youtube', subject: 'all', type: 'youtube', url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UC2lbRaolroYm5jS6xCJl-dQ' },
];

function decode(s) {
  return String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (_, entity) => {
      const e = entity.toLowerCase();
      if (e[0] === '#') {
        const n = e[1] === 'x' ? parseInt(e.slice(2),16) : parseInt(e.slice(1),10);
        return n > 0 && n <= 0x10ffff && !(n>=0xd800 && n<=0xdfff) ? String.fromCodePoint(n) : '';
      }
      return ({ amp:'&', lt:'<', gt:'>', quot:'"', apos:"'", nbsp:' ' })[e] || '';
    });
}
function field(block, tag) {
  const m = block.match(new RegExp('<' + tag + '(?:\\s[^>]*)?>([\\s\\S]*?)<\\/' + tag + '>', 'i'));
  return decode(m?.[1] || '').trim();
}
function cleanTitle(value) {
  return String(value || '').replace(/<[^>]*>/g, '').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0, 180);
}
function validDate(value) {
  const n = Date.parse(value);
  return Number.isFinite(n) && n <= Date.now() + 86400000 ? new Date(n).toISOString() : null;
}
function blogLink(raw, account) {
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:' || !['blog.naver.com','m.blog.naver.com'].includes(u.hostname)) return null;
    const path = u.pathname.match(/^\/([A-Za-z0-9_-]+)\/(\d+)\/?$/);
    const a = path?.[1] || u.searchParams.get('blogId');
    const id = path?.[2] || u.searchParams.get('logNo');
    if (a !== account || !/^\d+$/.test(id || '')) return null;
    return 'https://blog.naver.com/' + account + '/' + id;
  } catch { return null; }
}
function publicBlogImage(block) {
  const desc=field(block,'description');
  const tags=desc.match(/<img\b[^>]*>/gi)||[];
  for(const tag of tags.slice(0,12)){
    const m=tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i);if(!m)continue;
    try{const u=new URL(decode(m[1]));if(u.protocol==='https:'&&u.hostname==='blogthumb.pstatic.net'&&!u.username&&!u.password)return u.href;}catch{}
  }
  return null;
}
function classify(title) {
  if (/발표대회|수업\s*현장|열공\s*현장|특강\s*후기|보카킹|시상식|그립장터/.test(title)) return 'class';
  return 'column';
}
function parse(xml, source) {
  const blocks = Array.from(xml.matchAll(source.type === 'blog' ? /<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi : /<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/gi), m => m[1]);
  const out = [];
  for (const b of blocks.slice(0,30)) {
    const title = cleanTitle(field(b,'title'));
    const date = validDate(field(b,source.type === 'blog' ? 'pubDate' : 'published'));
    if (!title || !date) continue;
    if (source.type === 'blog') {
      const url = blogLink(field(b,'link'),source.account);
      if (!url) continue;
      out.push({title,date,url,subject:source.subject,kind:classify(title),platform:'네이버 블로그',image:publicBlogImage(b)});
    } else {
      const id = field(b,'yt:videoId');
      if (!/^[A-Za-z0-9_-]{11}$/.test(id)) continue;
      out.push({title,date,url:'https://www.youtube.com/watch?v='+id,subject:'all',kind:classify(title)==='class'?'class':'sns',platform:'YouTube',image:'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'});
    }
  }
  return out;
}
async function readSource(source) {
  try {
    const r=await fetch(source.url,{signal:AbortSignal.timeout(4500),redirect:'error',headers:{Accept:'application/rss+xml, application/atom+xml, text/xml, application/xml'}});
    if(!r.ok) throw new Error('upstream');
    const length=Number(r.headers.get('content-length')||0);
    if(length>2000000)throw new Error('too large');
    const xml=await r.text();
    if(xml.length>2000000 || (!/<rss[\s>]/i.test(xml)&&!/<feed[\s>]/i.test(xml)))throw new Error('invalid data');
    return {key:source.key,ok:true,items:parse(xml,source)};
  } catch { return {key:source.key,ok:false,items:[]}; }
}
module.exports = async (req,res) => {
  if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'method_not_allowed'});}
  const results=await Promise.all(sources.map(readSource));
  const partial=results.some(r=>!r.ok);
  const items=results.flatMap(r=>r.items).sort((a,b)=>b.date.localeCompare(a.date));
  const dedup=[...new Map(items.map(i=>[i.url,i])).values()].slice(0,60);
  res.setHeader('Cache-Control',partial?'no-store':'public, max-age=0, s-maxage=300, stale-while-revalidate=600');
  return res.status(results.every(r=>!r.ok)?503:200).json({items:dedup,partial,sources:results.map(({key,ok})=>({key,ok}))});
};