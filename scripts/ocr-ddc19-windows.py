"""Optional faster Windows OCR pass. Usage: python ocr-ddc19-windows.py VOLUME3_PDF PRIVATE_CACHE [TESSERACT_CACHE_TO_SKIP]
Requires PyMuPDF and PyWinRT Windows.Media.Ocr/Graphics.Imaging/Storage/Globalization.
Confidence is explicitly unavailable; the builder applies stricter corroboration.
"""
import sys,os,json,asyncio
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
import pymupdf
from winrt.windows.media.ocr import OcrEngine
from winrt.windows.globalization import Language
from winrt.windows.graphics.imaging import BitmapDecoder
from winrt.windows.storage import StorageFile,FileAccessMode
ROOT=Path(sys.argv[2]);SOURCE=sys.argv[1]
async def ocr(n):
 global doc,engine
 if 'doc' not in globals():
  doc=pymupdf.open(SOURCE);engine=OcrEngine.try_create_from_language(Language('en-US'))
 target=ROOT/f'{n+1:04}.json'
 if target.exists() or (len(sys.argv)>3 and (Path(sys.argv[3])/target.name).exists()):return n
 pix=doc[n].get_pixmap(matrix=pymupdf.Matrix(2.5,2.5));image=ROOT/f'{n+1:04}.png';pix.save(image)
 f=await StorageFile.get_file_from_path_async(str(image.resolve()));stream=await f.open_async(FileAccessMode.READ)
 decoder=await BitmapDecoder.create_async(stream);bitmap=await decoder.get_software_bitmap_async();result=await engine.recognize_async(bitmap)
 words=[]
 for line in result.lines:
  for word in line.words:
   r=word.bounding_rect
   words.append({'text':word.text,'conf':0,'left':r.x,'top':r.y,'width':r.width,'height':r.height})
 stream.close();bitmap.close()
 target.write_text(json.dumps({'page':n+1,'width':pix.width,'height':pix.height,'confidenceAvailable':False,'engine':'Windows.Media.Ocr','words':words},ensure_ascii=False),encoding='utf8');image.unlink();return n

def work(n):return asyncio.run(ocr(n))
if __name__=='__main__':
 ROOT.mkdir(exist_ok=True)
 with ProcessPoolExecutor(max_workers=2) as pool:
  for i,n in enumerate(pool.map(work,range(len(pymupdf.open(SOURCE)))),1):
   if i%50==0:print(f'Windows OCR {i}/1225',flush=True)
 print('Complete',flush=True)

