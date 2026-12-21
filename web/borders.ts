import {blooms} from './annuals'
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
 const surface=blooms(low)
 function bed(k:number){
  if(sets.has(k))return sets.get(k)!
  const r=rand(1243+k),v:number[]=[],uv:number[]=[],rgb:number[]=[],ix:number[]=[]
  const vertex=(x:number,y:number,z:number,color:number,b:number)=>{
   v.push(x,y,z);uv.push(.875,.875);rgb.push(...new T.Color(color).multiplyScalar(b).toArray())
   return v.length/3-1
  }
  const tau=2*Math.PI
  const timber=k===3?tub(vertex,ix,low,plant):undefined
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
  const palm=rand(62912+k)
  const leaves=low?12:17,pairs=low?5:8
  for(let i=0;i<leaves;i++){
   // The long outer leaves lean towards one side. The younger spears
   // reach up through the crown, exposing lighter yellow-green blades.
   const a=i*2.4+.23*palm(),h=i/leaves,d=Math.cos(a),e=Math.sin(a)
   const L=.818-.48*h+.105*palm()+.071*d,curve=.098*Math.sin(2*a+.72)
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
    // Three narrow blades leave a short section of the centre rib.
    // Align the inner edge to the same chord as the stem, then roll
    // the outer one down and forward. Crosswind can twist each spray.
    const span=.955/pairs,t=.045+span*j,mid=t+span*.5
    const reach=(.092+.214*Math.sin(mid*3.13))*(.86+.32*palm())*(1-.17*h)
    const forward=(.082+.081*palm())*(1-.86*mid)
    const gain=(.72+.74*mid)*(.84+.31*palm()),drop=reach*(.39+.66*palm())
    const roll=(.009+.019*palm())*side
    const n=v.length/3
    for(let row=0;row<=3;row++)for(const u of [-1,1]){
     const s=row/3,root=t+span*(u+1)/2
     const step=root+s*(forward+.066*span*u)
     const w=side*(reach*s-.003*(1-s))
     const l=point(step,w,s*(drop*s+roll*u-.034*(1-s)),gain*(.64+.76*s+.09*u))
     uv[2*l]=(2.5+.492*u*side)/4
     uv[2*l+1]=(3.5+.487*(2*s-1))/4
     if(row&&u===1){
      const a=n+row*2
      if(side>0)ix.push(a-2,a,a-1,a-1,a,a+1)
      else ix.push(a-2,a-1,a,a-1,a+1,a)
     }
    }
   }
  }
  const fronds=ix.splice(fixed)
  if(timber)fronds.push(...timber.trunk)
  // Domed beds of grouped annuals. Build a skirt of trailing foliage
  // below the blooms, then cup the petal edges around the pollen centre.
  for(let i=0;i<(timber?0:low?54:100);i++){
   const a=i*2.39996,dx=Math.cos(a),dz=Math.sin(a),rad=1.055+.036*r()
   const h=.11+.13*r(),x=rad*dx,z=rad*dz
   const n=v.length/3,turn=.044*Math.sin(i*3.4)
   for(const t of [0,1])for(const u of [-1,1]){
    const s=.184*t-.076,w=u*.065+turn*(2*t-1)
    plant(x+dx*s-dz*w,h-.093*t+u*.014,z+dz*s+dx*w,
     i%2?0x546e27:0x5c803a,.68+.17*t+.08*u,12+i%2,u,t*2-1)
   }
   ix.push(n,n+1,n+2,n+2,n+1,n+3)
  }
  // Petals overlap in little drifts. The outer heads lean away from
  // the centre, exposing a mix of side profiles and open faces.
  const flowers=timber?0:low?186:327
  const far=timber?.far??ix.slice()
  function plant(x:number,y:number,z:number,col:number,value:number,cell:number,u:number,w:number){
   const n=vertex(x,y,z,col,value)
   uv[2*n]=(cell%4+.5+u*.492)/4
   uv[2*n+1]=((cell>>2)+.5+w*.492)/4
   return n
  }
  for(let i=0;i<flowers;i++){
   const a=i*2.39996+.15*r(),rad=Math.sqrt(.04+.95*(i+r())/flowers)
   const x=rad*1.09*Math.cos(a),z=rad*1.09*Math.sin(a)
   const drift=.6*Math.cos(11*x+7*z)+.4*Math.sin(14*z-3*x)
   const y=.099+.344*Math.sqrt(1-rad*rad)+.086*r()+.021*drift
   const col=4*k+(rad>.78+.11*drift?2:0)+Number(drift+.56*r()>.48)
   const gain=.69+.56*r(),sz=Math.min((low?.092:.076)*(.72+.53*r()),(1.209-1.09*rad)*.67)
   const turn=a+1.16*(r()-.5),tilt=.18+.94*rad**3+.53*(r()-.5)
   // Two arching leaves below each head. The centre ridge picks up
   // the key light and the lower pair of corners darkens into the bed.
   for(const side of [-1,1]){
    const q=a+side*(.6+.9*r()),dx=Math.cos(q),dz=Math.sin(q)
    const out=.071+.041*r(),width=.044+.023*r()
    const cell=12+i%2,green=side>0?0x61803a:0x50762c
    const n=v.length/3
    const rows=low?1:2
    for(let j=0;j<=rows;j++)for(const u of [-1,1]){
     const t=j/rows,w=t*2-1,s=(out+.062)*t-.062
     const level=y-.134+(.131-.079*rad**3)*t-.033*t*t+.059*4*t*(1-t)
     plant(x+s*dx-u*width*dz,level+u*.012,z+s*dz+u*width*dx,green,.46+.62*t,cell,u,w)
     if(j&&u===1){
      const l=n+2*j
      ix.push(l-2,l-1,l,l,l-1,l+1)
     }
    }
    if(side<0)far.push(n,n+1,n+2*rows)
   }
   // The stem enters the shadowed crown a little below the disk.
   const dx=Math.cos(turn),dz=Math.sin(turn),ct=Math.cos(tilt),st=Math.sin(tilt)
   const stalk=vertex(x-.052*dx,Math.max(.013,y-.173),z-.052*dz,0x38461a,.58)
   vertex(x+.004*dz,y,z-.004*dx,0x749446,.84)
   vertex(x-.004*dz,y,z+.004*dx,0x739247,1.18)
   ix.push(stalk,stalk+1,stalk+2)
   // Cup the head around a central disk. The distant draw shares
   // the exact four corners, normals and cutout with the close mesh.
   const n=v.length/3
   for(let j=-1;j<=1;j++)for(let l=-1;l<=1;l++){
    const rim=(j*j+l*l)*.009
    const along=ct*sz*l+st*rim
    plant(x+dx*along-dz*sz*j,y+ct*rim-st*sz*l,z+dz*along+dx*sz*j,
     0xffffff,gain*(1+.085*rim/.009),col,l,j)
   }
   for(const [i,j] of [[0,1],[1,2],[2,5],[5,8],[8,7],[7,6],[6,3],[3,0]])ix.push(n+4,n+j,n+i)
   far.push(n,n+6,n+2,n+2,n+6,n+8)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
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
