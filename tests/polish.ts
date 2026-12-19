import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {SkinnedMesh} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mountBody} from '../web/conformation'
import {lay,polish} from '../web/polish'
import {definition} from '../web/guard'

for(const compact of [true,false]){
 const file=readFileSync(compact?'public/thalia-lite.glb':'public/thalia.glb')
 const model=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
 const source=(model.scene.getObjectByName('Thalia') as SkinnedMesh).geometry
 for(let i=0;i<6;i++){
  const base=mountBody(source.clone(),i)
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
  }
  assert.ok(Math.min(hip,shoulder,neck,low)>30)
  console.log(compact,i,high,low,hip,shoulder,neck)
 }
 assert.equal(source.attributes.polish,undefined)
}
