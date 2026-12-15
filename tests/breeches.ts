import assert from 'node:assert/strict'
import {Group,Vector3,Color} from 'three'
import {clothing} from '../web/apparel'

for(const low of [false,true]){
 const leg=(side:number)=>clothing(new Group(),side,low,'leg',new Color(0xf7f1dc))
 const left=leg(-1),right=leg(1)
 const g=right.cloth.geometry,h=left.cloth.geometry
 const n=low?12:32
 const joint=new Vector3(.31,-.34,0),hip=new Vector3(),lateral=new Vector3(0,0,1)
 let prior=0,step=0
 const p=g.attributes.position,q=h.attributes.position,c=g.attributes.color
 const prev=new Float32Array(p.count*3)
 let delta=0
 for(let deg=0;deg<=110;deg++){
  const shin=joint.clone().normalize().multiplyScalar(.457).applyAxisAngle(lateral,-deg*Math.PI/180).add(joint)
  for(const obj of [left,right])obj.pose(hip,joint,shin,lateral)
  for(let i=0;i<p.count;i++){
   const j=i-i%n+(n-i%n)%n
   const err=Math.hypot(p.getX(i)-q.getX(j),p.getY(i)-q.getY(j),p.getZ(i)+q.getZ(j))
   assert(err<1e-6)
   assert(Math.abs(c.getX(i)-h.attributes.color.getX(j))<1e-6)
   const k=i*3
   if(deg)step=Math.max(step,Math.hypot(p.getX(i)-prev[k],p.getY(i)-prev[k+1],p.getZ(i)-prev[k+2]))
   const normal=g.attributes.normal
   assert(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))>.99)
   if(!deg&&i%n===n/4)delta=Math.max(delta,Math.abs(c.getX(i)-c.getX(i-1)))
  }
  prev.set(p.array)
  prior++
 }
 assert(delta>.035&&step<.005)
 console.log({low,poses:prior,step,delta,vertices:p.count})
}
