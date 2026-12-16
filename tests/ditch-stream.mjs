// Move the camera between the near bank, open turf and the return line.
// Reuse one uploaded tile, just as the rolling field does out of view.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const gpu=process.env.GL!=='1',out=process.env.OUT
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:560,height:315}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/writeBuffer|validation error/i.test(m.text()))errors.push(m.text())})
 await p.route('**/ditch.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'ditch.html?graphics='+(gpu?'gpu':'gl'))
 const rows=await p.evaluate(async()=>{
  const {T}=await import('/tests/lens-chart.ts'),{renderer}=await import('/web/render.ts')
  const {xc}=await import('/content/courses.ts'),{trenchCutter}=await import('/web/excavate.ts')
  const canvas=document.querySelector('canvas'),{r,backend}=await renderer(canvas)
  r.setSize(560,315)
  const gates=xc.g.filter(g=>g.k===6).map(g=>({...g,p:[0,0]}))
  const rows=[]
  for(const n of [20,60,100]){
   const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,560/315,.1,100)
   scene.background=new T.Color(0x51291a)
   const grid=new T.PlaneGeometry(140,140,n,n).rotateX(-Math.PI/2)
   const cut=trenchCutter(grid,320)
   scene.add(new T.Mesh(grid,new T.MeshBasicMaterial({color:0x91b245})))
   for(const [i,g] of [null,gates[0],null,gates[1],gates[2],gates[0],null].entries()){
    const [x,z]=g?.d??[0,1]
    camera.position.set(-x*4,5,z*4)
    camera.lookAt(x*.8,0,-z*.8)
    cut(g?[g]:[])
    r.render(scene,camera)
    const src=canvas.toDataURL()
    const img=new Image();img.src=src;await img.decode()
    const c=document.createElement('canvas');c.width=560;c.height=315
    const ctx=c.getContext('2d');ctx.drawImage(img,0,0)
    const pix=ctx.getImageData(0,0,560,315).data
    let gap=0
    for(let k=0;k<pix.length;k+=4)if(pix[k]>pix[k+1])gap++
    rows.push({backend,n,i,ditch:g?.num??0,bits:grid.index.array.BYTES_PER_ELEMENT*8,gap,src:n===60?src:undefined})
   }
  }
  return rows
 })
 if(out)mkdirSync(out,{recursive:true})
 for(const {src,...r} of rows){
  if(src&&out)writeFileSync(out+'/'+r.i+'.png',Buffer.from(src.split(',')[1],'base64'))
  console.log(r.backend,r.bits,r.n,r.i,r.ditch,r.gap)
 }
 assert.deepEqual(errors,[])
 assert(rows.every(r=>r.backend===(gpu?'WebGPU':'WebGL 2')))
 for(const row of rows)assert(row.ditch?row.gap>10000:row.gap===0,JSON.stringify({...row,src:undefined}))
 const areas=rows.filter(r=>r.ditch).map(r=>r.gap)
 assert(Math.max(...areas)-Math.min(...areas)<60,'Trench changed area after a turn')
}finally{await b.close()}
