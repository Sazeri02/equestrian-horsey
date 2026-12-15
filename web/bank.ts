import * as T from 'three'
import {clip,rand,mesh,box} from './mesh'
import {noise} from './weather'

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
  // The hedge is a mound with its bottom below the soil. Uneven
  // growth follows larger clumps. Young leaves catch light at the top.
  const n=Math.ceil(span/(low?.27:.17)),m=low?6:9
  const olive=new T.Color(0x537134),shade=new T.Color(0x2c4427)
  function crown(x:number,v:number){
   return (.93+.25*field(.72*x,z)+.17*field(2.2*x,z+v))*(bloom?1:.83)
      *Math.sqrt(1-v*v)*clip(Math.min(x-l,h-x)*2.4+.19)
  }
  const first=p.length/3
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const x=l+.1+(span-.2)*i/n,v=2*j/m-1
   const edge=j===0||j===m||i===0||i===n
   const a=edge?-.051:crown(x,v)+.13*(r()-.5)
   const id=point(x,top+a,z+v*(.48+.16*r()),shade.clone().lerp(olive,clip(a+.26*field(x,z))),.39+.65*r()+.38*a)
   if(i&&j)ix.push(id-m-2,id-m-1,id,id,id-1,id-m-2)
  }
  const violet=[0xa896c0,0x8478aa,0xc3b4d4].map(c=>new T.Color(c))
  const leaf=[0x445925,0x778336,0x687b38,0x435b27].map(c=>new T.Color(c))
  // Sample a point on a crown triangle. Concentrate leaves on the
  // arena side and let flower spikes break the skyline behind.
  for(let i=0;i<span*(low?38:62);i++){
   const row=Math.floor(r()*n),j=Math.floor((.24+.76*r())*m)
   const a=first+row*(m+1)+j,t=r(),f=r()
   const b=t>f?a+m+1:a+1,d=a+m+2
   const u=Math.abs(f-t),v=Math.min(f,t)
   const sample=(k:number)=>(1-u-v)*p[a*3+k]+u*p[b*3+k]+v*p[d*3+k]
   const x=sample(0),y=sample(1),z0=sample(2)
   const facing=(z0-z)/.58,angle=r()*Math.PI*2,dx=Math.cos(angle),dz=Math.sin(angle)
   const flower=bloom&&Math.abs(facing)<.69&&r()<.57+.62*field(1.1*x,z+facing)
   const colors=flower?violet:leaf,c=colors[Math.floor(r()*colors.length)]
   const s=(flower?.046:.084)*(.62+.76*r()),rise=flower?.12+.21*r():.044+.158*r()
   const reach=(flower?.05:.153)*facing
   const k=point(x,y,z0,shade,.53)
   point(x+dx*s-dz*.05,y+rise*.47,z0+dz*s+dx*.05+reach*.64,c,.63+.32*r())
   point(x-dz*.09,y+rise,z0+dx*.09+reach,c,1+.6*r())
   point(x-dx*s-dz*.05,y+rise*.51,z0-dz*s+dx*.05+reach*.61,c,.82+.29*r())
   ix.push(k,k+2,k+1,k,k+3,k+2)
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
