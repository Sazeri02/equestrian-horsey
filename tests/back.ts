import assert from 'node:assert/strict'
import {Group,Mesh,MeshBasicMaterial,PlaneGeometry,Vector3} from 'three'
import {backAngles,landingPad,riderBack} from '../web/back'

const jacket=new Group(),g=new PlaneGeometry(.2,.5,4,50)
g.translate(0,.25,0)
const mesh=new Mesh(g,new MeshBasicMaterial())
jacket.add(mesh)
const p=g.attributes.position,bind=p.array.slice(),norm=g.attributes.normal.array.slice()
const rig=riderBack(jacket)
const pose=backAngles(.2,-.08,false,.55,0,0,0)
rig.pose(pose.lumbar,pose.thoracic)
const first=p.array.slice()
assert.notDeepEqual(first,bind)
for(let i=0;i<p.count;i++){
 const point=new Vector3().fromArray(bind,i*3)
 if(point.y>.394)point.applyMatrix4(rig.thoracic)
 else if(point.y>.078)continue
 assert.ok(point.distanceTo(new Vector3().fromBufferAttribute(p,i))<1e-6)
}
rig.pose(-.075,.015)
rig.pose(pose.lumbar,pose.thoracic)
assert.deepEqual(p.array,first)
rig.pose(0,0)
assert.deepEqual(p.array,bind)
assert.deepEqual(g.attributes.normal.array,norm)
let n=0,peak=0
for(let f=0;f<1000;f++){
 const duration=(94+f/1000)/120
 const over=Math.ceil(120*duration)-120*duration
 const sample=(t:number)=>landingPad(500+t,duration,t<=-1?(t+over)/120:t>0?t/120:0)
 let prev=0
 for(let i=-100;i<=100;i++){
  const pad=sample(i/20)
  assert.ok(pad>=0&&pad<=.009001)
  assert.ok(Math.abs(pad-prev)<.00031)
  if(Math.abs(i)>=80)assert.ok(pad<1e-8)
  peak=Math.max(pad,peak)
  prev=pad;n++
 }
}
assert.equal(landingPad(100,0,Infinity),0)
console.log('Coat follows chest, pelvis fixed, exact reset and seek.',n,'fractional samples. Largest correction in mm',peak*1000)
