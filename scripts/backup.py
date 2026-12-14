"""Extract only storefront media, taxonomy memberships and SEO fields from WPvivid."""
from pathlib import Path
import io, zipfile, re, sys, json, hashlib, urllib.parse, unicodedata
source=Path(".local/source")
data=json.loads((source/'wordpress.txt').read_text(encoding='utf-8-sig'))
folder=Path(sys.argv[1]) if len(sys.argv)>1 else Path.home()/'Downloads'
parts=sorted(folder.glob('aboxstorage.com_wpvivid-*_backup_all.part*.zip'))
assert len({p.name.split('.part')[0] for p in parts})==1, 'Please supply a folder containing one complete backup.'
ids={p['id'] for k in ['products','pages','posts'] for p in data[k]}
catids={c['id'] for c in data['categories']}
out=Path('.local/originals')
out.mkdir(exist_ok=True,parents=True)
def readzip(suffix):
    for z in parts:
        with zipfile.ZipFile(z) as wrapper:
            for entry in wrapper.namelist():
                if entry.endswith(suffix):
                    return zipfile.ZipFile(io.BytesIO(wrapper.read(entry)))
    raise FileNotFoundError(suffix)
seo,terms,rel={},{},[]
with readzip('_backup_db.zip') as z, z.open(next(n for n in z.namelist() if n.endswith('.sql'))) as sql:
    for row in sql:
        if not row.startswith(b'INSERT INTO'): continue
        if b'_postmeta' in row[:45] and b'rank_math_' in row[:150]:
            hit=re.search(rb"VALUES \(\d+,(\d+),'rank_math_(title|description|focus_keyword)','(.*)'\);",row)
            if hit and int(hit[1]) in ids:
                seo.setdefault(int(hit[1]),{})[hit[2].decode()]=hit[3].decode().replace("\\'","'").replace('\\"','"')
        elif b'_term_taxonomy' in row[:45]:
            hit=re.search(rb"VALUES \((\d+),(\d+),'product_cat',",row)
            if hit and int(hit[2]) in catids: terms[int(hit[1])]=int(hit[2])
        elif b'_term_relationships' in row[:45]:
            hit=re.search(rb"VALUES \((\d+),(\d+),",row)
            if hit and int(hit[1]) in ids: rel.append((int(hit[1]),int(hit[2])))
groups={}
for p,c in rel:
    if c in terms: groups.setdefault(p,[]).append(terms[c])
def norm(s): return unicodedata.normalize('NFC',urllib.parse.unquote(s)).lower()
names={}
urls=set(i['src'] for p in data['products'] for i in p['images'])
for c in data['categories']:
    if c['image']: urls.add(c['image']['src'])
for p in data['pages']+data['posts']:
    urls.update(re.findall(r'<img[^>]+src="([^"]+)"',p['content']['rendered']))
    for feat in p.get('_embedded',{}).get('wp:featuredmedia',[]):
        if feat.get('source_url'): urls.add(feat['source_url'])
for item in data['products']:
    urls.update(re.findall(r'<img[^>]+src="([^"]+)"',item['description']+item['short_description']))
with readzip('_backup_uploads.zip') as z:
    media={norm(n):n for n in z.namelist() if re.fullmatch(r'uploads/20\d\d/\d\d/[^/]+\.(?:webp|png|avif|jpe?g|gif)',n,re.I)}
    for url in sorted(urls):
        if '/wp-content/uploads/' not in url: continue
        relpath=norm(urllib.parse.urlsplit(url).path.split('/wp-content/')[1])
        match=media.get(relpath) or media.get(re.sub(r'-\d+x\d+(?=\.)','',relpath))
        if match:
            key=hashlib.sha256(match.encode()).hexdigest()[:16]
            (out/key).write_bytes(z.read(match))
            names[url]=key
        else: print('Missing',url[:190])
with readzip("_backup_themes.zip") as z:
    font="themes/ipsum/assets/fonts/inter/inter-var-normal.woff2"
    if font in z.namelist(): (out/"inter-var-normal.woff2").write_bytes(z.read(font))
(source/'extra.json').write_text(json.dumps({'seo':seo,'groups':groups,'media':names},ensure_ascii=False),encoding='utf8')
print(len(seo),'SEO records,',len(groups),'memberships,',len(names),'media mappings')
print({k:v for k,v in seo.items() if k in [10,2495]})
