import assert from 'node:assert/strict'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import {cinematicModel} from '../web/detail'
import {forehead} from '../web/orbit'
import {forelock,headstall} from '../web/headstall'
import {fitted} from '../web/skin'
import {mountBody} from '../web/conformation'

// Measure the actual hair and browband against the fitted head. The
// conformation changes below the neck, so all six share this surface.
const axis=new T.Vector3(.65,.76,0).normalize(),tangent=new T.Vector3(axis.y,-axis.x,0)
const centre=new T.Vector3(1.22,2,0),ray=new T.Raycaster()
for(const low of [true,false]){
 const raw=readFileSync(low?'public/thalia-lite.glb':'public/thalia.glb')
 const base=(await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'')).scene
 for(const rig of low?[base]:[base,cinematicModel(base)]){
  const horse=rig.getObjectByName('Thalia') as T.SkinnedMesh
  const shape=horse.skeleton.bones.length===21?fitted(horse.geometry):horse.geometry
  const g=mountBody(shape,0).clone()
  forehead(g,low)
  const p=g.attributes.position,order=g.index!.array
  const front=[]
  for(let i=0;i<order.length;i+=3){
   const j=order[i]
   if(p.getX(j)>.97&&p.getY(j)>1.78&&Math.abs(p.getZ(j))<.125)front.push(j,order[i+1],order[i+2])
  }
  g.setIndex(front)
  const head=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
  const root=new T.Group()
  const wind=forelock(root,low,false)
  headstall(root,low)
  const gap=(v:T.Vector3)=>{
   ray.set(v.clone().addScaledVector(axis,.12),axis.clone().negate())
   const hit=ray.intersectObject(head,false)[0]
   assert(hit)
   return 1000*(hit.distance-.12)
  }
  for(const name of ['Forelock','Forelock tips','Browband']){
   const m=root.getObjectByName(name) as T.Mesh
   const pts=m.geometry.attributes.position
   const band=name==='Browband',step=band?8:2
   const heights:number[]=[]
   for(let i=0;i<pts.count;i+=step){
    const v=new T.Vector3()
    for(let j=0;j<step;j++)v.add(new T.Vector3().fromBufferAttribute(pts,i+j))
    v.divideScalar(step)
    const s=tangent.dot(v.clone().sub(centre))
    if(band?Math.abs(v.z)>.061:s<-.095||s>.124||Math.abs(v.z)>.058)continue
    if(!band&&i/step%2!==0)continue
    heights.push(gap(v))
   }
   heights.sort((a,b)=>a-b)
   const [min,median,p95,max]=[0,.5,.95,1].map(f=>heights[Math.floor(f*(heights.length-1))])
   console.log({low,name,count:heights.length,min,median,p95,max})
   assert(heights.length>5&&min>=0)
   if(band)assert(min>4.5&&max<14)
   else if(name==='Forelock')assert(median<8&&p95<16)
   else{
    assert(median<14&&p95<28&&max<34)
    const tick=(time:number,speed:number,touch:number)=>{
     wind(time,speed,.3,touch)
     const out:number[]=[]
     for(let i=0;i<pts.count;i+=19){
      const p=m.getVertexPosition(i,new T.Vector3())
      if(m.geometry.attributes.uv1.getY(i)>.83&&Math.abs(p.z)<.054)out.push(p.dot(axis))
     }
     return out
    }
    const idle=tick(0,0,Infinity),landing=tick(.102,8,.102)
    assert.deepEqual(tick(0,0,Infinity),idle)
    assert(landing.length>4&&Math.max(...landing)>Math.max(...idle))
   }
  }
 }
}
