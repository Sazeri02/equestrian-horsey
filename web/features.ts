import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {grooming} from './groom'
import * as T from 'three'
import {group,oval,mesh,curve,material,rand,V,canvasTexture,clip,bake} from './mesh'

const pi=Math.PI,{sin,cos,sqrt}=Math
const black=0x130f11
// Regular quad patch with independent vertices on the texture seam.
function sheet(nx:number,ny:number,sample:(i:number,j:number)=>[T.Vector3,T.Color]){
 const g=new T.BufferGeometry(),pos:number[]=[],tint:number[]=[],indices:number[]=[],uv:number[]=[]
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const [p,col]=sample(i/nx,j/ny)
  pos.push(...p.toArray());tint.push(...col.toArray());uv.push(i/nx,j/ny)
  const b=pos.length/3-1
  if(i&&j)indices.push(b-nx-2,b-nx-1,b,b,b-1,b-nx-2)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals();return g
}
const soft=(r:number)=>new T.MeshStandardMaterial({vertexColors:true,roughness:r,side:T.DoubleSide})

function irisMap(){
 const r=rand(1733)
 return canvasTexture(256,192,c=>{
  const gradient=c.createRadialGradient(128,96,10,128,96,87)
  gradient.addColorStop(0,'#26120a');gradient.addColorStop(.53,'#784223');gradient.addColorStop(.78,'#492814');gradient.addColorStop(.95,'#2b180d');gradient.addColorStop(1,'#180e0c')
  c.fillStyle=gradient;c.fillRect(0,0,256,192)
  for(let n=0;n<960;n++){
   let a=pi*2*r(),d=r()*53+32
   c.strokeStyle=r()<.55?'#170b093f':'#dfa55726'
   c.lineWidth=.35+r()
   c.beginPath();c.moveTo(128+d*cos(a),96+d*sin(a));c.lineTo(128+23*cos(a-.028),96+18*sin(a-.028));c.stroke()
  }
  c.fillStyle='#060609';c.beginPath();c.ellipse(128,96,68,26,0,0,pi*2);c.fill()
  for(let k=-3;k<=3;k++){c.beginPath();c.arc(128+k*11,72,4+4*r(),0,pi*2);c.fill()}
  const shade=c.createLinearGradient(0,0,0,192)
  shade.addColorStop(0,'#080504e0');shade.addColorStop(.67,'#08050400');shade.addColorStop(1,'#692e1100')
  c.fillStyle=shade;c.fillRect(0,0,256,192)
 })
}
const iris=irisMap()
export function eyeUnit(parent:T.Group,side:number,low:boolean,mount=0){
 const socket=group(parent,1.252,1.9,.115*side)
 socket.rotation.y=.28*side
 socket.scale.set(.86,.87,1)
 const n=low?18:40
 // x increases towards the muzzle on both sides. A high temporal corner,
 // a more pointed tear duct and a shallow crease follow the same meridian.
 function meridian(u:number){
  const arc=Math.pow(Math.max(0,1-u*u),.68)
  const tilt=-.118*u
  return {arc,top:tilt+arc*(.627-.18*u),bottom:tilt-arc*(.505+.04*u),fold:tilt-.175*arc}
 }
 const point=(x:number,y:number,d=0)=>V(x*.042,y*.027,side*(.019-.013*x*x-.009*y*y+d))
 const lens=sheet(n,low?8:18,(a,b)=>{
  const u=2*a-1,{top,bottom}=meridian(u)
  const y=bottom+(top-bottom)*b
  return [point(u,y),new T.Color()]
 })
 const uv=lens.getAttribute('uv'),pos=lens.getAttribute('position')
 for(let k=0;k<uv.count;k++)uv.setXY(k,.5+pos.getX(k)/.084,.5+pos.getY(k)/.061)
 const cornea=new T.MeshPhysicalMaterial({map:iris,color:[0xa88b7e,0x85746c,0xb79576,0x8b7a70,0xb29476,0x85695f][mount],roughness:.158,clearcoat:.54,clearcoatRoughness:.095,side:T.DoubleSide})
 // Limit the reflected sky beneath the hood of the upper lid. The
 // environment and arena lights supply the moving highlights.
 cornea.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float u=vMapUv.x*2.-1.;
   float arc=pow(max(0.,1.-u*u),.68);
   vec3 reflection=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float shine=pow(max(0.,dot(reflection,normalize(vec3(.45,.52,.72)))),180.);
   outgoingLight+=vec3(.42,.51,.59)*shine;
   float rim=arc*(.627-.18*u)-.118*u-(vMapUv.y-.5)*2.25926;
   outgoingLight*=mix(.16,.84,smoothstep(0.,.39,rim))*mix(.36,1.,smoothstep(.0,.48,arc));
   #include <opaque_fragment>
  `)
 }
 const globe=mesh(socket,lens,cornea);globe.castShadow=false
 const lids=[] as T.Mesh[]
 const tone=new T.Color(grooming[mount].rim).lerp(new T.Color(0x342825),mount===3?.86:.61)
 for(const upper of [true,false]){
  const sign=upper?1:-1
  function margin(u:number,down:number){
   const {arc,top,bottom,fold}=meridian(u)
   return {arc,y:T.MathUtils.lerp(upper?top:bottom,fold,down)}
  }
  function lid(down:number){
   const skin=sheet(n,low?8:16,(a,b)=>{
    const u=2*a-1,{y,arc}=margin(u,down)
    const x=u*(1+.18*b)
    const depth=upper?1.55:1.34
    const v=T.MathUtils.lerp(y,sign*depth*sqrt(arc)-.1*u,b)
    const lip=.0017*sin(pi*Math.min(1,b*4))
    const hollow=.00175*Math.exp(-((b-.39)**2)/.012)
    const p=point(x,v,.0013+(lip-hollow+.0045*sin(pi*b))*arc-.024*b**3-.012*b*(1-arc))
    const edge=upper?0x171110:0x553a30
    const color=new T.Color(edge).lerp(new T.Color(0x231c1b),clip(b*9)).lerp(tone,clip(b*1.65))
    color.multiplyScalar(.92+.065*sin(87*u+2*sin(9*b))+.048*cos(147*u-7*b)-.23*hollow/.00175)
    if(u>.78&&b<.13)color.lerp(new T.Color(0x633e37),.43)
    return [p,color]
   })
   if(!upper)return skin
   // Each tapered ribbon shares the lid's morph weights. Merge them into
   // the same draw so blinking doesn't need per-frame buffer updates.
   const r=rand(871+mount*29+side)
   const count=low?19:48
   const patches=[skin]
   for(let i=0;i<count;i++){
    const u=-.91+1.63*(i+.75*r())/count
    const {arc,y}=margin(u,down)
    const length=(.005+.008*r())*arc
    const sweep=(u*.5-.26+.24*r())*length
    const pitch=.24+.29*r()
    const tint=new T.Color(mount===3?0x3a302a:0x1b1310).multiplyScalar(.55+r()*.75)
    patches.push(sheet(1,low?2:4,(a,b)=>{
     const p=point(u,y+.026,.0017)
     p.x+=sweep*b+(a-.5)*.00062*(1-.96*b)
     p.z+=side*length*b
     p.y+=length*(.21*b*b-(pitch+down*.43)*b)
     return [p,tint]
    }))
   }
   return mergeGeometries(patches)!
  }
  // Two short chords follow the curved globe more closely through a blink.
  const open=lid(0),poses=[lid(.5),lid(1)]
  for(const k of ['position','normal'] as const)open.morphAttributes[k]=poses.map(p=>p.getAttribute(k) as T.BufferAttribute)
  const skin=mesh(socket,open,soft(.81));lids.push(skin)
 }
 return (amount:number)=>{
  for(const lid of lids){
   const weights=lid.morphTargetInfluences!
   weights[0]=1-Math.abs(2*amount-1)
   weights[1]=Math.max(0,amount*2-1)
  }
 }
}
export function earUnit(parent:T.Group,side:number,low:boolean,mount=0){
 const pigment=grooming[mount]
 const ear=group(parent,1.067,2.021,.073*side)
 // A pointed, folded pinna. Back, inner cup and rim form a single skin.
 const n=low?16:24,rows=low?12:19
 const skin=sheet(n,rows,(a,b)=>{
  const w=(.038+.02*sin(pi*b))*Math.pow(1-b,.57)+.001
  const l=a*2*pi,q=cos(l),s=sin(l)
  const lip=Math.exp(-44*(q-.48)**2)
  const cup=Math.pow(Math.max(0,q),1.7)*Math.min(1,b*5)
  const u=w*(q-.89*cup+.195*lip-.063*cos(3*l)*(1-cup))
  const v=V(u+.018*b-.01*sin(b*pi),.191*b,w*1.04*s+side*.011*b)
  const col=new T.Color(pigment.ear).lerp(new T.Color(0x875342),cup*.77).lerp(new T.Color(pigment.rim),lip*.74)
  // A darker rim, shaded tip and warm centre
  // keep the back readable when seen between the reins.
  const back=Math.max(0,-q)
  col.lerp(new T.Color(pigment.rim),.48*back*sin(pi*b))
  col.multiplyScalar((.64+.37*sin(pi*b*.88))*(1-.58*b**5))
  return [v,col]
 })
 const normal=skin.attributes.normal
 for(let j=0;j<=rows;j++){
  const i=j*(n+1),a=V().fromBufferAttribute(normal,i).add(V().fromBufferAttribute(normal,i+n)).normalize()
  for(const k of [i,i+n])normal.setXYZ(k,a.x,a.y,a.z)
 }
 mesh(ear,skin,soft(.64))
 if(!low){
  const tuft=group(ear),r=rand(839)
  for(let i=0;i<21;i++){
   const z=(r()-.5)*.052,y=.023+r()*.072
   curve(tuft,i%4===1?pigment.rim:pigment.ear,[[.011,y,z],[.018,y+.012,z*.81],[.013,y+.034,z*.53]],.00072,3,3)
  }
  bake(tuft,true)
 }
 return ear
}
export function muzzle(parent:T.Group,details:T.Group,side:number,low:boolean){
 const nose=group(parent,1.512,1.566,.092*side)
 const bands=[.01,.46,.72,.87,1,1.17,1.37,1.61,1.76,1.8]
 const height=[.003,.006,.01,.017,.022,.02,.011,-.004,-.026,-.057]
 const shades=[0x0a0809,0x0c090b,0x120d0d,0x1c1414,0x382b28,0x483634,0x44332e,0x352829,0x312320,0x251e1d]
 const contour=sheet(low?16:36,bands.length-1,(a,b)=>{
  const j=Math.round(b*(bands.length-1)),l=a*2*pi
  const u=.037*bands[j]*cos(l),v=.0224*bands[j]*(1+.31*cos(l))*sin(l)
  const d=height[j]+.0028*cos(l*2)*sin(pi*b)
  const p=V(.48*u+.747*v+.48*d,-.87*u+.445*v+.16*d,side*(.037*u-.48*v+.854*d))
  return [p,new T.Color(shades[j]).multiplyScalar(1+.19*sin(l))]
 })
 mesh(nose,contour,soft(.52))
 const loc=(x:number,y:number,z:number)=>[x,y,z*side]
 curve(details,0x1b110f,[loc(1.382,1.515,.086),loc(1.417,1.485,.082),loc(1.466,1.47,.085),loc(1.507,1.453,.07),loc(1.537,1.443,.025),loc(1.539,1.443,0)],.004,18,5)
 if(!low){
  const r=rand(side===1?18:48)
  for(let i=0;i<21;i++){
   const x=1.45+r()*.068,y=1.486+r()*.031,z=.09-.36*(x-1.475)-.32*Math.abs(y-1.493)
   oval(details,0x241916,x,y,z*side,.0012,.0012,.0013)
   if(i%4===0)curve(details,0x483327,[loc(x,y,z),loc(x+.011,y-.007,z+.019),loc(x+.017,y-.017,z+.029)],.00043,4,3)
  }
 }
 return nose
}
