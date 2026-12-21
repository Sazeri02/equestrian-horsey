import assert from 'node:assert/strict'
import * as T from 'three'
import {flap} from '../web/saddlecloth'
import {bake} from '../web/mesh'
import {contactSeat,seatShell} from '../web/saddler'

for(const low of [true,false]){
 const shell=seatShell(low),p=shell.attributes.position
 const idx=shell.index!.array,a=new T.Vector3(),b=a.clone(),c=a.clone()
 const edges=new Set<number>()
 let volume=0,min=Infinity
 for(let i=0;i<idx.length;i+=3){
  for(let j=0;j<3;j++){
   const start=idx[i+j],end=idx[i+(j+1)%3]
   const key=start*p.count+end
   assert(start!==end&&!edges.has(key))
   edges.add(key)
  }
  a.fromBufferAttribute(p,idx[i])
  b.fromBufferAttribute(p,idx[i+1])
  c.fromBufferAttribute(p,idx[i+2])
  b.sub(a).cross(c.sub(a))
  min=Math.min(min,b.length())
  volume+=a.dot(b)/6
 }
 for(const edge of edges)assert(edges.has((edge%p.count)*p.count+Math.floor(edge/p.count)))
 assert.equal(p.count-edges.size/2+idx.length/3,2)
 const saddle=new T.Mesh(shell,new T.MeshBasicMaterial())
 const probe=new T.Raycaster(),direction=new T.Vector3(0,-1,0)
 const top=(x:number,z=0)=>{
  probe.set(a.set(x,1.9,z),direction)
  return probe.intersectObject(saddle)[0]?.point.y
 }
 const waist=top(-.034),pommel=top(.259),cantle=top(-.276)
 console.log({low,volume,min,waist,pommel,cantle})
 assert(min>1e-6&&volume>0)
 assert(Math.abs(waist-1.67)<.003)
 assert(pommel>1.70&&cantle>1.69)
 for(let i=-32;i<=28;i++){
  const x=i/100
  assert(top(x,.06)>1.61)
  assert(Math.abs(top(x,.06)-top(x,-.06))<.001)
 }
}

// The two sides and the seat share one hide and one normal map. A
// scene change must release the texture with the assembled material.
for(const low of [true,false]){
 const root=new T.Group(),mat=contactSeat(root,low)
 for(const side of [-1,1])flap(root,side,mat,low)
 bake(root)
 const pieces=root.children as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]
 for(const m of pieces){
  const geo=m.geometry
  geo.computeBoundingSphere()
  assert(geo.boundingSphere!.radius>0)
  const norm=geo.attributes.normal
  for(let i=0;i<norm.count;i++)assert(new T.Vector3().fromBufferAttribute(norm,i).lengthSq()>.99)
 }
 assert.equal(pieces.filter(p=>p.material===mat).length,1)
 const stitches=pieces.find(p=>p.material.color.getHex()===0xab7952)
 assert.equal(!!stitches,!low)
 if(low){assert.equal(mat.normalMap,null);continue}
 assert(stitches!.geometry.index!.count>200*90)
 const texture=mat.normalMap!
 assert(texture.generateMipmaps)
 assert.equal(texture.wrapS,T.RepeatWrapping)
 assert.equal(texture.wrapT,T.RepeatWrapping)
 const bytes=texture.image.data as Uint8Array
 let max=0,energy=0,disposed=0
 for(let i=0;i<bytes.length;i+=4){
  const [x,y,z]=[0,1,2].map(j=>bytes[i+j]/127.5-1)
  max=Math.max(max,Math.abs(Math.hypot(x,y,z)-1))
  energy+=x*x+y*y
  assert(z>.85&&bytes[i+3]===255)
 }
 console.log({texels:bytes.length/4,max,energy,stitches:stitches!.geometry.index!.count/90})
 assert(max<.006&&energy>100)
 texture.addEventListener('dispose',()=>disposed++)
 mat.dispose()
 assert.equal(disposed,1)
}
