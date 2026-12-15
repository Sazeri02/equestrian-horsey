import * as T from 'three'
import {V,rand,curve,oval,material} from './mesh'

// Cast from within the jaw. The angle turns from the corner at the bit
// around the lower edge of the upper lip to the middle of the incisors.
// Restrict intersections to the muzzle once, outside the pose loop.
export function lipSurface(g:T.BufferGeometry){
 const p=g.attributes.position,idx=g.index!.array
 const faces:number[]=[]
 for(let i=0;i<idx.length;i+=3){
  if(p.getX(idx[i])>1.30&&p.getY(idx[i])<1.61)faces.push(idx[i],idx[i+1],idx[i+2])
 }
 const a=V(),b=V(),c=V(),hit=V(),ray=new T.Ray()
 function skin(side:number,angle:number,y:number){
  ray.origin.set(1.435,y,0)
  ray.direction.set(Math.sin(angle),0,side*Math.cos(angle))
  for(let i=0;i<faces.length;i+=3){
   a.fromBufferAttribute(p,faces[i]);b.fromBufferAttribute(p,faces[i+1]);c.fromBufferAttribute(p,faces[i+2])
   if(ray.intersectTriangle(a,b,c,false,hit))return hit.clone()
  }
  throw Error('Open jaw surface')
 }
 return skin
}

export function lips(root:T.Group,g:T.BufferGeometry,low:boolean){
 const skin=lipSurface(g)
 const seam=material(0x1c1011,.51)
 const path:T.Vector3[]=[]
 for(const side of [-1,1]){
  const n=low?14:30
  for(let i=0;i<=n;i++){
   if(side===1&&!i)continue
   const t=side===1?1-i/n:i/n
   const angle=-.34+(Math.PI/2+.34)*t
   // Clear the hard facet on the simplified chin, keeping the corner fixed.
   const y=1.467+(low?.006*t*(2-t):0)+.047*(1-t)**2+.0025*Math.sin(t*Math.PI*2)
   const pt=skin(side,angle,y)
   pt.lerp(V(1.435,y,0),.011+.017*Math.max(0,1-18*t))
   path.push(pt)
  }
  if(low)continue
  const r=rand(side===1?18:48)
  for(let i=0;i<21;i++){
   const angle=.22+.77*r(),y=1.49+.032*r()-.011*angle
   const p=skin(side,angle,y),out=V(Math.sin(angle),0,Math.cos(angle)*side)
   oval(root,0x241916,p.x,p.y,p.z,.0012,.0012,.0013)
   if(i%4===0){
    const point=(d:number,h:number)=>p.clone().addScaledVector(out,d).add(V(.27*d,h,0)).toArray()
    curve(root,0x483327,[point(-.001,0),point(.015,-.006),point(.026,-.018)],.00039,5,3)
   }
  }
 }
 const mouth=curve(root,seam,path.map(p=>p.toArray()),.0029,low?42:86,8)
 mouth.name='Lip crease'
 return mouth
}
