"""Generate the Mediterranean relief, coast and approximate Augustan control overlay.
Data attribution in public/terrain-attribution.txt. The historical overlay is hand drawn, after
the broad areas in Galinsky (ed.) 2005 map 3. It is not a surveyed boundary.
Run elevation.py first. Process in strips to limit peak RAM."""
import numpy as np,cv2,shapefile,rasterio,os,json,zipfile,requests
from rasterio.windows import Window
from pathlib import Path
from elevation import tx,ty,z
cv2.setNumThreads(3)
def fetch(path,url):
 if not Path('work/'+path).exists():
  r=requests.get('https://naturalearth.s3.amazonaws.com/'+url,timeout=90);r.raise_for_status()
  Path('work/'+path).write_bytes(r.content)
fetch('ne_10m_land.zip','10m_physical/ne_10m_land.zip')
fetch('lakes.zip','10m_physical/ne_10m_lakes.zip')
fetch('river.zip','10m_physical/ne_10m_rivers_lake_centerlines.zip')
fetch('NE2_50M_SR_W.zip','50m_raster/NE2_50M_SR_W.zip')
W,H=5376,3584
L,R,B,T=-22,55,18,58
def pix(a):
 return np.int32((np.asarray(a)-[L,T])*[W/(R-L),H/(B-T)]+.5)
mask=np.zeros((H,W),np.uint8)
def polies(file,color):
 for feat in shapefile.Reader(f'work/{file}.zip').iterShapes(bbox=[L,B,R,T]):
  a,b,c,d=feat.bbox
  if a>R or b>T or c<L or d<B:continue
  parts=list(feat.parts)+[len(feat.points)]
  polys=[pix(feat.points[i:j]) for i,j in zip(parts,parts[1:]) if j-i>=3]
  cv2.fillPoly(mask,polys,color)
polies('ne_10m_land',255)
polies('lakes',0)
water=np.zeros_like(mask)
for feat in shapefile.Reader('work/river.zip').iterShapeRecords(bbox=[L,B,R,T]):
 rank=feat.record['scalerank']
 if rank>6:continue
 parts=list(feat.shape.parts)+[len(feat.shape.points)]
 for i,j in zip(parts,parts[1:]):
  cv2.polylines(water,[pix(feat.shape.points[i:j])],False,max(58,225-25*rank),2 if rank<=2 else 1,cv2.LINE_AA)
