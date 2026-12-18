import * as T from 'three'
import {box,mesh,rand,rod,V} from './mesh'

export const walnut=0x804327
const honey=0xa66836,umber=0x542e1e
// Both wings have their own local right-handed frame. In this frame the
// far post is in front of us on one side and behind us on the other.
export function pergola(p:T.Group,top:number,length:number,side:number,low:boolean){
 const r=rand(side===1?921:707)
 const far=-side*length
 const eave=top-.175
 for(const z of [0,far]){
  box(p,umber,.949,.038,z,.226,.076,.257)
  box(p,walnut,.949,eave/2+.028,z,.099,eave-.055,.116)
  for(const y of [.14,eave-.126])box(p,honey,.949,y,z,.132,.069,.154)
  box(p,honey,.63,eave-.042,z,.942,.086,.12)
  box(p,umber,.63,eave-.089,z,.934,.017,.115)
  const brace=box(p,walnut,.832,eave-.193,z,.068,.359,.087)
  brace.rotation.z=.8
  if(!low)for(const y of [.148,.313,eave-.123])rod(p,0xb29456,V(.949,y,z-.087),V(.949,y,z+.087),.017,.017,8)
 }
 for(const x of [.319,.965])box(p,walnut,x,eave+.017,far/2,.08,.084,length+.468)
 for(let j=0;j<=7;j++){
  const z=side*.182+(far-side*.364)*j/7
  box(p,j%3?honey:walnut,.671,eave+.074,z,.876,.047,.078)
 }
 // The ochre slip is lighter on the rim. Leave the mouth open around
 // the soil, with a rounded foot and a shadow just under the lip.
 for(const [x,z] of [[.493,.316*side],[.655,far-.14*side]]){
  const profile=[[0,.01],[.102,.01],[.105,.037],[.084,.054],[.152,.17],[.156,.223],[.095,.306],[.099,.328],[.12,.334],[.12,.357],[.082,.357],[.08,.313],[0,.313]]
  const geo=new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),low?9:20)
  const colors:number[]=[],col=new T.Color()
  for(let i=0;i<geo.attributes.position.count;i++){
   const j=i%profile.length
   col.setHex(j>10?0x41311d:j>7?0xe9bb7a:j===6?0x844227:0xc4814a)
   col.multiplyScalar(.76+.24*Math.cos(i*.483)).toArray(colors,colors.length)
  }
  geo.deleteAttribute('uv');geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.userData.preserveTint=true
  mesh(p,geo,walnut,x,0,z)
  if(!low)for(const d of [-1,1]){
   const handle=new T.TorusGeometry(.067,.014,6,12)
   handle.scale(.86,1.16,1)
   mesh(p,handle,honey,x+d*.13,.245,z)
  }
  rod(p,0x485323,V(x,.318,z),V(x,.48,z),.015,.006,6)
 }
 // Folded leaves share a ridge. Two-sided triangles keep the underside
 // visible over the open lattice. Each cluster follows a trailing stem.
 const pos:number[]=[],idx:number[]=[],tint:number[]=[],col=new T.Color()
 const leaves=[0x565120,0x978223,0xb99121,0xe8be4a,0xa45322,0x6c752a,0x877126]
 function cluster(x:number,y:number,z:number,drop:number){
  const angle=r()*Math.PI*2,count=low?10:14
  for(let j=0;j<count;j++){
   const a=angle+j*2.39996,u=Math.cos(a),v=Math.sin(a)
   const h=j/count,w=(low?.033:.032)*(.63+.62*r()),l=.053+.063*r()
   const b=V(x+.028*u,y-h*drop,z+.028*v),i=pos.length/3
   const light=.46+.68*(1-h)
   col.setHex(leaves[Math.floor(r()*leaves.length)])
   for(const [along,out,rise] of [[0,0,0],[.38,-1,.008],[.52,0,.018],[.38,1,.008],[1,0,-.018-.035*r()]]){
    pos.push(b.x+u*along*l-v*out*w,b.y+rise,b.z+v*along*l+u*out*w)
    tint.push(col.r*light,col.g*light,col.b*light)
   }
   for(const [a,b,c] of [[0,2,1],[0,3,2],[1,2,4],[2,3,4]])idx.push(i+a,i+b,i+c,i+a,i+c,i+b)
  }
 }
 for(const [x,z] of [[.493,.316*side],[.655,far-.14*side]])cluster(x,.483,z,.107)
 for(let j=0;j<28;j++){
  const z=side*.212+(far-side*.424)*(j%14)/13
  const x=(j<14?.415:.865)+.15*(r()-.5)
  const drop=j%6===0?.216+r()*.34:.06+.074*r()
  if(drop>.19)rod(p,0x705427,V(x,eave+.1,z),V(x,eave+.1-drop,z),.012,.004,5)
  cluster(x,eave+.108+.047*r(),z,drop)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 geo.setIndex(idx)
 // Split opposite faces before calculating normals to avoid cancellation.
 const folded=geo.toNonIndexed()
 folded.computeVertexNormals();folded.userData.preserveTint=true
 mesh(p,folded,walnut)
}
