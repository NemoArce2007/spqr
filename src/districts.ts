// Horizontal positions in metres, estimated from published site plans.
// All orientations are relative to north. Heights are local to each study area.
export type Feature={
 id:string;cn:string;latin:string;x:number;y:number;z:number;angle:number
 h:number;span:number;az:number;note:string;url:string;model?:string
}
export type District={
 id:string;city:string;cn:string;latin:string;note:string;url:string
 span:number;az:number;angle:number;items:Feature[]
}
const RAD=Math.PI/180
const athensPlan='https://projects.mcah.columbia.edu/svg/ParthenonGlossary/AcropolisPlan/PlanToTerms/'
const ysma=(name:string)=>'https://www.ysma.gr/en/monuments/'+name+'/'
const guide=(p:number)=>'https://pompeiisites.org/wp-content/uploads/A-Guide-to-the-Pompeii-Excavations-2.pdf#page='+p
function point(id:string,cn:string,latin:string,x:number,y:number,z:number,angle:number,h:number,span:number,az:number,note:string,url:string,model?:string):Feature{
 return {id,cn,latin,x,y,z,angle,h,span,az,note,url,model}
}
// The two Pompeian street grids have different axes. Rotate their local coordinates separately.
function district(id:string,city:string,cn:string,latin:string,note:string,url:string,span:number,az:number,angle:number,points:Feature[]):District{
 const c=Math.cos(angle*RAD),s=Math.sin(angle*RAD)
 return {id,city,cn,latin,note,url,span,az,angle,items:points.map(p=>({...p,x:p.x*c+p.z*s,z:p.z*c-p.x*s,angle:p.angle+angle,az:p.az+angle}))}
}
export const districts:District[]=[
 district('athens','athens','雅典卫城','Acropolis','从西侧山门进入台地，帕特农神庙的东面就是供奉罗马女神与奥古斯都的小圆庙。图中只选取有平面依据的纪念建筑。卫城山体及台地高差为示意，未补画下城。',athensPlan,308,13,0,[
  point('parthenon','帕特农神庙','Parthenon',9.8,0,26.9,105,18,70,70,'公元前 5 世纪的多立克式神庙。正背面各八柱，长边各十七柱。三层台阶、外围柱廊和内殿按整体关系表现，未补塑山墙雕像。',ysma('parthenon'),'athens'),
  point('erechtheion','厄瑞克忒翁神庙','Erechtheion',-4,-.35,-34,96,10,29,28,'东部供奉雅典娜，西部地面低约三米。北廊由六根爱奥尼柱支承，西南角是女像柱廊。模型用简化轮廓标出六尊女像的位置，省去面貌与纹饰。',ysma('erechtheion')),
  point('propylaia','卫城山门','Propylaia',-111.9,-5,6.4,102,13,52,-57,'中央门厅东西两面各有六根多立克柱，中墙开五道门。西侧较深，设三对爱奥尼柱。北翼有内室，南翼只建了门廊。坡道与屋顶高度为示意。',ysma('propylaia')),
  point('roma-augustus','罗马与奥古斯都神庙','Templum Romae et Augusti',65.4,0,12,105,7,14,57,'圆形神庙位于帕特农神庙东侧中轴线上，献给罗马女神和奥古斯都。按奉献铭文研究所述的九柱、约 8.6 米直径复原。屋顶坡度属推定。','https://www.atticinscriptions.com/inscription/IGII2/3173'),
  point('athena-nike','雅典娜胜利神庙','Temple of Athena Nike',-134,-4.9,26,88,6.4,15,52,'山门西南角的台堡上是一座小型爱奥尼式神庙，东西两端各有四柱。柱基平面约 8.27 × 5.64 米。栏板与檐部的精细浮雕没有补绘。',ysma('temple-of-athena-nike')),
  point('agrippa-athens','阿格里帕纪念碑基座','Monument of Agrippa',-138.6,-9,.4,12,9.5,17,-57,'较早的希腊化时期纪念碑后来改献阿格里帕。台阶以上约 9.5 米，以灰蓝色大理石砌筑主体。此处保留基座，未复原顶部已失的青铜群像。',ysma('monument-of-agrippa')),
  point('chalkotheke','青铜器库','Chalkotheke',-55.3,-1.8,44.4,-17.6,8,45,-166,'卫城南侧存放公共物资的库房。依平面图表现为长厅与北侧柱廊，檐高、覆瓦及柱列间距是推定。',athensPlan)
 ]),
 district('pompeii','pompeii','庞贝竞技场区','Pompeii · Regio II','竞技场与大练身场隔街相望。城门在两者的西南面。这里展示东南角的主要公共设施，街墙与地形为示意，相邻住宅未复原。可从本区导览切换到剧场区。',guide(28),294,45,31,[
  point('amphitheatre','庞贝圆形竞技场','Amphitheatrum',64,0,2,0,17,143,-31,'约公元前 70 年建成，早于奥古斯都统治。围绕椭圆形场地布置分级座席，外侧阶梯通往高处。入口分布及座席分区经过简化。',guide(34),'pompeii'),
  point('palaestra','大练身场','Palaestra Grande',-65,0,-3,0,7,145,53,'公元 1 世纪初为年轻公民兴建。庭院北、西、南三面有柱廊，中央泳池约 35 × 23 米。外廓按遗址平面估算，柱列和树木仅示意空间关系。',guide(35)),
  point('nocera','诺切拉门','Porta Nocera',-133,0,78,10,9,42,29,'通往诺切拉的道路从此离开庞贝。城门始建于萨莫奈人时期，后来多次修缮。依据券顶通道和两侧墙体复原轮廓，不沿用后期降低的路面高度。',guide(38))
 ]),
 district('theatres','pompeii','庞贝剧场区','Pompeii · Regio VIII','大剧场依坡而建，向南连接观众休息的四面柱廊。小剧场带有屋顶，西侧可经三角广场前往萨莫奈练身场。这里只表现公共建筑群，未重建四周街坊。',guide(103),243,44,35,[
  point('teatro-grande','庞贝大剧场','Theatrum Magnum',0,0,-24,0,13,75,142,'大剧场最早建于公元前 2 世纪中叶。铭文记载了奥古斯都时代的改造，工程包括舞台、遮阳篷设施及座位编号。模型表现依坡展开的分区看台，省略帷幕和后期装饰。',guide(113)),
  point('quadriporticus','剧场四面柱廊','Quadriporticus',1,0,50,0,7,72,29,'围绕庭院的 74 根多立克式凝灰岩柱为观众提供幕间休息的场所。公元 62 年地震之后，这里才改作角斗士营房。模型按早期功能表现，边间未细分。',guide(114)),
  point('odeon','庞贝小剧场','Theatrum Tectum',54,0,0,0,14,40,-34,'约公元前 79 年建造。这个有顶剧场可供演出和音乐表演，长方形外墙围住看台。模型保留覆盖屋顶，屋架与屋面高度为推定。',guide(115)),
  point('triangular','三角广场','Forum Triangulare',-58,6,-56,0,6,103,171,'广场坐落在面向萨尔诺河谷的高处。北面有六柱入口，沿场地两侧的柱廊约建于公元前 2 世纪。入口、柱廊转折及坡缘作简化处理。',guide(110)),
  point('doric','多立克神庙遗址','Tempio Dorico',-71,6,10,27,1.4,38,127,'这处圣所可追溯到公元前 6 世纪，与雅典娜和赫拉克勒斯的崇拜有关。奥古斯都时代的上部保存状况难以确定，因此只展示基址与台阶。',guide(111)),
  point('samnite','萨莫奈练身场','Palaestra Samnitica',-28,6,-65,0,5,34,49,'公元前 2 世纪的练身场与三角广场相通。邻近伊西斯神庙改建时，东侧柱廊被拆。此处按较早的围合庭院表达，柱间距和屋顶为推定。',guide(112))
 ])
]
export const areaFor=(id:string)=>districts.find(d=>d.id===id||d.items.some(p=>p.id===id))
export const featureFor=(id:string)=>areaFor(id)?.items.find(p=>p.id===id)
export const districtCities=districts.filter(d=>d.id===d.city)
export const localFeatures=districts.flatMap(d=>d.items)
