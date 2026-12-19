import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {SkinnedMesh,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mountBody} from '../web/conformation'
import {lay,polish} from '../web/polish'
import {definition} from '../web/guard'
import {bay} from '../web/coat'

for(const compact of [true,false]){
 const file=readFileSync(compact?'public/thalia-lite.glb':'public/thalia.glb')
 const model=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
 const source=(model.scene.getObjectByName('Thalia') as SkinnedMesh).geometry
 const {position:rest,normal:n,_groom:original}=source.attributes
 const untouched=original.array.slice(),a=new Vector3(),b=a.clone(),axis=a.clone()
 for(let i=0;i<6;i++){
  const base=mountBody(source.clone(),i)
  if(!i)bay(base)
  const comb=base.attributes._groom
  const sweep=[0,0],turn=[0,0]
  for(let j=0;j<rest.count;j++){
   assert.equal(comb.getW(j),original.getW(j))
   a.fromBufferAttribute(original,j).multiplyScalar(2).subScalar(1)
   b.fromBufferAttribute(comb,j).multiplyScalar(2).subScalar(1)
   if(a.equals(b))continue
   const x=rest.getX(j),y=rest.getY(j),z=rest.getZ(j),side=Number(z>0)
   assert(x<-.71&&y>.91&&y<1.6&&Math.abs(z)<.34)
   axis.fromBufferAttribute(n,j).normalize()
   assert(Math.abs(a.length()-b.length())<.008&&Math.abs(a.dot(axis)-b.dot(axis))<.008)
   assert(a.angleTo(b)<.3)
   // The brush travels across the back, then reverses below the dock.
   const cross=a.cross(b).dot(axis)
   if(y>1.27&&cross>.14)sweep[side]++
   if(y<1.14&&cross<-.09)turn[side]++
  }
  assert(Math.min(...sweep,...turn)>6)
  const geo=definition(base,compact)
  const p=geo.attributes.position,prior=p.array.slice()
  polish(geo)
  const band=geo.attributes.polish
  let high=0,low=0,neck=0,shoulder=0,hip=0
  for(let j=0;j<p.count;j++){
   const a=band.getX(j),x=p.getX(j),y=p.getY(j),z=p.getZ(j)
   assert.ok(a>=-.46&&a<=1&&Math.abs(a-lay(x,y,-z))<1e-6)
   if(y<.78||x>1.145||x>-.32&&x<.285)assert.equal(a,0)
   if(a>.58){high++;if(x<0)hip++;else if(y<1.46)shoulder++;else neck++}
   if(a<-.05)low++
  }
  assert.deepEqual(p.array,prior)
  // From behind the crown and the hamstring should catch more light
  // than the groove beside the hamstring, on either side of the dock.
  for(const side of [-1,1]){
   const sample=(z:number,y:number)=>{
    let count=0,sum=0
    for(let j=0;j<p.count;j++){
     if(p.getX(j)>-.89||Math.abs(y-p.getY(j))>.06||Math.abs(z-side*p.getZ(j))>.029)continue
     sum+=band.getX(j);count++
    }
    assert(count>=3)
    return sum/count
   }
   const crown=sample(.19,1.47),cord=sample(.178,1.18),fold=sample(.257,1.18)
   assert(crown>.65&&cord>.4&&cord>fold+.2)
   assert(sample(.17,1.02)<.25)
  }
  assert.ok(Math.min(hip,shoulder,neck,low)>30)
  console.log(compact,i,high,low,hip,shoulder,neck)
 }
 assert.equal(source.attributes.polish,undefined)
 assert.deepEqual(original.array,untouched)
}
