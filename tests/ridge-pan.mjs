import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../review/ridge'
mkdirSync(root,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 for(const [id,base] of [['before',process.env.BEFORE],['after',process.env.BASE]]){
  const p=await b.newPage({viewport:{width:960,height:360}}),errors=[]
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/hills.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
  await p.goto(base+'hills.html')
  await p.evaluate(async()=>{
   const T=await import('/node_modules/three/build/three.module.js')
   const {atmosphere}=await import('/web/weather.ts')
   const {daylightAxis}=await import('/web/mast.ts')
   const canvas=document.querySelector('canvas')
   const r=new T.WebGLRenderer({canvas,antialias:true})
   r.setSize(960,360)
   window.take=async night=>{
    const scene=new T.Scene()
    const sky=new T.Group()
    scene.add(sky)
    const sun=night?new T.Vector3(31,21,-32):daylightAxis(0)
    atmosphere(sky,0,night,{sun,late:false,soft:false,sky:night?0x303960:0xfff4d9,mid:night?0x121e3b:0x88bfe9,zenith:night?0x050a1b:0x245a9a,key:night?0xe6f1ff:0xffefd6,fill:night?0xb4d0fc:0xe0eeff,fog:night?0x1b2538:0xdde4e5},false)
    const lens=new T.PerspectiveCamera(19,960/360,.035,1800)
    lens.position.set(0,2.6,0)
    const frames=[]
    for(let i=-4;i<=4;i++){
     await new Promise(requestAnimationFrame)
     lens.lookAt(53+2.35*i,11,65)
     r.render(scene,lens)
     frames.push(canvas.toDataURL('image/jpeg',.971).split(',')[1])
    }
    for(const o of sky.children){o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()}
    return frames
   }
  })
  for(const night of [false,true]){
   const frames=await p.evaluate(n=>window.take(n),night)
   assert.deepEqual(errors,[])
   frames.forEach((data,i)=>writeFileSync(root+'/'+id+Number(night)+'-'+i+'.jpg',Buffer.from(data,'base64')))
  }
  await p.close()
 }
}finally{await b.close()}
