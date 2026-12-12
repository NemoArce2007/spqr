// Bundle the static build for a file:// URL with no local server.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const read=name=>readFileSync('dist/'+name,'utf8')
const binary=(name,type)=>'data:'+type+';base64,'+readFileSync('dist/'+name).toString('base64')
let page=read('index.html')
let css=read(page.match(/href="\/(assets\/[^"]+\.css)"/)[1])
let js=read(page.match(/src="\/(assets\/[^"]+\.js)"/)[1])
page=page.replace(/<link rel="preload"[^>]*>/,'').replace('/mark.svg',binary('mark.svg','image/svg+xml'))
for(const [name,type] of Object.entries({'serif.woff2':'font/woff2','Cinzel.ttf':'font/ttf','portrait.webp':'image/webp'}))
 css=css.replaceAll('/'+name,binary(name,type))
const files={'software-notices.txt':'text/plain','control.png':'image/png','mediterranean.webp':'image/webp','terrain.bin':'application/octet-stream','augustus.glb':'model/gltf-binary','terrain-attribution.txt':'text/plain','Cinzel-OFL.txt':'text/plain','NotoSerif-OFL.txt':'text/plain'}
let table=''
for(const [name,type] of Object.entries(files)){
 const file=['"',"'",String.fromCharCode(96)].map(q=>q+'/'+name+q).find(f=>js.includes(f))
 if(!file)throw Error('Missing reference to '+name)
 const varname='atlasFile'+name.replace(/[^a-zA-Z]/g,'')
 table+='const '+varname+'=URL.createObjectURL(new Blob([Uint8Array.from(atob("'+readFileSync('dist/'+name).toString('base64')+'"),c=>c.charCodeAt(0))],{type:"'+type+'"}));\n'
 js=js.replaceAll(file,varname)
}
page=page.replace(/<link rel="stylesheet"[^>]*>/,()=>'<style>'+css+'</style>').replace(/<script type="module"[^>]*><\/script>/,()=>'<script type="module">'+table+js.replace(/<\/script/gi,'<\\/script')+'</script>')
mkdirSync('outputs',{recursive:true})
writeFileSync('outputs/罗马帝国·奥古斯都时期.html',page)
console.log('Offline atlas ready', (Buffer.byteLength(page)/1024**2).toFixed(1),'MiB')
