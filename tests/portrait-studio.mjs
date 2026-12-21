// Same camera, light and pose on both renderers. A dark or empty frame
// can still produce a valid PNG, so check the cheek and the shaded eye sockets.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const gpu=process.env.GPU==='1'
const out=process.env.OUT||'../portraits-'+(gpu?'gpu':'gl')
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...(gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[])]})
try{
 const p=await browser.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/validation error|failed to compile|device lost/i.test(m.text()))errors.push(m.text())})
 await p.route('**/riders.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'riders.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async gpu=>{
  const {renderer}=await import('/web/render.ts')
  const {portrait}=await import('/web/portrait.ts')
  const {peakShade}=await import('/web/peak.ts')
  const {material,withDetail}=await import('/web/mesh.ts')
  const T=gpu?(await import('/tests/lens-chart.ts')).T:await import('/node_modules/three/build/three.module.js')
  const {r,backend}=await renderer(document.querySelector('canvas'))
  if((backend==='WebGPU')!==gpu)throw Error(backend)
  const complexion=gpu?(await import('/web/gpu-face.ts')).complexion:null
  const read=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  const w=680,h=704,camera=new T.PerspectiveCamera(24,w/h,.018,30)
  r.setSize(w,h);read.canvas.width=w;read.canvas.height=h
  const scene=new T.Scene()
  scene.background=new T.Color(0x899494)
  scene.add(new T.HemisphereLight(0xe4f0ff,0xe2bb9a,1.66))
  const key=new T.DirectionalLight(0xffebd0,3.55)
  key.position.set(4,3,4)
  const edge=new T.DirectionalLight(0xddeeff,2.3)
  edge.position.set(-2,2,-3)
  scene.add(key,edge)
  let face,move,prior
  window.shoot=(i,a,t,low,contact)=>{
   if(!face||prior!==i){
    if(face)scene.remove(face)
    face=new T.Group();scene.add(face)
    move=withDetail(low,()=>portrait(face,i,low,material(0x081634),false))
    if(gpu)complexion(face,key)
    else peakShade(face)
    prior=i
   }
   if(contact==null)move(t,0,0)
   else move(t,0,.45,contact,6)
   camera.position.set(.676*Math.cos(a),.015,.676*Math.sin(a));camera.lookAt(.006,.019,0)
   r.render(scene,camera)
   read.drawImage(r.domElement,0,0)
   const pixels=read.getImageData(238,342,200,151).data
   let skin=0,shadow=0
   for(let k=0;k<pixels.length;k+=4){
    if(pixels[k]>94&&pixels[k]-pixels[k+2]>24)skin++
    if(pixels[k]<83)shadow++
   }
   // Isolate the lips from the blink and from changes in the gaze.
   const lower=Array.from(read.getImageData(278,528,124,60).data)
   return {skin,shadow,lower,png:read.canvas.toDataURL('image/png').split(',')[1]}
  }
 },gpu)
 for(const i of (process.env.RIDERS||'0,1,2').split(',').map(Number))for(const a of [0,.68,1.36]){
  const shoot=(t,contact)=>p.evaluate(args=>window.shoot(...args),[i,a,t,process.env.LOW==='1',contact])
  const {skin,shadow,png}=await shoot(0)
  if(!a){
   console.log({i,skin,shadow})
   assert.ok(skin>9200&&shadow>120)
   const shut=await shoot((2*Math.PI-1.41-i)/1.327)
   assert.ok(shut.png!==png,'blink missing')
   if(process.env.BLINK==='1'){
    // One sample per simulation tick, spanning the first blink.
    const closing=(2*Math.PI-1.41-i)/1.327
    let previous
    for(let j=-16;j<=25;j++){
     const {png:image}=await shoot(closing+j/120)
     if(j===0)assert.equal(image===shut.png,true,'blink changed on seek')
     if(j===-16)previous=image
     writeFileSync(out+'/blink-'+i+'-'+String(j+16).padStart(2,'0')+'.png',Buffer.from(image,'base64'))
    }
    assert.ok(previous===(await shoot(closing-16/120)).png,'blink did not rewind')
   }
   assert.ok((await shoot(0)).png===png,'portrait changed after a blink')
   const focus=await shoot(7.48,-.02),breath=await shoot(7.7,.2)
   const moved=focus.lower.filter((v,j)=>j%4===1&&Math.abs(v-breath.lower[j])>9).length
   console.log({i,moved})
   assert.ok(moved>450,'missing change in lower face')
   for(const [name,pose] of [['focus',focus],['exhale',breath]])
    writeFileSync(out+'/'+i+'-'+name+'.png',Buffer.from(pose.png,'base64'))
   assert.ok((await shoot(0)).png===png,'expression carried across a seek')
  }
  assert.deepEqual(errors,[])
  writeFileSync(out+'/'+i+'-'+a+'.png',Buffer.from(png,'base64'))
 }
}finally{await browser.close()}
