import * as T from 'three'
import {grooming} from './groom'
import {bake,clip,group,material,mix,oval,rand,V} from './mesh'
import {cervical,jaw} from './skin'
const {sin,cos,PI}=Math

// Height samples at 44 mm intervals along the upper midline of Thalia.
// Interpolate through each measurement so the silhouette rounds into the poll.
const ridge=[1.642,1.669,1.712,1.760,1.806,1.847,1.885,1.920,1.951,1.978,2.004,2.024,2.042,2.059,2.084,2.103]
function height(x:number){
 const u=clip((x-.390)/.044,1,ridge.length-2.001),i=Math.floor(u),a=u-i
 const p=ridge[i],q=ridge[i+1],m=.5*(q-ridge[i-1]),n=.5*(ridge[i+2]-p)
 return mix(p,q,a*a*(3-2*a))+a*(1-a)*(m*(1-a)-n*a)
}

// Continuous fibres in groom coordinates. Slightly different flows cross
// each other. Mip filtering merges the hairs at the chase camera distance.
function grain(){
 const w=1024,h=192,pixels=new Uint8Array(w*h*4),rng=rand(71)
 const noise=Float32Array.from({length:w},()=>rng()-.5)
 const line=(q:number)=>{
  const i=Math.floor(q)
  return mix(noise[i&1023],noise[(i+1)&1023],q-i)
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=j/h,k=4*(j*w+i)
  const x=i+9*sin(5*u+.023*i)+2*sin(12*u+.028*i)+126*u*u+63*u
  const y=i+5*sin(.014*i-9*u)+168*u*u+38*u
  const v=clip(176+101*line(x)+61*line(x/3)+46*line(y)+52*line(y/16)+7*(rng()-.5),85,255)
  pixels[k]=pixels[k+1]=pixels[k+2]=v;pixels[k+3]=255
 }
 const map=new T.DataTexture(pixels,w,h)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.anisotropy=4;map.generateMipmaps=true;map.needsUpdate=true
 return map
}
export const fibres=grain()

function bind(parent:T.Group,horse:T.SkinnedMesh,g:T.BufferGeometry,mat:T.Material){
 const p=g.attributes.position,ids=new Uint16Array(p.count*4),weights=new Float32Array(p.count*4)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),poll=jaw(x,y),neck=cervical(x,y)*(1-poll)
  ids[4*i+1]=1;ids[4*i+2]=2
  weights[4*i]=1-poll-neck;weights[4*i+1]=neck;weights[4*i+2]=poll
 }
 g.setAttribute('skinIndex',new T.BufferAttribute(ids,4))
 g.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
 const hair=new T.SkinnedMesh(g,mat)
 hair.bind(horse.skeleton,horse.bindMatrix.clone())
 hair.castShadow=hair.receiveShadow=true;hair.frustumCulled=false
 parent.add(hair)
 return hair
}

