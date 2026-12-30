"""Extract schedule candidates. Usage: python extract-ddc19-schedule.py VOLUME2_PDF PRIVATE_OUTPUT_JSON
Requires PyMuPDF. Candidates are NOT automatically approved for the site.
"""
import sys,re,json,hashlib
from pathlib import Path
import pymupdf
source=Path(sys.argv[1])
doc=pymupdf.open(source);entries=[]
for pi,p in enumerate(doc):
 lines=[]
 for b in p.get_text('dict', flags=pymupdf.TEXTFLAGS_DICT & ~pymupdf.TEXT_PRESERVE_IMAGES)['blocks']:
  for l in b.get('lines',[]):
   text=''.join(s['text'] for s in l['spans']).strip()
   if text:lines.append({'text':text,'box':l['bbox']})
 for side in [0,1]:
  start=side*p.rect.width/2;end=(side+1)*p.rect.width/2
  ls=[l for l in lines if start<=l['box'][0]<end]
  headers=[l for l in ls if re.fullmatch(r'\d{3}',l['text']) and l['box'][1]<160 and l['box'][0]<start+200]
  if not headers:continue
  header=min(headers,key=lambda l:l['box'][1]);base=header['text'];margin=header['box'][0]
  nums=[]
  for l in ls:
   t=l['text'];x,y,x2,y2=l['box']
   if y<header['box'][3]+3 or y>p.rect.height-60 or not margin-10<=x<=margin+70:continue
   if not re.fullmatch(r'(?:\d{3}(?:\.\d+(?: \d+)*)?|\.\d+(?: \d+)*)',t):continue
   number=(base if t.startswith('.') else '')+t.replace(' ','')
   # A nearby heading must sit on the same baseline, in the next text column.
   opts=[q for q in ls if q['box'][0]>x2+18 and q['box'][0]<x2+270 and abs((q['box'][1]+q['box'][3]-y-y2)/2)<9 and re.search('[A-Za-z]',q['text'])]
   if not opts:continue
   h=min(opts,key=lambda q:q['box'][0]);heading=h['text'].lstrip('*â€ â€¡ ').strip()
   if re.match(r'(?:Class |For |See |Add |Do not |Including |Examples?:|Use |Standard subdivisions|\d)',heading,re.I):continue
   nums.append({'number':number,'heading':heading,'volume':2,'page':pi+1,'y':y,'x':h['box'][0],'hy':h['box'][1]})
  nums.sort(key=lambda r:r['y'])
  for i,r in enumerate(nums):
   endy=nums[i+1]['hy']-1 if i+1<len(nums) else p.rect.height-60
   r['context']=' '.join(l['text'] for l in sorted(ls,key=lambda l:l['box'][1]) if r['hy']-1<=l['box'][1]<endy)
   entries.append(r)
Path(sys.argv[2]).write_text(json.dumps(entries,ensure_ascii=False,indent=2),encoding='utf8')
print('Schedule candidates:',len(entries))
