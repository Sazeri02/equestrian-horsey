import assert from 'node:assert/strict'
import * as T from 'three'
import {blooms,garden} from '../web/annuals'

const {ink,normal}=garden()
const full=blooms(false),compact=blooms(true)
assert.deepEqual(full.map!.image.data,ink)
assert.deepEqual(full.normalMap!.image.data,normal)
assert.equal(full.map!.image.data,compact.map!.image.data)
assert.equal(full.map!.colorSpace,T.SRGBColorSpace)
assert.equal(compact.normalMap,null)
assert.equal(full.normalMap!.colorSpace,T.NoColorSpace)
let disposed=0
full.normalMap!.addEventListener('dispose',()=>disposed++)
full.dispose()
assert.equal(disposed,1)
let patches=0,relief=0
for(let tile=0;tile<16;tile++){
 let area=0,folds=0
 for(let i=0;i<128;i++)for(let j=0;j<128;j++){
  const k=4*((128*(tile>>2)+i)*512+128*(tile%4)+j)
  const length=Math.hypot(normal[k]-127.5,normal[k+1]-127.5,normal[k+2]-127.5)
  assert.ok(Math.abs(length-127.5)<.88)
  assert.equal(normal[k+3],255)
  if(tile===15){
   assert.equal(ink[k]+ink[k+1]+ink[k+2]+ink[k+3],1020)
   assert.equal(normal[k+2],255)
  }else {
   if(!i||!j||i===127||j===127)assert.equal(ink[k+3],0)
   if(ink[k+3]>76){
    area++
    if(normal[k+2]<254)folds++
   }
  }
 }
 if(tile!==15){
  assert.ok(area>4900&&area<13000,String(area))
  assert.ok(folds>250,String(folds))
  patches+=area;relief+=folds
 }
}
console.log({patches,relief})
