"""Verify the real default full-statue camera in the running Vite project."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:5198'
Path('work').mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--enable-webgl'])
 p=b.new_page(viewport={'width':1600,'height':1220},reduced_motion='reduce')
 p.route('**/__projection_test',lambda r:r.fulfill(content_type='text/html',body='<style>body{margin:0;background:#383536}canvas{width:100vw;height:100vh}</style><canvas></canvas>'))
 p.goto(base+'/__projection_test')
 p.evaluate("""async ()=>{
   const {Atlas}=await import('/src/atlas.ts')
   const atlas=new Atlas(document.querySelector('canvas'),{names:true,domain:true,blocks:true},()=>{})
   const draw=atlas.renderer.render.bind(atlas.renderer)
   atlas.renderer.render=(scene,cam)=>{window.renderedCamera=cam;return draw(scene,cam)}
   await atlas.open({view:'statue',id:''})
   if(!atlas.ready)throw Error('No model')
   window.atlas=atlas
   window.stats=()=>{
     const cam=window.renderedCamera
     cam.updateMatrixWorld(true)
     const mesh=atlas.statue.getObjectByProperty('isMesh',true)
     mesh.updateWorldMatrix(true,false)
     const positions=mesh.geometry.getAttribute('position')
     const W=atlas.w,H=atlas.h,P=cam.projectionMatrix.elements
     const pt=cam.position.clone()
     let minimum=Infinity,maximum=-Infinity,top=H,bottom=0,left=W,right=0
     let scale={head:[0,0],armor:[0,0],shin:[0,0]}
     for(let j=0;j<positions.count;j++){
      pt.fromBufferAttribute(positions,j).applyMatrix4(mesh.matrixWorld)
      const {x,y}=pt
      pt.applyMatrix4(cam.matrixWorldInverse)
      const k=W*.5*P[0]/(pt.z*P[11]+P[15])
      minimum=Math.min(minimum,k);maximum=Math.max(maximum,k)
      const part=(y>1.97&&x>0)?'head':(y>1.32&&y<1.66&&x>-.05&&x<.30)?'armor':(y>.2&&y<.57&&x>-.045&&x<.16)?'shin':''
      if(part){scale[part][0]+=k;scale[part][1]++}
      pt.applyMatrix4(cam.projectionMatrix)
      left=Math.min(left,(1+pt.x)*W/2);right=Math.max(right,(1+pt.x)*W/2)
      top=Math.min(top,(1-pt.y)*H/2);bottom=Math.max(bottom,(1-pt.y)*H/2)
     }
     const sizes=Object.fromEntries(Object.entries(scale).map(([name,[sum,n]])=>[name,+(sum/n).toFixed(2)]))
     return {type:cam.type,depthScalePct:+((maximum/minimum-1)*100).toFixed(3),pxPerMeter:sizes,headToShinPct:+((sizes.head/sizes.shin-1)*100).toFixed(3),xyRatio:+(P[0]*W/P[5]/H).toFixed(5),box:[left,top,right,bottom].map(Math.round)}
   }
  }""")
 p.wait_for_function('!!window.renderedCamera')
 info=p.evaluate('stats()')
 print(info,flush=True)
 p.screenshot(path='work/'+info['type']+'.png',clip={'x':150,'y':0,'width':885,'height':1220})
 assert info['xyRatio']==1,'unequal X and Y scale on the canvas'
 assert info['depthScalePct']<.1,'front view should use the same scale at the head, chest, knees and base'
 assert info['type']=='OrthographicCamera'
 p.evaluate('atlas.setPerspective(true)')
 p.wait_for_function('renderedCamera.type==="PerspectiveCamera"')
 assert p.evaluate('stats().depthScalePct')>1
 p.evaluate('atlas.setPerspective(false)')
 p.wait_for_function('renderedCamera.type==="OrthographicCamera"')
 assert info==p.evaluate('stats()')
 p.evaluate('atlas.action("in")')
 p.wait_for_function('!atlas.dirty')
 assert p.evaluate('stats().pxPerMeter.head')>info['pxPerMeter']['head']
 for w,h in [(390,844),(320,568),(375,667),(1280,800),(820,1180)]:
  p.set_viewport_size({'width':w,'height':h})
  p.wait_for_function('atlas.w==='+str(w)+'&&!atlas.dirty')
  result=p.evaluate('stats()')
  print(w,h,result,flush=True)
  x1,y1,x2,y2=result['box']
  assert 0<x1<x2<w and 0<y1<y2<h
  if w<760:assert y1>=94 and y2<=h*.64+1
  assert result['xyRatio']==1 and result['depthScalePct']<.1
 b.close()
