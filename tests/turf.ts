import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {Impression} from '../web/footing'
import {pressAt,shearAt} from '../web/turf'
import {schooling,ring} from '../content/courses'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
for(const [id,c] of [['school',schooling],['contact',schooling],['c',ring[2]]] as const){
 const r=JSON.parse(readFileSync('tests/traces/'+id+'.json','utf8'));r.c=c
 const run=new Run(wasm,c,0,r.help,0,0,r)
 const contacts:Impression[]=[],landings:number[]=[],masks=[0]
 while(!run.finished&&run.s[0]<r.ticks){
  run.step(empty(),e=>{
   if(e.type===12)landings.push(e.tick)
   if(e.type!==1)return
   const m=e.impression!
   assert.ok(m)
   assert.equal(run.s[15]&(1<<m.limb),1<<m.limb)
   assert.ok(run.s[49+4*e.limb]<.001,'Impression in flight')
   contacts.push(m)
  })
  masks.push(run.s[15])
 }
 for(const m of contacts){
  assert.equal(pressAt(m,m.tick-1),0)
  assert.ok(pressAt(m,m.tick)>.5)
  if(m.off){
   assert.ok(m.off>m.tick)
   assert.ok(masks[m.off-1]&(1<<m.limb))
   assert.equal(masks[m.off]&(1<<m.limb),0)
   assert.ok(pressAt(m,m.off+600)<pressAt(m,m.off))
   assert.equal(shearAt(m,m.off-1),0)
   assert.equal(shearAt(m,m.off+400),shearAt(m,m.off+8))
   if(m.limb%2)assert.equal(shearAt(m,m.off+500),0)
  }
 }
 for(const tick of landings)assert.ok(contacts.some(m=>m.landing&&Math.abs(m.tick-tick)<25),'No landing pressure near '+tick)
 const checksum=(m:Impression,t:number)=>[m.x,m.v,m.tick,m.dir,pressAt(m,t),shearAt(m,t)]
 const replay=new Run(wasm,c,0,r.help,0,0,r)
 for(const t of [r.ticks,150,676,732,1441,629,1199,722,723,724,760,r.ticks]){
  if(t>r.ticks)continue
  replay.seek(t)
  const a:number[][]=[]
  replay.restoreFooting(m=>a.push(checksum(m,t)))
  assert.deepEqual(a,contacts.filter(m=>m.tick<=t).map(m=>checksum(m,t)))
 }
 console.log(id,r.ticks,'ticks',contacts.length,'contacts',landings.length,'jumps',contacts.filter(m=>m.landing).length,'landing strokes',contacts.filter(m=>shearAt(m,r.ticks)>0).length,'hind scuffs')
}

// Stream through cell corners, reverse direction and revisit a landing.
// Mock only the canvas used for generating the two print textures.
import {turf} from '../web/turf'
import * as T from 'three'
const pixels={createImageData:(w:number,h:number)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:()=>{}}
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>pixels})}})
for(const low of [true,false]){
 const patch=turf(new T.Scene(),low,false,()=>false,()=>1)
 const {position,normal,color}=patch.clumps.geometry.attributes
 const a=new T.Vector3(),b=a.clone(),c=a.clone()
 let folds=0
 assert.equal(position.count,low?18:72)
 for(let j=0;j<position.count;j++){
  const y=position.getY(j)
  if(!low&&j%15===8){
   // One curved leaf followed by two short single triangles.
   const knee=position.getY(j-2)
   assert(knee>.004&&knee<y*.65)
   assert(normal.getY(j)<normal.getY(j-2))
   folds++
  }
  assert(Math.abs(a.fromBufferAttribute(normal,j).length()-1)<.02)
  assert(color.getY(j)>color.getX(j)&&color.getX(j)>color.getZ(j))
  if(j%3===2){
   a.fromBufferAttribute(position,j-2);b.fromBufferAttribute(position,j-1);c.fromBufferAttribute(position,j)
   assert(b.sub(a).cross(c.sub(a)).length()>1e-6)
  }
 }
 assert.equal(folds,low?0:5)
 const s=new Float32Array(60),m=new T.Matrix4()
 const pose=(x:number,v:number,t:number)=>{
  s[0]=t;s[1]=x;s[2]=v;patch.update(s)
  const g=patch.clumps
  assert.ok(g.count<=g.instanceMatrix.count)
  const close=new Map<string,number>()
  for(let i=0;i<g.count;i++){
   g.getMatrixAt(i,m)
   const [x0,,z0]=m.elements.slice(12)
   if(Math.hypot(x0-x,z0+v)<.55)close.set(x0+','+z0,m.elements[5])
  }
  return close
 }
 const first=pose(.02,.02,600)
 assert.ok(first.size>(low?210:780))
 const next=pose(-.02,-.02,606)
 for(const [key,h] of first)if(next.has(key))assert.equal(next.get(key),h)
 for(let i=0;i<94;i++)pose(i*.47,-i*.64,612+i*6)
 assert.deepEqual(pose(.02,.02,600),first)
 patch.stepAt({x:0,v:0,limb:1,landing:true,tick:595,speed:7,dir:0})
 const under=pose(.02,.02,600)
 assert.ok([...under].some(([k,h])=>h<first.get(k)!*.2))
 assert.deepEqual(pose(.02,.02,575),first)
 console.log('Root continuity, pressure and rewind',low,first.size)
}

// Both halves of each varying need the same qualifier. Exercise the
// instance shader and the joined mesh used by software WebGL.
import {joinedInstances} from '../web/batches'
const layer=turf(new T.Scene(),false,false,()=>false,()=>1)
for(const object of [layer.clumps,joinedInstances(layer.clumps,true).mesh]){
 const shader={...T.ShaderLib.lambert}
 const material=object.material as T.MeshLambertMaterial
 material.onBeforeCompile(shader,{} as T.WebGLRenderer)
 for(const stage of [shader.vertexShader,shader.fragmentShader]){
  for(const name of ['vNormal','vColor']){
   assert.ok(stage.includes('centroid varying vec3 '+name+';'))
  }
 }
 assert.ok(shader.fragmentShader.includes('normal*=faceDirection'))
 assert.equal(material.depthWrite,false)
}
