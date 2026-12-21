import {daylightAxis} from './mast'
import {headStyle} from './spectator'
import * as T from 'three'
import {Course,Gate,terrain} from '../content/courses'
import {V,rand,clip} from './mesh'
const {sin,cos,atan2,hypot}=Math

// Coordinates here are in the local frame of each question. +f follows the
// direction of travel. The two legal lines are on the inside of both ropes.
export function ropeOffset(c:Course,g:Gate){
 return c.g.some(q=>q.num===g.num&&q.alt)?15.25:g.num===11||g.num===26?9:6.7
}
export function audience(c:Course){
 const seats=[]
 for(const g of c.g.filter(q=>q.k&&!q.alt)){
  const river=g.num===11||g.num===26,rope=ropeOffset(c,g)
  const random=rand(13877*g.num+456)
  for(const side of [-1,1]){
   const count=river?17:6
   let f=river?-6.65:-3.5,group=0,kind=Math.floor(random()*8)
   for(let i=0;i<count;i++){
    if(i===group){
     if(i)f+=.75+random()*.75
     group+=2+Math.floor(3*random())
    }
    f+=.74+.17*random()
    // Keep a clear apron around the officials' canopy on the exit bank.
    const margin=.76+random()*(river&&side===1&&f>7?.37:1.05)
    const d=(rope+margin)*side
    const x=g.p[0]+g.d[0]*f+g.d[1]*d,z=-g.p[1]-g.d[1]*f+g.d[0]*d
    const width=.87+.22*random(),height=.873+.17*random()
    const angle=atan2(g.p[0]-x+(river?5:1)*g.d[0],-g.p[1]-z-(river?5:1)*g.d[1])+(random()-.5)*.46
    kind=(kind+1+Math.floor(random()*6))%8
    seats.push({gate:g.num,x,z,y:terrain(x,-z),angle,kind,width,height,phase:random()*6.28,attention:.45+.55*random(),side,f,margin})
   }
  }
 }
 return seats
}