# Control areas englobe the coastlines so they can be clipped by the land mask.
west=[(-13,34.9),(-12,49),(-6,49.8),(-2,49.93),(1.45,50.7),(3,51.72),(4.25,52.22),(5.1,52.04),(6,51.84),(6.64,51.16),(7.1,50.72),(7.58,50.35),(7.84,49.97),(8.39,49.61),(8.2,49),(7.58,48.34),(7.58,47.58),(8.63,47.59),(9.56,47.55),(10.38,47.87),(11.8,48.34),(12.73,48.63),(13.46,48.57),(14.56,48.19),(15.3,48.28),(16.55,48.12),(17.15,48.04),(18.69,47.74),(19.13,47.72),(18.95,46.81),(18.88,45.77),(19.45,45.18),(20.49,44.82),(21.7,44.64),(22.56,44.71),(22.75,44.13),(23.94,43.75),(25.53,43.68),(26.54,44.04),(27.86,44.03),(28.45,44.24),(28.89,44.5),(29.67,43.51),(27.9,43.23),(26.15,42.86),(24.15,42.62),(22.86,42.36),(22.75,41.68),(24.2,41.12),(25.1,40.82),(25.2,39.62),(25.65,34.2),(12.0,34.85),(9.31,37.71),(7.6,38.47),(-1.8,36.4),(-5.9,35.94)]
east=[(24.9,34.5),(25.12,39.74),(26.55,40.15),(28.82,40.71),(29.36,41.25),(32.85,42.4),(35.43,42.22),(35.35,41.01),(34.28,40.15),(34.74,39.14),(34.36,38.43),(35.15,37.54),(36.4,37.09),(36.87,37.51),(37.74,37.11),(38.1,36.91),(38.6,36.16),(39.87,35.8),(38.55,34.62),(36.94,33.44),(35.68,32.95),(35.45,32.05),(35.46,31.15),(34.75,30.61),(34.16,30.92),(32.29,30),(33.5,27.92),(36.19,23.27),(32.58,23.2),(30.94,24.57),(28.85,25.42),(26.15,25.98),(24.2,27.91),(22.16,29.13),(19.12,29.7),(16.68,29.94),(14.16,30.85),(12.02,31.34),(10.22,32.47),(8.31,33.21),(6.14,34.26),(4.22,34.39),(3.26,35.27),(4.45,36.91),(5.55,38.2),(8.17,38.8),(12.2,34.2),(18.11,34.1)]
clients=[[(-5.85,35.84),(-9.3,35.7),(-7.5,32.96),(-4.69,32.91),(-2.84,33.21),(.5,33.86),(4.22,34.39),(3.26,35.27),(4.45,36.91),(3.56,37.4),(-2,36.14)],[(22.86,42.36),(24.15,42.62),(26.15,42.86),(27.9,43.23),(28.75,43.31),(29.12,41.06),(26.5,40.29),(24.0,40.7),(23.22,41.08)],[(35.3,41.55),(39.4,41.54),(40.1,40),(39.1,38.65),(37.57,37.37),(36.8,37.1),(35.1,37.49),(34.3,38.3),(34.74,39.14),(34.28,40.15)],[(28.92,36.4),(29.72,37.0),(30.49,36.71),(30.3,35.9)]]
domain=np.zeros_like(mask)
for ring in clients:cv2.fillPoly(domain,[pix(ring)],118)
for ring in [west,east]:cv2.fillPoly(domain,[pix(ring)],255)
# Islands and the inland kingdoms around the eastern Mediterranean.
for ring in [[(8.55,34.45),(11.88,34.45),(12.62,37.71),(8.55,37.71)],[(-2.6,37.5),(9.1,38),(9.1,43),(-2,43)],[(22.9,34),(27.4,34),(27.4,36),(22.9,36)],[(31.8,34),(34.98,34),(34.98,35.86),(31.8,35.86)]]:
 cv2.fillPoly(domain,[pix(ring)],255)
cv2.fillPoly(domain,[pix([(35.03,32.26),(35.47,32.31),(35.8,32.77),(35.91,33.5),(35.32,33.24)])],118)
cv2.fillPoly(domain,[pix([(29.0,35.93),(28.78,36.65),(29.95,37.14),(30.52,36.84),(30.4,36.02)])],118)
# clip out the British shore
cv2.fillPoly(domain,[pix([(-7,51),(-6,49.93),(-2.26,50.54),(.88,50.93),(1.56,50.93),(2.8,52),(-6,52)])],0)
coast=cv2.distanceTransform(255-mask,cv2.DIST_L2,5)
# Minimal, antialiased political overlay packed as a RG mask
di=cv2.distanceTransform(np.uint8(domain==255),cv2.DIST_L2,5)
ad=cv2.distanceTransform(np.uint8(domain!=255),cv2.DIST_L2,5)
control=np.zeros((H,W,3),np.uint8)
control[:,:,2]=cv2.bitwise_and(domain,mask)
control[:,:,1]=np.where(mask>0,np.clip(270-32*(ad+di),0,255),0)
control[:,:,0]=np.where(mask>0,np.clip(415-99*(ad+di),0,255),0)
cv2.imwrite('public/control.png',control,[cv2.IMWRITE_PNG_COMPRESSION,8])
del control,ad,di,domain
print('coasts ready',flush=True)
if '--borders-only' in __import__('sys').argv:raise SystemExit
d0,d1=tx(L),ty(T)
dem=np.vstack([np.hstack([rasterio.open(f'work/dem/{x}-{y}.tif').read(1) for x in range(d0,tx(R)+1)]) for y in range(d1,ty(B)+1)])
dem=np.clip(dem,-7000,5700).astype(np.float32)
xx=np.float32((np.arange(W)+.5)/W*(R-L)+L)
yy=np.float32(T-(np.arange(H)+.5)/H*(T-B))
xmap=np.float32(((xx+180)/360*2**z-d0)*512-.5)
ymap=np.float32(((1-np.arcsinh(np.tan(np.radians(yy)))/np.pi)/2*2**z-d1)*512-.5)
alt=cv2.remap(dem,*np.meshgrid(xmap,ymap),cv2.INTER_CUBIC)
del dem
height=cv2.resize(cv2.GaussianBlur(np.clip(alt,0,None)*(mask/255.).astype('f'),(9,9),1.8),(896,599),interpolation=cv2.INTER_AREA)
np.uint16(height).tofile('public/terrain.bin')
with rasterio.open('zip://work/NE2_50M_SR_W.zip!NE2_50M_SR_W/NE2_50M_SR_W.tif') as src:
 ne=src.read(window=Window((L+180)/360*src.width,(90-T)/180*src.height,(R-L)/360*src.width,(T-B)/180*src.height)).transpose(1,2,0)
