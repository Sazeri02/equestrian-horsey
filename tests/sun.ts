import * as T from 'three'
import assert from 'node:assert/strict'
import {followSun,contactShade} from '../web/sun'
import {terrain} from '../content/courses'
const p=new T.Vector3(-30,.8,25)
for(const size of [512,1536])for(const span of [14,11])for(const rise of [21,31]){
 const sun=new T.DirectionalLight()
 const track=followSun(sun,rise)
 const {shadow}=sun
 shadow.mapSize.setScalar(size)
 Object.assign(shadow.camera,{left:-span,right:span,top:span,bottom:-span})
 shadow.camera.updateProjectionMatrix()
 let error=0,drift=0,before:T.Vector3|undefined
 const check=(i:number)=>{
  const t=i/120
  const x=-30+3.1*Math.sin(t),z=25+5.9*Math.cos(t*.83),y=terrain(x,-z)
  track(x,y,z)
  const offset=sun.position.clone().sub(sun.target.position)
  assert.ok(offset.distanceTo(new T.Vector3(19,rise,-16))<1e-10,'The sun changed direction')
  const d=sun.target.position.distanceTo(new T.Vector3(x,y,z))
  assert.ok(d<=Math.SQRT2*span/size+1e-9,'Moved more than half a texel on either axis')
  drift=Math.max(drift,d)
  sun.updateMatrixWorld();sun.target.updateMatrixWorld();shadow.updateMatrices(sun)
  const sample=p.clone().applyMatrix4(shadow.matrix).multiplyScalar(size)
  if(before){
   for(const axis of ['x','y'] as const){
    const change=sample[axis]-before[axis]
    error=Math.max(error,Math.abs(change-Math.round(change)))
   }
  }
  before=sample
  return sample
 }
 const initial=check(0)
 for(let i=1;i<1200;i++)check(i)
 assert.deepEqual(check(0),initial,'Seek changed shadow phase')
 assert.ok(error<1e-8,'Rail drifted across the shadow grid')
 console.log({size,span,rise,error,drift})
}
assert.equal(contactShade(-.01),.9)
assert.equal(contactShade(0),.9)
for(let mm=1;mm<=165;mm++)assert.ok(contactShade(mm/1000)<contactShade((mm-1)/1000))
assert.equal(contactShade(.165),0)
assert.equal(contactShade(1.4),0)
console.log('Stable projection, reset and shoe shade passed')

import {barrelShade,barrelLight} from '../web/sun'
const centre=barrelShade(0,0)
assert.ok(centre>.26&&centre<.32)
assert.ok(barrelShade(1.1,0)>barrelShade(-1.1,0))
for(let i=-145;i<=145;i++){
 const x=i/50
 let previous=Infinity
 for(let k=0;k<=110;k++){
  const z=k/50,shade=barrelShade(x,z)
  assert.equal(shade,barrelShade(x,-z))
  assert.ok(shade<=previous&&shade>=0&&shade<.32)
  if(k===110||Math.abs(i)===145)assert.equal(shade,0)
  previous=shade
 }
}
for(const incident of [.49,.7,1,1.2]){
 let prior=2
 for(let mm=-150;mm<=1800;mm++){
  const rise=mm/1000
  const {scale,opacity}=barrelLight(rise,incident)
  assert.ok(opacity>0&&opacity<=1&&opacity<=prior&&scale>.87)
  if(rise>=0)assert.ok(Math.abs(opacity*scale*scale-barrelLight(0,incident).opacity)<1e-12)
  prior=opacity
 }
}
assert.ok(barrelLight(0,.49).opacity>barrelLight(0,1).opacity)
console.log('Body shade falls off at all edges and spreads as the horse rises. Peak at origin',centre)

import {soleShade,soleLight,soleSpan} from '../web/sun'
import {outline} from '../web/hoof'
for(const fore of [false,true]){
 const {length,width}=outline(fore)
 assert.ok(soleShade(fore,0,0)>.92)
 assert.ok(soleShade(fore,0,width)>.57)
 assert.ok(soleShade(fore,-length,0)<soleShade(fore,length,0))
 for(let i=-60;i<=60;i++)for(let j=0;j<=60;j++){
  const x=soleSpan.length*i/120,z=soleSpan.width*j/120
  const a=soleShade(fore,x,z)
  assert.ok(a>=0&&a<=1)
  assert.equal(a,soleShade(fore,x,-z))
  if(Math.abs(i)===60||j===60)assert.ok(a<1e-12)
 }
 for(const pitch of [0,.07,.41,.9,1.25]){
  let last=1,spread=0
  for(let mm=0;mm<=190;mm++){
   const light=soleLight(fore,mm/1000,pitch)
   assert.ok(light.opacity<=last&&light.opacity>=0)
   if(mm>=165)assert.equal(light.opacity,0)
   assert.ok(light.across>=spread&&light.across>=light.along&&light.along>0)
   assert.ok(light.offset>=0&&light.offset<length)
   assert.ok(light.offset===-soleLight(fore,mm/1000,-pitch).offset)
   last=light.opacity;spread=light.across
  }
 }
 assert.ok(soleLight(fore,.081,.343).opacity>contactShade(.081))
}
console.log('Foreground shoe shadow stays within the map and rolls toward the bearing edge')