// Indexed colour profiles, with the positive Z axis toward the course.
// Separate instanced legs, torso and head let the feet remain planted.
const white=0xf9f1da,ink=0x18222e
export function figure(k:number,low:boolean,far=false,seated=false,shirt?:number,variant=0,deck=false){
 let p:number[]=[],co:number[]=[],idx:number[]=[]
 const n=far?4:low?6:9
 const dye=new T.Color()
 function rings(col:number,profile:number[][],sides=n,transform?:T.Matrix4){
  const start=p.length/3
  for(const [i,[h,w,d,x=0,z=0,shade=1]] of profile.entries()){
   dye.set(col).multiplyScalar(shade)
   for(let j=0;j<sides;j++){
    const a=(j+.5)*2*Math.PI/sides
    const v=V(x+w*cos(a),h,z+d*sin(a))
    if(transform)v.applyMatrix4(transform)
    p.push(v.x,v.y,v.z);co.push(dye.r,dye.g,dye.b)
    const q=start+i*sides+j,b=start+i*sides+(j+1)%sides
    if(i)idx.push(q-sides,q,b,b,b-sides,q-sides)
   }
  }
 }
 function bulb(c:number,x:number,y:number,z:number,w:number,h:number,d:number,sides=low?6:8){
  const bottom=[y-h,.001,.001,x,z,.7],mid=[y,w,d,x,z],end=[y+h,.001,.001,x,z]
  rings(c,low?[bottom,mid,end]:[bottom,[y-.62*h,.81*w,.81*d,x,z,.92],mid,[y+.62*h,.81*w,.81*d,x,z],end],sides)
 }
 function limb(c:number,a:T.Vector3,b:T.Vector3,w:number,r:number,depth=1){
  const transform=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())).setPosition(a)
  rings(c,[[0,w,w*depth],[a.distanceTo(b),r,r*depth]],far?4:low?5:7,transform)
 }
 function block(c:number,x:number,y:number,z:number,w:number,h:number,d:number,rx=0,ry=0){
  const t=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,0)).setPosition(x,y,z)
  rings(c,[[-h,.001,.001],[-h,w*1.415,d*1.415],[h,w*1.415,d*1.415],[h,.001,.001]],4,t)
 }
 const finish=()=>{
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(co,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  p=[];co=[];idx=[]
  return geo
 }
 const skin=[0xcb8c60,0x985b39,0xd99873,0xb47750,0xe4ac81,0x8a5236,0xd49869,0xc28a64][k]
 const style=headStyle(k,variant),hair=style.hair
 const cloth=shirt??[0xe8dfbc,0x2c6898,0xa84032,0xedd694,0x467b77,0xe5edf4,0x464e81,0xfcf2db][k]
 const pant=[0x454451,0xc39d66,0x264063,0x493a36,0x444866,0x284459,0x635544,0x203d55][k]
 const shorts=k===1||k===5||k===6,camera=k===0||k===6,program=k===2||k===5
 const top=[1.11,.99,.88,1.04,.94,1,.95,1.06][k]
 const weight=k%2?.03:-.03
 const headY=1.56,headZ=.04
 for(const j of [-1,1]){
  const x=j*(.111+(k%3)*.022),z=j*(k%2?.091:-.05)
  if(seated){
   const hip=V(j*.1,.911,0),knee=V(j*.135,.958,.376),ankle=V(j*.137,.562,.348-.055*j)
   limb(pant,hip,knee,.107,.083)
   bulb(pant,knee.x,knee.y,knee.z,.08,.079,.083)
   limb(shorts?skin:pant,knee,ankle,.073,.048)
   bulb(ink,ankle.x,.538,ankle.z+.057,.071,.056,.133)
   continue
  }
  const knee=V(j*.112,.51,z*.61+.05)
  const ankle=V(x,.078,z)
  const hip=V(j*.094+weight*.74,.92,0)
  if(far)limb(pant,ankle,hip,.076,.111)
  else{
   limb(shorts?skin:pant,ankle,knee,.064,.085,1.12)
   limb(pant,knee,hip,.092,.105,1.22)
   if(shorts)limb(pant,knee.clone().add(V(0,-.029,0)),hip,.104,.114,1.16)
   else bulb(pant,knee.x,knee.y,knee.z,.086,.098,.1)
   rings(k%3===1?white:ink,[[.003,.083,.152,x,z+.048,.55],[.054,.087,.158,x,z+.05],[.122,.066,.075,x,z]])
   if(!low&&shorts)limb(white,ankle,V(x,.168,z+.009),.07,.073)
  }
 }
 rings(pant,[[.795,.109,.072,weight,0,.6],[.86,.209,.139,weight],[.962,.196,.125,weight]])
 const base=finish()
 rings(cloth,[[.893,.215,.152,weight*.7,0,.67],[.924,.223,.161,weight*.7,0,.95],[1.035,.192*top,.148,weight,0,.94],[1.241,.189*top,.144,0,.015],[1.409,.226*top,.157,0,.028],[1.483,.215*top,.112,0,.03],[1.529,.067,.071,0,.032,.72]])
 if(far&&deck)rings(skin,[[1.46,.08,.079,0,.036,.57],[1.635,.072,.079,0,.04,.85]])
 if(!far){
  rings(skin,[[1.495,.078,.083,0,.036,.56],[1.633,.073,.081,0,.041,.91]])
  if(k%2===0)rings(k===0?ink:white,[[1.49,.104,.12,0,.043],[1.536,.089,.099,0,.039]])
  if((seated||deck)&&!low){
   const fold=shirt===white?0x334457:k%2?0x38425a:white
   // Short placket, two folded collar tips and a shadow under the jaw.
   if(k===2||k===5||k===6){
    block(fold,0,1.407,.192,.013,.063,.005,-.32)
    for(const j of [-1,1])block(cloth,.064*j,1.474,.158,.041,.043,.009,-.28,j*.38)
   }
   for(const j of [-1,1]){
    const light=new T.Color(cloth).multiplyScalar(.78).getHex()
    limb(light,V(.21*j*top,1.418,.096),V(.137*j*top,1.359,.158),.009,.003)
   }
  }
  if(k===3||k===7)for(const y of [1.305,1.362])rings(k===3?0xc65a3c:0x416b89,[[y,.224,.158,0,.023],[y+.026,.229,.162,0,.024]])
 }
 for(const j of [-1,1]){
  const shoulder=V(j*.187*top,1.405,.021)
  let elbow=V(j*.272,1.15,-.034),hand=V(j*.216,.92,.093)
  if(camera){elbow.set(j*.252,1.346,.273);hand.set(j*.101,1.673,.245)}
  else if(program){elbow.set(j*.237,1.141,.102);hand.set(j*.142,1.191,.359)}
  else if(k===3||k===4&&j===1){elbow.set(j*.361,1.185,-.056);hand.set(j*.217,1.046,.09)}
  else if(k===7||k===1&&j===-1){elbow.set(j*.236,1.161,.115);hand.set(-j*.118,1.281+.048*j,.221)}
  if(seated&&!camera&&!program){
   elbow.set(j*.244,1.156,.088)
   hand.set(j*(k===7?.178:.064),1.078+.014*j,.338)
  }
  if(far&&deck&&program)block(white,.076*j,1.215,.348,.084,.127,.006,-.54,.34*j)
  if(far){limb(skin,elbow,hand,.058,.052);limb(cloth,shoulder,elbow,.084,.065);continue}
  limb(skin,shoulder,elbow,.077,.062)
  const cuff=shoulder.clone().lerp(elbow,.65)
  limb(cloth,shoulder,cuff,.094,.083)
  bulb(cloth,shoulder.x,shoulder.y,shoulder.z,.098,.084,.105)
  bulb(skin,elbow.x,elbow.y,elbow.z,.069,.066,.067)
  limb(skin,elbow,hand,.069,.04)
  bulb(skin,hand.x,hand.y,hand.z,.053,.079,.057)
  if(j===-1&&!low)limb(ink,elbow.clone().lerp(hand,.74),elbow.clone().lerp(hand,.81),.053,.053)
  if(program){
   block(white,.076*j,1.215,.348,.084,.127,.006,-.54,.34*j)
   block(j===1?0xeab04c:0x2f668e,.076*j,1.212,.361,.063,.07,.007,-.54,.34*j)
  }
  if(camera)limb(ink,V(j*.108,1.492,-.016),hand,.009,.007)
 }
 const body=finish()
 // Head origin is the base of the skull. Props touching the eyes rotate with it.
 rings(skin,[[.003,.031,.059,0,.034,.6],[.03,.077,.094,0,.017,.75],[.113,.102,.122,0,.007],[.192,.104,.116],[.25,.062,.081],[.26,.001,.001]])
 rings(hair,[[((seated||deck)?style.long:k===2||k===4)?-.071:.073,.098,.064,0,-.077,.71],[.178,.114,.131,0,-.016],[.248,.095,.117,0,-.012],[.283,.026,.044,0,-.018]])
 if(far&&deck){
  if(style.cap){
   rings(style.hat,[[.183,.128,.15],[.269,.114,.125],[.304,.001,.001]],6)
   bulb(style.hat,0,.19,style.brim?.004:.093,style.brim?.2:.114,.015,style.brim?.208:.156)
  }
  if(style.glasses)block(ink,0,.126,.114,.088,.021,.008)
  if(camera)block(ink,0,.109,.223,.102,.063,.108)
 }
 if(!far){
  const shades=style.glasses
  for(const j of [-1,1]){
   bulb(skin,j*.099,.113,-.013,.022,.046,.024)
   if(shades)block(0x182938,j*.046,.127,.117,.044,.026,.01,0,.36*j)
   else bulb(0x281a13,j*.045,.126,.118,.013,.008,.008)
   if(shades)block(ink,j*.097,.132,.056,.006,.007,.061,0,-j*.076)
   if(!low&&!shades){
    block(hair,j*.044,.149,.117,.027,.005,.003,0,.34*j)
    if(seated||deck){
     bulb(0xd1bc9d,j*.043,.126,.121,.015,.005,.006,6)
     bulb(0x261d19,j*.043,.126,.126,.006,.005,.004,6)
    }
   }
  }
  if(shades)block(ink,0,.133,.125,.027,.009,.009)
  bulb(skin,0,.101,.127,.021,.039,.026)
  if(!low)bulb(0x793d32,0,.056,.119,.028,.006,.005)
  if((seated||deck)&&!low){
   const shadow=new T.Color(skin).multiplyScalar(.63).getHex()
   for(const j of [-1,1]){
    bulb(shadow,.012*j,.086,.144,.006,.003,.004,5)
    bulb(shadow,j*.111,.114,.004,.009,.025,.01,5)
   }
   if(!style.cap){
    for(let u=-2;u<=2;u++)bulb(hair,u*.038,.224+.012*sin(k+u),.071-.014*Math.abs(u),.041,.048,.05,6)
   }
  }
  if(style.beard)rings(hair,[[.001,.038,.052,0,.049,.49],[.035,.083,.099,0,.023,.78],[.073,.096,.091,0,.008]])
  if((seated||deck)&&style.long)for(const j of [-1,1])bulb(hair,j*.093,.058,-.051,.037,.141,.066)
  if(style.cap){
   const col=style.hat
   if(!low&&(seated||deck))rings(new T.Color(col).multiplyScalar(.51).getHex(),[[.2,.124,.147],[.215,.122,.145]])
   rings(col,[[.183,.122,.146,0,0,.85],[.269,.112,.118],[.303,.062,.067],[.304,.001,.001]])
   bulb(col,0,.19,style.brim?.004:.093,style.brim?.2:.114,.015,style.brim?.208:.156,10)
  }
  if(k===0){
   block(0x373a3d,0,.109,.19,.102,.064,.047)
   for(const [z,r,col] of [[.266,.059,ink],[.33,.055,0x475663],[.339,.042,0x183646]])
    limb(col,V(0,.102,z-.035),V(0,.102,z+.006),r,r)
   bulb(0x334859,0,.102,.347,.044,.044,.009)
  }
  if(k===6)for(const j of [-1,1]){
   limb(ink,V(j*.046,.126,.132),V(j*.061,.126,.312),.033,.049)
   bulb(0x425b68,j*.061,.126,.313,.046,.048,.007)
  }
 }
 return {base,body,head:finish(),headY,headZ}
}

