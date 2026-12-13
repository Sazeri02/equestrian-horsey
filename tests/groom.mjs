// Camera study and authoring overlay. Reads the actual packed vertex fields.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const tag=process.env.VERSION||'095',compare=tag==='094'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:960,height:540}}),errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error'&&/shader|GL_INVALID|WebGLProgram/i.test(m.text()))errors.push(m.text())})
mkdirSync('../review',{recursive:true})
try{
 await p.route('**/groom.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'groom.html')
 await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts')
  const {schooling,dressage}=await import('/content/courses.ts')
  const {Run}=await import('/web/run.ts')
  const {V}=await import('/web/mesh.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const lens=new PerspectiveCamera(29,16/9,.02,1600)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const runs={}
  for(const id of ['school','test']){
   const tr=await (await fetch('/tests/traces/'+id+'.json')).json()
   tr.c=id==='test'?dressage('test','Schooling test'):schooling
   runs[id]=new Run(wasm,tr.c,0,tr.help,0,0,tr)
  }
  const output=document.createElement('canvas')
  output.width=960;output.height=540
  const ctx=output.getContext('2d')
  window.shot=([id,tick,target,offset,anchor,low,studio,arrows])=>{
   const run=runs[id]
   run.seek(tick)
   view.prepare(run.course,0,low)
   const actor=view.actor,scene=view.scene,s=run.s,{horse}=actor
   actor.pose(s);view.land.update(s);actor.root.updateMatrixWorld(true)
   const centre=V(...target).applyMatrix4(actor.bones[anchor].matrix)
   lens.position.copy(centre).add(V(...offset)).applyMatrix4(actor.root.matrixWorld)
   lens.lookAt(centre.applyMatrix4(actor.root.matrixWorld))
   const attrs=horse.geometry.attributes,field=attrs._groom
   const lights=[],hidden=[]
   if(studio){
    scene.traverse(o=>{
     if(o.isLight){
      lights.push([o,o.intensity,o.color.clone(),o.groundColor?.clone()])
      o.color.set(0xffffff)
      if(o.groundColor)o.groundColor.set(0xffffff)
      o.intensity=o.isHemisphereLight?1.8:1.35
     }else if((o.isMesh||o.isLine||o.isPoints||o.isSprite)&&o!==horse&&o.visible){
      o.visible=false;hidden.push(o)
     }
    })
   }
   view.r.render(scene,lens)
   ctx.fillStyle='#b6c3ce';ctx.fillRect(0,0,960,540)
   ctx.drawImage(canvas,0,0,960,540)
   for(const o of hidden)o.visible=true
   for(const [o,intensity,col,g] of lights){o.intensity=intensity;o.color.copy(col);if(g)o.groundColor.copy(g)}
   let traces=[]
   if(arrows){
    const cells=new Map()
    const project=v=>v.project(lens)
    const asScreen=v=>[480*(1+v.x),270*(1-v.y)]
    const vertex=V(),point=V(),dir=V(),n=V()
    for(let i=0;i<field.count;i++){
     vertex.fromBufferAttribute(attrs.position,i)
     const at=horse.getVertexPosition(i,point).applyMatrix4(horse.matrixWorld)
     const clip=project(at.clone())
     if(Math.max(Math.abs(clip.x),Math.abs(clip.y))>.98||Math.abs(clip.z)>=1)continue
     const [x,y]=asScreen(clip)
     const key=Math.floor(x/33)+':'+Math.floor(y/33)
     const transform=d=>horse.applyBoneTransform(i,d.multiplyScalar(.01).add(vertex)).applyMatrix4(horse.matrixWorld).sub(at).normalize()
     transform(n.fromBufferAttribute(attrs.normal,i))
     const facing=n.dot(lens.position.clone().sub(at).normalize())
     if(facing<.32)continue
     const score=clip.z+1e-5*(Math.abs(x%33-16)+Math.abs(y%33-16))
     if(cells.has(key)&&cells.get(key).score<score)continue
     dir.set(field.getX(i)*2-1,field.getY(i)*2-1,field.getZ(i)*2-1)
     transform(dir)
     const [u,v]=asScreen(project(dir.multiplyScalar(.009).add(at)))
     const radians=Math.atan2(v-y,u-x)
     cells.set(key,{score,x,y,radians,vertex:i,weight:field.getW(i)})
    }
    traces=Array.from(cells.values())
    for(const {x,y,radians,weight} of traces){
     ctx.save();ctx.translate(x,y);ctx.rotate(radians)
     const w=5+weight*5
     ctx.beginPath();ctx.moveTo(-w,0);ctx.lineTo(w,0);ctx.lineTo(w-4,-3);ctx.moveTo(w,0);ctx.lineTo(w-4,3)
     ctx.lineCap='round';ctx.lineJoin='round'
     ctx.strokeStyle='#081221ba';ctx.lineWidth=3.6;ctx.stroke()
     ctx.strokeStyle='#fee0a0';ctx.lineWidth=1.65;ctx.stroke()
     ctx.restore()
    }
   }
   const image=output.toDataURL('image/jpeg',.963).split(',')[1]
   return {image,tick:s[0],backend:view.backend,cam:lens.position.toArray(),centre:centre.toArray(),traces,vertices:attrs.position.count,fields:!!field&&!!attrs._hide}
  }
 })
 const profile=[
  ['near','school',0,[.51,1.31,.2],[.6,.18,.89],0,false,false],
  ['neck','school',0,[.85,1.582,.15],[.41,.05,.88],1,false,false],
  ['blaze','school',0,[1.319,1.916,0],[.66,.25,-.16],2,false,false],
  ['nose','school',0,[1.44,1.565,-.059],[.34,.08,-.59],2,false,false],
  ['flight','school',695,[.62,.544,.167],[.06,.12,1.32],16,false,false],
  ['trot','test',4150,[.62,.544,.167],[.08,.12,1.42],16,false,false],
  ['compact','test',4150,[.62,.544,.167],[.08,.12,1.42],16,true,false],
  ['opening','school',0,[.63,1.34,0],[1.63,.45,-2.07],0,false,false],
  ['study','school',0,[.47,1.303,.2],[.16,.14,1.34],0,false,true],
  ['whorl','school',0,[1.319,1.916,0],[.62,.25,0],2,false,true],
  ['flank','school',0,[-.55,1.295,.21],[-.15,.15,1.62],0,false,true],
  ['fold','school',675,[.62,.544,.167],[.11,.05,1.43],16,false,true],
  ['side','school',0,[.14,1.06,0],[.03,.22,4.47],0,false,true],
 ]
 const data={}
 for(const [name,...args] of profile){
  for(const arrows of args[6]&&!compare?[false,true]:[false]){
   const {image,...row}=await p.evaluate(a=>window.shot(a),[...args,arrows])
   const key=name+(arrows?'-flow':'')
   assert.equal(row.tick,args[1]);assert.equal(row.vertices,args[5]?9002:40002)
   assert.equal(row.fields,!compare)
   if(arrows)assert.ok(row.traces.length>35,key+' arrow count '+row.traces.length)
   assert.deepEqual(errors,[])
   const bytes=Buffer.from(image,'base64')
   assert.ok(bytes.length>10000,'Empty capture '+key)
   writeFileSync('../review/groom-'+tag+'-'+key+'.jpg',bytes)
   data[key]={args,...row}
   console.log(key,row.tick,row.vertices,row.traces.length,bytes.length)
  }
 }
 writeFileSync('../review/groom-'+tag+'.json',JSON.stringify(data))
}finally{await b.close()}
