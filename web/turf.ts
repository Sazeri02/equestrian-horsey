import type {Sward} from './sward'
import * as T from 'three'
import {canvasTexture,clip,rand,V} from './mesh'
import type {Impression} from './footing'

const {sin,cos,abs,exp,floor}=Math
const square=(x:number,v:number)=>(floor(x)+128)*512+floor(v)+128
export function pressAt(m:Impression,tick:number){
 if(tick<m.tick)return 0
 // Keep the fibres pressed until the limb really leaves support.
 const age=Math.max(0,tick-(m.off??Infinity))/120
 const pressure=(m.landing?1:.52+.38*clip(m.speed/7))
 // Initial contact, then a fast elastic return as the shoe lifts.
 // The last few blades spring back over several seconds.
 return pressure*(.14+.63*exp(-age/5.1)+.23*exp(-age/.14))
}
// The shoe can bear weight before the whole crown has folded over.
// Limit compression to the actual support interval on brief contacts.
export function bendAt(m:Impression,tick:number){
 const t=clip((Math.min(tick,m.off??tick)-m.tick+.8)/(m.landing?4.8:6.8))
 return pressAt(m,tick)*(.12+.88*t*t*(3-2*t))
}
export function shearAt(m:Impression,tick:number){
 if(m.off===undefined||m.off>tick||m.limb%2||m.speed<4)return 0
 // Late stance of the pushing pair only. The snapshot at release
 // supplies a direction relative to the one at initial contact.
 return clip((m.speed-4)/3.8)*(.61+.39*sin(m.tick*1.68))*clip((tick-m.off)/5)
}
// A tuft has a shared crown and a fan of narrow, tapered leaves.
// Stationary world seeds keep the cut tips in place when cells recycle.
function fan(low:boolean){
 const v:number[]=[],norm:number[]=[],rgb:number[]=[],r=rand(812)
 for(let j=0;j<(low?6:14);j++){
  const a=j*2.39996,b=.004+r()*.043,x=b*cos(a),z=b*sin(a)
  const width=low?.0011+.0016*r():.00072+.00124*r()
  const y=.014+.018*r(),lean=.006+.013*r()
  const nx=cos(a)*width,nz=sin(a)*width
  const l=low?.94+.16*r():.92+.40*r()
  // Mix young, blue-green blades with straw-coloured ends. Keep each
  // crown stable when moving between detail bands or rewinding a ride.
  const straw=.5+.5*sin(j*2.724+1.43)
  if(low&&(j===1||j===4)){
   // A short leaf forks off near the base of the mature blade. It
   // shares the same root, so a shoe folds both leaves together.
   const sx=sin(a),sz=-cos(a)
   v.push(x-.71*nx,-.001,z-.71*nz,x+.92*nx,-.001,z+.92*nz,
    x-.68*lean*sx+2.4*nx,y*.73,z-.68*lean*sz+2.4*nz)
   for(const f of [.78,.96,1.54]){
    norm.push(-.48*sx,.877,-.48*sz)
    rgb.push(l*f*.227,l*f*.372,l*f*.076)
   }
  }
  if(low?j===0:j%3===0){
   // The broader leaves have a fold across the blade and a curved
   // profile. Keep the remaining fine shoots thin at riding distance.
   const wx=nx*1.13,wz=nz*1.13,bend=.22+.08*sin(j*2.41)
   const sx=sin(a),sz=-cos(a),curl=.28*sin(1.63*j+.21)
   const blade=(u:number,h:number,q:number,f:number,turn:number)=>{
    const t=u+h*curl,across=.18*u+.27*turn
    const xdir=.24+.54*turn-.087*u
    v.push(x+wx*t+lean*q*sx,y*h-.002*(1-h),z+wz*t+lean*q*sz)
    const dx=xdir*sx+across*sz,dz=xdir*sz-across*sx
    const gain=1/Math.hypot(dx,1,dz)
    norm.push(dx*gain,gain,dz*gain)
    rgb.push(l*f*(.146+straw*.083),l*f*(.297+straw*.049),l*f*(.077-straw*.026))
   }
   const left=()=>blade(-.73,.59,bend,.85,.32)
   const right=()=>blade(.73,.55,bend+.07,1.02,.48)
   const foot=()=>blade(1,0,0,.69,0)
   blade(-1,0,0,.54,0);foot();left()
   left();foot();right()
   left();right();blade(-.18,1,1,1.43,1)
   continue
  }
  v.push(x-nx,-.002,z-nz,x+nx,-.002,z+nz,x+lean*sin(a),y,z-lean*cos(a))
  for(const f of low?[.72,.96,1.44]:[.62,.75,1.31]){
   norm.push(.37*sin(a),.916,-.37*cos(a))
   rgb.push(l*f*(.146+straw*.083),l*f*(.297+straw*.049),l*f*(.077-straw*.026))
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 return g
}
function trace(torn:boolean){
 const map=canvasTexture(128,128,ctx=>{
  const rgba=ctx.createImageData(128,128),r=rand(torn?280:411)
  for(let j=0;j<128;j++)for(let i=0;i<128;i++){
   const x=(i-64)/64,v=(64-j)/64
   const wear=torn?1.6*x*x+v*v:1.27*x*x+1.17*v*v
   const fibres=.14*sin(67*x+6*v)+.11*cos(41*x-8*v)+.11*sin(32*v+15*x)
   const cover=clip((.83-wear+fibres)*1.97)
   const light=.76+.41*r()
   const colour=torn?[162,105,60]:[99,104,51]
   rgba.data.set([...colour.map(f=>f*light),cover*(torn?205:129)*(.55+.45*r())],4*(j*128+i))
  }
  ctx.putImageData(rgba,0,0)
 })
 return new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
}
// A thin triangle may cover an MSAA sample without covering the
// pixel centre. Evaluate its tint and normal within the covered area
// to avoid extrapolating a folded blade past black or white.
function bladeSamples(source:string,stage:'vertex'|'fragment'){
 for(const attr of ['color','normal'] as const){
  const key=`${attr}_pars_${stage}` as const
  const chunk=T.ShaderChunk[key].replace(/varying vec3 (vColor|vNormal);/g,'centroid varying vec3 $1;')
  source=source.replace(`#include <${key}>`,chunk)
 }
 return source
}

export function turf(sc:T.Scene,low:boolean,night:boolean,wet:(x:number,v:number)=>boolean,light:(x:number,z:number)=>number,grass?:Sward&{torn?:(x:number,z:number)=>number}){
 const records:Impression[]=[],grid=new Map<number,Impression[]>()
 const patches=new Map<number,Float32Array>()
 // Longest-lived clumps form a sparse outer layer. The first N clumps
 // always have identical roots when moving between density bands.
 const bands=low?[[14,4.85],[34,3.35],[91,2.13],[277,1.52]]:[[32,5.94],[87,3.99],[237,2.42],[634,1.61],[992,1.19]]
 const span=Math.ceil(bands[0][1]),per=bands.at(-1)![0],cells=(2*span+1)**2
 // In a given row a circle of radius r intersects at most ceil(2r)+1 cells.
 const capacity=bands.reduce((n,[count,r],i)=>n+(count-(bands[i-1]?.[0]??0))*(Math.ceil(2*r)+1)**2,0)
 const clumps=new T.InstancedMesh(fan(low),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),capacity)
 const flat=new T.InstancedMesh(new T.PlaneGeometry(.216,.264).rotateX(-Math.PI/2),trace(false),2048)
 const soil=new T.InstancedMesh(new T.PlaneGeometry(.119,.228).rotateX(-Math.PI/2),trace(true),2048)
 clumps.name='Cut grass';flat.name='Laid turf';soil.name='Divots'
 for(const o of [clumps,flat,soil]){
  o.instanceMatrix.setUsage(T.DynamicDrawUsage)
  o.count=0;o.frustumCulled=false;o.receiveShadow=true;sc.add(o)
 }
 const grassMat=clumps.material as T.MeshLambertMaterial
 // The subpixel tips cannot give a stable depth gradient for contact
 // shadows. Draw them over the opaque field after the horse, keeping the
 // ground depth for occlusion and the existing depth test against shoes.
 grassMat.depthWrite=false
 clumps.renderOrder=3
 // Soft transmission on the reverse face of a blade.
 grassMat.emissive.setHex(night?0x222509:0x24280f)
 // A subpixel blade should contribute close to the average grass colour.
 if(low){grassMat.emissive.setHex(night?0x24250d:0x2b2e12);grassMat.color.setScalar(.96)}
 // Lamp spill already boosts the root tint. Match the average floor
 // radiance at night and keep some transmission in the shaded stems.
 if(night){
  grassMat.color.multiplyScalar(.62)
  grassMat.emissive.multiplyScalar(1.4)
 }
 // The short blade receives the same indirect light as its root.
 // A two-sided triangle must not switch from gold to black as we orbit.
 grassMat.onBeforeCompile=shader=>{
  shader.vertexShader=bladeSamples(shader.vertexShader,'vertex')
  shader.fragmentShader=bladeSamples(shader.fragmentShader,'fragment').replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   totalEmissiveRadiance*=min(1.,diffuseColor.g*3.1);
  `).replace('#include <normal_fragment_begin>',`
   #include <normal_fragment_begin>
   normal*=faceDirection;
  `)
 }
 const mat=new T.Matrix4(),scale=V()
 clumps.setColorAt(0,new T.Color())
 clumps.instanceColor!.setUsage(T.DynamicDrawUsage)
 const transform=clumps.instanceMatrix.array,tint=clumps.instanceColor!.array
 const red=(grass?.red??81)/81,green=(grass?.green??119)/119,blue=(grass?.blue??60)/60
 function seed(i:number,j:number){
  const k=square(i,j)
  let a=patches.get(k)
  if(!a){
   const r=rand(Math.imul(k,31337317)^124086)
   // Additive recurrence in two dimensions (R2). A different starting
   // phase in each metre keeps successive cells and density bands from
   // forming rows. Jitter by a fraction of the inner crown spacing.
   const phase=rand(Math.imul(k,0x85ebca6b)^0x2e3a1c59)
   const u=phase(),w=phase(),jitter=.67/Math.sqrt(per)
   a=new Float32Array(per*8)
   for(let n=0;n<a.length;n+=8){
    const a0=u+n*(.7548776662466927/8)+(r()-.5)*jitter
    const a1=w+n*(.5698402909980532/8)+(r()-.5)*jitter
    const x=i+(a0-floor(a0)),v=j+(a1-floor(a1))
    // Root, bearing, length and pigment stay fixed for the life of
    // this patch. Leave only pressure and distance for the next frame.
    const dir=Math.fround(6.28*r()),length=Math.fround(.55+.62*r())
    const wear=Math.fround(clip(grass?.wear(x,-v)??0))
    const hay=Math.fround((grass?.straw(x,-v)??0)*(1-.67*wear))
    const variation=Math.fround(night?.79+.36*r():.46+.25*r())
    if(abs(x)>=44.96||abs(v)>=59.96||wet(x,v))continue
    const lit=Math.fround(light(x,-v))
    if(!lit)continue
    const canopy=clip((grass?.overcast??0)*(1-lit)),shade=variation*lit
    // Roots stay in place. A torn tuft is either missing or
    // reduced to stubble. Use the existing random phase so the
    // next crown is identical with or without the old tracks.
    const cut=grass?.torn?.(x,-v)??0
    if(cut&&(dir*11.97-floor(dir*11.97))<.79*cut*cut)continue
    a[n]=x;a[n+1]=v;a[n+2]=cos(dir);a[n+3]=sin(dir)
    a[n+4]=length*(1-.48*wear)*(1-.18*hay)*(1-.82*cut)
    a[n+5]=shade*(red+.24*wear+.65*hay+.49*cut)*(1-.28*canopy)
    a[n+6]=shade*(green-.11*wear+.07*hay-.23*cut)*(1-.032*canopy)
    a[n+7]=shade*(blue+.24*wear+.38*hay)*(1+.64*canopy)
   }
   patches.set(k,a)
  }
  return a
 }
 let last=-1,oldX=Infinity,oldV=Infinity,dirty=true
 function clear(){
  records.length=0;grid.clear();clumps.count=flat.count=soil.count=0
  dirty=true
 }
 function stepAt(m:Impression){
  if(abs(m.x)>45||abs(m.v)>60||wet(m.x,m.v))return
  records.push(m);dirty=true
  for(let i=floor(m.x-.22);i<=floor(m.x+.22);i++)for(let j=floor(m.v-.22);j<=floor(m.v+.22);j++){
   const k=square(i,j)
   let bin=grid.get(k)
   if(!bin)grid.set(k,bin=[])
   bin.push(m)
  }
 }
 function update(s:Float32Array){
  const tick=s[0],cx=s[1],cv=s[2],i=floor(cx),j=floor(cv)
  // A short stride, slow replay or reverse seek can fall entirely
  // inside one otherwise reusable patch. Reuse only the same pose.
  if(!dirty&&tick===last&&cx===oldX&&cv===oldV)return
  dirty=false;last=tick;oldX=cx;oldV=cv
  clumps.count=0
  for(let u=i-span;u<=i+span;u++)for(let w=j-span;w<=j+span;w++){
   const du=Math.max(0,abs(cx-u-.5)-.5),dw=Math.max(0,abs(cv-w-.5)-.5)
   const near=du*du+dw*dw
   if(near>=bands[0][1]**2)continue
   const bin=grid.get(square(u,w)),a=seed(u,w)
   let band=0
   for(let n=0;n<a.length;n+=8){
    if(n===bands[band][0]*8)band++
    const radius=bands[band][1]
    if(near>=radius*radius)break
    if(!a[n+4])continue
    const x=a[n],v=a[n+1],dx=x-cx,dv=v-cv,d2=dx*dx+dv*dv
    if(d2>=radius*radius)continue
    const weight=clip((radius*radius-d2)/(Math.min(1.36,radius*.72)*radius))
    const fade=weight*weight*(3-2*weight)
    // Preserve the azimuth of the crown. Turning the whole fan
    // around its centre would slide the seeded roots across the soil.
    let load=0
    if(bin)for(const m of bin){
     const da=x-m.x,db=v-m.v
     if(da*da+db*db>.019)continue
     const pressure=clip((.017-da*da-db*db)*116)*bendAt(m,tick)
     if(pressure>load)load=pressure
    }
    const height=a[n+4]*fade*(1-.94*load)
    const spread=1+.69*clip((d2-1.55)*.23)
    // Rotation about -Y and positive scale. The other matrix entries
    // keep their initial identity values. No tilt or translation in Y.
    const index=clumps.count++,k=index*16,h=index*3
    transform[k]=transform[k+10]=a[n+2]*spread
    transform[k+2]=a[n+3]*spread;transform[k+8]=-transform[k+2]
    transform[k+5]=height*1.19
    transform[k+12]=x;transform[k+14]=-v
    const shade=1-.39*load
    tint[h]=a[n+5]*shade;tint[h+1]=a[n+6]*shade;tint[h+2]=a[n+7]*shade
   }
  }
  if(patches.size>cells*2)for(const k of patches.keys()){
   if(abs(floor(k/512)-128-i)>span||abs(k%512-128-j)>span)patches.delete(k)
  }
  flat.count=soil.count=0
  for(const m of records){
   if(m.tick>tick)break
   const f=bendAt(m,tick)
   if(flat.count<2048){
    const q=.32+.77*f
    mat.makeRotationY(-m.dir).scale(scale.set(q,1,q*(m.landing?1.28:1))).setPosition(m.x,.0023,-m.v)
    flat.setMatrixAt(flat.count++,mat)
   }
   const cut=shearAt(m,tick)
   if(cut>0&&soil.count<2048){
    const a=m.releaseDir??m.dir
    mat.makeRotationY(-a).scale(scale.set(.36+.68*cut,1,cut)).setPosition(m.x-.043*sin(a),.003,-m.v+.043*cos(a))
    soil.setMatrixAt(soil.count++,mat)
   }
  }
  for(const o of [clumps,flat,soil])if(o.count){
   o.instanceMatrix.needsUpdate=true
   if(o.instanceColor)o.instanceColor.needsUpdate=true
  }
 }
 return {stepAt,clear,update,records,clumps,flat,soil,patches}
}
