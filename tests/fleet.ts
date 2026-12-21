import {strict as assert} from 'node:assert'
import * as T from 'three'
import {hull,fleet} from '../web/fleet'
import {withDetail} from '../web/mesh'

// Each strake continues into the next one. A dangling edge, an inverted
// bow or two faces sharing an edge in the same direction fails here.
const geo=hull(),p=geo.attributes.position,index=geo.index!
const edges=new Set<number>()
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
let volume=0
for(let i=0;i<index.count;i+=3){
 const t=[index.getX(i),index.getX(i+1),index.getX(i+2)]
 for(let k=0;k<3;k++){
  const key=t[k]*p.count+t[(k+1)%3]
  assert(!edges.has(key))
  edges.add(key)
 }
 a.fromBufferAttribute(p,t[0]);b.fromBufferAttribute(p,t[1]);c.fromBufferAttribute(p,t[2])
 volume+=a.dot(b.cross(c))/6
}
for(const key of edges)assert(edges.has((key%p.count)*p.count+Math.floor(key/p.count)))
assert(volume>500&&volume<1400)
for(const low of [true,false]){
 let yachts=0,rigs=0,faces=0
 for(let side=0;side<4;side++){
  const st=new T.Group(),w=side%2?60:45
  withDetail(low,()=>fleet(st,w,side))
  st.updateMatrixWorld()
  let end=-w-.3
  for(const ship of st.children){
   if(!(ship instanceof T.Group))continue
   const shell=new T.Box3().setFromObject(ship.children[0],true)
   assert(shell.min.x>end&&shell.max.x<w+.25,'Adjacent hulls touch')
   assert(shell.min.y<0&&shell.max.y>3,'Hull must extend through the waterline')
   assert(shell.min.z> -37&&shell.max.z< -19.6)
   end=shell.max.x
   const caps=new T.Box3().setFromObject(ship,true)
   if(ship.name==='Cutter'){rigs++;assert(caps.max.y>24)}
   else{yachts++;assert(caps.max.y>18)}
   ship.traverse(o=>{
    if(o instanceof T.Mesh){
     assert(o.geometry.index&&o.matrixWorld.elements.every(Number.isFinite))
     faces+=o.geometry.index.count/3
    }
   })
  }
 }
 assert.equal(yachts+rigs,10)
 assert.equal(rigs,4)
 console.log({low,volume,yachts,rigs,faces})
}
