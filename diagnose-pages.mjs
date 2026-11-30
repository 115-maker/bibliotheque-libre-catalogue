import {DOMParser} from 'linkedom';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
const folder='/tmp/bl-public-pages';
if(!existsSync(folder)){console.log('No fetched html');process.exit(0);}
for(const name of readdirSync(folder).filter(n=>n.endsWith('.html')).slice(0,4)){
 const html=readFileSync(join(folder,name),'utf8'),doc=new DOMParser().parseFromString(html,'text/html');
 const links=[...doc.querySelectorAll('a[href]')];
 const patterns={
  date:(html.match(/Sortie le\s*\d{1,2}\/\d{1,2}\/\d{4}/gi)||[]).length,
  mangas:links.filter(a=>/\/manga\//.test(a.getAttribute('href')||'')).length,
  album:links.filter(a=>/\/album\//.test(a.getAttribute('href')||'')).length,
  product:links.filter(a=>/\/produit\//.test(a.getAttribute('href')||'')).length,
  challenge:/Just a moment|Cloudflare|captcha|Access denied|enable JavaScript/i.test((doc.querySelector('title')?.textContent||'')+' '+(doc.body?.textContent||'').slice(0,1500))
 };
 console.log('DIAG',name,'bytes',html.length,'title',(doc.title||'').slice(0,85),patterns);
 for(const a of links.filter(a=>/\/manga\/|\/album\/|\/produit\/|\/index\.php\/manga\//.test(a.getAttribute('href')||'')).slice(0,5)){
  const href=a.getAttribute('href')||'',label=(a.textContent||'').replace(/\s+/g,' ').slice(0,120),parent=(a.parentElement?.textContent||'').replace(/\s+/g,' ').slice(0,200);
  console.log('SAMPLE',JSON.stringify({href:href.slice(0,120),label,parent}));
 }
}