// Sample both roof slopes and the old central opening on every bay.
// Work in the facade's coordinate frame, independently of the camera.
import * as T from 'three'
import {strict as assert} from 'node:assert'
import {boarding,lodge,lodgeClock,lodgeGuests} from '../web/lodge'
import {withDetail,bake,V} from '../web/mesh'

const wall=boarding(4912),p=wall.attributes.position
const hit=new T.Raycaster(),surface=new T.Mesh(wall)
let rays=0
for(let col=-170;col<=170;col++){
 const x=col*.049
 const top=19-Math.abs(x)*6.14/8.5
 for(let h=12.71;h<top-.01;h+=.113){
  hit.set(V(x,h,-15),V(0,0,-1))
  const points=hit.intersectObject(surface)
  assert.ok(points.length>0,'Gap at '+[x,h])
  assert.ok(Math.abs(points[0].point.z+18.46)<1e-5)
  rays++
 }
}
for(let i=4;i<p.count;i+=4){
 assert.equal(p.getX(i),p.getX(i-3))
 assert.equal(p.getY(i+3),p.getY(i-2))
}
for(const low of [false,true])withDetail(low,()=>{
 const room=new T.Group()
 for(let j=0;j<7;j++){
  const bay=new T.Group()
  room.add(bay)
  bay.position.x=(j-3)*17
  lodge(bay,0x862e29,349+j*3389,false,j===0?-1:j===6?1:0)
 }
 const tower=new T.Group()
 lodgeClock(tower,0x862e29)
 const measure=(root:T.Group)=>{
  bake(root,true)
  const geo=(root.children[0] as T.Mesh).geometry
  assert.ok(geo.attributes.color.count===geo.attributes.position.count)
  for(const a of Object.values(geo.attributes))assert.ok(a.array.every(Number.isFinite))
  geo.computeBoundingBox()
  return {n:geo.index!.count/3,y:geo.boundingBox!.max.y}
 }
 const seats=measure(room),clock=measure(tower)
 console.log({low,rays,seats,clock})
 assert.ok(clock.y>35&&clock.n<7000)
 assert.ok(seats.y<23&&seats.n<19000)
})

const patrons=lodgeGuests()
assert.deepEqual(patrons,lodgeGuests())
assert.ok(patrons.length>45&&patrons.length<100)
for(const [i,p] of patrons.entries()){
 assert.equal(p.y,9.05)
 const long=Math.abs(p.x)>62&&Math.abs(p.x)<63
 const depth=long?Math.abs(p.x)-45:Math.abs(p.z)-60
 assert.ok(depth>=17.33&&depth<17.7)
 if(!long)assert.ok(Math.abs(p.x)>4)
 for(const other of patrons.slice(0,i))
  assert.ok(Math.hypot(p.x-other.x,p.z-other.z)>.70)
}
console.log('Balcony guests',patrons.length)
