// A pair of roller buckles per side on a jumping girth. The pattern
// is laid out in millimetres before wrapping it around the barrel.
import * as T from 'three'
import {V,mesh,clip} from './mesh'
import {girthPoint,girthMotion} from './girth'

// Keep the triangles short along the strap, especially where it
// bends around the roller. Five punched eyes have turned inner edges.
export function billet(low:boolean){
 const p:number[]=[],index:number[]=[]
 const cuts=[-49,-48,-46,-44,-41]
 for(let centre=-36;centre<=44;centre+=20){
  if(low)cuts.push(centre,centre+10)
  else{
   for(let j=0;j<=5;j++)cuts.push(centre-3*Math.cos(Math.PI*j/5))
   cuts.push(centre+7,centre+11,centre+15)
  }
 }
 cuts.push(64,70,76,82,88,94,100,106,112)
 let last:number[]=[]
 for(const y of cuts){
  const d=Math.abs((y+46)%20-10)
  const hole=!low&&y<=47&&d<3
  const eye=hole?2.6*Math.sqrt(1-(d/3)**2):0
  const width=11-9*(Math.max(0,-38-y)/11)**2
  // The tail crosses the lower bar, then passes inside the keeper.
  const h=20.6+8.8*Math.exp(-(((y-16)/11)**2))+2.9*Math.exp(-(((y-45)/11)**2))
  const half=low?[[0,3.6],[width-.55,3.6],[width,1.6],[width,0],[0,0]]:
   [[eye,hole?3:3.6],[eye+.62,3.6],[width-.62,3.6],[width,3],[width,.6],[width-.62,0],[eye,0]]
  const ring:number[]=[]
  for(const side of [1,-1]){
   const order=side>0?half:half.slice().reverse()
   for(const [x,z] of order){
    if(side<0&&!eye&&x===0)ring.push(z?ring[0]:ring[half.length-1])
    else{ring.push(p.length/3);p.push(x*side,y,z+h)}
   }
  }
  if(last.length)for(let j=0;j<ring.length;j++){
   const k=(j+1)%ring.length
   const a=last[j],b=last[k],c=ring[k],d=ring[j]
   // Leave the punched span open on both faces.
   if(j===half.length-1||!k){
    if(!low){
     const u=half.length-1,v=ring.length-1
     const [i,l]=j===u?[0,u]:[u+1,v]
     if(last[0]!==last[v]||ring[0]!==ring[v])index.push(last[l],last[i],ring[i],ring[i],ring[l],last[l])
    }
    continue
   }
   index.push(a,b,c,c,d,a)
  }
  if(!last.length||y===112){
   // Close the exposed end and the hidden end of each billet.
   const centre=p.length/3
   p.push(0,y,h+1.8)
   for(let j=0;j<ring.length-1;j++){
    const a=ring[j],b=ring[j+1]
    if(a!==b)index.push(centre,last.length?a:b,last.length?b:a)
   }
  }
  last=ring
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index)
 return g
}

