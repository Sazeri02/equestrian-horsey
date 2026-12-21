import {hindClearance} from './clearance'
import {fibres,fringeTexture} from './mane'
import {grooming} from './groom'
import * as T from 'three'
import {mesh,rand,clip,V} from './mesh'

// A shared dynamic buffer carries the long locks and fine tips.
// The root follows the dock. Motion travels down the
// length of the hair, reconstructed from phase and time on every seek.
export function plume(parent:T.Object3D,low:boolean,which=0){
 const random=rand(20542),count=low?48:116,n=low?13:21
 const geo=new T.BufferGeometry(),indices:number[]=[],colors:number[]=[]
 const pos=new T.BufferAttribute(new Float32Array(3*count*(n+1)*3),3).setUsage(T.DynamicDrawUsage)
 const {tail:palette,tip}=grooming[which]
 const sun=new T.Color(tip),hair=new T.Color()
 const silver=which===3
 // Keep a dense, shadow-casting core. Wider translucent flyaways
 // remain visible when their physical diameter falls below a pixel.
 const solidCount=low?34:Math.floor(.69*count)+1
 // A subpixel opaque lock leaves disconnected black dots at the
 // end of a sweep. Transfer the final segments to the same pass as
 // the guard hairs. Keep adjoining sections coincident at the join.
 const fadeStart=low?10:16
 const uv:number[]=[],filament:number[]=[],wash:number[]=[],shell:number[]=[]
 const locks=Array.from({length:count},(_,i)=>{
  const phi=i*2.39996323,dist=Math.sqrt(i/count),outer=i>count*.69
  const radius=(low?1.145:outer?1.095:1)*dist*(outer?.091:.067)
  const width=(outer?.0027+.004*random():.013+.010*random())*(low?1.58:1.05)
  // Short cover hairs break up the edge. Keep the dense centre long.
  const reach=Math.min(1.041,.94+.118*random()-.224*dist**3*random()+.105*dist**3*Math.cos(phi*7))
  // Break up the blunt dark line where the central locks used to
  // finish together. Shorten neighbouring bundles by different amounts
  // only over the last third. Keep their anchor, middle and guide.
  const cut=i===0?0:outer?.023*(1+Math.cos(13.1*i)):
   .013+.048*(.5+.5*Math.sin(phi*5.1))+.089*(.5+.5*Math.sin(83.367*i))**2
  const group=i===0?0:1+Math.floor(6*((phi/(2*Math.PI)+.46*dist)%1))
  const tint=new T.Color(palette[i%6])
  // Rotate each section independently to break up parallel specular edges.
  const offsets=Array.from({length:3},(_,j)=>{
   const a=2*Math.PI*j/3+.73*phi
   return [Math.cos(a),Math.sin(a)]
  })
  const blend=(.62+random()*.47)*(.62+.43*dist)
  for(let j=0;j<=n;j++)for(let side=0;side<3;side++){
   const k=3*(i*(n+1)+j),a=k+side,b=k+(side+1)%3
   if(j)(i<solidCount&&j<=fadeStart?indices:shell).push(a-3,a,b,b,b-3,a-3)
   const c=blend*(.66+.52*j/n+.1*Math.sin(8*j/n+phi))*(side===1?.8:1)
   // Sun-bleached guard hairs are palest at the ends and outside the plume.
   // Selene has a darker dock. Pale cover hairs run down the sides
   // of the tail and pick up the sun much sooner than the undercoat.
   const f=j/n
   const bleach=silver?(.10+.34*dist+.16*f+.29*f*dist+.08*Math.cos(3*phi+2*f))
     : .19*(.24+.76*dist)*f**1.9
   hair.copy(tint).lerp(sun,bleach)
   // The pale undercoat scatters light into its own shadow. Ease
   // the contrast between adjacent locks as they leave the dock,
   // retaining darker roots and a warmer, flaxen outer layer.
   const scatter=silver?clip((f-.06)*3)*(.64+.36*dist):0
   if(scatter)hair.lerp(sun,.31*scatter)
   const tone=(c+scatter*(.98-c)*.68)*(low?(outer?1.26:1):1.33)
   const red=tone*hair.r*(1+.084*scatter),green=tone*hair.g*(1+.029*scatter),blue=tone*hair.b*(1-.143*scatter)
   colors.push(red,green,blue)
   uv.push(.93*dist+.016*side,.98*j/n)
   // On the three faces of the outer locks, the cross section spans
   // half, half and all of a feathered fibre strip. Vary the starting
   // face and shear the grain slightly along each lock.
   const face=(side+i)%3
   filament.push(face===1?.5+.047*Math.sin(13*f+phi):.5*face,f)
   const opacity=(low?.39+.195*(1-dist):.304+.22*(1-dist))*(1-.32*(j/n)**3)
   const end=clip((j-fadeStart)/(n-fadeStart))
   // The two sides of a lock overlap. Begin with dense coverage,
   // then let the background show between separated ends.
   const alpha=outer?opacity*(silver?1+.58*dist:1):.98*(1-end**1.12)
   wash.push(red,green,blue,alpha)
  }
  // The rest length and taper are fixed, including the small amount
  // of extrapolation at the tip of a long lock.
  const sections=Array.from({length:n+1},(_,j)=>{
   const f=j/n,end=clip((f-.642)/.358),split=end*end*(3-2*end)
   const h=f*reach-cut*split,s=h*n,index=Math.min(n-1,Math.floor(s))
   const feather=clip((j-fadeStart)/(n-fadeStart))
   const core=low && dist<.48 ? 1+.25*Math.sin(Math.PI*f) : 1
   const r=core*(1-.31*dist*f*f)*width*(.7+.3*clip(h*5))*Math.pow(1-f,.39+.34*dist**3)
   // Keep the base tight. The longer undercoat carries the volume
   // through the lower bend while finer cover hairs escape at the edge.
   const volume=1+(.31+.32*Number(!outer))*Math.sin(f*2.66)*clip(6*f)
   const angle=phi+.38*Math.sin(phi*3)+.54*f
   const crimp=.011*dist*Math.sin(12*h+phi)*clip(6*h)+
    split*(i===0?0:outer?.046:.032)*Math.sin(phi*13.33+f*5.12)
   // A denser skirt below the dock. Keep the bone guide, anchored
   // roots and the taper to a point at every tip.
   const skirt=silver?1+(outer?.56:.21)*clip((f-.29)*3.8)+
    (outer?.53:.36)*clip((f-.41)*3.6):1
   // These profile terms depend on the groom, never the gait.
   const joint=clip(1-h/.218),crown=joint*joint*(3-2*joint)
   const spread=.41+.43*clip(h*5.3)+.17*f*f+.31*crown
   const flare=clip((h-.40)/.47),sprayGain=flare*flare*(3-2*flare)*dist
   const edgeGain=dist*dist*clip((h-.21)*2.3)
   return {f,h,crown,spread,sprayGain,edgeGain,
    loftWave:Math.sin(2.65*f),puffWave:Math.sin(2.18*f),index,a:s-index,r:r*skirt*volume*(1-.32*split)*(i<solidCount?1+.94*feather**2:low?1.18+.22*f:1.71+.44*f),frame:Math.min(n,Math.round(s)),
    curlX:crimp*Math.cos(angle),curlZ:crimp*Math.sin(angle)}
  })
  return {offsets,group,dist,sections,x:radius*Math.cos(phi),z:radius*Math.sin(phi),wave:random()*6.28}
 })
 geo.setIndex(indices.concat(shell));geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const o=mesh(parent,geo,new T.MeshStandardMaterial({vertexColors:true,map:low?null:fibres,roughness:low?.62:.73,side:T.DoubleSide}));o.frustumCulled=false
 // Both draws read the same position and normal buffers. Keep a full
 // triangle index for normal accumulation, drawing only the inner range
 // in the opaque pass. Sorting the veil at the origin of the whole horse
 // would put nearer flowers and the arena glass on the wrong side of it.
 {
  geo.setDrawRange(0,indices.length)
  const g=new T.BufferGeometry()
  g.setIndex(shell)
  g.setAttribute('position',pos)
  g.setAttribute('uv',geo.attributes.uv)
  g.setAttribute('uv1',new T.Float32BufferAttribute(filament,2))
  g.setAttribute('color',new T.Float32BufferAttribute(wash,4))
  g.boundingSphere=new T.Sphere(V(-1.37,1.1,0),2.3)
  geo.setAttribute('normal',new T.BufferAttribute(new Float32Array(pos.count*3),3).setUsage(T.DynamicDrawUsage))
  g.setAttribute('normal',geo.attributes.normal)
  const cover=new T.MeshStandardMaterial({vertexColors:true,map:fibres,alphaMap:fringeTexture,transparent:true,depthWrite:false,roughness:.79,side:T.DoubleSide})
  cover.forceSinglePass=true
  const veil=mesh(o,g,cover)
  veil.castShadow=false;veil.frustumCulled=false;veil.name='Tail guard hairs'
 }
 // Light can pass through pale hair to the far side of a lock.
 // Average part of the direct diffuse response around the fibre,
 // after shadowing. Retain the darker dock and the surface glint.
 if(silver)for(const part of [o,o.children[0] as T.Mesh]){
  const mat=part.material as T.MeshStandardMaterial
  mat.userData.paleLock=true
  mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',`
    #undef RE_Direct
    #define RE_Direct(L,P,N,V,C,M,R) RE_Direct_Physical(L,P,N,V,C,M,R); R.directDiffuse+=L.color*BRDF_Lambert(M.diffuseColor)*lockScatter*(.415-max(0.,dot(N,L.direction)))
    float lockScatter=.76*smoothstep(.025,.395,vColor.r);
    #include <lights_fragment_begin>
    #undef RE_Direct
   `)
  }
 }
 const ends=locks.map(()=>V())
 const {leg,constrain}=hindClearance()

 // A small family of curves keeps adjacent locks together. Recompute
 // them analytically so a seek never needs the previous frame.
 const bundles=[0,-.55,-.93,-.36,.28,.97,.62].map(lag=>({
  lag,guide:Array.from({length:n+1},()=>V())
 }))
 const guide=bundles[0].guide
 const frames=guide.map(()=>({normal:V(),binormal:V(),fan:0,drift:0,burst:0}))
 const tangent=V(),axis=V(),edge=V()
 function set(t:number,speed:number,phase:number,k:number,bend:number,seek:number,receive:number,touch=Infinity,lead=1,backPitch=0,dock=V(),flight=0,prepare=0,gathering=false){
  const drive=clip(speed/8),wind=.53*drive+.41*k,beat=drive*(1-k)
  const waveAt=(delay:number)=>Math.sin(phase-delay)*(1-seek)+Math.sin(receive-delay)*seek
  const swish=Math.pow(Math.max(0,Math.cos(t*1.26+.43*Math.sin(.91*t))),12)*Math.cos(2.02*t)
  const energy=.72+.23*drive+.08*Math.sin(1.7*t+which)
  // Integrate unit tangents along a guide of fixed length. Every link
  // feels the landing a little later, even on a backwards replay seek.
  // Bound the bend between neighbours and keep the hair behind the rump.
  const pulse=(time:number,width:number)=>Math.exp(-((time/width)**2))
  // During the bascule the dock rises before the flowing ends. Carry
  // the impulse over first support. Use the same launch duration on both
  // sides of contact so a replay can start on any frame of the flick.
  // In a one-stride double the old recovery clock disappears at
  // the next launch. Ease the remaining motion out as the new aid
  // gathers the horse, including the sideways sweep and settling arc.
  const ramp=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
  const quiet=touch>0?clip(prepare)*(gathering?clip((touch-.17)/.185):clip((touch-.16)/.24)):0
  const loose=1-quiet*quiet*(3-2*quiet)
  // Soften the peak tip speed under the early aid. Rejoin the
  // ordinary curve before the recovery window ends.
  const release=gathering?clip(loose)**(1-.15*ramp((.50-touch)/.14)):loose
  const effort=clip((flight-.803)/.151)
  const carriage=[1,.84,.94,.76,1.08,.89][which]
  // Raising the dock into suspension sends a bend towards the
  // loose ends. Rebuild its phase from elapsed flight and length
  // along the lock, including the delay between heavy and fine hair.
  const air=flight>0&&touch<0?1+touch/flight:0
  const arch=air>0?(.46+.20*effort)*(.87+.13*carriage)*(.73+.27*drive):0
  // On longer efforts the weight of the middle keeps travelling up
  // after the dock has turned. Let it rejoin before hind support,
  // with less carry in a combination.
  const inertia=touch>-.143&&touch<.58?.194*ramp((flight-.897)/.026)*carriage*release:0
  const cohesion=1-1.1*inertia*pulse(touch-.162,.143)*ramp((touch+.14)/.136)
  const kick=carriage*effort*(.82+.18*drive)
  const envelope=clip((touch+.59)/.21)*clip((.46-touch)/.16)
  // Let the long hair stream behind at contact. Ease the
  // impulse out sooner so the ends fall with the first canter stride.
  const flick=.72*kick*release*envelope*envelope*(3-2*envelope)
  // In a fast combination the next launch can arrive before the
  // longest locks settle. Ease out their lift before the base catches up.
  const coastGain=gathering?1-ramp(prepare/.65):1
  const coast=(time:number)=>{
   const u=clip((.421-time)/.259)
   return coastGain*.72*kick*u*u*(3-2*u)*clip((touch+.52)/.14)
  }
  const momentum=coast(touch)
  // The heavy locks turn down first. Let the lighter locks ride the
  // crest through first hind support. Stretch only the falling part of
  // the wave and gather the ends before a second takeoff.
  const hang=.12*drive*(2-drive)*ramp((touch-.12)/.23)*ramp((.52-touch)/.17)
  // A flying change can reverse the lead at the first hind beat.
  // Ease the landing swing through centre on the same beat as the
  // rib cage. Airborne phase runs separately until forefoot contact.
  const stride=phase/(2*Math.PI)
  const landingLead=touch>0?lead*ramp(Math.abs(stride-Math.round(stride))/.185):lead
  // Selene flags her tail on a driving turn. Fade the gesture
  // through the approach and keep it out of the landing flick.
  // Use the smoothed steering aid and continuous canter phase.
  const turn=silver?ramp((Math.abs(bend)-.32)/.415)*ramp((speed-4.4)/1.59)
   *ramp((touch-.49)/.51)*(1-ramp(prepare*1.51))*(1-k)
   *(.72+.28*Math.cos(2.32*t+2.7*Math.sin(t*.73))):0
  // The muscular dock leads the flick. The dense hair next to it
  // carries less lift than the tips as the quarters roll down.
  const weight=.50*kick*ramp((touch+.125)/.16)
  for(const {guide:path,lag} of bundles){
   const drag=Math.max(0,lag)*hang
   let yaw=0,pitch=0
   for(let j=1;j<=n;j++){
    const f=(j-.5)/n,delay=lag*f*f
    // The heavier base turns over first. A shallower, slower lift
    // reaches the ends after the forefeet have taken the load.
    const time=touch-drag*f
    const age=time-.236*f-.045*delay
    const lift=release*energy*pulse(age-.037,.238),settle=release*pulse(age-.399,.205)
    const crest=time+.073-.244*f-.047*delay
    const stroke=flick*(.71+.44*f)*pulse(crest,.217+.035*f)
    // As the quarters drop on a bigger jump the distal hair keeps
    // travelling upwards. Start at the middle, then fold the ends
    // over the crest as the first foreleg takes the load.
    const curlTime=time-.109-.161*f-.023*delay
    const carry=(drag?coast(time):momentum)*f*(1.48+.31*f)*pulse(curlTime,.159)
    // The loose bundles see different drag. Let their tips separate
    // as speed builds, then gather again for the landing flick.
    const stream=drive*drive*(1-clip(1.6*lift+k))
    const ripple=Math.sin(7.6*t-5.3*f+1.4*lag)
    const drape=f*f*(.37*drive+.29*lift+.128*lag)
      +stream*f*lag*(.31+.14*ripple)
    // Cancel most of the rotation of the back towards the free ends.
    // Treat the air and the downward pull of gravity in the ground frame.
    // Carry a wave out from the dock. The tuft opens once the
    // heavier first half has lifted, then falls back into the stream.
    const sweep=turn?turn*(.66+.64*f)*(.77+.69*Math.cos(phase-2.68*f-.51*delay)):0
    // Share the bend at the root, then let lighter bundles ride up
    // as the heavy centre drops. Integrate each link at full length.
    const shaft=weight*(1-ramp((f-.37)/.34))*(1-.4*lag*ramp((f-.12)/.36))
    const elapsed=air-(.121*f+.018*delay)
    const carryUp=arch?arch*ramp((elapsed-.054)/.353)*(1-ramp((elapsed-.566)/.282))*(1.17-.43*f):0
    const through=inertia?inertia*(.49+f)*ramp((time+.143-.033*f)/.214)*(1-ramp((time-.205-.026*f)/.206)):0
    const desired=through+carryUp+sweep-.325-1.105*(1-Math.exp(-10*f))-.098*Math.sin(5*f)
       +beat*(.116+.184*f)*(1-release*pulse(touch-.136,.243))+wind*(.28+.91*f)+.14*beat*waveAt(4.55*f+.73*delay)-drape
       +(.68+.73*f-shaft)*lift+stroke+carry-.105*settle+backPitch*(1-Math.exp(-5*f))
    const swing=.095*Math.sin(t*2.3-4*f)+.36*waveAt(4.66*f)*beat*f+
       f*(.22*Math.sin(t*2.9-2.4*f)+.66*swish-.95*bend)+.14*delay*(drive+lift)
       +landingLead*(.56*lift-.34*settle)*f
    pitch=clip(j===1?desired:pitch+clip(desired-pitch,-6/n,6/n),-1.56,1.29)
    yaw=clip(j===1?swing:yaw+clip(swing-yaw,-4/n,4/n),-.88,.88)
    // The tail swings even when pointing straight down. Rotate the
    // hanging component around the spine after applying the turn.
    // A delayed wave from the pelvis changes sign along the length.
    const side=f*clip((f-.32)/.43)*(1-.96*clip(k+lift*1.8))*(.29*beat*waveAt(5.55*f+.51*delay)+
      (.085+.15*drive)*Math.sin(2.84*t-2.8*f+which)+.38*swish-.48*bend)
    const down=Math.sin(pitch),across=Math.cos(pitch)*Math.sin(yaw)
    path[j].set(-Math.cos(pitch)*Math.cos(yaw),down*Math.cos(side)+across*Math.sin(side),
      across*Math.cos(side)-down*Math.sin(side))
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
   // The centre stretches the fan on longer flights. Keep the
   // loose locks together through the fastest part of that rise.
   const gust=(.049*release*pulse(age+.042,.153)+.033*momentum*pulse(age-.056,.129))*cohesion
   const flare=turn?.063*turn*(1+Math.cos(phase-2.71*f)):0
   a.burst=f*(gust+flare*.65)*drive
   a.fan=f*(.022*drive*f+gust+flare)
   a.drift=.010*drive*f*f*waveAt(4.2*f)
  }
  let v=0
  for(let i=0;i<count;i++){
   const lock=locks[i]
   const {x,z,sections,dist,wave,group,offsets}=lock
   const liftBias=2.16*Math.sin(wave*6.4),sideBias=Math.sin(wave*7)
   const outside=dist**3,lag=.15+.68*dist**2,path=bundles[group].guide
   for(let j=0;j<=n;j++){
    // Shorter hairs finish earlier along the same bend. Scaling
    // a whole curve about the dock pulled its inside apart in a flick.
    const {f,h,index:section,a,r,frame,curlX,curlZ,crown,spread,sprayGain,edgeGain,loftWave,puffWave}=sections[j]
    axis.lerpVectors(guide[section],guide[section+1],a)
    edge.lerpVectors(path[section],path[section+1],a)
    axis.lerp(edge,lag)
    const curl=Math.sin(wave+8.7*h-.7*t)
    const {normal:u,binormal:b,fan,drift,burst}=frames[frame]
    // The main locks bend in groups. Finer strands at the margins
    // separate under load, with the largest spread near the free ends.
    const wisp=edgeGain*(.008+.014*f*drive+.18*fan)*
     Math.sin(13*h+wave*3.4-t*2.9)
    // Open the tips after the dock lifts. Preserve the initial bend
    // between the legs. Each group follows its own path on landing.
    const spray=sprayGain*burst
    const plumeLift=spray*(liftBias+.87*curl)
    const twist=.019*dist*curl*f
    const loft=clip(4*h)*(.24+.26*drive+.52*fan)*loftWave
    const fibre=loft*dist*(.55+.45*dist)
    // The dock has a firm core. Keep its crest rounded when
    // the shaft turns nearly horizontal at forefoot contact.
    // Break the outline with small, phase-delayed strands, keeping
    // the base and the first half of the lock packed at the dock.
    const air=drive*drive*outside*f*f*clip((h-.26)*2.6)
    const tuft=air*(.042*Math.sin(wave-3.6*h+4.2*t)+.012*Math.sin(10*t-13*h+wave))
    // Broader locks lift in groups under wind pressure. Give the fine
    // tips a smaller delayed flutter of their own as the tail streams.
    const puff=drive*clip((h-.12)*2.7)*puffWave*(.81+.19*k)
    const loose=puff*(x*(.48+.66*dist)+dist*(.022*Math.sin(3.8*t-5.5*h+group)+.009*curl))
    const waveLift=loose+tuft+fan*dist*(.42*curl+.35*Math.sin(wave-1.9*f))
    const q=x*spread*(.69+.16*f+.15*loft+.24*crown)+twist+waveLift+curlX+wisp+plumeLift
    const w=z*(spread+fibre)+.47*tuft+1.3*twist+drift*dist+curlZ+.53*wisp+spray*sideBias+
     (.53*fan*dist+.041*fibre)*Math.cos(wave-2.6*h)
    // Anchor the first section to the sloping rump. A circular
    // section perpendicular to the swinging guide leaves some
    // guard hairs starting in midair when the dock points down.
    const root=-.917+.013+1.19*Math.max(0,-q)+2.85*w*w+6*q*q
    const ax=dock.x+(j===0?root:-.917+axis.x+q*u.x+w*b.x)
    const by=dock.y+1.506+(j===0?-q:axis.y+q*u.y+w*b.y)
    // Keep the upper locks between the hocks as they trail behind
    // the saddle. Release the fan towards the tips and on landing.
    // The launch weight k must not be shadowed by the section
    // index. Fade from zero at the anchor before drawing the locks in.
    const trail=clip((k-.03)*2.4)*clip(h*5.5)*clip((.79-h)*4.3)
    const across=j===0?w:axis.z+q*u.z+w*b.z
    const free=dock.z+across+(trail?trail*(.016*Math.tanh(axis.z/.016)-axis.z-.24*(across-axis.z)):0)
    const c=constrain(ax,by,free,r)
    for(let side=0;side<3;side++){
     const du=r*offsets[side][0],dv=r*offsets[side][1]
     pos.setXYZ(v++,ax+du*u.x+dv*b.x,by+du*u.y+dv*b.y,c+du*u.z+dv*b.z)
    }
    if(j===n)ends[i].set(ax,by,c)
   }
  }
  pos.needsUpdate=true;geo.computeVertexNormals()
 }
 return {set,ends,mesh:o,leg}
}
