import {appearance,headStyle} from './spectator'
import * as T from 'three'
import {figure} from './banks'
import {clip,V} from './mesh'
import type {Course} from '../content/courses'

const {sin,cos}=Math
// Each cut is available in three shirt colours. The choice is independent
// of the occupant's face, skin, hair, props, seat and attention phase.
const palette=[
 [0xe8dfbc,0x2c6898,0xa84032,0xedd694,0x467b77,0xe5edf4,0x464e81,0xfcf2db],
 [0xe3ebf2,0xe7e2ce,0xf7f5ef,0xedf2f5,0xd3e4e9,0xf3c879,0xffebcd,0xb3d4f3],
 [0x2f5983,0xda8844,0x75a8c2,0x315282,0xc56d5a,0x283e6b,0x8ec1c0,0xc58982]
]
export function response(age:number,metres:number,phase:number){
 // A short delay for perception and a longer one toward distant blocks.
 // Weight the local reaction by distance and the individual's attention.
 const t=age-.124-metres*.0073-.154*(.5+.5*sin(phase*4))
 if(!Number.isFinite(t)||t<=0||t>=1.76)return 0
 const strength=(.62+.38*cos(7*phase))/(1+(metres/37)**2)
 return strength*clip(t/.19)*clip((1.76-t)/1.3)**2
}
const skin=[0xcb8c60,0x985b39,0xd99873,0xb47750,0xe4ac81,0x8a5236,0xd49869,0xc28a64]
export type Patron={x:number,y:number,z:number,yaw:number,size:number,width:number,kind:number,shirt:number,phase:number,lean:number,shade:number,row:number,supporter?:boolean,team?:number,grip?:T.Vector3}
export type Bay={x:number,z:number,people:Patron[]}

