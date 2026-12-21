import {readFileSync,writeFileSync,readdirSync,copyFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
let hash=d=>createHash('sha256').update(d).digest('hex')
for(let [source,name] of [['@fontsource/barlow-condensed/LICENSE','Barlow'],['@fontsource-variable/manrope/LICENSE','Manrope'],['three/LICENSE','Three']])copyFileSync('node_modules/'+source,'dist/'+name+'-license.txt')
let files=readdirSync('dist',{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>(f.parentPath+'/'+f.name).slice(5)).filter(name=>name!=='sw.js'&&name!=='manifest.json').sort()
let manifest=files.map(id=>{
 const buf=readFileSync('dist/'+id)
 if(id.startsWith('light/')){
  const day=id.includes('orlando_stadium')
  return {id,author:day?'Dimitrios Savva and Greg Zaal':'Sergej Majboroda',source:'https://polyhaven.com/a/'+(day?'orlando_stadium':'stadium_01'),rights:'CC0 1.0',status:'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),modification:'Original Radiance HDR. Highlights compressed in memory before prefiltering.',estimatedResident:1024*512*8}
 }
 if(id.startsWith('footing/')){
  const grass=id.includes('grass_ground')
  return {id,author:grass?'Charlotte Baglioni':'Dimitrios Savva',source:'https://polyhaven.com/a/'+(grass?'grass_ground':'dense_sand'),rights:'CC0 1.0',status:'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),modification:'Original 1K JPEG, sampled in the arena material',estimatedResident:Math.ceil(1024*1024*4*4/3)}
 }
 if(id==='woodland.webp')return {id,author:'The Last Stride',source:'tools/tree-camera.ts',rights:'Original procedural vegetation',status:'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),modification:'Sixteen tree crowns from orthographic views of Attica species, WebP',estimatedResident:1024*1024*4*4/3}
 if(id==='cypress.webp')return {id,author:'The Last Stride',source:'tools/cypress.cpp',rights:'Original procedural timber and limestone',status:'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),modification:'Long grain, knots, four radial end cuts and veined stone, WebP',estimatedResident:2048*1024*4*4/3}
 if(id==='annuals.webp'||id==='petals.webp')return {id,author:'The Last Stride',source:'tools/annuals.ts',rights:'Original procedural planting',status:'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),modification:'Seeded flower and leaf albedo or surface normal sheet, WebP',estimatedResident:512*512*4*4/3}
 if(id==='foliage.webp')return {id,author:'The Last Stride',source:'tools/foliage.cpp',rights:'Original procedural foliage',status:'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),modification:'Leaf and branch atlas with directional and skylight transmission, WebP',estimatedResident:1024*1024*4*4/3}
 if(id==='heath.webp')return {id,author:'The Last Stride',source:'tools/foliage.cpp',rights:'Original procedural foliage',status:'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),modification:'Cut brush sprays with directional and skylight transmission, WebP',estimatedResident:1024*256*4*4/3}
 if(id.startsWith('relief/'))return {id,author:'The Last Stride',source:'tools/relief.cpp',rights:'Original procedural landscapes',status:'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),modification:'Terrain light maps traced from the venue skyline and daylight direction, WebP',estimatedResident:6144*960*4*4/3}
 if(id.startsWith('sky/'))return {id,author:'The Last Stride',source:'tools/clouds.cpp',rights:'Original procedural volume',status:'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),modification:'Ray-marched upper hemisphere, WebP with a 3584 by 896 dome and a reduced texture in compact scenery',estimatedResident:Math.ceil(3584*896*4*4/3)}
 if(id.startsWith('stable/'))return {id,author:'The Last Stride',source:'tools/stable.mjs',rights:'Original 3D horse render',status:'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),modification:'Cinematic horse rendered to transparent WebP',estimatedResident:512*368*4}
 if(id==='sound/stride.wav')return {id,author:'craigsmith, gbnelso, Garuda1982 and mrrap4food',source:'Freesound CC0 recordings via tools/field_audio.py, see docs/field-audio.md',rights:'CC0 1.0',status:'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),modification:'Forty trimmed, filtered and faded mono cues at 24 kHz',clips:[{duration:10.72}],estimatedResident:buf.length}
 if(id.startsWith('sound/')){
  const duration=({'tribune.mp3':6.15,'hillside.mp3':10.77,'finish.mp3':3.88,'before-the-bell.mp3':58.72})[id.slice(6)]
  if(!duration)throw Error('Missing credit '+id)
  return {id,author:'The Last Stride with Suno',source:'audio-source/'+id.slice(6)+' via tools/sound.py',rights:'Suno generated output, see docs/sound.md',status:'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),modification:'Stereo edit, gain and encode at 32 kHz',clips:[{duration}],estimatedResident:Math.ceil(duration*32000)*8}
 }
 const author=id.includes('barlow')||id.includes('Barlow')?'Barlow Project Authors':id.includes('manrope')||id.includes('Manrope')?'Manrope Project Authors':id.includes('Three')?'Three.js authors':'The Last Stride'
 const glb=id.endsWith('.glb'),lite=glb&&id.includes('lite')
 return {id,author,source:id==='extension.json'?'tests/studies/extension.ts':id==='thalia.json'?'tests/push-off.ts':id==='orion.json'?'tests/orion.ts':glb?'tools/sculpt.py'+(lite?' --lite':''):id.endsWith('wasm')?'sim/'+id.slice(0,-5)+'.cpp':id.includes('woff')?'npm / Fontsource':'Vite / web and content',rights:author.includes('Project')?'OFL 1.1':author.includes('Three')?'MIT':'Original work with bundled dependencies credited in licenses',status:glb?'development sculpt':'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),modification:glb?'Implicit field, smoothed retopology, four joint envelopes per vertex, forehand conditioning in tools/forehand.py, directional field and masks in tools/groom.py, triangle order in tools/locality.mjs':'See build recipe',orientation:glb?'Y up, +X forward, +Z right':null,scale:glb?'metres':null,lods:glb?[lite?18000:80000]:[],clips:glb?['procedural pose evaluation in web/pair.ts']:[],texture:glb?lite?'linear vertex colour, hair direction and skin masks':'linear vertex colour, packed hair direction, occlusion and skin masks with procedural detail':'runtime',estimatedResident:glb?buf.length*2:buf.length}
})
writeFileSync('dist/manifest.json',JSON.stringify(manifest,null,2))
let version=hash(JSON.stringify(manifest)).slice(0,16)
console.log({version,bytes:manifest.reduce((n,f)=>n+f.bytes,0),gzip:manifest.reduce((n,f)=>n+f.gzip,0)})
// Staging adds a private link to index.html, all package data and scripts stay identical.
const records=manifest.map(m=>['./'+m.id,m.id==='index.html'?null:m.sha256])
records.push(['./manifest.json',hash(readFileSync('dist/manifest.json'))])
writeFileSync('dist/sw.js',`const version='${version}', files=${JSON.stringify(records)}\n`+readFileSync('tools/worker.js','utf8'))
