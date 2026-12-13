from pathlib import Path
from html.parser import HTMLParser
import json, math, re
from urllib.parse import quote, unquote
class Article(HTMLParser):
 def __init__(self): super().__init__(); self.meta={}; self.title=''; self.in_title=False; self.depth=0; self.words=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='meta' and 'name' in a:self.meta[a['name']]=a.get('content','')
  if tag=='title':self.in_title=True
  if tag=='div' and 'data-blog-content' in a:self.depth=1
  elif self.depth and tag=='div':self.depth+=1
 def handle_endtag(self,tag):
  if tag=='title':self.in_title=False
  if tag=='div' and self.depth:self.depth-=1
 def handle_data(self,s):
  if self.in_title:self.title+=s
  if self.depth:self.words.extend(s.split())
root=Path(__file__).resolve().parents[1]; items=[]
for f in sorted((root/'blog').glob('*/index.html')):
 a=Article();a.feed(f.read_text(encoding='utf-8'));m=a.meta
 if not m.get('blog-date') or not m.get('blog-category'):continue
 url='/blog/'+f.parent.name+'/'
 candidates=[f.parent/'hero-image.jpeg', f.parent/unquote(m.get('blog-image','hero-image.jpeg'))]
 cover=next((p for p in candidates if p.is_file()),None)
 if cover is None: raise SystemExit(f'Missing cover image: {f.parent}')
 items.append(dict(title=a.title.split(' | ')[0],description=m.get('description',''),category=m['blog-category'],date=m['blog-date'],url=url,image=url+quote(cover.name),minutes=max(1,math.ceil(len(a.words)/200))))
items.sort(key=lambda a:a['date'],reverse=True)
(root/'blog/blogs.json').write_text(json.dumps(items,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
