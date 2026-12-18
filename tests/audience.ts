import assert from 'node:assert/strict'
import {Mesh,Scene,Vector3} from 'three'
import {terraces,type Patron} from '../web/terrace'
import {schooling} from '../content/courses'

const grips:Vector3[][]=[]
for(const low of [true,false]){
 const sc=new Scene()
 const people:Patron[]=Array.from({length:96},(_,i)=>({
  x:i*.64,y:2,z:3,yaw:.38*Math.sin(i),size:.87+i/480,width:1.07-i/435,
  kind:i%8,shirt:i%3,phase:i*.173,lean:.3*Math.sin(i*.35),shade:.91,
  row:i<48?0:i>=84?11:8,rise:i>=84?.421:undefined,team:i>=72?i%4:undefined
 }))
 const pose=terraces(sc,schooling,low,[{people,x:30,z:3}])
 const s=new Float32Array(200);s.fill(-1,66)
 pose(s)
 const hands=people.flatMap(p=>p.grip?[p.grip]:[])
 grips.push(hands)
 assert.equal(hands.length,24)
 for(const hand of hands.slice(12))assert.ok(hand.y>3.55&&hand.y<4.04)
 for(const name of ['Tier front','Tier rear']){
  const m=sc.getObjectByName(name) as Mesh
  const g=m.geometry,p=g.attributes.position,n=g.attributes.normal
  assert.equal(p.count,n.count)
  assert.equal(g.attributes.attention.count,p.count)
  assert.ok(p.array.every(Number.isFinite)&&n.array.every(Number.isFinite))
  const tri=g.index!,size=low?g.userData.near:tri.count
  const a=new Vector3(),b=a.clone(),c=a.clone()
  let smallest=1
  for(let i=0;i<size;i+=3){
   a.fromBufferAttribute(p,tri.getX(i))
   b.fromBufferAttribute(p,tri.getX(i+1)).sub(a)
   c.fromBufferAttribute(p,tri.getX(i+2)).sub(a)
   smallest=Math.min(smallest,b.cross(c).length())
  }
  console.log({low,name,triangles:size/3,smallest})
  assert.ok(smallest>1e-10)
 }
}
for(const [i,p] of grips[0].entries())assert.ok(p.distanceTo(grips[1][i])<1e-6)

// Compact ranges keep their flat silhouette beyond the close seats.
// The proxy has its own vertices, so compute normals for those too.
for(const low of [false,true])for(const kind of [0,6]){
 const sc=new Scene()
 const p:Patron={kind,x:0,y:0,z:0,row:8,shirt:1,yaw:0,width:1,size:1,phase:0,shade:1,lean:0}
 terraces(sc,schooling,low,[{x:0,z:0,people:[p]}])
 const g=(sc.getObjectByName('Tier rear') as Mesh).geometry
 const {position,normal,attention}=g.attributes
 const idx=g.index!
 const barrels=new Set<number>()
 const near=low?g.userData.near:idx.count
 for(let i=0;i<idx.count;i++){
  const n=idx.getX(i)
  assert.ok(Math.abs(Math.hypot(normal.getX(n),normal.getY(n),normal.getZ(n))-1)<1e-5)
  if(position.getY(n)<1||position.getZ(n)<(kind===0?.36:.326))continue
  assert.ok(i<near)
  assert.equal(attention.getW(n),0)
  barrels.add(n)
 }
 assert.equal(barrels.size,(kind===0?1:2)*(2*(low?6:8)+1))
}

