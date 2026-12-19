import * as T from 'three'
import {clip,rand,mesh,box} from './mesh'
import {noise} from './weather'
import type {Plant} from './groves'

// Round the bottom of the valley between the two banks, tapering to
// zero at the kerb and at the foot of the blue wall. u and v are the
// distances from the long and short track edges respectively.
export function cornerFill(u:number,v:number){
 const ends=clip((Math.min(u,v)-2.9)*.5)*clip((15.7-Math.max(u,v))*.5)
 return .4125*clip(1-Math.abs(u-v)/3)**2*ends
}

// Short tufts, gaps in the thatch and occasional pale flecks. All
// three fields wrap on the same 256-pixel tile without a preferred axis.
export function thatch(out:Uint8ClampedArray){
 const tuft=noise(8663,32,32),grain=noise(56789)
 for(let j=0,k=0;j<256;j++)for(let i=0;i<256;i++){
  const dry=tuft(i/8,j/8),straw=grain(i,j)
  const blades=tuft(i/2+dry,j/2+.6*dry)
  const light=.877+.122*dry+.168*blades+.178*straw
  out[k++]=255*(light+.069*dry)
  out[k++]=255*(light+.026)
  out[k++]=255*(light-.079-.075*dry)
  out[k++]=255
 }
}

// Both meshes sample the same soil in world space. Root shade follows
// the actual park layout and stays in the existing colour attribute.
export function plantedSoil(plan:Plant[]){
 const plants=plan.filter(p=>p.y>0&&p.z> -76)
 const cover=noise(4364),green=new T.Color(0x516637),dry=new T.Color(0xa58a53),earth=new T.Color(0x655138)
 const dye=new T.Color(),base=new T.Color(),normal=new T.Vector3(),face=new T.Vector3()
 return (st:T.Group,geo:T.BufferGeometry)=>{
  const {position:p,uv,color}=geo.attributes
  const c=Math.cos(st.rotation.y),s=Math.sin(st.rotation.y)
  const joins:number[]=[]
  for(let i=0;i<p.count;i++){
   const x=st.position.x+c*p.getX(i)+s*p.getZ(i),z=st.position.z-s*p.getX(i)+c*p.getZ(i)
   uv.setXY(i,x/5.6,-z/5.6)
   const u=Math.abs(x)-45,v=-z-60,d=Math.max(u,v)
   const mix=clip((Math.min(u,v)+5)/6)*clip((16.2-d)/1.3)
   if(!mix)continue
   const fill=cornerFill(u,v)
   if(fill>0){
    p.setY(i,p.getY(i)+fill)
    joins.push(i)
   }
   let contact=0
   for(const tree of plants){
    const r2=((tree.x-x)**2+(tree.z-z)**2)/(tree.w*tree.w)
    if(r2<3)contact=Math.max(contact,(1-r2/3)**2)
   }
   const patches=cover(x*.28,z*.28),tips=cover(.66*x,.66*z)
   const straw=clip(.29+.82*patches+.5*tips)
   dye.copy(green).lerp(dry,straw).lerp(earth,clip(1.58*contact+.33*tips))
   const light=1-.34*Math.exp(-((15.7-d)**2)/1.4)-.32*Math.exp(-Math.max(0,d-3))
   dye.multiplyScalar((.98+.27*patches+.22*tips)*(1-.63*contact)*light)
   base.fromBufferAttribute(color,i).lerp(dye,mix)
   color.setXYZ(i,base.r,base.g,base.b)
  }
  geo.computeVertexNormals()
  const n=geo.attributes.normal
  // Align the tangents of both returns in the centre of the hollow.
  for(const i of joins){
   const x=st.position.x+c*p.getX(i)+s*p.getZ(i),z=st.position.z-s*p.getX(i)+c*p.getZ(i)
   const u=Math.abs(x)-45,v=-z-60,t=.5+(u-v)/6
   const nx=-Math.sign(x)*.55*t,nz=.55*(1-t)
   face.set(c*nx-s*nz,1,s*nx+c*nz).normalize()
   normal.fromBufferAttribute(n,i).lerp(face,clip(9*cornerFill(u,v))).normalize()
   n.setXYZ(i,normal.x,normal.y,normal.z)
  }
 }
}

export const stairways=[-12,12,36.5]
export function stairCut(x:number,z:number,h:number){
 // Leave a foundation under every tread, including the low inside of each
 // step. Ease the excavation back into the bank beyond the cheek walls.
 if(z<2.9||z>15.7)return h
 const dx=Math.min(...stairways.map(s=>Math.abs(x-s)))
 return h-Math.max(0,h-((z-3.14)*.554-.24))*clip((4.1-dx)/1.28)
}

