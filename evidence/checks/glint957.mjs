// Compare the same live WebGL eye with and without the reflection mask.
// Keep the socket, lighting and camera fixed within each pair. Work in
// head coordinates, camera above the horizontal as in the Close-up view.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 await page.waitForFunction(()=>!!window.inspect)
 const result=await page.evaluate(async()=>{
  const {portrait}=await import('/web/portrait.ts')
  const {withDetail}=await import('/web/mesh.ts')
  const {Group,Vector3,PerspectiveCamera,Scene,HemisphereLight,MeshStandardMaterial,WebGLRenderer,WebGLRenderTarget}=await import('/evidence/checks/optics957.ts')
  const r=new WebGLRenderer(),w=384,h=192,target=new WebGLRenderTarget(w,h)
  const scene=new Scene(),camera=new PerspectiveCamera(8,w/h,.02,1)
  r.setRenderTarget(target)
  scene.add(new HemisphereLight(0xe3e9ff,0xc2a78a,2.1))
  const report=[]
  for(const low of [false,true]){
   const head=new Group(),draw=withDetail(low,()=>portrait(head,0,low,new MeshStandardMaterial(),false))
   scene.add(head)
   const eye=head.getObjectByName('Right eyelids')
   const {wetness,position:p}=eye.geometry.attributes
   const screen=new Vector3()
   function read(){
    const buffer=new Uint8Array(w*h*4)
    r.render(scene,camera)
    r.readRenderTargetPixels(target,0,0,w,h,buffer)
    return buffer
   }
   for(const shut of [false,true]){
    draw(shut?(2*Math.PI-1.41)/1.327:0,0,.64)
    const landmark=(low?11:24)*(low?13:25)+(low?5:10)
    const center=new Vector3().fromBufferAttribute(p,landmark)
    for(const yaw of [0,.45,.85]){
     camera.position.set(.2*Math.cos(yaw),.011,.2*Math.sin(yaw)).add(center)
     camera.lookAt(center)
     const normal=read()
     const prior=wetness.array.slice()
     wetness.array.fill(0);wetness.needsUpdate=true
     const matte=read()
     wetness.array.set(prior);wetness.needsUpdate=true
     let changed=0,peak=0,u=0,v=0,total=0
     for(let i=0;i<w*h;i++){
      const delta=normal[4*i+2]-matte[4*i+2]
      if(delta>2)changed++
      if(delta>peak)peak=delta
      if(delta>32){
       total+=delta;u+=(i%w)*delta;v+=Math.floor(i/w)*delta
      }
     }
     screen.copy(center).project(camera)
     report.push({low,shut,yaw,changed,peak,highlightX:total?u/total-w*(1+screen.x)*.5:null,highlightY:total?v/total-h*(1+screen.y)*.5:null})
    }
   }
   scene.remove(head)
  }
  r.dispose()
  return report
 })
 console.log(JSON.stringify(result,null,2))
 assert.deepEqual(errors,[])
 for(const row of result)assert(row.shut?row.changed===0:row.peak>32&&row.changed>20)
 for(const low of [false,true]){
  const shots=result.filter(r=>r.low===low&&!r.shut)
  assert(Math.abs(shots[0].highlightX-shots[2].highlightX)>3)
 }
}finally{await browser.close()}
