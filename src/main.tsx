import {useState,useRef,useEffect,useLayoutEffect,type ReactNode} from 'react'
import {createRoot} from 'react-dom/client'
import {BookOpen,Search,Layers3,Expand,Shrink,Plus,Minus,LocateFixed,X,Landmark,Globe2,ChevronRight,ArrowUpRight,ArrowLeft,Box,ScrollText,MapPin,SunMedium,Check,Orbit,Mountain,Info,Mouse,ChevronDown} from 'lucide-react'
import {cities,sites,others,places,atlas,smk,modelCredit,dar,deeds,museum,evidence,article,modelled,type Site} from './data'
import {Atlas,go,mapPos,modelFor,parse,regions,type Layers,type Route} from './atlas'
import {elevation} from './rome'
import {districts,districtCities,localFeatures,areaFor,featureFor,type District} from './districts'
import './style.css'

const previews=import.meta.glob<string>('./previews/*.webp',{eager:true,query:'?inline',import:'default'})
const featured=cities.filter(c=>c.id==='roma'||c.landmark).sort((a,b)=>+(!areaFor(a.id)&&a.id!=='roma')-+(!areaFor(b.id)&&b.id!=='roma'))
const itinerary=(id:string)=>districts.filter(d=>d.city===id)
const areaLabel=(id:string)=>id==='pompeii'?'竞技场区 · 剧场区':id==='athens'?'卫城漫游 · '+areaFor(id)!.items.length+' 处':undefined

function Wreath({small=false}:{small?:boolean}){
 return <svg className="wreath" aria-hidden="true" viewBox="0 0 100 98" fill="currentColor">
  {[-1,1].map(k=><g key={k} transform={k===1?'':'translate(100 0) scale(-1 1)'}>
   <path d="M59 93Q-15 66 25 15" fill="none" stroke="currentColor" strokeWidth="1.7"/>
   {Array.from({length:10},(_,j)=>{
    const t=j/10,a=(1-t)**2*25-2*(1-t)*t*15+t*t*59,b=(1-t)**2*15+2*(1-t)*t*66+t*t*93
    return <g key={j} transform={`translate(${a} ${b}) rotate(${-45+j*11.1}) scale(${j>7?.82:1})`}><path d="M0 2 Q-8 -2 -6 -14 Q1 -7 0 2M1 3 Q0 -5 7 -10 Q7 -1 1 3"/></g>
   })}</g>)}
  <path d="M48 83L64 90L59 91L62 95ZM52 83L36 90L41 91L38 95Z"/>
  {!small&&<><text x="50" y="53" fontFamily="Cinzel,serif" letterSpacing="0" fontSize="19" fontWeight="bold" textAnchor="middle">SPQR</text><path d="M50 20L52 26L58 28L52 30L50 36L48 30L42 28L48 26ZM34 63H66V64H34Z"/></>}
 </svg>
}
function Rose(){return <svg id="rose" viewBox="0 0 80 80" fill="none" stroke="currentColor">
 <circle cx="40" cy="40" r="31.5" fill="#121f21" fillOpacity=".85" strokeWidth=".8"/>
 <circle cx="40" cy="40" r="27.5" strokeOpacity=".7" strokeWidth=".65"/>
 {Array.from({length:40},(_,i)=><path key={i} d={i%5?'M40 9L40 12':'M40 9L40 14'} transform={`rotate(${i*9} 40 40)`} strokeWidth=".8"/>)}
 <path d="M26 26L40 36L54 26L44 40L54 54L40 44L26 54L36 40Z" fill="#ba9454" strokeWidth=".5"/>
 <path d="M40 16L45 36L63 40L44 44L40 64L36 44L17 40L35 36Z" fill="#eed7a1" strokeWidth=".6"/>
 <path d="M40 16L45 36L40 40L35 36Z" fill="#be4834"/><path d="M40 40L63 40L44 44ZM40 40L40 64L36 44ZM40 40H17L35 36Z" fill="#866239" stroke="none"/>
 <circle cx="40" cy="40" r="3.1" fill="#1a2826"/>
 <text x="40" y="10" fontFamily="Cinzel" textAnchor="middle" stroke="#171e1d" strokeWidth="3" paintOrder="stroke" fill="#ffe3a8" fontWeight="700" fontSize="12">N</text>
 </svg>}
