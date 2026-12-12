import * as T from 'three'
import type {Site} from './data'
export const stone=0xe1cfb2, cream=0xf5e6c8, sand=0xb79975, tile=0xa25132, terra=0xbd6a43, dark=0x48332a, wood=0x6e4630, bronze=0x986733
const {PI,sin,cos,ceil,min}=Math
type V=[number,number,number]
const ccache=new Map<number,T.Color>()
// One indexed mesh per monument. Local +Z is the entrance. Units are metres.
export class Batch {
 p:number[]=[];col:number[]=[];idx:number[]=[]
 x=0;y=0;z=0;c=1;s=0
 at(x:number,y:number,z:number,angle:number,work:()=>void){
  const {x:a,y:b,z:d,c,s}=this
  this.x+=x*c+z*s;this.z+=z*c-x*s;this.y+=y
  this.c=c*cos(angle)-s*sin(angle);this.s=s*cos(angle)+c*sin(angle)
  work()
  this.x=a;this.y=b;this.z=d;this.c=c;this.s=s
 }
 face(color:number,...vs:V[]){
  const i=this.p.length/3
  let value=ccache.get(color)
  if(!value){value=new T.Color(color);ccache.set(color,value)}
  for(const [x,y,z] of vs){
   this.p.push(this.x+x*this.c+z*this.s,this.y+y,this.z+z*this.c-x*this.s)
   this.col.push(value.r,value.g,value.b)
  }
  this.idx.push(i,i+1,i+2)
  if(vs.length===4)this.idx.push(i,i+2,i+3)
 }
 box(x:number,y:number,z:number,w:number,h:number,d:number,color=stone,floor=false){
  const l=x-w/2,r=x+w/2,b=y,t=y+h,n=z-d/2,f=z+d/2
  this.face(color,[l,b,f],[r,b,f],[r,t,f],[l,t,f])
  this.face(color,[r,b,n],[l,b,n],[l,t,n],[r,t,n])
  this.face(color,[r,b,f],[r,b,n],[r,t,n],[r,t,f])
  this.face(color,[l,b,n],[l,b,f],[l,t,f],[l,t,n])
  this.face(color,[l,t,f],[r,t,f],[r,t,n],[l,t,n])
  if(floor)this.face(color,[l,b,n],[r,b,n],[r,b,f],[l,b,f])
 }
 cyl(x:number,y:number,z:number,r:number,h:number,rt:number,color:number,n=12,cap=true){
  for(let i=0;i<n;i++){
   const a=i*2*PI/n,b=(i+1)*2*PI/n
   const A:V=[x+sin(a)*rt,y+h,z+cos(a)*rt],B:V=[x+sin(b)*rt,y+h,z+cos(b)*rt]
   this.face(color,[x+sin(a)*r,y,z+cos(a)*r],[x+sin(b)*r,y,z+cos(b)*r],B,A)
   if(cap&&rt)this.face(color,A,B,[x,y+h,z])
  }
 }
 roof(w:number,d:number,y:number,h:number,c=tile){
  const x=w*.51,z=d*.51
  this.box(0,y-.22,0,w*1.026,.3,d*1.026,cream,true)
  for(const k of [-1,1]){
   this.face(c,[0,y+h,z],[k*x,y,z],[k*x,y,-z],[0,y+h,-z])
   this.face(stone,[-x,y,k*z],[x,y,k*z],[0,y+h,k*z])
   this.face(cream,[-x,y,k*z],[0,y+h,k*z],[0,y+h+.25,k*z],[-x,y+.25,k*z])
   this.face(cream,[x,y,k*z],[0,y+h,k*z],[0,y+h+.25,k*z],[x,y+.25,k*z])
   for(let i=0;i<ceil(w*1.28);i++){
    const t=i/ceil(w*1.28),q=(i+.145)/ceil(w*1.28)
    this.face(c===tile?0xb26446:0xdbceb7,[k*x*t,y+h*(1-t)+.035,z],[k*x*q,y+h*(1-q)+.035,z],[k*x*q,y+h*(1-q)+.035,-z],[k*x*t,y+h*(1-t)+.035,-z])
   }
  }
  this.box(0,y+h-.055,0,.34,.25,d*1.03,c===tile?terra:cream)
 }
 column(x:number,z:number,y:number,h:number,r:number,doric=false,light=false){
  if(!doric)this.box(x,y,z,2.45*r,h*.045,2.45*r,cream)
  if(!light&&!doric){
   this.cyl(x,y+.042*h,z,r*1.19,.04*h,r,stone,16,false)
   this.cyl(x,y+.073*h,z,r*1.07,h*.022,r*1.08,cream,16)
  }
  if(light)this.cyl(x,y+h*.044,z,r,h*.83,r*.82,cream,9,false)
  else{
   // Slightly tapered fluted shafts, with alternating arrises and channels.
   const n=doric?20:24,lo=y+h*(doric?0:.09),hi=y+h*.88
   const at=(i:number,rr:number,Y:number):V=>[x+sin(i*PI/n)*rr,Y,z+cos(i*PI/n)*rr]
   for(let j=0;j<n*2;j++){
    const a=j%2?r*.978:r,q=j%2?r:r*.978
    this.face(cream,at(j,a,lo),at(j+1,q,lo),at(j+1,q*.83,hi),at(j,a*.83,hi))
   }
  }
  this.cyl(x,y+h*.87,z,r*.87,h*.092,r*(doric?1.21:1.28),stone,light?8:14,false)
  if(!light&&!doric){
   this.cyl(x,y+h*.851,z,r*.94,h*.025,r*.94,cream,16)
   for(let i=0;i<8;i++){
    const a=PI*i/4
    this.face(cream,[x+sin(a-.27)*r*.98,y+.882*h,z+cos(a-.27)*r*.98],[x+sin(a+.27)*r*.98,y+.882*h,z+cos(a+.27)*r*.98],[x+sin(a)*r*1.34,y+.95*h,z+cos(a)*r*1.34])
   }
  }
  if(!light&&!doric)for(const a of [-1,1])for(const q of [-1,1])
   this.cyl(x+a*r*.98,y+h*.925,z+q*r*.98,r*.29,h*.036,r*.34,cream,7,false)
  this.box(x,y+h*.955,z,r*2.67,.045*h,r*2.67,cream,true)
 }
 stair(x:number,y:number,z:number,w:number,h:number,d:number,n:number){
  for(let i=0;i<n;i++)this.box(x,y,z+d*(i+.5)/n,w,h*(n-i)/n,d/n+.003,i%2?stone:cream)
 }
 // A single vaulted opening with a true curved intrados
 arch(w:number,h:number,d:number,c=stone,n=12){
  const r=min(w*.375,h*.54),spring=h-r*1.25
  for(const k of [-1,1]){
   this.box(k*(w*.5+r)/2,0,0,w/2-r,h,d,c)
   this.box(k*(w*.5+r)/2,spring-.09,0,w/2-r+.13,.2,d+.14,cream)
  }
  for(let i=0;i<n;i++){
   const a=PI*i/n,b=PI*(i+1)/n
   const x=r*cos(a),q=r*cos(b),y=spring+r*sin(a),t=spring+r*sin(b)
   for(const k of [-1,1]){
    const z=k*d/2
    this.face(c,[x,y,z],[q,t,z],[q,h,z],[x,h,z])
    this.face(i%2?cream:stone,[x,y,z*1.024],[q,t,z*1.024],[q*1.16,spring+(t-spring)*1.16,z*1.024],[x*1.16,spring+(y-spring)*1.16,z*1.024])
   }
   this.face(sand,[x,y,-d/2],[x,y,d/2],[q,t,d/2],[q,t,-d/2])
  }
  this.box(0,h,0,w+.02,.26,d+.27,cream,true)
 }
 tree(x:number,y:number,z:number,h:number,pine=false){
  this.cyl(x,y,z,h*.034,h*.65,h*.023,wood,5,false)
  if(pine){
   this.cyl(x,y+h*.42,z,h*.1,h*.29,h*.37,0x465638,9,false)
   this.cyl(x,y+h*.71,z,h*.37,h*.22,h*.19,0x647148,9)
  }else{
   this.cyl(x,y+h*.08,z,h*.047,h*.24,h*.114,0x354b32,7,false)
   this.cyl(x,y+h*.32,z,h*.114,h*.44,h*.077,0x455a36,8,false)
   this.cyl(x,y+h*.76,z,h*.077,h*.24,0,0x5a693d,7,false)
  }
 }
 geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(this.col.map(v=>Math.round(v*255)),3,true))
  g.setIndex(this.idx);g.computeVertexNormals();g.computeBoundingBox()
  this.p=[];this.idx=[];this.col=[]
  return g
 }
}
function shrine(b:Batch,w:number,d:number,h:number,count:number,greek=false,id=''){
 const elevated=greek?h*.065:h*.17
 const y=elevated,st=greek?0:Math.min(y*1.65,d*.22)
 const shaft=h*.57,e=y+shaft,r=min(shaft*(greek?.086:.061),w/count*.234)
 const oz=-st/2,D=d-st
 for(let i=0;i<3;i++)b.box(0,elevated*i/3,oz,w*(1-.021*i),elevated/3,D-i*.32,i===1?sand:stone)
 if(!greek){
  b.stair(0,0,d/2-st,w*.79,elevated,st,Math.round(elevated/.18))
  for(const k of [-1,1]){
   b.box(k*w*.432,0,d/2-st/2,w*.073,elevated+.22,st,stone)
   b.box(k*w*.432,elevated+.2,d/2-st/2,w*.083,.22,st+.1,cream)
  }
 }
 b.box(0,y-.28,oz,w,.3,D,cream)
 const X=w*.442,Z=D*.5-1.62*r,step=2*X/(count-1),sides=greek?17:Math.max(4,Math.round(2*Z/step)+1)
 const sideLen=2*Z/(sides-1),front=Z+oz
 const columns=(z:number)=>{for(let i=0;i<count;i++)b.column(-X+step*i,z,y,shaft,r,greek)}
 columns(front)
 if(greek)columns(oz-Z)
 for(let j=1;j<(greek?sides-1:sides);j++){
  if((j===1||j===2)&&id==='158'){columns(front-j*sideLen);continue}
  for(const k of [-1,1])b.column(k*X,front-j*sideLen,y,shaft,r,greek)
 }
 const innerD=(id==='158'?.46:greek?.71:.62)*D,innerW=id==='187'?2*X:(greek?.64:.72)*w
 const cella=oz-D*.5+innerD/2+(greek?.142*D:.055*D)
 b.box(0,y,cella,innerW,shaft,innerD,stone)
 for(const k of id==='158'?[-1,0,1]:[0]){
  const x=innerW*.32*k
  b.box(x,y,cella+innerD*.5,shaft*.34,.78*shaft,.5,sand)
  b.box(x,y,cella+innerD*.5+.2,shaft*.28,.71*shaft,.42,dark)
  b.box(x,y,cella+innerD*.5+.4,.06,.69*shaft,.08,bronze)
 }
 b.at(0,0,oz,0,()=>{
  b.box(0,e,0,w*.97,h*.105,D,stone,true)
  b.box(0,e+h*.026,0,w*.982,h*.017,D+.18,cream)
  b.box(0,e+h*.087,0,w,h*.018,D+.4,cream)
  for(let i=0;i<2*count-1;i++)for(const sign of [-1,1])b.box(-X+step*i*.5,e+h*.044,sign*D*.5,r*.55,h*.05,.23,greek?sand:cream)
  const roofH=greek?h*.177:h*.147
  b.roof(w,D,e+h*.117,roofH,greek||id==='109a'||id==='208'?0xc9bba4:tile)
  for(const side of [-1,1]){
   const z=side*D*.513,y=e+h*.117,rise=Math.atan2(roofH,w*.51)
   for(const k of [-1,1]){
    const dx=k*w*.515,yy=y+roofH
    b.face(cream,[0,yy,z],[dx,y,z],[dx,y+.4,z],[0,yy+.4,z])
    b.face(sand,[0,yy-.16,z],[dx*.91,y-.16+roofH*.09,z],[dx*.91,y+roofH*.09,z],[0,yy,z])
    b.face(stone,[0,yy+.4,z],[dx,y+.4,z],[dx,y+.4,z-side*.49],[0,yy+.4,z-side*.49])
    for(let j=1;j<17;j++){
     const l=j/18
     b.box(dx*l,yy-roofH*l-.24,z-side*.037,.19,.16+.05*rise,.16,cream)
    }
   }
  }
 })
}
function ring(b:Batch,rx:number,rz:number,y:number,h:number,inner:number,outer:number,c:number,end=2*PI,n=72){
 for(let i=0;i<n;i++){
  const a=end*i/n,q=end*(i+1)/n
  const v=(a:number,f:number,Y:number):V=>[rx*f*cos(a),Y,-rz*f*sin(a)]
  b.face(c,v(a,inner,y),v(q,inner,y),v(q,outer,y+h),v(a,outer,y+h))
 }
}
function playhouse(b:Batch,w:number,d:number,h:number,amphi:boolean,pompey:boolean){
 const rx=w/2,rz=amphi?d/2:w/2,end=amphi?2*PI:PI,N=amphi?80:48
 b.at(0,0,amphi?0:(w-d)/2,0,()=>{
  if(amphi){
   ring(b,rx,rz,0,.08,0,1,0xcfaa76,end,N)
   ring(b,rx,rz,0,3,.405,.405,sand,end,N)
  }else{
   b.cyl(0,0,0,rx*.29,.2,rx*.29,cream,48)
   ring(b,rx,rz,0,1,.285,.285,sand,end,N)
  }
  const inner=amphi?.405:.285,levels=amphi?25:32,y0=amphi?3:1
  const H=h*(amphi?.85:.755)
  for(let i=0;i<levels;i++){
   const a=inner+(1-inner-.096)*i/levels,q=inner+(1-inner-.096)*(i+1)/levels
   const y=y0+(H-y0)*i/levels
   ring(b,rx,rz,y,(H-y0)/levels,a,a,i%8===0?sand:stone,end,N)
   ring(b,rx,rz,y+(H-y0)/levels,0,a,q,i%8===0?stone:cream,end,N)
  }
  for(let j=0;j<(amphi?24:13);j++){
   const a=(j+.5)*end/(amphi?24:13)
   const v=(A:number,t:number,y:number):V=>[rx*t*cos(A),y,-rz*t*sin(A)]
   b.face(sand,v(a-.012,inner,y0+.85),v(a+.012,inner,y0+.85),v(a+.012,.91,H+.35),v(a-.012,.91,H+.35))
  }
  ring(b,rx,rz,0,H,.93,.93,amphi?sand:0x705343,end,N)
  ring(b,rx,rz,H,0,.90,1,stone,end,N)
  if(amphi){
   ring(b,rx,rz,0,H,1,1,0xa07752,end,N)
   ring(b,rx,rz,H,1.3,1,1,stone,end,N)
   for(let j=0;j<8;j++){
    const a=PI*(j+.5)/4
    b.at(rx*cos(a),0,-rz*sin(a),a+PI/2,()=>{b.box(0,0,1.9,6,H,4,stone);b.at(3,0,2,PI/2,()=>b.stair(0,0,0,4,H,19,42));b.at(-3,0,2,-PI/2,()=>b.stair(0,0,0,4,H,19,42))})
   }
  }else{
   const bays=pompey?31:29,bw=PI*rx/bays
   for(let j=0;j<bays;j++){
    const a=(j+.5)*PI/bays
    b.at(rx*.987*cos(a),0,-rz*.987*sin(a),a+PI*.5,()=>{
     for(let k=0;k<2;k++)b.at(0,k*H/2,0,0,()=>{
      b.arch(bw*1.006,H*.5,1.9,stone,8)
      b.column(-bw*.49,1.03,0,H*.48,.45,false,true)
      b.box(0,H*.47,0,bw*1.02,H*.03,3.1,cream)
     })
     b.box(0,H,0,bw*1.01,h-H,2.2,stone)
     b.box(0,h-.44,0,bw*1.035,.55,2.94,cream)
     b.box(0,H+.92,1.12,1.44,(h-H)*.58,.05,dark)
    })
   }
   const sw=w*.82
   b.box(0,0,6,sw,1.7,12,sand)
   b.box(0,1.7,6,sw,.27,12,wood)
   b.box(0,0,14.5,sw,h*.8,5,stone)
   for(let i=-1;i<=1;i++)b.box(i*sw*.264,1.85,11.84,4,h*.32,.37,dark)
   for(let j=0;j<2;j++)for(let i=-9;i<=9;i++)if(i%5!==0)b.column(sw*i/20,10,2+j*h*.36,h*.36,.52,false,true)
   b.box(0,h*.74+2,13,sw+1,.85,9,cream,true)
   for(let i=-8;i<=8;i++){
    const x=sw*i/17
    b.box(x,0,17,sw*.011,.81*h,1.32,cream)
    b.box(x,.76*h,17,sw*.015,.049*h,1.53,stone)
    if(i%3===0)b.box(x+.031*sw,0,17.1,sw*.029,h*.29,.33,dark)
    if(i<8)b.box(x+sw/34,h*.47,17.13,sw*.018,h*.17,.25,wood)
   }
   b.box(0,.38*h,17,sw,.76,1,cream)
   for(const k of [-1,1]){
    b.box(k*w*.438,0,8,w*.07,h*.75,18,stone)
    b.box(k*w*.438,h*.75,8,w*.082,h*.037,18.5,cream)
    b.box(k*w*.438,h*.788,8,w*.083,.51,19,tile)
    for(let j=0;j<2;j++)b.box(k*w*.438,2+j*h*.36,-1.18,w*.033,h*.24,.4,dark)
   }
   if(pompey)b.at(0,H,-rz*.91,0,()=>shrine(b,21,21,17,6))
  }
 })
}
function yard(b:Batch,w:number,d:number,h:number,kind:string,id:string){
 const small=['house','market','atrium'].includes(kind),W=small?w*.25:min(10,w*.16),D=small?d*.23:min(10,d*.16)
 const garden=['26','329'].includes(id)
 b.box(0,-.32,0,w,.5,d,garden?0x9b9c62:0xcbb89a)
 for(let i=0;i<4;i++){
  if(kind==='forum'&&i===2)continue
  const u=i%2?d:w,v=i%2?w:d,a=i%2?W:D
  b.at(0,0,0,i*PI/2,()=>{
   if(i===0&&!small){
    const entry=min(16,u*.32)
    for(const k of [-1,1]){
     b.box(k*(u+entry)*.25,0,v/2-.57,(u-entry)/2,h,1.18,stone)
     b.column(k*entry*.5,v/2+.45,0,h,h*.065,false,true)
    }
    b.box(0,h-.61,v/2,entry+3,.73,3,cream,true)
   }else b.box(0,0,v/2-.57,u,h,1.18,stone)
   if(small)b.box(0,0,v/2-a*.4,u,h,a*.79,0xc6a77d)
   b.box(0,h-.5,v/2-a*.5,u,1,a+.55,cream,true)
   const l=kind==='forum'?4:3.8,n=ceil((u-2*a)/l)
   for(let j=0;j<=n;j++){
    const x=(u-2*a)*(j/n-.5)
    b.column(x,v/2-a+.38,.15,h-.62,Math.min(.65,h*.064),false,true)
    if(small&&j%2===1)b.box(x,.25,v/2-a*.8,1.45,3,.19,dark)
   }
   for(const k of [-1,1])b.face(tile,[-u*.5,h+.5,v*.5-a*.5+k*a*.53],[u*.5,h+.5,v*.5-a*.5+k*a*.53],[u*.5,h+a*.235,v*.5-a*.5],[-u*.5,h+a*.235,v*.5-a*.5])
  })
 }
 if(kind==='forum'&&id==='109'){
  b.box(0,0,-d/2,w,29,3,sand)
  for(const k of [-1,1])b.at(k*w*.485,0,-d*.22,-k*PI/2,()=>{
   ring(b,25,25,-.06,.2,0,1,stone,PI,30)
   ring(b,25,25,0,h,1,1,stone,PI,30)
   ring(b,25,25,h,0,.7,1,tile,PI,30)
  })
 }
 if(garden)for(const k of [-1,1])for(let j=0;j<8;j++)b.tree(k*w*.25,0,d*.68*(j/7-.5),8+j%3,j%3===1)
 if(kind==='house'||kind==='atrium')b.box(0,.2,0,w*.2,.12,d*.2,0x63928f)
}
export function building(s:Site){
 const b=new Batch(),{w,d,h,kind,id}=s
 const C=s.cols??6
 switch(kind){
 case 'temple':case 'parthenon':shrine(b,w,d,h,kind==='parthenon'?8:C,kind==='parthenon',id);break
 case 'chapel':for(const k of [-1,1])b.at(k*w*.25,0,0,0,()=>shrine(b,w*.46,d,h,4));break
 case 'theatre':case 'amphi': playhouse(b,w,d,h,kind==='amphi',id==='25');break
 case 'house':case 'atrium':case 'forum':case 'market':case 'colonnade':yard(b,w,d,h,kind,id);break
 case 'round':{
  const r=w*.5
  for(let i=0;i<5;i++)b.cyl(0,i*.27,0,r-i*.17,.27,r-i*.17,stone,48)
  b.cyl(0,1.3,0,r*.58,h*.65,r*.58,stone,44)
  b.box(0,1.3,r*.56,2.3,h*.44,.57,dark)
  for(let i=0;i<C;i++)b.column((r-1.22)*sin((i+.5)*PI*2/C),(r-1.22)*cos((i+.5)*PI*2/C),1.33,h*.62,.44)
  b.cyl(0,1.3+h*.62,0,r-.6,1.27,r-.6,cream,60)
  b.cyl(0,2.57+h*.62,0,r-.25,h*.19,id==='129'?1.04:.1,tile,60,false)
  break}
 case 'senate':
  b.box(0,0,0,w,2.75,d,sand);b.box(0,2.75,0,w-.4,h-4,d-.5,0xd7bb94)
  b.stair(0,0,d*.5,15,2.7,5,15);b.box(0,2.8,d*.5,6,10,.75,sand);b.box(0,2.8,d*.5+.36,5,9.2,.35,dark)
  for(let j=-1;j<=1;j++)b.box(j*w*.258,h*.62,d*.5,3.15,h*.23,.2,0x615143)
  b.roof(w,d,h-1,4);break
 case 'basilica':case 'tabularium':{
  const arc=kind==='tabularium',n=arc?11:18
  b.box(0,0,0,w,arc?8:1.25,d,sand)
  b.box(0,0,0,w-3,h*.78,d-8,arc?sand:0x916a4e)
  for(const k of (arc?[1]:[-1,1]))b.at(0,0,k*(d/2-1),k===1?0:PI,()=>{
   const H=arc?11:h*.385
   for(let j=0;j<(arc?1:2);j++)for(let i=0;i<n;i++)b.at(w*((i+.5)/n-.5),(arc?8:1.2)+j*H,0,0,()=>{
    b.arch(w/n,H,1.7,stone,8)
    b.column(-w/n*.49,.95,0,H,.38,false,true)
   })
   b.box(0,arc?19:1.2+H*2,0,w,1.15,2.8,cream)
  })
  if(arc)b.box(0,19.3,0,w,1,d,stone)
  else{
   b.box(0,h*.82,0,w+.8,1.12,d+1,stone,true)
   b.box(0,h*.855,0,w-12,h*.21,d*.53,stone)
   for(let j=-7;j<=7;j++)for(const k of [-1,1])b.box(j*w*.055,h*.93,k*d*.266,2.24,h*.1,.09,dark)
   b.at(0,0,0,PI/2,()=>{b.roof(d,w,h*.86,d*.12);b.roof(d*.57,w-11,h*1.07,d*.09)})
  }
  break}
 case 'obelisk':
  b.box(0,0,0,6,1,6,stone);b.box(0,1,0,4.5,3.2,4.5,sand)
  b.at(0,4.2,0,PI/4,()=>{b.cyl(0,0,0,1.86,h-5.6,1.21,0x9f5846,4);b.cyl(0,h-5.6,0,1.22,1.65,0,bronze,4)})
  break
 case 'altar':
  b.box(0,0,0,w,.6,d,cream);b.box(0,.6,0,6,1.5,5,stone);b.box(0,2.1,0,3.5,1.32,2.8,cream)
  b.stair(0,.6,2.5,4.4,1.5,2.42,8)
  for(let i=0;i<4;i++)b.at(0,0,0,i*PI/2,()=>{
   const len=i%2?d:w,z=(i%2?w:d)/2-.25
   for(let k=0;k<4;k++){
    if(i%2===0&&(k===1||k===2))continue
    const x=len*((k+.5)/4-.5)
    b.box(x,.58,z,len/4,5,.52,cream)
    for(const y of [.68,2.97,5.35])b.box(x,y,z,len/4+.025,.24,.79,stone)
    for(const a of [-1,1])b.box(x+a*len/8,.6,z,.12,4.83,.73,stone)
   }
  })
  b.stair(0,0,d/2,5.4,.61,1.1,4)
  break
 case 'arch':case 'augarch':{
  const trip=kind==='augarch',aw=trip?w*.55:w
  b.arch(aw,h*.78,d,stone,23)
  for(const k of [-1,1]){
   for(const j of [-1,1])b.column(k*aw*.417,j*d*.5,0,h*.79,aw*.051)
   if(trip)b.at(k*w*.39,0,0,0,()=>{b.arch(w*.24,h*.54,d);b.box(0,h*.54,0,w*.24,1.2,d+.5,cream)})
  }
  b.box(0,h*.78,0,aw,h*.19,d+.16,stone)
  b.box(0,h*.96,0,aw+.35,h*.04,d+.55,cream)
  if(id==='ariminum')b.roof(aw*.68,d,h*.81,1.45,stone)
  break}
 case 'rostra':case 'platform':
  b.box(0,-.2,0,w,kind==='platform'?.29:h,d,kind==='platform'?0xd3c3a8:sand)
  if(kind==='rostra'){b.box(0,h-.25,0,w+.7,.45,d+.55,cream);b.at(0,0,0,PI,()=>b.stair(0,0,d*.5,16,h,6,18))}
  break
 case 'pyramid':
  b.box(0,0,0,w+.34,1,d+.34,sand)
  b.at(0,1,0,PI/4,()=>b.cyl(0,0,0,w*.707,h-1,0,cream,4))
  break
 case 'tomb':
  b.cyl(0,0,0,w/2,10,w/2,stone,96)
  for(const y of [1,9.5,10.2])b.cyl(0,y,0,w/2+.4,.54,w/2+.4,cream,96)
  b.box(0,0,d*.5,11,9,2,cream);b.box(0,0,d*.5+1,5,7.4,.5,dark)
  b.cyl(0,10.7,0,43,16,12,0x70774b,80)
  for(let i=0;i<4;i++){
   const n=29-i*4
   for(let j=0;j<n;j++){const a=(j+i*.4)*PI*2/n;b.tree((39-i*7)*cos(a),11.5+i*3.56,(39-i*7)*sin(a),7+sin(j*19)*1.7,j%4===1)}
  }
  b.cyl(0,26,0,10,5,10,stone,48);b.cyl(0,31,0,10.6,1,10.6,cream,48)
  break
 case 'pantheon':
  b.cyl(0,0,-8,22,1.1,22,cream,64)
  b.at(0,0,-8,0,()=>{ring(b,22,22,1,10,.99,.99,stone,PI*2,64)
  for(let j=0;j<36;j++){const a=j*PI/18;b.column(18*sin(a),18*cos(a),1,10,.62,false,true)}
  ring(b,22,22,11,2,1.02,.77,tile)})
  b.at(0,0,22,0,()=>{for(let i=0;i<8;i++)for(let j=0;j<3;j++)b.column((i-3.5)*5.43,7-j*6,1,12,.84);b.box(0,0,0,44,1,19);b.box(0,13,0,44,1.72,19,cream,true);b.roof(44,19,14.72,4.6)})
  break
 case 'pool':
  b.box(0,-.16,0,w+3,.58,d+3,stone);b.box(0,.41,0,w,.07,d,0x518284)
  if(id==='182')b.cyl(0,.44,0,31,1,29,0x928b5c,28)
  break
 case 'baths':
  yard(b,w,d,9,'market','')
  b.box(0,0,0,w*.44,12,d*.68);b.roof(w*.44,d*.68,12,4)
  {b.cyl(0,0,d*.24,17,13,17,stone,40);b.cyl(0,13,d*.24,18,5,4,tile,40)}
  break
 case 'circus':{
  b.z=-w*.25
  b.box(0,0,0,w,.23,d-w/2,0xc8a374)
  b.cyl(0,0,(d-w/2)/2,0.5*w,.22,.5*w,0xc8a374,72)
  b.box(0,.2,w*.25,8,1.3,d*.58,sand)
  b.box(0,1.49,w*.25,7.3,.1,d*.57,stone)
  for(const k of [-1,1]){
   for(let i=0;i<21;i++)b.box(k*(w/2-18+i*.83),.19,0,.88,(i+1)*.59,d-w/2,i>11?wood:stone)
   for(let i=0;i<3;i++)b.cyl((i-1)*2,1.5,k*d*.284+w*.25,1,4.5,.22,bronze)
   for(let i=0;i<84;i++)b.box(k*(w/2-.9),12,(d-w/2)*(i/84-.5),.44,4,.51,wood)
   b.box(k*(w/2-2),16,0,6,.72,d-w/2,tile)
  }
  b.at(0,0,(d-w/2)/2,PI,()=>{for(let i=0;i<21;i++){
   const f=(w/2-18+i*.83)/(w/2),c=i>11?wood:stone
   ring(b,w/2,w/2,i*.59+.19,.6,f,f,c,PI,46);ring(b,w/2,w/2,(i+1)*.59+.19,0,f,f+.014,c,PI,46)
  }ring(b,w/2,w/2,0,12.6,.991,.991,sand,PI,46)})
  for(let i=0;i<12;i++)b.at((i-5.5)*7.3,0,-(d-w/2)/2,0,()=>b.arch(7.3,7,5,sand,8))
  break}
 case 'woodbridge':
  for(let j=0;j<16;j++){
   const z=d*(j/15-.5)
   for(let i=-1;i<=1;i++)b.cyl(i*w*.43,-8,z,.36,11.9,.33,wood,8)
   b.box(0,3.65,z,w+.6,.53,1.1,wood)
  }
  for(let i=0;i<208;i++)b.box(0,4.18,d*((i+.5)/208-.5),w,.22,d/208,i%3===0?wood:0x875a38)
  for(const k of [-1,1]){
   for(let i=0;i<31;i++)b.box(k*w*.5,4.36,d*(i/30-.5),.2,1.06,.2,wood)
   b.box(k*w*.5,5.31,0,.28,.14,d,wood)
  }
  break
 case 'crosshall':
  b.box(0,0,-2,w,2,d-4,sand)
  b.stair(0,0,d*.5-4,w*.5,2,4,10)
  b.box(0,2,-3.1,w*.94,h*.62,d-6,stone)
  b.box(0,2,d/2-6,2.6,5,.68,dark)
  for(let j=0;j<4;j++)b.column(w*(j-1.5)*.139,d*.5-3.9,2,h*.62,.46)
  b.at(0,0,-3.1,PI/2,()=>b.roof(d-5.5,w,2+h*.62,2))
  b.at(0,0,d/2-4.3,0,()=>b.roof(w*.53,5,2+h*.618,1.7))
  break
 case 'base':
  for(let j=0;j<4;j++)b.box(0,j,0,w-j*.55,1,d-j*.55,j===2?sand:stone)
  break
 case 'cylinder':
  b.box(0,0,0,w,4,d,sand);b.box(0,4,0,w+.4,.53,d+.4,stone)
  b.cyl(0,4.5,0,10,9.55,10,stone,56)
  for(const y of [4.5,13.7,14.24])b.cyl(0,y,0,10.42,.53,10.42,cream,60)
  break
 case 'vault':
  b.box(0,-.1,0,w,.3,d,sand)
  for(const k of [-1,1]){
   b.box(k*(w/2-.5),0,0,1,h,d,0xa18767)
   b.box(k*4,0,d/2-1,5,h,2,sand)
   b.box(k*2.8,0,-2,2.2,h-1,4.8,sand)
  }
  b.box(0,0,-d/2+.7,w,h,1.4,0xa18767)
  break
 case 'mound':
  b.cyl(0,0,0,w/2,4.4,w/2,stone,66)
  b.cyl(0,4.4,0,w/2+.25,.45,w/2+.25,cream,66)
  b.cyl(0,4.85,0,w/2-.65,5.6,w*.305,0x7b7545,64)
  b.cyl(0,10.45,0,w*.305,2.55,2,0x858455,64)
  break
 case 'bridge':
  b.at(0,0,0,PI/2,()=>{
   const count=id==='172'?2:id==='184'?6:id==='8'?5:3
   for(let j=0;j<count;j++)b.at(d*((j+.5)/count-.5),-9,0,0,()=>b.arch(d/count,13,w,stone,18))
   for(const k of [-1,1])b.box(0,4.1,k*w/2,d,1.1,.44,stone)
  })
  break
 case 'port':
  for(let i=0;i<50;i++){
   b.at((i-24.5)*w/50,0,0,0,()=>{b.arch(w/50,9,d,sand,8);b.box(0,9,0,w/50,.45,d,terra)})
  }break
 case 'baker':
  b.box(0,0,0,w,h,d,stone)
  for(let j=0;j<3;j++)for(let i=-3;i<=3;i++)b.at(i*1.27,5+j*1.36,d*.5+.02,0,()=>{
   for(let q=0;q<16;q++)b.face(dark,[0,0,0],[cos(q*PI/8)*.49,sin(q*PI/8)*.49,0],[cos((q+1)*PI/8)*.49,sin((q+1)*PI/8)*.49,0])
  })
  b.box(0,9.55,0,w+.46,.45,d+.65,cream);break
 case 'pharos':
  b.box(0,0,0,55,5,55,sand)
  for(let i=0;i<4;i++)b.at(0,0,0,i*PI/2,()=>{
   b.face(stone,[-16,5,16],[16,5,16],[12,63,12],[-12,63,12])
   for(let j=-1;j<=1;j++)for(let k=1;k<=9;k++)b.box(j*6,4+k*5.7,16-(k*5.7)*4/58,1.15,2.47,.4,dark)
  })
  b.box(0,63,0,26,1.4,26,cream);b.cyl(0,64,0,10.5,28,9.6,stone,8)
  b.cyl(0,92,0,10.25,1,10.25,cream,8)
  b.cyl(0,93,0,5.2,9,5.2,stone,28)
  for(let i=0;i<10;i++)b.column(5.4*cos(i*PI/5),5.4*sin(i*PI/5),101,7,.52)
  b.cyl(0,108,0,6.6,4.5,.9,0xb5825e,32)
  break
 }
 return b.geometry()
}