veg=cv2.resize(np.clip((208.-ne[:,:,0].astype('f'))/97,0,1),(W,H),interpolation=cv2.INTER_CUBIC)
del ne
print('elevation ready',flush=True)
out=np.empty((H,W,3),np.uint8)
rng=np.random.default_rng(210)
# Blended relief at multiple scales, cool ambient shadows, low sun in NW
for p in range(0,H,240):
 a,b=max(0,p-82),min(H,p+240+82)
 sl=slice(a,b)
 h=np.maximum(alt[sl],0)
 m=mask[sl]
 v=veg[sl]
 d=coast[sl]
 lat=yy[sl,None]
 lng=xx[None,:]
 def blur(g,s):return cv2.GaussianBlur(g,(0,0),s)
 def mix(c1,c2,u):return np.float32(c1)+(np.float32(c2)-np.float32(c1))*np.clip(u,0,1)[:,:,None]
 def slope(s,k):
  f=blur(h,s)
  dy,dx=np.gradient(f)
  dx*=k;dy*=k
  return (.8*dx+.52*dy+.61)/(1+dx*dx+dy*dy)**.5-.61
 shade=slope(.52,.0078)*.58+slope(1.45,.0095)*.52+slope(4,.012)*.47+slope(11,.015)*.25
 shade+=np.clip((h-blur(h,18))*.00038,-.28,.21)
 shade=np.clip(shade,-.88,.87)
 noise=rng.normal(0,4,h.shape).astype('f')
 detail=blur(noise,2)*3.5+blur(noise,6)*6
 relief=v*.92+detail*.013+noise*.005
 ground=mix([222,187,135],[116,126,83],relief)
 green=mix([146,145,98],[69,92,66],v)
 f=np.clip((lat-35)/12,0,.73)*np.clip((lng-45)*-.07,.5,1)
 ground+= (green-ground)*f[:,:,None]
 rock=mix([155,130,95],[219,202,160],(h-790)/1350+noise*.02)
 ground+=(rock-ground)*np.clip((h-660)/1070,0,1)[:,:,None]
 ground+=(np.float32([244,240,220])-ground)*np.clip((h-1910)/920,0,1)[:,:,None]
 ground*=1+np.clip(shade,-.8,.6)[:,:,None]*[.89,.91,.91]
 ground+=np.maximum(shade,0)[:,:,None]*[73,55,35]+np.maximum(-shade,0)[:,:,None]*[-9,2,16]
 ground+=(noise+detail*.85)[:,:,None]
 river=water[sl].astype('f')/255
 ground+=(np.float32([61,107,111])-ground)*(river*.85)[:,:,None]
 sea=mix([48,111,120],[16,56,74],np.log(1+np.maximum(-alt[sl],0))*.109)
 sea+=np.exp(-d*.023)[:,:,None]*[6,22,18]+np.exp(-d*.17)[:,:,None]*[30,44,40]
 sea+=((blur(noise,1)*1.5+noise*.5+detail*.42)+np.sin(lng*.6+lat*.27)*2.7)[:,:,None]
 # engraved coastline and two thin offshore contours
 sea+=np.exp(-((d-1)*.57)**2)[:,:,None]*[130,101,56]
 for ct in (5.5,11.8,20.2):
  sea+=np.exp(-((d-ct)*.81)**2)[:,:,None]*[15,17,13]
 strip=np.where((m>0)[:,:,None],ground,sea)
 out[p:p+240]=np.uint8(np.clip(strip[p-a:p+240-a],0,255))
cv2.imwrite('public/mediterranean.webp',out[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,91])
cv2.imwrite('work/relief.jpg',cv2.resize(out[:,:,::-1],(1536,1024),interpolation=cv2.INTER_AREA))
