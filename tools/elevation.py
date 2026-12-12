"""Download a mosaic of Mapzen terrain tiles from the AWS Open Data bucket."""
import requests,os,concurrent.futures,time
from pathlib import Path
from math import *
z=6
def tx(x):return floor((x+180)/360*2**z)
def ty(y):return floor((1-asinh(tan(radians(y)))/pi)/2*2**z)
tiles=[(x,y) for x in range(tx(-22),tx(55)+1) for y in range(ty(58),ty(18)+1)]
def get(pair):
 x,y=pair
 path=Path(f'work/dem/{x}-{y}.tif')
 if path.exists():return
 for i in range(4):
  try:
   r=requests.get(f'https://s3.amazonaws.com/elevation-tiles-prod/geotiff/{z}/{x}/{y}.tif',timeout=25)
   r.raise_for_status()
   if r.content[:2]!=b'II' and r.content[:2]!=b'MM': raise ValueError()
   path.write_bytes(r.content)
   return
  except Exception as e: time.sleep(1)
 print('failed',x,y,flush=True)
if __name__=='__main__':
 Path('work/dem').mkdir(exist_ok=True,parents=True)
 print(len(tiles),flush=True)
 with concurrent.futures.ThreadPoolExecutor(7) as pool:list(pool.map(get,tiles))
