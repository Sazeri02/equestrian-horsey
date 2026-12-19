import {bearing} from './bearing'
import * as T from 'three'
import {bake,clip,group,loft,mesh,oval,V,withDetail,rand} from './mesh'

// All dimensions are in the local shoe frame. The centre of the bearing
// surface is the contact point in the WebAssembly state.
export function outline(fore:boolean){
 const {length,width,taper}=bearing(fore)
 const point=(t:number,inset=0,y=0)=>{
  const c=Math.cos(t),s=Math.sin(t)
  return V((length-inset)*c,y,(width-inset)*s*(1+taper*c))
 }
 return {length,width,point,toe:point(0),heels:[point(-2.61),point(2.61)]}
}
// Keratin ridges grow unevenly along the wall, then fade at the heel.
function striae(t:number,a:number){
 const wave=49*t+1.12*Math.sin(12*t+1.2*Math.cos(a))+.53*Math.sin(4*a+t)
 return Math.sin(wave)*(.51+.29*Math.cos(26*t+a)+.19*Math.sin(5*a))
}
function finishMap(rgba:Uint8Array,w:number,h:number){
 const map=new T.DataTexture(rgba,w,h)
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter;map.needsUpdate=true
 return map
}
// Fine vertical horn tubules cross much wider growth rings. Map the
// two quarters in opposite directions, meeting at the toe and heel.
// The first column is neutral for the sole, fasteners and fringe.
function growth(){
 const w=512,h=192,rgba=new Uint8Array(w*h*4)
 const r=rand(7181),pi=Math.PI
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const a=i*pi/w,t=j/h
  const rise=t+.03*Math.sin(3*a)+.012*Math.cos(6*a)+.007*Math.sin(11*a+5*t)
  const line=rise*52+.62*Math.sin(14*rise)
  const grain=a*263+1.57*Math.sin(22*a)+1.18*Math.sin(6*t+3*a)
  const fibre=.48*Math.sin(grain)+.35*Math.cos(grain*.63)+.17*Math.cos(58*a+3*t)
  const ring=.48*Math.sin(line)+.32*Math.sin(2*line+.2)+.2*Math.cos(3*line)
  const edge=clip(Math.min(i,w-1-i)/14)
  const k=4*(j*w+i)
  const tone=edge*(23*fibre+24*ring+9*(r()-.5))
  rgba[k]=rgba[k+1]=rgba[k+2]=Math.round(204+tone)
  rgba[k+3]=255
 }
 return finishMap(rgba,w,h)
}
const rings=growth()
const hornFinish=new T.MeshStandardMaterial({vertexColors:true,map:rings,bumpMap:rings,bumpScale:.00081,roughnessMap:rings,roughness:.81,color:new T.Color(1.25,1.25,1.25)})
// The shoe is creased along each branch to seat the nail heads. Keep
// the toe smooth. The two quarters share one small strip of worn iron.
const nails=[[.71,.032],[1.021,.029],[1.356,.025]]
function fullering(){
 const w=256,h=32,rgba=new Uint8Array(w*h*4)
 for(let i=0;i<w;i++){
  const t=2.61*(i+.5)/w,crease=clip((t-.28)*8)*clip((2.06-t)*6)
  const distance=Math.min(...nails.map(([a])=>Math.abs(t-a)))
  for(let j=0;j<h;j++){
   const u=(j+.5)/h,across=Math.abs(u-.44)
   const channel=crease*clip((.19-across)*18)
   const head=Math.max(distance/.041,across/.145)
   const rim=clip((1.42-head)*5),seat=clip((1-head)*6)
   const wear=.84+.12*clip((.25-u)*8)-.14*clip((u-.76)*5)
   const light=wear-.39*channel-.25*rim+.64*seat+.033*Math.sin(32*t+u)
   const k=4*(j*w+i)
   rgba[k]=rgba[k+1]=rgba[k+2]=Math.round(255*clip(light))
   rgba[k+3]=255
  }
 }
 return finishMap(rgba,w,h)
}
const iron=new T.MeshStandardMaterial({color:0x928c84,map:fullering(),roughness:.53,metalness:.64})

