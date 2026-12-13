import * as T from 'three'
import {mesh,rand,clip,V} from './mesh'

// A shared dynamic buffer keeps the long locks and fine tips in a
// single draw. The root follows the dock. Motion travels down the
// length of the hair, reconstructed from phase and time on every seek.
export function plume(parent:T.Object3D,low:boolean){
 const random=rand(20542),count=low?32:78,n=low?13:21
 const geo=new T.BufferGeometry(),indices:number[]=[],colors:number[]=[]
 const pos=new T.BufferAttribute(new Float32Array(3*count*(n+1)*3),3).setUsage(T.DynamicDrawUsage)
 const locks=Array.from({length:count},(_,i)=>{
  const phi=i*2.39996323,dist=Math.sqrt(i/count),outer=i>count*.72
  const radius=(low?1.08:1)*dist*(outer?.087:.071)
  const width=(outer?.006+.005*random():.014+.012*random())*(low?1.37:1)
  // Short cover hairs break up the edge. Keep the dense centre long.
  const length=Math.min(1.036,.941+.105*random()-.188*dist**4*random()+.081*dist**4*Math.cos(phi*7))
  const group=i===0?0:1+Math.floor(6*((phi/(2*Math.PI)+.46*dist)%1))
  const tint=new T.Color([0x211814,0x170f11,0x1f1312,0x2f201e,0x140e0d,0x120e13][i%6])
  const blend=.62+random()*.47
  for(let j=0;j<=n;j++)for(let side=0;side<3;side++){
   const k=3*(i*(n+1)+j),a=k+side,b=k+(side+1)%3
   if(j)indices.push(a-3,a,b,b,b-3,a-3)
   const c=blend*(.79+.21*j/n)*(side===1?.8:1)
   colors.push(c*tint.r,c*tint.g,c*tint.b)
  }
  return {group,dist,length,width,x:radius*Math.cos(phi),z:radius*Math.sin(phi),wave:random()*6.28}
 })
 geo.setIndex(indices);geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const o=mesh(parent,geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide}));o.frustumCulled=false
 const ends=locks.map(()=>V())
 const offsets=Array.from({length:3},(_,j)=>[Math.cos(2*Math.PI*j/3),Math.sin(2*Math.PI*j/3)])
 // A small family of curves keeps adjacent locks together. Recompute
 // them analytically so a seek never needs the previous frame.
 const bundles=[0,-.55,-.93,-.36,.28,.97,.62].map(lag=>({
  lag,guide:Array.from({length:n+1},()=>V())
 }))
 const guide=bundles[0].guide
 const frames=guide.map(()=>({normal:V(),binormal:V(),fan:0,drift:0}))
 const tangent=V()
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
   const {x,z,length,width,dist,wave,group}=lock
   for(let j=0;j<=n;j++){
    const f=j/n,h=f*length
    const curl=Math.sin(wave+8.7*h-.7*t)
    const {normal:u,binormal:b,fan,drift}=frames[j]
    const twist=.021*dist*curl*f
    const spread=.41+.43*clip(h*5.3)+.32*f*f
    const waveLift=fan*dist*(.55*curl+.45*Math.sin(wave-1.9*f))
    const q=x*spread*(.69+.16*f)+twist+waveLift
    const w=z*spread+1.3*twist+drift*dist+.7*fan*dist*Math.cos(wave-2.6*h)
    const p=bundles[group].guide[j]
    const ax=-.917+p.x*length+q*u.x+w*b.x
    const by=1.506+p.y*length+q*u.y+w*b.y
    const c=p.z*length+q*u.z+w*b.z
    const r=width*(.7+.3*clip(h*5))*Math.pow(1-f,.46)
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
