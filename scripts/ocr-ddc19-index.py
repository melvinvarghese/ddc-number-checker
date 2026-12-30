"""Resumable local OCR. Usage: python ocr-ddc19-index.py VOLUME3_PDF PRIVATE_CACHE_DIRECTORY
Requires PyMuPDF and Tesseract (English). Set TESSERACT_CMD if not on PATH.
Never put the private OCR cache in the public website.
"""
import sys,os,json,subprocess,csv,io,time
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
import pymupdf
ROOT=Path(sys.argv[2]);SOURCE=sys.argv[1]
def work(n):
 target=ROOT/f'{n+1:04}.json'
 if target.exists():return n
 global doc
 if 'doc' not in globals():doc=pymupdf.open(SOURCE)
 pix=doc[n].get_pixmap(matrix=pymupdf.Matrix(2.5,2.5))
 env=os.environ.copy();env['OMP_THREAD_LIMIT']='1'
 r=subprocess.run([os.environ.get('TESSERACT_CMD','tesseract'),'stdin','stdout','--psm','3','tsv'],input=pix.tobytes('ppm'),capture_output=True,env=env,check=True)
 words=[]
 for row in csv.DictReader(io.StringIO(r.stdout.decode('utf8')),delimiter='\t',quoting=csv.QUOTE_NONE):
  if row.get('text','').strip() and float(row['conf'])>=0:words.append({k:row[k] if k=='text' else float(row[k]) for k in ['text','conf','left','top','width','height']})
 target.write_text(json.dumps({'page':n+1,'width':pix.width,'height':pix.height,'words':words},ensure_ascii=False),encoding='utf8');return n
if __name__=='__main__':
 ROOT.mkdir(exist_ok=True)
 with ProcessPoolExecutor(max_workers=min(4,os.cpu_count() or 1)) as pool:
  for i,n in enumerate(pool.map(work,range(len(pymupdf.open(SOURCE)))),1):
   if i%25==0:print(f'OCR {i}/1225',flush=True)
 print('Complete',flush=True)

