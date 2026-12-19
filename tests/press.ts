import assert from 'node:assert/strict'
import * as T from 'three'
import {photographers} from '../web/press'
import {withDetail} from '../web/mesh'
import {handFlags} from '../web/hand-flags'
import {terraces,type Patron} from '../web/terrace'
import {schooling} from '../content/courses'

function checkNormals(g:T.BufferGeometry){
 const ref=new T.BufferGeometry().setIndex(g.index).setAttribute('position',g.attributes.position)
 ref.computeVertexNormals()
 const expected=ref.attributes.normal.array,actual=g.attributes.normal.array
 assert.equal(actual.length,expected.length)
 assert(actual.every((v,i)=>v===expected[i]))
}

for(const low of [true,false])withDetail(low,()=>{
 const sc=new T.Scene(),update=photographers(sc)
 const lenses=sc.children.filter(m=>m.name==='Long lens')
 assert.equal(lenses.length,18)
 const state=new Float32Array(100)
 const bounds=new T.Box3(),direction=new T.Vector3(),target=new T.Vector3()
 for(const x of [-44,0,44])for(const z of [-59,0,59]){
  state[1]=x;state[2]=-z;state[17]=z<0?1.5:0
  update(state)
  for(const m of lenses){
   bounds.setFromObject(m,true)
   const extent=[Math.abs(bounds.min.x),Math.abs(bounds.max.x)]
   assert.ok(Math.min(...extent)>45.25&&Math.max(...extent)<47.88,'Lens left the paved area')
   m.getWorldDirection(direction)
   target.set(x,m.position.y,z).sub(m.position).normalize()
   const aim=direction.dot(target)
   assert.ok(aim>.9)
   if(!x&&!z)assert.ok(aim>.99999)
  }
 }
 const people:Patron[]=Array.from({length:5},(_,k)=>({
  x:k*2,y:3,z:-5,yaw:0,size:.95,width:1,kind:k,shirt:0,phase:k,lean:.2,shade:1,row:7,team:k
 }))
 const stands=[{x:0,z:-5,people}]
 terraces(sc,schooling,low,stands)
 const waving=handFlags(sc,stands,schooling)!
 const flags=sc.getObjectByName('Hand flags') as T.Mesh
 assert.equal(flags.userData.count,5)
 const p=flags.geometry.attributes.position
 for(const tick of [0,123,531,750,2000,0]){
  state[0]=tick;waving(state)
  checkNormals(flags.geometry)
  let i=0
  for(const person of people){
   const bounds=flags.geometry.userData.flagRuns[person.team!]
   assert.equal(bounds.start,6*i/4)
   const grip=person.grip!
   assert.ok(grip)
   for(let j=0;j<8;j++){
    const distance=direction.fromBufferAttribute(p,i+j).distanceTo(grip)
    assert.ok(Math.abs(distance-(j%4<2?.09:.86))<.001)
   }
   const cols=person.team===4?9:person.team===3?18:14,rows=person.team===4?7:person.team===3?6:person.team===2?9:3
   const span=person.team===4?.388:person.team===3?.755+.126*Math.sin(3*person.phase):.464
   const read=(j:number)=>new T.Vector3().fromBufferAttribute(p,j)
   for(let x=0;x<cols;x++)for(let y=0;y<rows;y++){
    const j=i+8+4*(x*rows+y)
    for(let k=0;k<2;k++){
     const len=read(j+2*k).distanceTo(read(j+2*k+1))
     assert.ok(Math.abs(len-span/cols)<.000005)
     if(x)assert.deepEqual(read(j+2*k),read(j+2*k+1-4*rows))
     if(y)assert.deepEqual(read(j+k),read(j+k-2))
    }
   }
   const end=i+8+cols*4*rows
   for(;i<end;i++)assert.ok(bounds.box.containsPoint(read(i)))
   assert.equal(bounds.end,6*i/4)
  }
  assert.equal(p.count,i)
 }
 state[0]=610;state[65]=500;waving(state)
 const copy=p.array.slice()
 state[0]=738;waving(state)
 assert.notDeepEqual(p.array,copy)
 state[0]=610;state[65]=0;waving(state)
 assert.notDeepEqual(p.array,copy)
 state[65]=-500;waving(state)
 assert.deepEqual(p.array,copy)
 console.log(low?'Performance':'Full','18 tracked lenses in bounds, five flags anchored with exact seams')
})

