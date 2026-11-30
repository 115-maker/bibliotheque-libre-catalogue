import {DOMParser} from 'linkedom';

const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const isoDate=(d,m,y)=>{
 const date=new Date(Date.UTC(y,m-1,d));
 return y>=2000&&y<=2100&&date.getUTCFullYear()===y&&date.getUTCMonth()===m-1&&date.getUTCDate()===d ?
  [y,String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-') : '';
};
function parentText(a,pattern,max=1350){
 let el=a.parentElement;
 for(let i=0;el&&i<6;i++,el=el.parentElement){
  const text=(el.textContent||'').replace(/\s+/g,' ').trim();
  if(text.length<max&&pattern.test(text))return text;
 }
 return '';
}
export function parseMangaCalendar(html,year,month){
 const doc=new DOMParser().parseFromString(html,'text/html'),out=[],seen=new Set();
 for(const a of doc.querySelectorAll('a[href]')){
  const title=(a.textContent||'').replace(/\s+/g,' ').trim();
  if(title.length<3||title.length>220)continue;
  const href=a.getAttribute('href')||'';
  if(/(?:page=|p_month=|\/planning|mailto:|javascript:)/i.test(href))continue;
  const body=parentText(a,/Sortie le\s*\d{1,2}\/\d{1,2}\/\d{4}/i);
  const match=body.match(/Sortie le\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/i);
  if(!match)continue;
  const date=isoDate(+match[1],+match[2],+match[3]);
  if(date?.slice(0,7)!==[year,String(month).padStart(2,'0')].join('-'))continue;
  const key=date+'|'+norm(title);if(seen.has(key))continue;seen.add(key);
  out.push({type:'manga',title,date,publisher:''});
 }
 if(out.length)return out;
 for(const tr of doc.querySelectorAll('tr')){
  const cells=[...tr.querySelectorAll('td')].map(x=>(x.textContent||'').replace(/\s+/g,' ').trim());
  if(cells.length<2)continue;
  const match=cells[0].match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if(!match)continue;
  const date=isoDate(+match[1],+match[2],+match[3]),title=cells[1];
  if(date?.slice(0,7)!==[year,String(month).padStart(2,'0')].join('-')||title.length<3||title.length>220)continue;
  const key=date+'|'+norm(title);if(seen.has(key))continue;seen.add(key);
  out.push({type:'manga',title,date,publisher:(cells[2]||'').slice(0,90)});
 }
 return out;
}
const MONTH={janvier:1,fevrier:2,mars:3,avril:4,mai:5,juin:6,juillet:7,aout:8,septembre:9,octobre:10,novembre:11,decembre:12};
export function parseBDCalendar(html,year,month){
 const doc=new DOMParser().parseFromString(html,'text/html'),out=[],seen=new Set();
 for(const a of doc.querySelectorAll('a[href*="/album/"]')){
  const title=(a.textContent||'').replace(/\s+/g,' ').trim(),href=a.getAttribute('href')||'';
  if(title.length<3||title.length>220||/\/album\/(?:manga|comic)/i.test(href))continue;
  const body=parentText(a,/Album [àa] para[iî]tre le\s*\d{1,2}\s+\p{L}+\s+\d{4}/iu);
  const match=body.match(/Album [àa] para[iî]tre le\s*(\d{1,2})\s+([a-zàâéèêëîïôûùüç]+)\s+(\d{4})/i);
  if(!match)continue;
  const monthNumber=MONTH[norm(match[2])];
  const date=isoDate(+match[1],monthNumber,+match[3]);
  if(date?.slice(0,7)!==[year,String(month).padStart(2,'0')].join('-'))continue;
  const key=date+'|'+norm(title);if(seen.has(key))continue;seen.add(key);
  out.push({type:'bd',title,date,publisher:''});
 }
 return out;
}
