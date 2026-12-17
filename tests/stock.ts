import * as T from 'three'
import {habitShape} from '../web/habit'
import {tailoring,velvet} from '../web/stock'
import {material,bake,withDetail} from '../web/mesh'
import {riderBack} from '../web/back'
import assert from 'node:assert/strict'

for(const low of [false,true])for(const xc of [false,true])for(const tone of [0x12284d,0x822733,0x164744]){
 const coat=new T.Group()
 withDetail(low,()=>tailoring(coat,material(tone,.86),material(0xf9f5e6,.84),material(0xe3b878,.25,.72),xc,low))
 // The pin crosses the pleats but both tips must enter the fabric.
 // Test in bind space. The bar and shirt have identical back weights
 // above the chest and sit medial to the shoulder deformation zone.
 coat.updateMatrixWorld(true)
 // Both halves should meet on the centreline. Check that piping
 // clears the actual shoulder, including the coarser Performance mesh.
 const halves=coat.children.filter(o=>(o as T.Mesh).material===material(velvet(tone))) as T.Mesh[]
 assert.equal(halves.length,xc?0:2)
 if(!xc){
  const skin=new T.Mesh(habitShape(false,low))
  const ray=new T.Raycaster(),q=new T.Vector3(),centre=new T.Vector3(0,.394,0)
  for(const piece of halves){
   const {position:p,uv}=piece.geometry.attributes
   for(let i=0;i<p.count;i++){
    q.fromBufferAttribute(p,i)
    if(uv.getY(i)===1)assert.ok(Math.abs(q.z)<1e-6)
    if(uv.getX(i)!==1)continue
    const axis=q.clone().sub(centre).normalize()
    ray.set(q.clone().addScaledVector(axis,.03),axis.negate())
    const hit=ray.intersectObject(skin)[0]
    assert.ok(hit&&hit.distance>.033&&hit.distance<.041)
   }
  }
 }
 const pin=coat.children.find(o=>(o as T.Mesh).geometry.type==='TubeGeometry'&&
  (o as T.Mesh).material===material(0xe3b878)) as T.Mesh<T.TubeGeometry>
 const panels=coat.children.filter(o=>(o as T.Mesh).material===material(0xf9f5e6)&&
  (o as T.Mesh).geometry.type==='BufferGeometry')
 const ray=new T.Raycaster()
 for(let i=0;i<=32;i++){
  const point=pin.geometry.parameters.path.getPoint(i/32)
  ray.set(new T.Vector3(.2,point.y,point.z),new T.Vector3(-1,0,0))
  const shirt=ray.intersectObjects(panels,false)[0]
  assert.ok(shirt)
  const gap=point.x-shirt.point.x
  assert.ok(gap<.0075)
  if(i===0||i===32)assert.ok(gap<-.002)
  if(i===16)assert.ok(gap>.0017&&gap<.003)
 }
 bake(coat)
 const back=riderBack(coat)
 function sample(lower:number,upper:number){
  back.align(lower,upper)
  back.dress()
  return coat.children.map(obj=>{
   const g=(obj as T.Mesh).geometry as T.BufferGeometry
   const p=g.attributes.position,n=g.attributes.normal
   assert.equal(p.count,n.count)
   assert.ok(p.array.every(Number.isFinite)&&n.array.every(Number.isFinite))
   const a=new T.Vector3(),b=a.clone(),c=a.clone()
   const idx=g.index!.array
   for(let j=0;j<idx.length;j+=3){
    a.fromBufferAttribute(p,idx[j]);b.fromBufferAttribute(p,idx[j+1]);c.fromBufferAttribute(p,idx[j+2])
    assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-20)
   }
   return p.array.slice()
  })
 }
 const quiet=sample(0,0)
 assert.notDeepEqual(quiet,sample(.12,-.153))
 sample(-.08,.036)
 assert.deepEqual(quiet,sample(0,0))
}
console.log('Three jacket colours, two detail tiers, eventing and formal collars, panel area, forward bend and repeat pose passed')
