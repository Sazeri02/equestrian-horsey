import * as T from 'three'
import {mesh,rand,clip,V} from './mesh'

// A shared dynamic buffer keeps the long locks and fine tips in a
// single draw. The root follows the dock. Motion travels down the
// length of the hair, reconstructed from phase and time on every seek.
export function plume(parent:T.Object3D,low:boolean,which=0){
 const random=rand(20542),count=low?32:78,n=low?13:21
 const geo=new T.BufferGeometry(),indices:number[]=[],colors:number[]=[]
 const pos=new T.BufferAttribute(new Float32Array(3*count*(n+1)*3),3).setUsage(T.DynamicDrawUsage)
 // Bay, dark coat and chestnut. Vary the light along the length of a
 // lock instead of assigning a solid stripe from the dock to the end.
 const palette=[
  [0x261b17,0x191113,0x291e19,0x332421,0x191312,0x161317],
  [0x171416,0x1d1616,0x231d1d,0x19171b,0x1e1814,0x251d1e],
  [0x743b23,0x622b16,0x86472b,0x79381d,0x532616,0x642f1f]
 ][which]
 const locks=Array.from({length:count},(_,i)=>{
  const phi=i*2.39996323,dist=Math.sqrt(i/count),outer=i>count*.72
  const radius=(low?1.04:1)*dist*(outer?.084:.063)
  const width=(outer?.004+.004*random():.014+.009*random())*(low?1.58:1.05)
  // Short cover hairs break up the edge. Keep the dense centre long.
  const length=Math.min(1.036,.941+.105*random()-.188*dist**4*random()+.081*dist**4*Math.cos(phi*7))
  const group=i===0?0:1+Math.floor(6*((phi/(2*Math.PI)+.46*dist)%1))
  const tint=new T.Color(palette[i%6])
  // Rotate each section independently to break up parallel specular edges.
  const offsets=Array.from({length:3},(_,j)=>{
   const a=2*Math.PI*j/3+.73*phi
   return [Math.cos(a),Math.sin(a)]
  })
  const blend=.62+random()*.47
  for(let j=0;j<=n;j++)for(let side=0;side<3;side++){
   const k=3*(i*(n+1)+j),a=k+side,b=k+(side+1)%3
   if(j)indices.push(a-3,a,b,b,b-3,a-3)
   const c=blend*(.66+.52*j/n+.1*Math.sin(8*j/n+phi))*(side===1?.8:1)
   colors.push(c*tint.r,c*tint.g,c*tint.b)
  }
  // The rest length and taper are fixed, including the small amount
  // of extrapolation at the tip of a long lock.
  const sections=Array.from({length:n+1},(_,j)=>{
   const f=j/n,h=f*length,s=h*n,index=Math.min(n-1,Math.floor(s))
   const core=low && dist<.48 ? 1+.25*Math.sin(Math.PI*f) : 1
   const r=core*width*(.7+.3*clip(h*5))*Math.pow(1-f,.39+.34*dist**3)
   return {f,h,index,a:s-index,r,frame:Math.min(n,Math.round(s))}
  })
  return {offsets,group,dist,sections,x:radius*Math.cos(phi),z:radius*Math.sin(phi),wave:random()*6.28}
 })
 geo.setIndex(indices);geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const o=mesh(parent,geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide}));o.frustumCulled=false
 const ends=locks.map(()=>V())

 // A small family of curves keeps adjacent locks together. Recompute
 // them analytically so a seek never needs the previous frame.
 const bundles=[0,-.55,-.93,-.36,.28,.97,.62].map(lag=>({
  lag,guide:Array.from({length:n+1},()=>V())
 }))
 const guide=bundles[0].guide
 const frames=guide.map(()=>({normal:V(),binormal:V(),fan:0,drift:0}))
 const tangent=V(),axis=V(),edge=V()
 function set(t:number,speed:number,phase:number,k:number,bend:number,seek:number,receive:number,touch=Infinity,lead=1,transfer=0){
  const drive=clip(speed/8),wind=.53*drive+.41*k,beat=drive*(1-k)
  const waveAt=(delay:number)=>Math.sin(phase-delay)*(1-seek)+Math.sin(receive-delay)*seek
  const swish=Math.pow(Math.max(0,Math.cos(t*1.26)),12)
  // Integrate unit tangents along a guide of fixed length. Every link
  // feels the landing a little later, even on a backwards replay seek.
  // Bound the bend between neighbours and keep the hair behind the rump.
  const pulse=(time:number,width:number)=>Math.exp(-((time/width)**2))
  for(const {guide:path,lag} of bundles){
   let yaw=0,pitch=0
   for(let j=1;j<=n;j++){
    const f=(j-.5)/n,delay=lag*f*f
    const age=touch-.199*f-.029*delay
    const lift=pulse(age+.019,.207),settle=pulse(age-.298,.172)
    // The hair continues upwards as the dock comes level. Distribute
    // the change in curvature over the lock instead of curling the tip.
    const release=pulse(touch-.161-.023*delay,.119)*(.47-1.20*f*f)
    // At fore contact the dock turns over before the ends. Gravity
    // rounds the trailing edge, then the wave runs out through the tips.
    const drape=f**3*(.41*drive+.38*lift+.12*lag)
    const recoil=f*f*pulse(age-.042,.129)*(.65+.13*lag)
    const desired=release-.38-.995*(1-Math.exp(-11*f))-.14*Math.sin(5*f)*(1-.73*lift)
       +wind*(.19+.72*f)+.115*beat*waveAt(4.9*f+.48*delay)-drape+recoil+.072*f*pulse(age+.034,.127)
       +(1.015+1.025*f)*lift-.11*settle-transfer*(.10+.78*f)
    const swing=.074*Math.sin(t*2.3-4*f)+.28*waveAt(5*f)*beat*f+
       f*(.19*Math.sin(t*2.9-2.4*f)+.57*swish-.76*bend)+.078*delay*(drive+lift)+lead*(.43*lift-.26*settle+.485*pulse(age+.035,.149))*f
    pitch=clip(j===1?desired:pitch+clip(desired-pitch,-6/n,6/n),-1.56,.94)
    yaw=clip(j===1?swing:yaw+clip(swing-yaw,-4/n,4/n),-.88,.88)
    path[j].set(-Math.cos(pitch)*Math.cos(yaw),Math.sin(pitch),Math.cos(pitch)*Math.sin(yaw))
      .multiplyScalar(1.358/n).add(path[j-1])
   }
  }
  // Sweep each actual lock around the curved guide. The cross-section
  // must rotate through the crest of the flick or the fan turns edge-on.
  // The lateral axis stays well defined even when the hair hangs vertically.
  for(let j=0;j<=n;j++){
   const a=frames[j],f=j/n,age=touch-.22*f
   tangent.subVectors(guide[Math.min(j+1,n)],guide[Math.max(0,j-1)]).normalize()
   a.normal.set(-tangent.y,tangent.x,0).normalize()
   a.binormal.crossVectors(tangent,a.normal)
   // Successive groups of locks ride the pressure wave at slightly
   // different times. Use the same impulse on every seek and on both LODs.
   a.fan=f*(.022*drive*f+.049*pulse(age+.042,.153))
   a.drift=.010*drive*f*f*waveAt(4.2*f)
  }
  let v=0
  for(const [i,lock] of locks.entries()){
   const {x,z,sections,dist,wave,group,offsets}=lock
   const lag=.15+.58*dist**3,path=bundles[group].guide
   for(let j=0;j<=n;j++){
    // Shorter hairs finish earlier along the same bend. Scaling
    // a whole curve about the dock pulled its inside apart in a flick.
    const {f,h,index:k,a,r,frame}=sections[j]
    axis.lerpVectors(guide[k],guide[k+1],a)
    edge.lerpVectors(path[k],path[k+1],a)
    axis.lerp(edge,lag)
    const curl=Math.sin(wave+8.7*h-.7*t)
    const {normal:u,binormal:b,fan,drift}=frames[frame]
    const twist=.014*dist*curl*f
    const spread=.41+.43*clip(h*5.3)+.17*f*f
    const waveLift=fan*dist*(.42*curl+.35*Math.sin(wave-1.9*f))
    const q=x*spread*(.69+.16*f)+twist+waveLift
    const w=z*spread+1.3*twist+drift*dist+.53*fan*dist*Math.cos(wave-2.6*h)
    const ax=-.917+axis.x+q*u.x+w*b.x
    const by=1.506+axis.y+q*u.y+w*b.y
    const c=axis.z+q*u.z+w*b.z
    for(const [ca,sa] of offsets){
     const du=r*ca,dv=r*sa
     pos.setXYZ(v++,ax+du*u.x+dv*b.x,by+du*u.y+dv*b.y,c+du*u.z+dv*b.z)
    }
    if(j===n)ends[i].set(ax,by,c)
   }
  }
  pos.needsUpdate=true;geo.computeVertexNormals()
 }
 return {set,ends,mesh:o}
}
