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
