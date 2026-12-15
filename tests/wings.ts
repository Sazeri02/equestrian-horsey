import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,stops,tracks,visit} from '../content/circuit'
import {intro,gate} from '../content/courses'
import {bake,group,withDetail} from '../web/mesh'
import {borders} from '../web/borders'
import {decorateWing,filler,marker,wingStyle} from '../web/wings'
import {aqueductPanel,coping} from '../web/aqueduct'
import {fall,polePose} from '../web/impacts'

const seen=new Set<string>(),kinds=new Set<string>()
let wings=0,panels=0
const point=new T.Vector3()
const check=(root:T.Group,fn:(x:number,y:number,z:number)=>void)=>{
 root.updateMatrixWorld(true)
 let count=0
 root.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const {position,normal}=o.geometry.attributes
  assert.equal(position.count,normal.count)
  assert.ok(normal.array.every(Number.isFinite))
  for(let i=0;i<position.count;i++){
   point.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld)
   assert.ok(Number.isFinite(point.x+point.y+point.z))
   fn(point.x,point.y,point.z)
   count++
  }
 })
 return count
}
assert.equal(wingStyle(intro,gate([0,0],[0,1])),'')
assert.equal(wingStyle({...intro,mode:2},intro.g[1]),'')
for(const [site,stop] of stops.entries())for(const track of coursesAt(site))for(const sand of [false,true]){
 const c=visit(track,site,0,sand),source=JSON.stringify(c)
 const first=c.g.find(g=>g.k===1)!
 if(site||track.id==='school')assert.equal(wingStyle(c,first),stop.scene)
 for(const g of c.g){
  const style=wingStyle(c,g)
  if(g.k!==1)assert.equal(style,'')
  if(!style)continue
  kinds.add(style)
  // Repeated gates sharing identical parameters need only one geometry check.
  const key=[site,style,g.h,g.l,g.w].join('/')
  if(seen.has(key))continue
  seen.add(key)
  for(const low of [true,false])withDetail(low,()=>{
   const h=Math.max(1.55,g.h+.44)
   for(const side of [-1,1]){
    const local=new T.Group(),p=group(local)
    decorateWing(local,p,c,g,side,h,low)
    bake(p,true)
    const n=check(local,(x,y)=>{
     const outside=x*side-g.w/2
     assert.ok(outside>.022&&outside<1.2,key+' wing horizontal '+outside)
     assert.ok(y>=-.001&&y<h+.041,key+' wing vertical '+y)
    })
    assert.ok(n>50,key+' missing wing')
    wings++
   }
   const bar=new T.Group()
   filler(bar,g,style)
   const top=g.h-(g.l?.11:0)
   const n=check(bar,(x,y)=>{
    assert.ok(Math.abs(x)<g.w/2+.066&&y>0&&y<top-.4,key+' rail clearance')
   })
   assert.equal(n>0,style==='meander'||style==='lattice'||((style==='athens'||style==='ionic')&&top>.9))
   if(n)panels++
  })
 }
 assert.equal(JSON.stringify(c),source)
}
assert.equal(kinds.size,15)
console.log(kinds.size,'designs,',wings,'wing meshes and',panels,'lower panels checked on both detail settings')

for(const low of [true,false])withDetail(low,()=>{
 for(const side of [-1,1]){
  const p=new T.Group()
  marker(p,0,0,side)
  bake(p,true)
  const flag=p.children[0] as T.Mesh
  for(const z of [-1,1]){
   const eye=new T.Vector3(side*.1,.17,z)
   assert.ok(new T.Raycaster(eye,new T.Vector3(0,0,-z)).intersectObject(flag).length>0,'Invisible flag')
  }
 }
 for(const c of tracks){
  const sc=new T.Scene(),pose=borders(sc,c,low)
  pose(true)
  const plants=sc.children.filter((m):m is T.Mesh=>m instanceof T.Mesh)
  assert.ok(plants.length)
  for(const bed of plants){
   const g=bed.geometry
   assert.ok(g.drawRange.count>0&&g.drawRange.count<g.index!.count)
   assert.equal(g.drawRange.count%3,0)
   assert.ok(c.route.every(([x,v])=>Math.hypot(x-bed.position.x,v+bed.position.z)>2.79))
   const p=g.attributes.position
   for(let j=0;j<p.count;j++)assert.ok(Math.hypot(p.getX(j),p.getZ(j))<1.31)
  }
  pose(false)
  for(const m of plants)assert.equal(m.geometry.drawRange.count,Infinity)
 }
})
console.log('Direction flags visible from both sides. Flower beds clear the riding line on all seven courses.')

// A combination should read as a single question even where the rail
// colours from the course generator would otherwise change at each part.
for(const course of coursesAt(0)){
 const first=course.g.find(g=>g.k===1&&g.part===1&&g.num>1)
 const scrolls=course.g.filter(g=>wingStyle(course,g)==='ionic')
 if(course.id==='school'||!first)assert.equal(scrolls.length,0)
 else{
  assert(scrolls.length>=2)
  assert.deepEqual(scrolls,course.g.filter(g=>g.num===first.num&&g.k===1))
 }
}
for(let site=1;site<10;site++){
 for(const c of coursesAt(site)){
  const event=visit(c,site,0,false)
  assert(!event.g.some(g=>wingStyle(event,g)==='ionic'))
 }
}

let bridges=0
for(const [site] of stops.entries())for(const track of coursesAt(site)){
 const c=visit(track,site,0,false)
 for(const g of c.g){
  if(wingStyle(c,g)!=='aqueduct')continue
  assert.equal(site,0)
  assert.equal(g.num,8)
  assert.equal(g.part+g.l,0)
  bridges++
  for(const low of [true,false]){
   const panel=new T.Group(),top=new T.Group()
   aqueductPanel(panel,g.w,g.h,low)
   coping(top,g.w+.162)
   bake(panel,true);bake(top,true)
   check(panel,(x,y,z)=>{
    assert(Math.abs(x)<=g.w/2+.001&&y>=-.001&&y<g.h-.085&&z>0)
   })
   panel.updateMatrixWorld()
   for(const side of [-1,1]){
    const ray=(x:number,y:number)=>new T.Raycaster(new T.Vector3(x,y,side),new T.Vector3(0,0,-side)).intersectObject(panel,true).length
    assert(ray(0,.55)>0)
    for(const i of [-1,1]){
     assert(ray(i*g.w*.25,.47)===0)
     assert(ray(i*g.w*.25,g.h-.17)>0)
    }
   }
   const f=fall(g,0)
   for(let t=0;t<f.end+.04;t+=1/240){
    const {y,tilt,slide}=polePose(f,t)
    top.position.set(0,y,-slide);top.rotation.z=tilt
    check(top,(_,height,z)=>{
     assert(height>0)
     assert(z<0||height>g.h-.087)
    })
   }
  }
 }
}
assert.equal(bridges,3)
console.log(bridges,'Athens aqueducts clear the falling coping on both details')
