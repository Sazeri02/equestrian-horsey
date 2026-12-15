import * as T from 'three'
import {mesh,rand} from './mesh'
import type {Course} from '../content/courses'

// Mounded annuals around a small palm. One shared indexed planting per
// colour family. Curl the leaves and turn each floret towards the light.
export function borders(sc:T.Scene,c:Course,low:boolean){
 const sets=new Map<number,T.BufferGeometry>()
 const surface=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91})
 function bed(k:number){
  if(sets.has(k))return sets.get(k)!
  const r=rand(1243+k),v:number[]=[],rgb:number[]=[],ix:number[]=[]
  const vertex=(x:number,y:number,z:number,color:number,b:number)=>{
   v.push(x,y,z);rgb.push(...new T.Color(color).multiplyScalar(b).toArray())
   return v.length/3-1
  }
  const tau=2*Math.PI
  for(let j=0;j<=7;j++)for(let i=0;i<=32;i++){
   const a=i*tau/32,t=j/7,rad=1.15*Math.cos(t*1.53)
   const n=vertex(rad*Math.cos(a),.015+.34*Math.sin(t*1.53),rad*Math.sin(a),j<2?0x29371a:0x506129,.68+.35*r())
   if(i&&j)ix.push(n-34,n-1,n,n,n-33,n-34)
  }
  // The centre rib rises out of the bed and arches down as the frond
  // matures. Alternate tapering leaflets along it at staggered heights.
  const leaves=low?16:22,pairs=low?9:14
  for(let i=0;i<leaves;i++){
   const a=i*2.4+.15*r(),h=i/leaves,L=.89-.61*h+.13*r(),d=Math.cos(a),e=Math.sin(a)
   const color=[0x284e29,0x60782e,0x3e632e,0x7b872d][(i+k)%4]
   const stem=(t:number)=>.29+t*(2.13+.45*h)-t*t*(1.91-.66*h)
   const arc=(t:number)=>.044+L*t*(.43+.57*t)
   const point=(t:number,w:number,drop:number,b:number,col=color)=>{
    const l=arc(t)
    return vertex(d*l-e*w,stem(t)-drop,e*l+d*w,col,b)
   }
   for(let j=0;j<=pairs;j++){
    const t=.045+.955*j/pairs,w=.021-.016*t
    const n=point(t,w,0,.74,0x708333)
    point(t,-w,0,.89,0x9da34a)
    if(j)ix.push(n-2,n-1,n,n,n-1,n+1)
   }
   for(let j=0;j<pairs;j++)for(const side of [-1,1]){
    const t=.11+.84*(j+(side>0?.4:0))/pairs
    const reach=(.093+.154*Math.sin(t*3.13))*(.79+.26*r())*(1-.22*h)
    const w=reach*side,shift=(.106+.049*r())*(1-.48*t)
    const tip=Math.min(1.065,t+shift)
    const b=(.71+.61*t)*(.8+.28*r()),drop=reach*(.19+.59*r())
    const n=point(t,0,0,b*.65)
    point(t+shift*.012,w*.49,drop*.14,b*.89)
    point(tip,w,drop,b*1.24)
    point(t+shift*.93,w*.44,drop*.02,b*1.06)
    if(side>0)ix.push(n,n+1,n+3,n+1,n+2,n+3)
    else ix.push(n,n+3,n+1,n+1,n+3,n+2)
   }
  }
  const fronds=ix.splice(7*32*6)
  // Domed beds of grouped annuals. Build a skirt of trailing foliage
  // below the blooms, then cup the petal edges around the pollen centre.
  for(let i=0;i<(low?85:160);i++){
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
  const flowers=low?223:398
  const palette=[
   [0xffe6a1,0xfbc749,0xc779aa,0x8e5088],
   [0xf9b644,0xffe5bb,0xcd364e,0xad284c],
   [0xef844a,0xe34a23,0xf9f5e9,0xffd1bd]
  ][k]
  for(let i=0;i<flowers;i++){
   const a=i*2.39996+.103*r(),rad=Math.sqrt(.04+.95*(i+r())/flowers)
   const x=rad*1.09*Math.cos(a),z=rad*1.09*Math.sin(a)
   const drift=.6*Math.cos(11*x+7*z)+.4*Math.sin(14*z-3*x)
   const y=.103+.352*Math.sqrt(1-rad*rad)+.077*r()+.021*drift
   const col=palette[(rad>.78+.11*drift?2:0)+Number(drift+.56*r()>.48)]
   const b=.72+.49*r(),sz=(low?.082:.066)*(.61+.62*r())
   const petals=low?5:6,turn=a+1.05*(r()-.5),tilt=.17+.91*rad**3+.35*(r()-.5)
   const n=vertex(x,y+.003,z,0xb7641a,b)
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
  geo.setIndex(ix.concat(fronds));geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.computeVertexNormals();sets.set(k,geo);return geo
 }
 const beds:T.Mesh[]=[]
 const placed:number[][]=[]
 for(const g of c.g)if(g.k)for(const side of [-1,1]){
  const d=side*(g.w/2+2.43)
  const x=g.p[0]+d*g.d[1],v=g.p[1]-d*g.d[0]
  if(Math.abs(x)>43.7||Math.abs(v)>58.7||c.route.some(p=>Math.hypot(x-p[0],v-p[1])<2.8))continue
  if(c.g.some(other=>other!==g&&Math.hypot(x-other.p[0],v-other.p[1])<other.w/2+2.32))continue
  if(placed.some(([u,w])=>Math.hypot(x-u,v-w)<2.45))continue
  placed.push([x,v])
  const plant=mesh(sc,bed((g.num-1)%3),surface,x,0,-v)
  plant.rotation.y=g.num*.813+side
  const variety=Math.cos(g.num*3.8+side*1.17+(c.circuit?.site??0)*.89)
  plant.scale.set(.944+.052*variety,.94+.089*variety,.944+.052*variety)
  plant.name='Flower border'
  beds.push(plant)
 }
 // Keep the low rail camera's sightline to the hooves clear of
 // foreground fronds. Flowers retain their height in both views.
 return (side:boolean)=>{
  for(const plant of beds){
   const g=plant.geometry
   g.setDrawRange(0,side?g.userData.flowerCount:Infinity)
  }
 }
}
