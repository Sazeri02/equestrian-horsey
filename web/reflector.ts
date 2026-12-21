// With power off the reflector still catches the sky. Turn a stamped
// aluminium dish within a dark gasket. The octagonal rim fits the
// same rectangular casting used by the full-field solar projection.
import * as T from 'three'
import {V,box,mesh,rod,group} from './mesh'
import {bankPitch,bankHeight,bankYaw} from './mast'

export function coldDish(low:boolean){
 const p:number[]=[],c:number[]=[],ix:number[]=[]
 const sides=low?8:16
 const ring=(r:number,z:number,tint:number)=>{
  const start=p.length/3
  for(let i=0;i<sides;i++){
   const a=2*Math.PI*(i+.5)/sides,x=Math.cos(a),y=Math.sin(a)
   // Round out the corners a little without losing the flat lip.
   const s=r/Math.pow(x**4+y**4,.17)
   p.push(x*.349*s,y*.272*s,z)
   const f=tint*(.76-.32*y)*(low?1:i%2?.81:1.12)
   c.push(.87*f,.96*f,f)
   const v=start+i,w=start+(i+1)%sides
   if(start)ix.push(v-sides,v,w,w,w-sides,v-sides)
  }
 }
 ring(.094,.107,.096)
 if(!low)ring(.53,.123,.95)
 ring(.87,.174,.50)
 ring(1,.181,.091)
 // A ceramic socket at the bottom of the bowl.
 const centre=p.length/3
 p.push(0,0,.155);c.push(.87,.865,.768)
 for(let i=0;i<sides;i++)ix.push(centre,i,(i+1)%sides)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
 geo.setIndex(ix);geo.computeVertexNormals()
 return geo
}

export function daylightBank(tower:T.Group,faces:T.Group,dish:T.BufferGeometry,alloy:T.Material,x:number,z:number,z0:number,low:boolean){
 const post=group(tower,x,0,z)
 post.rotation.y=bankYaw(x,z-z0)
 const head=group(post,0,bankHeight,0)
 head.rotation.x=bankPitch
 const steel=0x868e92,iron=0x3c4650
 // Replaceable sections slip onto a tapered galvanised shaft.
 rod(post,0xa0abad,V(),V(0,19.48,0),.295,.173,12)
 for(const h of [7.35,13.1,18.32,19.38]){
  const r=.343-.0063*h
  rod(post,steel,V(0,h-.068,0),V(0,h+.068,0),r,r,low?6:10)
 }
 rod(post,iron,V(0,19.3,0),V(0,.52,-.19).applyEuler(head.rotation).add(head.position),.137,.107,8)
 for(const side of [-1,1]){
  const u=1.54*side
  box(head,steel,u,0,-.26,.126,2.52,.16)
  rod(head,iron,V(0,-1.08,-.26),V(u,.88,-.26),.065,.065,5)
  rod(post,steel,V(0,18.38,0),V(u,-1.17,-.26).applyEuler(head.rotation).add(head.position),.076,.076,6)
 }
 for(const h of [-.9,0,.9])box(head,iron,0,h,-.113,5.64,.096,.14)
 // Rear access gantry, braces, toe board and guard rail. Keep the
 // platform level even though the luminaires tilt toward the arena.
 box(post,iron,0,19.21,-1.17,5.52,.115,.93)
 for(const h of [19.79,20.32])box(post,steel,0,h,-1.61,5.55,.044,.044)
 for(const u of [-2.73,-1.36,0,1.36,2.73]){
  box(post,steel,u,19.78,-1.61,.047,1.13,.047)
  if(Math.abs(u)>2){
   box(post,steel,u,20.32,-1.12,.045,.045,1.02)
   box(post,steel,u,19.78,-.61,.047,1.13,.047)
  }
 }
 for(const side of [-1,1]){
  rod(post,iron,V(0,17.62,0),V(2.24*side,19.18,-1.46),.073,.073,6)
  if(!low)box(post,steel,.235*side,10.49,-.53,.047,18.02,.057)
 }
 if(!low){
  for(let i=0;i<57;i++)box(post,steel,0,1.51+i*.313,-.53,.47,.036,.042)
  for(let i=0;i<9;i++)box(post,iron,0,1.63+i*2.16,-.33,.115,.107,.455)
 }
 const lamps=group(faces,x,bankHeight,z)
 lamps.rotation.set(bankPitch,post.rotation.y,0,'YXZ')
 for(let i=0;i<18;i++){
  const u=(i%6-2.5)*.935,v=(Math.floor(i/6)-1)*.9
  box(head,0x414952,u,v,0,.79,.66,.18)
  box(head,0x97a0a4,u,v+.319,.109,.807,.038,.376)
  const lamp=mesh(lamps,dish,alloy,u,v,0)
  // The outer columns toe in to cover the quarter nearest the mast.
  lamp.rotation.y=-.027*u
 }
}