// Only pairs with two empty hands in the upper rows can applaud. The
// reaction begins at the last landing in both jumping formats. Rewind
// before that fence and leave earlier landings and dressage quiet.
for(const low of [false,true])for(const mode of [0,1,3] as const){
 const sc=new Scene()
 const people:Patron[]=Array.from({length:8},(_,kind)=>({
  kind,x:kind*1.5,y:3,z:-2,yaw:.7,width:1,size:1,shirt:0,
  row:7,phase:kind*.8,lean:.14,shade:1
 }))
 const c={...schooling,mode}
 const animate=terraces(sc,c,low,[{x:0,z:0,people}])
 const mesh=sc.getObjectByName('Tier rear') as Mesh
 const {attention,position}=mesh.geometry.attributes
 const hands=new Set<number>(),clocks=new Set<number>()
 for(let i=0;i<position.count;i++){
  if(attention.getW(i)>=0||attention.getZ(i)<.2)continue
  const who=Math.round(position.getX(i)/1.5)
  hands.add(Math.sign(attention.getY(i))*(who+1))
  clocks.add(attention.getW(i))
 }
 assert.deepEqual([...hands].sort((a,b)=>a-b),[-5,-4,-2,2,4,5])
 assert.equal(clocks.size,3)
 const s=new Float32Array(192),finish=sc.userData.terraceFinish
 s[24]=c.g.length-1;s[19]=.69
 animate(s,1.7);assert.equal(finish.x,0)
 s[19]=-1;animate(s,.83);assert.equal(finish.x,mode===1?0:.83)
 s[24]--;animate(s,1.1);assert.equal(finish.x,0)
 s[24]++;animate(s);assert.equal(finish.x,0)
 animate(s,.83);assert.equal(finish.x,mode===1?0:.83)
}

// Move a reacting bank in and out of the articulated range. Include
// a direct seek past the reaction as well as the ticking recovery.
for(const low of [true,false]){
 const sc=new Scene(),s=new Float32Array(256)
 const [x,v]=schooling.g[1].p
 const people:Patron[]=Array.from({length:8},(_,k)=>({
  x:x+6+.63*k,y:1,z:-v+9,kind:k,shirt:k%3,phase:.7*k,
  size:1,width:1,shade:1,yaw:k*.63,lean:.13,row:0
 }))
 const pose=terraces(sc,schooling,low,[{x:x+6,z:9-v,people}])
 const mesh=sc.getObjectByName('Tier front') as Mesh
 const positions=mesh.geometry.getAttribute('position')
 const sample=(tick:number,near=false)=>{
  s[0]=tick;s[65]=-210;s[1]=near?x+6:x-35;s[2]=v-9;pose(s)
  assert.equal(mesh.visible,!near)
  return positions.array.slice()
 }
 const rest=sample(181),react=sample(276)
 assert.notDeepEqual(react,rest)
 assert.deepEqual(sample(211),rest)
 assert.deepEqual(sample(276),react)
 assert.deepEqual(sample(288,true),rest)
 assert.deepEqual(sample(276),react)
 assert.deepEqual(sample(468),rest)
 assert.deepEqual(sample(276),react)
 for(let i=277;i<=479;i++)sample(i)
 assert.deepEqual(sample(480),rest)
}

// Only the Athens night arena needs the second diagonal on the
// Lambert tier batches. Keep the two surfaces distinct as in the probe.
for(const low of [false,true]){
 const sample=(night:boolean,mode:number,site:number,sand:boolean)=>{
  const sc=new Scene()
  const c={...schooling,night,mode,circuit:{site,mount:0,sand}}
  terraces(sc,c,low,[{people:[],x:22,z:2}])
  const m=sc.getObjectByName('Tier rear') as Mesh
  const material=m.material as import('three').MeshLambertMaterial
  const fill=sc.userData.terraceFill as import('../web/terrace').TerraceFill
  assert.equal(material.customProgramCacheKey(),fill?'terrace-banks':'terrace-attention')
  return fill
 }
 for(const mode of [0,3]){
  const grass=sample(true,mode,0,false)!,sand=sample(true,mode,0,true)!
  assert.equal(sample(false,mode,0,false),undefined)
  for(const site of [5,7,8])assert.equal(sample(true,mode,site,true),undefined)
  assert(grass.ground.y>grass.ground.x&&sand.ground.x>sand.ground.y)
  assert(grass.axis.distanceTo(new Vector3(31,21,32).normalize())<1e-6)
  assert(grass.cool.z>grass.cool.x&&grass.warm.x>grass.warm.z)
  assert.deepEqual(grass.cool,sand.cool)
  assert.deepEqual(grass.warm,sand.warm)
 }
 for(const mode of [1,2])assert.equal(sample(true,mode,0,false),undefined)
}
