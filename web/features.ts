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
export function eyeUnit(parent:T.Group,side:number,low:boolean){
 const socket=group(parent,1.252,1.9,.115*side)
 socket.rotation.y=.28*side
 socket.scale.set(.86,.87,1)
 const n=low?14:32
 const point=(x:number,y:number,d=0)=>V(x*.042,y*.027,side*(.026-.017*x*x-.012*y*y+d))
 const lens=sheet(n,low?6:16,(a,b)=>{
  const x=a*2-1,y=(b*2-1)*Math.sqrt(Math.max(.0001,1-x*x))*.88
  return [point(x,y),new T.Color(.9,.9,.9)]
 })
 const uv=lens.getAttribute('uv'),pos=lens.getAttribute('position')
 for(let k=0;k<uv.count;k++)uv.setXY(k,.5+pos.getX(k)/.084,.5+pos.getY(k)/.061)
 const cornea=new T.MeshPhysicalMaterial({map:iris,roughness:.127,clearcoat:1,clearcoatRoughness:.086,side:T.DoubleSide})
 // Corneal sky and horizon reflection move with the view direction. The
 // upper lid darkens the top of the iris, including as it closes.
 cornea.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 direction=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float upwards=smoothstep(.03,.24,direction.y)*(1.-smoothstep(.33,.83,direction.y));
   float glint=pow(max(0.,dot(direction,normalize(vec3(.43,.63,.67)))),80.);
   outgoingLight+=vec3(.035,.057,.078)*upwards*upwards+vec3(.8,.87,.82)*glint*glint;
   #include <opaque_fragment>
  `)
 }
 const globe=mesh(socket,lens,cornea);globe.castShadow=false
 const lids=[] as T.Mesh[]
 for(const top of [1,-1]){
  function lid(down:number){
   return sheet(n,8,(a,b)=>{
    const x=(2*a-1)*(1.01+.19*b),arc=sqrt(Math.max(0,1-(2*a-1)**2))
    const radius=arc*(top===1?.73:-.60)
    const closed=-.17*arc
    const moving=radius*(1-down)+closed*down
    const y=(moving*(1-b)+top*1.49*b*arc)+.052*x
    const wet=b<.125
    const edge=top>0?0x2c1c17:0x271919
    const color=new T.Color(wet?top>0?0x130e0d:0x866353:edge).lerp(new T.Color(0x492818),b*.48)
    const v=point(x,y,.0015+.0052*sin(pi*b)*arc-.029*b**4)
    return [v,color]
   })
  }
  const open=lid(0),closed=lid(1)
  open.morphAttributes.position=[closed.getAttribute('position') as T.BufferAttribute]
  open.morphAttributes.normal=[closed.getAttribute('normal') as T.BufferAttribute]
  const skin=mesh(socket,open,soft(.44));lids.push(skin)
 }
 return (amount:number)=>{for(const lid of lids)lid.morphTargetInfluences![0]=amount}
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
