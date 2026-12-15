import * as T from 'three'
import {canvasTexture,clip,rand,V} from './mesh'
import type {Impression} from './footing'

const {sin,cos,abs,exp,floor}=Math
const square=(x:number,v:number)=>(floor(x)+64)*256+floor(v)+64
export function pressAt(m:Impression,tick:number){
 if(tick<m.tick)return 0
 // Keep the fibres pressed until the limb really leaves support.
 const age=Math.max(0,tick-(m.off??Infinity))/120
 const pressure=(m.landing?1:.52+.38*clip(m.speed/7))
 return pressure*(.14+.86*exp(-age/5.1))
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
  const width=.00125+.00177*r(),y=.012+.018*r(),lean=.008+.012*r()
  const nx=cos(a)*width,nz=sin(a)*width
  const l=low?.94+.16*r():.92+.40*r()
  v.push(x-nx,-.002,z-nz,x+nx,-.002,z+nz,x+lean*sin(a),y,z-lean*cos(a))
  for(const f of low?[.84,.93,1.1]:[.62,.75,1.31]){
   norm.push(.37*sin(a),.916,-.37*cos(a))
   rgb.push(l*f*.215,l*f*.286,l*f*.061)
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
export function turf(sc:T.Scene,low:boolean,night:boolean,wet:(x:number,v:number)=>boolean,light:(x:number,z:number)=>number){
 const records:Impression[]=[],grid=new Map<number,Impression[]>()
 const patches=new Map<number,Float32Array>()
 const span=2,per=low?91:314,cells=(2*span+1)**2
 const clumps=new T.InstancedMesh(fan(low),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),per*cells)
 const flat=new T.InstancedMesh(new T.PlaneGeometry(.216,.264).rotateX(-Math.PI/2),trace(false),2048)
 const soil=new T.InstancedMesh(new T.PlaneGeometry(.119,.228).rotateX(-Math.PI/2),trace(true),2048)
 clumps.name='Cut grass';flat.name='Laid turf';soil.name='Divots'
 for(const o of [clumps,flat,soil]){
  o.instanceMatrix.setUsage(T.DynamicDrawUsage)
  o.count=0;o.frustumCulled=false;o.receiveShadow=true;sc.add(o)
 }
 const grassMat=clumps.material as T.MeshLambertMaterial
 // Soft transmission on the reverse face of a blade.
 grassMat.emissive.setHex(night?0x222509:0x24280f)
 // A subpixel blade should contribute close to the average grass colour.
 if(low){grassMat.emissive.setHex(night?0x24250d:0x2b2e12);grassMat.color.setScalar(.83)}
 // The short blade receives the same indirect light as its root.
 // A two-sided triangle must not switch from gold to black as we orbit.
 if(!night){
  grassMat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    totalEmissiveRadiance*=min(1.,diffuseColor.g*3.1);
   `).replace('#include <normal_fragment_begin>',`
    #include <normal_fragment_begin>
    normal*=faceDirection;
   `)
  }
 }
 const mat=new T.Matrix4(),scale=V(),color=new T.Color()
 function seed(i:number,j:number){
  const k=square(i,j)
  let a=patches.get(k)
  if(!a){
   const r=rand(Math.imul(k,31337317)^124086)
   a=new Float32Array(per*6)
   for(let n=0;n<a.length;n+=6){
    const x=i+r(),v=j+r()
    a[n]=x;a[n+1]=v;a[n+2]=6.28*r();a[n+3]=.55+.62*r()
    a[n+4]=night?.79+.36*r():.46+.25*r()
    a[n+5]=abs(x)<44.96&&abs(v)<59.96&&!wet(x,v)?light(x,-v):0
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
  if(!dirty&&Math.abs(tick-last)<5&&Math.abs(cx-oldX)+Math.abs(cv-oldV)<.095)return
  dirty=false;last=tick;oldX=cx;oldV=cv
  const radius=span-.02
  clumps.count=0
  for(let u=i-span;u<=i+span;u++)for(let w=j-span;w<=j+span;w++){
   const bin=grid.get(square(u,w)),a=seed(u,w)
   for(let n=0;n<a.length;n+=6){
    if(!a[n+5])continue
    const x=a[n],v=a[n+1],dx=x-cx,dv=v-cv,d2=dx*dx+dv*dv
    if(d2>=radius*radius)continue
    const fade=clip((radius*radius-d2)/2.72)
    let load=0,dir=a[n+2]
    if(bin)for(const m of bin){
     const da=x-m.x,db=v-m.v
     if(da*da+db*db>.019)continue
     const pressure=clip((.017-da*da-db*db)*116)*pressAt(m,tick)
     if(pressure>load){load=pressure;dir=m.dir}
    }
    const height=a[n+3]*fade*(1-.94*load)
    mat.makeRotationY(-dir).scale(scale.set(1,height,1)).setPosition(x,0,-v)
    const shade=a[n+4]*a[n+5]*(1-.39*load)
    clumps.setMatrixAt(clumps.count,mat)
    clumps.setColorAt(clumps.count++,color.setScalar(shade))
   }
  }
  if(patches.size>cells*2)for(const k of patches.keys()){
   if(abs(floor(k/256)-64-i)>span||abs(k%256-64-j)>span)patches.delete(k)
  }
  flat.count=soil.count=0
  for(const m of records){
   if(m.tick>tick)break
   const f=pressAt(m,tick)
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
