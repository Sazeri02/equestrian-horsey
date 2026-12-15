import assert from 'node:assert/strict'
import {Color,Group,Vector3} from 'three'
import {seatPanel} from '../web/seat-panel'
import {clothing} from '../web/apparel'

for(const low of [true,false]){
 const parent=new Group(),torso=new Group(),seat=seatPanel()
 const sides=[-1,1],legs=sides.map(side=>clothing(parent,side,low,'leg',new Color(0xf7f1dc),seat))
 const [left,right]=legs.map(l=>l.cloth.geometry),n=legs[0].n
 const a=new Vector3(),b=a.clone(),c=a.clone(),axis=a.clone()
 let min=1,samples=0,gap=0,cos=1
 for(let i=-12;i<12;i++)for(let j=-12;j<=12;j++){
  const sweep=i/100,lean=j/48
  torso.rotation.set(lean*.48,-sweep,-.082*(i+11))
  torso.position.set(sweep*.45,1.7+lean*.1,lean*.7)
  axis.set(sweep,-lean,1).normalize()
  seat.pose(torso,axis)
  assert.ok(a.set(0,0,1).applyQuaternion(seat.frame.quaternion).distanceTo(axis)<1e-6)
  assert.ok(seat.frame.position.equals(torso.position))
  for(const [k,leg] of legs.entries()){
   const hip=torso.position.clone().addScaledVector(axis,.119*sides[k])
   const knee=hip.clone().add(new Vector3(.266+sweep,-.295,.178*sides[k]))
   const shoe=hip.clone().add(new Vector3(.074,-.642,.29*sides[k]))
   leg.pose(hip,knee,shoe,axis)
  }
  seat.join(left,right,n)
  for(let k=0;k<=n/2;k++){
   const l=(n-k)%n
   a.fromBufferAttribute(left.attributes.position,k)
   b.fromBufferAttribute(right.attributes.position,l)
   gap=Math.max(gap,a.distanceTo(b))
   a.fromBufferAttribute(left.attributes.normal,k)
   b.fromBufferAttribute(right.attributes.normal,l)
   cos=Math.min(cos,a.dot(b))
  }
  for(const g of [left,right]){
   const p=g.attributes.position,tri=g.index!
   for(let k=0;k<6*n*(low?6:26);k+=3){
    a.fromBufferAttribute(p,tri.getX(k))
    b.fromBufferAttribute(p,tri.getX(k+1)).sub(a)
    c.fromBufferAttribute(p,tri.getX(k+2)).sub(a)
    min=Math.min(min,b.cross(c).lengthSq())
   }
  }
  samples++
 }
 console.log({low,samples,min,gap,cos})
 assert.ok(min>1e-16&&gap<1e-7&&cos>.99999)
}
