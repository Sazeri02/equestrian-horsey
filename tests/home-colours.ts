import assert from 'node:assert/strict'
import * as T from 'three'
import {stops,visit} from '../content/circuit'
import {schooling} from '../content/courses'
import {printFlag,printInk,parade} from '../web/home-colours'
import {handFlags} from '../web/hand-flags'
import {terraces,type Patron} from '../web/terrace'

const samples=new Set<string>()
for(const [site,{scene}] of stops.entries()){
 const line=Array.from({length:16},(_,i)=>parade(scene,site,3,i))
 if(!site){
  assert.deepEqual(line,line.map((_,i)=>(i+17)%16))
  continue
 }
 assert(line.every((v,i)=>v!==line[i-1]&&v>=0&&v<16))
 assert(line.filter(v=>v===12).length>=3)
 const image=new Uint8Array(160*96*4)
 printFlag(scene,image,160,96)
 samples.add(Buffer.from(image).toString('base64'))
 for(const low of [false,true]){
  const sc=new T.Scene(),course=visit(schooling,site,0,stops[site].sand)
  const people:Patron[]=[5,2].map((team,i)=>({team,x:i*2,y:5,z:-4,yaw:.1,size:1,
   width:1,kind:4,phase:1,shirt:2,lean:.17,shade:.86,row:7}))
  const bays=[{x:0,z:-4,people}]
  terraces(sc,course,low,bays)
  const wave=handFlags(sc,bays,course)!
  const flags=sc.getObjectByName('Hand flags') as T.Mesh<T.BufferGeometry,T.MeshLambertMaterial>
  const tex=flags.material.map!.image.data!
  for(let row=0;row<96;row++){
   const start=(192*row+32)*4
   assert.deepEqual(tex.slice(start,start+640),image.slice(row*640,row*640+640))
   assert.equal(tex[192*row*4],255)
  }
  const {position:p,uv}=flags.geometry.attributes
  assert.equal(uv.count,p.count)
  const q=new T.Vector3(),s=new Float32Array(200)
  let rest
  for(const tick of [0,64,750,364,0]){
   s[0]=tick;wave(s)
   if(!rest)rest=p.array.slice()
   else if(tick===0)assert.deepEqual(p.array,rest)
   for(let i=0;i<p.count;i++){
    const host=i>=8&&i<288
    if(!host)assert.equal(uv.getX(i)+uv.getY(i),0)
    assert(flags.geometry.userData.flagRuns[i<288?0:1].box.containsPoint(q.fromBufferAttribute(p,i)))
   }
   for(let i=8;i<288;i+=4){
    const span=q.fromBufferAttribute(p,i).distanceTo(new T.Vector3().fromBufferAttribute(p,i+1))
    assert(Math.abs(span*14-(scene==='hall'?.36:.464))<.00001)
   }
  }
 }
}
assert.equal(samples.size,9)
assert.equal(printInk('royal',.12,.15),printInk('royal',.5,.5))
assert.equal(printInk('royal',.12,.09),printInk('royal',.2,.5-.14))
console.log('All nine home designs, both resolutions, seam widths, bounds and seek passed')
