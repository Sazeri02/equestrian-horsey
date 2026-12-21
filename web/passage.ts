// The route editor places the start anywhere along the south rail.
// Keep the full depth to the last pair of posts free of piers, steps,
// quay walls and truss supports, not just the mouth of the gate.
import * as T from 'three'
import {V,box,group,rod,mesh} from './mesh'

type Point={p:T.Vector3,n:T.Vector3}

// Clip each candidate triangle in the local frame of the entrance.
// Emit the outside of each plane immediately. Only the remainder
// proceeds to the next plane. No fragment can be submitted twice.
function opening(g:T.BufferGeometry,matrix:T.Matrix4,planes:T.Plane[]){
 const {position:p,normal:n}=g.attributes
 const index=g.index,inverse=matrix.clone().invert()
 const points:number[]=[],normals:number[]=[]
 function point(j:number){
  const k=index?index.getX(j):j
  return {p:V().fromBufferAttribute(p,k).applyMatrix4(matrix),n:V().fromBufferAttribute(n,k)}
 }
 function emit(polygon:Point[]){
  for(let j=2;j<polygon.length;j++){
   const tri=[polygon[0],polygon[j-1],polygon[j]]
   if(V().subVectors(tri[1].p,tri[0].p).cross(V().subVectors(tri[2].p,tri[0].p)).lengthSq()<1e-13)continue
   for(const v of tri){
    points.push(...v.p.clone().applyMatrix4(inverse).toArray())
    normals.push(...v.n.toArray())
   }
  }
 }
 for(let j=0;j<(index?.count??p.count);j+=3){
  let inside=[point(j),point(j+1),point(j+2)]
  for(const plane of planes){
   if(!inside.length)break
   const out:Point[]=[],keep:Point[]=[]
   let a=inside[inside.length-1],d=plane.distanceToPoint(a.p)
   for(const b of inside){
    const f=plane.distanceToPoint(b.p)
    if((d<0)!==(f<0)){
     const u=d/(d-f)
     const cut={p:a.p.clone().lerp(b.p,u),n:a.n.clone().lerp(b.n,u).normalize()}
     out.push(cut);keep.push(cut)
    }
    if(f<0)out.push(b)
    else keep.push(b)
    a=b;d=f
   }
   emit(out)
   inside=keep
  }
 }
 if(!points.length)return
 const patch=new T.BufferGeometry()
 patch.setAttribute('position',new T.Float32BufferAttribute(points,3))
 patch.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 return patch
}

export function cutPassage(south:T.Group,entry:number){
 const cavity=new T.Box3(V(-3.512,-.365,-21.356),V(3.512,5.116,-14.045))
 const planes=[
  new T.Plane(V(1,0,0),-cavity.min.x),new T.Plane(V(-1,0,0),cavity.max.x),
  new T.Plane(V(0,1,0),-cavity.min.y),new T.Plane(V(0,-1,0),cavity.max.y),
  new T.Plane(V(0,0,1),-cavity.min.z),new T.Plane(V(0,0,-1),cavity.max.z)
 ]
 south.updateWorldMatrix(true,true)
 const local=new T.Matrix4().makeTranslation(entry,0,0).multiply(south.matrixWorld.clone().invert())
 const bounds=new T.Box3(),map=new T.Matrix4(),hidden:T.Mesh[]=[]
 south.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const g=o.geometry as T.BufferGeometry
  if(!g.boundingBox)g.computeBoundingBox()
  map.multiplyMatrices(local,o.matrixWorld)
  bounds.copy(g.boundingBox!).applyMatrix4(map)
  if(!cavity.intersectsBox(bounds))return
  const patch=cavity.containsBox(bounds)?undefined:opening(g,map,planes)
  if(patch)o.geometry=patch
  else hidden.push(o)
 })
 for(const m of hidden)m.removeFromParent()
}