function RomePin(){return <span className="roma-pin">
 <span className="roma-seal"><Wreath small/><Landmark size={25} strokeWidth={1.5}/></span>
 <span className="roma-name">罗马</span>
 </span>}
function Link({href,children}:{href:string;children:ReactNode}){return <a href={href} rel="noopener noreferrer" target="_blank">{children}<ArrowUpRight size={13}/></a>}
function Button({label,fn,children,active=false,cn=''}:{label:string;fn:()=>void;children:ReactNode;active?:boolean;cn?:string}){
 return <button className={'icon '+(active?'on ':'')+cn} onClick={fn} title={label} aria-label={label}>{children}</button>
}
const order=(id:string,a:string,b:string,u:number,v:number)=>a===id?-1:b===id?1:u-v
function Pins({route,layers}:{route:Route;layers:Layers}){
 const {id,view}=route
 if(view==='world')return <div className="pins">
  {[...cities].sort((a,b)=>order(id,a.id,b.id,a.priority,b.priority)).map(c=>{
   const {x,z}=mapPos(c)
   return <button data-pin={c.id} data-kind="city" data-level={c.priority} data-x={x} data-y=".11" data-z={z} key={c.id} className={'place '+(c.id==='roma'?'capital ':'')+(id===c.id?'active':'')} aria-label={c.cn} title={c.landmark?'三维地标 · '+c.landmark[0]:undefined} onClick={()=>go(c.id==='roma'?'rome':'world',c.id==='roma'?'':c.id)}>
     {c.id==='roma'?<RomePin/>:<span className="label">{c.landmark&&<Box className="pin-cube" size={14} aria-hidden="true"/>}{c.cn}{layers.latin&&<small>{c.latin}</small>}</span>}
     <i className="peg"/>
   </button>
  })}
  {[...regions].sort((a,b)=>b[4]-a[4]).map(([name,lon,lat,angle,r])=><span key={name} data-pin={name} data-level={r} data-kind="area" data-x={(lon-16.5)*.785} data-y=".08" data-z={38-lat} className={'region region-'+r} style={{rotate:angle+'deg'}}>{r===3&&<strong>地 中 海</strong>}{name}</span>)}
 </div>
 if(view==='district')return <div className="pins">{[...areaFor(id)!.items].sort((a,b)=>order(id,a.id,b.id,0,0)).map(s=>
   <button key={s.id} data-pin={s.id} data-kind="site" data-level="0" data-x={s.x} data-y={s.y+s.h} data-z={s.z} className={'site '+(s.id===id?'active':'')} onClick={()=>go('district',s.id)}><span>{s.cn}</span><i/></button>
 )}</div>
 if(view!=='rome')return null
 const remaining=others.filter(p=>p.x!==undefined&&(layers.dots||id===p.slug))
 const extra=remaining.map(p=><button key={p.slug} data-pin={p.slug} data-level="3" data-kind="dot" data-x={p.x} data-y="18" data-z={p.z} aria-label={p.latin} className={'dot '+(p.slug===id?'active':'')} title={p.latin} onClick={()=>go('rome',p.slug)}/>)
 return <div className="pins">
  {extra.filter(el=>el.key===id)}
  {[...sites].sort((a,b)=>order(id,a.id,b.id,a.rank,b.rank)).map(s=><button data-pin={s.id} data-kind="site" data-level={s.rank} data-x={s.x} data-y={elevation(s)+s.h} data-z={s.z} key={s.id} className={'site '+(s.id===id?'active':'')} onClick={()=>go('rome',s.id)}><span>{s.cn}</span><i/></button>)}
  {extra.filter(el=>el.key!==id)}
 </div>
}
type Overlay='area'|'landmarks'|'romeIntro'|'search'|'index'|'layers'|'info'|''
const parts=[['','全身','普里马波尔塔的奥古斯都','右臂高举，重心落在右腿，披风绕过腰间。大理石原作出土于罗马以北的莉维娅别墅，现藏梵蒂冈博物馆。'],['head','面部','理想化的肖像','额前的发束向两侧分开，脸部显得年轻而平静。这是罗马官方肖像中反复出现的奥古斯都形象。'],['armor','胸甲','胸甲上的归还军旗','胸甲中央的两人通常被解读为帕提亚人交还罗马军旗，指向公元前 20 年的外交事件。接旗者的身份仍有讨论。'],['cupid','丘比特','海豚与丘比特','右腿旁是骑在海豚上的丘比特。这个形象使人联想到其母维纳斯，也呼应了尤利乌斯家族宣称的神圣血统。']]
function Details({r,close,lens}:{r:Route;close:()=>void;lens:ReactNode}){
 const {view,id}=r
 if(view==='statue'){
  const part=parts.find(x=>x[0]===id)??parts[0]
  return <aside className="side sculpture">
    <span className="eyebrow">AVGVSTVS · PRIMA PORTA</span>
    <h2>{part[2]}</h2><div className="statue-meta"><p className="sub">公元 1 世纪初 · 大理石原作</p>{lens}</div>
    <p className="desc">{part[3]}</p>
    <div className="parts">{parts.map(p=><button key={p[0]} className={p===part?'chosen':''} onClick={()=>go('statue',p[0])}>{p[1]}</button>)}</div>
    <details open={innerWidth>=760}><summary>关于这件模型 <ChevronDown size={14}/></summary><p>丹麦国家美术馆皇家翻模收藏 KAS65 石膏翻模扫描，30 万个三角面。正交视图按统一比例显示远近各处，透视视图会放大靠近镜头的部分。表面为中性石材光照，未推测古代彩绘或原陈列位置。</p><div className="links"><Link href={smk}>扫描档案</Link><Link href={museum}>原作馆藏</Link><Link href={modelCredit}>模型来源</Link></div></details>
  </aside>
 }
 if(view==='district'){
  const a=areaFor(id)!,p=featureFor(id)
  if(!p)return null
  return <aside className="side details">
   <Button label="关闭详情" fn={close} cn="close"><X size={18}/></Button>
   <span className="eyebrow">{a.cn}　/　局部复原</span>
   <h2>{p.cn}</h2><div className="sub serif">{p.latin}</div>
   <p className="desc">{p.note}</p>
   <div className="evidence"><Info size={15}/><span>平面位置约略，体量与色彩含推定</span></div>
   {p.model&&<button className="action" onClick={()=>go('model',p.model!)}><Box size={17}/>单独查看模型<ChevronRight size={16}/></button>}
   <div className="links"><button onClick={close}><ArrowLeft size={14}/>返回本区</button><Link href={p.url}>考古资料</Link></div>
  </aside>
 }
 const city=cities.find(c=>c.id===id)
 const p=others.find(p=>p.slug===id)
 const site=view==='model'?modelFor(id):sites.find(s=>s.id===id)
 if(!site&&!p&&!city)return null
 const item=site??city
 const cn=item?.cn??evidence[p!.type],latin=item?.latin??p!.latin
 const isModel=view==='model',isCity=view==='world'
 const note=item?.note??'目录记录了此处的大致位置。现有资料不足以确定完整外观，地图仅标出地点。'
 const url=site?.url??(p?article(p):atlas)
 const tag=isCity?'帝国城市':p?'位置索引':isModel?'独立模型':'罗马城遗迹'
 const coordinate=city?[city.lat,city.lon]:[41.8925-(site?.z??p!.z!)/111100,12.485+(site?.x??p!.x!)/82950]
 return <aside className="side details">
  <Button label={isModel?'返回地图':'关闭详情'} fn={close} cn="close"><X size={18}/></Button>
  <span className="eyebrow">{tag}　/　{city?(isModel?city.cn:city.region):'罗马'}</span>
  <h2>{cn}</h2><div className="sub serif">{latin}</div>
  <p className="coords"><MapPin size={13}/>{isModel&&city?'城市坐标　':''}{coordinate[0].toFixed(3)}° N　 {Math.abs(coordinate[1]).toFixed(3)}° {coordinate[1]<0?'W':'E'}</p>
  <p className="desc">{note}</p>
  {site&&<div className="evidence"><Info size={15}/><span>研究性复原 · {['platform','forum','colonnade','pool','house','market','baths'].includes(site.kind)?'布局与范围示意':'上部形制与色彩含推定'}</span></div>}
  {city&&itinerary(city.id).map(d=><button className="action" key={d.id} onClick={()=>go('district',d.id)}><Landmark size={17}/>漫游{d.cn}<ChevronRight size={16}/></button>)}
  {!isModel&&isCity&&city?.landmark&&<button className="action" onClick={()=>go('model',city.id)}><Box size={17}/>查看{city.landmark[0]}<ChevronRight size={16}/></button>}
  {!isModel&&site&&site.kind!=='platform'&&<button className="action" onClick={()=>go('model',site.id)}><Box size={17}/>单独查看模型<ChevronRight size={16}/></button>}
  {isModel&&<button className="action" onClick={close}><ArrowLeft size={16}/>返回{city?'城市位置':'罗马城'}</button>}
  <div className="links"><Link href={url}>{site&&city?'建筑资料':city?'剑桥历史地图':'Digital Augustan Rome'}</Link></div>
 </aside>
}
function AreaGuide({area,jump}:{area:District;jump:(id:string)=>void}){
 return <div className="travel">
  <span className="eyebrow">{area.latin}</span><h2>{area.cn}</h2>
  <p>{area.note}</p>
  <div className="zones">
   <button onClick={()=>jump(area.id)}><MapPin size={17}/>俯瞰本区<ChevronRight size={16}/></button>
   {area.items.map(p=><button key={p.id} onClick={()=>jump(p.id)}><Landmark size={17}/><span>{p.cn}</span><ChevronRight size={16}/></button>)}
   {itinerary(area.city).filter(d=>d!==area).map(d=><button key={d.id} onClick={()=>jump(d.id)}><ArrowUpRight size={17}/>{d.cn}<ChevronRight size={16}/></button>)}
  </div>
  <div className="links"><button onClick={()=>go('world',area.city)}><Globe2 size={14}/>查看城市位置</button><Link href={area.url}>遗址平面与资料</Link></div>
 </div>
}
function Landmarks({select}:{select:(id:string)=>void}){
 return <>
  <span className="eyebrow">LOCA · IMPERIVM ROMANVM</span>
  <h2>各地名胜</h2>
  <p className="summary">罗马可漫游城区，雅典和庞贝可探索局部街区。另有 {featured.length-districtCities.length-1} 座城市展示独立地标，{cities.length-featured.length} 座提供位置和介绍。</p>
  <div className="destinations">{featured.map(c=>
    <button key={c.id} onClick={()=>select(c.id)} data-city={c.id}>
     <img src={previews['./previews/'+c.id+'.webp']} width="512" height="288" alt=""/>
     <span><b>{c.id==='roma'?'罗马城':c.cn}</b><small>{areaLabel(c.id)??c.landmark?.[0]??('城区漫游 · '+sites.length+' 处')}</small></span>
     <ChevronRight size={16}/>
    </button>
  )}</div>
 </>
}
function CityGuide({jump}:{jump:(id:string)=>void}){
 return <div className="travel">
  <span className="eyebrow">ROMA · AD XIV</span><h2>罗马城</h2>
  <p>台伯河从西侧绕过市中心。卡庇托利欧山与帕拉丁山之间的低地是罗马广场，政治、商业和宗教活动在这里相遇。沿河向北的战神广场上，剧场、浴场、祭坛和皇族陵墓改变了昔日的开阔地。</p>
  <div className="zones">{[
   ['wide','俯瞰全城','台伯河两岸与七丘地形'],
   ['forum','罗马广场','元老院、演说台和公共会堂'],
   ['109','奥古斯都广场','柱廊与复仇者玛尔斯神庙'],
   ['204','帕拉丁山','奥古斯都的住宅与阿波罗圣区'],
   ['35','台伯河畔','马塞卢斯剧场与台伯岛'],
   ['247','大竞技场','赛道、木石看台和方尖碑'],
   ['14','战神广场中部','早期万神殿与阿格里帕浴场'],
   ['56','战神广场北部','和平祭坛与奥古斯都陵墓']
  ].map(([id,title,note])=><button key={id} onClick={()=>jump(id)}><Landmark size={18}/><span>{title}<small>{note}</small></span><ChevronRight size={16}/></button>)}</div>
  <div className="links"><Link href={dar}>罗马城研究索引</Link><Link href={deeds}>《奥古斯都功业录》</Link></div>
 </div>
}
function About(){
 return <div className="about">
  <div className="intro"><Wreath/><div><h2>奥古斯都时代的罗马</h2><small>IMPERIVM ROMANVM · AD XIV</small></div></div>
  <p>以公元 14 年为时间截面，沿地中海寻找城市，或进入罗马城查看一座建筑与周围街区的关系。雕像以独立展品呈现。</p>
  <h3>地图与史料</h3>
  <p>疆域参照《剑桥奥古斯都时代指南》地图 2、3 概绘。金红线表示大致控制范围，未逐一划出行省和附属王国。地形高差经放大，海岸与河道取自现代地理资料，不代表古代精确岸线。</p>
  <div className="links"><Link href={atlas}>剑桥地图</Link><Link href={deeds}>《奥古斯都功业录》</Link></div>
  <h3>复原边界</h3>
  <p>罗马城参照 Digital Augustan Rome 的地名、坐标与研究文章。{places.length} 条目录中，{places.filter(p=>p.x!==undefined).length} 条带有定位，涉及建筑、道路、水体、地貌等。名录也列入作为专题的罗马广场。现有 {sites.length} 处三维表达，包含广场、水池及复合建筑中的单体。原址点位按平面关系作局部调整。单体视图保留部分附属建筑。</p>
  <p>雅典卫城和庞贝两区共收录 {localFeatures.length} 处地点。雅典依哥伦比亚大学平面图和希腊卫城修复局资料定位，庞贝按考古公园指南第二区及第八区的平面关系估算。两个庞贝场景分别呈现，地形和切面仅供理解空间关系，未展示的地方仍可能有其他建筑。</p>
  <div className="links">{districts.map(d=><Link key={d.id} href={d.url}>{d.cn}</Link>)}</div>
  <p>山丘、台伯河、街区密度、建筑立面与材质为示意。街区可以关闭。缺乏可靠资料的条目仅提供索引。后来的斗兽场、图拉真广场和现存万神殿圆顶未纳入此年代。</p>
  <div className="links"><Link href={dar}>Digital Augustan Rome</Link><Link href={smk}>SMK KAS65</Link><Link href={modelCredit}>ModelsXi</Link></div>
  <h3>操作与署名</h3><p>在地图上拖动平移，右键拖动旋转，滚轮缩放。触屏可双指旋转和捏合。查看单体或雕像时直接拖动旋转，右键拖动平移。按 / 搜索，Esc 返回。</p>
  <p>高程由 Mapzen Terrain Tiles 提供。包括欧盟资助的 Copernicus EU-DEM、USGS、NOAA 等数据。海陆、河流与底色采用 Natural Earth 公有领域数据。雕像基于 SMK 公有领域石膏翻模扫描与 ModelsXi 的 GLB 转换版，加入环境遮蔽。</p>
  <div className="links"><Link href="/terrain-attribution.txt">地形署名</Link><Link href="/software-notices.txt">软件许可</Link><Link href="/Cinzel-OFL.txt">Cinzel</Link><Link href="/NotoSerif-OFL.txt">思源宋体许可</Link></div>
 </div>
}
const categories=['重点复原','城市','地点索引','文献条目']
const normalize=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/[\s·.,()‘’“”]/g,'')
function Directory({close,search}:{close:()=>void;search:boolean}){
 const [q,setQ]=useState(''),[tab,setTab]=useState(0)
 const query=normalize(q)
 const rows:{title:string;latin:string;subtitle:string;tab:number;href?:string;run?:()=>void}[]=[
  {title:'罗马城',latin:'Roma',subtitle:'城市全景',tab:1,run:()=>go('rome')},
  {title:'普里马波尔塔的奥古斯都像',latin:'Augustus of Prima Porta',subtitle:'三维雕像',tab:0,run:()=>go('statue')},
  ...districts.map(d=>({title:d.cn,latin:d.latin,subtitle:'分区漫游',tab:0,run:()=>go('district',d.id)})),
  ...localFeatures.filter(p=>!p.model).map(p=>({title:p.cn,latin:p.latin,subtitle:areaFor(p.id)!.cn,tab:0,run:()=>go('district',p.id)})),
  ...sites.map((s:Site)=>({title:s.cn,latin:s.latin,subtitle:'罗马城',tab:0,run:()=>go('rome',s.id)})),
  ...cities.filter(c=>c.landmark).map(c=>({title:c.landmark![0],latin:c.landmark![1],subtitle:c.cn,tab:0,run:()=>go('model',c.id)})),
  ...cities.slice(1).map(c=>({title:c.cn,latin:c.latin,subtitle:areaFor(c.id)?'局部漫游':c.landmark?'三维地标':c.region,tab:1,run:()=>go('world',c.id)})),
  ...others.filter(p=>p.slug!=='forum-forum-romanum').map(p=>({title:p.latin,latin:evidence[p.type],subtitle:p.id==='0'?'专题':'№ '+p.id,tab:p.x===undefined?3:2,...p.x===undefined?{href:article(p)}:{run:()=>go('rome',p.slug)}}))
 ]
 const filtered=rows.filter(x=>query?normalize(x.title+x.latin+x.subtitle).includes(query):x.tab===tab)
 const launch=(i:number)=>{const item=filtered[i];if(item?.run){item.run();close()}else if(item?.href)window.open(item.href,'_blank','noopener')}
 return <div className="directory">
  <span className="eyebrow">INDEX LOCORVM</span><h2>{search?'搜索地图':'古迹名录'}</h2>
  <div className="field"><Search size={18}/><input autoFocus={search} value={q} onChange={e=>setQ(e.target.value)} placeholder="搜索城市、古迹、雕像或拉丁名" aria-label="搜索关键词" onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing)launch(0)}}/>{q&&<button onClick={()=>setQ('')}><X size={16}/></button>}</div>
  {!query?<div className="tabs">{categories.map((t,i)=><button onClick={()=>setTab(i)} className={i===tab?'chosen':''} key={t}>{t} <em>{rows.filter(s=>s.tab===i).length}</em></button>)}</div>:<p className="hint">{filtered.length} 条匹配结果</p>}
  {tab>1&&!query&&<p className="hint">{tab===2?'仅标位置，未推测建筑外观。':'未提供坐标，点击打开原始研究条目。'}</p>}
  <div className="list" key={tab+query}>{filtered.map((item,i)=><button key={i} onClick={()=>launch(i)}>
    {item.tab===0?<Box size={17}/>:item.tab===3?<BookOpen size={17}/>:<MapPin size={17}/>}
    <div>{item.title}<small>{item.latin}</small></div><em>{item.subtitle}</em>{item.href?<ArrowUpRight size={15}/>:<ChevronRight size={15}/>}
  </button>)}{!filtered.length&&<p>未找到匹配地点，可尝试拉丁名或更短的关键词。</p>}</div>
 </div>
}
function App(){
 const [r,setRoute]=useState(parse),[modal,setModal]=useState<Overlay>(''),[stage,setStage]=useState('loading')
 const [layers,setLayers]=useState<Layers>({names:true,domain:true,latin:false,blocks:true,dots:false})
 const [perspective,setPerspective]=useState(false)
 const [full,fullscreen]=useState(!!document.fullscreenElement)
 const canvas=useRef<HTMLCanvasElement>(null),engine=useRef<Atlas|null>(null),back=useRef<Route>({view:'world',id:''})
 const area=r.view==='district'?areaFor(r.id):undefined
 const selected=area?!!featureFor(r.id):!!r.id
 const sibling=area?itinerary(area.city).find(d=>d!==area):undefined
 const isMap=['world','rome','district'].includes(r.view),world=r.view==='world',statue=r.view==='statue'
 const close=()=>{
  if(modal){setModal('');return}
  if(statue){go(back.current.view,back.current.id);return}
  if(area){if(selected)go('district',area.id);else go('world',area.city);return}
  if(r.view==='model'){go(modelled.has(r.id)?'rome':'world',r.id);return}
  if(r.id){go(r.view);return}
  go('world')
 }
 useLayoutEffect(()=>{
  try{engine.current=new Atlas(canvas.current!,layers,setStage)}
  catch(e){console.error(e);setStage('webgl')}
  const showGallery=()=>{
   if(location.hash!=='#/landmarks')return false
   const cur=engine.current?.current
   history.replaceState(history.state,'','#/'+(cur?.view??'world')+(cur?.id?'/'+cur.id:''))
   setModal('landmarks')
   return true
  }
  const change=()=>{if(showGallery())return
   setRoute(old=>{const next=parse();if(next.view==='statue'&&old.view!=='statue')back.current=old;return next});setModal('')}
  showGallery()
  window.addEventListener('hashchange',change)
  document.addEventListener('fullscreenchange',()=>fullscreen(!!document.fullscreenElement))
 },[])
 useLayoutEffect(()=>{engine.current?.open(r)},[r])
 useLayoutEffect(()=>{
  if(!statue)setPerspective(false)
  engine.current?.setPerspective(statue&&perspective)
 },[statue,perspective])
 useLayoutEffect(()=>{engine.current?.update(layers)},[layers,r])
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{
   if(e.key==='Escape'){close();return}
   if(e.target instanceof HTMLInputElement)return
   if(e.key==='/'){e.preventDefault();setModal('search')}
   if(e.key==='+'||e.key==='=')engine.current?.action('in')
   if(e.key==='-')engine.current?.action('out')
  }
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 })
 const act=(a:string)=>engine.current?.action(a)
 const jump=(v:'rome'|'world')=>{if(r.view===v&&!r.id)act('home');else go(v)}
 const visit=(id:string)=>{setModal('');if(area&&r.id===id)act('home');else go('district',id)}
 const options:[keyof Layers,string][]=area?[['names','古迹名称']]:world?[['names','城市与地名'],['domain','帝国疆域（约）'],['latin','城市拉丁名']]:[['names','古迹名称'],['blocks','推定街区与植被'],['dots','仅有位置的条目']]
 return <main className={`app ${r.view} ${selected?'selected':''}`}>
  <canvas ref={canvas} aria-label="三维地图与模型视窗"/>
  <div className="vignette"/>
  <Pins route={r} layers={layers}/>
  <header>
   <button className="brand" onClick={()=>jump('world')} aria-label="返回帝国全图"><Wreath/><span><b>罗马帝国</b><small>IMPERIVM ROMANVM</small></span></button>
   <div className="epoch"><b>奥古斯都时期</b><small>公元前 27 年 — 公元 14 年</small></div>
   <div className="tools">
    <button className="search" title="搜索地图" aria-label="搜索地图" onClick={()=>setModal('search')}><Search size={17}/><span>搜索城市或古迹</span><kbd>/</kbd></button>
    {isMap&&<Button label="地图图层" fn={()=>setModal(modal==='layers'?'':'layers')} active={modal==='layers'}><Layers3/></Button>}
    <Button label="史料与说明" fn={()=>setModal('info')}><BookOpen/></Button>
    {document.fullscreenEnabled&&<Button cn="expand" label={full?'退出全屏':'全屏'} fn={()=>{if(full)document.exitFullscreen();else document.documentElement.requestFullscreen()}}>{full?<Shrink/>:<Expand/>}</Button>}
   </div>
  </header>
  {stage!=='ready'&&<div className="loading" role="status"><Wreath/><div>{stage==='loading'?statue?'正在载入雕像扫描':world?'正在展开帝国地图':'正在构建三维场景':stage==='webgl'?'当前浏览器未能启动 WebGL 2，请启用硬件加速后重试。':'模型未能载入'}</div>{stage!=='loading'&&<button onClick={()=>location.reload()}>重新加载</button>}</div>}
  {stage==='ready'&&<>
   {(!isMap||selected)&&<Details r={r} close={close} lens={<div className="lens" role="group" aria-label="雕像投影方式">
    <button aria-pressed={!perspective} onClick={()=>setPerspective(false)} title="按相同比例查看各部位">正交</button>
    <button aria-pressed={perspective} onClick={()=>setPerspective(true)} title="按镜头距离显示近大远小">透视</button>
   </div>}/>}
   {!isMap&&<button className="return" onClick={close}><ArrowLeft size={16}/>返回地图</button>}
   {isMap&&<div className="navigation"><nav>
    <button onClick={()=>jump('world')} className={world?'chosen':''}><Globe2/>帝国全图</button>
    <button onClick={()=>jump('rome')} className={r.view==='rome'?'chosen':''}><Landmark/>罗马城</button>
    <button className={area?'chosen':''} onClick={()=>setModal('landmarks')}><Box/>各地名胜</button>
    <button onClick={()=>setModal('index')}><ScrollText/>古迹名录</button>
   </nav></div>}
   <div className="map-tools">
    {isMap&&<Button label="正北朝上" fn={()=>act('north')} cn="compass"><Rose/></Button>}
    <div className="stack">
     <Button label="放大" fn={()=>act('in')}><Plus/></Button>
     <Button label="缩小" fn={()=>act('out')}><Minus/></Button>
     <Button label="复位视角" fn={()=>act('home')}><LocateFixed/></Button>
     {isMap?<Button label="切换俯视与斜视" fn={()=>act('tilt')}><Mountain/></Button>:<Button label="切换光照方向" fn={()=>act('light')}><SunMedium/></Button>}
    </div>
   </div>
   {isMap&&!area&&<button className="feature" onClick={()=>go('statue')} aria-label="查看奥古斯都像">
    <div className="bust"/><span><small>雕 塑 特 写</small><b>奥古斯都像</b><em>查看 3D 模型 <ArrowUpRight size={13}/></em></span>
   </button>}
   <div className="legend">{isMap?world?<>{layers.domain&&<span><i className="line"/>帝国疆界示意</span>}<span><i className="circle"/>城市</span><button className="legend-cube" onClick={()=>setModal('landmarks')}><Box size={14}/>三维地标</button></>:<span><Info size={13}/>公元 14 年 · {area?'局部复原':layers.blocks?'街区为推定':'仅显示遗迹'}</span>:<span><Orbit size={15}/>拖动旋转　滚轮缩放</span>}</div>
   {isMap&&<div className="guide"><Mouse size={13}/>拖动平移　·　滚轮缩放　·　右键旋转</div>}
   {area&&<>
    <button className="citytitle" aria-label={area.cn+'导览'} onClick={()=>setModal('area')}><MapPin size={15}/>{area.cn}<i/>导览<ChevronDown size={14}/></button>
    {!selected&&<div className="district-links">
     <button onClick={close}><ArrowLeft size={15}/>城市位置</button>
     {sibling&&<button onClick={()=>visit(sibling.id)}>{sibling.cn}<ArrowUpRight size={15}/></button>}
    </div>}
   </>}
   {r.view==='rome'&&<button className="citytitle" aria-label="罗马城导览" onClick={()=>setModal('romeIntro')}><MapPin size={15}/>罗马城 <i/> 城市导览 <ChevronDown size={14}/></button>}
  </>}
  {modal&&<div className={'cover '+modal} onMouseDown={e=>{if(e.target===e.currentTarget)setModal('')}}>
   <section role="dialog" aria-modal="true" aria-label={modal==='area'?'分区导览':modal==='landmarks'?'各地名胜':modal==='layers'?'图层':modal==='info'?'资料与说明':modal==='romeIntro'?'罗马城导览':'古迹名录'} className="dialog">
    <Button label="关闭" fn={()=>setModal('')} cn="close"><X size={18}/></Button>
    {modal==='area'&&area?<AreaGuide area={area} jump={visit}/>:modal==='landmarks'?<Landmarks select={id=>{setModal('');if(id==='roma')jump('rome');else if(areaFor(id))visit(id);else go('model',id)}}/>:modal==='info'?<About/>:modal==='romeIntro'?<CityGuide jump={id=>{setModal('');if(id==='wide'){if(r.id)go('rome');window.setTimeout(()=>act('wide'),100)}else go('rome',id)}}/>:modal==='layers'?<>
     <h3><Layers3 size={17}/> 地图图层</h3>
     {options.map(([key,title])=><button className="layer" aria-pressed={layers[key]} key={key} onClick={()=>setLayers({...layers,[key]:!layers[key]})}>{title}<i>{layers[key]&&<Check size={14}/>}</i></button>)}
    </>:<Directory close={()=>setModal('')} search={modal==='search'}/>}
   </section>
  </div>}
 </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
