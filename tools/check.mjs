import fs from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
import assert from 'node:assert/strict'
const read=name=>fs.readFileSync('src/'+name,'utf8')
const transcode=code=>stripTypeScriptTypes(code,{mode:'transform'}).replace("from 'three'","from "+JSON.stringify(import.meta.resolve('three')))
const source=read('data.ts').replace("import catalogue from './places.json'","const catalogue = "+read('places.json'))
async function load(code){return import('data:text/javascript;base64,'+Buffer.from(transcode(code)).toString('base64'))}
const {sites,cities,places,others,asSite}=await load(source)
const masonry=await load(read('masonry.ts'))
const {building}=masonry
const {districts,localFeatures}=await load(read('districts.ts'))
assert.equal(new Set([...districts,...localFeatures].map(d=>d.id)).size,districts.length+localFeatures.length)
for(const c of cities.filter(c=>c.landmark||c.id==='roma')){
 assert(fs.statSync('src/previews/'+c.id+'.webp').size>2000)
}
globalThis.testAssets={masonry,cities,asSite}
const {buildDistrict}=await load(read('districtModel.ts')
 .replace("from './masonry'","=globalThis.testAssets.masonry").replace('import {Batch,','const {Batch,')
 .replace("import {cities,asSite} from './data'","const {cities,asSite}=globalThis.testAssets")
 .replace("import {architectureMaterial} from './rome'","const architectureMaterial=()=>new T.MeshStandardMaterial()"))
let districtFaces=0
for(const d of districts){
 assert(cities.some(c=>c.id===d.city))
 for(const f of d.items){
  assert(f.url.startsWith('https://'))
  assert([f.x,f.y,f.z,f.span,f.az,f.angle].every(Number.isFinite),f.id)
 }
 const {group,pick}=buildDistrict(d)
 assert.equal(pick.length,d.items.length)
 for(const child of group.children){
  const g=child.geometry
  assert(g.attributes.position.count>0&&g.index.count>0,d.id+' '+child.name)
  assert(g.attributes.position.array.every(Number.isFinite),child.name)
  assert(g.index.array.every(i=>i<g.attributes.position.count),child.name)
  districtFaces+=g.index.count/3
  g.dispose()
 }
}
delete globalThis.testAssets
assert.equal(new Set(sites.map(s=>s.id)).size,sites.length)
assert.equal(new Set(places.map(s=>s.slug)).size,places.length)
assert.equal(new Set(cities.map(s=>s.id)).size,cities.length)
assert.equal(sites.length+others.length-1,places.length)
const all=[...sites,...cities.filter(c=>c.landmark).map(asSite)]
let tris=0
for(const s of all){
 const mesh=building(s)
 assert([s.x,s.z,s.w,s.d,s.h,s.angle].every(Number.isFinite),s.id)
 assert(mesh.attributes.position.array.every(Number.isFinite),s.id)
 assert(mesh.attributes.normal.array.every(Number.isFinite),s.id)
 assert(mesh.index.array.every(i=>i<mesh.attributes.position.count),s.id)
 assert(mesh.index.count>0,s.id)
 assert(mesh.attributes.position.count===mesh.attributes.color.count,s.id)
 assert(s.url.startsWith('https://'),s.id)
 tris+=mesh.index.count/3
 mesh.dispose()
}
assert.equal(fs.statSync('public/terrain.bin').size,896*599*2)
const buf=fs.readFileSync('public/augustus.glb')
assert.equal(buf.toString('ascii',0,4),'glTF')
const meta=JSON.parse(buf.toString('utf8',20,20+buf.readUInt32LE(12)))
const faceCount=meta.accessors[meta.meshes[0].primitives[0].indices].count/3
console.log({cities:cities.length,rome:sites.length,districts:districts.length,districtFeatures:localFeatures.length,distinctFeatures:all.length+localFeatures.filter(f=>!f.model).length,districtFaces,records:places.length,located:places.filter(p=>p.x!==undefined).length,triangles:tris,sculpture:faceCount})