const slate=0x2d3542,cream=0xece5d6,shadow=0x161f28,steel=0x89959e
// The lintel picks up the cut ends of the structure. The pair of
// service doors stands just beyond the last rail post at 21 metres.
export function passage(south:T.Group,entry:number,trim:number,gold:number,classic:boolean){
 cutPassage(south,entry)
 const g=group(south,-entry,0,0)
 g.name='South approach'
 const face=classic?0xd9c5a4:trim,wood=classic?0x76523b:0x374650
 const width=7.752
 box(g,slate,0,5.236,-17.865,width,.526,7.936)
 box(g,shadow,0,2.551,-21.513,6.895,5.102,.422)
 for(const k of [-1,1]){
  // Deep reveals, timber kickboards and splayed sill plates.
  box(g,0x46505a,k*3.53,2.514,-17.72,.651,5.028,7.355)
  for(let i=0;i<11;i++){
   const z=-14.416-.65*i
   box(g,i%2?wood:0x594639,k*3.19,.811,z,.101,1.621,.624)
   box(g,0x7a7a70,k*3.183,3.389,z,.083,3.057,.609)
  }
  for(let i=0;i<4;i++){
   const z=-14.69-2*i
   box(g,slate,k*3.153,3.356,z,.14,3.118,.115)
   box(g,cream,k*3.116,4.624,z,.093,.147,1.45)
   box(g,steel,k*3.231,4.744,z,.466,.124,1.682)
  }
  box(g,gold,k*3.142,1.738,-17.677,.108,.142,7.223)
  // Recessed double gate with its own high glazing bars and pull.
  box(g,wood,k*1.535,1.789,-21.281,3.035,3.569,.125)
  for(let j=0;j<8;j++){
   const x=k*(.225+j*.381)
   box(g,j%3?wood:0x504741,x,1.757,-21.195,.35,3.491,.057)
   box(g,0x344852,x,4.127,-21.215,.332,.809,.062)
  }
  for(const y of [.252,1.687,3.45,4.684])box(g,shadow,k*1.54,y,-21.175,3.082,.113,.064)
  for(const y of [.713,2.737])box(g,0x171e22,k*2.652,y,-21.175,.924,.124,.071)
  rod(g,steel,V(k*.188,1.012,-21.183),V(k*.188,1.476,-21.183),.039,.039,8)
  const jamb=group(g,k*3.508,0,-14.073)
  box(jamb,face,0,2.587,0,.822,5.174,.987)
  box(jamb,slate,0,.474,.014,.932,.943,1.083)
  box(jamb,gold,0,.966,.026,.969,.086,1.129)
  box(jamb,cream,0,4.592,.023,.949,.191,1.142)
  box(jamb,face,0,4.825,.054,1.026,.285,1.189)
  box(jamb,trim,0,2.765,.537,.564,3.335,.108)
  for(const u of [-1,1])box(jamb,gold,u*.245,2.77,.608,.028,3.333,.047)
  for(let j=-1;j<=1;j++)box(jamb,cream,0,2.84+j*.37,.606,.246,.246,.047).rotation.z=Math.PI/4
 }
 for(let j=0;j<4;j++){
  const d=-14.753-j*1.941
  box(g,slate,0,4.872,d,6.458,.223,.211)
  box(g,steel,0,4.74,d,2.47,.114,.467)
  box(g,0xffefcc,0,4.67,d,2.235,.073,.33)
 }
 box(g,face,0,5.517,-14.104,8.148,1.184,1.293)
 box(g,trim,0,5.571,-13.424,7.832,.922,.149)
 for(const h of [5.117,6.014])box(g,gold,0,h,-13.349,8.151,.062,.123)
 box(g,cream,0,6.172,-14.03,8.365,.246,1.847)
 box(g,slate,0,6.329,-14.084,8.572,.14,2.137)
 for(const k of [-1,1]){
  box(g,gold,k*2.241,5.537,-13.313,2.91,.046,.052)
  for(let i=0;i<6;i++)box(g,cream,k*(.854+i*.228),5.624,-13.29,.063,.206,.072).rotation.z=-k*.57
 }
 const shoe=new T.TorusGeometry(.387,.081,7,26,Math.PI*1.283)
 mesh(g,shoe,gold,0,5.633,-13.239).rotation.z=Math.PI*.859
}

// The apron extends outside the travelling shadow map. Integrate the
// lintel, roof, sidewalls and doors along the venue's key direction.
// Positive Z now runs from the ring into the passage.
export function approachSoil(sun:T.Vector3,night:boolean,soft:boolean,low:boolean){
 const bounds=[
  [0,5.241,17.865,7.752,.541,7.936],[0,5.596,14.02,8.53,1.53,1.966],
  [-3.529,2.52,17.536,.829,5.04,7.85],[3.529,2.52,17.536,.829,5.04,7.85],
  [0,2.5,21.31,6.89,5,.415]
 ].map(([x,y,z,w,h,d])=>new T.Box3().setFromCenterAndSize(V(x,y,z),V(w,h,d)))
 const g=new T.PlaneGeometry(6,26,low?16:32,low?78:156)
 const p=g.attributes.position,color=new Float32Array(3*p.count)
 const axis=sun.clone().normalize(),cone=soft||night?.104:.023
 const ray=new T.Ray(),tmp=V()
 const samples=[axis]
 for(let i=0;i<8;i++){
  const a=i*Math.PI*.25
  samples.push(axis.clone().add(V(cone*Math.cos(a),0,cone*Math.sin(a))).normalize())
 }
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),d=13-p.getY(i)
  ray.origin.set(x,.006,d)
  let shade=0
  for(const direction of samples){
   ray.direction.copy(direction)
   if(bounds.some(box=>ray.intersectBox(box,tmp)))shade++
  }
  const wall=Math.exp(-((3-Math.abs(x))**2)*7)
  const recess=1/(1+Math.exp(1.33*(14.385-d)))
  const contact=wall*(.097+.287*Math.exp(-((d-3*Math.round(d/3))**2)*6))
  const occlusion=1-contact-.44*recess-.175*wall*recess
  const roof=shade/samples.length*(night?.32:soft?.45:.66)
  const v=Math.max(.062,occlusion*(1-roof))
  color.set([v*(1-.139*roof),v,v*(1+.23*roof)],3*i)
 }
 g.setAttribute('color',new T.BufferAttribute(color,3))
 return g
}
