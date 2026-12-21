import {grain} from './glove-leather'
import * as T from 'three'
import {V,clip,mesh,group,bake,curve} from './mesh'

export function ramp(t:number,a:number,b:number){
 const u=clip((t-a)/(b-a))
 return u*u*(3-2*u)
}
// A finished test has no future simulation samples. The live closing bow
// runs after the result is saved. Seeking to a final mark shows its held pose.
export function saluteAt(tick:number,accepted:number,finished=false){
 if(accepted<0||tick<accepted)return 0
 if(finished&&tick===accepted)return 1
 const elapsed=tick-accepted
 return ramp(elapsed,0,77)*(1-ramp(elapsed,114,192))
}

export function gloveLeather(low:boolean,dress:boolean){
 const leather=new T.MeshStandardMaterial({roughness:dress?.66:.49,vertexColors:true})
 if(!low)grain(leather)
 return leather
}

// X follows the wrist toward the knuckles, Y points up the stack of
// fingers and the back of the glove faces outward along signed Z.
export function ridingGlove(hand:T.Group,side:number,low:boolean,dress:boolean,leather=gloveLeather(low,dress)){
 const tint=dress?0xeee9df:0x302526
 const palm=group(hand),dorsal=new T.BufferGeometry()
 // Broad metacarpals behind the four knuckles taper to the wrist.
 // Round the edges more tightly than the cushioned back of the glove.
 const bands=[
  [-.032,.004,.003,0,0,.38],[-.029,.021,.015,0,0,.65],[-.027,.024,.018,0,0,.76],
  [-.026,.029,.019,0,0,.83],[-.019,.031,.02,.001,0,.97],[-.015,.032,.021,.001,0,1.07],
  [-.012,.032,.021,.001,0,.79],[-.01,.033,.021,.002,0,.89],[-.004,.035,.0215,.002,.001,1],
  [.002,.038,.021,.002,.002,1],[.008,.039,.020,.002,.003,1],[.015,.04,.019,.002,.005,.96],
  [.021,.039,.016,.002,.006,.84],[.026,.036,.011,.001,.006,.7],[.029,.032,.006,0,.005,.54],
  [.031,.024,.001,0,.005,.48]
 ]
 const columns=low?16:40,points:number[]=[],tones:number[]=[],quads:number[]=[]
 const hide=new T.Color(tint),back:number[]=[]
 const power=(x:number)=>Math.sign(x)*Math.abs(x)**.69
 for(const [row,[x,y,z,dy,dz,brightness]] of bands.entries()){
  const swell=ramp(x,-.02,.018)
  for(let j=0;j<columns;j++){
   const angle=2*Math.PI*j/columns
   const w=power(Math.cos(angle)),v=power(Math.sin(angle)),h=y*w+dy
   back.push((336+146*w)/512,(64+(x+.029)*1000/.226)/512)
   const knuckle=.5-.5*Math.cos(100*Math.PI*h)
   const ridge=.0032*swell*knuckle*Math.max(0,side*v)**.47
   const edge=ramp(-h,.009,.034)
   points.push(x-.008*edge*swell-.0014*swell*(1-knuckle),h,z*v+(dz+ridge)*side)
   const shade=brightness*(1-swell*(1-knuckle)*.16)*(.87+.15*side*v)
   tones.push(hide.r*shade,hide.g*shade,hide.b*shade)
   const a=row*columns+j,b=row*columns+(j+1)%columns
   if(row)quads.push(a-columns,b-columns,a,b-columns,b,a)
  }
 }
 dorsal.setAttribute('position',new T.Float32BufferAttribute(points,3))
 dorsal.setAttribute('color',new T.Float32BufferAttribute(tones,3));dorsal.setIndex(quads)
 dorsal.computeVertexNormals()
 if(!low)dorsal.setAttribute('uv',new T.Float32BufferAttribute(back,2))
 mesh(hand,dorsal,leather).name='Glove back'
 const piping=dress?0xd8d2bd:0x57473d
 if(!low){
  // Follow the glove surface so the raised seams do not disappear
  // through the leather when seen from above.
  const point=(i:number,h:number)=>{
   const [x,y,z,dy,dz]=bands[i]
   const v=(1-Math.min(1,Math.abs((h-dy)/y)**(2/.69)))**(.69/2)
   const lift=.0032*ramp(x,-.02,.018)*(.5-.5*Math.cos(100*Math.PI*h))*v**.47
   return [x,h,(dz+z*v+lift+.00042)*side]
  }
  for(const y of [-.017,.002,.021]){
   curve(palm,piping,[6,7,8,9,10,11].map(i=>point(i,y*(.69+.051*(i-6)))),.0005,14,4)
  }
  curve(palm,piping,Array.from({length:17},(_,i)=>point(6,-.029+.00375*i)),.00087,22,5)
  bake(palm,true)
 }
 const geo=new T.BufferGeometry(),sides=low?8:20
 const tri:number[]=[],uv:number[]=[],colors:number[]=[],dye=new T.Color(tint)
 // Store three bone lengths per digit and round the fingertips with a cap.
 const profile=[
  [-.27,.21],[-.06,.88],[.18,1.05],[.38,1.02],[.61,.96],[.74,.91],[.85,.997],[1,1.055],[1.13,.978],
  [1.26,.90],[1.46,.885],[1.65,.862],[1.81,.821],[1.93,.913],[2,.955],[2.16,.883],[2.31,.859],
  [2.5,.845],[2.63,.808],[2.74,.748],[2.86,.601],[2.94,.426],[2.986,.213],[3,.012]
 ]
 // Sample the curled knuckles more closely near each bend. Interpolate
 // thickness with a smooth slope across the seams of the padded joints.
 const rings=low?profile:profile.flatMap(([t,w],i)=>{
  if(t<.38||t>2.63)return [[t,w]]
  const [u,z]=profile[i+1]
  const slope=(n:number)=>(profile[n+1][1]-profile[n-1][1])/(profile[n+1][0]-profile[n-1][0])
  const mid=.5*(z+w)+.125*(u-t)*(slope(i)-slope(i+1))
  return [[t,w],[(t+u)*.5,mid]]
 })
 const count=rings.length
 const pos=new T.BufferAttribute(new Float32Array(5*count*sides*3),3).setUsage(T.DynamicDrawUsage)
 for(let f=0;f<5;f++)for(let r=0;r<count;r++)for(let j=0;j<sides;j++){
  const a=(f*count+r)*sides+j,b=(f*count+r)*sides+(j+1)%sides
  if(r)tri.push(a-sides,b,a,b,a-sides,b-sides)
  // Join the fourchettes along either edge of each finger.
  // The recessed folds remain darker as the knuckle opens.
  // Mirror each half at the gussets. The stitched borders run on
  // either side of the fold without a discontinuity at the seam.
  const t=rings[r][0],mm=Math.min(1,t)*32+clip(t-1)*23+clip(t-2)*19
  const across=1-Math.abs(4*j/sides-2)
  uv.push((80+across*68)/512,(64+mm/.226)/512)
  const seam=j===0||j===sides/2
  const facing=Math.sin(j*Math.PI*2/sides)*side
  const fold=Math.min(Math.abs(t-.74),Math.abs(t-1.81))
  const bone=Math.min(Math.abs(t-1),Math.abs(t-2))
  const k=(1-.35*Math.exp(-188*fold*fold)+.16*Math.exp(-111*bone*bone))*(seam?.64:1)*
   (1+.22*facing)*
   (.97+.06*facing)*(r===0?.48:1)
  colors.push(dye.r*k,dye.g*k,dye.b*k)
 }
 geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(tri)
 if(!low)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const fingers=mesh(hand,geo,leather)
 fingers.name=side===1?'Right glove':'Left glove'
 fingers.frustumCulled=false
 const chains=Array.from({length:5},()=>[V(),V(),V(),V()])
 const lengths=[[.034,.022,.019],[.036,.024,.02],[.033,.023,.018],[.027,.018,.016],[.028,.024,.019]]
 const radii=[.00988,.01012,.00965,.00855,.01182]
 const arc=[-.002,.001,-.001,-.008],inset=[0,.0006,-.0005,-.0028]
 const release=[.075,.12,.165,.225,0]
 const tangents=[V(),V(),V()],axis=V(),dir=V(),turn=V(),u=V(),v=V(),p=V()
 const ring=Array.from({length:sides},(_,j)=>[Math.cos(j*Math.PI*2/sides),Math.sin(j*Math.PI*2/sides)])
 function pose(pressure:number,open:number){
  let slot=0
  for(let f=0;f<5;f++){
   const q=chains[f],thumb=f===4,flex=clip(pressure+.018*f)
   if(thumb)q[0].set(-.023,.014,-.009*side)
   else{
    // The metacarpal heads form an arc. The little finger sits
    // closer to the wrist and inside the back of the glove.
    q[0].set(.017+arc[f],.028-f*.01855,(.014+inset[f])*side)
   }
   // Release the thumb first. The little finger cradles the lower
   // rein for a little longer as the hand opens for the salute.
   const give=ramp(open,release[f],.82+.17*release[f]/.225)
   for(let j=0;j<3;j++){
    const a=thumb?[-.29,-.065,.73][j]:[.37+.24*flex,1.64+.43*flex,2.94+.47*flex][j]
    const angle=a*(1-give)+give*(thumb?-.56+j*.15:.044+j*.089)
    const rise=thumb?(.63-.29*j)*(1-.41*give):(.013+(1.4-f)*(.009+.051*give))
    tangents[j].set(Math.cos(angle),rise,-side*Math.sin(angle)).normalize()
    if(thumb)tangents[j].z*=-1
    q[j+1].copy(q[j]).addScaledVector(tangents[j],lengths[f][j])
   }
   axis.set(0,1,0)
   for(const [s,r] of rings){
    const k=Math.max(0,Math.min(2,Math.floor(s))),a=s-k
    p.lerpVectors(q[k],q[k+1],a)
    dir.copy(tangents[k])
    // Roll the glove around a circular arc tangent to both bones.
    // Bound the inside thickness by the local radius of curvature to
    // keep the inner faces from turning inside out when the grip closes.
    const bend=.495
    const joint=k>0&&a<bend?k:k<2&&a>1-bend?k+1:0
    let radius=Infinity
    if(joint){
     const prev=tangents[joint-1],next=tangents[joint]
     const angle=Math.acos(clip(prev.dot(next),-1,1))
     const d=bend*Math.min(lengths[f][joint-1],lengths[f][joint])
     const x=(s-joint)*lengths[f][k]
     if(Math.abs(x)<d&&angle>.00001){
      const theta=angle*(.5+.5*x/d)
      radius=d/Math.tan(.5*angle)
      turn.copy(next).addScaledVector(prev,-Math.cos(angle)).normalize()
      p.copy(q[joint]).addScaledVector(prev,radius*Math.sin(theta)-d)
       .addScaledVector(turn,radius*(1-Math.cos(theta)))
      dir.copy(prev).multiplyScalar(Math.cos(theta)).addScaledVector(turn,Math.sin(theta))
      turn.multiplyScalar(Math.cos(theta)).addScaledVector(prev,-Math.sin(theta))
     }
    }
    dir.normalize()
    v.crossVectors(dir,axis).normalize();u.crossVectors(v,dir)
    for(const [x,y] of ring){
     const facing=radius===Infinity?0:x*u.dot(turn)+y*v.dot(turn)
     // A pad under the tip and a slim gusset on either side. Limit
     // the compressed leather on the inside of the curved joints.
     const pad=1+.092*ramp(s,2.1,2.64)*(1-ramp(s,2.7,2.99))*Math.max(0,-side*y)
     const seam=x*x*x*x
     const R=Math.min(r*radii[f]*pad,facing>0?.84*radius/facing:Infinity)
     const dx=R*x*(1-.041*seam),dy=R*y
     pos.setXYZ(slot++,p.x+u.x*dx+v.x*dy,p.y+u.y*dx+v.y*dy,p.z+u.z*dx+v.z*dy)
    }
   }
  }
  pos.needsUpdate=true;geo.computeVertexNormals()
 }
 return {pose,chains,lengths,fingers}
}
