// A neutral wall seen through a half-lit arena. Read back both halves
// at increasing distances, looking into the light and then away.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await browser.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/validation error|failed to compile|device lost/i.test(m.text()))errors.push(m.text())})
 await p.route('**/air.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,">'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'air.html')
 const rows=[]
 for(const gpu of [false,true]){
  const {photo,...result}=await p.evaluate(async gpu=>{
   const T=gpu?(await import('/tests/lens-chart.ts')).T:await import('/node_modules/three/build/three.module.js')
   const r=gpu?new T.WebGPURenderer({antialias:true}):new T.WebGLRenderer({antialias:true})
   if(gpu){
    await r.init()
    if(!r.backend.isWebGPUBackend)throw Error('Missing WebGPU adapter')
   }
   const {airlight,floodAir}=await import('/web/airlight.ts')
   const w=320,h=160,eye=new T.PerspectiveCamera(23,w/h,.04,1800),scene=new T.Scene()
   const wall=new T.Mesh(new T.PlaneGeometry(200,80),new T.MeshBasicMaterial({color:0x303030,side:T.DoubleSide}))
   scene.add(wall)
   scene.userData.airlight=airlight({
    key:0xffce88,sky:0xffc286,late:true,soft:false,sun:new T.Vector3(0,.45,-1)
   },x=>x<0?1:0)
   eye.position.set(0,3,0)
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
   canvas.width=w;canvas.height=h;r.setSize(w,h)
   const post=gpu?(await import('/web/gpu-lens.ts')).lens(r,scene,eye):(await import('/web/resolve.ts')).edgePass(r,true,false)
   function draw(z){
    wall.position.z=z
    eye.lookAt(0,3,z)
    if(gpu)post.render(0)
    else post(scene,eye)
    ctx.drawImage(r.domElement,0,0)
    return ctx.getImageData(0,0,w,h).data
   }
   function patch(data,x){
    const color=[0,0,0]
    for(let i=x-6;i<x+6;i++)for(let y=h/2-6;y<h/2+6;y++)
     for(let j=0;j<3;j++)color[j]+=data[(y*w+i)*4+j]
    return color.map(c=>Math.round(c/144))
   }
   const far=draw(-64),near=draw(-1),back=draw(64),half=draw(-32),repeat=draw(-64)
   let disagree=0
   for(let i=0;i<far.length;i++)if(far[i]!==repeat[i])disagree++
   const day={lit:patch(far,248),shadow:patch(far,72),half:patch(half,248),
    near:patch(near,248),back:patch(back,72),disagree}
   post.dispose();scene.userData.airlight.field.dispose()
   scene.userData.airlight=floodAir(50,57,0)
   const nightPost=gpu?(await import('/web/gpu-lens.ts')).lens(r,scene,eye):(await import('/web/resolve.ts')).edgePass(r,true,false)
   function night(x,y,z){
    wall.position.set(x,y,z)
    eye.lookAt(x,y,z)
    wall.quaternion.copy(eye.quaternion)
    if(gpu)nightPost.render(0)
    else nightPost(scene,eye)
    ctx.drawImage(r.domElement,0,0)
    return patch(ctx.getImageData(0,0,w,h).data,w/2)
   }
   const warm=night(-50,21,-57),cool=night(50,21,-57),central=night(0,3,-76)
   const close=night(-1,3.36,-1.14),again=night(-50,21,-57)
   const photo=canvas.toDataURL().split(',')[1]
   nightPost.dispose();scene.userData.airlight.field.dispose();r.dispose()
   return {gpu,...day,warm,cool,central,close,again,photo}
  },gpu)
  if(process.env.OUT){
   mkdirSync(process.env.OUT,{recursive:true})
   writeFileSync(process.env.OUT+'/'+(gpu?'webgpu':'webgl')+'.png',Buffer.from(photo,'base64'))
  }
  rows.push(result)
  console.log(result)
 }
 assert.deepEqual(errors,[])
 for(const row of rows){
  assert.ok(row.lit[0]>row.shadow[0]+15)
  assert.ok(row.lit[0]>row.half[0]+7&&row.half[0]>row.near[0]+12)
  assert.ok(row.lit[0]>row.back[0]+9)
  assert.ok(row.lit[0]>row.lit[2]+20)
  assert.ok(row.near[0]<55&&row.near[2]>=47)
  assert.equal(row.disagree,0)
  assert.deepEqual(row.warm,row.again)
  assert.ok(row.warm[0]>=row.warm[2]+4&&row.cool[2]>=row.cool[0]+4)
  assert.ok(row.warm[0]>row.central[0]+16&&row.cool[2]>row.central[2]+16)
  assert.ok(row.close.every(c=>Math.abs(c-48)<=1))
 }
 for(const name of ['lit','shadow','half','near','back','warm','cool','central','close'])
  rows[0][name].forEach((c,i)=>assert(Math.abs(c-rows[1][name][i])<=2,name))
}finally{await browser.close()}
