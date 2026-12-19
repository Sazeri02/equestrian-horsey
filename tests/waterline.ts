import assert from 'node:assert/strict'
import {Group,Mesh,MeshStandardMaterial} from 'three'
import {withDetail} from '../web/mesh'
import {portrait} from '../web/portrait'

// Measure the open eye relative to the line between its corners. The low point of
// the lower lid is farther from the nose than the top of the arch.
for(const low of [true,false])for(let person=0;person<3;person++){
 const face=new Group()
 const pose=withDetail(low,()=>portrait(face,person,low,new MeshStandardMaterial(),false))
 const n=low?22:48,rows=low?12:24
 const blink=(2*Math.PI-1.41-person)/1.327
 const eyes=['Right eyelids','Left eyelids'].map(k=>(face.getObjectByName(k) as Mesh).geometry.attributes)
 pose(0,0,0)
 for(const eye of eyes){
  const col=(u:number)=>Math.round((u+1)*n*.5)*(rows+1)
  const bottom=(u:number)=>eye.position.getY(col(u)+rows/6)
  const top=(u:number)=>eye.position.getY(col(u)+2*rows/3)
  // A gently curved inner rim narrows into the tear duct. Compare
  // two columns on either side of the centre to catch a flat eyelid.
  const tilt=(bottom(1)-bottom(-1))*(col(.25)-col(-.25))/col(1)
  assert(top(-.25)-top(.25)+tilt>.0007)
  assert(bottom(-.25)-bottom(.25)+tilt>.00025)
  assert(bottom(-.5)+bottom(.5)>2*bottom(0)+.0016)
  assert(top(-.8)-bottom(-.8)<.0039)
  assert(eye.color.getX(col(-.8)+rows/6)>eye.color.getZ(col(-.8)+rows/6))
 }
 for(let t=-9;t<=20;t++){
  pose(blink+t/120)
  for(const {position,wetness} of eyes){
   for(let i=0;i<=n;i++){
    const a=i*(rows+1)+rows/6,b=a+rows/2
    const gap=position.getY(b)-position.getY(a)
    assert(gap>0&&gap<.011)
    if(!t)assert(gap<.0004)
    assert.equal(wetness.getX(a),0)
    assert.equal(wetness.getX(b),0)
   }
  }
 }
}
console.log('Six rider and detail combinations, two lids, 30 blink samples each')
