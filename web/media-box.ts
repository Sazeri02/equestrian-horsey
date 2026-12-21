// Trackside broadcast cabins. The fixed pieces share the terrace light
// bake. The camera is levelled on the sill and points into the ring.
import * as T from 'three'
import {bake,box,group,mesh,rod,V} from './mesh'
import {pane} from './glazing'
import {official} from './officials'
import {stops} from '../content/circuit'

const ink=0x131a22,carbon=0x2a333b,steel=0x929d9f,frost=0xe6e4da
function camera(sc:T.Scene,room:T.Group,x:number,low:boolean){
 const h=2.933,d=.382
 box(room,carbon,x,2.486,d,.528,.064,.457)
 for(const k of [-1,1])for(const j of [-1,1])
  rod(room,ink,V(x+k*.206,2.511,d+j*.179),V(x+k*.082,2.742,d+j*.079),.028,.036,6)
 rod(room,carbon,V(x,2.738,d),V(x,h,d),.159,.118,12)
 const base=room.localToWorld(V(x,h+.118,d)),pivot=group(sc,base.x,base.y,base.z)
 const head=group(pivot,0,-.118,0)
 pivot.name='Broadcast camera'
 pivot.rotation.order='YXZ'
 box(head,ink,0,.098,-.038,.282,.327,.51)
 box(head,steel,0,.123,-.043,.302,.231,.269)
 box(head,carbon,0,.303,-.11,.245,.108,.187)
 box(head,ink,0,.373,-.149,.235,.053,.284)
 box(head,0xc83422,0,.322,-.011,.155,.064,.036)
 const lens=(col:number,z:number,end:number,r:number,r2=r)=>rod(head,col,V(0,.118,z),V(0,.118,end),r,r2,low?9:18)
 lens(carbon,.199,.378,.145,.157)
 lens(ink,.253,.312,.153)
 lens(0x94493e,.338,.348,.161)
 lens(ink,.377,.419,.166)
 lens(0x1c353e,.417,.422,.131)
 lens(0x314b66,.422,.424,.083)
 for(const k of [-1,1]){
  box(head,ink,k*.186,.116,.521,.026,.362,.269)
  box(head,ink,0,.116+k*.175,.521,.384,.022,.269)
  if(!low){
   box(head,carbon,k*.167,.159,-.071,.057,.095,.199)
   rod(head,ink,V(k*.083,.091,-.229),V(k*.149,-.027,-.393),.024,.016,6)
  }
 }
 bake(head,true)
 head.children[0].castShadow=false
 return (s:Float32Array)=>{
  const dx=s[1]-base.x,dz=-s[2]-base.z
  pivot.rotation.y=Math.atan2(dx,dz)
  pivot.rotation.x=Math.atan2(base.y-s[33]-s[17]-1.64,Math.hypot(dx,dz))
 }
}

// Integrate the two central ceiling strips in booth space. Both the
// emitter and the receiving surface have cosine falloff. The fourth
// sample lies toward the aisle end so the desks get a soft cross light.
function studioFill(interior:T.Group){
 interior.userData.desks=interior.children.filter(o=>o.name==='Commentary desk').length
 bake(interior,true)
 const room=interior.children[0] as T.Mesh
 const {position,normal,color}=room.geometry.attributes
 const p=V(),n=V(),l=V()
 for(let i=0;i<position.count;i++){
  p.fromBufferAttribute(position,i)
  n.fromBufferAttribute(normal,i)
  let energy=0
  for(const k of [-1,1])for(let j=0;j<4;j++){
   l.set(k*(.765+.355*j),3.781,.69).sub(p)
   const r2=l.lengthSq()
   energy+=Math.max(0,l.dot(n))*Math.max(0,l.y)/((r2+.04)**2)
  }
  const warm=.98*energy
  color.setXYZ(i,color.getX(i)*(1+warm),color.getY(i)*(1+.874*warm),color.getZ(i)*(1+.696*warm))
 }
 room.geometry.userData.preserveTint=true
}

