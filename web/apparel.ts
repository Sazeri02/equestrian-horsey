import {broadcloth} from './weave'
import type {seatPanel} from './seat-panel'
import * as T from 'three'
import {V,clip,mesh,loft,curve,group,oval,box,bake,material,rand} from './mesh'
type Row=[number,number,number,number?,number?]
// Centre distance in limb segments, front and lateral radii, value, fold.
const breeches:Row[]=[
 [-.19,.002,.002,.75],[-.161,.069,.067,.82],[-.107,.096,.091,.91],[0,.112,.107],[.119,.117,.106],[.231,.111,.103],
 [.35,.107,.098],[.52,.097,.088],[.67,.085,.08],[.75,.081,.076,.95],[.8,.078,.073,1,.001],
 [.844,.076,.071,.99,.004],[.883,.075,.068,.95,-.002],[.91,.075,.068,1,.004],[.944,.073,.067,.95,-.001],
 [.984,.072,.066,1,.003],[1.03,.069,.065],[1.088,.066,.061,1,.001],[1.13,.065,.061,.96,.003],[1.186,.061,.057,.81],[1.244,.053,.049,.73]]
const coat:Row[]=[
 [-.211,.002,.002,.9],[-.196,.037,.035],[-.145,.061,.054],[-.061,.069,.065],[.052,.072,.072],
 [.15,.071,.072],[.38,.066,.065],[.57,.061,.059],[.68,.059,.056,.97,.002],[.75,.058,.054,1,.003],
 [.79,.056,.053,.91,-.001],[.836,.056,.052,1.09,.006],[.867,.055,.052,.78,-.002],[.906,.054,.051,1,.004],
 [.957,.054,.051,.95,-.001],[1.02,.054,.05,1,.004],[1.075,.055,.05,.91,-.002],[1.103,.056,.051,1.04,.004],
 [1.163,.056,.052,1,.001],[1.207,.055,.051],[1.296,.054,.05],[1.52,.049,.046],[1.74,.042,.043],
 [1.81,.042,.042,.87],[1.84,.043,.044,1.04],[1.895,.041,.042],[1.91,.041,.042,.7],[1.916,.035,.036,.62],[1.954,.034,.035,1],
 [1.96,.0345,.0355,.94],[1.963,.033,.034,.78],[1.9635,.029,.03,.59],
 [1.958,.026,.027,.27],[1.948,.014,.015,.12],[1.942,.001,.001,.09]]
const shaft:Row[]=[
 [1.123,.066,.066,.75],[1.129,.078,.072,1.13],[1.149,.077,.071],[1.19,.076,.07],[1.21,.075,.068,.85],
 [1.223,.074,.068,1.07],[1.243,.073,.067],[1.362,.074,.067],[1.47,.075,.066],[1.57,.068,.062],[1.714,.055,.054],
 [1.8,.049,.051,1,.001],[1.854,.05,.051,1,.003],[1.877,.048,.049,.91,-.001],[1.905,.051,.051,1,.002],
 [1.93,.051,.05,.91,-.001],[1.956,.053,.05,1.05,.002],[1.97,.054,.051],
 [1.99,.057,.051],[2.014,.059,.05],[2.027,.054,.047],[2.039,.048,.042],[2.052,.035,.036]]
