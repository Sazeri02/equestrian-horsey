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
  const flowers=low?210:428
  for(let i=0;i<flowers;i++){
   const a=i*2.39996+.044*r(),rad=Math.sqrt(.09+.91*i/flowers)
   const x=rad*1.13*Math.cos(a),z=rad*1.13*Math.sin(a),y=.085+.349*Math.sqrt(1-rad*rad)+.071*r()
   const col=rad>.91?[0xfff2b0,0xf9ce4b,0xfff9ed][k]:[0x9752ae,0xa51845,0xe18b13][k]
   const b=.61+.65*r(),sz=(low?.095:.065)*(.68+.59*r())
   const n=vertex(x,y,z,0xe8a02d,b)
   const petals=low?5:9
   for(let j=0;j<petals;j++){
    const q=a+tau*j/petals,R=sz*(j%2?.7:1)
    vertex(x+R*Math.cos(q),y+.022-R*.41*Math.cos(q-a),z+R*Math.sin(q),col,b*(j%2?.75:1.24))
    ix.push(n,n+1+(j+1)%petals,n+1+j)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(ix.concat(fronds));geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.computeVertexNormals();sets.set(k,geo);return geo
 }
 const beds:T.Mesh[]=[]
 const placed:number[][]=[]
 for(const g of c.g)if(g.k)for(const side of [-1,1]){
  const d=side*(g.w/2+2.26)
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
 const range=7*32*6
 return (side:boolean)=>{
  for(const plant of beds){
   const g=plant.geometry
   g.setDrawRange(0,side?range+(low?210*5:428*9)*3:Infinity)
  }
 }
}