// Only nearby people use the detailed meshes. Pose is a pure function of
// location and simulation tick, including after a backwards seek.
// Bank shadows outside the moving light frustum. The centre pools
// under both shoes, then fades through a wider lobe away from the sun.
function contactGeometry(low:boolean){
 const g=new T.BufferGeometry(),p:number[]=[],c:number[]=[],idx:number[]=[]
 const sides=10
 for(const [row,[along,across,drift,dark]] of [
  [0,0,0,.78],[.18,.215,.014,.61],[.268,.279,.05,.41],
  [.33,.304,.124,low?.225:.084],[.428,.40,.143,0]
 ].entries()){
  for(let j=0;j<(row?sides:1);j++){
   const v=j*2*Math.PI/sides
   p.push(across*cos(v),.004,drift+along*sin(v))
   c.push(1,1,1,dark)
   if(!row)continue
   const a=1+(row-1)*sides+j,b=1+(row-1)*sides+(j+1)%sides
   if(row===1)idx.push(0,b,a)
   else idx.push(a-sides,b,a,b,b-sides,a-sides)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(c,4))
 g.setIndex(idx)
 return g
}

export function fieldAudience(sc:T.Scene,c:Course,low:boolean,people=audience(c)){
 const mat=new T.MeshLambertMaterial({vertexColors:true})
 const batches:T.InstancedMesh[]=[]
 function add(geometry:T.BufferGeometry,kind:number,far:boolean,label:string){
  const m=new T.InstancedMesh(geometry,mat,people.filter(p=>p.kind===kind).length)
  m.name='Bank '+(far?'far ':'near ')+kind+' '+label
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(m.count*3),3).setUsage(T.DynamicDrawUsage)
  m.castShadow=!low&&!far;m.receiveShadow=!far
  m.count=0
  batches.push(m);sc.add(m)
  return m
 }
 const groups=Array.from({length:8},(_,k)=>[false,true].map(far=>{
  const {base,body,head,headY,headZ}=figure(k,low,far)
  return {base:add(base,k,far,'legs'),body:add(body,k,far,'body'),head:add(head,k,far,'head'),headY,headZ}
 }))
 const contacts=new T.InstancedMesh(contactGeometry(low),new T.MeshBasicMaterial({
  vertexColors:true,color:0x271f19,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
 }),people.length)
 contacts.name='Bank contact'
 contacts.instanceMatrix.setUsage(T.DynamicDrawUsage)
 contacts.count=0;sc.add(contacts);batches.push(contacts)
 const sun=daylightAxis(0),away=atan2(-sun.x,-sun.z)
 const floor=people.map(a=>{
  const slopeX=terrain(a.x+.5,-a.z)-terrain(a.x-.5,-a.z)
  const slopeZ=terrain(a.x,-a.z-.5)-terrain(a.x,-a.z+.5)
  const base=new T.Matrix4().makeRotationY(a.angle).scale(V(a.width,a.height,a.width)).setPosition(a.x,a.y-.007,a.z)
  const shade=new T.Matrix4().makeRotationY(away).scale(V(a.width,1,a.height)).setPosition(a.x,a.y,a.z)
  // Shear along the ground without leaning the torso downhill.
  for(const frame of [base,shade]){
   const e=frame.elements
   e[1]=e[0]*slopeX+e[2]*slopeZ
   e[9]=e[8]*slopeX+e[10]*slopeZ
  }
  return {base,shade}
 })
 const pivot=new T.Matrix4(),root=new T.Matrix4(),neck=new T.Matrix4(),rot=new T.Euler(0,0,0,'YXZ')
 const tint=new T.Color(),fade=new T.Matrix4()
 return (s:Float32Array)=>{
  for(const m of batches)m.count=0
  const t=s[0]/120
  for(let i=0;i<people.length;i++){
   const a=people[i]
   const x=s[1]-a.x,z=-s[2]-a.z,d=hypot(x,z)
   if(d>(low?124:208))continue
   const far=d>(low?33:54)+a.phase
   const g=groups[a.kind][+far],id=g.body.count
   const prop=a.kind===0||a.kind===6
   const delta=atan2(x,z)-a.angle
   const attention=a.attention*clip((38-d)/22)
   const focus=1.12*Math.tanh(1.28*sin(delta))*attention
   const idle=.04*sin(a.phase+t*.65)
   const follow=(prop?.81:.32)*focus
   const roll=.019*sin(a.phase*7+t*.8)
   const bend=.025+.022*sin(t*.72+a.phase)
   // Rotate at the waist. Feet stay fixed even for a photographer
   // following the horse the entire way along the water.
   const {base:planted,shade}=floor[i]
   if(d<50){
    const radius=clip((50-d)/15)
    fade.makeScale(radius,1,radius).premultiply(shade)
    contacts.setMatrixAt(contacts.count++,fade)
   }
   root.makeRotationFromEuler(rot.set(bend,follow+idle,roll)).setPosition(0,.94,0)
   root.multiply(pivot.makeTranslation(0,-.94,0)).premultiply(planted)
   neck.makeRotationFromEuler(rot.set(-bend*.48+.042*sin(t*1.6+a.phase),(prop?.04:.67)*focus+.039*sin(a.phase*3+t*.97),-roll))
   neck.setPosition(0,g.headY,g.headZ).premultiply(root)
   tint.setScalar(.84+.22*cos(a.phase*17))
   g.base.setMatrixAt(id,planted);g.base.setColorAt(id,tint);g.base.count++
   g.body.setMatrixAt(id,root);g.body.setColorAt(id,tint);g.body.count++
   g.head.setMatrixAt(id,neck);g.head.setColorAt(id,tint);g.head.count++
  }
  for(const m of batches){
   m.visible=m.count>0
   if(!m.visible)continue
   m.instanceMatrix.needsUpdate=true
   if(m.instanceColor)m.instanceColor.needsUpdate=true
   m.computeBoundingSphere()
  }
 }
}
