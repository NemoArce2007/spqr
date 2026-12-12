import * as T from 'three'
import {MapControls} from 'three/addons/controls/MapControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cities,sites,others,asSite} from './data'
import {buildRome,elevation,exhibit} from './rome'
import {areaFor,featureFor} from './districts'
import {buildDistrict} from './districtModel'

const V=T.Vector3,rad=Math.PI/180,clamp=T.MathUtils.clamp
const xLon=(x:number)=>(x-16.5)*.785
const zLat=(y:number)=>38-y
const W=77*.785,H=40
type View='world'|'rome'|'district'|'statue'|'model'
export type Route={view:View;id:string}
export type Layers={names:boolean;domain:boolean;latin:boolean;blocks:boolean;dots:boolean}
export const parse=():Route=>{
 const [,v,id]=location.hash.split('/')
 if(v==='statue')return {view:v,id:id||''}
 if(v==='district'&&areaFor(id))return {view:v,id}
 if(v==='rome')return {view:v,id:sites.some(s=>s.id===id)||others.some(p=>p.slug===id&&p.x!==undefined)?id:''}
 if(v==='model'&&(sites.some(s=>s.id===id)||cities.some(c=>c.id===id&&c.landmark)))return {view:v,id}
 return {view:'world',id:cities.some(c=>c.id===id)?id:''}
}
export const modelFor=(id:string)=>sites.find(s=>s.id===id)??asSite(cities.find(c=>c.id===id)!)
export const go=(view:View,id='')=>{location.hash='/'+view+(id?'/'+id:'')}
export const regions:[string,number,number,number,number][]=[
 ['GALLIA',1.86,47.46,-8,1],['HISPANIA',-4.18,41.37,-12,1],['ITALIA',15.22,41.19,31,1],['AFRICA',8.62,34.3,1,1],
 ['GERMANIA',12.95,51.67,-3,0],['DACIA',24.4,46.6,-11,0],['MAURETANIA',.25,33.21,0,0],['AEGYPTVS',30.6,28.36,0,1],
 ['ASIA',29.55,38.64,-11,1],['DALMATIA',18.51,44.94,21,1],['SYRIA',38.0,34.48,-16,1],
 ['BRITANNIA',-2.75,53.06,0,0],['PARTHIA',44.08,36.39,-12,0],['ARABIA',39.26,29.11,0,0],
 ['PONTUS EUXINUS',34.3,43.43,-7,2],['MARE INTERNUM',18.93,35.41,-5,3],['OCEANUS ATLANTICUS',-13.31,42.1,-70,2]]
