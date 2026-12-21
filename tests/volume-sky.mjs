// Inspect the camera-facing sky after the same decoding and row flip as a
// race. The frame uses the real ridge meshes with no foreground occluders.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
const gpu=process.env.GPU==='1',low=process.env.LOW==='1'
const fallback=process.env.FALLBACK==='1'
const out=process.env.OUT||'../hemispheres'
mkdirSync(out,{recursive:true})
const backend=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...backend]})
try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/validation error|device lost/i.test(m.text()))errors.push(m.text().slice(0,200))})
 await p.route('**/hemisphere.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'hemisphere.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async ({low,gpu,fallback})=>{
  const {renderer}=await import('/web/render.ts')
  const {r,backend}=await renderer(document.querySelector('canvas'))
  if((backend==='WebGPU')!==gpu)throw Error(backend)
  const T=(await import('/tests/lens-chart.ts')).T
  const {illumination}=await import('/web/venue.ts')
  const {atmosphere,loadSkies}=await import('/web/weather.ts')
  const {visit}=await import('/content/circuit.ts')
  const {schooling,dressage}=await import('/content/courses.ts')
  const cam=new T.PerspectiveCamera(40,2,.05,1800)
  cam.position.set(0,2,0)
  r.setSize(1080,540)
  if(!fallback)await loadSkies()
  window.bake=(id,yaw,angle)=>{
   const site=id>=10?0:id
   const c=id===10?dressage('test','Schooling test'):visit(schooling,site,0,site>=5,id===11)
   const light=illumination(c)
   const scene=new T.Scene(),sky=new T.Group()
   scene.add(sky)
   const start=performance.now()
   atmosphere(sky,site,!!c.night,light,low)
   const bands=[0,1,2].map(k=>sky.getObjectByName('Distant ridge '+k))
   const forest=sky.getObjectByName('Lower mountain woodland')
   if(!!forest===[5,7,8].includes(site))throw Error('Unexpected forest layout at '+site)
   if(forest){
    if(bands[2].material.alphaTest>0)throw Error('Invisible soil under trees')
    const {position,uv}=forest.geometry.attributes
    if(position.count<10000||position.count!==uv.count||position.count%4)throw Error('Missing trees')
    for(let i=0;i<position.count;i+=4){
     const h=position.getY(i+2)-position.getY(i)
     if(!(h>.3&&h<14&&Number.isFinite(position.getX(i)+position.getZ(i))))throw Error('Invalid trunk at '+i)
    }
   }
   const map=bands[0].material.lightMap
   const expected=!fallback&&[0,2,6,10].includes(id)
   if(!!map!==expected)throw Error('Unexpected terrain lighting at '+id)
   if(map){
    if(map.channel!==1||map.image.width!==(low?3072:6144))throw Error('Incorrect terrain resolution')
    for(const [k,band] of bands.entries()){
     const {position:p,uv1:uv}=band.geometry.attributes
     if(!uv||uv.count!==p.count||band.material.lightMap!==map)throw Error('Missing terrain coordinates')
     const rows=band.userData.meridian/6+1
     for(let j=0;j<rows;j++){
      const i=p.count-rows+j
      if(Math.abs(uv.getX(i)-uv.getX(j)-1)>1e-6||uv.getY(i)!==uv.getY(j))throw Error('Terrain seam')
     }
     for(let j=0;j<p.count;j++){
      if(uv.getY(j)*3<=k||uv.getY(j)*3>=k+1)throw Error('Wrong mountain strip')
     }
    }
   }
   const tex=sky.getObjectByName('Cloud layer').material.map
   const {width,height,data}=tex.image
   const ms=Math.round(performance.now()-start)
   let seam=0,inside=0,lo=255,hi=0,base=0,zenith=0
   for(let j=0;j<height;j++){
    const row=j*width*4
    seam+=Math.abs(data[row+1]-data[row+4*width-3])
    for(let i=0;i<width;i++){
     const k=row+i*4,g=data[k+1]
     if(data[k+3]!==255)throw Error('Transparent sky')
     if(i)inside+=Math.abs(data[k-3]-g)
     lo=Math.min(lo,g);hi=Math.max(hi,g)
     if(j===0)base+=g
     if(j===height-1)zenith+=g
    }
   }
   const a=yaw*Math.PI/180
   cam.lookAt(Math.sin(a),2+Math.tan(angle*Math.PI/180),Math.cos(a))
   r.render(scene,cam)
   const jpg=r.domElement.toDataURL('image/jpeg',.96).split(',')[1]
   for(const o of sky.children)if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}
   return {width,lo,hi,base:base/width,zenith:zenith/width,seam:seam/height,inside:inside/(width-1)/height,name:tex.name,ms,jpg}
  }
 },{low,gpu,fallback})
 for(const id of (process.env.SITES||'0,1,2,3,4,5,6,7,9,10,11').split(',').map(Number)){
  const {jpg,...s}=await p.evaluate(args=>window.bake(...args),[id,Number(process.env.YAW||-143),Number(process.env.ANGLE||17)])
  console.log(id,JSON.stringify(s))
  assert.deepEqual(errors,[])
  assert.equal(s.name,fallback?'Procedural sky':'Volume sky '+id)
  assert.equal(s.width,low?1536:fallback?2560:3584)
  assert.ok(s.base>s.zenith,'inverted dome')
  assert.ok(s.hi-s.lo>35)
  assert.ok(s.seam<4*s.inside+2,'visible longitude seam')
  writeFileSync(out+'/'+id+'.jpg',Buffer.from(jpg,'base64'))
 }
}finally{await b.close()}