export function mediaBox(sc:T.Scene,st:T.Group,x:number,side:number,site:number,dress:boolean,low:boolean){
 const {trim,gold,scene}=stops[site]
 const g=group(st,x,0,-5),hand=x>0?1:-1
 g.name='Media box'
 const interior=group(g)
 const classic=dress||scene==='royal'||scene==='iron'||scene==='villa'||scene==='alpine'
 const shell=scene==='alpine'?0xb99575:classic?0xd4ccba:0xe2e6e7
 // Floor, slatted plinth and a real recess behind the worktop.
 box(g,0x565e62,0,.822,-3,10.24,1.644,6.02)
 box(g,ink,0,2.01,-.196,10.186,.752,.366)
 // The turf bank rises behind the stands. Set the partition just
 // behind the chair backs, before the grass reaches counter height.
 box(g,0x34404a,0,2.847,-3.636,10.219,2.482,4.715)
 box(g,0x19232d,0,2.863,-1.272,5.217,2.082,.136).name='Studio wall'
 for(let j=-2;j<=2;j++){
  const u=j*1.02
  const feed=(j+2+site+side)%5
  const field=[0x274156,trim,0x344e42,0x354768,0x364159][feed]
  box(interior,0x394753,u,3.005,-1.194,.978,1.705,.075)
  box(interior,ink,u,3.44,-1.115,.836,.473,.13)
  box(interior,0x699ab7,u,3.44,-1.039,.767,.407,.038)
  box(interior,field,u,3.401,-1.014,.767,.323,.034)
  box(interior,feed===1?gold:0x68a88a,u-.167,3.34,-.99,.35,.034,.022)
  if(!low)for(let k=0;k<3;k++){
   box(interior,0xd2ddd9,u-.13,3.498-.059*k,-.982,.12+.13*((k+feed)%3),.019,.023)
   box(interior,feed%2?0xd69988:0x83baae,u+.224,3.492-.059*k,-.983,.106,.019,.024)
  }
 }
 const slats=low?22:44
 for(let i=0;i<slats;i++){
  const pitch=10.134/slats
  box(g,i%4?trim:new T.Color(trim).multiplyScalar(1.32).getHex(),(i+.5-slats/2)*pitch,1.991,.019,pitch-.013,.734,.092)
 }
 box(g,gold,0,1.718,.087,10.259,.059,.072)
 box(g,steel,0,2.344,.12,10.386,.095,.46)
 box(g,frost,0,2.415,.164,10.43,.083,.889)
 // The two recording booths flank an open commentary position.
 for(const k of [-1,1]){
  const X=k*3.863
  box(g,shell,X,2.855,-2.199,2.536,2.474,4.04)
  box(g,carbon,X,3.116,-.092,2.444,1.539,.146)
  pane(g,0x233443,X,3.094,.009,2.364,1.347,.087)
  for(const j of [-1,0,1]){
   box(g,ink,X+j*1.188,3.1,.091,.079,1.453,.137)
   box(g,steel,X+j*1.188,3.1,.179,.042,1.436,.042)
  }
  box(g,frost,X,3.521,.121,2.48,.062,.101)
  box(g,trim,X,3.856,.074,2.515,.158,.285)
  for(const u of [2.57,5.095]){
   box(g,steel,k*u,2.847,.126,.117,2.474,.331)
   box(g,shell,k*u,2.847,.213,.177,2.474,.23)
   rod(g,steel,V(k*u,3.417,.242),V(k*u,4.034,1.136),.037,.037,6)
  }
 }
 const ball=new T.SphereGeometry(1,low?6:8,low?4:6)
 for(let i=0;i<2;i++){
  const desk=group(interior,-hand*(1-i)*1.627,2.078,-.296)
  desk.name='Commentary desk'
  official(desk,ball,(site+side+(hand>0?2:0)+i*2)%5,.062*hand,1.46,1.32)
  // Goose-neck microphone on a weighted foot.
  const mic=group(desk,hand*.089,.392,.331)
  rod(mic,ink,V(),V(0,.047,0),.082,.04,8)
  rod(mic,carbon,V(0,.034,0),V(0,.25,-.34),.014,.013,6)
  mesh(mic,ball,ink,0,.25,-.362).scale.set(.034,.036,.065)
 }
 studioFill(interior)
 const lid=classic?trim:carbon
 box(g,shell,0,3.965,-2.338,10.32,.22,7.259)
 box(g,lid,0,4.184,-2.324,10.462,.286,7.474)
 box(g,gold,0,4.083,1.423,10.418,.053,.065)
 box(g,shell,0,4.372,-2.335,10.55,.097,7.631)
 box(g,steel,0,4.455,-2.335,10.68,.087,7.802)
 for(const k of [-1,1]){
  for(const u of [1.299,3.942]){
   box(g,carbon,k*u,3.842,.682,1.553,.066,.371)
   box(g,0xffedca,k*u,3.801,.69,1.42,.039,.266)
  }
  for(let j=0;j<3;j++)box(g,gold,k*(4.519+.189*j),4.228,1.42,.069,.136,.043).rotation.z=-k*.47
 }
 return camera(sc,g,hand*1.696,low)
}
