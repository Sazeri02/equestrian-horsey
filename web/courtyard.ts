import * as T from 'three'
import {box,curve,mesh,rand,V} from './mesh'

export const ultramarine=0x1357b8
const chalk=0xfffcf2,shadow=0xd2cbb8,reveal=0x09428e

// The gate sits on the approach side of the loose pole. Each stave
// finishes inside the two crosspieces, leaving daylight between them.
export function blueGate(p:T.Group,width:number,h:number){
 const span=width,top=h-.146,base=.147
 for(const sign of [-1,1]){
  for(const y of [base,top]){
   box(p,reveal,sign*(width*.5+.019),y,.09,.089,.06,.093)
  }
 }
 for(const y of [base,top]){
  box(p,ultramarine,0,y,.12,span,.092,.113)
  box(p,0x2569ce,0,y+.043,.12,span,.015,.119)
 }
 const n=Math.round(span/.439)
 for(let i=0;i<=n;i++){
  const x=(span-.086)*(i/n-.5)
  box(p,ultramarine,x,(top+base)*.5,.12,.086,top-base-.081,.082)
  for(const sign of [-1,1])box(p,reveal,x,base+.065,sign*.042+.12,.08,.046,.005)
 }
}

// One woody stem runs up the corner and a lighter shoot reaches over
// the lintel. Leaves fold along their centre lines. Each flower has
// three paper bracts around a small pale centre.
function climber(p:T.Group,y:number,side:number,face:number,low:boolean){
 const r=rand(491+side*67+face*101)
 const pos:number[]=[],idx:number[]=[],rgb:number[]=[]
 const pigment=new T.Color()
 function vertex(v:T.Vector3,col:number,light:number){
  pos.push(v.x,v.y,v.z)
  pigment.setHex(col).multiplyScalar(light).toArray(rgb,rgb.length)
  return pos.length/3-1
 }
 function leaf(a:T.Vector3,angle:number,length:number,width:number,col:number){
  const axis=V(Math.cos(angle),Math.sin(angle),face*(.12+.48*r())).normalize()
  const cross=V(-axis.y,axis.x,0).normalize().multiplyScalar(width)
  const mid=a.clone().addScaledVector(axis,length*.42)
  const tip=a.clone().addScaledVector(axis,length)
  mid.z+=face*.32*width
  const k=.72+.5*r()
  const i=vertex(a,col,.52*k)
  vertex(mid.clone().sub(cross),col,.85*k)
  vertex(tip,col,1.23*k)
  vertex(mid.clone().add(cross),col,.95*k)
  // Give each face its own normals so backlighting doesn't cancel
  // the fold when this is merged with single-sided masonry.
  for(const j of [i,i+1,i+2,i+3]){
   pos.push(pos[3*j],pos[3*j+1],pos[3*j+2])
   rgb.push(rgb[3*j]*.8,rgb[3*j+1]*.8,rgb[3*j+2]*.8)
  }
  idx.push(i,i+1,i+2,i,i+2,i+3,i+4,i+6,i+5,i+4,i+7,i+6)
 }
 for(let b=0;b<2;b++){
  const path=new T.CatmullRomCurve3(Array.from({length:13},(_,i)=>{
   const t=i/12
   const x=b?.93-.49*t:.93+.058*Math.sin(11*t+face)
   const h=b?y*(.73+.179*t)+.03*Math.sin(11*t):.016+(y-.166)*t
   return V(x,h,face*(.267+.015*Math.cos(13*t+side)))
  }))
  if(!b){
   for(let i=0;i<=12;i+=3)path.points[i].z=.244*face
  }else path.points[0].z=face*.244
  curve(p,0x715333,path.points.map(q=>q.toArray()),b?.009:.015,low?12:26,5)
  const count=(b?6:17)*(low?1:2)
  for(let j=0;j<count;j++){
   const t=(j+.6*r())/count,a=path.getPoint(t)
   if(!b&&t<.115)continue
   const flowers=(b||t>.13)&&r()<.66
   for(let i=0;i<(low?3:6);i++){
    const angle=i*2.4+2*r()
    const len=(low?.108:.075)+r()*.053
    leaf(a,angle,len,len*.32,[0x466528,0x679136,0x31562b,0x86a446][Math.floor(r()*4)])
   }
   if(!flowers)continue
   for(let i=0;i<(low?2:4);i++){
    const a0=r()*Math.PI*2
    const c=a.clone().add(V(.045*Math.cos(a0),.043*Math.sin(a0),face*(.036+.025*r())))
    // The short green pedicel runs to the centre of the blossom.
    const stalk=V(.005,.002,0)
    const foot=vertex(a.clone().sub(stalk),0x395923,.84)
    vertex(a.clone().add(stalk),0x395923,.68)
    vertex(c,0x87a147,.93)
    idx.push(foot,foot+1,foot+2)
    const col=[0xd12655,0xff5b7d,0xac1349,0xff8b86][Math.floor(r()*4)]
    for(let k=0;k<3;k++)leaf(c,a0+k*2.094,low?.054:.039,.018,col)
    if(!low)leaf(c,a0+.8,.015,.007,0xffdb8a)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(idx);geo.computeVertexNormals();geo.userData.preserveTint=true
 mesh(p,geo,0xffffff)
}

export function courtyard(p:T.Group,y:number,side:number,low:boolean){
 const sill=.37*y,lintel=.78*y
 // Clear opening through the entire wall, including the blue lining.
 box(p,chalk,.65,sill/2,0,.874,sill,.49)
 box(p,chalk,.65,(lintel+y-.045)/2,0,.874,y-.045-lintel,.49)
 box(p,chalk,.298,(sill+lintel)/2,0,.17,lintel-sill,.49)
 box(p,chalk,.915,(sill+lintel)/2,0,.344,lintel-sill,.49)
 box(p,shadow,.65,.043,0,.898,.086,.506)
 box(p,0xf2eddc,.65,y-.023,0,.902,.046,.527)
 for(const x of [.403,.723])box(p,reveal,x,(sill+lintel)/2,0,.04,lintel-sill,.491)
 for(const h of [sill,lintel])box(p,ultramarine,.563,h,0,.412,.067,.549)
 for(const face of [-1,1]){
  for(const x of [.391,.735])box(p,ultramarine,x,(sill+lintel)/2,face*.258,.067,lintel-sill,.039)
  box(p,0x3074d5,.563,sill+.028,face*.274,.429,.014,.034)
  climber(p,y,side,face,low)
 }
 // A stepped return braces the wall on the outside of the wing.
 box(p,chalk,1.056,.322*y,0,.118,.644*y,1.15)
 box(p,0xece5ce,1.056,.644*y,0,.144,.036,1.17)
}
