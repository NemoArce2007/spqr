"""Render a transparent card thumbnail from the same 3D sculpture, with Vite running."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import base64
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
 p=b.new_page()
 p.goto('http://127.0.0.1:5198/mark.svg')
 im=p.evaluate("""async ()=>{
  const T=await import('/node_modules/three/build/three.module.js')
  const {GLTFLoader}=await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js')
  const renderer=new T.WebGLRenderer({canvas:document.createElementNS('http://www.w3.org/1999/xhtml','canvas'),alpha:true,antialias:true})
  renderer.setSize(460,536,false)
  const scene=new T.Scene()
  const {scene:aug}=await new GLTFLoader().loadAsync('/augustus.glb')
  aug.traverse(obj=>{if(obj.isMesh)obj.material=new T.MeshStandardMaterial({color:0xf7e6c7,roughness:.84,vertexColors:true})})
  const cam=new T.OrthographicCamera(-.25,.25,.291,-.291,.1,7)
  const key=new T.DirectionalLight(0xfff5dc,3.35),back=new T.DirectionalLight(0xffe3b4,1.72)
  key.position.set(-.24,1,1.1);back.position.set(1,.3,-.4)
  scene.add(aug,key,back,new T.HemisphereLight(0xb0c1de,0xdcb285,.78))
  cam.position.set(1.34,1.96,2.95)
  cam.lookAt(.164,1.93,.032)
  renderer.render(scene,cam)
  return renderer.domElement.toDataURL('image/webp',.97)
 }""")
 Path('public/portrait.webp').write_bytes(base64.b64decode(im.split(',')[1]))
 b.close()