for(const low of [true,false])withDetail(low,()=>{
 const people:Patron[]=[-1,1].map((side,i)=>({
  x:58,y:5.45,z:10+side*.614,yaw:-Math.PI/2,size:.96+i*.051,width:1,kind:i*2,shirt:1,
  phase:1.34+i*2,lean:.042,shade:1,row:10,rise:.43,corner:i?1:-1
 }))
 const scene=new T.Scene(),bays=[{x:58,z:10,people}]
 terraces(scene,schooling,low,bays)
 const wave=handFlags(scene,bays,schooling)!
 const flags=scene.getObjectByName('Hand flags') as T.Mesh
 assert.equal(flags.userData.banners,1)
 const {position:p,color:c}=flags.geometry.attributes
 const [run]=flags.geometry.userData.flagRuns
 const at=(k:number)=>new T.Vector3().fromBufferAttribute(p,k)
 const [a,b]=people.map(q=>q.grip!)
 const tick=new Float32Array(100),step=a.distanceTo(b)/37
 assert.equal(p.count,37*28*4)
 assert.equal(run.end,p.count*1.5)
 wave(tick)
 const rest=p.array.slice()
 for(let t=0;t<=240;t+=6){
  tick[0]=t;wave(tick)
  checkNormals(flags.geometry)
  assert(at(0).distanceTo(a)<.00001)
  assert(at(36*28*4+1).distanceTo(b)<.00001)
  for(let x=0;x<37;x++)for(let y=0;y<28;y++){
   const k=4*(28*x+y)
   assert.equal(c.getY(k)>.5,x>=12&&x<16||y>=12&&y<16)
   for(let j=0;j<2;j++){
    if(x)assert(at(k+2*j).equals(at(k+2*j-111)))
    if(y)assert(at(k+j).equals(at(k+j-2)))
    assert(Math.abs(at(k+j+2).distanceTo(at(k+j))-step)<.00001)
    assert(run.box.containsPoint(at(k+j)))
    assert(run.box.containsPoint(at(k+j+2)))
   }
  }
 }
 assert.notDeepEqual(p.array,rest)
 tick[0]=0;wave(tick)
 assert.deepEqual(p.array,rest)
 console.log('Shared flag corners, colour boundaries, drop, bounds and scrubbing passed',{low})
})

