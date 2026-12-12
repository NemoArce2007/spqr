import * as T from 'three'
import {Batch,building,cream,stone,dark,wood,sand} from './masonry'
import {cities,asSite} from './data'
import {architectureMaterial} from './rome'
import type {District,Feature} from './districts'

const {PI,cos,sin,hypot}=Math
const tau=2*PI,rad=PI/180
type Point=[number,number]
type Vertex=[number,number,number]
const rock=0xb19873,marble=0xece3d1,tuff=0xaca08e
function platform(b:Batch,w:number,d:number,h:number,n=3){
 for(let i=0;i<n;i++)b.box(0,i*h/n,0,w+.45*(n-i-1),h/n,d+.45*(n-i-1),i===n-1?cream:stone)
}
function architrave(b:Batch,w:number,d:number,y:number,h:number){
 b.box(0,y,0,w,.4*h,d,marble,true)
 b.box(0,y+.4*h,0,w+.14,.09*h,d+.14,cream)
 b.box(0,y+.49*h,0,w-.05,.39*h,d-.05,stone)
 b.box(0,y+.88*h,0,w+.34,.12*h,d+.34,cream,true)
}
function portico(b:Batch,n:number,w:number,z:number,y:number,h:number,r:number,doric=false){
 for(let i=0;i<n;i++)b.column((i/(n-1)-.5)*w,z,y,h,r,doric)
}
function athens(b:Batch,id:string){
 switch(id){
 case 'roma-augustus':
  b.box(0,0,0,10.4,.35,10.4,stone)
  for(let j=0;j<3;j++)b.cyl(0,.35+j*.21,0,4.72-j*.21,.21,4.72-j*.21,marble,64)
  for(let i=0;i<9;i++)b.at(0,0,0,tau*i/9,()=>b.column(0,3.79,.98,4.35,.238))
  b.cyl(0,5.33,0,4.22,.48,4.22,cream,64)
  b.cyl(0,5.81,0,4.24,.36,4.24,stone,64)
  b.cyl(0,6.17,0,4.41,.19,4.55,cream,64)
  b.cyl(0,6.36,0,4.57,1.21,0,marble,64)
  break
 case 'athena-nike':
  b.box(0,-5.8,0,11,5.8,13,stone)
  platform(b,5.64,8.27,.63)
  b.box(0,.63,0,5.34,4,4.03,stone)
  b.box(0,.63,2.04,1.92,3.51,.04,dark)
  for(const k of [-1,1])portico(b,4,4.93,k*3.83,.63,4,.255)
  architrave(b,5.64,8.27,4.63,1.08);b.roof(5.91,8.59,5.76,.82,marble)
  break
 case 'agrippa-athens':
  b.box(0,-4.5,0,5.9,4.5,5.6,rock)
  platform(b,4.89,4.53,.86)
  b.box(0,.86,0,4.38,.35,4.12,cream)
  for(let i=0;i<16;i++)b.box(0,1.21+.455*i,0,3.9-.022*i,.455,3.65-.022*i,i%2?0x878989:0x95999a)
  b.box(0,8.49,0,3.91,.39,3.62,marble)
  b.box(0,8.88,0,4.31,.41,4.02,cream)
  b.box(0,9.29,0,4.04,.21,3.76,stone)
  break
 case 'propylaia':
  b.box(0,-.27,0,18.76,.27,25.46,stone)
  platform(b,18.2,25,.95)
  for(const k of [-1,1]){
   b.box(k*8.63,.95,0,.88,8.5,18,stone)
   for(const i of [-1,1])for(let j=0;j<3;j++)b.column(k*[2.24,5.3,8][j],i*11.67,.95,8.5,.776,true)
   for(let i=0;i<3;i++)b.column(k*2.7,-8.5+i*4.6,.95,8.5,.48)
  }
  for(const k of [-1,1]){
   for(const [x,w] of [[2.34,1.06],[5.56,.99],[8.11,.92]])b.box(x*k,.95,4.3,w,8.5,1.09,stone)
   b.box(4*k,6.2,4.3,2.6,3.25,1.1,stone)
   b.box(7*k,5.3,4.3,2,4.15,1.1,stone)
  }
  b.box(0,8.1,4.3,17.6,1.35,1.1,stone)
  architrave(b,18.15,25.18,9.45,1.77);b.roof(18.37,25.43,11.3,2.5,marble)
  // The porticoes of the two wings look inward. Only the north one has a rear hall.
  for(const k of [-1,1])b.at(k===1?17:-13,0,-11.65,k===1?-PI/2:PI/2,()=>{
   const d=k===1?15:7
   b.box(0,-.25,0,11.83,.25,d+.45,stone)
   platform(b,11.4,d,.72)
   portico(b,3,9.56,d/2-.8,.72,5.5,.61,true)
   if(k===1){b.box(0,.72,-2,11.3,5.5,10.93,stone);b.box(0,.72,3.55,2,4,.08,dark)}
   else b.box(0,.72,-3,11.2,5.5,.59,stone)
   architrave(b,11.6,d,6.22,1.29);b.roof(11.76,d+.32,7.55,1.51,marble)
  })
  break
 case 'erechtheion':
  // Local +x is north. Lower west cella, east porch, north porch and caryatid porch.
  b.box(0,-3.3,-1.84,11.6,3.3,18.75,stone)
  platform(b,11.63,22.7,.57)
  b.box(0,.57,-1.83,11.27,6.59,17.6,stone)
  b.box(0,.57,7.01,2.46,4.59,.1,dark)
  for(const k of [-1,1])b.box(k*3.59,2.05,7.01,1.25,2.83,.11,dark)
  portico(b,6,10.55,10.75,.57,6.59,.3)
  portico(b,6,9.85,-10.89,1.55,5.61,.31)
  b.box(0,.57,-10.96,11.5,.98,.6,cream)
  architrave(b,11.68,22.69,7.16,1.54);b.roof(11.89,23,8.74,1.53,marble)
  b.at(9.83,-3,-6.52,PI/2,()=>{
   platform(b,10.72,8.25,.57)
   portico(b,4,9.39,3.24,.57,7.64,.41)
   for(const k of [-1,1])b.column(4.695*k,.17,.57,7.64,.41)
   b.box(0,.57,-3.99,2.5,5.54,.1,dark)
   architrave(b,10.72,8.27,8.21,1.68)
   b.roof(10.93,8.48,9.93,1.25,marble)
  })
  b.at(-7.65,0,-6.86,-PI/2,()=>{
   b.box(0,0,0,5.51,1.93,4.11,stone)
   b.box(0,1.93,0,5.76,.27,4.37,cream)
   for(const [x,z] of [[-2.31,1.56],[-.77,1.56],[.77,1.56],[2.31,1.56],[-2.31,-1.31],[2.31,-1.31]]){
    b.box(x,2.2,z,.8,.11,.85,cream)
    b.cyl(x,2.31,z,.37,1.28,.237,marble,18)
    for(let i=0;i<14;i++)b.cyl(x+.31*cos(i*tau/14),2.31,z+.31*sin(i*tau/14),.055,1,.023,stone,6,false)
    b.cyl(x,3.59,z,.247,.39,.335,cream,14)
    b.cyl(x,3.98,z,.334,.09,.148,marble)
    b.cyl(x,4.07,z,.165,.31,.17,cream)
    b.cyl(x,4.38,z,.243,.14,.31,stone)
   }
   architrave(b,5.59,4.33,4.52,.85)
  })
  break
 case 'chalkotheke':
  b.box(0,-3.35,0,40.91,3.35,16.6,stone)
  platform(b,40.7,16.3,.43,2)
  b.box(0,.43,2.28,40.1,5.77,11.17,stone)
  for(const k of [-1,1])b.box(k*10,.42,-3.34,3,4.5,.06,wood)
  portico(b,15,38.8,-7.45,.43,5.77,.43,true)
  architrave(b,40.6,16.3,6.2,1)
  b.at(0,0,0,PI/2,()=>b.roof(16.6,40.9,7.25,2.1,marble))
 }
}

