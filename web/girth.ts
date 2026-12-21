import * as T from 'three'
import {mesh,clip,V} from './mesh'

// Cross-sections from the two edges and centre of the saddle strap.
// Radius from y=1.215 m, every nine degrees from the belly upwards.
// All six builds share this section of the barrel.
const widths=[
 [394,393,389,384,377,369,362,355,349,345,343,342,342],
 [387,386,383,377,370,363,356,349,344,340,337,337,340],
 [378,378,374,369,362,355,348,341,336,334,333,334,339]
]
function radius(t:number,x:number){
 const row=(r:number[])=>{
  const i=Math.min(11,Math.floor(t)),u=t-i
  const a=r[i],b=r[i+1],left=(b-r[Math.abs(i-1)])/2,right=(r[Math.min(12,i+2)]-a)/2
  return a+u*(left+u*(3*(b-a)-2*left-right+u*(2*(a-b)+left+right)))
 }
 const [a,b,c]=widths.map(row)
 return (b+.5*x*(c-a+x*(c+a-2*b)))*.001
}

// Map fittings and the padded band through the same cross sections.
// The billets turn back under the forward flap above the buckle.
export function girthPoint(t:number,u:number,pad:number){
 const angle=t*Math.PI/20,attach=clip((Math.abs(t)-10.7)/1.3)
 const x=.25+.048*u-.034*attach*attach-.026*clip((Math.abs(t)-11.4)/.6)**2
 const r=radius(Math.abs(t),u)+pad+.011*attach
 return V(x,1.215-r*Math.cos(angle),r*Math.sin(angle))
}

export function girthMotion(x:number,y:number,z:number){
 const fade=clip((1.32-y)/.137)
 const f=fade*fade*(3-2*fade)*Math.exp(-(((x+.05)/.53)**2+((y-1.16)/.38)**2))
 return [0,-.003*f,.019*f*z]
}

// One continuous strip with turned edges and two raised welts. Keep the
// central seam closed and the last sections tucked beneath the flaps.
export function girth(parent:T.Group,low:boolean){
 const sections=low?48:96
 const profile=low?
  [[-1,.006],[-.92,.017],[0,.019],[.92,.017],[1,.006],[.95,.001],[-.95,.001]]:
  [[-1,.007],[-.97,.015],[-.87,.018],[-.81,.017],[-.76,.019],[-.71,.017],[-.65,.016],[0,.019],[.65,.016],[.71,.017],[.76,.019],[.81,.017],[.87,.018],[.97,.015],[1,.007],[.95,.001],[0,.0005],[-.95,.001]]
 const vertices:number[]=[],colors:number[]=[],idx:number[]=[],offsets:number[]=[]
 const colour=new T.Color()
 for(let j=0;j<=sections;j++){
  const t=24*j/sections-12
  for(let i=0;i<profile.length;i++){
   const [u,pad]=profile[i]
   const {x,y,z}=girthPoint(t,u,pad)
   const k=vertices.length/3,l=k+(i===profile.length-1?1-profile.length:1)
   vertices.push(x,y,z)
   colour.setHex(Math.abs(u)===.76?0x805438:pad<.008?0x180f0d:0x321e17).toArray(colors,3*k)
   // Same lateral expansion as the coat, fading to zero at the buckles.
   offsets.push(...girthMotion(x,y,z))
   if(j){
    const n=profile.length
    idx.push(k-n,l,k,l,k-n,l-n)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(idx);g.computeVertexNormals()
 g.morphAttributes.position=[new T.Float32BufferAttribute(offsets,3)]
 g.morphTargetsRelative=true
 const band=mesh(parent,g,new T.MeshStandardMaterial({vertexColors:true,roughness:.46,side:T.DoubleSide}))
 band.name='Padded girth'
 return (breath:number)=>{band.morphTargetInfluences![0]=breath}
}