// All three banners share the draw and the first two retain their
// motion while the Swedish supporters raise their arms.
for(const low of [false,true])withDetail(low,()=>{
 const scene=new T.Scene(),bays=[true,false].map((brazil,i)=>{
  const people:Patron[]=[-1,1].map((corner,j)=>({
   x:58,y:5.7,z:10*i+corner*.614,yaw:1.5*Math.PI,size:.92+j*.055,width:.98,kind:j+3,
   shirt:1,phase:j+1,lean:.058,shade:.94,row:11,rise:.407,brazil,corner:j?1:-1
  }))
  return {x:58,z:10*i,people}
 })
 const holders:Patron[]=[-1,1].map((side,i)=>({
  x:58.26,y:5.836,z:31.5+side*.921,yaw:1.5*Math.PI,size:.988+i*.02,width:.97,kind:i+2,
  shirt:0,phase:1.24+2*i,lean:.046,shade:1,row:11,rise:.433,sweden:true,corner:i?1:-1
 }))
 bays.push({x:58.26,z:31.5,people:holders})
 terraces(scene,schooling,low,bays)
 const [left,right]=holders.map(q=>q.grip!)
 const swedishStep=left.distanceTo(right)/48
 const update=handFlags(scene,bays,schooling)!
 const flags=scene.getObjectByName('Hand flags') as T.Mesh
 assert.equal(scene.children.filter(o=>o.name==='Hand flags').length,1)
 assert.equal(flags.userData.banners,3)
 const g=flags.geometry,{position:p,uv,color}=g.attributes
 const [one,two,three]=g.userData.flagRuns
 assert.equal(one.end,two.start)
 assert.equal(two.end,three.start)
 assert.equal(three.end,g.index!.count)
 const first=three.start*4/6
 assert.equal(p.count-first,48*30*4)
 const rear=scene.children.filter(o=>o.name==='Tier rear').at(-1) as T.Mesh
 const arms=rear.geometry.getAttribute('position') as T.BufferAttribute
 const restArms=arms.array.slice(),restNormals=rear.geometry.attributes.normal.array.slice()
 const [a,b]=bays[0].people.map(q=>q.grip!),step=a.distanceTo(b)*.7/28
 const at=(k:number)=>new T.Vector3().fromBufferAttribute(p,k)
 const k=(x:number,y:number)=>4*(28*x+y)
 const tick=new Float32Array(100),start=p.array.slice()
 const tex=(flags.material as T.MeshLambertMaterial).map!.image as {width:number,height:number,data:Uint8Array}
 const paint=(x:number,y:number)=>Array.from(tex.data.slice(4*(x+y*tex.width),4*(x+y*tex.width)+3))
 assert.deepEqual(paint(0,0),[255,255,255])
 assert.deepEqual(paint(18,18),[0,147,82])
 assert.deepEqual(paint(80,112),[255,211,49])
 assert.deepEqual(paint(160,114),[23,54,135])
 assert.deepEqual(paint(160,102),[255,251,241])
 for(let i=0;i<p.count;i++){
  const j=i>>2,x=Math.floor(j/28),y=j%28
  assert.equal(uv.getX(i),x>=37?0:Math.fround((x+(i%2))/37))
  assert.equal(uv.getY(i),x>=37?0:Math.fround((y+((i>>1)%2))/28))
 }
 const hem=[],swing=[],height=[]
 const swede=(x:number,y:number)=>first+4*(x*30+y)
 for(let x=0;x<48;x++)for(let y=0;y<30;y++){
  const expected=new T.Color(x>=15&&x<21||y>=12&&y<18?0xfecc02:0x006aa7)
   .multiplyScalar(1.24*(1-.21*y/30))
  for(let j=0;j<4;j++){
   const v=new T.Color().fromBufferAttribute(color as T.BufferAttribute,swede(x,y)+j)
   assert.deepEqual(v.toArray(),expected.toArray().map(Math.fround))
  }
 }
 for(let t=0;t<=360;t+=12){
  tick[0]=t;update(tick)
  checkNormals(g)
  assert(at(0).distanceTo(a)<.00001&&at(k(36,0)+1).distanceTo(b)<.00001)
  hem.push(at(k(18,27)+2).z)
  swing.push(at(swede(24,29)+2).z)
  height.push(left.y)
  assert(at(first).distanceTo(left)<.00001&&at(swede(47,0)+1).distanceTo(right)<.00001)
  assert.equal(arms.updateRanges.length,2)
  // The centre of each six-sided palm ring stays on its cloth corner.
  for(const [i,{start,count}] of arms.updateRanges.entries()){
   const palm=new T.Vector3()
   for(let j=0;j<6;j++)palm.add(new T.Vector3().fromBufferAttribute(arms,(start+count)/3-18+j))
   assert(palm.divideScalar(6).distanceTo(i?right:left)<.00001)
  }
  for(let x=0;x<48;x++)for(let y=0;y<30;y++){
   const i=swede(x,y)
   for(let j=0;j<2;j++){
    const v=at(i+j),w=at(i+j+2)
    const across=at(i+2*j).distanceTo(at(i+2*j+1))/swedishStep
    assert(across>.9&&across<1.17)
    if(x)assert(at(i+2*j).equals(at(i+2*j-119)))
    if(y)assert(v.equals(at(i+j-2)))
    assert(Math.abs(v.distanceTo(w)-swedishStep)<.00001)
    assert(three.box.containsPoint(v)&&three.box.containsPoint(w))
    for(const point of [v,w]){
     const reach=holders[0].x-point.x
     assert(reach>.26&&reach<.54,'Swedish cloth left the aisle')
    }
   }
  }
  for(let x=0;x<37;x++)for(let y=0;y<28;y++){
   const i=k(x,y)
   for(let j=0;j<2;j++){
    if(x)assert(at(i+2*j).equals(at(i+2*j-111)))
    if(y)assert(at(i+j).equals(at(i+j-2)))
    assert(Math.abs(at(i+j+2).distanceTo(at(i+j))-step)<.00001)
    assert(one.box.containsPoint(at(i+j))&&one.box.containsPoint(at(i+j+2)))
   }
  }
 }
 assert(Math.max(...hem)-Math.min(...hem)>.28)
 assert(Math.max(...swing)-Math.min(...swing)>.2)
 assert(Math.max(...height)-Math.min(...height)>.07)
 const quiet=p.array.slice(),hands=arms.array.slice()
 tick[65]=-240;update(tick)
 assert.deepEqual(p.array.slice(0,first*3),quiet.slice(0,first*3))
 assert.notDeepEqual(p.array,quiet)
 assert.notDeepEqual(arms.array,hands)
 tick[65]=0;update(tick)
 assert.deepEqual(p.array,quiet)
 tick[1]=44;tick[2]=-31.5;tick[17]=1;update(tick)
 assert.deepEqual(p.array.slice(0,first*3),quiet.slice(0,first*3))
 assert.notDeepEqual(arms.array,hands)
 tick.fill(0)
 update(tick)
 assert.deepEqual(p.array,start)
 assert.deepEqual(arms.array,restArms)
 assert.deepEqual(rear.geometry.attributes.normal.array,restNormals)
 console.log('Three banners in one mesh, Swedish grips, dye, strip lengths, reaction and rewind passed',{low})
})
