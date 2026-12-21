import * as T from 'three'
import {figure} from './banks'
import {appearance} from './spectator'
import type {Patron} from './terrace'

// One skin per viewing platform. The shoes and hips live in deck
// coordinates. The torso can turn into a pan while the feet stay planted.
export function deckParty(sc:T.Scene,guests:Patron[],low:boolean,palette:number[][],location:'lodge'|'marquee'|'ring'='ring'){
 const pos:number[]=[],rgb:number[]=[],normal:number[]=[],indices:number[]=[],weights:number[]=[],bones:number[]=[]
 const box=new T.Box3(),tint=new T.Color(),rig:T.Bone[]=[]
 const {sin,cos}=Math
 const balcony=location==='lodge',alternate:number[]=[]
 const runs:{box:T.Box3,start:number,end:number}[]=[]
 const parts=guests.map((p,id)=>{
  const k=p.kind,phase=p.phase
  const design=appearance(phase)
  const tone=new T.Color(palette[p.shirt][k])
  tone.offsetHSL(.042*cos(phase*5),.065*sin(phase*3),.084*cos(phase*2))
  const suit=figure(k,low||balcony,low&&balcony,false,tone.getHex(),design,true)
  const feet=new T.Bone(),body=new T.Bone(),head=new T.Bone()
  rig.push(feet,body,head)
  function append(model:typeof suit,batch:number[]){
   for(const [slot,g] of [model.base,model.body,model.head].entries()){
    const start=pos.length/3
    const {position,normal:n,color}=g.attributes
    for(let i=0;i<position.count;i++){
     pos.push(position.getX(i),position.getY(i),position.getZ(i))
     normal.push(n.getX(i),n.getY(i),n.getZ(i))
     const wash=slot===0?.77:slot===2?1.04:1
     tint.fromBufferAttribute(color,i).multiplyScalar(p.shade*wash)
     rgb.push(tint.r,tint.g,tint.b)
     bones.push(id*3+slot,0,0,0);weights.push(1,0,0,0)
    }
    for(const index of g.index!.array)batch.push(start+index)
    g.dispose()
   }
  }
  const begin=indices.length
  append(suit,indices)
  if(balcony){
   const {x,y,z}=p
   const reach=1.24*Math.max(p.size,p.width)
   runs.push({box:new T.Box3(new T.Vector3(x-reach,y-.19,z-reach),
    new T.Vector3(x+reach,y+2.49*p.size,z+reach)),start:begin,end:indices.length})
  }
  if(location==='marquee')append(figure(k,true,true,false,tone.getHex(),design,true),alternate)
  // These matrices map the three original meshes straight into the
  // arena. The skull pivot matches the neck of the standing figure.
  feet.position.set(p.x,p.y-.003*p.size,p.z)
  feet.rotation.y=p.yaw
  feet.scale.set(p.width,p.size,p.width)
  feet.add(body);body.add(head)
  head.position.set(0,suit.headY,suit.headZ)
  box.expandByPoint(new T.Vector3(p.x,p.y,p.z))
  box.expandByPoint(new T.Vector3(p.x,p.y+2,p.z))
  return {p,body,head,feet,optics:k===0||k===6,reading:k===2||k===5}
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4))
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 geo.setIndex(alternate.length?indices.concat(alternate):indices)
 if(runs.length)geo.userData.motionRuns=runs
 const deck=new T.SkinnedMesh(geo,new T.MeshLambertMaterial({vertexColors:true}))
 deck.name=balcony?'Lodge balconies':location==='marquee'?'Hospitality guests':'Collecting ring guests'
 if(alternate.length){
  // Keep the same bones, clothing and sightlines on the long shot.
  // Use the nearest point on the deck so an oblique view retains
  // full faces for the people on the camera side.
  const eye=new T.Vector3(),near=indices.length,far=alternate.length
  geo.setDrawRange(0,near)
  deck.onBeforeRender=(renderer,_scene,camera)=>{
   const focal=.5*renderer.domElement.height*camera.projectionMatrix.elements[5]
   eye.setFromMatrixPosition(camera.matrixWorld)
   const distant=(camera as T.PerspectiveCamera).isPerspectiveCamera&&box.distanceToPoint(eye)>Math.max(22,focal/29)
   geo.setDrawRange(distant?near:0,distant?far:near)
  }
 }
 deck.userData.patrons=guests.length
 for(const part of parts)deck.add(part.feet)
 // The vertices are already relative to their respective joints.
 deck.bind(new T.Skeleton(rig,rig.map(()=>new T.Matrix4())),new T.Matrix4())
 deck.boundingBox=box.expandByScalar(1.24)
 deck.boundingSphere=box.getBoundingSphere(new T.Sphere())
 sc.add(deck)
 return (x:number,z:number,t:number)=>{
  for(const {p,body,head,optics,reading} of parts){
   const q=p.phase
   const facing=Math.atan2(x-p.x,z-p.z)-p.yaw
   const aim=Math.tanh(sin(facing)*1.6)
   const drift=.5+.5*sin(.894*t+q*8.52)
   const glance=reading?drift**6:0
   const rise=.016*sin(t*(1.45+.31*cos(q))+3*q)
   const pitch=p.lean+rise+.089*glance
   const pan=(optics?.93:.37)*aim*(.84+.19*cos(3*q))+.037*sin(q*3+.85*t)
   const roll=.051*cos(q*7)+.019*sin(t*1.55+q)
   body.rotation.set(pitch,pan,roll,'YXZ')
   body.position.set(0,-.926,0).applyQuaternion(body.quaternion)
   body.position.y+=.926
   // The front of the lens and the raised hands share one transform.
   if(!optics)head.rotation.set(.058+.45*glance+.047*cos(1.58*t+q),(.68-.54*glance)*aim+.087*sin(1.33*t+q),-.61*roll,'YXZ')
  }
 }
}