// The same seats are occupied at every detail level. The upper rows
// use one indexed mesh per section. Each person still has solid depth.
function distant(rows:Patron[],low:boolean,upper:boolean){
 const rgb:number[]=[],pos:number[]=[],tri:number[]=[],ends:number[]=[]
 // On the compact tier, reuse the same vertices, shading and seat
 // assignments in the distance. The second range contains the front
 // and flanks of the figure. Keep the original range for close views.
 const far:number[]=[]
 const dye=new T.Color(),compact=low&&upper
 for(const a of rows){
  ends.push(pos.length/3)
  const k=a.kind,phase=a.phase,n=low?4:upper?5:6
  const turn=a.yaw+.105*sin(phase*3)
  const c=cos(turn),s=sin(turn),rock=.041*sin(phase*1.85),slant=.091*cos(phase*5)
  const head=.042*cos(phase*7.1),roll=.026*sin(phase*3)
  // The seat anchors the pelvis. A forward lean shortens the torso's
  // projection in Y, and brings the shoulders and temples forward.
  const push=sin(a.lean),sink=1-cos(a.lean)
  function vertex(x:number,h:number,v:number,color:number,light=1){
   const shoulder=clip((h-.926)*1.68),neck=clip((h-1.51)*5)
   const rise=Math.max(h-.926,0)
   const X=(x+rock*shoulder+head*neck)*a.width,Z=(v+push*rise)*a.width
   const y=h-.46-sink*rise+x*(slant*shoulder+roll*neck)
   pos.push(a.x+c*X+s*Z,a.y+y*a.size,a.z+c*Z-s*X)
   dye.set(color).multiplyScalar(a.shade*light)
   rgb.push(dye.r,dye.g,dye.b)
  }
  function form(color:number,rings:number[][],torso=false){
   for(let i=0;i<rings.length;i++){
    const [h,w,d,z,light=1]=rings[i],first=pos.length/3
    for(let j=0;j<n;j++){
     const theta=(j+.5)*Math.PI*2/n
     vertex(w*cos(theta),h,z+d*sin(theta),color,light)
     if(i){
      const p=first+j,q=first+(j+1)%n
      tri.push(p-n,p,q,q,q-n,p-n)
      if(low&&j===0){
       // Extend the front edge towards the seat on either side. The
       // side triangles keep the torso readable from an oblique angle.
       far.push(p-n,p,q,q,q-n,p-n)
       if(i===1&&torso)far.push(q-n,q,q+1,p-n,p+3,p)
      }
     }
    }
   }
  }
  // Local +Z always faces the arena. Thin props turn with the sitter.
  function patch(x:number,h:number,w:number,y:number,v:number,col:number,rise=0,depth=0){
   const f=pos.length/3
   for(let j=0;j<4;j++){
    const side=j%2?1:-1,up=j<2?-1:1
    vertex(x+w*side,h+up*y+rise*side,v+up*depth,col,j<2?.74:1)
   }
   tri.push(f,f+1,f+3,f,f+3,f+2)
   if(low&&w>=.1)far.push(f,f+1,f+3,f,f+3,f+2)
  }
  const style=headStyle(k,appearance(phase)),{cap,glasses,brim}=style
  const crown=cap?style.hat:style.hair
  const cloth=a.supporter?(phase>3.5?0xd56428:0xed9840):palette[a.shirt][k]
  const camera=a.team===undefined&&(k===0||k===6),paper=a.team===undefined&&(k===2||k===5)
  const width=[1.04,.96,.87,1.04,.94,1,.9,1.06][k]*(low?1.1:1)
  const chest=.26*width,chin=1.515+.018*cos(3.6*phase)
  const light=.98+.145*sin(phase*3.46)
  form(cloth,[[.87,.222*width,.182,.042,.32],[1.375,chest,.173,.028,light],[1.454,chest*.857,.141,.024,1.09*light],[chin-.033,.095,.094,.026,.88*light]],true)
  form(skin[k],[[chin-.047,.072,.077,.039,.49],[chin+.005,.084,.105,.053,.59],[chin+.068,.112,.128,.064,.81],[chin+.217,.127,.137,.046,.98]])
  if(!upper&&(k===3||k===7))for(const y of [1.305,1.362])patch(0,y+.013,.19*width,.013,.207,k===3?0xc65a3c:0x416b89)
  if(upper&&phase>5.51){
   const seam=a.shirt===1?0x23496a:0xf0e9db
   for(const h of [1.19,1.267,1.344])patch(0,h,.186*width,.015,.214,seam)
  }
  const rim=cap?brim?.202:.15:.117
  const hat=[[chin+.184,rim,cap?.178:.143,cap?.076:.035,.7],[chin+.26,.127,.142,.038,1.06],[chin+.304,.078,.094,.039,1.11]]
  hat.push([chin+.324,.002,.002,.033])
  form(crown,hat)
  if(cap)patch(0,chin+.19,brim?.175:.114,.013,.206,crown,roll*.42,-.028)
  if(style.long)for(const j of [-1,1])patch(j*.102,chin+.067,.025,.139,.051,style.hair,j*.019,-.04)
  if(style.beard)patch(0,chin+.028,.064,.027,.155,style.hair,0,.02)
  if(glasses){
   if(low)patch(0,chin+.155,.103,.023,.183,0x172436)
   else{
    for(const j of [-1,1])patch(j*.05,chin+.154,.044,.021,.19,0x172436,.003*j,-.005)
    patch(0,chin+.16,.015,.006,.193,0x302b23)
   }
  }
  else if(!camera)for(const j of [-1,1])patch(.041*j,chin+.154,.015,.009,.176,0x291e1a)
  if(!camera){
   patch(0,chin+.068,.033,.007,.186,0x703c36)
   if(!low){
    const f=pos.length/3
    vertex(-.019,chin+.094,.18,skin[k],.74)
    vertex(.019,chin+.094,.18,skin[k],.88)
    vertex(0,chin+.103,.216,skin[k],1.13)
    vertex(0,chin+.156,.183,skin[k],.8)
    tri.push(f,f+2,f+3,f+2,f+1,f+3,f,f+1,f+2)
   }
  }
  const trousers=[0x343745,0x967c52,0x243952,0x423a31,0x303451,0x243955,0x685a4d,0x162734][k]
  if(!low){
   form(trousers,
     [[.743,.187,.172,.224,.48],[.957,.238,.241,.22,.8],[1.015,.165,.165,.186]])
  }
  if(a.row===0)for(const j of [-1,1]){
   const f=pos.length/3
   for(let i=0;i<2;i++){
    const leg=(j*.125)+(i?.077:-.077)
    vertex(leg,.921,.121,trousers,.63)
    vertex(leg,.969,.399,trousers,1.15)
    vertex(leg,.86,.409,trousers,.77)
    vertex(j*.125+(i?.051:-.051),.537,.352,k===1||k===5||k===6?skin[k]:trousers,.46)
   }
   for(let r=0;r<3;r++){
    tri.push(f+r,f+r+1,f+r+5,f+r,f+r+5,f+r+4)
    if(low&&r!==0)far.push(f+r,f+r+1,f+r+5,f+r,f+r+5,f+r+4)
   }
  }
  // Creased triangles run around the outside of each forearm. They
  // terminate at the lap, a programme or the two eyepieces. Fingers
  // and raised cameras use separate volumes in the close-range model.
  for(const j of [-1,1]){
   const f=pos.length/3
   const waving=a.team!==undefined&&j===1
   const elbow=waving?1.262:camera?1.345:1.135+.05*sin(phase+2*j)
   const hand=waving?1.506:camera?chin+.118:paper?1.206:k===7?1.091:1.036+j*.032
   const x=j*(waving?.221:camera?.103:paper?.159:k===7?.16:.06)
   const reach=waving?.35:camera?.242:paper?.31:.337
   const e=j*(chest-.014),z=camera?.232:.143
   vertex(j*(chest-.06),1.407,.115,cloth,1.08)
   vertex(j*(chest+.023),elbow,z,skin[k],.8)
   vertex(j*(chest-.056),elbow+.039,z+.075,skin[k],1.04)
   vertex(x,hand,reach,skin[k],.88)
   if(waving)a.grip=V().fromArray(pos,pos.length-3)
   vertex(x-j*.047,hand+.034,reach-.026,skin[k],.77)
   const t=(i:number,b:number,d:number)=>j<0?tri.push(f+i,f+d,f+b):tri.push(f+i,f+b,f+d)
   t(0,2,1);t(2,3,1);t(2,4,3)
   if(compact){
    vertex(e,elbow-.032,z-.031,skin[k],.54)
    t(1,3,5);t(0,1,5)
   }
   if(low){
    far.push(...tri.slice(compact?-15:-9,compact?-9:-3))
   }
   if(!compact){
    vertex(e-j*.058,elbow+.107,z-.031,cloth,.66)
    vertex(e,elbow-.034,z-.051,skin[k],.52)
    t(0,5,2);t(2,5,4);t(1,3,6);t(0,1,6)
   }
  }
  if(paper)patch(0,1.207,.136,.088,.36,0xeee7d8,.025*sin(phase),-.043)
  if(camera)patch(0,chin+.117,.104,.058,.273,0x13202a)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(tri);g.computeVertexNormals()
 if(low){
  g.setIndex([...tri,...far]);g.setDrawRange(0,tri.length)
  g.userData.near=tri.length
  g.userData.far=far.length
 }
 if(!upper)g.userData.ends=[...ends,pos.length/3]
 return g
}

export function terraces(sc:T.Scene,c:Course,low:boolean,bays:Bay[]){
 const mat=new T.MeshLambertMaterial({vertexColors:true})
 const group=(p:Patron[],name:string)=>{
  const m=new T.Mesh(distant(p,low,name==='rear'),mat)
  m.name='Tier '+name;m.userData.patrons=p.length
  if(low){
   const g=m.geometry
   g.computeBoundingSphere()
   const center=g.boundingSphere!.center
   const inward=new T.Vector3()
   for(const person of p){
    inward.x+=sin(person.yaw)
    inward.z+=cos(person.yaw)
   }
   inward.normalize()
   const delta=new T.Vector3()
   // Select from the actual camera so a replay zoom can restore detail
   // immediately, independent of the horse's position or the last seek.
   m.onBeforeRender=(renderer,scene,cam)=>{
    const lens=cam as T.PerspectiveCamera
    delta.setFromMatrixPosition(lens.matrixWorld).sub(center)
    const distance=delta.length()
    // A metre of height projects to about 16 pixels at this limit on
    // a 384-line buffer. Keep the original range at steep angles and
    // at larger drawing sizes where the missing detail would be visible.
    const focal=.5*renderer.domElement.height*lens.projectionMatrix.elements[5]
    const far=lens.isPerspectiveCamera&&inward.dot(delta)>.67*distance&&distance>Math.max(24,focal/16)
    g.setDrawRange(far?g.userData.near:0,far?g.userData.far:g.userData.near)
   }
  }
  sc.add(m);return m
 }
 const front=bays.map(b=>{
  const depth=low?3:4
  const people=b.people.filter(p=>p.row<depth)
  group(b.people.filter(p=>p.row>=depth),'rear')
  const mesh=group(people,'front')
  const p=mesh.geometry.getAttribute('position') as T.BufferAttribute
  p.setUsage(T.DynamicDrawUsage)
  return {...b,people,mesh,atRest:p.array.slice(),moved:false}
 })
 const cap=Array.from({length:8},(_,k)=>front.reduce((n,b)=>n+b.people.filter(a=>a.kind===k).length,0))
 const batches:T.InstancedMesh[]=[]
 const parts=Array.from({length:8},(_,k)=>{
  const f=figure(k,low,false,true,palette[0][k])
  const add=(geo:T.BufferGeometry,label:string,capacity=cap[k])=>{
   const m=new T.InstancedMesh(geo,mat,Math.max(1,capacity))
   m.name='Terrace '+k+' '+label
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;m.visible=false
   m.frustumCulled=false
   batches.push(m);sc.add(m);return m
  }
  // The three heads share a total capacity equal to the occupied
  // front seats of this body type, regardless of the viewing distance.
  const sizes=[0,1,2].map(v=>front.reduce((n,b)=>n+b.people.filter(a=>a.kind===k&&appearance(a.phase)===v).length,0))
  const heads=[add(f.head,'head',sizes[0])]
  const tops=palette.map((row,index)=>{
   if(!index)return add(f.body,'0 body')
   const spare=figure(k,low,false,true,row[k],index)
   spare.base.dispose();heads.push(add(spare.head,index+' head',sizes[index]))
   return add(spare.body,index+' body')
  })
  return {legs:add(f.base,'legs'),tops,heads}
 })
 const anchor=new T.Matrix4(),pivot=new T.Matrix4(),body=new T.Matrix4(),head=new T.Matrix4()
 const scale=V(),tint=new T.Color(),rotation=new T.Euler(0,0,0,'YXZ')
 return (s:Float32Array)=>{
  const time=s[0]/120,x=s[1],z=-s[2]
  let rail=-1,age=Infinity
  if(c.mode!==1)for(let i=0;i<c.g.length;i++){
   const tick=Math.abs(s[64+i]),delta=(s[0]-tick)/120
   if(tick&&delta>=0&&delta<age&&delta<3.25){rail=i;age=delta}
  }
  const point=rail<0?undefined:c.g[rail].p
  for(const m of batches)m.count=0
  for(const b of front){
   const dist=Math.hypot(x-b.x,z-b.z)
   b.mesh.visible=dist>(low?12.8:23)
   const distance=point?Math.hypot(point[0]-b.x,point[1]+b.z):Infinity
   if(!b.mesh.visible&&b.moved){
    // A pass beside the stand may replace a reacting block with the
    // articulated figures. Do not preserve a hidden lean across seeks.
    const attribute=b.mesh.geometry.getAttribute('position') as T.BufferAttribute
    attribute.array.set(b.atRest);attribute.needsUpdate=true;b.moved=false
   }
   if(b.mesh.visible){
    // Lean the first rows toward a falling rail, measured from their
    // fixed seat. Always start from the original positions on a seek.
    if(b.moved||distance<66){
     const p=b.mesh.geometry.getAttribute('position') as T.BufferAttribute
     const ends=b.mesh.geometry.userData.ends as number[]
     let changed=false
     p.array.set(b.atRest)
     if(distance<66)for(let j=0;j<b.people.length;j++){
      const a=b.people[j],lean=response(age,distance,a.phase)
      if(lean<=0)continue
      changed=true
      for(let h=ends[j];h<ends[j+1];h++){
       const k=3*h,weight=clip((b.atRest[k+1]-a.y-.46)*1.3)*lean
       p.array[k]+=.132*sin(a.yaw)*weight
       p.array[k+1]-=.038*weight
       p.array[k+2]+=.132*cos(a.yaw)*weight
      }
     }
     if(changed||b.moved)p.needsUpdate=true
     b.moved=changed
    }
    continue
   }
   for(const a of b.people){
    const g=parts[a.kind],i=g.legs.count
    if(i>=g.legs.instanceMatrix.count)throw Error('Spectator batch too small')
    const lean=response(age,distance,a.phase)
    const view=Math.atan2(x-a.x,z-a.z)-a.yaw
    const camera=a.kind===0||a.kind===6
    const tracking=Math.tanh(sin(view)*1.24)*(.62+.27*sin(a.phase*2))
    const swing=tracking*(camera?.85:.26),attend=tracking*(camera?.06:.67)
    const quiet=c.mode===1?.31:1
    const shift=.019*quiet*Math.sin(time*1.43+a.phase)+.19*lean
    // Keep both feet and the point of support fixed as the upper body turns.
    anchor.makeRotationY(a.yaw).scale(scale.set(a.width,a.size,a.width)).setPosition(a.x,a.y-.46*a.size,a.z)
    body.makeRotationFromEuler(rotation.set(a.lean+shift,swing,.023*sin(a.phase*4+time*.7))).setPosition(0,.926,0)
    body.multiply(pivot.makeTranslation(0,-.926,0)).premultiply(anchor)
    head.makeRotationFromEuler(rotation.set(.063+.034*cos(a.phase+time)*quiet,attend+shift,-shift))
    head.setPosition(0,1.56,.04).premultiply(body)
    tint.setScalar(a.shade)
    for(const [m,transform] of [[g.legs,anchor],[g.tops[a.shirt],body],[g.heads[appearance(a.phase)],head]] as const){
     m.setColorAt(m.count,tint);m.setMatrixAt(m.count,transform);m.count++
    }
   }
  }
  for(const m of batches){
   m.visible=m.count>0
   if(!m.visible)continue
   m.instanceMatrix.needsUpdate=true;m.instanceColor!.needsUpdate=true
  }
 }
}
