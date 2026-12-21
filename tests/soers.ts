import assert from 'node:assert/strict'
import * as T from 'three'
import {soers} from '../web/soers'
import {V,bake,withDetail} from '../web/mesh'
import {daylightBank,coldDish} from '../web/reflector'
import {stops} from '../content/circuit'

// Right-hand stand. Mirror the two end banks into local coordinates.
// The outer part of the maintenance platform projects behind the lamps.
for(const low of [true,false])withDetail(low,()=>{
 const roof=new T.Group()
 soers(roof,stops[1].trim,stops[1].gold)
 roof.updateMatrixWorld(true)
 const cloth=roof.children.filter(o=>o.name==='Tensioned linen')
 assert.equal(cloth.length,30)
 const ray=new T.Raycaster(),up=V(0,1),down=V(0,-1)
 let probes=0
 for(let k=0;k<30;k++)for(let i=0;i<8;i++)for(let j=0;j<11;j++){
  const x=k*4-60+(i+.5)/2
  const limit=1+8.6*Math.min(1,Math.max(0,(Math.abs(x)-52)/4))
  const d=limit+(j+.5)*(22.8-limit)/11
  ray.set(V(x,0,-d),up)
  const front=ray.intersectObject(cloth[k],false)[0]?.point.y
  ray.set(V(x,25,-d),down)
  const back=ray.intersectObject(cloth[k],false)[0]?.point.y
  const h=13.4+.00172*x*x
  assert(front>h-.01&&front<h+.87)
  assert(Math.abs(back-front-.093)<.00001)
  probes++
 }
 bake(roof,true)
 const g=(roof.children[0] as T.Mesh).geometry
 const {position,normal,color}=g.attributes,f=g.index!
 assert(position.count===normal.count&&position.count===color.count)
 const corners:T.Triangle[]=[]
 let minimum=1
 for(let i=0;i<f.count;i+=3){
  const p=[0,1,2].map(j=>V().fromBufferAttribute(position,f.getX(i+j)))
  const tri=new T.Triangle(...p)
  minimum=Math.min(minimum,tri.getArea())
  if(p.some(a=>Math.abs(a.x)>50&&a.z>-13&&a.y<25))corners.push(tri)
 }
 const frame=new T.Group(),lights=new T.Group(),dish=coldDish(low),alloy=new T.MeshStandardMaterial()
 for(const z of [-57,57])daylightBank(frame,lights,dish,alloy,50,z,0,low)
 const near=V(),pt=V()
 let gap=2,checked=0,where=V()
 for(const root of [frame,lights]){
  root.updateMatrixWorld(true)
  root.traverse(part=>{
   if(!(part instanceof T.Mesh))return
   const p=part.geometry.attributes.position
   for(let k=0;k<p.count;k++){
    const world=V().fromBufferAttribute(p,k).applyMatrix4(part.matrixWorld)
    if(world.y<13)continue
    pt.set(world.z,world.y,45-world.x)
    for(const tri of corners){
     if(Math.abs(tri.a.x-pt.x)>10||Math.abs(tri.a.y-pt.y)>14)continue
     const distance=tri.closestPointToPoint(pt,near).distanceTo(pt)
     if(distance<gap){gap=distance;where.copy(pt)}
    }
    checked++
   }
  })
 }
 console.log({low,triangles:f.count/3,probes,minimum,gap,where,checked})
 assert(minimum>1e-6&&f.count/3<65000)
 assert(checked>1000&&gap>.25)
})

// The sun is on a diagonal at Aachen. Turning the truss on the
// opposite stand must reverse the lit side of each curved panel.
const sample=(turn:number,night:boolean)=>{
 const stand=new T.Group()
 stand.rotation.y=turn
 soers(stand,stops[1].trim,stops[1].gold,night)
 const skins=stand.children.filter(o=>o.name==='Tensioned linen') as T.Mesh[]
 const rgb=skins[15].geometry.attributes.color
 const at=(i:number,j:number)=>rgb.getX(i*11+j)
 return {back:at(5,8),edge:at(0,8),top:at(16,8),left:at(2,7),right:at(8,7)}
}
const east=sample(Math.PI/2,false),west=sample(-Math.PI/2,false),dark=sample(Math.PI/2,true)
console.log({east,west,dark})
for(const side of [east,west]){
 assert.equal(side.top,dark.top)
 assert(side.back>dark.back*1.5&&side.back>1.5*side.edge)
}
assert((east.left-east.right)*(west.left-west.right)<0)
