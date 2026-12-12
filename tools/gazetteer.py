"""Keep place names, bibliographic links, type codes and point locations only.
No articles, figures or tiles from Digital Augustan Rome are bundled."""
import json, requests
from pathlib import Path
p=Path("work/records.json")
if not p.exists():
 r=requests.get("https://www.digitalaugustanrome.org/api/dag/records/",timeout=30)
 r.raise_for_status();p.write_bytes(r.content)
out=[]
for d in json.loads(p.read_text(encoding='utf8')):
 x,y=d['longitude'],d['latitude']
 a=[d['identifier'],d['title'].strip(),d['slug'],(d['feature_type'] or {}).get('id',0)]
 if x and y:a.extend([round((float(x)-12.485)*82950),round((41.8925-float(y))*111100)])
 out.append(a)
Path('src/places.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')),encoding='utf8')
print(len(out),sum(len(a)==6 for a in out))