const cuffEnd=1.24,cuffSlope=.153
// Convert the high outer edge of the boot to a station on the shin.
const cuffRise=(cuffEnd-shaft[0][0])*cuffSlope/.457
// Interpolate extra courses of fabric only where the cloth compresses.
// The leg profile still ends at the same hip and boot opening.
function trouserRows(){
 const result:Row[]=[]
 for(const [i,row] of breeches.entries()){
  const [s,f,w,value=1]=row,next=breeches[i+1]
  result.push([s,f,w,value])
  if(!next)continue
  const n=Math.ceil((next[0]-s)/(s<.35?.021:s<.67?.063:.018))
  for(let j=1;j<n;j++){
   const k=j/n
   result.push([s+(next[0]-s)*k,f+(next[1]-f)*k,w+(next[2]-w)*k,value+((next[3]??1)-value)*k])
  }
 }
 return result
}
const fitted=trouserRows()
function sleeveRows(){
 const rows:Row[]=[]
 for(const [i,row] of coat.entries()){
  const [s,f,w]=row,next=coat[i+1]
  if(s>=1.74){rows.push(row);continue}
  rows.push([s,f,w])
  const steps=Math.ceil((next[0]-s)/(s<-.026?.013:s<.26?.027:s<.56?.054:s<1.31?.016:.044))
  for(let j=1;j<steps;j++){
   const t=j/steps
   rows.push([s+(next[0]-s)*t,f+(next[1]-f)*t,w+(next[2]-w)*t])
  }
 }
 return rows
}
const sleeves=sleeveRows()
function sleeveFold(s:number,rear:number,outside:number,side:number){
 const pleat=(centre:number,width:number)=>{
  const t=(s-centre)/width
  return Math.exp(-t*t)-.81*Math.exp(-((t-1.3)**2))
 }
 // The armhole pulls on the back of the upper arm. Spare fabric
 // gathers inside the crook and fans out across the outer panel.
 const shoulder=.0012*pleat(-.048+.077*rear+.041*outside,.039)
  +.0026*pleat(.136+.14*rear+.038*outside,.044)+.0036*pleat(.28+.18*rear,.046)
  +.0026*pleat(.37+.21*rear-.12*outside+.034*side,.041)
  +.0021*pleat(.515-.142*rear-.136*outside-.038*side,.049)
 const h=.009*side+.023*outside
 const elbow=.0032*pleat(.709-.141*rear+h,.032)+.0045*pleat(.805-.12*rear+h,.029)
  +.0049*pleat(.923-.048*rear-h,.034)+.0047*pleat(1.05+.093*rear-h,.033)
  +.0031*pleat(1.146+.117*rear,.028)
 return clip(.81+.54*outside)*(shoulder*clip(.82+.3*rear)+elbow*clip(.82-.74*rear)
  +.00198*pleat(1.31-.17*rear-.078*outside,.051)
  +.00136*pleat(1.55+.16*rear+.035*outside,.043))
}
function tuck(s:number,back:number,outer:number){
 // Two lines pulled from the hip and a fan of shorter, deeper folds
 // behind the knee. Taper them out over the patella and at the saddle.
 const ridge=(centre:number,width:number)=>{
  const d=(s-centre)/width
  return Math.exp(-d*d)-.78*Math.exp(-((d-1.26)**2))
 }
 const top=.0025*ridge(.104-.093*back,.031)+.0018*ridge(.204-.12*back,.028)
 const knee=.0036*ridge(.809+.121*back,.023)+.0031*ridge(.886+.092*back,.021)
  +.0027*ridge(.972+.054*back,.024)+.0021*ridge(1.059-.017*back,.02)
 return clip(.67+.61*outer)*(top*clip(.93-.75*back)+knee*clip(.82+.85*back))
}
// A short diagonal twill follows the sleeve. Mipmaps average the fine
// thread detail at riding distance.
function wool(){
 const n=128,pixels=new Uint8Array(n*n*4),rng=rand(267)
 for(let i=0;i<n*n;i++){
  const x=i%n,y=Math.floor(i/n)
  const shade=Math.round(213+19*Math.sin((x+y)*Math.PI*.5)+46*(rng()-.5))
  pixels.set([shade,shade,shade,255],i*4)
 }
 const t=new T.DataTexture(pixels,n,n)
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.generateMipmaps=true;t.minFilter=T.LinearMipMapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
 return t
}
export function clothing(parent:T.Group,side:number,low:boolean,kind:'arm'|'leg'|'boot',color:T.Color,seat?:ReturnType<typeof seatPanel>){
 const arm=kind==='arm',boot=kind==='boot',leg=kind==='leg',rows=arm?(low?coat:sleeves):boot?shaft:low?breeches:fitted
 const tailored=arm&&!low
 const n=tailored?36:leg?(low?12:32):low?10:20
 const folds=new Float32Array((leg||arm)&&!low?n*rows.length:0)
 const positions=new T.BufferAttribute(new Float32Array(n*rows.length*3),3).setUsage(T.DynamicDrawUsage)
 const thread:number[]=[]
 const rgb=[],tri=[],circle:number[][]=[]
 for(let j=0;j<n;j++){
  let a=Math.PI*2*j/n
  if(leg&&!low){
   // Pull the neighbours of the outside seam close to the piping.
   const offset=j-(side===1?1:3)*n/4
   if(Math.abs(offset)===1)a-=Math.sign(offset)*.156
   if(Math.abs(offset)===2)a-=Math.sign(offset)*.119
  }
  if(tailored){
   const offset=j-(side===1?1:3)*n/4
   if(Math.abs(offset)===1)a-=Math.sign(offset)*.135
   if(Math.abs(offset)===2)a-=Math.sign(offset)*.098
   a-=side*.365
  }
  circle.push([Math.cos(a),Math.sin(a)])
 }
 for(let i=0;i<rows.length;i++)for(let j=0;j<n;j++){
  const [s,,,value=1]=rows[i],a=i*n+j,b=i*n+(j+1)%n
  if(i)tri.push(a-n,a,b,b,b-n,a-n)
  const seam=j===(side===1?1:3)*Math.round(n/4)
  const tint=color.clone()
  if(arm&&s>1.91)tint.set(0xfff6e1)
  const fade=(seam?(boot?1.32:arm?.81:.89):1)*value
  if(tailored){
   const [rear,z]=circle[j],outside=z*side
   // Keep the visible panel continuous. The texture folds back under
   // the arm, with a flat cut over the top of the shoulder.
   const cap=clip((.025-s)*4.3)
   thread.push((rear*(1-.7*cap)+.18*outside)*1.05,4.1*s+.71*cap*outside)
   tint.multiplyScalar(255/213)
   if(s<.55){
    // Topstitching at the sleeve head runs back into the armhole.
    const arc=(s+.129+.055*rear-.169*(1-outside))/.025
    const seam=Math.exp(-arc*arc),stitch=Math.exp(-((arc-1.17)**2))
    tint.multiplyScalar(1+(.31*stitch-.39*seam)*clip(2.25*outside))
   }
  }
  if(tailored&&s<=1.91){
   const [rear,z]=circle[j],outer=z*side
   const fold=folds[a]=s<1.6?sleeveFold(s,rear,outer,side):0
   const armpit=clip(-outer*1.37)*clip((.53-s)*3)
   const roll=clip(1-Math.abs(s-.946)*2.4)*clip(-rear)
   tint.multiplyScalar(1.06+.11*outer-.32*armpit-.24*roll+fold*(s<.42?79:68))
  }
  if(leg){
   const [back,lateral]=circle[j],outer=lateral*side
   if(!low)folds[a]=tuck(s,back,outer)
   const contact=clip(.42-.64*outer+.33*back)
   const seamShade=.155*clip((-s-.143)*20)*clip(-outer*4)
   const upper=.398+.028*outer+.043*back+seamShade
   const cuff=clip((s-shaft[0][0]+cuffRise*outer+.065)/.078)
   const lower=.09+.3*contact+.28*clip(1-s*3.6)+.34*cuff*cuff*(3-2*cuff)
   const shade=upper+(lower-upper)*clip((s+.17)*3)
   const crease=low?0:folds[a]*(s>.67?39:27)
   // A tonal suede panel wraps the seat and sweeps down the inside
   // of the knee. Broaden the pressed edge on the twelve-sided leg.
   const t=clip((s-.04)/.79)
   // Turn the back edge under the yoke. The two halves meet in a
   // shallow dip at the sewn centre, then sweep out over each hip.
   const yoke=clip((.114-s)/.225)
   const rise=2.14*Math.max(0,back)*yoke*yoke*(3-2*yoke)
   const edge=outer+.52*(1-back)-.63+.89*t*t*(3-2*t)+rise
   const d=edge/(low?.43:.17),blend=clip(.5-.5*d)
   const grip=blend*blend*(3-2*blend)
   const welt=(low?.055:.113)*Math.exp(-d*d)
   const lip=rise>0?clip(rise*3)*(low?.038:.077)*Math.exp(-((d-1.21)**2)):0
   tint.multiplyScalar((1-shade+crease)*(1-welt+lip))
   tint.r*=1-.148*grip
   tint.g*=1-.119*grip
   tint.b*=(1+.21*shade)*(1-.054*grip)
  }
  rgb.push(tint.r*fade,tint.g*fade,tint.b*fade)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',positions);g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(tri)
 if(tailored)g.setAttribute('uv',new T.Float32BufferAttribute(thread,2))
 const cloth=mesh(parent,g,tailored?broadcloth('sleeve',color,wool()):
  new T.MeshStandardMaterial({roughness:boot?.32:.82,vertexColors:true}))
 cloth.name=kind+' garment '+side;cloth.frustumCulled=false
 const u=V(),v=V(),d=V(),a=V(),b=V(),p=V(),delta=V()
 const cuff=V()

 function pose(start:T.Vector3,joint:T.Vector3,end:T.Vector3,lateral:T.Vector3,shoe?:T.Group){
  u.subVectors(joint,start);v.subVectors(end,joint)
  const flex=clip((1-u.dot(v)/(u.length()*v.length()))*.85)
  // Let the elbow turn over a longer arc during deep flexion.
  const bend=arm?.375+.177*flex*flex:.27
  delta.subVectors(v,u)
  for(let i=0;i<rows.length;i++){
   const [s,f,w,,wrinkle=0]=rows[i]
   const k=clip((s-1+bend)/(2*bend))
   // Quadratic centreline through the bend, with matching tangents at
   // the transition to each straight section. Round the outside of the joint.
   d.lerpVectors(u,v,k).normalize()
   p.copy(joint)
   if(k===1)p.addScaledVector(v,s-1)
   else p.addScaledVector(u,s-1).addScaledVector(delta,bend*k*k)
   a.crossVectors(d,lateral).normalize()
   b.crossVectors(a,d)
   if(arm&&s<.19){
    const seam=clip((.19-s)/.401)
    p.addScaledVector(b,-side*.035*seam*seam)
   }
   for(let j=0;j<n;j++){
    const [x,y]=circle[j],out=(arm?1:-1)*x
    // Flatten the pinched ridges only inside the closing elbow.
    const pinch=arm?1-.91*flex*clip(-1.35*x):1
    const ridge=tailored?pinch*folds[i*n+j]*(s<.52?1:.22+.99*flex)
     -(j===(side===1?1:3)*n/4&&s>-.026&&s<1.91?.0012:0):leg&&!low?folds[i*n+j]*(.37+.79*flex)-(y*side>.9999?.0014:0):pinch*wrinkle*(boot?.75:1.4*flex)*(.54-.42*out)*(.71+.29*y*side)
    const raise=boot&&s<cuffEnd?(cuffEnd-s)*cuffSlope*y*side:0
    const round=boot?0:4*k*(1-k)*flex*.019*out
    const dx=(f+ridge+round)*x,dz=(w+ridge)*y
    const px=p.x+a.x*dx+b.x*dz-d.x*raise,py=p.y+a.y*dx+b.y*dz-d.y*raise,pz=p.z+a.z*dx+b.z*dz-d.z*raise
    if(seat&&s<.35){
     const anchor=seat.cut(side,x,y,s)
     // Shape the first rings between the waistband and the moving
     // cross section at 35 percent of the hip-to-knee distance.
     const h=clip((s+.19)/.54),gain=h*h*h*(4-3*h)
     positions.setXYZ(i*n+j,anchor.x+(px+(.35-s)*u.x-anchor.x)*gain,anchor.y+(py+(.35-s)*u.y-anchor.y)*gain,anchor.z+(pz+(.35-s)*u.z-anchor.z)*gain)
    }else if(shoe&&s>1.77){
     // Roll the last folds into the heel counter as the foot rotates.
     const t=clip((s-1.77)/.205),weight=t*t*(3-2*t),h=2-s
     // The back wall of the shaft wraps the rounded heel, while
     // the front rolls into the vamp. Tuck the last ring inside
     // the shoe on all sides before the sole starts to widen.
     const blend=clip((s-1.83)/.173),wrap=blend*blend*(3-2*blend)
     const toe=clip((s-1.95)/.074)
     const inset=clip((s-2.014)/.038)
     const heelX=.019+.18*h-.018*wrap+.014*toe
     const length=f+.005+.009*wrap+.006*toe-.013*inset
     const width=w+.001-.006*wrap-.006*inset
     cuff.set(heelX-x*(length+ridge),.45*h+.009+.012*toe*x,y*(width+ridge)).applyQuaternion(shoe.quaternion).add(end)
     positions.setXYZ(i*n+j,px+(cuff.x-px)*weight,py+(cuff.y-py)*weight,pz+(cuff.z-pz)*weight)
    }else positions.setXYZ(i*n+j,px,py,pz)
   }
  }
  positions.needsUpdate=true
  g.computeVertexNormals()
 }
 return {cloth,pose,n}
}

export function footwear(parent:T.Group,side:number,low:boolean){
 const shoe=group(parent),body=group(shoe)
 const boot=material(0x191619,.34),sole=material(0x100e10,.52),metal=material(0xb8c2cb,.21,.8)
 // Horizontal sections tighten through the waist and turn up at the toe.
 // The first three dimensions are height, length radius and half-width.
 const shaped=(mat:T.Material,rows:number[][],n=36)=>{
  const part=loft(body,mat,rows,n),v=part.geometry.attributes.position
  for(let i=0;i<v.count;i++){
   const x=v.getX(i),y=v.getY(i),z=v.getZ(i)
   const toe=clip((x-.14)/.065)
   const waist=Math.exp(-(((x-.031)/.05)**2))
   const heel=clip((.005-x)/.05)
   v.setXYZ(i,x,y+(mat===sole?0:.013*toe*toe+.004*waist*clip((.068-x)/.041)),
     z*(1+.16*heel-.19*waist+.034*side*Math.sign(z)*toe))
  }
  part.geometry.computeVertexNormals()
  return part
 }
 shaped(boot,[[-.053,.131,.051,.063],[-.047,.138,.056,.064],[-.038,.138,.057,.064],
  [-.025,.135,.057,.063],[-.015,.13,.055,.059],[-.008,.122,.053,.052],
  [-.004,.117,.052,.047],[.001,.105,.052,.036],[.006,.085,.051,.017],
  [.012,.077,.048,.007],[.024,.071,.045,.009],[.036,.061,.042,.015],
  [.045,.055,.041,.02],[.05,.049,.038,.022],[.053,.045,.036,.023],
  [.057,.027,.029,.023],[.06,.001,.001,.023]])
 const tread=shaped(sole,[[-.063,.0001,.0001,.064],[-.063,.138,.059,.064],[-.061,.142,.06,.064],
  [-.054,.142,.06,.064],[-.053,.14,.059,.064],[-.052,.142,.06,.064],
  [-.048,.141,.059,.064],[-.047,.137,.056,.064],[-.047,.0001,.0001,.064]])
 // Keep even the coarse sole triangulation flat over the entire tread.
 const edge=tread.geometry.attributes.position
 for(let i=0;i<edge.count;i++){
  const x=edge.getX(i)
  if(x>.14){
   const h=clip((x-.14)/.065)
   edge.setY(i,edge.getY(i)+.013*h*h)
  }
 }
 // The sole is a fan. Move its two centres toward the ball so the
 // diagonals that lead up to the toe start beyond the stirrup.
 for(let i=0;i<edge.count;i++)if(Math.abs(edge.getZ(i))<.0002&&Math.abs(edge.getX(i)-.064)<.0002)edge.setX(i,.136)
 tread.geometry.computeVertexNormals()
 // Stacked heel with a square front, rolled rear and rubber cap.
 const heel=loft(body,sole,[[-.089,.001,.001,-.026],[-.089,.044,.042,-.026],
  [-.087,.046,.044,-.026],[-.082,.046,.044,-.026],[-.081,.045,.043,-.026],
  [-.08,.046,.044,-.026],[-.058,.048,.045,-.026],[-.057,.001,.001,-.026]],28)
 const v=heel.geometry.attributes.position
 for(let i=0;i<v.count;i++){
  const x=v.getX(i)+.026,z=v.getZ(i)
  v.setXYZ(i,Math.min(.012,x-.026),v.getY(i),z*(1+clip(x/.034)*.21))
 }
 heel.geometry.computeVertexNormals()
 const seam=material(0x443835,.55)
 for(const s of [-1,1]){
  curve(body,seam,[[-.059,-.019,.031*s],[-.035,-.01,.04*s],[.024,.003,.043*s],[.063,.012,.036*s],[.078,.021,0]],.0012,16,4)
  if(!low){
   curve(body,seam,[[.133,-.044,.051*s],[.137,-.021,.045*s],[.138,-.009,.031*s],[.139,-.002,0]],.0012,12,4)
  }
 }
 bake(body)
 const iron=group(shoe)
 // Sweep the branches forward above the instep. A low eye leaves
 // space for the front of the boot as the ankle closes on descent.
 const branch=[[.106,-.063,.067],[.111,-.007,.068],[.129,.045,.068],[.144,.067,.052],[.149,.077,.024]]
 curve(iron,metal,[...branch.map(([x,y,z])=>[x,y,-z]),[.15,.078,0],...branch.reverse()],.0058,32,8)
 const bar=box(iron,metal,.106,-.07,0,.054,.014,.144)
 const loop=V(.15,.086,0)
 for(const sign of [-1,1])box(iron,metal,.15,.086,.019*sign,.014,.019,.005)
 box(iron,metal,.15,.094,0,.014,.005,.041)
 if(!low)for(let j=-4;j<=4;j++)box(iron,sole,.106,-.075,.014*j,.055,.006,.008)
 bake(iron)
 return {shoe,loop,soleGeometry:tread.geometry,treadGeometry:bar.geometry,treadOrigin:bar.position.clone(),treadScale:bar.scale.clone()}
}

// A cutaway skirt sits over the thighs and splits below the waist. Formal
// tails fall toward the saddle flaps rather than rotating with the head.
export function skirt(jacket:T.Group,silk:T.Material,dress:boolean,xc:boolean,pattern?:T.Texture,low=false){
 const geo=new T.BufferGeometry(),pos=[],indices=[],color=[],uv=[]
 const n=30
 const flutter=!dress&&!xc
 const panel=[] as {spine:number,gather:number,draw:number,free:number,sail:number,seam:number,v:number,bend:number,s:number,c:number,r:number,q:number}[]
 for(const side of [-1,1]){
  const offset=pos.length/3
  for(let row=0;row<16;row++)for(let j=0;j<=n;j++){
   const a=j/n*Math.PI*.755,t=row/15
   const hem=xc?.012:dress?-.055:-.049
   const drape=(dress?.231:.025)*Math.pow(Math.sin(j/n*Math.PI),2.35)
   const sidecut=Math.pow(j/n,5)
   // A longer centre back and a shallow, shaped dip under each dart.
   const gauss=(v:number)=>Math.exp(-v*v)
   const fall=flutter?t*t*(.022*gauss(j/9)+.008*gauss((j-12)/4)):0
   const y=.202*(1-t)+(hem+.091*sidecut-drape)*t-fall
   const blend=clip((.19-y)*5.15)
   const drop=clip(-y*3.2)
   // Bias folds start below the waist and flatten over the hip.
   // Their crests move outwards a little as the back opens.
   const fan=flutter?t*(1.85-.9*t):0
   const gather=fan*gauss((j-10)/7.6)
   const dart=j-6.5-3.7*t-.37*side
   const ease=gather*(.009*gauss(dart/1.38)-.006*gauss((dart+2)/1.25)
    +.004*Math.sin(.99*j+3.4*t+side*.41))
   const tension=fan*gauss((j-18)/6)*gauss((t-.52)/.34)*Math.sin(20*t-.75*j+.5*side)
   const draw=fan*gauss((j-15)/9)
   const x=-(.098+.043*blend+ease+.005*tension)*Math.cos(a)-.005-.009*blend-drop*(dress?.234:.033)
   const z=side*((.143+.112*blend+.036*drop+ease+.005*tension-.024*draw)*Math.sin(a)+.004+.011*t)
   // Bury the top row in the jacket. Let the vent grow towards
   // the seat instead of exposing the top edge of the split.
   const join=flutter?Math.max(0,1-8*t)**2:0
   pos.push(x+.011*join*Math.cos(a),y,z*(1-.073*join))
   uv.push(j/n,1-t)
   // Store the fixed wave offsets in material coordinates so changing
   // speed or scrubbing a replay only changes the two travelling phases.
   const f=.38*j-3.7*t,g=side-5*t-.36*j
   const anchor=flutter?clip((y-.078)/.124):0
   panel.push({spine:anchor*anchor*(3-2*anchor),gather,draw,free:flutter?t*t*t*Math.exp(-((j/9)**2)):0,
    sail:.5*(1+Math.cos(Math.PI*clip(j/28)))*clip((t-.32)*2.14),
    seam:flutter?Math.exp(-((j/5.1)**2)):0,v:t,bend:clip((.11-y)*6.8),
    s:Math.sin(f),c:Math.cos(f),r:Math.sin(g),q:Math.cos(g)})
   const shade=(row===15?.57:row===14?1.088:1)*(1-.115*Math.cos(7*a+.57*t)*t)
   color.push(shade,shade,shade)
   const k=offset+row*(n+1)+j
   if(row&&j)indices.push(k-n-2,k-n-1,k,k,k-1,k-n-2)
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 const m=flutter&&pattern&&!low?broadcloth('tails',(silk as T.MeshStandardMaterial).color,pattern):silk.clone() as T.MeshStandardMaterial
 if(flutter&&pattern){
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  m.color.set(0xffffff)
  m.map=pattern
 }
 m.vertexColors=true;m.side=T.DoubleSide
 const hem=mesh(jacket,geo,m)
 // Limit the rotation of the lower hem as the rider folds.
 const original=geo.getAttribute('position').clone()
 const live=geo.getAttribute('position')
 const q=new T.Quaternion(),origin=V(),axis=V()
 hem.name='Coat panels'
 hem.frustumCulled=false
 const flatX=new Float64Array(n+1),flatY=new Float64Array(n+1)
 const dynamic=live as T.BufferAttribute
 dynamic.setUsage(T.DynamicDrawUsage)
 return (fold:number,side:number,hip:T.Vector3,knee:T.Vector3,torso:T.Group,flow=0,phase=0,seconds=0,flight=0,landing=0,lumbar?:T.Matrix4,incoming=Infinity)=>{
  const back=lumbar?.elements
  q.copy(torso.quaternion).invert()
  origin.subVectors(hip,torso.position).applyQuaternion(q)
  axis.subVectors(knee,hip).applyQuaternion(q).normalize()
  const angle=dress?0:Math.max(0,-fold-.19)*.74
  const length=live.count/2,start=side>0?length:0
  const plane=Math.max(.01,axis.x**2+axis.y**2)
  // Keep the split under the jacket back. The left panel sits over
  // the right along a narrow vent. Wind opens the free end of the vent.
  const wave=phase-.63*side,lap=side<0?.024:.013
  const open=clip((flow-.22)*1.4)
  const u=Math.sin(wave),w0=Math.cos(wave)
  const p=.41*Math.sin(seconds*19),h=.41*Math.cos(seconds*19)
  const reach=.032+.038*clip(-fold)
  const depth=side<0?.005:0
  // As the rider rises out of the saddle the two free edges lift
  // before the landing wave. Rotate each strip about the row above
  // it to preserve length down the back of the cloth. Reconstruct
  // from the waist each time, including on backwards seeks.
  const sweep=flutter&&flight>0&&flow>0&&incoming>-.85&&incoming<0
  let swing=0
  // As the seat descends the coat gets air under it. The free edge
  // follows the waist with a delay and a smaller second excursion as
  // the rider sits up. Use replay time, even when seeking backwards.
  const catching=flutter&&incoming>-.18&&incoming<.5
  let ca=1,sa=0,lift=0
  for(let i=start;i<start+length;i++){
   const x=original.getX(i),y=original.getY(i),z=original.getZ(i)
   const {spine,gather,draw,free,sail,seam,v,bend,s,c,r:sr,q}=panel[i]
   if(i===start||bend!==panel[i-1].bend){
    ca=Math.cos(angle*bend);sa=Math.sin(angle*bend)
   }
   if(sweep&&(i-start)%(n+1)===0){
    const t=clip(1-((incoming+.494-.105*v-.016*side*v*v)/.34)**2)
    swing=flow*flight*t*t*(.94-.043*side*v*v)
   }
   if(catching&&(i-start)%(n+1)===0){
    const age=incoming-.086*v-.012*side
    const a=clip(1-((age-.012)/.166)**2)
    const b=clip(1-((age-.255)/.128)**2)
    lift=flow*(.055*a*a+.016*b*b)*(1-.09*side)
   }
   const ripple=u*c+w0*s+p*q+h*sr
   const wind=free*(flow*(.008+.005*ripple)+flight*.022-landing*.006)
   const tuck=seam*(reach*(.18+.82*v)+depth)*(1-.93*spine)
   // Wind reaches the vent first. The side panels trail and stay
   // near the seat as the rider stands in the stirrups.
   const billow=gather*v*(flow*(.005*ripple+.003)+flight*.009-landing*.005)
   let X=x*ca-y*sa-tuck-.72*wind-billow-lift*(.71*free+.29*gather*v*v)
   let Y=x*sa+y*ca+wind+billow*.56+lift*(free+.29*gather*v*v)-draw*v*(.003+.008*flight)
   if(spine&&back){
    const x0=X
    X+=spine*(back[0]*X+back[4]*Y+back[12]-X)
    Y+=spine*(back[1]*x0+back[5]*Y+back[13]-Y)
   }
   if(sweep){
    const column=(i-start)%(n+1),last=i-n-1
    if(i>=start+n+1){
     const dx=X-flatX[column],dy=Y-flatY[column]
     flatX[column]=X;flatY[column]=Y
     const arc=swing*sail,a=Math.cos(arc),b=Math.sin(arc)
     X=live.getX(last)+a*dx+b*dy
     Y=live.getY(last)+a*dy-b*dx
    }else{
     flatX[column]=X;flatY[column]=Y
    }
   }
   const overlap=seam*(lap+.012*v-.011*free*open)
   const dx=X-origin.x,dy=Y-origin.y
   const dot=dx*axis.x+dy*axis.y,t=dot/plane
   const across=dx*dx+dy*dy-dot*t
   // Keep the open edge outside the moving thigh. Extend the circular
   // cross section along its tangent before the edge reaches vertical.
   // The extension prevents a step when the cloth swings past a leg.
   const r=.126-.017*clip((t-.075)/.17)
   const w2=(r*r-across)/plane
   const w=w2>.0036?Math.sqrt(w2):.06+(w2-.0036)/.12
   const cap2=.119*.119-dx*dx-dy*dy
   const cap=cap2>.0025?Math.sqrt(cap2):.05+(cap2-.0025)/.1
   const cylinder=t*axis.z*side+w
   const d=clip(.5+(t+axis.z*side*w)/.135)
   const pad=cap+(cylinder-cap)*d*d*(3-2*d)
   const delta=origin.z*side+pad-side*z+overlap
   const offset=delta<-.014?0:delta>.014?delta:(delta+.014)**2/.056
   live.setXYZ(i,X,Y,z+side*(offset-overlap))
  }
  if(side>0){
   live.needsUpdate=true
   geo.computeVertexNormals()
  }
 }
}
