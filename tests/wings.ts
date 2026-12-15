import assert from 'node:assert/strict'
import * as T from 'three'
import {stops,tracks,visit} from '../content/circuit'
import {intro,gate} from '../content/courses'
import {bake,group,withDetail} from '../web/mesh'
import {decorateWing,filler,wingStyle} from '../web/wings'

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
for(const [site,stop] of stops.entries())for(const track of tracks)for(const sand of [false,true]){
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
   assert.equal(n>0,style==='lattice'||(style==='athens'&&top>.9))
   if(n)panels++
  })
 }
 assert.equal(JSON.stringify(c),source)
}
assert.equal(kinds.size,12)
console.log(kinds.size,'designs,',wings,'wing meshes and',panels,'lower panels checked on both detail settings')