function gallery(b:Batch,x:number,z:number,angle:number,length:number,d:number,n:number,h:number,doric=true,openEnds=false){
 // The open colonnade faces +Z.
 b.at(x,0,z,angle,()=>{
  b.box(0,0,0,length,.31,d,stone)
  b.box(0,.31,-d/2+.24,length,h+.74,.64,tuff)
  const span=length-(openEnds?0:d)
  for(let i=0;i<n;i++)b.column(span*(i/(n-1)-.5),d/2-.44,.31,h,h*.076,doric)
  b.box(0,h+.31,d/2-.44,length,.68,.96,stone,true)
  b.at(0,0,0,PI/2,()=>b.roof(d+.34,length-.1,h+1,d*.215))
 })
}
function courtyard(b:Batch,w:number,d:number,depth:number,h:number,cols:number,rows:number){
 b.box(0,-.08,0,w,.15,d,0xccaf81)
 for(const k of [-1,1]){
  gallery(b,0,k*(d-depth)/2,k===1?PI:0,w,depth,cols,h)
  gallery(b,k*(w-depth)/2,0,-k*PI/2,d-depth*2,depth,rows,h,true,true)
 }
}
function theatre(b:Batch,small:boolean){
 const r=small?14:31,levels=small?16:27,ih=small?.9:1.2,h=small?7.3:12.1
 const inner=r*.32,outer=r-.83,n=60
 const point=(a:number,u:number,y:number):Vertex=>[cos(a)*u,y,-sin(a)*u]
 b.at(0,0,small?3:5,0,()=>{
  b.cyl(0,0,0,inner,.17,inner,cream,44)
  if(!small)for(const k of [-1,1]){
   b.box(27.4*k,0,3.56,6.4,7.7,6.95,tuff)
   b.box(27.4*k,7.7,3.56,6.62,.44,7.13,stone)
   b.at(k*26.8,0,9.4,k===1?0:PI,()=>b.arch(7.4,7.55,4.9,tuff))
  }
  for(let i=0;i<n;i++){
   const a=PI*i/n,q=PI*(i+1)/n
   for(let j=0;j<levels;j++){
    const r1=inner+(outer-inner)*j/levels,r2=inner+(outer-inner)*(j+1)/levels
    const y=ih+(h-ih)*(j+1)/levels
    const c=j===4||j===levels-5?sand:i%12===0?tuff:marble
    b.face(c,point(a,r1,j===0?0:y-(h-ih)/levels),point(q,r1,j===0?0:y-(h-ih)/levels),point(q,r1,y),point(a,r1,y))
    b.face(c,point(a,r1,y),point(q,r1,y),point(q,r2,y),point(a,r2,y))
   }
   b.face(rock,point(a,r,0),point(q,r,0),point(q,r,h),point(a,r,h))
   if(!small){
    b.face(stone,point(a,r+.07,h-.56),point(q,r+.07,h-.56),point(q,r+.07,h),point(a,r+.07,h))
    if(i%4===1)b.at(r*cos(a),5.77,-r*sin(a),a+PI/2,()=>b.box(0,0,0,1.2,5.77,.55,tuff))
   }
   b.face(stone,point(a,outer,h),point(q,outer,h),point(q,r,h),point(a,r,h))
  }
  for(const k of [-1,1])for(let i=0;i<levels;i++){
   const w=(outer-inner)/levels
   b.box(k*(inner+(i+.5)*w),0,.58,w+.02,ih+(h-ih)*(i+1)/levels,1.17,stone)
  }
  const wall=small?8:16.3,deck=small?6:11
  b.box(0,0,wall-deck/2,1.79*r,1.23,deck,wood)
  b.box(0,0,wall,r*1.9,h*.9,3.25,stone)
  for(let i=-1;i<=1;i++){
   b.box(i*r*.51,1.23,wall-1.64,small?1.6:3,h*.4,.1,dark)
   for(const k of [-1,1])b.column(i*r*.51+k*r*.12,wall-2.56,1.23,.58*h,h*.044)
   b.box(i*r*.51,1.23+.58*h,wall-2.48,.33*r,.61,1.48,cream)
  }
  b.at(0,0,wall,PI/2,()=>b.roof(5.9,1.94*r,h*.9,.98))
 })
 if(small){
  for(const k of [-1,1]){
   b.box(14.82*k,0,0,1.46,11.62,30,0xb08d65)
   b.box(0,0,14.43*k,30,11.62,1.28,0xc9ad84)
   for(let i=-3;i<=3;i++){
    b.box(k*15.55,8.1,i*3.95,.07,2,1.55,dark)
    b.box(i*3.95,8.1,k*15.09,1.55,2,.09,dark)
   }
  }
  for(const k of [-1,0,1])b.box(k*7,.01,15.13,3,4.7,.12,dark)
  b.roof(31.52,30.94,11.64,4.45)
 }
}
function pompeii(b:Batch,id:string){
 switch(id){
 case 'palaestra':
  for(const k of [-1,1])gallery(b,0,k*66,k>0?PI:0,107,9,35,4.55,false)
  gallery(b,-49,0,PI/2,123,9,48,4.55,false,true)
  for(let i=0;i<=5;i++){
   const z=-61.5+i*20.5
   b.box(53,0,z,1.05,5.9,17.3,tuff)
   if(i<5)b.at(53,0,z+10.25,PI/2,()=>b.arch(4.1,5.9,1.05,tuff))
  }
  b.box(53,5.85,0,1.28,.31,124,stone)
  b.box(1,0,0,37,.35,25,marble)
  b.box(1,.35,0,35,.03,23,0x479c9e)
  for(const k of [-1,1])b.stair(k*14,.39,-11.6,4,.27,2,4)
  // The tree rows indicate the three planted edges, not individual ancient specimens.
  for(const k of [-1,1])for(let j=0;j<11;j++)b.tree(-36+8*j,0,k*52,8+.92*cos(j*43+k),true)
  for(let j=0;j<11;j++)b.tree(-36,0,-44+j*8.8,9+.76*sin(j*37),true)
  break
 case 'nocera':
  b.arch(7.7,8.3,8)
  for(const k of [-1,1]){
   b.box(k*6,0,2,4.4,8.72,14,stone)
   b.box(k*6,8.72,2,4.82,.3,14.39,cream)
  }
  break
 case 'teatro-grande':theatre(b,false);break
 case 'odeon':theatre(b,true);break
 case 'quadriporticus':courtyard(b,56,68,6.3,4.61,18,19);break
 case 'samnite':courtyard(b,27,22,3.64,3.31,9,6);b.box(-7,.1,0,2,1.35,4,tuff);break
 case 'doric':platform(b,14.6,28.5,1.22,4)
  for(const k of [-1,1]){
   b.box(0,1.22,k*9.1,8.34,.23,.81,tuff)
   b.box(k*3.78,1.22,0,.78,.23,18.2,tuff)
  }
  break
 case 'triangular':
  // Axis along the eastern edge. The west colonnade follows the oblique boundary.
  gallery(b,15.5,46,-PI/2,129,4.9,49,3.84)
  gallery(b,-22.8,17.1,PI*.28,76,4.68,31,3.84)
  b.at(3,0,-17,0,()=>{
   platform(b,15.54,7.4,.54)
   for(const k of [-1,1])portico(b,6,14,k*3.18,.54,4.34,.362)
   architrave(b,15.71,7.57,4.88,.94);b.roof(16,7.8,5.91,1.62)
  })
 }
}

