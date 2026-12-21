import {complexionBase} from './dermis'
import {clip,V} from './mesh'
import {ramp} from './grip'
import * as T from 'three'

const sections=[
  [-.100,.047,.004,.004],[-.098,.047,.019,.023],[-.092,.037,.032,.04],
  [-.082,.025,.044,.054],[-.069,.014,.055,.069],[-.054,.007,.062,.079],
  [-.042,.006,.065,.082],[-.028,.004,.071,.085],[-.014,.002,.075,.089],
  [.003,.002,.076,.092],[.021,.001,.079,.097],[.046,-.002,.083,.101],
  [.072,-.006,.083,.093],[.103,-.013,.072,.08],[.133,-.015,.044,.047],[.144,-.016,.002,.002]
 ]
// The masseters set the rear angle of the jaw. The chin narrows
// separately below the premolars. Keep the neck transition on these
// same transverse sections so it can follow a turned head.
export function jawWidth(y:number,which:number){
 const angle=bell(y+.064,.023),chin=bell(y+.086,.015)
 const cheek=bell(y+.017,.012)
 return 1+[.011,.083,-.047][which]*angle+[.032,.117,-.068][which]*chin
  +[.022,-.015,.017][which]*cheek
}
export function shape(y:number,which:number){
  let n=0
  while(n<sections.length-2&&y>sections[n+1][0])n++
  const a=sections[n],b=sections[n+1],span=b[0]-a[0],t=clip((y-a[0])/span)
  return [1,2,3].map(j=>{
   const m=sections[n-1]||a,p=sections[n+2]||b
   const da=(b[j]-m[j])*span/(b[0]-m[0]),db=(p[j]-a[j])*span/(p[0]-a[0])
   const width=j===2?jawWidth(y,which):1
   return width*(a[j]+(b[j]-a[j])*t*t*(3-2*t)+t*(1-t)*(da*(1-t)-db*t))
  })
 }
const bell=(v:number,w:number)=>Math.exp(-v*v/(w*w))

// Cache the rear jaw cross sections every half millimetre. The neck can
// turn independently of the face, so evaluate the join in skull space.
export function jawTransition(which:number,g:T.BufferGeometry){
 const p=g.attributes.position,c=g.attributes.color as T.BufferAttribute
 const rest=c.array.slice()
 c.setUsage(T.DynamicDrawUsage)
 const rows=Array.from({length:201},(_,i)=>{
  const y=i*.0005-.1,[x,w,d]=shape(y,which)
  const a=shape(y-.00025,which),b=shape(y+.00025,which)
  return {x,w,d,dx:(b[0]-a[0])*2000,dw:(b[1]-a[1])*2000,dd:(b[2]-a[2])*2000}
 })
 const point=V(),axis=V(),target=V(),inverse=new T.Quaternion()
 const skin=new T.Color(complexionBase[which])
 return (face:T.Group)=>{
  const n=g.attributes.normal as T.BufferAttribute
  inverse.copy(face.quaternion).invert()
  c.array.set(rest)
  for(let k=0;k<p.count;k++){
   point.fromBufferAttribute(p,k).sub(face.position).applyQuaternion(inverse)
   const {x,y,z}=point
   if(y<-.142||y>=0||x>.06)continue
   // A slice through the tip of the chin is much narrower than the
   // neck. Project onto the lower jaw before blending. Evaluating the
   // steep chin gradient at the nape turned its normals straight down.
   let u=x,v=y,w=z,gap=0
   for(let projection=0;projection<4;projection++){
    const sampleY=clip(v,-.095,0),index=(sampleY+.1)*2000,j=Math.min(199,Math.floor(index)),t=index-j
    const a=rows[j],b=rows[j+1]
    const width=a.w+t*(b.w-a.w),d=a.d+t*(b.d-a.d)
    const along=(u-a.x-t*(b.x-a.x))/d,side=w/width
    const nx=along/d,nz=side/width
    const ny=-nx*(a.dx+t*(b.dx-a.dx)+along*(a.dd+t*(b.dd-a.dd)))-nz*side*(a.dw+t*(b.dw-a.dw))
    const mag=Math.sqrt(nx*nx+ny*ny+nz*nz)
    if(mag<.01){gap=1;break}
    const step=(along*along+side*side-1)/(2*mag)+(v-sampleY)*ny/mag
    target.set(nx,ny,nz).multiplyScalar(1/mag)
    u-=step*target.x;v-=step*target.y;w-=step*target.z
    gap+=step
    if(Math.abs(step)<.00012||gap>.044)break
   }
   const weight=(1-ramp(gap,.0015,.044))*ramp(y,-.142,-.102)*(1-ramp(x,.031,.06))
   if(!weight)continue
   target.applyQuaternion(face.quaternion)
   axis.fromBufferAttribute(n,k).lerp(target,weight).normalize()
   n.setXYZ(k,axis.x,axis.y,axis.z)
   const tone=(.99-.32*clip((-y-.075)/.025)-.18*bell(z,.061)*bell(y+.095,.011))*
    (1-.083*bell(Math.abs(z)-.054,.014)*bell(y+.047,.016))*(1-.11*ramp(Math.abs(z),.047,.076))
   const l=3*k,blend=tone*weight
   c.setXYZ(k,rest[l]*(1-weight)+skin.r*blend,rest[l+1]*(1-weight)+skin.g*blend,rest[l+2]*(1-weight)+skin.b*blend)
  }
  c.needsUpdate=true
 }
}
