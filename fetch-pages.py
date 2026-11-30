#!/usr/bin/env python3
"""Download only public release pages, never personal library data."""
from pathlib import Path
from urllib.request import Request, urlopen
from datetime import datetime, timezone
import sys
out=Path('/tmp/bl-public-pages'); out.mkdir(parents=True,exist_ok=True)
now=datetime.now(timezone.utc); year,month=now.year,now.month
agent='Mozilla/5.0 (compatible; BibliothequeLibreReleaseMonitor/1.0; public metadata only)'
urls=[]
for delta in range(-3,4):
    t=year*12+(month-1)+delta; y,m=divmod(t,12);m+=1
    for page in (1,2):
        urls.append((f'manga-{y}-{m:02d}-{page}.html',f'https://www.manga-news.com/index.php/planning?p_month={m}&p_year={y}&page={page}'))
for page,start in enumerate((0,25,50,75),1):
    urls.append((f'bd-page-{page}.html',f'https://www.bdphile.fr/sortie-bd/?start={start}'))
ok=0
for name,url in urls:
    try:
        req=Request(url,headers={'User-Agent':agent,'Accept':'text/html'})
        with urlopen(req,timeout=12) as res:
            if res.status!=200:raise ValueError(f'HTTP {res.status}')
            data=res.read(900001)
            if not 1000<=len(data)<=900000:raise ValueError('Unexpected response size')
            (out/name).write_bytes(data);ok+=1
    except Exception as e:
        print('UNAVAILABLE',name,str(e)[:100],file=sys.stderr)
print('Downloaded public pages:',ok)
