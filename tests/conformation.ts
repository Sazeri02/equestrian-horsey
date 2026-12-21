import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mounts} from '../content/circuit'
import {mountBody} from '../web/conformation'
import {cinematicModel} from '../web/detail'
import {fitted} from '../web/skin'

const run=async(name:string)=>{
 const bytes=readFileSync('public/'+name+'.glb')
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 for(const rich of (name==='thalia'?[false,true]:[false])){
  const horse=(rich?cinematicModel(scene):scene).getObjectByName('Thalia') as T.SkinnedMesh
  const source=rich?horse.geometry:fitted(horse.geometry)
  const {position:p,color}=source.attributes,original=p.array.slice(),coat=color.array.slice()
  const index=source.index!.array,unique=new Set<string>()
  const a=new T.Vector3(),b=a.clone(),c=a.clone(),before=a.clone(),after=a.clone()
  const face=(v:T.BufferAttribute|T.InterleavedBufferAttribute,j:number,out:T.Vector3)=>{
   a.fromBufferAttribute(v,index[j]);b.fromBufferAttribute(v,index[j+1]);c.fromBufferAttribute(v,index[j+2])
   return out.crossVectors(b.sub(a),c.sub(a))
  }
  const rows=[]
  for(const [mount,[name]] of mounts.entries()){
   const g=mountBody(source,mount),q=g.attributes.position
   // Intersect the anterior silhouette at two heights. On a round
   // chest these depths were within about 50 mm of each other.
   const front=(y:number)=>{
    let depth=-Infinity
    for(let i=0;i<index.length;i++){
     const j=index[i],k=index[i%3===2?i-2:i+1]
     const a=q.getY(j),b=q.getY(k)
     if(a<=y&&b>y)depth=Math.max(depth,q.getX(j)+(q.getX(k)-q.getX(j))*((y-a)/(b-a)))
    }
    return depth
   }
   const lower=front(1),point=front(1.21)
   assert.ok(lower>.70&&lower<.77&&point-lower>.10&&point-lower<.135,JSON.stringify({name,lower,point}))
   assert.deepEqual(g.attributes.skinIndex.array,source.attributes.skinIndex.array)
   assert.deepEqual(g.attributes.skinWeight.array,source.attributes.skinWeight.array)
   assert.deepEqual(g.index!.array,index)
   let width=0,under=2,rise=0,moved=0,peak=0,area=Infinity,dot=1
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const delta=a.fromBufferAttribute(p,i).distanceTo(b.fromBufferAttribute(q,i))
    if(y<=.59||x>=.985||(x>=-.34&&x<=.36&&y>=1.125)||(x>=.16&&x<=.36)||
       (x<=-.90&&y>=1.46&&Math.abs(z)<=.06))assert.equal(delta,0)
    if(delta>1e-5)moved++
    peak=Math.max(peak,delta)
    if(x<-.48&&y>1.1)width=Math.max(width,Math.abs(q.getZ(i))*2)
    if(x<-.45&&y>1.1)rise=Math.max(rise,q.getY(i))
    if(x>-.31&&x<-.12)under=Math.min(under,q.getY(i))
   }
   for(let j=0;j<index.length;j+=3){
    face(p,j,before);face(q,j,after)
    area=Math.min(area,after.length()/before.length())
    dot=Math.min(dot,before.normalize().dot(after.normalize()))
   }
   assert.ok(peak<.085&&area>.42&&dot>.75,JSON.stringify({name,peak,area,dot}))
   // Each mount should be leaner than its own 0.10.368 profile.
   // Test full width in metres across the gluteals at every detail level.
   const previous=[.696,.754,.646,.768,.678,.732][mount]
   assert.ok(width>.60&&width<previous-.018,JSON.stringify({name,width,previous}))
   assert.ok(moved>.1*p.count)
   unique.add([width,rise,under].map(v=>v.toFixed(3)).join(','))
   rows.push({name,vertices:p.count,moved,width,rise,under,peak,area,dot})
  }
  assert.equal(unique.size,6)
  assert.deepEqual(p.array,original);assert.deepEqual(color.array,coat)
  console.log(JSON.stringify(rows))
 }
}
await run('thalia-lite');await run('thalia')
