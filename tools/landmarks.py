"""Render the city selector thumbnails from the 3D scenes. Requires the Vite dev server."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys, base64
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:5198'
out=Path('src/previews')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--enable-webgl'])
 p=b.new_page(viewport={'width':960,'height':540},reduced_motion='reduce')
 p.route('**/__landmark_previews',lambda r:r.fulfill(content_type='text/html',body='<style>body{margin:0}canvas{width:100vw;height:100vh}</style><canvas></canvas>'))
 p.goto(base+'/__landmark_previews')
 thumbs=p.evaluate("""async ()=>{
  const {Atlas}=await import('/src/atlas.ts')
  const {cities}=await import('/src/data.ts')
  const {areaFor}=await import('/src/districts.ts')
  const a=new Atlas(document.querySelector('canvas'),{blocks:true},()=>{})
  const thumbs={}
  const cam=a.camera,c=a.controls
  a.renderer.setSize(512,288,false)
  for(const city of cities.filter(city=>city.landmark||city.id==='roma')){
   const rome=city.id==='roma'
   const area=areaFor(city.id)
   await a.open(rome?{view:'rome',id:''}:{view:area?'district':'model',id:city.id})
   if(!a.ready)throw Error(city.id)
   cam.clearViewOffset()
   if(rome){
    c.target.set(10,8,4)
    cam.position.set(238,280,347)
   }else if(area){
    if(city.id==='athens'){
     c.target.set(2,6,13)
     cam.position.set(88,67,92)
    }else{
     c.target.set(7,4,-4)
     cam.position.set(174,167,137)
    }
   }else{
    // Frame the mesh and plinth as a single exhibit, using the actual projected vertices.
    const fit=()=>{
     let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
     const pt=cam.position.clone()
     cam.updateMatrixWorld(true)
     a.group.updateMatrixWorld(true)
     a.group.traverse(obj=>{
      if(!obj.isMesh)return
      const pos=obj.geometry.attributes.position
      for(let n=0;n<pos.count;n++){
       pt.fromBufferAttribute(pos,n).applyMatrix4(obj.matrixWorld).project(cam)
       x0=Math.min(x0,pt.x);x1=Math.max(x1,pt.x)
       y0=Math.min(y0,pt.y);y1=Math.max(y1,pt.y)
      }
     })
     return {x:(x0+x1)/2,y:(y0+y1)/2,r:Math.max((x1-x0)/1.72,(y1-y0)/1.7)}
    }
    for(let i=0;i<5;i++){
     const {r}=fit()
     cam.position.sub(c.target).multiplyScalar(Math.max(.78,Math.min(1.4,r))).add(c.target)
    }
    const {x,y}=fit()
    cam.setViewOffset(960,540,480*x,-270*y,960,540)
   }
   a.dirty=true
   await new Promise(done=>requestAnimationFrame(done))
   a.renderer.render(a.scene,cam)
   thumbs[city.id]=a.renderer.domElement.toDataURL('image/webp',.94)
  }
  return thumbs
 }""")
 b.close()
 for name,url in thumbs.items():
  img=base64.b64decode(url.split(',')[1])
  (out/(name+'.webp')).write_bytes(img)
  print(name,len(img))
