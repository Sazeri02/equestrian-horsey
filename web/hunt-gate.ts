import * as T from 'three'
import {mesh} from './mesh'
import {wingBoard,tieHeights} from './standard'

// The slats sit between the standard and the outer post. Both faces
// receive a horizontal tie in the same static fence mesh.
const middle=.486,sill=.15
const ivory=0xfff8e6
export function huntGate(root:T.Group,side:number,w:number,h:number,ink:number,low:boolean){
 const pole=side*(w+.812),top=h*.86
 wingBoard(root,'post',ivory,pole,(top+.138)/2,0,.104,top-.138,.16)
 wingBoard(root,'shoe',ink,pole,.069,0,.193,.138,.77)
 wingBoard(root,'tie',ink,pole,top+.016,0,.138,.032,.195)
 wingBoard(root,'tie',ivory,pole,top+.043,0,.122,.022,.173)
 const rise=Math.min(1.415,top-.011)
 const pos:number[]=[],tint:number[]=[],ix:number[]=[]
 const brass=new T.Color(0xe8bc6f),stain=new T.Color(ink).multiplyScalar(.43)
 const n=low?6:10
 function vertex(x:number,y:number,z:number,c:T.Color,s:number){
  tint.push(c.r*s,c.g*s,c.b*s)
  return pos.push(x,y,z)/3-1
 }
 // A shallow metal dome rises from a darkened washer. Ring vertices
 // are shared to round off the reflection from the domed top.
 function stud(x:number,y:number,front:number,r:number){
  const k=vertex(x,y,front*.141,brass,1.11)
  for(let j=0;j<n;j++){
   const a=j*2*Math.PI/n
   for(const [z,gain] of [[.137,.78],[.13,1]]){
    const d=r*gain
    vertex(x+d*Math.cos(a),y+front*d*Math.sin(a),z*front,z>.13?brass:stain,z>.13?.92:.65)
   }
   const l=k+1+2*j,m=k+1+2*((j+1)%n)
   ix.push(k,l,m,l,l+1,m,m,l+1,m+1)
  }
 }
 for(const f of [-1,1])for(const y of tieHeights){
  wingBoard(root,'tie',ink,side*(w+.49),y,f*.105,.754,.086,.05)
  // A narrow inlaid line across the face, set in from the rounded edge.
  if(!low)for(const sign of [-1,1]){
   const k=pos.length/3
   for(const v of [-1,1])for(const u of [-1,1]){
    vertex(side*(w+.49)+f*u*.364,y+.024*sign+.0022*v,f*.1304,brass,1)
   }
   ix.push(k,k+1,k+2,k+2,k+1,k+3)
  }
  for(const x of [.153,.812])stud(side*(w+x),y,f,.017)
 }
 for(let j=-2;j<=2;j++){
  const u=j*.106,x=side*(w+middle+u),colour=j%2?ivory:ink
  // Cut the arch after joining, so each side of a board follows
  // the contour across the gaps. The ties remain level.
  const peak=rise-.145*(u/.265)**2
  const board=wingBoard(root,'picket',colour,x,(sill+peak)/2,0,.095,peak-sill,.16)
  const g=board.geometry,p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const edge=p.getX(i)*side
   if(p.getY(i)>(peak-sill)/2-.0001)p.setY(i,p.getY(i)-.145*(2*u*edge+edge*edge)/(.265**2))
  }
  g.computeVertexNormals()
  for(const f of [-1,1])for(const y of tieHeights)stud(x,y,f,.012)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 geo.setIndex(ix);geo.computeVertexNormals()
 geo.userData.preserveTint=true
 mesh(root,geo,0xffffff)
}
