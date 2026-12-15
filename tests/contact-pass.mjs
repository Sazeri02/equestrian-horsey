// Isolate depth shading from antialiasing and the colours of the venue.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 const results=await page.evaluate(async()=>{
  const T=await import('/node_modules/three/build/three.module.js')
  const {edgePass}=await import('/web/resolve.ts')
  const r=new T.WebGLRenderer({antialias:true}),scene=new T.Scene(),eye=new T.PerspectiveCamera(39,1.5,.04,1800)
  const mat=new T.MeshBasicMaterial({color:0xababab,side:T.DoubleSide})
  const plane=new T.Mesh(new T.PlaneGeometry(50,50),mat)
  plane.rotation.x=-Math.PI/2
  const block=new T.Mesh(new T.BoxGeometry(.5,.5,.5),mat)
  block.position.y=.25
  scene.background=new T.Color(0xababab)
  scene.add(plane,block)
  eye.position.set(.68,.9,1.45);eye.lookAt(0,.23,0)
  const gl=r.getContext(),results=[]
  for(const compact of [false,true]){
   const pass=edgePass(r,true,compact)
   for(const w of [384,576,384]){
    const h=w*2/3
    r.setSize(w,h)
    eye.setViewOffset(w,h,0,.09*h,w,h)
    function capture(visible){
     block.visible=visible;pass(scene,eye)
     const out=new Uint8Array(w*h*4)
     gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,out)
     if(gl.getError()!==0)throw Error('readback failed')
     return out
    }
    const clear=capture(false),hit=capture(true)
    eye.near=.32;eye.updateProjectionMatrix();capture(false)
    eye.near=.04;eye.updateProjectionMatrix()
    const repeat=capture(true)
    let inside=0,flat=0,shadow=0,peak=0,changed=0
    for(let j=0;j<h*w*4;j+=4){
     if((j/4)%w>1&&(j/4)%w<w-2&&j/4>2*w&&j/4<(h-2)*w)inside=Math.max(inside,Math.abs(clear[j]-171))
     flat=Math.max(flat,Math.abs(clear[j]-171))
     peak=Math.max(peak,clear[j]-hit[j])
     if(clear[j]-hit[j]>7)shadow++
     if(hit[j]!==repeat[j])changed++
    }
    results.push({compact,w,inside,flat,shadow,peak,changed})
   }
   pass.dispose()
  }
  r.dispose()
  return results
 })
 console.table(results)
 assert.deepEqual(errors,[])
 for(const m of results)assert(m.flat<=1&&m.shadow>50&&m.peak>=16&&m.changed===0)
}finally{await browser.close()}
