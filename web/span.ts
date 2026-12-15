import * as T from 'three'
import {box,group,mesh,rod,V} from './mesh'

// A painted strip cut to an arch. Offset the inner edge along the
// normal of the ellipse to avoid a thin spot at its apex.
function arch(p:T.Group,x:number,z:number,w:number,top:number,depth:number,low:boolean){
 const r=w/2,h=top-.118,n=low?18:44
 const outer:T.Vector2[]=[],inner:T.Vector2[]=[]
 for(let i=0;i<=n;i++){
  const theta=i*Math.PI/n,c=Math.cos(theta),s=Math.sin(theta)
  const v=new T.Vector2(r*c,.118+h*s)
  outer.push(v)
  inner.push(v.clone().addScaledVector(new T.Vector2(h*c,r*s).normalize(),-.103))
 }
 const shape=new T.Shape(outer.concat(inner.reverse()))
 const g=new T.ExtrudeGeometry(shape,{depth,steps:1,bevelEnabled:!low,bevelSegments:1,bevelThickness:.006,bevelSize:.006})
 g.translate(0,0,-depth/2)
 return mesh(p,g,0xf7f8ee,x,0,z)
}

export function span(p:T.Group,y:number,length:number,side:number,low:boolean){
 // The wing is half-turned on the left. Keep both returns on the
 // landing side and the flag clear of the taller arch.
 const mid=-side*length*.5
 const l=length+1.05
 for(const [height,width,depth,colour] of [[.067,.48,l,0x467624],[.128,.49,l+.01,0x79a63a],[.018,.52,l+.018,0x284822]]){
  box(p,colour,.393,height,mid,width,height===.067?.105:.026,depth)
 }
 const frame=group(p,.342,0,mid)
 frame.rotation.y=side*Math.PI/2
 arch(frame,-.14,0,l-.4,y+.025,.103,low)
 arch(frame,.24,side*.125,l-.58,y*.733,.092,low)
 // Front and rear returns give the wings an open silhouette head-on.
 for(const end of [0,1]){
  const z=-side*end*length
  box(p,0x4b7e26,.645,.079,z,1.04,.15,.236)
  box(p,0x82ac48,.645,.152,z,1.044,.026,.24)
  arch(p,.717,z,.82,y*(end?.74:.88),.106,low)
  for(const x of [.354,1.078]){
   box(p,0x537431,x,.191,z,.138,.067,.147)
   if(!low)for(const f of [-1,1])rod(p,0xb6b5a5,V(x,.194,z+f*.071),V(x,.194,z+f*.08),.015,.015,8)
  }
 }
 // Pin the upper end through the centre of the taller curved strip.
 const angle=2.48,c=Math.cos(angle),s=Math.sin(angle),r=(l-.4)/2,h=y+.025-.118
 const normal=new T.Vector2(h*c,r*s).normalize()
 const a=V(.568,.118+h*s-.0515*normal.y,mid-side*(-.14+r*c-.0515*normal.x))
 const b=V(.568,.166,-side*(length+.289))
 rod(p,0x9a2118,V(.342,a.y,a.z),a,.039)
 box(p,0x537431,b.x,.131,b.z,.105,.119,.16)
 rod(p,0xbd211b,a,b,.042,.042,low?8:14)
 for(const v of [a,b]){
  box(p,0x952020,v.x,v.y,v.z,.15,.105,.093)
  rod(p,0xede4cd,v,V(.657,v.y,v.z),.021)
 }
}
