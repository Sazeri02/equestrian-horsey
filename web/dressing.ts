import {ropeOffset} from './banks'
import * as T from 'three'
import {Course,Gate,terrain} from '../content/courses'
import {V,mesh,box,rod,group,bake,rand} from './mesh'

// All village details live in fence coordinates. +X is to the right of
// the direction of travel. Keep enough space for a run-out on either line.
export function fieldMargin(local:T.Group,c:Course,g:Gate,low:boolean){
 if(!g.k||g.alt)return
 const split=c.g.some(f=>f.num===g.num&&f.alt)
 const r=rand(3409+g.num*289)
 const at=(x:number,z:number)=>terrain(g.p[0]+x*g.d[1]-z*g.d[0],g.p[1]-x*g.d[0]-z*g.d[1])-local.position.y
 const ink=0x0d52a0,linen=0xfffcef
 const furniture=group(local)
 for(const side of [-1,1]){
  const offset=side*ropeOffset(c,g)
  // Rope hangs from the post caps and follows each slope.
  for(let k=-5;k<=4;k++){
   const z=k*4.8,x=offset,y=at(x,z)
   box(furniture,linen,x,y+.412,z,.062,.89,.062)
   box(furniture,ink,x,y+.76,z,.067,.082,.067)
   if(k<4){
    const end=at(x,z+4.8),mid=V(x,(y+end)/2+.59,z+2.4)
    rod(furniture,linen,V(x,y+.8,z),mid,.018,.018,4)
    rod(furniture,linen,mid,V(x,end+.8,z+4.8),.018,.018,4)
    if((k+5)%4===0)for(let j=0;j<3;j++){
     let pennant=mesh(furniture,new T.ConeGeometry(.15,.26,4),j===1?0xe4af4b:ink,x,(y+end)/2+.495,z+2.4+(j-1)*.37)
     pennant.rotation.z=Math.PI;pennant.scale.x=.08
    }
   }
  }
 }
 // A shaded officials' station at the water and the route decisions.
 if(split||[2,11,18,26,30,35].includes(g.num)){
  const x=split?-11.4:12.7,z=-11,y=at(x,z)
  for(let a of [-1,1])for(let b of [-1,1]){
   const u=x+a*2.33,v=z+b*2.33
   rod(furniture,linen,V(u,at(u,v)-.14,v),V(u,y+2.56,v),.064,.064,6)
  }
  const roof=mesh(furniture,new T.CylinderGeometry(.32,3.88,1.68,4),linen,x,y+3.43,z)
  roof.rotation.y=Math.PI/4
  box(furniture,ink,x,y+2.5,z,5.42,.26,5.42)
  box(furniture,linen,x,y+2.63,z,5.5,.072,5.5)
  box(furniture,0x133563,x,y+.407,z+.8,2.77,.81,.8)
  box(furniture,linen,x,y+.825,z+.8,2.86,.072,.85)
  box(furniture,ink,x,y+.95,z+.72,.56,.28,.15)
  for(const side of [-1,1]){
   let px=x+side*3.18,pz=z+2.05
   rod(furniture,linen,V(px,at(px,pz),pz),V(px,y+5.2,pz),.038,.038,7)
   for(let i=0;i<5;i++)box(furniture,i===4?0xf4bc4c:ink,px+.36,y+4.75-i*.61,pz+.069*Math.sin(i),.71,.66,.06)
  }
 }
 bake(furniture,true)
 // Tufts, long stems and seed heads are one coloured mesh per question.
 // Keep the entire inside of the roped track free of vegetation.
 const coords:number[]=[],tones:number[]=[],colour=new T.Color()
 for(let j=0;j<(low?320:740);j++){
  const s=r()<.5?1:-1
  const x=s*((split?15.4:6.96)+r()*r()*10),z=(r()-.5)*55,y=at(x,z)-.018
  const h=.14+r()*.31
  for(let k=0;k<5;k++){
   const a=r()*6.28,l=.021+r()*.027,b=Math.cos(a)*l,d=Math.sin(a)*l
   const u=x+.31*(r()-.5),v=z+.29*(r()-.5)
   const shade=r()>.6?0xc3b170:r()<.5?0x818145:0xa49c58
   colour.set(shade)
   coords.push(u-b,y,v-d,u+b,y,v+d,u+2.8*b,y+h*(.5+r()*.77),v+d*2.4)
   for(const f of [.41,.67,1.27])tones.push(colour.r*f,colour.g*f,colour.b*f)
  }
 }
 const blades=new T.BufferGeometry()
 blades.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 blades.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 const margin=mesh(local,blades,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 margin.castShadow=false
}
