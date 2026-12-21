import {forearm,tendons} from '../web/tendons'
import {definition} from '../web/guard'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mounts} from '../content/circuit'
import {mountBody} from '../web/conformation'
import {cinematicModel} from '../web/detail'
import {fitted} from '../web/skin'

// Measure across the section, even on compact meshes where few
// vertices land on a plane through the flexor belly or cannon.
function depth(g:T.BufferGeometry,y:number,side:number){
 const {position:p}=g.attributes,ix=g.index!.array
 let x0=Infinity,x1=-Infinity
 for(let k=0;k<ix.length;k++){
  const i=ix[k],j=ix[k%3===2?k-2:k+1]
  if(p.getX(i)<.28||side*p.getZ(i)<.05)continue
  const a=p.getY(i),b=p.getY(j)
  if(a>y||b<=y)continue
  const x=p.getX(i)+(p.getX(j)-p.getX(i))*(y-a)/(b-a)
  x0=Math.min(x0,x);x1=Math.max(x1,x)
 }
 return x1-x0
}

for(const name of ['thalia-lite','thalia']){
 const bytes=readFileSync('public/'+name+'.glb')
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 for(const rich of name==='thalia'?[false,true]:[false]){
  const horse=(rich?cinematicModel(scene):scene).getObjectByName('Thalia') as T.SkinnedMesh
  const source=rich?horse.geometry:fitted(horse.geometry)
  let min=1,max=1,dot=1,peak=0,faces=0,position=''
  for(const [mount] of mounts.entries()){
   const rest=mountBody(source.clone(),mount)
   const initial=rest.attributes.position.clone()
   const depths=[-1,1].map(side=>[.33,.715].map(y=>depth(rest,y,side)))
   forearm(rest)
   const final=rest.attributes.position
   for(let i=0;i<initial.count;i++){
    const x=initial.getX(i),y=initial.getY(i)
    assert.equal(final.getY(i),y)
    if(x<=0||y<=.196||y>=.914||(y>=.473&&y<=.641)){
     assert.equal(final.getX(i),x)
     assert.equal(final.getZ(i),initial.getZ(i))
    }
   }
   for(const [j,side] of [-1,1].entries()){
    const shaft=depth(rest,.33,side),arm=depth(rest,.715,side)
    const dc=depths[j][0]-shaft,da=depths[j][1]-arm
    if(!mount)console.log(name,rich,side,{shaft,arm,dc,da})
    assert(dc>.008&&dc<.012&&da>.021&&da<.031)
   }
   const g=rest.clone()
   tendons(g)
   definition(g,name==='thalia-lite')
   definition(rest,name==='thalia-lite')
   for(const attr of ['skinIndex','skinWeight'])assert.deepEqual(rest.attributes[attr].array,g.attributes[attr].array)
   const a=new T.Vector3(),b=a.clone(),c=a.clone(),one=a.clone(),two=a.clone()
   const p=g.attributes.position,q=rest.attributes.position,tri=g.index!.array
   const delta=new Uint8Array(p.count),moved=[0,0,0,0]
   for(let i=0;i<p.count;i++){
    const d=a.fromBufferAttribute(p,i).distanceTo(b.fromBufferAttribute(q,i))
    if(!d)continue
    assert.ok(b.y>.103&&b.y<.991)
    peak=Math.max(peak,d);delta[i]=1
    if(d>.002)moved[Number(b.x>0)+2*Number(b.z>0)]++
   }
   assert.ok(Math.min(...moved)>50)
   for(let t=0;t<tri.length;t+=3){
    const i=tri[t],j=tri[t+1],k=tri[t+2]
    if(!delta[i]&&!delta[j]&&!delta[k])continue
    const face=(v:typeof p,out:T.Vector3)=>{
     a.fromBufferAttribute(v,i);b.fromBufferAttribute(v,j);c.fromBufferAttribute(v,k)
     return out.crossVectors(b.sub(a),c.sub(a))
    }
    face(q,one);face(p,two);faces++
    const ratio=two.length()/one.length(),cos=two.dot(one)/(one.length()*two.length())
    min=Math.min(min,ratio);max=Math.max(max,ratio)
    if(cos<dot)position=a.toArray().map(x=>x.toFixed(3)).join(',')
    dot=Math.min(dot,cos)
   }
  }
  assert.ok(min>.55&&max<1.65&&dot>.80&&peak<.015)
  console.log({name,rich,min,max,dot,peak,faces,position})
 }
}