export function planting(g:T.Group,low:boolean){
 const field=noise(732),r=rand(156)
 const p:number[]=[],rgb:number[]=[],ix:number[]=[]
 function point(x:number,y:number,z:number,col:T.Color,k:number){
  rgb.push(col.r*k,col.g*k,col.b*k)
  return p.push(x,y,z)/3-1
 }
 function bed(l:number,h:number,z:number,top:number,bloom:boolean){
  const span=h-l,mid=(h+l)*.5
  // Full-depth retaining wall. Slightly set the coursed faces forward,
  // leave darker reveals under the coping and a strip of soil inside.
  const base=z===-64.56?0:top-2.5
  box(g,0x706451,mid,(top+base)/2,z,span,top-base,1.24)
  const blocks=Math.ceil(span/1.43),size=span/blocks
  for(let j=0;j<3;j++)for(let i=0;i<blocks;i++){
   box(g,[0xb9ad95,0xb4a78c,0xc1b79f,0xbdb098][Math.floor(r()*4)],l+(i+.5)*size,top-.35-.38*j,z+.62,size-.016,.365,.055)
  }
  box(g,0xe0d7bf,mid,top-.07,z,span+.04,.14,1.44)
  box(g,0x392d1f,mid,top,z,span-.18,.046,1.04)
  // Interleave broad and low crowns. Keep their roots and widths
  // independent of the tessellation, including on the short returns.
  const n=Math.ceil(span/(low?.27:.17)),m=low?6:9
  const roots:{u:number,radius:number,height:number,lean:number}[]=[],grow=rand(Math.round(l*173+z*895))
  for(let u=l+.41;u<h+.3;u+=.73+.91*grow()){
   roots.push({u,radius:.56+.79*grow(),height:.24+.59*grow(),lean:.4*grow()-.2})
  }
  const pocket=l+span*(.21+.58*grow())
  const olive=new T.Color(0x637e39),sage=new T.Color(0x8a976b),shade=new T.Color(0x203721)
  const tip=new T.Color(),dye=new T.Color()
  function crown(x:number,v:number){
   let height=.25
   for(const root of roots){
    const a=(x-root.u-root.lean*v)/root.radius
    if(Math.abs(a)<1)height=Math.max(height,.22+root.height*Math.sqrt(1-a*a))
   }
   // A patch of younger growth interrupts each long run.
   if(span>5)height*=1-.69*clip(1-((x-pocket+.23*v)/1.51)**2)**2
   return (height+.17*field(2.2*x,z+v))*(bloom?1:.85)
      *Math.sqrt(1-v*v)*clip(Math.min(x-l,h-x)*2.4+.19)
  }
  const first=p.length/3
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const x=l+.1+(span-.2)*i/n,v=2*j/m-1
   const edge=j===0||j===m||i===0||i===n
   const a=edge?-.051:crown(x,v)+.13*(r()-.5)
   tip.copy(olive).lerp(sage,clip(.27+1.34*field(.74*x,z+.17)))
   dye.copy(shade).lerp(tip,clip(.18+1.04*a+.28*field(x,z)))
   const id=point(x,top+a,z+v*(.48+.16*r()),dye,.48+.52*r()+.38*a)
   if(i&&j)ix.push(id-m-2,id-m-1,id,id,id-1,id-m-2)
  }
  const violet=[0xb49acd,0x9278b1,0xd9c6df].map(c=>new T.Color(c))
  const leaf=[0x495f31,0x939c50,0x6c8042,0x546c36].map(c=>new T.Color(c))
  // Sample a point on a crown triangle. Concentrate leaves on the
  // arena side and let flower spikes break the skyline behind.
  const count=Math.ceil(span*(low?38:62))
  for(let i=0;i<count;i++){
   const row=Math.floor(r()*n),j=Math.floor((.24+.76*r())*m)
   const a=first+row*(m+1)+j,t=r(),f=r()
   const b=t>f?a+m+1:a+1,d=a+m+2
   const u=Math.abs(f-t),v=Math.min(f,t)
   const sample=(k:number)=>(1-u-v)*p[a*3+k]+u*p[b*3+k]+v*p[d*3+k]
   const x=sample(0),y=sample(1),z0=sample(2)
   const facing=(z0-z)/.58,angle=r()*Math.PI*2,dx=Math.cos(angle),dz=Math.sin(angle)
   // Spend two leaf pairs on one folded shoot. It grows up and out
   // over the stone lip before trailing down the face of the bed.
   if(bloom&&i+1<count&&facing>.36&&y>top+.18&&field(.91*x,z+.74)>.15){
    const k=point(x,y,z0,shade,.59)
    const w=.055+.061*r(),drop=.13+.39*r(),out=z+.765+.066*r()
    const c=leaf[Math.floor(leaf.length*r())]
    for(const q of [-1,1])point(x+q*w,top+.09+.035*dx*q,out+.022*dz*q,c,1.12)
    for(const q of [-1,1])point(x+.09*dx+q*w*.73,top-.48*drop,out+.046,c,.79)
    point(x+.167*dx,top-drop,out+.032*dz,shade,.83)
    ix.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4,k+3,k+5,k+4)
    i++
    continue
   }
   const flower=bloom&&Math.abs(facing)<.69&&r()<.39+1.64*field(.85*x,z+.32*facing)
   const colors=flower?violet:leaf,c=colors[Math.floor(r()*colors.length)]
   const s=(flower?.061:.102)*(.62+.76*r())
   const rise=flower?(.178+.27*r())*(1-.34*clip((y-top-.79)*4)):.053+.21*r()
   const reach=(flower?.05:.153)*facing
   const k=point(x,y,z0,shade,.53)
   point(x+dx*s-dz*.05,y+rise*.47,z0+dz*s+dx*.05+reach*.64,c,.63+.32*r())
   point(x-dz*.09,y+rise,z0+dx*.09+reach,c,1+.6*r())
   point(x-dx*s-dz*.05,y+rise*.51,z0-dz*s+dx*.05+reach*.61,c,.82+.29*r())
   // Expose both orientations to a rider approaching from the ring.
   if(dx>0)ix.push(k,k+1,k+2,k,k+2,k+3)
   else ix.push(k,k+2,k+1,k,k+3,k+2)
  }
 }
 for(const [l,h] of [[-45,-41],[-32,-14.2],[-9.8,-7.64],[7.64,9.8],[14.2,34.3],[38.7,45]]){
  bed(l,h,-72,5.78,true);bed(l,h,-68,3.52,true)
 }
 for(const [x,w] of [[-44,4],[-31,4],[-9,2],[9,2],[41.5,6]])bed(x-w/2,x+w/2,-64.56,2.21,false)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(ix);geo.computeVertexNormals()
 geo.userData.preserveTint=true
 mesh(g,geo,0xffffff)
}
