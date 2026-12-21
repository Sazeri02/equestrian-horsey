import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {xc,terrain} from '../content/courses'
import {fieldPrints,printFrame,tread} from '../web/field-print'
import {wet} from '../web/impacts'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import type {Impression} from '../web/footing'

const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const rec=JSON.parse(readFileSync('tests/traces/xc.json','utf8'))
rec.c=xc
const run=new Run(wasm,xc,0,rec.help,0,0,rec)
const sc=new T.Scene(),bed=fieldPrints(sc,xc,false)
const matrix=new T.Matrix4(),p=new T.Vector3(),contacts:Impression[]=[]
const matrixData=()=>(sc.children as T.InstancedMesh[]).map(m=>({
 count:m.count,position:m.instanceMatrix.array.slice(0,m.count*16),tint:m.instanceColor!.array.slice(0,m.count*3)
}))
const frames=new Map<number,ReturnType<typeof matrixData>>()
let error=0,flat=0,water=0,landings=0
while(!run.finished&&run.s[0]<rec.ticks){
 run.step(empty(),e=>{
  if(e.type!==1)return
  const m=e.impression!
  assert.ok(m&&m.x===e.u&&m.v===e.v&&m.tick===e.tick&&m.limb===e.limb)
  contacts.push(m)
  if(wet(xc,m.x,m.v))water++
  else if(m.landing)landings++
  bed.stepAt(m)
  printFrame(m,matrix)
  for(const x of [-.13,.13])for(const z of [-.13,.13]){
   p.set(x,0,z).applyMatrix4(matrix)
   const ground=terrain(p.x,-p.z)
   error=Math.max(error,Math.abs(p.y-ground-.053))
   flat=Math.max(flat,Math.abs(terrain(m.x,m.v)-ground))
  }
 })
 if(run.s[0]%5000===0||run.s[0]===rec.ticks)frames.set(run.s[0],matrixData())
}
assert.equal(run.s[0],rec.ticks)
assert.ok(water&&landings>20&&flat>.007&&error<.0001)
assert.deepEqual(matrixData().map(g=>g.count),[400,400])
for(const [tick,state] of [...frames].reverse()){
 // Use the same recent window as audio-free replay seeks.
 run.seek(tick-360)
 bed.clear()
 run.restoreFooting(bed.stepAt)
 while(run.s[0]<tick)run.step(empty(),e=>{if(e.type===1)bed.stepAt(e.impression!)})
 assert.deepEqual(matrixData(),state)
}
console.log({marks:contacts.length,water,landings,flat,error,verified:frames.size})
for(const low of [false,true])for(const fore of [false,true]){
 const m=tread(fore,low),{data:d,width:w}=m.map!.image
 const alpha=(x:number,v:number)=>d[4*(Math.floor(w*(x/.304+.5))+w*Math.floor(w*(v/.304+.5)))+3]
 assert.ok(alpha(0,.072)>alpha(0,-.072))
 assert.ok(alpha(0,0)>120)
 let deepest=0
 const normals=m.normalMap!.image.data
 for(let i=0;i<d.length;i+=4){
  const length=Math.hypot(normals[i]-128,normals[i+1]-128,normals[i+2]-128)
  assert.ok(length>125&&length<129)
  if(d[i+3]>100)deepest=Math.max(deepest,128-normals[i])
 }
 assert.ok(deepest>45)
}
