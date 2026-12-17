import assert from 'node:assert/strict'
import {Group,Mesh,MeshStandardMaterial,Vector3} from 'three'
import {skirt} from '../web/apparel'

for(const outfit of ['jump','dress','xc']){
 const jacket=new Group(),torso=new Group()
 const hem=skirt(jacket,new MeshStandardMaterial(),outfit==='dress',outfit==='xc')
 const pos=(jacket.children[0] as Mesh).geometry.attributes.position
 function sample(flow:number,phase:number,time:number,lift:number,load:number,incoming=Infinity){
  for(const side of [-1,1])hem(-.8,side,new Vector3(0,0,.092*side),new Vector3(.32,-.28,.24*side),torso,flow,phase,time,lift,load,undefined,incoming)
  return Array.from(pos.array)
 }
 const rest=sample(0,0,0,0,0)
 const crest=sample(1,.32,.7,1,0)
 const swing=sample(1,2.33,.8,0,0)
 const strike=sample(1,2.33,.8,0,1)
 assert.deepEqual(crest,sample(1,.32,.7,1,0))
 assert.deepEqual(rest,sample(0,1.2,17,0,0))
 const land=(time:number)=>sample(1,2.33,.8,0,1,time)
 const first=land(.098),second=land(.34)
 assert.deepEqual(land(-.18),strike)
 assert.deepEqual(land(.5),strike)
 assert.deepEqual(land(.098),first)
 assert.deepEqual(sample(0,0,0,0,0,.09),rest)
 if(outfit!=='jump'){
  for(const pose of [crest,swing,strike,first,second])assert.deepEqual(pose,rest)
  continue
 }
 for(const i of [0,pos.count/2]){
  const k=3*i,back=k+15*31*3
  assert.deepEqual(crest.slice(k,k+93),rest.slice(k,k+93))
  assert.ok(crest[back+1]-rest[back+1]>.022)
  assert.ok(swing[back+1]-strike[back+1]>.005)
  assert.ok(crest.every(Number.isFinite))
  assert.deepEqual(first.slice(k,k+93),strike.slice(k,k+93))
  assert.ok(first[back]<strike[back]-.032)
  assert.ok(first[back+1]-strike[back+1]>.048)
  assert.ok(second[back+1]-strike[back+1]>.012&&second[back+1]-strike[back+1]<.022)
  assert.deepEqual(first.slice(back+90,back+93).map(x=>x.toFixed(4)),strike.slice(back+90,back+93).map(x=>x.toFixed(4)))
 }
 let previous=strike
 for(let tick=-24;tick<=60;tick++){
  const pose=land(tick/120)
  for(let i=0;i<pose.length;i++)assert(Math.abs(pose[i]-previous[i])<.006,'Cloth jerk at '+tick)
  previous=pose
 }
 for(const pose of [rest,crest,swing,strike,first,second])for(let row=0;row<11;row++){
  const left=row*31*3+2,right=left+pos.count/2*3
  assert.ok(pose[left]>pose[right],'Upper back opened at row '+row)
 }
}
console.log('Coat vent, shoulder of seam, airflow, lift, compression and seeking passed')

// The waistband follows the lumbar joint. At the middle of the dart
// there is still a separate response to the lift of the seat.
{
 const torso=new Group(),jacket=new Group(),back=new Group()
 const update=skirt(jacket,new MeshStandardMaterial(),false,false)
 const p=(jacket.children[0] as Mesh).geometry.attributes.position
 const get=(i:number)=>new Vector3().fromBufferAttribute(p,i)
 const pose=(angle:number,lift:number)=>{
  back.rotation.z=angle
  back.position.set(.14*Math.sin(angle),.14*(1-Math.cos(angle)),0)
  back.updateMatrix()
  for(const side of [-1,1])update(-.8,side,new Vector3(0,0,.092*side),new Vector3(.32,-.28,.24*side),torso,1,.31,.9,lift,0,back.matrix)
 }
 pose(0,0)
 const bind=Array.from({length:p.count},(_,i)=>get(i))
 for(const angle of [.16,-.06,0]){
  pose(angle,1)
  for(const i of [0,p.count/2]){
   for(let k=i;k<i+31;k++)assert(get(k).distanceTo(bind[k].clone().applyMatrix4(back.matrix))<1e-6)
   const dart=i+15*31+11
   assert(get(dart).x<bind[dart].x-.009)
   const side=i+15*31+17
   assert(get(side).y<bind[side].y-.002)
  }
 }
}

// With the rider folded over a fence, the vent lifts independently
// of the side seams and settles before the landing wave.
{
 const jacket=new Group(),torso=new Group()
 const update=skirt(jacket,new MeshStandardMaterial(),false,false)
 const pos=(jacket.children[0] as Mesh).geometry.attributes.position
 function sample(seconds:number,flow=1){
  for(const side of [-1,1])update(-1,side,new Vector3(0,0,.092*side),new Vector3(.32,-.28,.24*side),torso,flow,.32,.7,1,0,undefined,seconds)
  return Array.from(pos.array)
 }
 const still=sample(-1),lift=sample(-.4)
 assert.deepEqual(sample(-.85),still)
 assert.deepEqual(sample(-.4,0),sample(-1,0))
 let prev=still
 for(let tick=-102;tick<=-22;tick++){
  const pose=sample(tick/120)
  for(let i=0;i<pose.length;i++)assert(Math.abs(pose[i]-prev[i])<.011,'Sudden motion at '+tick)
  prev=pose
 }
 assert.deepEqual(sample(-.4),lift)
 for(const i of [0,pos.count/2]){
  const start=3*i,end=start+3*15*31
  assert.deepEqual(still.slice(start,start+93),lift.slice(start,start+93))
  assert.ok(lift[end]<still[end]-.085)
  assert.ok(lift[end+1]>still[end+1]+.035)
  const spacing=(pose:number[],k:number,step:number)=>Math.hypot(pose[k]-pose[k-step],pose[k+1]-pose[k+1-step])
  for(let k=start+93;k<=end;k+=93){
   assert.ok(Math.abs(spacing(lift,k,93)-spacing(still,k,93))<1e-6,'Stretched vent')
   for(let j=k;j<k+90;j+=3){
    const edge=(a:number[])=>Math.hypot(spacing(a,j+3,3),a[j+5]-a[j+2])
    assert.ok(edge(lift)<1.8*edge(still),'Overstretched crosswise seam')
   }
  }
  assert.ok(Math.abs(lift[end+90]-still[end+90])<.0001)
 }
}
