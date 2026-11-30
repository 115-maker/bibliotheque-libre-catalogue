import {DOMParser} from 'linkedom';
import {readFileSync,readdirSync,writeFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {parseMangaCalendar,parseBDCalendar} from './parsers.mjs';

const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' et ').replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim();
const dateOK=s=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
 const [y,m,d]=s.split('-').map(Number),x=new Date(Date.UTC(y,m-1,d));
 return y>=2000&&y<=2100&&x.getUTCFullYear()===y&&x.getUTCMonth()===m-1&&x.getUTCDate()===d;};
const isbnOK=s=>{s=String(s||'').replace(/[\s-]/g,'');return /^\d{13}$/.test(s)&&[...s].reduce((n,c,i)=>n+(c.charCodeAt(0)-48)*(i%2?3:1),0)%10===0?s:'';};
const plain=(s,max)=>typeof s==='string'&&s.length<=max&&!/[<>\u0000-\u001f]/.test(s);
const isSpecial=t=>/(?:^|[\s\-])(?:integrale|hors[\s-]*serie|coffret|collector|edition|editions|limitee|perfect|special|complete[\s-]*edition)(?:[\s\-\.]|$)/i.test(String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase());
const baseline=JSON.parse(readFileSync('catalogue.json','utf8')),results=new Map();
if(baseline.version!==1||!Array.isArray(baseline.items))throw Error('Existing catalogue invalid');
function include(raw){
 if(!raw||!['bd','manga'].includes(raw.type)||!dateOK(raw.date))return;
 if(isSpecial(raw.series||'')||isSpecial(raw.title||''))return;
 if(!plain(raw.title,220)||!plain(raw.series,150)||!plain(raw.publisher||'',90))return;
 if(raw.title.length<3||raw.series.length<3||!Number.isInteger(raw.volume)||raw.volume<1||raw.volume>500)return;
 const x={type:raw.type,title:raw.title.trim(),series:raw.series.trim(),volume:raw.volume,date:raw.date,publisher:raw.publisher||'',isbn:isbnOK(raw.isbn)};
 const key=x.type+'|'+norm(x.series)+'|'+x.volume+'|'+x.date;
 results.set(key,x);
}
for(const x of baseline.items)include(x);
const folder='/tmp/bl-public-pages';
if(existsSync(folder))for(const name of readdirSync(folder)){
 if(!name.endsWith('.html'))continue;
 let rows=[];
 const html=readFileSync(join(folder,name),'utf8');
 const manga=name.match(/^manga-(\d{4})-(\d{2})-(\d+)\.html$/);
 if(manga)rows=parseMangaCalendar(html,+manga[1],+manga[2]);
 else if(name.startsWith('bd-')){
  const now=new Date();
  for(let delta=-3;delta<=4;delta++){
   const ref=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()+delta,1));
   rows.push(...parseBDCalendar(html,ref.getUTCFullYear(),ref.getUTCMonth()+1));
  }
 }
 for(const x of rows){
  const title=String(x.title||'').replace(/\s+/g,' ').trim();
  // Only accept explicit series + numbered tome; reject integral/special/collector variants.
  if(isSpecial(title))continue;
  const found=title.match(/^(.+?)\s+\d{1,3}\.\s*(?:tome|volume|vol\.)\s*0*(\d{1,3})\b/i)||title.match(/^(.+?)\s*(?:[-:–—]\s*|\s+)(?:tome|vol(?:ume)?\.?|livre)\s*0*(\d{1,3})(?:\b|\s|$)/i)||title.match(/^(.+?)\s+(\d{1,3})\.\s+/);
  if(!found)continue;
  const series=found[1].trim().replace(/[-:–—\s]+$/,'');
  if(series.length<3)continue;
  include({type:x.type,title,series,volume:Number(found[2]),date:x.date,publisher:x.publisher||'',isbn:''});
 }
}
// Verified notices override potentially inaccurate scraped versions.
for(const x of baseline.items)if(x.isbn)include(x);
const items=[...results.values()].sort((a,b)=>a.date.localeCompare(b.date)||a.series.localeCompare(b.series,'fr')).slice(-1800);
if(!items.length||items.length<Math.floor(baseline.items.length*0.7))throw Error('Refusing an unexplained large loss of notices');
const data=JSON.stringify({version:1,items},null,2)+'\n';
if(data.length>650000)throw Error('Catalogue exceeds 650k limit');
writeFileSync('catalogue.json',data);
console.log('Public-only release catalogue:',items.length,'entries',data.length,'bytes');
