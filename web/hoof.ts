import * as T from 'three'
import {bake,group,loft,mesh,oval,V} from './mesh'

// All dimensions are in the local shoe frame. The centre of the bearing
// surface is the contact point in the WebAssembly state.
export function outline(fore:boolean){
 const length=fore?.081:.085,width=fore?.073:.066
 const point=(t:number,inset=0,y=0)=>{
  const c=Math.cos(t),s=Math.sin(t)
  return V((length-inset)*c,y,(width-inset)*s*(1+(fore?.045:-.11)*c))
 }
 return {length,width,point,toe:point(0),heels:[point(-2.61),point(2.61)]}
}
const iron=new T.MeshStandardMaterial({color:0x968c81,roughness:.33,metalness:.65})
export function hoof(root:T.Object3D,fore:boolean,sock:boolean,low:boolean){
 const groupFoot=group(root),wall=group(groupFoot)
 const {length:a,width:b,point}=outline(fore)
 const horn=sock?0x6d5141:0x372925
 // Sloping toe wall, a slightly lighter growth band and a paired heel.
 const layers=[[.009,a,b],[.014,a+.001,b+.0005],[.032,a-.003,b-.002,-.005],[.071,a-.016,b-.008,-.019],[.09,a-.024,b-.011,-.024],[.103,a-.035,b-.019,-.026],[.106,0,0,-.026]]
 const shell=loft(wall,horn,layers,low?12:32)
 const vertices=shell.geometry.getAttribute('position')
 for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i),h=vertices.getY(i),z=vertices.getZ(i)
  const front=(x+.025*h/.1)/a
  vertices.setXYZ(i,x,h-(1-front)*.011*Math.min(1,Math.max(0,(h-.018)/.06)),z*(1+(fore?.045:-.11)*front))
 }
 shell.geometry.computeVertexNormals()
 loft(wall,sock?0x97816c:0x201817,[[.071,.064,b-.006,-.022],[.083,.062,b-.006,-.022],[.097,.051,b-.012,-.023]])
 for(const side of [-1,1])oval(wall,sock?0x6c5b52:0x211b1c,-.066,.053,.027*side,.027,.04,.032)
 // Concave sole surrounds the frog. These structures sit above the shoe.
 oval(wall,0x514236,0,.021,0,a-.004,.012,b-.004)
 for(const s of [-1,1]){
  const branch=oval(wall,0x241c1a,-.018,.014,s*.014,.054,.009,.0095)
  branch.rotation.y=s*.24
 }
 if(!low){
  for(const s of [-1,1])for(const t of [.83,1.13,1.43]){
   const p=point(t*s,.0023,.026)
   oval(wall,0x7c7269,p.x-.004,p.y,p.z,.0032,.0031,.0028)
  }
 }
 bake(wall,true)
 const geometryWall=(wall.children[0] as T.Mesh).geometry
 const pigment=geometryWall.getAttribute('color'),xyz=geometryWall.getAttribute('position')
 for(let i=0;i<pigment.count;i++){
  const h=xyz.getY(i),angle=Math.atan2(xyz.getZ(i),xyz.getX(i)+.3*h)
  const light=.76+Math.min(.31,h*4)+.065*Math.sin(21*angle)+.043*Math.cos(43*angle+24*h)
  pigment.setXYZ(i,pigment.getX(i)*light,pigment.getY(i)*light,pigment.getZ(i)*light)
 }
 // An open U with a flat bearing surface and a bevel along each edge.
 const positions:number[]=[],indices:number[]=[],n=low?18:40
 const ring=[[.001,.002],[.003,0],[.015,0],[.017,.002],[.017,.009],[.001,.01]]
 for(let j=0;j<=n;j++){
  const t=-2.61+5.22*j/n
  for(const [inset,y] of ring)positions.push(...point(t,inset,y).toArray())
  for(let k=0;j>0&&k<6;k++){
   const p=j*6+k,q=j*6+(k+1)%6
   indices.push(p-6,p,q,q,q-6,p-6)
  }
 }
 for(let j=1;j<5;j++)indices.push(0,j,j+1,n*6,n*6+j+1,n*6+j)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setIndex(indices)
 geometry.computeVertexNormals()
 mesh(groupFoot,geometry,iron)
 return groupFoot
}

// The forward bearing edge is 3 mm inside the toe wall on both meshes.
// The simulation retains its flat support anchor. Roll the distal chain
// around the same point in the terrain plane, then give way to free flexion.
export const bearingToe=.078
export function breakover(sole:T.Matrix4,x:number,flex:number,speed:number){
 if(x>=.56||speed<=6.6||flex>=.79)return
 const smooth=(n:number)=>{const u=Math.min(1,Math.max(0,n));return u*u*(3-2*u)}
 const angle=.57*smooth((speed-6.6)/2.2)*smooth((.56-x)/.64)*smooth((.79-flex)/.76)
 const c=Math.cos(angle),s=Math.sin(angle)
 const m=new T.Matrix4().makeRotationZ(-angle)
 m.setPosition(bearingToe*(1-c),bearingToe*s,0)
 sole.multiply(m)
}
