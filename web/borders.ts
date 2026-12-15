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
  const leaves=low?23:39
  for(let i=0;i<leaves;i++){
   const a=i*2.4,h=i/leaves,L=.97-.6*h+.22*r(),d=Math.cos(a),e=Math.sin(a)
   const color=[0x354d21,0x708533,0x415a2c,0x8d933e][i%4]
   for(let j=0;j<=8;j++){
    const t=j/8,len=.08+L*t*t,y=.28+t*(1.99+.61*h)-t*t*(1.86-.56*h)
    for(let side=-1;side<=1;side++){
     const w=side*.115*Math.sin(t*3.13)*(j%2?.77:1)
     const n=vertex(d*len-e*w,y-Math.abs(w)*.54,e*len+d*w,color,(.58+.45*t)*(side===1?.65:1))
     if(j&&side!==-1)ix.push(n-4,n-3,n,n,n-1,n-4)
    }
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
  const flowers=low?284:517
  for(let i=0;i<flowers;i++){
   const a=i*2.39996+.087*r(),rad=Math.sqrt(.062+.938*i/flowers)
   const x=rad*1.109*Math.cos(a),z=rad*1.109*Math.sin(a)
   const y=.082+.382*Math.sqrt(1-rad*rad)+.079*r()
   const col=rad>.84?[0x9c65ba,0xc72854,0xffeed4][k]:[0xf7ee96,0xf2c451,0xe57715][k]
   const b=.6+.56*r(),sz=(low?.081:.063)*(.69+.54*r())
   const petals=low?4:6
   const n=vertex(x,y,z,0xf6af25,b)
   for(let j=0;j<petals;j++){
    const q=a+tau*j/petals,R=sz*(.82+.25*r())
    for(const offset of [-.5,0,.5]){
     const phi=q+offset*tau/petals,radius=R*(offset?.54:1)
     const lift=radius*(.31-.78*rad*Math.cos(phi-a))
     vertex(x+radius*Math.cos(phi),y+lift,z+radius*Math.sin(phi),col,b*(offset?.81:1.23))
    }
    const p=n+1+j*3
    ix.push(n,p+1,p,n,p+2,p+1)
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
