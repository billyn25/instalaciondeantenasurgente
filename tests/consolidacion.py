"""Tras node src/build.mjs, comprueba los nueve destinos y su inventario."""
import json,re
from pathlib import Path
from xml.etree import ElementTree as E
d=Path('dist')
e='{http://www.sitemaps.org/schemas/sitemap/0.9}loc'
base='https://instalaciondeantenasurgente.com'
urls={x.text.removeprefix(base) for x in E.parse(d/'sitemap.xml').iter(e)}
redirects=dict(l.split()[:2] for l in (d/'_redirects').read_text().splitlines())
assert len(urls)==9 and len(redirects)==107 and len(list(d.rglob('*.html')))==12
assert all(l.endswith(' 301!') for l in (d/'_redirects').read_text().splitlines())
cache={url:(d/url.strip('/')/'index.html').read_text() for url in urls}
for source,target in redirects.items():
    path,frag=target.split('#')
    assert path in urls and f'id="{frag}"' in cache[path]
    assert not (d/source.strip('/')/'index.html').exists()
counts={p:len(re.findall(r'<li id="pueblo-\d{5}">',s)) for p,s in cache.items() if p!='/'}
assert sorted(counts.values())==[1,51,88,102,113,174,211,371]
results=json.loads((d/'assets/municipios.json').read_text())
assert len(results)==sum(counts.values())==1111
assert len({r[2] for r in results})==1111
for name,prov,target,_,normalized in results:
    path,frag=target.split('#')
    assert f'<li id="{frag}"><span>' in cache[path], (name,path,frag)
    assert 'tel:+34641490536' in cache[path]
    assert 'https://wa.me/34641490536' in cache[path]
    assert 'noindex' not in cache[path]
print('9 URLs,',len(redirects),'301 directos y',len(results),'resultados de municipios verificados.')
