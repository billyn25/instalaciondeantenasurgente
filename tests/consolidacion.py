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
assert sorted(counts.values())==[51,78,88,102,113,174,211,371]
results=json.loads((d/'assets/municipios.json').read_text())
assert len(results)==sum(counts.values())==1188
assert len({r[2] for r in results})==1188
for name,prov,target,_,normalized in results:
    path,frag=target.split('#')
    assert f'<li id="{frag}"><span>' in cache[path], (name,path,frag)
    assert 'tel:+34641490536' in cache[path]
    assert 'https://wa.me/34641490536' in cache[path]
    assert 'noindex' not in cache[path]
print('9 URLs,',len(redirects),'301 directos y',len(results),'resultados de municipios verificados.')

# Los destacados deben estar visibles en el HTML y llevar a un municipio de su provincia.
nav = re.search(r'<nav [^>]*id="pueblos-destacados"[^>]*>(.*?)</nav>', cache['/'], re.S)[1]
assert not any(mark in nav for mark in ('<details', ' hidden', 'aria-hidden'))
expected = {'/bizkaia/':16,'/alava/':16,'/gipuzkoa/':16,'/burgos/':16,'/leon/':16,'/cantabria/':16,'/la-rioja/':16,'/asturias/':16}
observed = {}
for path, entries in re.findall(r'<section><h3><a href="([^"]+)">[^<]+</a></h3><ul>(.*?)</ul>', nav, re.S):
    links = re.findall(r'<li><a href="([^"]+)">([^<]+)</a></li>', entries)
    assert len({href for href, _ in links}) == len(links)
    for href, name in links:
        dest, frag = href.split('#')
        assert dest == path and f'<li id="{frag}"><span>{name}</span>' in cache[dest], (href, name)
    observed[path] = len(links)
assert observed == expected, observed
print(sum(observed.values()), 'municipios destacados y enlaces comprobados.')

asturias = {r[2].split('#')[1].removeprefix('pueblo-'):r for r in results if r[1]=='Asturias'}
assert set(asturias) == {f'33{i:03}' for i in range(1,79)}
assert 'gijon xixon' in asturias['33024'][4] and 'oviedo uvieu' in asturias['33044'][4]
assert 'valdes luarca' in asturias['33034'][4]
assert '<option selected>Asturias</option>' in cache['/asturias/']
assert 'id="ribadesella-antena-caida"' in cache['/asturias/']
assert redirects['/asturias/ribadesella/']=='/asturias/#pueblo-33056'