export function crest(root:T.Group,horse:T.SkinnedMesh,dress:boolean,low:boolean,mount=0){
 const {mane:base,streak,tip}=grooming[mount],mane=group(root)
 if(dress){
  const braids=new T.Group()
  for(let i=0;i<15;i++){
   const t=(i+.45)/15,x=.43+.591*t,y=1.672+.406*t+.074*sin(t*PI)
   oval(braids,material(base,.72),x,y,.003,.032,.036,.035)
   oval(braids,material(streak,.69),x-.013,y+.012,.019,.022,.019,.023)
  }
  bake(braids)
  for(const part of braids.children as T.Mesh<T.BufferGeometry,T.Material>[])bind(mane,horse,part.geometry,part.material)
  return {mane,set:()=>{}}
 }

 const rng=rand(413)
 function layer(){
  const pos:number[]=[],color:number[]=[],uv:number[]=[],idx:number[]=[],stream:number[]=[],lift:number[]=[]
  return {pos,color,uv,idx,stream,lift}
 }
 const body=layer(),wisps=layer()
 let data=body
 const dark=new T.Color(base),light=new T.Color(streak),end=new T.Color(tip),dye=new T.Color()
 // Start below the near side, round over the bone and let the ends
 // drape down the opposite cheek of the neck. Coordinates in metres.
 const cross=new T.CatmullRomCurve3([
  V(0,-.034,-.035),V(-.004,.001,-.024),V(-.008,.014,.005),
  V(-.015,.006,.043),V(-.023,-.019,.079),V(-.032,-.059,.108),
  V(-.047,-.104,.128),V(-.069,-.155,.143),V(-.091,-.208,.156)
 ],false,'catmullrom',.49)
 const section=V()
 const n=low?12:18,cols=low?66:112
 function add(t:number,u:number,outer:number,flow:number,brightness:number,phase=0){
  const {pos,color,uv,stream,lift}=data
  cross.getPoint(u,section)
  const arch=sin(PI*t),fan=.88+.12*arch
  // A lock bends over the crest before lying back along the neck.
  // Drift is shared by neighbouring strands but the tips part in the wind.
  const comb=sin(17*t+1.9*u)+.46*sin(35*t-3*u)+.21*sin(62*t+2*u)
  const sweep=section.x*(.43+.57*arch)-.068*u*arch+
   .008*comb*sin(PI*u)+u*u*(.005*sin(27*t+3*u)+flow)
  // The last few centimetres are trimmed back to clear the bridle.
  const edge=clip(Math.min(t*15,(1-t)*20))
  const x=.446+.547*t+sweep
  const free=clip((u-.21)/.79),fall=clip((u-.5)*2)
  // A section near the withers drops faster than one near the poll.
  // Measure the correction at the swept x, not the top of the lock.
  const below=clip((u-.26)/.45),back=clip((.73-x)/.19)
  const taper=clip((.56-x)/.13)
  const contour=(.017*back-.029*taper)*below*below*(3-2*below)
  const y=height(x)-contour-.018*(1-edge)**2+section.y*(section.y>0?.76+.24*arch:fan)+outer*sin(PI*u)*(.33+.67*edge)+.0026*comb*sin(PI*u)+
   .0024*sin(37*t-2*u)+.0011*cos(89*t+u)+fall*.004*sin(17*t+u)
  // Vary the visible parting where the short roots meet the hide.
  const part=.0027*sin(39*t)+.001*sin(93*t)+.0013*sin(54*t-13*u)+.00095*sin(181*t)
  const z=part*(1-free)+section.z*(1-.092*(1-arch)*fall)+outer*free+.003*sin(t*28-4*u)*free+.006*fall
  pos.push(x,y,z);uv.push(t,u)
  const strength=brightness*(.65+.42*sin(PI*u)+.16*free)
  dye.copy(dark).lerp(light,.19+.10*cos(t*43+u)).lerp(end,.065*u**3).multiplyScalar(strength)
  color.push(dye.r,dye.g,dye.b)
  const bend=free*free*(.55+.45*arch)
  const loft=sin(PI*free)*(.75+.25*arch)
  const ripple=loft*(.0026*sin(t*21-u*5)+.0015*sin(phase+t*39+u*6))
  stream.push(-.022*bend-.006*loft,-.009*bend-.004*loft+ripple,.004*bend+.001*loft)
  lift.push(-.005*bend-.003*loft,bend*(.021+.008*sin(t*31))+.004*loft-ripple,bend*(.009+.003*cos(42*t))+.002*loft+ripple)
 }
 // A continuous underlayer keeps the roots closed as the neck flexes.
 for(let i=0;i<=cols;i++){
  const t=i/cols
  for(let j=0;j<=n;j++){
   const u=j/n,k=data.pos.length/3
   add(t,u*(.776+.026*sin(47*t)+.021*sin(83*t)-.16*(1-clip(Math.min(t,1-t)*14))),0,0,.95)
   if(i&&j)data.idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
  }
 }
 // Overlapping ribbons break up the cut edge. The fine flyaways have
 // more freedom to curl out from the dense part of the mane.
 const count=low?125:202
 for(let i=0;i<count;i++){
  const t=(i+.16+.68*rng())/count,thin=rng()<.4,phase=rng()*2*PI
  data=thin?wisps:body
  const width=(thin?.0016:.0113)*(.55+.84*rng())*(low?1.48:1)
  const trim=1-clip(Math.min(t,1-t)*14)
  const length=Math.min(1,.838+.123*rng()+.026*sin(47*t)+.024*cos(96*t)+(thin?.037:0)-.16*trim)
  const flow=(rng()-.5)*.035+.006*cos(49*t)
  const depth=thin?.003+.005*rng():.0004+.0025*rng()
  const brightness=thin?1.1+1.79*rng():.78+.59*rng()
  const drift=(rng()-.5)*(thin?.158:.063)
  for(let j=0;j<=n;j++){
   const a=j/n,u=a*length,k=data.pos.length/3
   const half=width*(1-.964*a**2.35)
   const center=clip(t+.012*sin(7*a+33*t+phase)*a+drift*a,half,1-half)
   for(const side of [-1,1])add(center+side*half,u,depth*(thin?1:clip((a-.36)*2.2)),flow,brightness*(1+.085*side),phase)
   if(j)data.idx.push(k-2,k,k+1,k-2,k+1,k-1)
  }
 }
 function geometry({pos,color,uv,idx,stream,lift}:ReturnType<typeof layer>){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setIndex(idx);g.computeVertexNormals()
  g.morphTargetsRelative=true
  g.morphAttributes.position=[stream,lift].map(a=>new T.Float32BufferAttribute(a,3))
  // Preserve the moving light band along the drape. Recompute both
  // normal offsets once, then interpolate them on the GPU during play.
  g.morphAttributes.normal=g.morphAttributes.position.map(delta=>{
   const p=g.attributes.position.clone()
   for(let i=0;i<p.array.length;i++)p.array[i]+=delta.array[i]
   const shape=new T.BufferGeometry().setAttribute('position',p).setIndex(g.index)
   shape.computeVertexNormals()
   const normal=shape.attributes.normal as T.BufferAttribute
   for(let i=0;i<normal.array.length;i++)normal.array[i]-=g.attributes.normal.array[i]
   return normal
  })
  return g
 }
 const mat=low?new T.MeshStandardMaterial({map:fibres,vertexColors:true,roughness:.61}):
  new T.MeshPhysicalMaterial({map:fibres,vertexColors:true,roughness:.55,anisotropy:.62,anisotropyRotation:PI/2})
 mat.side=T.DoubleSide
 const hair=bind(mane,horse,geometry(body),mat)
 // Fine raised hairs must not write a new depth ridge for the contact
 // pass. Keep their translucency separate from the solid locks.
 const veil=bind(mane,horse,geometry(wisps),new T.MeshStandardMaterial({
  map:fibres,vertexColors:true,roughness:.51,opacity:.48,transparent:true,depthWrite:false,
  side:T.DoubleSide,forceSinglePass:true
 }))
 veil.name='Crest filaments';veil.castShadow=false
 const fine=veil.morphTargetInfluences!
 hair.name='Swept mane'
 const weights=hair.morphTargetInfluences!
 // Use the replay clock and the same incoming phase as the tail. The
 // landing pulse reaches the free lengths after the neck has lowered.
 function set(t:number,speed:number,sway:number,touch:number){
  const drive=clip(speed/9)
  weights[0]=drive*(.8+.12*sway+.08*sin(9*t))
  weights[1]=.012*(1+sin(3*t))+drive*(.23+.17*sway+.06*sin(15*t))+.49*Math.exp(-(((touch-.079)/.118)**2))
  fine[0]=clip(weights[0]+drive*.112*sin(t*14.3))
  fine[1]=.024*(1+sin(3.8*t))+drive*(.25+.16*sway+.085*sin(t*17))+.45*Math.exp(-(((touch-.123)/.139)**2))
 }
 return {mane,set}
}
