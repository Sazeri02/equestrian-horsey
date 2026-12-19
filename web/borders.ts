import * as T from 'three'
import {mesh,rand} from './mesh'
import {tub} from './picket'
import {stops} from '../content/circuit'
import type {Course} from '../content/courses'

// Evaluate the wind at a fixed position in arena space. Both the
// planters and the palms at the water use the same replay clock.
export function breeze(t:number){
 return {t,yaw:1.01+.15*Math.sin(1.51*t),gust:.51+.25*Math.sin(1.92*t)+.09*Math.cos(2.3*t)}
}
export function bend(weights:number[],{t,yaw,gust}:ReturnType<typeof breeze>,phase:number,rotation:number){
 const d=gust+.115*Math.sin(phase-3.61*t)+.044*Math.cos(phase+5.1*t)
 const angle=yaw+rotation+.162*Math.sin(phase-2.43*t)
 weights[0]=d*Math.cos(angle)
 weights[1]=d*Math.sin(angle)
 weights[2]=.66*Math.sin(phase-6.1*t)+.33*Math.sin(.7*phase-8.8*t)
}

// Mounded annuals around a small palm. One shared indexed planting per
// colour family. Curl the leaves and turn each floret towards the light.
export function borders(sc:T.Scene,c:Course,low:boolean){
 const room=stops[c.circuit?.site??0].scene
 const open=room!=='glass'&&room!=='hall'
 const sets=new Map<number,T.BufferGeometry>()
 const distant=new Map<T.BufferGeometry,T.BufferGeometry>()
 const surface=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91})
 function bed(k:number){
  if(sets.has(k))return sets.get(k)!
  const r=rand(1243+k),v:number[]=[],rgb:number[]=[],ix:number[]=[]
  const vertex=(x:number,y:number,z:number,color:number,b:number)=>{
   v.push(x,y,z);rgb.push(...new T.Color(color).multiplyScalar(b).toArray())
   return v.length/3-1
  }
  const tau=2*Math.PI
  const timber=k===3?tub(vertex,ix,low):undefined
  if(!timber)for(let j=0;j<=7;j++)for(let i=0;i<=32;i++){
   const a=i*tau/32,t=j/7,rad=1.15*Math.cos(t*1.53)
   const n=vertex(rad*Math.cos(a),.015+.34*Math.sin(t*1.53),rad*Math.sin(a),j<2?0x29371a:0x506129,.68+.35*r())
   if(i&&j)ix.push(n-34,n-1,n,n,n-33,n-34)
  }
  // The centre rib rises out of the bed and arches down as the frond
  // matures. Alternate tapering leaflets along it at staggered heights.
  // Keep the soil and the blooms fixed. Relative shape keys let every
  // copy of a bed flex independently without rebuilding its geometry.
  const start=v.length/3,fixed=ix.length
  const flex:number[]=[],flutter:number[]=[]
  const leaves=low?14:21,pairs=low?8:12
  for(let i=0;i<leaves;i++){
   // The long outer leaves lean towards one side. The younger spears
   // reach up through the crown, exposing lighter yellow-green blades.
   const a=i*2.4+.23*r(),h=i/leaves,d=Math.cos(a),e=Math.sin(a)
   const L=.818-.48*h+.105*r()+.071*d,curve=.098*Math.sin(2*a+.72)
   const rise=.17*Math.cos(a-.36)+.09*Math.sin(3*a+1.6)
   const color=(h>.72?[0x73953b,0x8e9e42,0x659045,0x869333]:
    [0x295830,0x667a32,0x3c6d2d,0x768837])[(i+k)%4]
   const stem=(t:number)=>(timber
    ?.942+t*(1.42+.17*h)-t*t*(1.64-.7*h)
    :.29+t*(2.13+.45*h)-t*t*(1.91-.66*h))+rise*t*(1-.64*t)
   const arc=(t:number)=>.044+L*t*(.43+.57*t)
   const point=(t:number,w:number,drop:number,b:number,col=color)=>{
    const l=arc(t),bend=w+curve*t*t
    const load=(.62+.38*h)*t*t
    flex.push(load)
    flutter.push(load*(.004*Math.sin(3*a+1.8*t)+w*.074))
    return vertex(d*l-e*bend,stem(t)-drop,e*l+d*bend,col,b)
   }
   for(let j=0;j<=pairs;j++){
    const t=.045+.955*j/pairs,w=.012-.009*t
    const n=point(t,w,0,.74,0x708333)
    point(t,-w,0,.89,0x9da34a)
    if(j)ix.push(n-2,n-1,n,n,n-1,n+1)
   }
   for(let j=0;j<pairs;j++)for(const side of [-1,1]){
    const t=.113+.842*(j+(side>0?.41:0)+.21*(r()-.5))/pairs
    const reach=(.093+.202*Math.sin(t*3.13))*(.74+.38*r())*(1-.18*h)
    const w=reach*side,shift=(.076+.093*r())*(1-.47*t)
    const tip=Math.min(1.059,t+shift)
    const b=(.62+.71*t)*(.78+.36*r()),drop=reach*(.25+.64*r())
    const width=(.41+.33*r())/pairs
    // Stagger the tips and turn the last third of each blade down.
    const n=point(t,0,0,b*.57)
    point(t+shift*.28-width*.53,w*.35,drop*.07+.006,b*.77)
    point(t+shift*.33+width*.55,w*.39,drop*.04-.008,b*1.12)
    point(t+shift*.72-width*.23,w*.76,drop*.46,b*.96)
    point(tip,w,drop,b*1.39)
    if(side>0)ix.push(n,n+1,n+2,n+2,n+1,n+3,n+2,n+3,n+4)
    else ix.push(n,n+2,n+1,n+2,n+3,n+1,n+2,n+4,n+3)
   }
  }
  const fronds=ix.splice(fixed)
  if(timber)fronds.push(...timber.trunk)
  // Domed beds of grouped annuals. Build a skirt of trailing foliage
  // below the blooms, then cup the petal edges around the pollen centre.
  for(let i=0;i<(timber?0:low?54:100);i++){
   const a=i*2.39996,dx=Math.cos(a),dz=Math.sin(a),rad=1.055+.036*r()
   const h=.11+.13*r(),x=rad*dx,z=rad*dz
   const n=vertex(x-.065*dx,h,z-.065*dz,0x384b24,.74)
   vertex(x-.068*dz,h+.014,z+.068*dx,0x627a37,.87)
   vertex(x+.108*dx,h-.09,z+.108*dz,0x4f682c,.45)
   vertex(x+.068*dz,h-.017,z-.068*dx,0x405626,.92)
   ix.push(n,n+1,n+2,n+2,n+3,n)
  }
  // Petals overlap in little drifts. The outer heads lean away from
  // the centre, exposing a mix of side profiles and open faces.
  const flowers=timber?0:low?186:327
  const palette=[
   [0xffe6a1,0xfbc749,0xc779aa,0x8e5088],
   [0xf9b644,0xffe5bb,0xcd364e,0xad284c],
   [0xef844a,0xe34a23,0xf9f5e9,0xffd1bd]
  ][k]
  const far=timber?.far??ix.slice()
  for(let i=0;i<flowers;i++){
   const a=i*2.39996+.103*r(),rad=Math.sqrt(.04+.95*(i+r())/flowers)
   const x=rad*1.09*Math.cos(a),z=rad*1.09*Math.sin(a)
   const drift=.6*Math.cos(11*x+7*z)+.4*Math.sin(14*z-3*x)
   const y=.103+.352*Math.sqrt(1-rad*rad)+.077*r()+.021*drift
   const col=palette[(rad>.78+.11*drift?2:0)+Number(drift+.56*r()>.48)]
   const b=.72+.49*r(),sz=(low?.082:.066)*(.72+.58*r())
   const petals=low?5:6,turn=a+1.05*(r()-.5),tilt=.17+.91*rad**3+.35*(r()-.5)
   // A pair of leaves fills the gap between each flower and the bed.
   // Embed the stem end inside the mound, curl the outer leaf down.
   for(const side of [-1,1]){
    const q=a+side*(.54+.83*r()),dx=Math.cos(q),dz=Math.sin(q)
    const out=.076+.053*r(),w=out*.41
    const depth=.036+.043*r(),fall=.031+.082*rad**3
    const green=side>0?0x4d6d2c:0x647e36
    const base=vertex(x-.049*Math.cos(a),Math.max(.012,y-.168),z-.049*Math.sin(a),0x2b391b,.56)
    vertex(x-w*dz,y-depth,z+w*dx,green,.66)
    vertex(x+out*dx,y-fall,z+out*dz,green,1.22)
    vertex(x+w*dz,y-depth-.018,z-w*dx,green,.86)
    ix.push(base,base+1,base+2,base+2,base+3,base)
   }
   const n=vertex(x,y+.003,z,0xb7641a,b)
   // The projected blossom is below two pixels. Join the outer
   // rims into a single coloured head with the same tilt and centre.
   // Keep one supporting leaf and the entire wind-driven palm.
   far.push(n-8,n-7,n-6)
   const tip=(j:number)=>n+2+j*4
   for(let j=2;j<petals;j++)far.push(tip(0),tip(j),tip(j-1))
   for(let j=0;j<petals;j++){
    const q=a+tau*j/petals,R=sz*(.82+.25*r())
    // Four points make a petal with a short rounded outer rim.
    for(const offset of [-.5,-.25,.25,.5]){
     const phi=q+offset*tau/petals,radius=R*(Math.abs(offset)>.3?.38:1)
     const lift=radius*(.29-tilt*Math.cos(phi-turn))+.011*r()
     vertex(x+radius*Math.cos(phi),y+lift,z+radius*Math.sin(phi),col,b*(radius<R?.74:1.17))
    }
    const p=n+1+j*4
    ix.push(n,p+1,p,n,p+2,p+1,n,p+3,p+2)
   }
  }
  const geo=new T.BufferGeometry()
  geo.userData.flowerCount=ix.length
  geo.userData.timber=!!timber
  geo.setIndex(ix.concat(fronds));geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  if(open){
   const keys=[0,1,2].map(()=>new T.BufferAttribute(new Float32Array(v.length),3))
   for(let i=0;i<flex.length;i++){
    keys[0].setX(start+i,flex[i]*.047)
    keys[1].setZ(start+i,flex[i]*.047)
    keys[2].setY(start+i,flutter[i])
   }
   geo.morphTargetsRelative=true
   geo.morphAttributes.position=keys
  }
  geo.computeVertexNormals()
  const small=new T.BufferGeometry()
  for(const [name,attribute] of Object.entries(geo.attributes))small.setAttribute(name,attribute)
  small.morphTargetsRelative=geo.morphTargetsRelative
  small.morphAttributes=geo.morphAttributes
  small.userData.flowerCount=far.length
  small.userData.timber=!!timber
  small.setIndex(far.concat(fronds))
  distant.set(geo,small)
  geo.addEventListener('dispose',()=>small.dispose())
  sets.set(k,geo);return geo
 }
 const beds:{plant:T.Mesh,near:T.BufferGeometry,far:T.BufferGeometry}[]=[]
 const placed:number[][]=[]
 for(const g of c.g)if(g.k)for(const side of [-1,1]){
  const d=side*(g.w/2+2.43)
  const x=g.p[0]+d*g.d[1],v=g.p[1]-d*g.d[0]
  if(Math.abs(x)>43.7||Math.abs(v)>58.7||c.route.some(p=>Math.hypot(x-p[0],v-p[1])<2.8))continue
  if(c.g.some(other=>other!==g&&Math.hypot(x-other.p[0],v-other.p[1])<other.w/2+2.32))continue
  if(placed.some(([u,w])=>Math.hypot(x-u,v-w)<2.45))continue
  placed.push([x,v])
  const style=room==='athens'&&g.part?3:(g.num-1)%3
  const plant=mesh(sc,bed(style),surface,x,0,-v)
  // Each part of a combination shares its number. Turn the asymmetric
  // crowns between parts and vary height independently of the footprint.
  plant.rotation.y=g.num*.813+side+2.4*g.part+.54*Math.sin(.45*x+.38*v)
  const seed=g.num*3.8+side*1.17+(c.circuit?.site??0)*.89
  const width=.944+.052*Math.cos(seed)
  plant.scale.set(width,.94+.089*Math.cos(seed+2*g.part),width)
  plant.name='Flower border'
  beds.push({plant,near:plant.geometry,far:distant.get(plant.geometry)!})
 }
 // Keep the low rail camera's sightline to the hooves clear of
 // foreground fronds. Flowers retain their height in both views.
 const select=(camera:T.PerspectiveCamera,height:number)=>{
  const focal=height*.5*camera.projectionMatrix.elements[5]
  for(const {plant,near,far} of beds){
   const distance=plant.position.distanceTo(camera.position)-1.6
   plant.geometry=distance>Math.max(19,focal*(low?.105:.086))?far:near
  }
 }
 const pose=(side:boolean,tick=0)=>{
  const air=breeze(tick/120)
  for(const {plant} of beds){
   const {x,z}=plant.position
   if(plant.morphTargetInfluences)bend(plant.morphTargetInfluences,air,.29*x+.47*z,plant.rotation.y)
  }
  for(const [near,far] of distant){
   near.setDrawRange(0,side?near.userData.flowerCount:Infinity)
   far.setDrawRange(0,side?far.userData.flowerCount:Infinity)
  }
 }
 // Restore ownership before the scene releases its geometry.
 const restore=()=>{for(const {plant,near} of beds)plant.geometry=near}
 return Object.assign(pose,{select,restore})
}
