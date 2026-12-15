import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {athensLight,athensRadiance} from '../web/athens-light'
import {fieldLight} from '../web/stadium-light'
import {coursesAt,visit} from '../content/circuit'
import {checked,fresh} from '../web/vault'
import {empty,hash} from '../web/sim'
import {Run} from '../web/run'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
let count=0
for(const sand of [false,true]){
 const probe=athensLight(sand),pixels=athensRadiance(sand)
 assert.equal(probe,athensLight(sand))
 assert.deepEqual(pixels,probe.image.data)
 const read=T.DataUtils.fromHalfFloat
 const banks=new Set()
 for(let i=0;i<pixels.length;i+=4){
  const y=read(pixels[i+1])
  assert.ok(y>0&&y<151&&read(pixels[i+3])===1)
  if(y<80)continue
  const h=(i/4)%512,v=Math.floor(i/2048)
  const x=Math.cos(2*Math.PI*((h+.5)/512-.5))
  assert.ok(v>143&&v<154)
  assert.equal(read(pixels[i])>read(pixels[i+2]),x<0)
  banks.add(Math.floor(h/128))
 }
 assert.equal(banks.size,4)
 assert.equal(read(pixels[0])>.2,sand)
 for(const c of coursesAt(0))for(let mount=0;mount<6;mount++){
  const night=visit(c,0,mount,sand,true),day=visit(c,0,mount,sand)
  assert.ok(night.night&&!day.night)
  assert.equal(hash(night),hash(day))
  const scene=new T.Scene(),sky=new T.HemisphereLight()
  scene.add(sky);fieldLight(scene,night,new T.Vector3())
  assert.equal(scene.environment,probe)
  assert.ok(sky.intensity>0&&sky.intensity<1)
  const run=new Run(wasm,night,mount%3,0)
  run.step(empty())
  const ride=run.finish(6)
  const saved=checked({...fresh(),rides:[{...ride,c:{...night,night:false}}]}).rides[0]
  assert.ok(saved.c.night)
  assert.deepEqual(saved.c.circuit,{site:0,mount,sand,floodlights:true})
  count++
 }
}
assert.throws(()=>visit(coursesAt(1)[0],1,0,false,true))
assert.throws(()=>visit(coursesAt(0)[0],0,0,true,'false' as any))
assert.notEqual(athensLight(false),athensLight(true))
console.log(count,'night entries restored. Four banks above both surfaces.')

// Night seating. The shadow of each roof reaches different rows, and
// cross-light from a corner mast reaches the ends of both stands.
import {terraceLight} from '../web/arena-light'
for(const side of [1,3]){
 let darkest=2,brightest=0,jump=0
 for(let row=0;row<14;row++)for(let i=-226;i<=226;i++){
  const x=i/4,v=terraceLight(side,x,row)
  darkest=Math.min(darkest,v);brightest=Math.max(brightest,v)
  jump=Math.max(jump,Math.abs(v-terraceLight(side,x+.614,row)))
  assert.ok(v>0&&v<1.2)
  if(row>0)assert.ok(Math.abs(v-terraceLight(side,x,row-1))<.16)
 }
 assert.ok(darkest<.46&&brightest>1&&jump<.1)
 assert.ok(terraceLight(side,5.25,12)>terraceLight(side,0,12)+.1)
 assert.ok(terraceLight(side,52.5,11)>terraceLight(side,0,11))
 console.log({side,darkest,brightest,jump})
}
assert.ok(terraceLight(1,0,6)<terraceLight(3,0,6))
