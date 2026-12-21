import assert from 'node:assert/strict'
import * as T from 'three'
import {courtTraffic,courtShadow,previousTests} from '../web/court-bed'
import {box,bake,group} from '../web/mesh'
import {divots} from '../web/divots'
import {dressage} from '../content/courses'
const sun=new T.Vector3(19,21,-16)
const {pixels,w,h,wear}=courtTraffic()
assert.deepEqual(pixels,courtTraffic().pixels)
for(let j=0;j<h;j+=2)for(let i=0;i<w;i+=2)
 assert.ok(Math.abs(255*wear(i/4-20,j/4-40)-pixels[j*w+i])<1e-5)
for(const x of [-9,0,9])assert.ok(wear(x,0)>.8)
assert.equal(wear(13,10),0)
let count=0
previousTests((x,z,u,v,fore,strength,drag)=>{
 assert.ok(Math.abs(x)<10&&Math.abs(z)<30)
 assert.ok(Math.abs(Math.hypot(u,v)-1)<1e-6)
 assert.ok(strength>0&&strength<.5&&drag>0)
 count++
})
assert.ok(count>4000)
const stamps=new Uint8ClampedArray(640*1280*4).fill(169)
divots(stamps,640,1280,dressage('test','Training'),0,true,sun,undefined,previousTests)
let dark=0,lip=0
for(let j=0;j<1280;j++)for(let i=0;i<640;i++){
 const q=stamps[(i+j*640)*4+1]
 if(q===169)continue
 assert.ok(q>=93&&q<=228)
 assert.ok(Math.abs(i-320)<=161&&Math.abs(j-640)<=482)
 if(q<169)dark++
 else lip++
}
assert.ok(lip>10000&&dark>20000)
console.log({count,dark,lip})

function sample(low:boolean,split:boolean){
 const m=low?16:32,sc=new T.Scene()
 const hall=group(sc)
 hall.userData.gallerySeats=true
 box(hall,0,8,2,-35,3,.35,3)
 box(hall,0,8,.05,-48,.4,.1,.4)
 box(hall,0,-10,6,-19,6,.2,6)
 bake(hall,true,split?4:0)
 const step=group(sc,4,.12,-8)
 step.userData.courtCaster=true
 box(step,0,0,0,0,.4,.24,.4)
 // Untagged objects must not leave persistent shadows.
 box(sc,0,0,1,-30,9,2,9)
 const q=courtShadow(sc,sun,40*m,80*m)
 const at=(x:number,z:number)=>Math.floor((z+70)*m)*40*m+Math.floor((x+20)*m)
 assert.ok(q.contact[at(4,-8)]>0&&q.contact[at(8,-48)]>0)
 assert.equal(q.contact[at(8,-35)],0)
 for(const [x,y,z] of [[8,2,-35],[-10,6,-19]]){
  assert.equal(q.cast[at(x-y*19/21,z+y*16/21)],255)
  assert.equal(q.cast[at(x,z)],0)
 }
 assert.equal(q.cast[at(0,-30)],0)
 return q
}
for(const low of [true,false])assert.deepEqual(sample(low,true),sample(low,false))
console.log('Identical shadows on split batches, fixed contact, moving casters excluded')