const sky=new T.Color(0xeadcca)
export class Atlas {
 renderer:T.WebGLRenderer
 camera=new T.PerspectiveCamera(35,1,.08,250)
 private readonly parallel=new T.OrthographicCamera(-1,1,1,-1,.01,70)
 private perspective=false
 controls:MapControls
 scene=new T.Scene()
 sun=new T.DirectionalLight(0xffe4ba,2)
 ambient=new T.HemisphereLight()
 edge=new T.DirectionalLight()
 group?:T.Group
 world?:T.Group
 land?:T.Mesh<T.PlaneGeometry,T.ShaderMaterial>
 rome?:ReturnType<typeof buildRome>
 areas=new Map<string,ReturnType<typeof buildDistrict>>()
 statue?:T.Group
 current:Route={view:'world',id:''}
 objects=new Map<string,T.Group>()
 lightSide=1
 layers:Layers
 dirty=true;moving=true
 ready=false;ref=0
 w=1;h=1;frame=0
 flight?:{at:number;ms:number;a:T.Vector3;b:T.Vector3;c:T.Vector3;d:T.Vector3}
 private ray=new T.Raycaster()
 private last=0
 private down=[0,0]
 private labels:HTMLElement[]=[]
 private onChange:(state:string)=>void
 constructor(private host:HTMLCanvasElement,layers:Layers,onChange:(state:string)=>void){
  this.layers=layers;this.onChange=onChange
  this.renderer=new T.WebGLRenderer({canvas:host,antialias:true,alpha:true,powerPreference:'high-performance'})
  this.renderer.shadowMap.type=T.PCFShadowMap;this.renderer.shadowMap.autoUpdate=false
  this.controls=new MapControls(this.camera,host);const c=this.controls
  c.enableDamping=true;c.dampingFactor=.145;c.rotateSpeed=.64;c.zoomSpeed=1.04
  c.addEventListener('change',()=>{this.dirty=true})
  c.addEventListener('start',()=>{this.flight=undefined;this.moving=true})
  c.addEventListener('end',()=>{this.moving=false;this.dirty=true})
  this.scene.add(this.sun,this.sun.target,this.ambient,this.edge)
  this.sun.castShadow=true
  this.sun.shadow.mapSize.set(innerWidth<750?1024:2048,innerWidth<750?1024:2048)
  this.sun.shadow.bias=-.00018;this.sun.shadow.normalBias=.09;this.sun.shadow.radius=2
  this.resize()
  window.addEventListener('resize',this.resize)
  host.addEventListener('pointerdown',e=>{this.down=[e.clientX,e.clientY]})
  host.addEventListener('click',this.pick)
  this.loop()
 }
 resize=()=>{
  this.w=this.host.clientWidth;this.h=this.host.clientHeight
  this.camera.aspect=this.w/this.h
  this.renderer.setPixelRatio(Math.min(devicePixelRatio,this.w<790?1.8:1.7))
  this.renderer.setSize(this.w,this.h,false);this.camera.updateProjectionMatrix()
  if(this.ready)this.home(false)
  this.dirty=true
 }
 update(l:Layers){
  this.layers=l
  this.labels=Array.from(document.querySelectorAll<HTMLElement>('[data-pin]'))
  if(this.land)this.land.material.uniforms.borders.value=+l.domain
  if(this.rome){this.rome.fabric.visible=l.blocks;this.rome.baseMat.map=l.blocks?this.rome.streets:null;this.rome.baseMat.needsUpdate=true}
  this.dirty=true;this.renderer.shadowMap.needsUpdate=true
 }
 async ground(){
  const loader=new T.TextureLoader()
  const [texture,control,buffer]=await Promise.all([loader.loadAsync('/mediterranean.webp'),loader.loadAsync('/control.png'),fetch('/terrain.bin').then(r=>r.arrayBuffer())])
  const group=new T.Group(),geo=new T.PlaneGeometry(W,H,895,598).rotateX(-Math.PI/2)
  const pos=geo.attributes.position,heights=new Uint16Array(buffer)
  if(heights.length!==pos.count)throw Error('地形数据缺失')
  for(let i=0;i<pos.count;i++)pos.setY(i,heights[i]*.000315)
  texture.anisotropy=4;control.anisotropy=4
  // The atlas texture is already shaded in display space. Border mask channels:
  // area class, soft border, core line.
  const mat=new T.ShaderMaterial({
   uniforms:{page:{value:texture},political:{value:control},borders:{value:+this.layers.domain}},
   vertexShader:`varying vec2 vUv;
   void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 vUv;
   uniform sampler2D page,political;
   uniform float borders;
   void main(){
    vec3 land=texture2D(page,vUv).rgb;
    vec3 mark=texture2D(political,vUv).rgb;
    float sea=smoothstep(.0,.105,land.b-land.r);
    vec3 neutral=land*vec3(.77,.79,.78)+vec3(.013,.021,.02);
    vec3 imperial=land*vec3(1.066,1.,.914)+vec3(.016,.004,.0);
    vec3 provincial=mix(neutral,land*vec3(.91,.85,.73),smoothstep(.1,.45,mark.r));
    provincial=mix(provincial,imperial,smoothstep(.55,.95,mark.r));
    vec3 finalColor=mix(land,provincial,borders*(1.-sea));
    finalColor=mix(finalColor,vec3(.47,.115,.044),borders*mark.g*.75);
    finalColor=mix(finalColor,vec3(.99,.75,.37),borders*mark.b*.91);
    vec2 coord=vec2(vUv.x*77.-22.,vUv.y*40.+18.)/5.;
    vec2 grid=abs(fract(coord-.5)-.5)/max(fwidth(coord),vec2(.00001));
    float hair=1.-min(min(grid.x,grid.y),1.);
    finalColor+=hair*vec3(.066,.057,.043)*(.24+.76*sea);
    vec2 edge=min(vUv,1.-vUv);float borderFade=smoothstep(0.,.062,min(edge.x,edge.y));gl_FragColor=vec4(mix(vec3(.081,.141,.16),finalColor,borderFade),1.);
   }`})
  this.land=new T.Mesh(geo,mat)
  group.add(this.land)
  this.world=group
  return group
 }
 async sculpture(){
  const {scene}=await new GLTFLoader().loadAsync('/augustus.glb')
  scene.traverse(obj=>{
   if(obj instanceof T.Mesh){
    obj.castShadow=obj.receiveShadow=true
    obj.material=new T.MeshStandardMaterial({color:0xf3e3cd,roughness:.79,metalness:0,vertexColors:true,side:T.DoubleSide})
   }
  })
  const g=new T.Group()
  g.add(scene)
  this.statue=g
  return g
 }
 async open(r:Route){
  const token=++this.ref
  const previous=this.current
  this.current=r
  const same=previous.view===r.view&&this.ready&&r.view!=='model'&&(r.view!=='district'||areaFor(previous.id)===areaFor(r.id))
  if(!same){
   this.ready=false;this.flight=undefined
   this.onChange('loading')
   await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()))
   let next:T.Group
   try{
    if(r.view==='world')next=this.world??await this.ground()
    else if(r.view==='rome'){this.rome??=buildRome();next=this.rome.group}
    else if(r.view==='district'){
     const district=areaFor(r.id)!
     if(!this.areas.has(district.id))this.areas.set(district.id,buildDistrict(district))
     next=this.areas.get(district.id)!.group
    }
    else if(r.view==='statue')next=this.statue??await this.sculpture()
    else{
     if(!this.objects.has(r.id)){
      if(this.objects.size>=3){
       const [id,item]=this.objects.entries().next().value!
       item.traverse(child=>{if(child instanceof T.Mesh){child.geometry.dispose();child.material.dispose()}})
       this.objects.delete(id)
      }
      this.objects.set(r.id,exhibit(modelFor(r.id)))
     }
     next=this.objects.get(r.id)!
    }
   }catch(e){console.error(e);if(this.ref===token)this.onChange('error');return}
   if(token!==this.ref)return
   if(this.group){
    this.scene.remove(this.group)
    // Retain the CPU data for quick navigation, release large atlas textures from the GPU.
    if(this.group===this.world&&this.land){
     for(const tex of ['page','political'])this.land.material.uniforms[tex].value.dispose()
     this.land.geometry.dispose()
    }
   }
   this.group=next;this.scene.add(next)
   const c=this.controls
   const map=r.view==='world'||r.view==='rome'||r.view==='district',statue=r.view==='statue',world=r.view==='world'
   c.enableDamping=false;c.update();c.enableDamping=true
   c.mouseButtons.LEFT=map?T.MOUSE.PAN:T.MOUSE.ROTATE;c.mouseButtons.RIGHT=map?T.MOUSE.ROTATE:T.MOUSE.PAN
   c.touches.ONE=map?T.TOUCH.PAN:T.TOUCH.ROTATE;c.touches.TWO=map?T.TOUCH.DOLLY_ROTATE:T.TOUCH.DOLLY_PAN
   c.screenSpacePanning=!map;c.zoomToCursor=map;c.minPolarAngle=rad*(map?1:3);c.maxPolarAngle=rad*(world?54:map?80:statue?148:89)
   c.minDistance=world?4:r.view==='district'?10:r.view==='rome'?23:statue?.28:5
   c.maxDistance=world?79:r.view==='district'?1850:r.view==='rome'?5600:statue?16:5200
   this.camera.near=statue?.006:world?.06:.65;this.camera.far=world?240:statue?70:14000
   this.camera.fov=world?31:statue?33:37
   this.camera.updateProjectionMatrix()
   this.scene.fog=r.view==='rome'?new T.FogExp2(sky,.000247):null
   this.scene.background=r.view==='rome'?sky:null
   this.renderer.shadowMap.enabled=!world;this.lighting()
   this.ready=true;this.moving=false
  }
  this.update(this.layers)
  this.home(same)
  this.onChange('ready')
 }
 lighting(){
  const statue=this.current.view==='statue'
  this.sun.color.set(statue?0xffedda:0xffedd1);this.sun.intensity=statue?2.56:2.47
  this.ambient.color.set(statue?0xc4d4f5:0xfff8ed);this.ambient.groundColor.set(statue?0xb88768:0xc8aa8d);this.ambient.intensity=statue?1.12:1.19
  this.edge.color.set(statue?0xffedd7:0xfff1dc);this.edge.intensity=statue?2.2:.49;this.edge.position.set(3,3,-5)
  this.renderer.shadowMap.needsUpdate=true;this.dirty=true
 }
 private shadow(){
  const v=this.current.view
  if(v==='world')return
  const c=this.controls,sh=this.sun.shadow.camera
  const statue=v==='statue'
  const r=statue?1.52:v==='district'?clamp(c.getDistance()*.72,30,231):v==='rome'?clamp(c.getDistance()*.67,65,1300):Math.max(modelFor(this.current.id).w,modelFor(this.current.id).d,modelFor(this.current.id).h)*.86
  const t=statue?new V(0,1,0):v==='model'?new V(0,modelFor(this.current.id).h*.4,0):c.target
  if(!this.renderer.shadowMap.needsUpdate&&this.sun.target.position.distanceTo(t)<r*.2&&absLog(r/sh.right)<.24)return
  this.sun.target.position.copy(t)
  this.sun.position.set(-1.16*this.lightSide,statue?1.18:1.48,statue?1.22:.74).multiplyScalar(2.3*r).add(t)
  sh.left=sh.bottom=-r;sh.right=sh.top=r;sh.near=r*.2;sh.far=r*12;sh.updateProjectionMatrix()
  this.sun.shadow.normalBias=statue?.0024:r*.0006
  this.renderer.shadowMap.needsUpdate=true
 }
 private look(x:number,y:number,z:number,d:number,theta:number,phi:number,animate=true){
  const end=new V(x,y,z),pos=new V().setFromSphericalCoords(d,rad*phi,rad*theta).add(end)
  if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   this.flight={a:this.camera.position.clone(),b:this.controls.target.clone(),c:pos,d:end,at:performance.now(),ms:750}
  }else{
   this.flight=undefined
   this.camera.position.copy(pos);this.controls.target.copy(end);this.controls.update();this.dirty=true
  }
 }
 home=(animate=true)=>{
  const {id,view}=this.current,aspect=this.w/this.h,mobile=this.w<760
  this.camera.clearViewOffset()
  const selected=view==='district'?!!featureFor(id):!!id
  if(selected&&!mobile&&view!=='statue'){
   const panel=Math.min(385,Math.max(281,this.w*.255))
   this.camera.setViewOffset(this.w,this.h,panel*.48,0,this.w,this.h)
  }else if(selected&&mobile&&view!=='statue'){
   this.camera.setViewOffset(this.w,this.h,0,this.h*.135,this.w,this.h)
  }
  if(view==='world'){
   const c=cities.find(c=>c.id===id)
   if(c)this.look(xLon(c.lon),.06,zLat(c.lat),mobile?22:17,0,37,animate)
   else this.look(-1.21,0,mobile?-.24:-.95,clamp(43.7/aspect/.555,42,mobile?55:59),0,26,animate)
  }else if(view==='rome'){
   const s=sites.find(s=>s.id===id)
   const p=others.find(s=>s.slug===id)
   if(s){
    const span=Math.max(s.w,s.d,s.h*1.2,24)
    this.look(s.x,elevation(s)+s.h*.33,s.z,span*(mobile?4.25:2.16),s.angle+(s.kind==='theatre'?140:24),56,animate)
   }else if(p?.x!==undefined)this.look(p.x,7,p.z!,mobile?355:244,17,37,animate)
   else this.look(-126,10,28,mobile?1450:1105,16,51,animate)
  }else if(view==='district'){
   const a=areaFor(id)!,p=featureFor(id)
   if(p)this.look(p.x,p.y+p.h*.38,p.z,p.span*(mobile?Math.max(3.74,1.74/aspect):Math.max(2.04,2.54/aspect)),p.az,56,animate)
   else{
    const edge=a.id==='theatres',diameter=mobile&&edge?208:a.span
    const angle=mobile&&a.id==='athens'?58:a.az
    this.look(edge?-9:0,-2,edge?9:0,diameter*Math.max(1.38,(mobile&&a.id==='athens'?1.61:1.81)/aspect),angle,mobile?34:43,animate)
   }
  }else if(view==='model'){
   const s=modelFor(id),span=Math.max(s.w,s.d,s.h*1.2)
   const tall=s.kind==='pharos'||s.kind==='obelisk'||s.kind==='pyramid'
   const fit=mobile?(tall?3.14:Math.max(3.65,2.18/aspect)):Math.max(2.25,2.62/aspect)
   this.look(0,s.h*(tall?.48:.36),0,span*fit,s.kind==='theatre'?141:-27,s.kind==='theatre'?58:tall?75:65,animate)
  }else this.part(id,animate)
  this.dirty=true
 }
 part=(id:string,animate=true)=>{
  const small=this.w<760
  this.camera.clearViewOffset()
  // Leave room for the back button and the bottom sheet on short phones.
  const compact=small&&this.h<810&&!id
  const top=98,bottom=this.h*.64-25
  if(small)this.camera.setViewOffset(this.w,this.h,0,compact?(this.h-top-bottom)/2:this.h*.123,this.w,this.h)
  else this.camera.setViewOffset(this.w,this.h,Math.min(216,this.w*.13),-this.h*.015,this.w,this.h)
  const k=small?1.66:1
  if(id==='head')this.look(.16,1.99,.01,.89*k,-12,86,animate)
  else if(id==='armor')this.look(.17,1.51,.05,1.52*k,0,84,animate)
  else if(id==='cupid')this.look(-.17,.45,-.17,1.92*k,-30,78,animate)
  else{
   const fit=compact?2.19*this.h/(Math.max(90,bottom-top)*2*Math.tan(this.camera.fov*rad/2)):7.04
   this.look(0,1.095,0,small?Math.max(fit,3.15/this.camera.aspect):Math.max(4.58,3.74/this.camera.aspect),3.5,90,animate)
  }
 }
 setPerspective(value:boolean){
  this.perspective=value
  this.dirty=true
 }
 private viewCamera(){
  const cam=this.camera
  if(this.current.view!=='statue'||this.perspective)return cam
  // Both lenses use the same orbit and frame the target plane identically.
  const o=this.parallel,t=this.controls.target
  const h=this.controls.getDistance()*Math.tan(cam.fov*rad/2)
  o.top=h;o.bottom=-h;o.right=h*cam.aspect;o.left=-o.right
  const v=cam.view
  if(v?.enabled)o.setViewOffset(v.fullWidth,v.fullHeight,v.offsetX,v.offsetY,v.width,v.height)
  else o.clearViewOffset()
  // Keep the whole mesh in front of the near plane even at detail magnifications.
  o.position.copy(cam.position).sub(t).setLength(5).add(t)
  o.quaternion.copy(cam.quaternion)
  return o
 }
 action=(a:string)=>{
  const c=this.controls
  if(a==='home'){this.home();return}
  if(a==='wide'){this.look(-160,2,65,5320,0,12);return}
  if(a==='light'){this.lightSide*=-1;this.lighting();return}
  if(a==='in'||a==='out'){
   this.flight=undefined
   this.camera.position.sub(c.target).multiplyScalar(a==='in'?.73:1/.73).add(c.target)
   c.update();this.dirty=true;return
  }
  const t=c.target
  this.look(t.x,t.y,t.z,c.getDistance(),a==='north'?0:c.getAzimuthalAngle()/rad,a==='tilt'?(c.getPolarAngle()>.35?1:48):c.getPolarAngle()/rad)
 }
 private pick=(e:MouseEvent)=>{
  const {view,id}=this.current
  if(view!=='rome'&&view!=='district')return
  const pick=view==='rome'?this.rome?.pick:this.areas.get(areaFor(id)!.id)?.pick
  if(!this.ready||!pick||Math.hypot(e.clientX-this.down[0],e.clientY-this.down[1])>5)return
  this.ray.setFromCamera(new T.Vector2(2*e.clientX/this.w-1,1-2*e.clientY/this.h),this.camera)
  const hit=this.ray.intersectObjects(pick,false)
  if(hit.length)go(view,hit[0].object.userData.id)
 }
 private locate(){
  const {view,id:active}=this.current
  const id=view==='district'&&!featureFor(active)?'':active
  const c=this.controls,dist=c.getDistance(),w=this.w,h=this.h,small=w<760
  const compass=document.getElementById('rose')
  if(compass)compass.style.transform='rotate('+c.getAzimuthalAngle()+'rad)'
  const boxes:number[][]=[],point=new V()
  if(view==='rome'||view==='district')boxes.push([0,0,small?203:245,small?114:173])
  if(!id)boxes.push([w-(small?61:94),h-(small?310:368),w,h])
  const isMap=view==='world'
  for(const el of this.labels){
   const {pin='',x,z,y,level,kind}=el.dataset
   const rank=Number(level)
   const current=pin===id
   const area=kind==='area',dot=kind==='dot'
   const hidden=(!this.layers.names&&!dot)||(dot&&!this.layers.dots)
   const limit=isMap?[140,small?28:48,small?12:23,8]:view==='district'?[2000,2000,2000,2000]:[5800,1170,510,245]
   if(!current&&(hidden||(!area&&!dot&&dist>limit[rank])||(area&&(dist<24||id||small&&rank<2)))){
    el.style.visibility='hidden';continue
   }
   point.set(Number(x),Number(y),Number(z)).project(this.camera)
   const px=Math.round((point.x+1)*w/2),py=Math.round((1-point.y)*h/2)
   if(point.z>1||point.z< -1||px<5||py<52||px>w-5||py>h-36){
    el.style.visibility='hidden';continue
   }
   const half=area?el.offsetWidth*.45:dot?6:el.offsetWidth*.5+4
   const top=area?py-11:dot?py-5:py-el.offsetHeight+7
   const bottom=py+(area?11:dot?5:9)
   if(!current&&(id&&(small?bottom>h*.53:px+half>w-Math.max(322,w*.29))||!dot&&(px-half<0||px+half>w||top<(small?65:80)||bottom>h-(small?114:72))||
     boxes.some(([x1,y1,x2,y2])=>px+half>x1&&px-half<x2&&bottom>y1&&top<y2))){
    el.style.visibility='hidden';continue
   }
   el.style.visibility='visible'
   el.style.left=px+'px';el.style.top=py+'px'
   boxes.push([px-half,top-3,px+half,bottom+3])
  }
 }
 private loop=()=>{
  this.frame=requestAnimationFrame(this.loop)
  if(!this.ready||document.hidden)return
  const c=this.controls,cam=this.camera,r=this.current
  if(this.flight){
   const {a,b,c:end,d,at,ms}=this.flight,u=clamp((performance.now()-at)/ms,0,1)
   const t=u*u*(3-2*u)
   cam.position.lerpVectors(a,end,t);c.target.lerpVectors(b,d,t)
   if(u===1)this.flight=undefined
   this.dirty=true
  }
  if(r.view==='district'){
   const center=c.target.clone(),bound=areaFor(r.id)!.span*.62
   c.target.x=clamp(center.x,-bound,bound);c.target.z=clamp(center.z,-bound,bound)
   cam.position.add(c.target).sub(center)
  }
  if(r.view==='rome'||r.view==='world'){
   const k=r.view==='rome'?2500:1
   const a=c.target.clone()
   if(k===1){c.target.x=clamp(a.x,-21,21);c.target.z=clamp(a.z,-15,14);c.target.y=0}
   else {c.target.x=clamp(a.x,-2300,2780);c.target.z=clamp(a.z,-2560,2390)}
   cam.position.add(c.target).sub(a)
  }
  c.update()
  if(!this.dirty)return
  this.dirty=false
  if(r.view==='rome'&&this.scene.fog instanceof T.FogExp2){
   const range=c.getDistance()
   this.scene.fog.density=Math.min(.00027,.255/range)
   cam.near=Math.max(.38,range*.014)
   cam.updateProjectionMatrix()
  }
  this.shadow()
  this.renderer.render(this.scene,this.viewCamera())
  this.locate();this.last=performance.now()
 }
 get lastDraw(){return this.last}
}
const absLog=(x:number)=>Math.abs(Math.log(x))
export const mapPos=(c:typeof cities[number])=>({x:xLon(c.lon),z:zLat(c.lat)})