function slab(b:Batch,path:Point[],y:number,base:number,col:number,edge:number){
 const contour=path.map(([x,z])=>new T.Vector2(x,z))
 const at=(i:number,H:number):Vertex=>[path[i][0],H,path[i][1]]
 for(const [i,j,k] of T.ShapeUtils.triangulateShape(contour,[]))b.face(col,at(i,y),at(k,y),at(j,y))
 for(let i=0;i<path.length;i++){
  const j=(i+1)%path.length
  b.face(edge,at(i,base),at(j,base),at(j,y),at(i,y))
 }
}
function acropolis(b:Batch){
 const south:Point[]=[[-145,16],[-141,34],[-104,34],[-78,46],[-32,66],[38,66],[97,53],[145,44],[158,12],[154,-9],[133,-23],[94,-54],[51,-62],[21,-64],[-26,-69],[-69,-60],[-102,-50],[-123,-35],[-139,-22],[-148,-7],[-154,13]]
 const outline:Point[]=[]
 for(let i=0;i<south.length;i++){
  const [x,z]=south[i],[xx,zz]=south[(i+1)%south.length],n=Math.ceil(hypot(xx-x,zz-z)/3)
  for(let j=0;j<n;j++)outline.push([x+(xx-x)*j/n,z+(zz-z)*j/n])
 }
 // Irregular rock strata below the retaining walls.
 const layers:Vertex[][]=[]
 for(let j=0;j<9;j++){
  const row:Vertex[]=[]
  for(let i=0;i<outline.length;i++){
   const [x,z]=outline[i]
   const strength=sin(PI*j/8)
   const rough=3.5*sin(x*.126+z*.083+j*.27)+2*cos(z*.32-x*.29+j*.18)+1.27*sin(i*17.66+j*94.1)
   const ledge=(1-j/8)*8+strength*rough
   row.push([x*(1+ledge*.008),-34+j*2.51+strength*1.26*cos(i*59+j*26),z*(1+ledge*.017)])
  }
  layers.push(row)
 }
 const tones=[0xaa9479,0xad9881,0xa79076,0xab977b,0x9e8e79]
 for(let j=0;j<layers.length-1;j++)for(let i=0;i<outline.length;i++){
  const k=(i+1)%outline.length,a=layers[j],c=layers[j+1]
  b.face(tones[(j*7+i)%5],a[i],a[k],c[k])
  b.face(tones[(j+i*4)%5],a[i],c[k],c[i])
 }
 slab(b,south,-10,-18,rock,0xb6a183)
 slab(b,[[-145,17],[-139,33],[-104,33],[-78,45],[-32,65],[37,65],[97,52],[144,43],[157,12],[153,-9],[132,-22],[94,-53],[51,-61],[20,-63],[-26,-68],[-69,-59],[-101,-49],[-123,-34],[-134,-22],[-134,5]],-5.07,-10,0xc5ad8b,stone)
 slab(b,[[-93,34],[-39,60],[-31,63],[36,63],[142,42],[153,11],[151,-8],[95,-50],[29,-60],[-30,-64],[-91,-49]],-1.87,-5.08,0xd0ba97,stone)
 slab(b,[[-75,25],[-32,30],[-25,61],[35,61],[112,46],[140,40],[150,7],[120,-24],[83,-53],[8,-57],[7,-21],[-27,-20],[-60,-29],[-75,-26]],-.07,-1.88,0xd3bf9f,stone)
 b.box(-4,-1.87,-32,25,1.52,16,stone)
 b.at(-12,-1.87,-33,.09,()=>b.box(0,-1.6,-12.2,16,1.62,9,rock))
 b.at(-93,-5.05,1,-PI*.5,()=>b.stair(0,0,0,14,3.19,5.8,18))
 b.at(-75,-1.86,1,-PI*.5,()=>b.stair(0,0,0,17,1.8,4.8,10))
 // Broad approach from the west, without the later Roman stairway.
 b.face(sand,[-153,-9.9,4],[-132,-5,2],[-127,-5,17],[-149,-9.9,18])
}
function land(d:District){
 const b=new Batch()
 if(d.id==='athens')acropolis(b)
 else if(d.id==='pompeii'){
  slab(b,[[-153,-87],[112,-87],[132,-45],[134,52],[109,85],[-134,98],[-153,95]],-.06,-6,0xb69970,rock)
  b.box(-65,-.06,-3,106,.07,140,0xb59e6c)
  b.box(-132,-.04,3,8,.04,178,0x958574)
  b.box(0,-.05,0,9,.05,143,0xaa9780)
  b.box(-15,-.03,-79,227,.042,6,0x998c7a)
  b.at(-6,0,82,.02,()=>{
   b.box(0,0,0,236,5.8,4.1,tuff)
   for(const k of [-1,1])b.box(0,5.8,k*1.62,236,.95,.68,stone)
  })
 }else{
  slab(b,[[-69,-85],[75,-85],[75,89],[-29,89],[-48,66],[-96,19],[-117,-13]],-.025,-7,0xc3a782,rock)
  // A sloping terrace meets the rear of the cavea. Keep the inner orchestra open.
  const upper:Point[]=[[-67,-82],[38,-82],[38,-19]]
  for(let i=0;i<=44;i++){
   const t=i*PI/44
   upper.push([30.95*cos(t),-19-30.95*sin(t)])
  }
  upper.push([-37.6,-19],[-37.6,62],[-47,62],[-91,18],[-113,-13])
  slab(b,upper,5.98,-.09,0xc7b089,tuff)
  b.stair(35,0,-19,5.7,6,14,32)
  b.box(0,-.022,6,63,.045,9,sand)
  b.box(34,-.02,-24,4.57,.07,75,0xa9957f)
  b.stair(-34.65,0,-19,5.45,6,12,32)
 }
 return b.geometry()
}
function feature(p:Feature,d:District){
 if(p.model)return building(asSite(cities.find(c=>c.id===p.model)!))
 const b=new Batch()
 if(d.id==='athens')athens(b,p.id)
 else pompeii(b,p.id)
 return b.geometry()
}
export function buildDistrict(d:District){
 const group=new T.Group(),material=architectureMaterial()
 const ground=new T.Mesh(land(d),material)
 ground.rotation.y=d.angle*rad
 ground.castShadow=ground.receiveShadow=true
 group.add(ground)
 const pick=d.items.map(p=>{
  const object=new T.Mesh(feature(p,d),material)
  object.castShadow=object.receiveShadow=true
  object.position.set(p.x,p.y,p.z);object.rotation.y=p.angle*rad
  object.name=p.cn;object.userData.id=p.id
  group.add(object)
  return object
 })
 return {group,pick}
}
