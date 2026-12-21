import * as T from 'three'
import {bend,breeze} from './borders'
import {noise} from './weather'
import {mesh,rand} from './mesh'
import type {Course,Gate} from '../content/courses'

// A repeatable 82 cm field of fractured limestone. The fine pits share
// a height and colour map so the dark seams also catch raking light.
let grain:Uint8Array<ArrayBuffer>|undefined
function limestone(){
 const size=256
 if(!grain){
  const pixels=new Uint8Array(size*size*4)
  const coarse=noise(90217,8,8),mid=noise(614,32,32),fine=noise(8322,128,128)
  const pore=rand(117)
  for(let j=0,i=0;j<size;j++)for(let k=0;k<size;k++){
   const u=k/size,v=j/size
   const patch=coarse(8*u,8*v),grit=fine(128*u,128*v)
   const chip=mid(32*u,32*v),speck=pore()-.5
   const split=Math.abs(coarse(8*v+chip*.48,8*u+grit*.21+3.7))
   const seam=Math.max(0,1-split*15)
   const value=.77+.42*patch+.48*chip+.46*grit+.30*speck-.43*seam
   const lum=Math.round(255*Math.min(1,Math.max(.16,value)))
   pixels[i++]=lum;pixels[i++]=lum;pixels[i++]=lum;pixels[i++]=255
  }
  // Untextured vertices share one white texel at the middle of the map.
  for(let y=127;y<=128;y++)pixels.fill(255,4*(size*y+127),4*(size*y+129))
  grain=pixels
 }
 const map=new T.DataTexture(grain,size,size)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.anisotropy=4
 map.name='Fractured limestone'
 map.needsUpdate=true
 return map
}

