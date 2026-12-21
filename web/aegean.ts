// Athens wave standard, viewed from either side of the fence.
// Keep the inside edge clear of the end cap on the falling rail.
import * as T from 'three'
import {V,clip,mesh,rod} from './mesh'
import {wingBoard} from './standard'

const azure=0x0865b4,deep=0x0d437c,sky=0x43c2ee,foam=0xfff8df
const cx=.611,radius=.506,width=.188

function arch(top:number,low:boolean){
 const foot=top*.325
 const n=low?18:46
 // Distance from the outside edge, half depth, enamel colour.
 const profile=low?[
  [0,.127,deep],[.012,.139,azure],[.024,.142,sky],[.043,.142,sky],
  [.048,.141,foam],[.054,.141,foam],[.058,.14,azure],[.135,.14,azure],
  [.154,.137,deep],[.178,.135,deep],[width,.12,deep]
 ]:[
  [0,.124,deep],[.002,.133,azure],[.008,.139,azure],[.016,.142,sky],
  [.04,.142,sky],[.045,.14,azure],[.047,.138,deep],[.052,.138,deep],
  [.055,.141,foam],[.061,.141,foam],[.064,.138,deep],[.071,.138,azure],
  [.129,.138,azure],[.138,.14,azure],[.142,.144,deep],[.155,.144,deep],
  [.157,.14,sky],[.166,.14,sky],[.17,.137,deep],[.182,.133,deep],[width,.121,deep]
 ]
 const enamel=[...profile,...profile.slice().reverse().map(([d,z,col])=>[d,-z,col])]
 const p:number[]=[],rgb:number[]=[],indices:number[]=[],count=enamel.length
 const tint=new T.Color()
 for(let i=-2;i<=n+2;i++){
  const a=Math.PI*(1-clip(i/n))
  for(let j=0;j<count;j++){
   const [d,z,paint]=enamel[j]
   const x=cx+(radius-d)*Math.cos(a)
   const y=i<0||i>n?Math.abs(i-n/2)>n/2+1?.115:.207:foot+(top-.008-foot-d)*Math.sin(a)
   const k=p.length/3,l=k+(j===count-1?1-count:1)
   p.push(x,y,z)
   const edge=.9+.1*clip(Math.abs(z)/.14)
   const glaze=.982+.034*Math.sin(9*a+63*d)+.008*Math.cos(27*a)
   tint.setHex(paint).multiplyScalar(edge*glaze*(.47+.53*clip((y-.13)/.16))).toArray(rgb,rgb.length)
   if(i>-2)indices.push(k-count,l-count,k,l-count,l,k)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(indices);g.computeVertexNormals()
 g.userData.preserveTint=true
 return g
}

// Paint each carved face before adding the next layer. Darker returns
// and a narrow highlight distinguish the cut edge from the flat paint.
function relief(root:T.Group,outline:T.Shape,depth:number,z:number,base:number,tip:number,low:boolean,bevel=0){
 const g=new T.ExtrudeGeometry(outline,{depth,steps:1,curveSegments:low?4:10,
  bevelEnabled:!low&&bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1})
 const p=g.attributes.position,n=g.attributes.normal,col:number[]=[]
 const tint=new T.Color(),a=new T.Color(base),b=new T.Color(tip)
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),x=p.getX(i)
  const v=clip((y-.12)/.68+.063*Math.sin(7*x+2*y))
  const face=Math.abs(n.getZ(i))
  tint.copy(a).lerp(b,v*v*(3-2*v)).multiplyScalar((.8+.2*clip((y-.12)/.21))*
   (face>.98?1:face<.12?.68:1.13)).toArray(col,col.length)
 }
 g.deleteAttribute('uv')
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.userData.preserveTint=true
 mesh(root,g,0xffffff,0,0,z-depth/2)
}

function breaker(root:T.Group,low:boolean){
 const body=new T.Shape()
 body.moveTo(.208,.083)
 body.lineTo(1.01,.083)
 body.lineTo(1.01,.373)
 body.bezierCurveTo(.951,.586,.863,.753,.698,.79)
 body.bezierCurveTo(.528,.838,.392,.753,.352,.62)
 body.bezierCurveTo(.343,.59,.35,.58,.376,.596)
 body.bezierCurveTo(.536,.713,.669,.567,.578,.44)
 body.bezierCurveTo(.503,.335,.349,.354,.208,.476)
 body.closePath()
 relief(root,body,.132,0,0x092c6b,0x1b9dd0,low,.007)
 const curl=new T.Shape()
 curl.moveTo(.232,.451)
 curl.bezierCurveTo(.365,.313,.554,.316,.607,.461)
 curl.bezierCurveTo(.664,.617,.521,.712,.374,.603)
 curl.bezierCurveTo(.5,.852,.784,.743,.778,.514)
 curl.bezierCurveTo(.768,.232,.471,.123,.232,.339)
 curl.closePath()
 const spray=new T.Shape()
 spray.moveTo(.359,.596)
 spray.bezierCurveTo(.445,.902,.812,.825,.894,.558)
 spray.bezierCurveTo(.832,.65,.774,.656,.704,.692)
 spray.bezierCurveTo(.765,.64,.77,.593,.776,.552)
 spray.bezierCurveTo(.699,.659,.643,.69,.541,.708)
 spray.bezierCurveTo(.608,.699,.64,.668,.661,.632)
 spray.bezierCurveTo(.533,.69,.458,.686,.359,.596)
 const ripple=new T.Shape()
 ripple.moveTo(.233,.261)
 ripple.bezierCurveTo(.509,.056,.817,.201,.841,.476)
 ripple.bezierCurveTo(.883,.223,.518,-.014,.233,.245)
 ripple.closePath()
 for(const s of [-1,1]){
  relief(root,curl,.012,.075*s,0x0365a6,0x60e9e8,low)
  relief(root,spray,.014,.089*s,0x4baad5,foam,low)
  if(low)continue
  relief(root,ripple,.011,.075*s,0x147ac5,0x89e9f7,low)
  // Raised droplets of foam, both sides of the silhouette.
  for(const [x,y,r] of [[.555,.286,.018],[.599,.312,.009],[.647,.334,.013],[.694,.379,.008],[.707,.423,.013]]){
   rod(root,0xace9ec,V(x,y,.078*s),V(x,y,.085*s),r,.79*r,8)
  }
 }
}

export function aegean(root:T.Group,top:number,low:boolean){
 const frame=mesh(root,arch(top,low),0xffffff)
 frame.name='Aegean arch'
 for(const side of [-1,1]){
  // The inner foot fits over the longitudinal shoe that also holds
  // the safety track. Avoid a flush pair of top surfaces.
  const axle=cx+side*(radius-width/2)
  const x=axle+(side<0?.019:0)
  wingBoard(root,'shoe',deep,x,.074,0,.228,.148,.522)
  wingBoard(root,'shoe',azure,x,.149,0,.24,.052,.535)
  if(low)continue
  for(const s of [-1,1]){
   for(const y of [.232,.408]){
    rod(root,deep,V(axle,y,.136*s),V(axle,y,.141*s),.015,.015,10)
    rod(root,0xb0bec7,V(axle,y,.141*s),V(axle,y,.144*s),.010,.008,8)
   }
   for(const i of [-1,1]){
    const p=V(x+i*.071,.078,.26*s)
    rod(root,0xb7bec2,p,V(p.x,p.y,.269*s),.013,.01,6)
   }
  }
 }
 breaker(root,low)
}
