import * as T from 'three'
import {Batch,building,stone,sand,cream} from './masonry'
import {sites,type Site} from './data'
const {PI,sin,cos,exp,abs,hypot,min,max}=Math
const riverPoints=[[-570,-3560],[-680,-2660],[-906,-1950],[-866,-1600],[-977,-1360],[-1346,-1080],[-1744,-932],[-1845,-678],[-1630,-344],[-1244,-71],[-871,64],[-610,222],[-466,356],[-439,527],[-483,710],[-666,945],[-1135,1169],[-1354,1471],[-1210,1830],[-971,2200],[-922,2940],[-801,3600]]
const line=new T.SplineCurve(riverPoints.map(([x,z])=>new T.Vector2(x,z)))
const path=line.getPoints(177)
function river(x:number,z:number){
 let d=1e10
 for(let i=1;i<path.length;i++){
  const a=path[i-1],p=path[i]
  if(abs(p.y-z)>360)continue
  const u=p.x-a.x,v=p.y-a.y
  const t=max(0,min(1,((x-a.x)*u+(z-a.y)*v)/(u*u+v*v)))
  d=min(d,(a.x+t*u-x)**2+(a.y+t*v-z)**2)
 }
 return Math.sqrt(d)
}
function field(x:number,z:number){
 const rise=(a:number,b:number,w:number,d:number,h:number)=>h*exp(-(((x-a)/w)**2+((z-b)/d)**2))
 const base=rise(235,400,255,190,30)+rise(-199,7,134,155,30)+rise(-233,975,320,288,35)+rise(1011,694,538,354,31)+rise(1094,-275,600,475,33)+rise(601,-923,435,665,36)+rise(140,-880,372,430,20)+rise(-1840,509,340,915,55)+rise(1526,-1518,515,940,32)
 return 2+base+max(0,min(1,(hypot(x,z)-1180)/1200))*(11+5*sin(x*.008)+4*cos(z*.009))
}
const plateaus:Record<string,number>={}
for(const s of sites){
 let y=field(s.x,s.z)
 if(abs(s.x-10)<195&&abs(s.z)<205)y=2
 if(['204','208','209','210','212'].includes(s.id))y=29
 if(s.id==='158')y=30
 if(s.id==='123')y=3
 if(['247','251','182','35','25','26','109','109a','110','110a','32','32a','32b','20','21','175','271','13','18','16','14'].includes(s.id))y=2
 if((s.kind==='bridge'||s.kind==='woodbridge'))y=-2
 plateaus[s.id]=y
}
const footprints=sites.map(s=>{
 const angle=s.angle*PI/180,c=cos(angle),q=sin(angle)
 return {s,c,q,r:hypot(s.w,s.d)*.5+54}
})
function distance(x:number,z:number,f:typeof footprints[number]){
 const u=x-f.s.x,v=z-f.s.z
 return max(abs(u*f.c-v*f.q)-f.s.w*.5,abs(u*f.q+v*f.c)-f.s.d*.5)
}
function terrain(x:number,z:number){
 let y=field(x,z)
 let near=50
 for(const f of footprints){
  if(abs(f.s.x-x)>f.r||abs(f.s.z-z)>f.r||(f.s.kind==='bridge'||f.s.kind==='woodbridge'))continue
  const d=distance(x,z,f)
  if(d<near){
   near=d
   const w=max(0,min(1,(d-5)/42))
   y=plateaus[f.s.id]*(1-w)+field(x,z)*w
   if(d<=0)break
  }
 }
 if(x < -287){
  const d=river(x,z),width=54+23*exp(-(((z-220)/158)**2))
  const u=(x+606)*.81+(z-226)*.586,v=(z-226)*.81-(x+606)*.586
  const island=1-hypot(u/143,v/43)
  y=min(y,2+min(0,(d-width-5)*.73))
  if(island>-.6)y=max(y,min(2,2+island*22))
 }
 return y-.08
}
export function elevation(s:Site){return plateaus[s.id]??0}
export function architectureMaterial(){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide})
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vStone;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vStone=position;')
  shader.fragmentShader=`varying vec3 vStone;
  float hsh(vec2 p){return fract(sin(dot(mod(p,1000.),vec2(91.12,53.871)))*4281.48);}
  float noise2(vec2 st){
    vec2 f=fract(st),i=floor(st);
    f=f*f*(3.-2.*f);
    return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+vec2(1,1)),f.x),f.y);
  }
  `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 nm=abs(normalize(cross(dFdx(vStone),dFdy(vStone))));
   vec2 st=nm.y>0.74 ? vStone.xz : vec2(nm.x>nm.z?vStone.z:vStone.x,vStone.y);
   bool isRoof=diffuseColor.r>diffuseColor.g*2.01 && nm.y>.69;
   vec2 uv=st*(isRoof?vec2(3.8,2.4):vec2(.89,1.8));
   if(!isRoof) uv.x+=.5*mod(floor(uv.y),2.);
   vec2 f=abs(fract(uv)-.5);
   float fade=1.-smoothstep(.1,1.1,length(fwidth(st)));
   float tone=1.+(.16*noise2(st*3.)+.09*noise2(st*12.)-.128)*fade;
   tone+=.084*(noise2(st*.54)-.5);
   float mortar=nm.y>.75?.88:.37;
   tone+=fade*mortar*((hsh(floor(uv))-.5)*.10-.16*smoothstep(.46,.5,max(f.x,f.y)));
   tone*=.91+smoothstep(-.4,2.5,vStone.y)*.09;
   if(isRoof)tone+=.15*fade*sin(uv.x*6.2832);
   diffuseColor.rgb*=tone;
  `)
 }
 return m
}
export function makeMonument(s:Site,material:T.Material){
 const mesh=new T.Mesh(building(s),material)
 mesh.position.set(s.x,elevation(s),s.z);mesh.rotation.y=s.angle*PI/180
 mesh.castShadow=mesh.receiveShadow=true;mesh.userData.id=s.id
 mesh.name=s.cn;return mesh
}
// Generalized circulation corridors, part of the optional context layer.
const streetsRaw=[
 [[-410,206],[-342,265],[-301,349],[-311,470],[-329,541],[-298,735],[-333,1815],[-485,2400]],
 [[-167,-215],[-258,-403],[-332,-591],[-383,-831],[-445,-1180],[-596,-1870],[-720,-2710]],
 [[-32,-7],[-61,-95],[-57,-162],[-94,-215],[-166,-215],[-344,-165],[-431,-74],[-490,7]],
 [[90,75],[139,86],[186,97],[242,113],[332,165],[480,232],[659,313],[854,368],[1345,408],[2046,338]],
 [[97,51],[108,-1],[151,-57],[224,-88],[395,-85],[630,-143],[835,-270],[1103,-328],[1358,-352],[2093,-542]],
 [[-52,85],[-50,184],[-46,262],[-46,339],[-155,466],[-315,482]],
 [[-336,253],[-262,214],[-159,135],[-91,92],[-69,54]],
 [[-84,608],[52,668],[439,936],[489,964],[763,1216],[1094,1630],[1574,2301]],
 [[242,113],[272,274],[439,531],[504,702],[489,964]],
 [[-449,90],[-382,99],[-345,171],[-342,265]],
 [[-215,-236],[-413,-201],[-556,-233],[-634,-223],[-743,-199],[-1020,-246],[-1250,-310]],
 [[-69,54],[-10,40],[80,80],[105,82]],
 [[-472,-545],[-217,-470],[23,-438],[142,-405],[292,-461],[525,-529],[907,-615],[1329,-1074]]
]
const streetPaths=streetsRaw.map(path=>new T.SplineCurve(path.map(([x,z])=>new T.Vector2(x,z))).getPoints(90))
function onRoad(x:number,z:number,w=22){
 for(const road of streetPaths)for(const p of road)if(abs(p.x-x)<w&&abs(p.y-z)<w)return true
 return false
}
function roadSurface(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=2048
 const ctx=canvas.getContext('2d')!
 ctx.fillStyle='#fff';ctx.fillRect(0,0,2048,2048);ctx.translate(1024,1024);ctx.scale(2048/6800,2048/6800)
 ctx.lineJoin='round'
 for(const road of streetPaths){
  ctx.beginPath();for(const pt of road)ctx.lineTo(pt.x,pt.y)
  ctx.lineWidth=12;ctx.strokeStyle='#d1cfca';ctx.stroke()
  ctx.lineWidth=8;ctx.strokeStyle='#959a9b';ctx.stroke()
 }
 const map=new T.CanvasTexture(canvas);map.anisotropy=4
 return map
}
export function buildRome(){
 const group=new T.Group(),fabric=new T.Group()
 const material=architectureMaterial()
 let seed=18014
 function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 const terrainGeom=new T.PlaneGeometry(6800,6800,620,620).rotateX(-PI/2)
 const pos=terrainGeom.getAttribute('position'),color=[]
 const grass=new T.Color(0x77805a),soil=new T.Color(0xb7a280),col=new T.Color()
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),y=terrain(x,z)
  pos.setY(i,y)
  const r=hypot(x,z),v=.39+.22*sin(x*.027+z*.018)+.21*cos(x*.013-z*.023)+.24*rand()
  col.copy(grass).lerp(soil,min(1,v*.7+max(0,.85-r/1550))).multiplyScalar(.89+rand()*.19)
  color.push(col.r,col.g,col.b)
 }
 terrainGeom.setAttribute('color',new T.Float32BufferAttribute(color,3));terrainGeom.computeVertexNormals()
 const baseMat=architectureMaterial()
 const streets=roadSurface()
 baseMat.map=streets
 const land=new T.Mesh(terrainGeom,baseMat);land.receiveShadow=true
 group.add(land)
 const water=new T.Mesh(new T.PlaneGeometry(6800,6800).rotateX(-PI/2),new T.MeshStandardMaterial({color:0x477b7b,roughness:.51}))
 water.material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 flow;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nflow=position.xz;')
  shader.fragmentShader='varying vec2 flow;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float wave=sin(flow.x*.83+sin(flow.y*.63)+sin(flow.y*.21));
    wave+=sin(flow.x*3.34+flow.y*2.8+sin(flow.x*.83)*2.)*.34;
    diffuseColor.rgb*=1.+wave*.062+pow(max(wave,0.),6.)*.06;
   `)
 }
 water.position.y=-3;water.receiveShadow=true;group.add(water)
 const pick=sites.map(s=>makeMonument(s,material));group.add(...pick)
 const b=new Batch()
 for(const s of sites){
  if((s.kind==='bridge'||s.kind==='woodbridge')||s.kind==='circus'||s.kind==='pool'||s.id==='251')continue
  b.at(s.x,elevation(s),s.z,s.angle*PI/180,()=>{
   if(['tomb','round'].includes(s.kind))b.cyl(0,-4,0,s.w/2+.38,4,s.w/2+.38,sand,40)
   else b.box(0,-6.03,0,s.w+1.1,6,s.d+1.1,0xbba68a)
  })
 }
 const plinths=new T.Mesh(b.geometry(),material);plinths.receiveShadow=true;group.add(plinths)
 // A separate, switchable layer shows urban density. No invented addresses.
 const roofs=[0x904830,0xa4593b,0xb36445,0x89472e,0xb9704e,0x94563b,0xb56542,0x84462c]
 const wall=[stone,0xd3b897,0xc6a075,0xe4c59c,0xbfa78b,0xd2bb9d]
 const skyMat=architectureMaterial()
 const tint=()=>wall[Math.floor(rand()*wall.length)]
 const roof=()=>roofs[Math.floor(rand()*roofs.length)]
 // Different orientations in the river plain and the hill districts.
 const districts=(x:number,z:number)=>x< -466&&z<50?-0.13:x< -320&&z>0?.38:z>405?.66:x>330&&z< -170?.25:-.58
 function wing(m:Batch,w:number,d:number,h:number,detail:boolean){
  const v=tint(),c=roof()
  m.box(0,-4,0,w,h+4,d,v)
  const X=w*.528,Z=d*.522,peak=h+w*.215
  for(const side of [-1,1]){
   m.face(c,[X*side,h,Z],[X*side,h,-Z],[0,peak,-Z],[0,peak,Z])
   m.face(v,[-X,h,side*Z],[X,h,side*Z],[0,peak,side*Z])
   if(!detail)continue
   m.face(0x734633,[X*side,h,Z],[X*side,h,-Z],[X*side,h-.36,-Z],[X*side,h-.36,Z])
   const n=Math.max(2,Math.floor(d/4))
   for(let j=0;j<n;j++){
    const l=d*((j+.5)/n-.5),lo=h-2.6,hi=h-1,x=side*(w*.5+.02)
    m.face(0x54372a,[x,lo,l-.63],[x,hi,l-.63],[x,hi,l+.63],[x,lo,l+.63])
    if(h>9&&j%2===0)m.face(0x5e4033,[x,.01,l-1.12],[x,2.75,l-1.12],[x,2.75,l+1.12],[x,.01,l+1.12])
   }
   const z=side*(d*.5+.02)
   for(const j of [-1,1]){
    const l=j*w*.217,hi=h-1.1
    m.face(0x5b3c2e,[l-.56,hi-1.48,z],[l+.56,hi-1.48,z],[l+.56,hi,z],[l-.56,hi,z])
   }
   m.face(0x513827,[-.94,0,z],[.94,0,z],[.94,2.72,z],[-.94,2.72,z])
  }
 }
 for(const angle of [-.58,.38,.66,.25,-.13]){
  const co=cos(angle),si=sin(angle)
  for(let a=-4;a<4;a++)for(let k=-4;k<4;k++){
   const m=new Batch()
   for(let i=0;i<10;i++)for(let j=0;j<10;j++){
    const u=(a*10+i)*41+rand()*3,v=(k*10+j)*34+rand()*3
    const x=u*co+v*si,z=v*co-u*si,r=hypot(x,z)
    if(districts(x,z)!==angle||r>1720||x< -1550||r>1420&&rand()<.45||x< -280&&river(x,z)<80)continue
    let near=100
    for(const f of footprints)if(abs(x-f.s.x)<f.r&&abs(z-f.s.z)<f.r)near=min(near,distance(x,z,f))
    if(near<10)continue
    const y=terrain(x,z)
    const outskirts=r>1170||z< -750&&x<0||x<-580&&z>500||x>1150||y>27
    const park=near<26||rand()<(outskirts?.54:.072)||onRoad(x,z)
    if(park){
     if(rand()<(outskirts?.49:.28)||near<15||onRoad(x,z,10))continue
     for(let l=0;l<2+rand()*3;l++){
      const dx=x+rand()*16-8,dz=z+rand()*16-8
      m.tree(dx,terrain(dx,dz)-.41,dz,7+rand()*9,rand()<.47)
     }
     continue
    }
    m.at(x,y,z,angle,()=>{
     const w=31+rand()*5,d=23+rand()*5,h=outskirts?4+rand()*4:5+rand()*8
     if(r>1090){
      wing(m,13+rand()*9,d,h,false)
      return
     }
     const a=7+rand()*4,b=7+rand()*4,j=rand(),front=rand()<.83
     m.at((a-w)*.5,0,0,0,()=>wing(m,a,d,h,r<910))
     m.at((w-b)*.5,0,0,0,()=>wing(m,b,d,h*(.65+rand()*.5),r<910))
     const gap=w-a-b
     if(front)m.at((a-b)*.5,0,d/2-3.7,PI/2,()=>wing(m,7.6,gap,h*.82,r<790))
     if(j>.35)m.at((a-b)*.5,0,-d/2+3.6,PI/2,()=>wing(m,7.6,gap,h*.87,r<790))
     if(j>.77)m.tree(0,0,0,h+3,true)
    })
   }
   if(m.p.length){const blocks=new T.Mesh(m.geometry(),skyMat);blocks.castShadow=blocks.receiveShadow=true;fabric.add(blocks)}
  }
 }
 group.add(fabric)
 return {group,fabric,pick,baseMat,streets}
}
export function exhibit(s:Site){
 const group=new T.Group(),material=architectureMaterial()
 const m=makeMonument(s,material)
 m.position.set(0,0,0);m.rotation.y=0
 const p=new Batch(),w=s.id==='109'?148:s.w+max(6,s.w*.23),d=s.d+max(6,s.d*.29)
 if(s.kind==='pharos')p.cyl(0,-3,0,46,3,45,sand,64)
 else if((s.kind==='bridge'||s.kind==='woodbridge'))p.box(0,-9,0,w*2,1,d,0x537879)
 else {p.box(0,-1.3,0,w,1.11,d,sand);p.box(0,-.23,0,w+.15,.23,d+.15,cream)}
 const plinth=new T.Mesh(p.geometry(),material);plinth.receiveShadow=true
 group.add(m,plinth)
 const components:Record<string,string[]>={'109':['109a'],'110':['110a'],'32':['32a','32b'],'20':['21'],'247':['251']}
 for(const id of components[s.id]??[]){
  const local=sites.find(c=>c.id===id)!
  const obj=makeMonument(local,material)
  obj.position.set(local.x-s.x,0,local.z-s.z).applyAxisAngle(new T.Vector3(0,1,0),-s.angle*PI/180)
  obj.rotation.y-=s.angle*PI/180
  group.add(obj)
 }
 return group
}
