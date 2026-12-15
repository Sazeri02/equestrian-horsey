import * as T from 'three'
import {grooming} from './groom'
import {bake,clip,group,material,mix,oval,rand,V} from './mesh'
import {cervical,jaw} from './skin'
const {sin,cos,PI}=Math

// Height samples at 44 mm intervals along the upper midline of Thalia.
// Interpolate through each measurement so the silhouette rounds into the poll.
const ridge=[1.645,1.675,1.719,1.769,1.810,1.853,1.889,1.923,1.956,1.983,2.004,2.027,2.045,2.059,2.086,2.103]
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
  const x=i+3.5*sin(6*u+.068*i)+2*sin(12*u+.028*i)
  const y=i+4*sin(.014*i-9*u)-11*u
  const v=clip(186+79*line(x)+52*line(x/3)+44*line(y)+45*line(y/11)+7*(rng()-.5),85,255)
  pixels[k]=pixels[k+1]=pixels[k+2]=v;pixels[k+3]=255
 }
 const map=new T.DataTexture(pixels,w,h)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.anisotropy=4;map.generateMipmaps=true;map.needsUpdate=true
 return map
}
const fibres=grain()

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

 const g=new T.BufferGeometry(),rng=rand(413)
 const pos:number[]=[],color:number[]=[],uv:number[]=[],idx:number[]=[],stream:number[]=[],lift:number[]=[]
 const dark=new T.Color(base),light=new T.Color(streak),end=new T.Color(tip),dye=new T.Color()
 // Start below the near side, round over the bone and let the ends
 // drape down the opposite cheek of the neck. Coordinates in metres.
 const cross=new T.CatmullRomCurve3([
  V(0,-.031,-.038),V(-.004,.005,-.029),V(-.008,.023,.005),
  V(-.015,.022,.043),V(-.023,.005,.079),V(-.032,-.026,.108),
  V(-.047,-.072,.134),V(-.069,-.121,.157),V(-.091,-.163,.17)
 ],false,'catmullrom',.49)
 const section=V()
 const n=low?12:18,cols=low?66:112
 function add(t:number,u:number,outer:number,flow:number,brightness:number){
  cross.getPoint(u,section)
  const arch=sin(PI*t),fan=.55+.45*arch
  const sweep=section.x*(.43+.57*arch)+u*u*(.005*sin(27*t+3*u)+flow)
  // The last few centimetres are trimmed back to clear the bridle.
  const edge=clip(Math.min(t*15,(1-t)*20))
  const x=.446+.547*t+sweep
  const free=clip((u-.21)/.79),fall=clip((u-.5)*2)
  const y=height(x)-.018*(1-edge)**2+section.y*(section.y>0?.76+.24*arch:fan)+outer*sin(PI*u)*(.33+.67*edge)+
   .0024*sin(37*t-2*u)+.0011*cos(89*t+u)+fall*.004*sin(17*t+u)
  const z=section.z*(1-.092*(1-arch)*fall)+outer*free+.003*sin(t*28-4*u)*free+.006*fall
  pos.push(x,y,z);uv.push(t,u)
  const strength=brightness*(.65+.42*sin(PI*u)+.16*free)
  dye.copy(dark).lerp(light,.19+.10*cos(t*43+u)).lerp(end,.065*u**3).multiplyScalar(strength)
  color.push(dye.r,dye.g,dye.b)
  const bend=free*free*(.55+.45*arch)
  stream.push(-.026*bend,.006*bend,.006*bend)
  lift.push(-.005*bend,bend*(.025+.008*sin(t*31)),bend*(.015+.003*cos(42*t)))
 }
 // A continuous underlayer keeps the roots closed as the neck flexes.
 for(let i=0;i<=cols;i++){
  const t=i/cols
  for(let j=0;j<=n;j++){
   const u=j/n,k=pos.length/3
   add(t,u*(.776+.026*sin(47*t)+.021*sin(83*t)-.16*(1-clip(Math.min(t,1-t)*14))),0,0,.95)
   if(i&&j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
  }
 }
 // Overlapping ribbons break up the cut edge. The fine flyaways have
 // more freedom to curl out from the dense part of the mane.
 const count=low?125:202
 for(let i=0;i<count;i++){
  const t=(i+.5)/count,thin=i%2===1
  const width=(thin?.00155:.0083)*(.61+.64*rng())*(low?1.48:1)
  const trim=1-clip(Math.min(t,1-t)*14)
  const length=Math.min(1,.838+.123*rng()+.026*sin(47*t)+.024*cos(96*t)+(thin?.037:0)-.16*trim)
  const flow=(rng()-.5)*.035+.006*cos(49*t)
  const depth=.001+(thin?.009:.004)*rng(),brightness=.84+.74*rng()
  for(let j=0;j<=n;j++){
   const a=j/n,u=a*length,k=pos.length/3
   const half=width*(1-.964*a**2.35)
   const center=clip(t+.007*sin(7*a+33*t)*a,half,1-half)
   for(const side of [-1,1])add(center+side*half,u,depth,flow,brightness*(1+.12*side))
   if(j)idx.push(k-2,k,k+1,k-2,k+1,k-1)
  }
 }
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
 const mat=new T.MeshStandardMaterial({map:fibres,vertexColors:true,roughness:.58,side:T.DoubleSide})
 const hair=bind(mane,horse,g,mat)
 hair.name='Swept mane'
 const weights=hair.morphTargetInfluences!
 // Use the replay clock and the same incoming phase as the tail. The
 // landing pulse reaches the free lengths after the neck has lowered.
 function set(t:number,speed:number,sway:number,touch:number){
  const drive=clip(speed/9)
  weights[0]=drive*(.8+.12*sway+.08*sin(9*t))
  weights[1]=.012*(1+sin(3*t))+drive*(.23+.17*sway+.06*sin(15*t))+.49*Math.exp(-(((touch-.079)/.118)**2))
 }
 return {mane,set}
}