function guard(low:boolean){
 const p:number[]=[],index:number[]=[]
 const section=low?[[-1,11],[-.91,20],[0,20],[.91,20],[1,11],[1,0],[-1,0]]:
  [[-1,12],[-.98,17],[-.92,20],[-.85,20],[-.81,18.5],[-.76,19.8],[0,20],
   [.76,19.8],[.81,18.5],[.85,20],[.92,20],[.98,17],[1,12],[1,0],[-1,0]]
 for(let y=-54;y<=108;y+=6){
  const w=45-9*clip((-15-y)/39)**2-6*clip((y-75)/33)
  for(let i=0;i<section.length;i++){
   const [x,h]=section[i]
   const n=section.length,k=p.length/3,l=k+(i===n-1?1-n:1)
   p.push(x*w,y+10*x*x*clip((-20-y)/34),h-7*clip((-41-y)/13))
   if(y>-54)index.push(k-n,l-n,l,l,k,k-n)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index)
 return g
}

function frame(low:boolean){
 const path=new T.CurvePath<T.Vector3>()
 const at=(x:number,y:number)=>V(x,y,25.6+(y-16)*.15)
 const corners=[at(-16,16),at(16,16),at(16,48),at(-16,48)]
 for(let i=0;i<4;i++){
  const a=corners[i],b=corners[(i+1)%4],c=corners[(i+2)%4]
  const t=b.clone().lerp(a,.165)
  path.add(new T.LineCurve3(a.clone().lerp(b,.165),t))
  path.add(new T.QuadraticBezierCurve3(t,b,b.clone().lerp(c,.165)))
 }
 return new T.TubeGeometry(path,low?16:32,2.05,low?5:7,true)
}

function fittings(low:boolean){
 const body=billet(low),rim=frame(low)
 const pin=new T.TubeGeometry(new T.CatmullRomCurve3([V(0,16,25.5),V(0,28,21.6),
  V(0,41,21),V(0,44,25.6),V(0,45,33),V(0,49,35),V(0,52,32.8)]),low?6:12,1.59,low?5:7)
 const roller=new T.CylinderGeometry(3.25,3.25,22,low?8:14)
 roller.rotateZ(Math.PI/2).translate(0,48,30.4)
 const keeper=new T.CatmullRomCurve3([V(-14,-6,17),V(-14,-6,25),V(-11,-6,28.6),
  V(0,-6,29.4),V(11,-6,28.6),V(14,-6,25),V(14,-6,17)])
 const band=new T.TubeGeometry(keeper,low?8:14,1.65,low?5:8)
 const p=band.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,(p.getY(i)+6)*3.6-6)
 const pair=[-21,21]
 return {leather:[[guard(low),0x2b1910,[0]],[body,0x45291a,pair],[band,0x241410,pair]],
  metal:[[rim,0xba8651,pair],[pin,0xe3b878,pair],[roller,0xdfb070,pair]]} as const
}

export function buckles(parent:T.Group,low:boolean){
 const sets=fittings(low)
 const pieces:T.Mesh[]=[]
 for(const key of ['leather','metal'] as const){
  const points:number[]=[],colors:number[]=[],idx:number[]=[],offsets:number[]=[]
  for(const [geo,colour,positions] of sets[key]){
   const p=geo.attributes.position,tone=new T.Color(colour)
   for(const side of [-1,1])for(const centre of positions){
    const start=points.length/3
    for(let i=0;i<p.count;i++){
     const h=p.getY(i),t=10+h/57,u=(centre+p.getX(i))/48
     const turn=clip((h-52)/60)
     const lift=clip((h+63)/77)
     const depth=16.5*lift*lift*(3-2*lift)-3*turn
     const {x:front,y,z}=girthPoint(t*side,u,(p.getZ(i)+depth)*.001)
     const x=front-.011*turn*turn
     points.push(x,y,z)
     offsets.push(...girthMotion(x,y,z))
     tone.toArray(colors,colors.length)
    }
    const index=geo.index?.array
    for(let i=0;i<(index?.length??p.count);i+=3){
     const a=start+(index?.[i]??i),b=start+(index?.[i+1]??i+1),c=start+(index?.[i+2]??i+2)
     if(side>0)idx.push(a,b,c)
     else idx.push(c,b,a)
    }
   }
   geo.dispose()
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(idx);g.computeVertexNormals()
  g.morphAttributes.position=[new T.Float32BufferAttribute(offsets,3)]
  g.morphTargetsRelative=true
  const metal=key==='metal'
  const item=mesh(parent,g,new T.MeshStandardMaterial({vertexColors:true,roughness:metal?.24:.48,metalness:metal?.68:0}))
  item.name=metal?'Roller buckles':'Girth billets'
  pieces.push(item)
 }
 return (breath:number)=>{for(const item of pieces)item.morphTargetInfluences![0]=breath}
}
