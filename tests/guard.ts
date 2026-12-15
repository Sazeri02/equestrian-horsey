import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cinematicModel} from '../web/detail'
import {mounts} from '../content/circuit'
import {definition,guard} from '../web/guard'
import {mountBody} from '../web/conformation'

const raw=readFileSync('public/thalia.glb')
const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'')
const horse=cinematicModel(scene).getObjectByName('Thalia') as T.SkinnedMesh
const source=horse.geometry,a=new T.Vector3(),b=a.clone(),c=a.clone(),original=a.clone(),normal=a.clone()
for(const [which,[name]] of mounts.entries()){
 const rest=mountBody(source,which)
 const body=horse.geometry=definition(rest.clone())
 const {hair,roots}=guard(horse,new T.Color(),a)
 assert.equal(horse.skeleton,hair.skeleton)
 const p=body.attributes.position,q=hair.geometry.attributes.position
 assert.equal(p.count+q.count,200001)
 assert.equal(body.index!.count/3+q.count/3,358333)
 assert.equal(roots.length,8333)
 assert.equal(new Set(roots).size,roots.length)
 // Compare the new sternal channel with both sides on the same
 // build. Positions come from the final mesh used by the guard hairs.
 const before=rest.attributes.position
 const rise=[0,0],samples=[0,0]
 const hollow=[0,0],flankSamples=[0,0],ribs=[0,0],ribSamples=[0,0]
 let crease=0,hits=0,back=0,count=0
 for(let i=0;i<p.count;i++){
  const dx=p.getX(i)-before.getX(i)
  const x=before.getX(i),y=before.getY(i),z=before.getZ(i)
  const side=Number(z>0),width=Math.abs(p.getZ(i))-Math.abs(z)
  if(Math.abs(z)>.24&&Math.abs(y-1.27)<.032&&Math.abs(x+.416)<.027){
   hollow[side]+=width;flankSamples[side]++
  }
  if(Math.abs(z)>.24&&Math.abs(y-1.14)<.032&&Math.abs(x+.266)<.023){
   ribs[side]+=width;ribSamples[side]++
  }
  if(x>-.074&&x<.36)assert.equal(width,0)
  if(x<0){
   assert.ok(Math.abs(dx)<.023)
   if(x>=-.68||y<=.79||y>=1.625||Math.abs(z)<=.057)assert.equal(dx,0)
   if(x<-.918&&Math.abs(y-1.18)<.071&&Math.abs(Math.abs(z)-.186)<.035){
    back-=dx;count++
   }
   continue
  }
  assert.ok(Math.abs(dx)<.017)
  if(x<=.49||y<=.83||y>=1.43||Math.abs(z)>=.29)assert.equal(dx,0)
  if(x<.745||Math.abs(y-1.11)>.052)continue
  if(Math.abs(z)<.023){crease+=dx;hits++}
  if(Math.abs(Math.abs(z)-.11)<.015){
   const side=Number(z>0)
   rise[side]+=dx;samples[side]++
  }
 }
 for(let s=0;s<2;s++){
  hollow[s]*=1000/flankSamples[s]
  ribs[s]*=1000/ribSamples[s]
  assert.ok(hollow[s]<-9&&hollow[s]>-23)
  assert.ok(ribs[s]>3&&ribs[s]<11)
 }
 assert.ok(Math.abs(hollow[0]-hollow[1])<1)
 assert.ok(Math.abs(ribs[0]-ribs[1])<1)
 console.log('Last rib and flank (mm)',...ribs,...hollow)
 console.log('Hamstring rise (mm)',back*1000/count)
 assert.ok(back/count>.013&&back/count<.023)
 const profile=[rise[0]/samples[0],crease/hits,rise[1]/samples[1]]
 assert.ok(profile[0]>.009&&profile[1]<-.008&&profile[2]>.009)
 assert.ok(Math.abs(profile[0]-profile[2])<.001)
 console.log('Pectoral displacement (mm)',profile.map(v=>+(1000*v).toFixed(2)))
 let minDot=1,area=Infinity,peak=0
 const idx=body.index!.array
 for(let i=0;i<idx.length;i+=3){
  const cross=(g:T.BufferGeometry,out:T.Vector3)=>{
   const v=g.attributes.position
   a.fromBufferAttribute(v,idx[i]);b.fromBufferAttribute(v,idx[i+1]);c.fromBufferAttribute(v,idx[i+2])
   out.crossVectors(b.sub(a),c.sub(a)).normalize()
  }
  cross(rest,original);cross(body,normal)
  minDot=Math.min(minDot,normal.dot(original))
 }
 assert(minDot>.8,String(minDot))
 for(const [k,j] of roots.entries()){
  a.fromBufferAttribute(q,k*3);b.fromBufferAttribute(q,k*3+1);c.fromBufferAttribute(q,k*3+2)
  assert(a.equals(original.fromBufferAttribute(p,j)))
  peak=Math.max(peak,a.distanceTo(c))
  area=Math.min(area,b.sub(a).cross(c.sub(a)).length()*5e5)
  for(let m=0;m<3;m++)for(const key of ['skinIndex','skinWeight']){
   const v=body.attributes[key],h=hair.geometry.attributes[key]
   for(let t=0;t<4;t++)assert(Math.abs(h.getComponent(3*k+m,t)-v.getComponent(j,t))<1e-7)
  }
 }
 assert(peak<.016&&area>.12)
 console.log(name,{minDot,peak,area})
 hair.removeFromParent()
}
