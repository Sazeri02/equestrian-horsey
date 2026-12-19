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
 // Read the pattern in the straight leg. The cooler seat should move
 // to the inside of the knee before the boot shades the outer seam.
 right.pose(hip,new Vector3(0,-.457,0),new Vector3(0,-.914,0),lateral)
 const row=(s:number)=>{
  for(let i=0;i<p.count;i+=n)if(Math.abs(p.getY(i)+.457*s)<1e-6)return i
  throw Error('Missing garment ring at '+s)
 }
 const cool=(k:number)=>c.getZ(k)/c.getX(k)
 // Trace the yoke from the centre seam towards the hip. Its warm
 // cloth gives way to the grip first on the inside, then at the back.
 const inside=n-Math.round(n/12),yoke=row(-.161)
 assert(cool(yoke+3*n/4)>cool(yoke+inside)+.065)
 assert(cool(row(0)+inside)>cool(row(0))+.05)
 assert(cool(row(.119))>cool(row(0))+.065)
 const knee=row(.8)
 assert(cool(row(.35))>cool(knee)+.065)
 assert(cool(knee+3*n/4)>cool(knee)+.065)
 const cuff=(j:number)=>c.getX(row(1.088)+j)/c.getX(row(.984)+j)
 const outer=cuff(n/4),inner=cuff(3*n/4)
 assert(outer>.5&&outer<.75&&inner>.92)
 const pattern=c.array.slice()
 assert(pattern.every(v=>v>0&&v<=1))
 const prev=new Float32Array(p.count*3)
 let delta=0
 for(let deg=0;deg<=110;deg++){
  const shin=joint.clone().normalize().multiplyScalar(.457).applyAxisAngle(lateral,-deg*Math.PI/180).add(joint)
  for(const obj of [left,right])obj.pose(hip,joint,shin,lateral)
  for(let i=0;i<p.count;i++){
   const j=i-i%n+(n-i%n)%n
   const err=Math.hypot(p.getX(i)-q.getX(j),p.getY(i)-q.getY(j),p.getZ(i)+q.getZ(j))
   assert(err<1e-6)
   for(let k=0;k<3;k++)assert(Math.abs(c.array[i*3+k]-h.attributes.color.array[j*3+k])<1e-6)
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
 assert.deepEqual(c.array,pattern)
 console.log({low,poses:prior,step,delta,vertices:p.count,outer,inner})
}