// From the bulbs to the apex, in millimetres. The frog has two low
// heels with a deep sulcus between them and a single softer point.
// Embed its upper edges in the cup while leaving the shoe load-bearing.
function frog(wall:T.Group){
 const rows=[
  [-76,14,15,2],[-69,21,6,4],[-58,24,5,7],[-46,26,5,8],
  [-32,24,5.5,6],[-20,21,6.5,3],[-6,18,7.5,1],[9,14,9,0],
  [21,10,10,0],[32,6,12,0],[41,2,18,0]
 ]
 const points:number[]=[],tones:number[]=[],faces:number[]=[],colour=new T.Color(0x504338)
 const n=12
 for(const [x,width,base,depth] of rows)for(let j=0;j<=n;j++){
  const u=2*j/n-1,groove=Math.exp(-((u/.235)**2))
  const y=base+depth*groove+14*u**4
  const shade=.94-.65*groove*depth/8-.62*u**4+.06*Math.sin(.23*x+u)
  const k=points.length/3
  points.push(x*.001,y*.001,width*u*.001)
  tones.push(colour.r*shade,colour.g*shade,colour.b*shade)
  if(k>n&&j)faces.push(k-n-2,k-1,k,k,k-n-1,k-n-2)
 }
 const g=new T.BufferGeometry()
 g.setIndex(faces)
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 g.computeVertexNormals();g.userData.preserveTint=true
 mesh(wall,g,0x504338)
}
export function hoof(root:T.Object3D,fore:boolean,sock:boolean,low:boolean){
 const groupFoot=group(root),wall=group(groupFoot)
 const {length:a,width:b,point}=outline(fore)
 const horn=sock?0x6d5141:0x372925
 // One sloping capsule up to the coronary band. Lower rings are
 // almost level. The top slopes down towards the two bulbs of the heel.
 const layers=[[.009,a,b,0],[.012,a+.0007,b+.0005,0]]
 const count=low?11:27
 for(let i=1;i<=count;i++){
  const t=i/count
  const top=clip((t-.7)/.3)
  const lip=.0013*Math.sin(Math.PI*top)
  layers.push([.012+.092*t,a+.0007-.028*t-.007*top*top+lip,
   b+.0005-.012*t-.006*top*top+lip,-.028*t])
 }
 layers.push([.106,0,0,-.028])
 const shell=withDetail(false,()=>loft(wall,horn,layers,low?36:96))
 const vertices=shell.geometry.getAttribute('position')
 // Keep the toe smooth even when compact scenery is active.
 const detail=vertices.count/layers.length
 const pad=(x:number)=>Math.exp(-x*x)
 for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i),h=vertices.getY(i),z=vertices.getZ(i)
  const t=clip((h-.012)/.092),angle=2*Math.PI*(i%detail)/detail
  if(i>=vertices.count-detail){vertices.setXYZ(i,-.028,.093,0);continue}
  const front=Math.cos(angle),back=clip(-front)
  const side=Math.sin(angle)
  const bulb=back*back*Math.sin(Math.PI*t)*pad((Math.abs(side)-.41)/.35)
  const heel=.009*bulb
  const rim=pad((t-.84)/.088)
  const ripple=(low?.00009:.00016)*striae(t,angle)*Math.sin(Math.PI*t)
  const slope=(1-front)*(.013*t+.002*rim)
  const line=.00089*t*(Math.sin(angle*8)+.5*Math.cos(angle*14))
  vertices.setXYZ(i,x+front*ripple-heel,h-slope+line,
   z*(1+(fore?.045:-.11)*front)+side*(ripple+heel))
 }
 shell.geometry.computeVertexNormals()
 // The split runs into the pastern rather than projecting out of the wall.
 for(const side of [-1,1]){
  const bulb=oval(wall,sock?0x665449:0x302622,-.059,.052,.022*side,.026,.033,.025)
  bulb.rotation.z=-.34
 }
 // Concave sole surrounds the frog. These structures sit above the shoe.
 // Share the outer profile with the wall, including the narrower
 // quarters of the hind feet. Fan out from the shallow central cup.
 const soleStart=wall.children.reduce((sum,o)=>sum+(o as T.Mesh).geometry.attributes.position.count,0)
 const underside=withDetail(false,()=>loft(wall,0x806d54,[
  [.021,0,0],[.020,a*.32,b*.32],[.016,a*.61,b*.61],
  [.011,a-.016,b-.016],[.009,a-.009,b-.009],[.009,a,b]
 ],detail))
 const sole=underside.geometry.attributes.position
 const groove=(x:number,z:number)=>Math.abs(z)-(.019-.25*x)
 const cleft=(x:number,z:number)=>pad(groove(x,z)/.007)*clip((.042-x)/.021)
 for(let i=0;i<sole.count;i++){
  const row=Math.floor(i/detail),j=i%detail
  const angle=j/detail*2*Math.PI
  const x=sole.getX(i),z=sole.getZ(i)*(1+(fore?.045:-.11)*Math.cos(angle))
  // The collateral grooves flank the frog. Two horn bars turn back
  // from the heels and stand proud of the sole alongside each groove.
  const bar=pad((groove(x,z)-.012)/.006)*clip(-x/.034)
  if(row===5)sole.setXYZ(i,vertices.getX(j),vertices.getY(j),vertices.getZ(j))
  else sole.setXYZ(i,x,sole.getY(i)+(row>0&&row<4?.003*cleft(x,z)-.002*bar:0),z)
 }
 underside.geometry.computeVertexNormals()
 frog(wall)
 // A flat clinch follows the horn at the exact surface triangle.
 // A point sampled from the underside misses the slope of the wall.
 const fasteners=wall.children.reduce((sum,o)=>sum+(o as T.Mesh).geometry.attributes.position.count,0)
 {
  const base=V(),toward=V(),up=V(),out=V(),rot=new T.Matrix4()
  for(const side of [-1,1])for(const [angle,h] of nails){
   const j=Math.round((1+side*angle/(Math.PI*2))*detail)%detail
   let i=detail+j
   while(vertices.getY(i+detail)<h)i+=detail
   base.fromBufferAttribute(vertices,i)
   up.fromBufferAttribute(vertices,i+detail).sub(base)
   base.addScaledVector(up,(h-base.y)/up.y)
   up.normalize()
   toward.fromBufferAttribute(vertices,i+1).sub(out.fromBufferAttribute(vertices,i-1))
   out.crossVectors(up,toward).normalize()
   toward.crossVectors(out,up)
   rot.makeBasis(out,up,toward)
   const clinch=low?[
    [0,.006,.0058,.0014,0x211915],
    [.00072,.0046,.0041,.0016,sock?0x887a66:0x736b5e]
   ]:[
    [0,.0057,.0054,.0013,0x211915],
    [.00072,.0046,.0041,.0016,sock?0x887a66:0x736b5e],
    [.00125,.0012,.0038,.0011,0xbba88f]
   ]
   for(const [rise,height,width,depth,col] of clinch){
    const at=base.clone().addScaledVector(out,rise)
    if(height<.002)at.addScaledVector(up,.00155)
    const stud=mesh(wall,new T.BoxGeometry(depth,height,width),col,at.x,at.y,at.z)
    stud.quaternion.setFromRotationMatrix(rot)
   }
  }
 }
 // Short, uneven tufts follow the sloping edge of the horn. Bend
 // over the lip from further up the pastern, tapering toward the heel.
 // Include them in the existing draw but keep them out of the dirt mask.
 const firstHair=wall.children.reduce((sum,o)=>sum+(o as T.Mesh).geometry.attributes.position.count,0)
 const rng=rand((fore?1113:1401)+(sock?31:0)),tufts=low?84:266
 const fringe=new T.BufferGeometry(),points:number[]=[],tones:number[]=[],hairIndex:number[]=[]
 const colour=new T.Color(sock?0xc4b8a5:0x1d1511)
 const normal=V(),across=V(),strand=V(),base=V(),dir=V()
 for(let i=0;i<tufts;i++){
  const u=(i+rng()*.83)*detail/tufts,j=Math.floor(u),v=u-j
  const at=(o:T.Vector3,row:number)=>{
   const start=detail*(layers.length-2-row)
   return o.fromBufferAttribute(vertices,start+j).lerp(dir.fromBufferAttribute(vertices,start+(j+1)%detail),v)
  }
  at(base,0)
  at(strand,low?1:3).sub(base).normalize()
  const a=u/detail*2*Math.PI,dx=Math.cos(a),dz=Math.sin(a)
  normal.set(dx,.38,dz).normalize()
  across.set(-dz,0,dx)
  const width=(low?.0038:.0018)*(.55+.73*rng()),length=.009+.009*rng()+.002*(1-dx)
  const slip=.003*dz+.0017*Math.sin(7*a)+.001*rng()
  const tint=(.62+.65*rng())*(sock?.52:1)
  function point(w:number,t:number,h:number,light:number){
   const vertex=base.clone().addScaledVector(normal,h).addScaledVector(across,w+t*slip).addScaledVector(strand,length*t)
   if(t===0)vertex.y+=rise
   vertex.toArray(points,points.length)
   colour.clone().multiplyScalar(tint*light).toArray(tones,tones.length)
  }
  // Angular direction cross downward tangent faces outwards.
  const rise=.005+.004*rng(),edge=.0021+.0013*rng(),k=points.length/3
  point(-width,0,-.0038,.55);point(width,0,-.0038,.63)
  point(-width*.77,.31,edge,.74);point(width*.77,.31,edge,.83)
  point(0,1,edge+.0007,1.04)
  hairIndex.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4)
 }
 fringe.setIndex(hairIndex)
 fringe.setAttribute('position',new T.Float32BufferAttribute(points,3))
 fringe.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 fringe.computeVertexNormals();fringe.userData.preserveTint=true
 mesh(wall,fringe,horn)
 bake(wall,true)
 const capsule=wall.children[0] as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
 capsule.name='Hoof wall'
 capsule.userData.shellVertices=vertices.count-detail
 capsule.userData.fasteners=fasteners
 capsule.userData.firstHair=firstHair
 capsule.userData.soleStart=soleStart
 capsule.material=hornFinish
 const geometryWall=capsule.geometry
 const pigment=geometryWall.getAttribute('color'),xyz=geometryWall.getAttribute('position')
 const uv=new T.BufferAttribute(new Float32Array(xyz.count*2),2)
 geometryWall.setAttribute('uv',uv)
 for(let i=0;i<firstHair;i++){
  const h=xyz.getY(i),angle=Math.atan2(xyz.getZ(i),xyz.getX(i)+.3*h)
  let light=.76+Math.min(.31,h*4)+.065*Math.sin(21*angle)+.043*Math.cos(43*angle+24*h)
  if(i<vertices.count){
   const t=clip((Math.floor(i/detail)-1)/count)
   const a=i%detail/detail*2*Math.PI
   uv.setXY(i,1-Math.abs(a/Math.PI-1),.018+.967*t)
   const grain=low?.095*Math.sin(13*a+2*t)+.067*Math.cos(9*a-1.7*t):.12*Math.sin(33*a+2*t)+.084*Math.cos(45*a-1.7*t)
   const ring=.038*striae(t,a)
   const seam=t-.897-.019*Math.sin(7*a)-.012*Math.sin(15*a)
   const band=.22*pad(seam/.069)-.24*clip((seam-.028)/.074)
   const arc=t+.026*Math.sin(a*3)+.013*Math.cos(a*5)
   const growth=.043*Math.sin(arc*38)+.022*Math.sin(arc*81+Math.sin(a*8))
   const dust=.35*clip((.032-h)*45)*(.6+.4*Math.cos(9*a))
   light+=grain+ring+band+growth+dust-.30*pad((t-.99)/.08)
  }
  if(i>=soleStart&&i<soleStart+sole.count){
   light*=1.15-.44*clip((h-.012)/.009)-.42*cleft(xyz.getX(i),xyz.getZ(i))
  }
  pigment.setXYZ(i,pigment.getX(i)*light,pigment.getY(i)*light,pigment.getZ(i)*light)
 }
 // An open U with a flat bearing surface and a bevel along each edge.
 const positions:number[]=[],indices:number[]=[],shoeUV:number[]=[],n=low?18:40
 const ring=[[.001,.002],[.003,0],[.015,0],[.017,.002],[.017,.009],[.001,.01]]
 for(let j=0;j<=n;j++){
  const t=-2.61+5.22*j/n
  for(const [inset,y] of ring){
   positions.push(...point(t,inset,y).toArray())
   shoeUV.push(Math.abs(t)/2.61,(inset-.001)/.016)
  }
  for(let k=0;j>0&&k<6;k++){
   const p=j*6+k,q=j*6+(k+1)%6
   indices.push(p-6,p,q,q,q-6,p-6)
  }
 }
 for(let j=1;j<5;j++)indices.push(0,j,j+1,n*6,n*6+j+1,n*6+j)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setIndex(indices)
 geometry.setAttribute('uv',new T.Float32BufferAttribute(shoeUV,2))
 geometry.computeVertexNormals()
 mesh(groupFoot,geometry,iron)
 return groupFoot
}

// The forward bearing edge is 3 mm inside the toe wall on both meshes.
// The simulation retains its flat support anchor. Roll the distal chain
// around the same point in the terrain plane, then give way to free flexion.
export const bearingToe=.078
export function heelRoll(x:number,flex:number,speed:number){
 if(x>=.56||speed<=6.6||flex>=.79)return 0
 const smooth=(n:number)=>{const u=Math.min(1,Math.max(0,n));return u*u*(3-2*u)}
 return .57*smooth((speed-6.6)/2.2)*smooth((.56-x)/.64)*smooth((.79-flex)/.76)
}
export function breakover(sole:T.Matrix4,x:number,flex:number,speed:number){
 const angle=heelRoll(x,flex,speed)
 if(!angle)return
 const c=Math.cos(angle),s=Math.sin(angle)
 const m=new T.Matrix4().makeRotationZ(-angle)
 m.setPosition(bearingToe*(1-c),bearingToe*s,0)
 sole.multiply(m)
}