// Place stones only on the long sides. Leave the white takeoff and
// landing strips, measuring flags and the entire riding width visible.
export function banks(local:T.Group,c:Course,g:Gate,low:boolean){
 const site=c.circuit?.site??0
 const r=rand(9496+site*47+g.num)
 const pos:number[]=[],rgb:number[]=[],index:number[]=[]
 const pigment=new T.Color()
 function point(x:number,y:number,z:number,colour:number,shade:number){
  pos.push(x,y,z)
  pigment.setHex(colour).multiplyScalar(shade).toArray(rgb,rgb.length)
  return pos.length/3-1
 }
 // Several kinds of limestone, with a darker waterline and a chalky
 // fracture on the upper face. Each ring shares the outline below.
 const stone=[0x907865,0xbda696,0x908886,0xbebbb2,0x756f6d,0xd0bea5]
 const tufts:number[][]=[]
 const tau=2*Math.PI,w=g.w/2
 for(const side of [-1,1]){
  for(let row=0;row<2;row++){
   const count=Math.ceil(g.l/(row?.34:.44))
   for(let j=0;j<count;j++){
    const k=Math.floor(r()*stone.length)
    const x=side*(w+.271+row*.296+.068*(r()-.5)),z=-(j+.5+.28*(r()-.5))*g.l/count
    const depth=g.l/count*(.55+.23*r()),width=.124+r()*.102
    const height=.153+.231*r()+.094*row
    const steps=low?6:9,angle=r()*tau,light=.77+.32*r()
    const n=pos.length/3
    if(row&&j%3!==1)tufts.push([side*(w+.413),height*.65,z])
    for(let i=0;i<steps;i++){
     const a=angle+tau*i/steps,dx=width*Math.cos(a),dz=depth*Math.sin(a)
     const rim=.56+.42*r(),b=light*(.58+.72*r())
     point(x+dx*.92,-.011,z+dz*.89,0x525559,b*.16)
     point(x+dx,.08+r()*.041,z+dz,0x655f5a,b*.52)
     point(x+dx*rim,height*(.61+.36*r()),z+dz*rim,stone[k],b*.93)
     const m=n+3*i,l=n+3*((i+1)%steps)
     index.push(m,m+1,l,l,m+1,l+1,m+1,m+2,l+1,l+1,m+2,l+2,n+steps*3,l+2,m+2)
    }
    point(x,height,z,stone[k],light*1.23)
   }
  }
 }
 // Duplicate the ridge edges for distinct fracture planes. Retain
 // the softer normals on the palm stems and folded leaves.
 const faces=index.splice(0)
 const coords=pos.splice(0),tints=rgb.splice(0)
 for(const id of faces){
  index.push(index.length)
  pos.push(coords[id*3],coords[id*3+1],coords[id*3+2])
  rgb.push(tints[id*3],tints[id*3+1],tints[id*3+2])
 }
 const stoneVertices=pos.length/3
 // Carry the pool liner under the stones at the long edges. Its top
 // sits just below the water surface. End inside the two white boards.
 const lip=rand(999+site)
 const segments=Math.ceil(g.l/.16)
 for(const side of [-1,1]){
  for(let j=0;j<=segments;j++){
   const z=-.012-(g.l-.024)*j/segments,x=side*(w+.001)
   const b=point(x,.001,z,0x263530,.34)
   point(x,.064,z,0x34565b,.71+.29*lip())
   point(x+side*(.18+.096*lip()),.046+.018*lip(),z,0x293939,.44+.36*lip())
   point(x+side*.44,.002,z,0x352d25,.42)
   if(j)for(let k=b;k<b+3;k++){
    if(side===1)index.push(k-4,k,k-3,k-3,k,k+1)
    else index.push(k-4,k-3,k,k-3,k+1,k)
   }
  }
 }
 const liningEnd=pos.length/3
 // Low clumps in the crack between the rows, safely behind the flags.
 // Leave the palms on their original independent random stream.
 const leaf=rand(114+site*91+g.num)
 for(const [x,y,z] of tufts){
  const count=low?12:26
  for(let i=0;i<count;i++){
   const a=2.4*i+z,dx=Math.cos(a),dz=Math.sin(a)
   const span=.052+.15*leaf(),rise=.093+.163*leaf()
   const width=.006+.010*leaf(),top=Math.min(y+rise,.473)
   const tone=[0x5c722e,0x324f24,0x789342,0x7f8535][i%4]
   const b=point(x,.053,z,tone,.18)
   const u=x+span*dx*.46,v=z+span*dz*.46
   const curl=.057*leaf()
   const upper=top-.086*leaf()
   point(u-width*dz,top*.79,v+width*dx,tone,.94)
   point(u+width*dz,top*.77,v-width*dx,tone,.66)
   const m=x+span*dx*.77,n=z+span*dz*.77
   point(m-width*.72*dz,top,n+width*.72*dx,tone,1.24)
   point(m+width*.72*dz,top-.008,n-width*.72*dx,tone,.83)
   point(x+dx*(span+curl),upper,z+dz*(span+curl),tone,1.04)
   index.push(b,b+1,b+2,b+2,b+1,b+3,b+2,b+3,b+4,b+4,b+3,b+5)
  }
 }
 // Alternate sprays of broad, arching leaves with the fine upright
 // clumps. Sink them between the outer rocks and the palm roots.
 const bed=rand(5873+site*91+g.num)
 const bedStart=pos.length/3
 for(const [x,,z] of tufts){
  const center=x+Math.sign(x)*(.248+.117*bed())
  const height=.356+.119*bed()
  const count=low?10:17
  for(let i=0;i<count;i++){
   const a=i*2.4+z,dx=Math.cos(a),dz=Math.sin(a)
   const span=.117+.166*bed(),wide=.023+.019*bed()
   const y=height*(.83+.17*bed())
   const tone=[0x597725,0x788e31,0x465e1e,0x95a448,0x355822][i%5]
   const blade=(d:number,u:number,h:number,shade:number)=>
    point(center+dx*d-dz*u,h,z+dz*d+dx*u,tone,shade)
   const b=blade(0,0,.016,.18)
   blade(.31*span,-wide,.88*y,.57)
   blade(.39*span,0,y,1.28)
   blade(.31*span,wide,.91*y,.77)
   blade(span,0,y-.036-.157*bed(),1.09)
   index.push(b,b+1,b+2,b,b+2,b+3,b+1,b+4,b+2,b+2,b+4,b+3)
  }
 }
 const bedEnd=pos.length/3
 const rocks=index.length
 const flex:number[]=[],lift:number[]=[],lag:number[]=[]
 const [ax,az]=g.d
 const phase=.29*(g.p[0]+ax*g.l*.5)-.47*(g.p[1]+az*g.l*.5)
 // Stems use a longer grain than the fracture planes. Project each
 // in two dimensions without a cylindrical seam at the back.
 const trunks:number[][]=[]
 const fibre=rand(8007+g.num)
 // In Athens the crowns sit outside the water, in two pairs. Leave
 // space near crossing routes and reject trees beyond the boards.
 if(!site)for(const side of [-1,1])for(const end of [0,1]){
  const x=side*(w+.95),z=end?-.45:-g.l+.43
  const [a,b]=g.d,X=g.p[0]+b*x-a*z,v=g.p[1]-a*x-b*z
  if(Math.abs(X)>43.8||Math.abs(v)>58.8||c.route.some(p=>Math.hypot(p[0]-X,p[1]-v)<2.41))continue
  // Derive each crown independently. Changing the leaflet count on a
  // compact device must not change the next palm's position or height.
  const id=17703*g.num+1779*side+5023*end
  const shape=rand(id*311)
  const h=1.42+.49*shape()+.26*(1-end),start=pos.length/3
  const direction=shape()-.5
  const sections=low?9:21,steps=low?7:11
  for(let i=0;i<=sections;i++){
   const t=i/sections
   for(let j=0;j<steps;j++){
    const a=tau*(j+.46*(i%2))/steps,R=(.118-.053*t+.019*(i%2))*(.94+.18*r())
    const n=point(x+R*Math.cos(a),t*h,z+R*Math.sin(a),i%2?0x896438:0x64412b,.48+.69*r())
    const m=start+i*steps+(j+1)%steps
    if(i)index.push(n-steps,n,m,m,m-steps,n-steps)
   }
  }
  // Old sheaths overlap in skewed courses. The lower diamonds
  // weather to grey. Cuts near the crown retain a long split heel.
  const rows=low?13:18
  const phase0=shape()*tau
  for(let i=0;i<rows;i++)for(let j=0;j<6;j++){
   const t=(i+.57+.21*fibre())/rows
   const a=phase0+tau*(j+i*.46+.13*fibre())/6
   const radius=.118-.053*t,dx=Math.cos(a),dz=Math.sin(a)
   const wide=radius*(.54+.19*fibre()),length=h/rows
   const cut=.013+.016*fibre()+.036*t**9
   const base=[0x765137,0x937658,0x93735b,0x604535][Math.floor(fibre()*4)]
   const light=(.67+.59*fibre())*(1-.65*t**8)
   const scar=(u:number,v:number,d:number,col:number,shade:number)=>
    point(x+dx*(radius+d)-dz*u,h*t+length*v,z+dz*(radius+d)+dx*u,col,shade*light)
   const n=scar(0,-.53,-.006,base,.29)
   scar(-wide,.03,-.001,base,.54)
   scar(wide,.14,-.001,base,.77)
   scar(.009,.39,cut,0xcaa578,1.13)
   scar(-.003,.58,.005,base,.31)
   index.push(n,n+3,n+1,n,n+2,n+3,n+1,n+3,n+4,n+4,n+3,n+2)
  }
  // Partly shed sheaths leave loose, straw-coloured fibres. Group
  // the strands at old cuts. Let dry ends split away from the trunk.
  const shed=rand(39*id)
  for(let i=0;i<(low?9:23);i++){
   const a=phase0+i*2.4+.2*shed(),dx=Math.cos(a),dz=Math.sin(a)
   const y=h-.04-.22*shed(),curl=.035+.054*shed()
   for(let j=0;j<(low?2:3);j++){
    const span=.093+.185*shed()
    const strand=(u:number,q:number,s:number)=>{
     const d=.067+curl*q+.055*q*(1-q)
     return point(x+dx*d-dz*u,y-q*span,z+dz*d+dx*u,j%2?0xad8552:0x86613c,s)
    }
    const t=.015*(j-1),end=t+.087*(shed()-.5)
    const k=strand(t,0,.36)
    strand(t-.007,.51,.94)
    strand(t+.007,.49,.64)
    strand(end,1,1.26)
    index.push(k,k+1,k+2,k+2,k+1,k+3)
   }
  }
  trunks.push([start,pos.length/3])
  // Palmate leaflets spread from the end of the petiole. New spears
  // hold close to the crown. The older, open fans arch downward and
  // carry dry strands through the shaded lower part of the canopy.
  const fronds=18,fingers=low?8:17
  for(let i=0;i<fronds;i++){
   const seed=rand(7832+id*51+791*i),bark=rand(81*id+97*i)
   const a=phase0+i*2.4+seed()*.26,t=i/fronds,dx=Math.cos(a),dz=Math.sin(a)
   const length=.56+.15*seed()-.19*t,rise=.84*t-.071+.22*(seed()-.5),drop=.33-.21*t
   const spread=.221+.096*seed()-.13*t**4
   const twist=.31*Math.sin(3.3*a)+.25*(bark()-.5)
   const dry=t<.16&&i%2
   const green=dry?0x86613c:[0x466430,0x718349,0x385929,0x859849][i%4]
   const fan=(u:number,d:number,delta:number,shade:number,col=green)=>{
    const reach=length*d
    const id=pos.length/3
    const roll=.29*X-.47*v-phase+a*.74+u*2.8-d*.62
    const tip=Math.max(0,d-.46)
    flex[id]=.043*d*d*(1-.21*t+.07*Math.cos(a))
    lift[id]=.038*tip*tip*Math.sin(roll)
    lag[id]=.038*tip*tip*Math.cos(roll)
    return point(x+dx*reach-dz*u,Math.max(.76,h+d*(rise+.43)-d*d*(drop+.27)+delta+u*twist),z+dz*reach+dx*u,col,shade)
   }
   const petiole=fan(-.013,0,-.031,.37)
   fan(.013,0,-.031,.44)
   fan(-.009,.36,0,.69)
   fan(.009,.36,0,.85)
   index.push(petiole,petiole+2,petiole+1,petiole+1,petiole+2,petiole+3)
   const pivot=fan(0,.35,0,.46)
   for(let j=0;j<fingers;j++){
    const u=2*(j+.5)/fingers-1,span=spread*u
    const d=1-.18*u*u-.065*bark()
    const strength=(.58+.36*t)*(.76+.57*seed())
    const curl=.066+.18*bark()**2+.084*(1-t),shred=bark()<.13
    const roll=.019*(seed()-.5),sideways=.037*(bark()-.5)
    const end=d+.155+.073*seed()-(shred?.14:0)
    // Successive stations narrow, roll around the vein and then
    // separate. A few torn, sun-bleached tips break the outer arc.
    const blade=(q:number,width:number,shade:number,edge:number)=>{
     const s=span*(1.31*q-.12*q*q)+q*q*sideways
     const y=-q*q*q*curl+.018*Math.sin(q*3.14)-.029*u*u*q
     const w=spread*width/fingers
     const along=.35+q*(end-.35)
     const twist=q*(roll+.01*edge)
     const col=q>.84&&(shred||dry)?0xad8c51:green
     fan(s-w,along,y-twist,shade*.77*strength,col)
     fan(s+w,along,y+twist,shade*1.12*strength,col)
    }
    const n=pos.length/3
    blade(.39,.48,.83,1)
    blade(.68,.67,1.08,-1)
    blade(.88,.45,.99,-.5)
    fan(1.19*span+sideways,end,-curl-.029*u*u,strength*.87,shred||dry?0xba955f:green)
    index.push(pivot,n,n+1,n,n+2,n+1,n+1,n+2,n+3,n+2,n+4,n+3,n+3,n+4,n+5,n+4,n+6,n+5)
   }
  }
  for(let j=start*3;j<pos.length;j+=3){
   const q=Math.min(1,pos[j+1]/h)
   pos[j]+=side*.053*q*q
   pos[j+2]+=.085*direction*q*q
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(index);geo.computeVertexNormals()
 if(flex.length){
  const keys=Array.from({length:4},()=>new T.BufferAttribute(new Float32Array(pos.length),3))
  for(let i=stoneVertices;i<flex.length;i++)if(flex[i]){
   const gap=Math.abs(pos[3*i])-w
   const travel=Math.min(flex[i],gap*.76)
   keys[0].setX(i,travel);keys[1].setZ(i,travel)
   keys[2].setY(i,lift[i]);keys[3].setY(i,lag[i])
  }
  geo.morphTargetsRelative=true
  geo.morphAttributes.position=keys
 }
 // Project each broken face along its dominant normal. The duplicated
 // corners allow different orientations on adjoining fractures.
 const uv=new Float32Array(pos.length/3*2).fill(.5),normal=geo.attributes.normal
 for(let i=0;i<stoneVertices;i++){
  const nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i)),nz=Math.abs(normal.getZ(i))
  const x=pos[3*i],y=pos[3*i+1],z=pos[3*i+2]
  uv[2*i]=(nx>nz?z:x)/.82
  uv[2*i+1]=(ny>Math.max(nx,nz)?(nx>nz?x:z):y)/.82
 }
 for(const [start,end] of trunks)for(let i=start;i<end;i++){
  const x=pos[3*i],y=pos[3*i+1],z=pos[3*i+2]
  uv[2*i]=(x-.63*z+.035*y)/.265
  uv[2*i+1]=(y+.29*z)/.76
 }
 geo.userData.trunks=trunks
 geo.userData.bed=[bedStart,bedEnd]
 geo.setAttribute('uv',new T.BufferAttribute(uv,2))
 geo.userData.stoneVertices=stoneVertices
 geo.userData.liningEnd=liningEnd
 const map=limestone()
 const o=mesh(local,geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92,map,
  bumpMap:low?null:map,bumpScale:.0048}))
 o.name='Water banks'
 const rotation=-Math.atan2(ax,az)
 return (side:boolean,tick=0)=>{
  geo.setDrawRange(0,side?rocks:Infinity)
  const weights=o.morphTargetInfluences
  if(weights&&!side){
   const t=tick/120
   bend(weights,breeze(t),phase,rotation)
   weights[3]=.66*Math.cos(phase-6.1*t)+.33*Math.cos(.7*phase-8.8*t)
  }
 }
}
