import assert from 'node:assert/strict'
import * as T from 'three'
import {banks,bridgeAt,lightLevel,luminaires,suspended} from '../web/palexpo'
import {V,withDetail} from '../web/mesh'

for(const low of [false,true])withDetail(low,()=>{
 const sc=new T.Scene(),lamps=new T.Group(),ceiling=new T.Group()
 sc.add(ceiling,lamps)
 suspended(ceiling);luminaires(sc,lamps)
 const grid=lamps.children[0] as T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>
 const {position:p,normal:n}=grid.geometry.attributes
 assert.equal(p.count,105*5*4)
 for(let i=0;i<p.count;i++)assert(n.getY(i)<-.999)
 const halo=sc.getObjectByName('Lamp diffusion') as T.Mesh
 const flood=halo.geometry.attributes.color,emit=grid.geometry.attributes.color
 assert.equal(flood.count,4*105)
 for(let i=0;i<105;i++)assert.equal(flood.getZ(i*4),emit.getZ(i*20+8))
 const map=grid.material.map!
 assert(map.generateMipmaps&&map.colorSpace===T.SRGBColorSpace)
 const central=ceiling.children.find(o=>o.position.x===0&&o.position.z===0) as T.Mesh
 const ray=new T.Raycaster()
 const bounds=new T.Box3()
 let min=99
 for(const part of ceiling.children){
  if((part as T.Mesh).geometry!==central.geometry)continue
  bounds.setFromObject(part,true)
  assert(bounds.max.z<82.5&&bounds.min.z> -82.5)
  assert(bounds.max.y>=23.93&&bounds.max.y<24.18&&bounds.min.y>21.935)
  for(const x of [-60,-36,-12,12,36,60])
   min=Math.min(min,Math.max(bounds.min.x-x,x-bounds.max.x)-.53)
 }
 assert(min>4.7)
 const visible=[0,0,0,0,0]
 let tests=0
 for(let k=0;k<5;k++){
  const p0=4*(10*banks.length*5+2*5+k)
  for(let i=0;i<12;i++)for(let j=0;j<6;j++){
   const x=p.getX(p0)+(p.getX(p0+1)-p.getX(p0))*(i+.5)/12
   const z=p.getZ(p0)+(p.getZ(p0+3)-p.getZ(p0))*(j+.5)/6
   const start=V(x,lightLevel-.001,z)
   for(const [id,end] of [V(0,2),V(0,2,20),V(20,2),V(0,2,40),V(40,2)].entries()){
    ray.set(start,end.sub(start).normalize())
    if(!ray.intersectObject(central,false).length)visible[id]++
    tests++
   }
  }
 }
 assert.equal(visible[0],360)
 assert(visible[1]>=280&&visible[2]>=280)
 assert(visible[3]>=105&&visible[4]>=240)
 assert(visible[1]>visible[3]&&visible[2]>visible[4])
 console.log({low,visible,tests,min,triangles:central.geometry.index!.count/3})
 assert.equal(ceiling.children.filter(o=>(o as T.Mesh).geometry===central.geometry).length,21*banks.length)
 assert.equal(grid.geometry.index!.count/3,1050)
 assert(Math.abs(p.getZ(0)-bridgeAt(-10)+.657)<.00001)
})
