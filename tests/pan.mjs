// A moving trackside camera should integrate distant lateral motion.
// Across a silhouette, red foreground pixels must stay out of the stands.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 const rows=await page.evaluate(async()=>{
  const T=await import('/node_modules/three/build/three.module.js')
  const {edgePass}=await import('/web/resolve.ts'),{exposure}=await import('/web/panning.ts')
  const r=new T.WebGLRenderer(),gl=r.getContext(),world=new T.Scene(),eye=new T.PerspectiveCamera(32,1,.04,1800)
  const plane=new T.PlaneGeometry(1,1)
  function panel(distance,side){
   const mesh=new T.Mesh(plane,new T.ShaderMaterial({
    vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'void main(){float c=mix(.042,.52,step(1.,mod(gl_FragCoord.x,2.)));gl_FragColor=vec4(c,'+(side<0?'0.,0.':'c,c')+',1.);}'
   }))
   mesh.position.set(side*distance/2,0,-distance);mesh.scale.setScalar(distance);world.add(mesh)
  }
  panel(6.6,-1);panel(39,1)
  for(const cam of [-1,0,1,2,3,4,5,6,7,8]){
   const pan=(c,s,night=false)=>exposure(cam,c,s,0,0,1,6.4,night)
   const day=pan(false,6),night=pan(false,6,true)
   if(pan(true,6,true)||pan(false,0,true)||!!day!==!!night)throw Error('Night exposure '+cam)
   if(day&&(night.x!==day.x||Math.abs(night.y/day.y-94/52)>1e-6))throw Error('Shutter '+cam)
   if(pan(false,0)||pan(true,6)||!!pan(false,6)!==[3,5,6,7].includes(cam))throw Error('Unexpected exposure '+cam)
  }
  const rows=[]
  for(const compact of [true,false])for(const light of [false,true]){
   const pass=edgePass(r,!light,compact,light)
   for(const night of [false,true])for(const h of [256,448,256]){
    const w=h*1.5
    r.setSize(w,h)
    eye.setViewOffset(w,h,0,.1*h,w,h)
    function take(speed,x=0,z=1){
     pass(world,eye,0,exposure(3,false,speed,0,x,z,6.4,night))
     const pixels=new Uint8Array(w*h*4)
     gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
     if(gl.getError())throw Error('Readback failed')
     return pixels
    }
    const off=take(0),on=take(8),again=take(8,1,0),repeat=take(8,0,-1)
    let foreground=0,difference=0,bleed=0,contrast=0,remaining=0
    for(let y=8;y<h-8;y++)for(let x=5;x<w-5;x++){
     const i=4*(y*w+x)
     if(x<w/2)foreground=Math.max(foreground,Math.abs(on[i]-off[i]))
     if(x>=w/2+1)bleed=Math.max(bleed,Math.abs(on[i]-on[i+1]))
     if(x===w-12){
      contrast+=Math.abs(off[i]-off[i+4])
      remaining+=Math.abs(on[i]-on[i+4])
     }
     difference=Math.max(difference,Math.abs(again[i]-off[i]),Math.abs(repeat[i]-on[i]))
    }
    rows.push({compact,light,night,h,foreground,difference,bleed,ratio:remaining/contrast})
   }
   pass.dispose()
  }
  r.dispose()
  return rows
 })
 console.table(rows)
 assert.deepEqual(errors,[])
 for(const a of rows)assert(a.foreground===0&&a.difference===0&&a.bleed<=1&&a.ratio<.5)
}finally{await browser.close()}
