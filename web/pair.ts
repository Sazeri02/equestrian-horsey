import {fieldLoad} from './field-load'
import {bight} from './bight'
import {contactSeat} from './saddler'
import {taper,openLeg} from './thigh-line'
import {extensionSkin,trailSkin} from './trail-skin'
import {roll as thighRoll,closure} from './thigh-roll'
import {currentRevision} from './sim'
import {bonnet,cotton} from './bonnet'
import {snaffle} from './snaffle'
import {softenWithers} from './withers'
import {reinEnd} from './keeper'
import {lips,chin,mouthing} from './lips'
import {polish} from './polish'
import {cervicalShape,extension} from './cervical'
import {seatPanel} from './seat-panel'
import {girth} from './girth'
import {respiration} from './ribcage'
import {orbitalHair,forehead,browCoat} from './orbit'
import {thighAdvance,hamstring} from './hamstring'
import {stifle,stifleReach} from './stifle'
import {elbow,armReach} from './elbow'
import {elbowFold,pectorals} from './pectoral'
import {forearm,tendons} from './tendons'
import {extendNeck} from './chignon'
import {attention,pinna} from './attention'
import {tailoring} from './stock'
import {pairs} from './competition'
import {habit,coatButtons,tailPattern} from './habit'
import {shelterCoat,saddlecloth,flap} from './saddlecloth'
import {buckles} from './billets'
import {definition,guard} from './guard'
import {carriageHeight,carriageOffset,flightJaw,rebalance,turnLift} from './carriage'
import {mountBody} from './conformation'
import {throat} from './throat'
import {crest,height as crestHeight} from './mane'
import {shadeCrest} from './plaits'
import {fitted} from './skin'
import {drivers} from './muscle'
import {clavicle,catchStride} from './clavicle'
import {canterLength,followBit,hangingRein,spans,walkingRein,reinWave} from './rein'
import {receivingTick,openingAt,landingInclination,landingRelease,wristTravel,lightSeat,backAngles,riderBack,landingPad,landingFlex} from './back'
import {gloveLeather,ridingGlove,ramp} from './grip'
import {clothing,footwear,skirt} from './apparel'
import {portrait} from './portrait'
import * as T from 'three'
import {earUnit,eyeUnit,muzzle} from './features'
import {foreCarry} from './pose'
import {hoof,breakover,bearingToe,heelRoll} from './hoof'
import {hinge,quarters} from './pelvis'
import {plume} from './tail'
import {balance,bendJoint,reach,turnAids} from './equitation'
import {blades,excursion} from './scapula'
import {placeLeg,yieldPastern,arrivalSpeed,receivingAngle} from './limb'
import {headstall,forelock} from './headstall'
import {coat,floodBay,breathing} from './coat'
import {terrain,type Course} from '../content/courses'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {V,oval,curve,loft,mesh,group,material,clip,mix,bake} from './mesh'
const pi=Math.PI,{sin,cos}=Math
const hide=material(0x25150f,.36),brass=material(0xe3b878,.25,.72)
const boot=material(0x161315,.29),ivory=material(0xf9f5e6,.84)
const eye=material(0x100906,.14),lid=0x3a1e16
const sx=[-1,1]
const apply=(p:T.Vector3,m:T.Matrix4)=>p.clone().applyMatrix4(m)
function segment(a:T.Vector3,b:T.Vector3,c:T.Vector3,d:T.Vector3){
 const q=new T.Quaternion().setFromUnitVectors(b.clone().sub(a).normalize(),d.clone().sub(c).normalize())
 return new T.Matrix4().makeRotationFromQuaternion(q).setPosition(c.clone().sub(a.clone().applyQuaternion(q)))
}
function pivot(x:number,y:number,a:number,z=0){
 let m=new T.Matrix4().makeRotationZ(a)
 return m.setPosition(V(x,y,z).sub(apply(V(x,y,z),m)))
}
function move(g:T.Object3D,m:T.Matrix4){g.matrix.copy(m);g.matrixAutoUpdate=false;g.matrixWorldNeedsUpdate=true}
function link(g:T.Object3D,a:T.Vector3,b:T.Vector3){
 const d=b.clone().sub(a);g.position.copy(a);g.scale.y=d.length()
 g.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())
}
// Elliptical leather section. A single flat ribbon disappears if viewed
// edge-on. Orient the broad face across the tangent at every point.
function rein(parent:T.Object3D,low:boolean,side:number){
 const keeper=reinEnd(parent,side,low),next=V()
 // Preserve the hand and bit contact centres. Give the edge-on leather
 // a little extra coverage at the smaller internal resolution.
 const thickness=low?.0064:.0042
 const n=spans,sides=6,geom=new T.BufferGeometry(),idx:number[]=[]
 const pos=new T.BufferAttribute(new Float32Array((n+1)*sides*3),3).setUsage(T.DynamicDrawUsage)
 for(let i=0;i<n;i++)for(let j=0;j<sides;j++){
  const a=i*sides+j,b=i*sides+(j+1)%sides
  idx.push(a,b,a+sides,b,b+sides,a+sides)
 }
 geom.setIndex(idx);geom.setAttribute('position',pos)
 const leather=mesh(parent,geom,hide)
 leather.frustumCulled=false
 const first=V(),last=V(),tangent=V(),broad=V(),thin=V(),offset=V()
 function set(start:T.Vector3,grip:T.Vector3,sag:number,bow:number,time=Infinity,speed=0){
  first.copy(start);last.copy(grip)
  for(let i=0;i<=n;i++){
   const t=i/n,arc=sin(t*pi),rate=pi*cos(t*pi)
   const wave=reinWave(t,time,sag,speed)
   const slope=wave?(reinWave(t+.001,time,sag,speed)-reinWave(t-.001,time,sag,speed))*500:0
   tangent.subVectors(grip,start);tangent.y-=sag*rate+slope;tangent.z+=bow*rate;tangent.normalize()
   broad.set(-tangent.y,tangent.x,0).normalize()
   thin.crossVectors(tangent,broad)
   if(i===1){
    next.lerpVectors(start,grip,t)
    next.y-=arc*sag+wave;next.z+=arc*bow
    keeper(start,next)
   }
   for(let j=0;j<sides;j++){
    const a=j*2*pi/sides
    offset.lerpVectors(start,grip,t).addScaledVector(broad,.009*cos(a)).addScaledVector(thin,thickness*sin(a))
    pos.setXYZ(i*sides+j,offset.x,offset.y-arc*sag-wave,offset.z+arc*bow)
   }
  }
  pos.needsUpdate=true;geom.computeVertexNormals()
 }
 return {first,last,set,leather}
}
// Millimetres of vertical displacement at the withers and croup.
// End values vanish. Blend the two fractional endpoints, then evaluate
// between fixed samples during a slow replay or a seek.
const wholeStep=[0,0,.1,2.6,9.5,21.8,7.9,4.6,2.1,.5,0]
const shortStep=[0,0,3.4,11,26.7,16.1,3.5,2.2,1,0,0]
const rearSupport=[0,0,.6,1.5,3,3.4,2,1.1,.45,0,0]
// The final partial step can end at either of two adjacent ticks.
// Let the croup carry through the transition and the seat absorb it.
const carryThrough=[0,.05,.24,.5,.96,1.95,1,.45,.14,0,0]
const kneeFlex=[0,0,.1,.28,.7,1.26,.81,.24,.04,0,0]
const pollRelease=[0,0,.12,.46,.8,.4,-1.8,-1.15,-.52,-.15,0]
function supportArc(tick:number,over:number){
 const i=Math.floor(tick)+5,f=tick-Math.floor(tick)
 const sample=(a:number[])=>mix(a[i],a[i+1],f)*.001
 const carry=(a:number[])=>mix(sample(a),mix(a[i+1],a[i+2]??0,f)*.001,over)
 const chest=mix(sample(wholeStep),sample(shortStep),over)
 const hip=sample(rearSupport)+carry(carryThrough)
 const release=sample(pollRelease)+over*carry(kneeFlex)
 return {chest,hip,release,seat:carry(kneeFlex)}
}
export function pair(model:T.Object3D,which=0,mode=0,low=false,field?:Course,gpuBreath=false){
 const root=new T.Group(),rig=clone(model),horse=rig.getObjectByName('Thalia') as T.SkinnedMesh
 root.add(rig)
 if(horse.skeleton.bones.length===21)horse.geometry=fitted(horse.geometry)
 const mount=field?.circuit?.mount??which
 horse.geometry=mountBody(horse.geometry,mount)
 const {m:coatMat,state:coatState}=coat(mount,low)
 rig.scale.setScalar(1);horse.material=coatMat;horse.castShadow=horse.receiveShadow=true;horse.frustumCulled=false
 orbitalHair(horse.geometry,mount)
 if(!mount&&field?.night&&(mode===0||mode===3)&&(field.circuit?.site??0)===0)floodBay(horse.geometry,coatMat)
 forehead(horse.geometry,low)
 forearm(horse.geometry)
 tendons(horse.geometry)
 horse.geometry=definition(horse.geometry,low)
 browCoat(horse.geometry,low)
 if(low)softenWithers(horse.geometry)
 shelterCoat(horse.geometry)
 const flexors:ReturnType<typeof hinge>[]=[]
 const folds:ReturnType<typeof thighRoll>[]=[]
 const contours:ReturnType<typeof taper>[]=[]
 const chestFolds:ReturnType<typeof pectorals>[]=[]
 const trails:ReturnType<typeof trailSkin>[]=[]
 const thighs:ReturnType<typeof hamstring>[]=[]
 const stifles:ReturnType<typeof stifle>[]=[]
 const elbows:ReturnType<typeof elbow>[]=[]
 const shoulders:ReturnType<typeof blades>[]=[]
 const necks:ReturnType<typeof cervicalShape>[]=[]
 const lungs:ReturnType<typeof respiration>[]=[]
 function articulate(mesh:T.SkinnedMesh){
  flexors.push(hinge(mesh))
  shoulders.push(blades(mesh))
  elbows.push(elbow(mesh))
  stifles.push(stifle(mesh,low))
  folds.push(thighRoll(mesh))
  if(gpuBreath)lungs.push(respiration(mesh))
  if(!low){
   necks.push(cervicalShape(mesh))
   thighs.push(hamstring(mesh))
  }
  trails.push(trailSkin(mesh))
  contours.push(taper(mesh))
  chestFolds.push(pectorals(mesh))
 }
 if(!low){
  if(horse.skeleton.bones.length===205)articulate(guard(horse,coatMat.color,coatState).hair)
 }
 polish(horse.geometry)
 articulate(horse)
 const slots=['Spine','Neck','Poll',...['LH','LF','RH','RF'].flatMap(l=>['Upper','Lower','Cannon','Foot'].map(j=>l+j)),'LFCarpus','RFCarpus']
 const bones=slots.map(name=>{
  const b=horse.skeleton.getBoneByName(name)
  if(!b)throw Error('Missing horse joint '+name)
  return b
 })
 const deform=drivers(horse.skeleton)
 const body=group(root),head=group(root),saddle=group(body),details=group(head)
 const dress=mode===1,xc=mode===2
 const silk=material([0x12284d,0x822733,0x164744][which],.86)
 const number=pairs[which].bib
 const strap=girth(saddle,low),fasten=buckles(saddle,low)
 const tack=group(saddle)
 const drawPad=saddlecloth(saddle,silk,xc?undefined:number,low,!!field?.circuit)
 const calf=contactSeat(tack,low)
 for(const side of sx)flap(tack,side,calf,low)
 bake(tack)
 const nostrils:((value:number)=>void)[]=[]
 const cover=field?.circuit&&mount===2&&!xc&&!dress?cotton(low,true):undefined
 const ears:T.Group[]=[],eyes:ReturnType<typeof eyeUnit>[]=[],nose:T.Group[]=[],feet:T.Group[]=[]
 // Head, noseband, cheekpieces, browband, two bit rings and a separate mouth line
 for(const side of sx){
  ears.push(earUnit(head,side,low,mount,cover))
  eyes.push(eyeUnit(head,side,low,mount))
  const wing=muzzle(head,side,low,mount)
  nose.push(wing.nose);nostrils.push(wing.set)
  snaffle(details,side,low,dress)
 }
 const lip=lips(details,horse.geometry,low,mount)
 const moveChin=chin(horse)
 head.add(lip)
 headstall(details,low)
 if(cover)bonnet(details,low)
 const setForelock=cover?undefined:forelock(head,low,dress,mount)
 bake(details)
 const {mane,set:setMane}=crest(root,horse,dress,low,mount,mode===0)
 if(mane.getObjectByName('Button plaits'))shadeCrest(horse.geometry,crestHeight)
 for(let i=0;i<4;i++)feet.push(hoof(root,!!(i%2),(i===0&&(mount===0||mount===2))||mount===5,low))
 const tail=plume(body,low,mount)
 const rear=[V(),V(),V(),V()]
 const reins=sx.map(side=>Array.from({length:dress?2:1},()=>rein(root,low,side)))
 // Rider. Hands, feet and seat are independent targets. The helmet stays level through the fold.
 const rider=group(root),torso=group(rider),jacket=group(torso)
 const spare=dress?undefined:bight(rider,low,!!mane.getObjectByName('Button plaits'))
 habit(jacket,silk,xc,low,number,!!field?.circuit)
 if(dress)for(const side of sx)oval(jacket,brass,-.113,.163,.048*side,.008,.008,.008)
 if(!xc)for(const {x,y} of coatButtons())oval(jacket,brass,x+.0014,y,0,.0039,.008,.008)
 const connect=throat(rider,which,low)
 tailoring(jacket,silk,ivory,brass,xc,low)
 bake(jacket)
 const back=riderBack(jacket)
 const hem=skirt(jacket,silk,dress,xc,dress||xc?undefined:tailPattern(silk,low),low)
 const seatCloth=seatPanel()
 const face=group(rider),expression=portrait(face,which,low,silk,xc)
 const gloves=gloveLeather(low,dress)
 const limbs=sx.map(side=>{
  const thigh=group(rider),shin=group(rider),arm=group(rider),sleeve=group(rider)
  const legFabric=clothing(rider,side,low,'leg',new T.Color(0xf7f1dc),seatCloth)
  const bootShaft=clothing(rider,side,low,'boot',new T.Color(0x191619))
  const jacketArm=clothing(rider,side,low,'arm',(silk as T.MeshStandardMaterial).color)
  const footwearSet=footwear(rider,side,low)
  const {shoe}=footwearSet
  const leather=loft(rider,hide,[[0,.014,.007],[1,.014,.007]])
  const hand=group(rider)
  const glove=ridingGlove(hand,side,low,dress,gloves)
  return {thigh,shin,shoe,leather,arm,sleeve,hand,glove,legFabric,bootShaft,jacketArm,footwearSet}
 })
 function pose(s:Float32Array,clock=s[0]/120,salute=0,touchdown=Infinity,earlierSeat=false,prepared=1,turn=s[32],look={head:0,eye:0},revision=currentRevision,shoes?:number[]){
  const t=clock,phase=s[7]*2*pi,breath=breathing(t,s[7],s[4]),air=s[19]>=0,k=s[35],speed=s[4],g=s[6],bob=s[16]-s[17],active=clip(speed*.57),col=s[13]
  const landing=air?Infinity:touchdown
  strap(breath);fasten(breath)
  for(const draw of lungs)draw(breath)
  coatState.set(breath,clip(s[12]*2+.12*active),speed)
  root.position.set(s[1],s[33],-s[2]);root.rotation.y=pi/2-s[3]
  let pitch=s[18]
  const dx=sin(s[3]),dv=cos(s[3])
  const localHeight=(x:number,z:number)=>terrain(s[1]+dx*x+dv*z,s[2]+dv*x-dx*z)
  const grade=xc?Math.atan2(localHeight(.72,0)-localHeight(-.72,0),1.44):0
  pitch+=grade*(1-k*.75)
  // The pelvis follows the pushing hind pair. At the opposite end of
  // flight the ribcage yields to the first carrying forelimb. Preserve
  // the authoritative collision path and all four terrain anchors.
  const arc=s[19]
  const push=air?ease(clip(arc/.126))*ease(clip((.384-arc)/.243)):0
  const brace=air?ease(clip((arc-.63)/.257))*ease(clip((1-arc)/.098)):0
  const effort=clip((speed-5)/4)
  // Let the scapula clear the sternum before the withers turn down.
  // The load moves onto the leading pair as the first foreleg uncurls.
  const opening=air?ease(clip((arc-.494)/.192))*ease(clip((.94-arc)/.163)):0
  pitch+=(.098+.034*effort)*push-.102*brace+.182*opening
  let sink=(.077+.038*effort)*push+.084*brace-.067*opening
  // The first flight tick holds the last height and pitch. A small
  // rise as the hind pair load rounds that corner. Near commitment the
  // preparation ramp is 1 - .75 * distance² + .25 * distance³.
  const before=s[36]>.92?Math.sqrt(clip(1-s[36])/.75)/Math.max(speed,4):1
  const committed=ramp(prepared,.68,.98)
  const interval=arc*s[43]*120
  // PoseBuffer keeps the last preparation value while interpolating
  // the first flight tick. Reach the centre only at that tick.
  const age=air&&interval>=.999999?arc*s[43]-1/120:
   -(air?1-interval:1)*(.65/120+.72*before)
  const pushTime=.038
  const roundPush=xc||dress?0:committed*pushTime*.25*clip(1-Math.abs(age)/pushTime)**2
  sink-=3.76*roundPush
  pitch+=1.39*roundPush
  // Banks reach farther out and ditches have a longer low flight.
  // Shift the chest towards the receiving hoof before it loads, with
  // rotation around the hindquarters. Keep all the sole anchors intact.
  const obstacle=xc?field?.g[s[46]]?.k:0
  let counter=0
  if(obstacle===4||obstacle===6){
   const time=air?(arc-1)*s[43]:landing
   const incoming=ease(clip((time+.205)/.133))
   const settle=ease(clip((.081-time)/.14))
   const yieldAngle=incoming*settle*(obstacle===4?.094:.052)
   counter=.91*yieldAngle
   pitch-=yieldAngle
   sink+=.69*yieldAngle
  }
  // Small additional allowance for the reach demanded by the slope.
  if(xc){
   // Project from the bearing toe when the heels lift. Measuring from
   // the centre after breakover overstates reach and jerks the whole
   // chest down when the trailing foot leaves the ground.
   const rolling=air?0:ease(clip((landing-.22)/.15))
   const reach=(l:number)=>{
    const flex=s[l+3]
    const angle=flex+rolling*heelRoll(s[l],flex,speed)
    const dx=s[l]+bearingToe*cos(flex)-(.079+bearingToe)*cos(angle)+.178*sin(angle)-.569*cos(pitch)+.018*sin(pitch)
    const dy=s[l+1]-bearingToe*sin(flex)+(.079+bearingToe)*sin(angle)+.178*cos(angle)-1.22-s[16]+sink-.569*sin(pitch)-.018*cos(pitch)
    return Math.hypot(dx,dy)
   }
   const excess=Math.max(0,reach(52)-1.282,reach(60)-1.282)
   // At a fast departure the forefoot is still trailing as the trunk
   // rises. Loading the entire shoulder correction at its reach limit
   // made the reins kick back as soon as the toe came up. Spread most
   // of that yield over the initial push. Keep the remaining allowance
   // responsive to actual reach, including on a sloping approach.
   const release=air?ease(clip(arc/.056))*ease(clip((.16-arc)/.099)):0
   const load=release*ease(clip((speed-6)/3))
   const response=Math.min(.043,excess*excess/(excess+.018))
   // On a descent the hoof can reach maximum extension for just one
   // tick, then sweep back underneath the shoulder as it plants. Begin
   // yielding ahead of first support and carry that load through it.
   // Keep the reach correction for larger excursions on steep ground.
   const time=air?(arc-1)*s[43]:landing
   const support=ease(clip((time+.136)/.066))*ease(clip((.013-time)/.065))
   const downhill=ease(clip((.012-grade)/.074))
   const preload=support*(.009+.014*downhill)
   const residual=Math.max(0,response-preload)
   const yieldAngle=support?preload+residual*residual/(residual+.008*support):response+load*(.027-.85*response)
   pitch-=yieldAngle
   sink+=.69*yieldAngle
  }
  // While the forefeet receive the weight, use actual hind toe lift to
  // turn the croup over the shoulders. Keep the pivot just aft of the
  // point of shoulder. Arrest neck rotation as the first leg takes load.
  const incoming=air?(arc-1)*s[43]:landing
  // The lateral spacing of the hind toes also includes turn placement.
  // Reconstruct the pole tuck from the same drive and flight fractions
  // as the riding core. A lateral foot adjustment must not pitch the seat.
  const pole=air&&field?.g[s[46]]?.k===1
  const tuck=air&&field?(pole?ease(clip((.275-s[44])/.253))*ease(clip((arc-.555)/.307)):0):
   clip((s[58]-s[50]-.3342)/.0738)
  const carry=clip((.5*(s[49]+s[57])-s[17]-.211)/.702)
  // Follow the spreading pair until the first support. Then lateral
  // spacing depends on the steering aid. Use vertical travel alone so
  // asking for a bend does not whip the dock sideways on recovery.
  const receive=ease(clip((incoming+.032)/.030))
  let transfer=!xc&&incoming>-.23&&incoming<.2?
   .273*ease(carry)*ease(clip((incoming+.23)/.175))*(tuck+(1-tuck)*receive)*ease(clip((.20-incoming)/.04)):0
  let releaseSeat=0,slideBack=0,soften=0,raise=0,yieldSeat=0,releasePoll=0
  // On a rail the hocks unfold before the hind pair take weight. Stop
  // following toe height through that interval or the croup will dip,
  // then rise again as the canter resumes. Leave older replays before
  // the introduction of the hind tuck (revision 8) alone.
  const kind=field?.g[s[46]]?.k
  if(!xc&&revision>=8&&(kind===1||kind===2)&&incoming>-.185&&incoming<.25){
   const duration=s[43]*120
   const over=Math.ceil(duration)-duration
   const tick=receivingTick(s[0],incoming,over),time=tick/120
   // The contact tick ends a fractional ballistic step. The next
   // tick still holds the core height while stride motion restarts.
   // Blend into the receiving stride across the
   // last four airborne and first four grounded samples.
   if(Math.abs(tick)<5){
    const {chest,hip,release,seat}=supportArc(tick,over)
    yieldSeat=seat
    releasePoll=release
    soften=(chest-hip)/1.07
    raise=hip+.51*soften
   }
   const drive=kind===1?ease(clip((.275-s[44])/.253)):0
   const blend=ramp(time,-.18,-.086)*(1-ramp(time,.157,.245))
   const size=clip((s[43]-.79)/.16)
   // A longer flight carries more height and downward speed. Round
   // the end of the weight-bearing beat (5.15/s in the riding core).
   const rail=2.018+.076*size-(2+.32*size)*time+2.71*time*time
   // The hind feet stay much lower over water or after a late aid.
   // Ease the sharper change in descent speed over 90 milliseconds.
   const early=time<-.045?-time:Math.max(0,.045-time)**2/.18
   const flat=1.798-1.14*time+3.71*time*time+1.28*early
   // A high rail carries the quarters over the receiving foreleg
   // while the neck starts to come back. Keep water jumps level.
   const rise=drive*ramp(time,-.165,-.018)*(1-ramp(time,.012,.218))
   const target=mix(flat,rail,drive)+(.032+.041*size)*rise
   sink+=.011*clip(1-Math.abs(time-1/5.15)/.032)**2
   // One Newton step on the height of (-.735,1.61,0) in the spine
   // frame. Vary pitch and height together around the shoulder.
   const q=pitch-transfer
   const croup=1.22+s[16]-sink+.45*transfer+.39*cos(q)-.735*sin(q)
   const slope=.45+.39*sin(q)+.735*cos(q)
   const offset=(target-croup)/slope
   transfer+=blend*offset
   // The saddle rotates under the rider. Distribute the slide across
   // both ticks at the join, including a fractional last flight sample.
   const spread=(x:number)=>.048*.25*clip(1-Math.abs(x)/.048)**2
   slideBack=.0021*blend*clip(1-Math.abs(time)*120)
   releaseSeat=blend*((1-over)*spread(time)+over*spread(time+1/120))
  }
  // Soften the field horse's trunk without changing the ballistic
  // reference, judged foot positions or support on sloping ground.
  const cushionXC=xc?fieldLoad(s,incoming,prepared,field?.g[s[20]]):undefined
  if(cushionXC){
   pitch+=cushionXC.angle
   sink-=cushionXC.height
  }
  pitch+=soften-transfer
  sink-=.45*transfer+raise
  counter+=.80*transfer-1.85*soften+releasePoll/.65
  const drift=.425*soften
  const crossfall=xc?Math.atan2(localHeight(0,-.48)-localHeight(0,.48),.96):0
  // Carry the rib cage over the supporting diagonal. The gait mix
  // changes continuously, with a short handover to the jump pose.
  const walk=1-ease(clip((speed-1.55)/1.29))
  const runWeight=ease(clip((speed-3.65)/1.86))
  const loadBlend=active*(air?1-ease(clip(arc/.155)):ease(clip(landing/.32)))
  const diagonal=Math.sin(phase-.66)
  // The lead changes at the stride boundary. Centre the rib cage
  // through suspension and take up the new side over hind support.
  // The envelope and its derivative vanish at the handover.
  const crossing=ease(clip(Math.min(s[7],1-s[7])/.185))
  const leadWave=Math.sin(phase-1.36)*(s[8]||1)*crossing
  const shift=loadBlend*mix((.008+.019*walk)*diagonal,.016*leadWave,runWeight)
  const {roll:incline,matrix,bend,neckYaw,shoulder:shoulderRoll}=balance(speed,turn,crossfall,k,col)
  // At landing the trailing corners continue upward for a few ticks.
  const airTime=air?(arc-1)*s[43]:landing
  const loftWeight=air?ease(clip((arc-.18)/.43)):0
  const flick=airTime<.31?ramp(airTime,-.13,.067)*(1-ramp(airTime,.067,.31)):0
  drawPad(breath,.36*loftWeight*(1-ramp(arc,.78,1))+.82*flick+.14*loadBlend*(1-diagonal),shift/.027)
  const barrel=-.79*shift,roll=incline+barrel
  const swing=new T.Matrix4().makeRotationX(barrel)
  swing.setPosition(0,1.22*(1-cos(barrel)),shift-1.22*sin(barrel))
  matrix.multiply(swing)
  const spine=pivot(0,1.22,pitch).premultiply(matrix)
  spine.premultiply(new T.Matrix4().makeTranslation(drift,s[16]-sink,0))
  // Blend by speed through gait changes. During flight phase is held,
  // then reset at contact. Settle into the receiving beat in advance.
  const seek=air?ease(clip((arc-.54)/.46)):0
  const sway=sin(phase)*(1-seek)+sin((g===4?.575:.48)*2*pi)*seek
  // The hind beat is phase zero. Lift the poll as the pelvis comes
  // under, then let the crest reach down through leading fore support.
  // Offset the trunk's rocking here so it does not invert this motion.
  const cantering=clip((speed-3.7)/1.45)
  // The split diagonal at gallop delays the leading fore contact by
  // .095 of a stride. Carry the neck through that extra beat. Reach
  // lower at speed and open the jaw as the rider rises over the irons.
  const gallop=ease(clip((speed-6.55)/2.72))
  const cycle=ease(cantering)*(dress?0:1)
  // In a fast combination the next launch can arrive before the
  // neck and rider have finished recovering. Gather both with the
  // actual aid. Keep trunk and limb motion on the real landing clock.
  const related=(field?.g[s[46]+1]?.part??0)>1
  const gathering=related&&!xc&&kind===1&&landing<.58&&s[36]>0
  const resume=gathering?mix(landing,.58,ramp(s[36],.30,.99)):landing
  const carriage=cycle*(air?ease(clip(1-arc/.232)):ease(clip(resume/.42)))
  const beat=cos(phase-1.15-.19*gallop)
  const rocking=.044*sin(phase-1.2)
  const lift=(.19+.024*gallop)*beat-.016-.091*gallop-(.72+.26*gallop)*rocking
  const baseNod=(1-active)*(.036*sin(t*1.7)+.022*breath)+active*(walk*.079*cos(2*phase)+(1-walk)*.049*sway)
  const offset=carriageOffset(dress?0:mount,phase,active,walk,cycle*(1-.41*gallop),bend,arc,resume)
  const baseAngle=mix(baseNod,lift,carriage)
  const pollLift=xc?0:turnLift(bend,beat,gallop,col,carriage,mount)
  const nod=baseAngle+offset.nod+pollLift+loadBlend*(.019*walk*sin(2*phase-.49)+.027*runWeight*sin(phase-.81))
  // Keep a soft jaw as the base of the neck pivots. Let the bit
  // travel with the crest instead of swinging out on the up beat.
  const jaw=mix(baseAngle*.31,-.276+.193*gallop-.79*(lift+rocking),carriage)+offset.jaw-.68*pollLift
  const yaw=neckYaw+offset.yaw+loadBlend*(walk*.036*sin(phase+.32)+.013*runWeight*leadWave)
  const turnNeck=new T.Matrix4().makeRotationY(yaw)
  turnNeck.setPosition(.51*(1-cos(yaw)),0,.51*sin(yaw))
  const impact=air?ease(clip((arc-.72)/.28)):ease(clip(1-resume/.39))
  // Extend from the base of the neck, then let the poll come back
  // as the second forefoot takes support.
  const stretch=air?ease(clip((arc-.21)/.275))*ease(clip((.92-arc)/.267)):0
  const catchLoad=air?ease(clip((arc-.897)/.103)):ease(clip(1-resume/.321))
  // As the forehand rises, let the neck reach forward relative to
  // the trunk. The poll flexes separately, staying closed a little
  // longer as the crest rounds, then yielding to the landing reach.
  const shoulderSweep=air?ease(clip(arc/.235))*ease(clip((.583-arc)/.365)):0
  const rounding=air?ease(clip(arc/.344))*ease(clip((.83-arc)/.376)):0
  const follow=air?ease(clip(arc/.221))*ease(clip((.793-arc)/.563)):0
  const strength=xc?.82:1+.055*clip((s[43]-.79)/.21)
  const extend=strength*(.338*shoulderSweep+.102*rounding)
  const flexion=strength*(.346*follow+.052*rounding)
  // Let the rider follow the mouth on the first stride away. Use
  // the cleared fence to keep recovery stable as the next one changes.
  const rebound=!air&&!xc&&kind===1?rebalance(resume,s[43],s[42],speed,col,related,mount):0
  const mouth=!air&&!xc&&kind===1?rebalance(resume-(related?.025:.05),s[43],s[42],speed,col,related,mount):0
  // The simulation records the cleared gate only on crossing its
  // front plane. Before that tick the course cursor still points
  // to this fence. Use one spread through the entire approach arc.
  const fence=air&&!xc?field?.g[s[46]||s[24]]:undefined
  const reachJaw=fence?.k===1?flightJaw(arc,mount,fence.l):0
  const lipMotion=mouthing(t,mount,mouth,col)
  moveChin(lipMotion)
  lip.morphTargetInfluences![0]=lipMotion
  const neckM=spine.clone().multiply(turnNeck).multiply(pivot(.575,1.46,nod+.067*rebound+counter-.315*k-.172*stretch-.119*impact-.261*catchLoad+.071*col-.065*ease(clip((speed-6.6)/1.93))-extend))
  const headM=neckM.clone().multiply(pivot(1.08,1.969,.43*k+.112*stretch+.153*catchLoad-.17*col-.106*(dress?1:0)+jaw+.234*mouth-flexion+reachJaw))
  const twist=new T.Matrix4().makeRotationY(.045*sin(.79*t)*(1-active)-.094*bend)
  headM.multiply(new T.Matrix4().makeTranslation(1.08,0,0)).multiply(twist).multiply(new T.Matrix4().makeTranslation(-1.08,0,0))
  const pelvis=quarters(s,loadBlend,push,rounding,bend)
  const hind=spine.clone().multiply(pelvis.local)
  for(const flex of flexors)flex(pelvis.angles)
  const inverseSpine=spine.clone().invert()
  const lengthening=extension(inverseSpine,neckM)
  for(const respond of necks)respond(lengthening)
  move(body,spine);move(head,headM)
  ;[spine,neckM,headM].forEach((m,i)=>move(bones[i],m))
  const focus=attention(mount,t,active,bend,bob,air?prepared:Math.min(s[36],prepared),arc,landing)
  const pollAngle=Math.atan2(headM.elements[1],headM.elements[0])
  for(let j=0;j<2;j++){
   const {pitch,outward,swivel,tip}=pinna(focus,sx[j])
   ears[j].rotation.set(outward,swivel,pitch)
   for(const part of ears[j].children)(part as T.Mesh).morphTargetInfluences![0]=tip
   eyes[j](focus.close,focus,pollAngle,field?.night)
   const flare=clip(.15+.116*breath+.356*active+.238*active*breath+.12*k)
   nostrils[j](flare)
  }
  const open=xc?Number(g===4):ease(clip((speed-7.1)/.76))
  const duty=g===1?.63:g===2?.404:.295-.075*open
  const carryFore=foreCarry(s)
  const fall=revision>=20?arrivalSpeed(s[43],s[42],incoming,xc?localHeight:undefined):0
  for(let i=0;i<4;i++){
   const fore=!!(i%2),side=i<2?-1:1,z=.167*side,l=48+i*4,toe=V(s[l],s[l+1],s[l+2]),flex=s[l+3]
   if(fore)toe.x+=carryFore
   // Estimate a support plane from the four extremities of the shoe. Use
   // the same local frame for the hoof mesh and the lowest skinned bone.
   const groundWeight=xc?clip(1-Math.max(0,toe.y+s[33]-localHeight(toe.x,toe.z))/.14):0
   const slope=groundWeight?Math.atan2(localHeight(toe.x+.084,toe.z)-localHeight(toe.x-.084,toe.z),.168)*groundWeight:0
   const bank=groundWeight?Math.atan2(localHeight(toe.x,toe.z-.07)-localHeight(toe.x,toe.z+.07),.14)*groundWeight:0
   // Turn about the terrain normal, then flex in the shoe frame.
   // The entire distal chain follows this transform, including IK.
   const yaw=shoes?.[i]??0
   const sole=new T.Matrix4().makeRotationZ(yaw?slope:slope-flex)
   if(yaw){
    sole.multiply(new T.Matrix4().makeRotationY(yaw))
    if(flex)sole.multiply(new T.Matrix4().makeRotationZ(-flex))
   }
   if(bank)sole.premultiply(new T.Matrix4().makeRotationX(bank))
   sole.setPosition(toe)
   // Keep the forward edge of the bearing surface fixed as the heel
   // lifts. The fetlock, skinned foot and rigid shoe share this pivot.
   if(fore&&xc)breakover(sole,toe.x,flex,speed)
   const footBase=V(fore?.699:-.71,0,z),foot=sole.clone().multiply(new T.Matrix4().makeTranslation(-footBase.x,0,-footBase.z))
   const clearance=xc?toe.y+s[33]-localHeight(toe.x,toe.z):toe.y
   const leading=side*s[8]>0
   // The first forefoot leaves the ground early as the second takes
   // over. Move its peak loading forward during that short support.
   const first=fore&&!leading?ease(clip((incoming+.067)/.065))*(1-ease(clip((incoming-.063)/.07))):0
   const impact=fore&&fall>0?receivingAngle(incoming,leading,fall,s[42]):undefined
   yieldPastern(foot,fore,toe.x-footBase.x-.19*first,clearance,s[9]*duty*(1-.36*first),speed,flex,impact)
   const unfold=air&&fore?ease(clip((arc-.564)/.149))*ease(clip((1-arc)/.124))*(leading?1:.55):0
   const gather=air&&fore?ease(clip((arc-.127)/.196))*ease(clip((.742-arc)/.182)):0
   const trailFold=!fore&&fence?.k===1?(leading?.34:.39)*ramp(arc,.154,.426)*(1-ramp(arc,.447,.714)):0
   const {bind,points}=placeLeg(i,fore?spine:hind,foot,flex,unfold,gather,leading,trailFold,arc)
   const [hip,A,B,C]=bind,[shoulder,upper,knee,ankle]=points
   if(!fore){
    rear[0].copy(upper).applyMatrix4(inverseSpine)
    rear[1].copy(knee).applyMatrix4(inverseSpine)
    rear[2].copy(ankle).applyMatrix4(inverseSpine)
    rear[3].copy(toe).applyMatrix4(inverseSpine)
    tail.leg(i/2,rear)
   }
   let chain=[segment(hip,A,shoulder,upper),segment(A,B,upper,knee),segment(B,C,knee,ankle),foot]
   chain.forEach((m,j)=>move(bones[3+i*4+j],m))
   if(!fore){
    const extension=stifleReach(spine,chain[0],chain[1])
    for(const set of stifles)set(side,extension)
    const tuck=air?closure(spine,chain[0],chain[1])*ramp(arc,0,.095)*(1-ramp(arc,.917,1)):0
    for(const set of folds)set(side,tuck)
    const slide=air&&revision>=21&&fence?.k===1?extensionSkin(spine,chain[0],arc):0
    for(const set of trails)set(side,slide)
    const straight=openLeg(spine,chain[0],chain[1],speed,arc)
    for(const set of contours)set(side,straight)
    if(!low){
     const roll=thighAdvance(spine,chain[0])
     for(const set of thighs)set(side,roll)
    }
   }else{
    const arm=armReach(spine,chain[0],chain[1])
    const compression=elbowFold(spine,chain[0],chain[1])
    for(const set of chestFolds)set(side,compression)
    for(const set of elbows)set(side,arm)
    const glide=excursion(inverseSpine,hip,shoulder)
    for(const set of shoulders)set(side,glide)
    // Distribute the bend around the carpus without changing either
    // segment, the elbow, or the orientation of the supported shoe.
    const middle=new T.Quaternion().setFromRotationMatrix(chain[1])
    // The upper joint of the carpus carries slightly more skin
    // through the fold than the start of the cannon.
    middle.slerp(new T.Quaternion().setFromRotationMatrix(chain[2]),.5-.03*gather)
    const arc=new T.Matrix4().makeRotationFromQuaternion(middle)
    arc.setPosition(knee.clone().sub(apply(B,arc)))
    move(bones[i===1?19:20],arc)
   }
   move(feet[i],sole)
  }
  deform?.(breath,k,bend,active,t,phase,air?1-ease(clip(arc/.17)):ease(clip(landing/.26)),focus.close)
  const touch=air?(arc-1)*s[43]:landing
  setMane(t,speed,sway,touch)
  setForelock?.(t,speed,sway,touch)
  tail.set(t,speed,phase,k,bend,seek,(g===4?.575:.48)*2*pi,air?(arc-1)*s[43]:landing,s[8],pitch,pelvis.dock,s[43],s[36],gathering)
  // The seat absorbs the horse's vertical acceleration. A longer stirrup line is used for dressage.
  const trotWeight=clip(1-Math.abs(speed-3.28)/1.04)
  const rise=(!dress?.065*trotWeight*(1+sin(phase)):0)+.079*clip((speed-7.3)/1.1)
  // The seat rises over the irons while the horse is still coming up.
  // Fade the weight off the saddle separately from the rider's inclination.
  // Arc is a fraction of flight. Incoming and landing are in seconds.
  const gather=air?ease(clip(arc/.467))*ease(clip((1-arc)/.372)):0
  const release=air?ease(clip((arc-.57)/.384)):0
  const recovery=resume<.48?ease(clip(resume/.206))*ease(clip((.48-resume)/.258)):0
  const close=(.43*k+.57*gather)*(1-.29*release)+.18*impact+.178*recovery
  const ready=air?ease(clip(1-arc/.236)):s[36]
  // Roll forward as the leading fore takes weight, then return with
  // the saddle. Keep the seat close to the leather at the top of the
  // stride. The transverse motion and its first derivative vanish at
  // phase wrap, where a flying change can reverse the lead.
  const load=.5*(1-cos(phase))
  const inside=carriage*(1-.48*gallop)*s[8]*load
  const advance=.022*carriage*cos(phase-3.04)
  const across=.009*inside
  const sweep=.061*inside
  const cant=.058*inside*sin(phase)
  const seat=apply(V(-.034-.017*close-.018*impact+advance,
   1.733+rise+.079*close-(dress?.14:.4)*bob+.005*carriage*load,across),spine)
  // The saddle begins lifting first. Absorb the rest in the hip
  // and elbows as the ballistic contribution to bob starts.
  const riderPush=air?clip(interval)*clip(1-age/.044)**2:0
  seat.y-=1.13*roundPush+(xc?0:.014*riderPush)
  // The withers arrest their descent faster than the rider. Let the
  // knees take up the last few centimetres before the pelvis settles.
  // This rounded corner is relative to the landing event on either side,
  // so a reverse seek needs no previously simulated rider velocities.
  const clearance=.024*clip(1-Math.abs(incoming)/.042)**2
  const pad=landingPad(s[0],s[43],incoming)+landingFlex(s[0],s[43],incoming)
  if(soften||raise){
   // The existing thigh travel already absorbs the old join. Move
   // only the spine under the rider during the interpolation.
   const u=seat.x-drift,v=seat.y-1.22-s[16]+sink
   seat.x+=(cos(soften)-1)*u+sin(soften)*v-drift
   seat.y+=(cos(soften)-1)*v-sin(soften)*u-raise
  }
  if(cushionXC){
   // Let the saddle move under the rider during the landing. On
   // departure the rider moves with the horse through the irons.
   seat.x+=cushionXC.angle*(cushionXC.takingOff?.067:.49)
   seat.y-=cushionXC.height*(cushionXC.takingOff?.4:1)
   if(cushionXC.takingOff)seat.y+=cushionXC.seat-.014*cushionXC.drive*riderPush
  }
  seat.y+=clearance+pad+yieldSeat
  // The ballistic pitch stops at the end of flight. The hip sits half
  // a metre above its pivot, so copying that stop checks the rider's
  // head and hands abruptly. Round the corner over the two fore beats,
  // allowing the thigh to slide while the irons stay with the saddle.
  // 0.296 sin(2π arc) is the pitch of the simulation at the join.
  const blendTime=.067
  const cushion=clip(1-Math.abs(incoming)/blendTime)**2*blendTime*.25
  const slide=.51*.296*2*pi/Math.max(.72,s[43])*cushion
  seat.x+=slide-2.1*releaseSeat-slideBack
  seat.y-=1.52*releaseSeat+.45*slideBack
  // Keep a quiet upper body relative to the horizon as the saddle pitches
  // down through the hands. Interpolate toward the receiving angle before
  // first support and come back over the foot on the following canter beat.
  const forward=xc||dress?0:lightSeat(touchdown,phase,carriage,gallop,col,prepared)
  const riding=mix(-.089-.133*cantering*(dress?0:1)+.06*sway*active+.24*pitch,
   -.164-.195*gallop-.026*cos(phase-.99-.25*gallop)+.24*(pitch-rocking),carriage)-.19*salute-forward
  // The rider follows the withers as the horse leaves the ground.
  // A quicker initial close is followed by a quieter approach to the
  // crest. Use flight progress so scrubbing needs no animation history.
  const give=air&&!earlierSeat?ease(clip(arc/.203))*ease(clip((.493-arc)/.29)):0
  const groundReady=earlierSeat||air?ready:Math.min(ready,prepared)
  const inclination=landingInclination(incoming,s[43],s[42],xc)
  const releaseArm=!xc&&kind===1?landingRelease(incoming,inclination):0
  const wrist=releaseArm&&revision>=8?wristTravel(s[0],s[43],incoming):undefined
  let fold=riding-.134*groundReady
  if(air||landing<.48){
   const effort=clip((s[43]-.79)/.206)
   const apex=-1.134-.052*effort+.08*grade
   const receiver=-.278-.042*effort+.17*grade
   if(air){
    // Keep the pelvis on its existing path. A long, flat gallop
    // needs slightly less extra inclination than a stadium vertical.
    const rise=ease(clip(arc/.493))
    // Start to open from the hip at the crest. A constant angular
    // acceleration leads into a Hermite segment that meets the old
    // receiving pose and its angular velocity before hoof contact.
    const open=openingAt(arc)
    // If the aid arrived at takeoff there was no prepared inclination
    // to inherit. Let the rider catch up as the horse rises.
    const entry=mix(riding-.134*(earlierSeat?1:prepared),-.375+.16*grade,ease(clip(arc/.207)))
    const lift=ease(clip(arc/.137))*ease(clip((.487-arc)/.35))
    const early=mix(mix(entry,apex,rise),receiver,open)-(.119+.019*effort)*lift
    fold=early-(xc?.192:.231)*give
   }else{
    const compress=ease(clip(resume/.233))
    const recover=ease(clip((resume-.233)/.247))
    fold=mix(receiver-.327*compress,fold,recover)
   }
   fold-=inclination
  }
  // Carry the hands with the reaching neck. Allow a longer arm as
  // the leading hoof approaches the turf, then soften again as the
  // withers come back. The landing clock is continuous across replay seeks.
  const offer=air?ease(clip((arc-.17)/.34)):ease(clip(1-landing/.29))
  // Begin feeding the leather as the horse pushes off. Waiting for
  // full arm extension forced a large change midway through the rise.
  const feed=air?ramp(arc,0,.22):offer
  // Take up the surplus near the crest, returning to the full range
  // before the horse reaches out for landing.
  const maxDrop=air?mix(.17,.219,ramp(arc,.28,.72)):.219
  const extendArm=ease(clip((incoming+.24)/.152))*ease(clip((.132-incoming)/.178))
  const gatherHands=ramp(salute,0,.35),handoff=ramp(salute,.35,.49)
  const drop=ramp(salute,.49,1)
  // Leave dressage contact and airborne release to their own cues.
  // Blend on speed, including both the halt and the transition to trot.
  const loose=dress?0:walk*ramp(speed,.17,1.18)*(1-clip(k))*(1-feed)
  const pressure=clip(.54+.31*col+.17*ready+.11*brace-.33*close+.055*active*sway)
  torso.position.copy(seat);torso.rotation.z=fold
  // Stabilize the shoulders above a turning saddle.
  // Counter the side travel of the saddle at seat height. Keep the
  // turn inclination and the lead-dependent rotation of the hips.
  // The upper back absorbs the roll before it reaches the helmet.
  const swayAtHip=shift+barrel*(seat.y-s[16]+sink-1.22)
  torso.rotation.x=shoulderRoll-1.59*across-1.59*swayAtHip
  torso.rotation.y=-.118*bend-.17*sweep
  const angles=backAngles(seat.x,incoming,xc,close,carriage,phase,
   trotWeight*(dress?.58*sin(2*phase-1.8):sin(phase)))
  const catchUp=catchStride(s[0],s[43],incoming)
  // Start lifting the knuckles before the withers rise.
  // Keep the shorter response for a last-instant aid or a missed line.
  const since=air?arc*s[43]:0
  const anticipate=committed*(1-ramp(before,0,.027))
  // Blend the three offsets over just the first rendered interval.
  // A whole flight tick can round down when the arc is stored as float32.
  const liftProgress=since*120>=.999999?1:since*120
  const wristBase=air?mix(.024*anticipate,mix(.014*(1-ramp(since,1/120,.026)),
   .034*clip(1-(since-1/120)/.025)**2,committed),liftProgress):.024*anticipate
  const wristLift=wristBase-3.94*roundPush
  const wristReach=air?mix(.0044*anticipate,-.0036*committed*clip(1-(since-1/120)/.042)**2,liftProgress):.0044*anticipate
  // Rotate the clavicles up and slightly back with the hands, without
  // driving the elbows outward or moving the rider’s chest.
  const shrug=air?mix(1.07*anticipate,committed*clip(1-(since-1/120)/.032)**2,liftProgress):1.07*anticipate
  const liftArm=air?ramp(arc,0,.14)*(1-ramp(arc,.22,.54)):0
  const openArm=air?ramp(arc,0,.27):1-ramp(landing,.029,.304)
  // Release the steering aids through takeoff and restore them after
  // the first landing beat. Both hand and boot targets stay in the
  // horse frame so the elbows and knees solve to the new contact.
  const contact=dress?0:loadBlend*(1-.68*ready)
  const aids=sx.map(side=>turnAids(side,bend,contact))
  // Use the same gather at the last ground tick and first flight
  // interval, including a late request with no preceding preparation.
  const following=dress||xc?0:runWeight*(1-ramp(prepared,0,.87))*
   (air?1-ramp(arc,0,.137):ramp(landing,.32,.66))
  const lengthFor=(side:number)=>canterLength(carriageHeight(mount),speed,col,bend,side)
  const targets=sx.map((side,i)=>{
   const cue=aids[i]
   const grip=apply(V(.405+.235*close-.035*col+cue.handForward,1.818-.049*k+nod*.076+cue.handUp,
    (.209+.016*k+cue.handOut)*side),neckM)
   if(cushionXC){
    // The grip already anticipates lift. Cancel the extra motion
    // of its anchor to first order about the spine pivot.
    grip.x+=cushionXC.angle*.59
    grip.y-=cushionXC.height+grip.x*cushionXC.angle
   }
   grip.x+=.052*mouth+wristReach+.082*give+slide+.0011*catchUp
   if(wrist){grip.x+=wrist.x;grip.y+=wrist.y}
   grip.y+=.048*rebound+wristLift+pad+.028*k+.38*clearance-.071*give
   if(following>0){
    const bit=apply(V(1.336,1.5,.109*side),headM)
    followBit(bit,grip,side*(.131+.027*k),lengthFor(side),following)
   }
   return grip
  })
  // Fit each shoulder from the unshifted chest to its own hand.
  // The ribcage, head and seat are independent of the sleeve correction.
  back.align(angles.lumbar,angles.thoracic)
  const at=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(back.thoracic).applyQuaternion(torso.quaternion).add(seat)
  const sockets=sx.map((side,i)=>clavicle(side,at(0,.419,.179*side).distanceTo(targets[i]),openArm+(1-openArm)*.81*following,liftArm,catchUp,shrug))
  back.dress(sockets[0],sockets[1])
  // Let the eyes arrive before the helmet. Both offsets decay when
  // the target comes onto the centre line, even when still banking.
  const scan=look.head*(1-.28*Math.abs(bend))
  expression(t,clip(bend+2.35*(look.eye-.68*scan),-1,1),k,incoming,speed,s[36])
  face.position.copy(at(.029,.631,0))
  face.position.y-=.23*bob*(1-k)
  // Keep the rider looking past the ears. Retract the chin over the
  // collar as the shoulders close. The cap follows the head, not the back.
  face.position.x-=.028*give
  face.position.y+=.059*give
  face.rotation.z=.081*fold-.006-.28*salute+.103*give
  face.rotation.y=-.396*bend-scan
  face.rotation.x=shoulderRoll*.24-.063*scan
  extendNeck(face,torso,back.thoracic)
  connect(face,torso,back.thoracic)
  const lateral=V(0,0,1).transformDirection(spine)
  const hipAxis=V(0,0,1).applyAxisAngle(V(1,0,0),roll)
  // Rotate the line between the femoral heads in the saddle frame.
  // Both knees solve to their existing stirrup targets.
  if(inside)hipAxis.set(sin(sweep)*cos(cant),-sin(cant),cos(sweep)*cos(cant)).transformDirection(spine)
  seatCloth.pose(torso,hipAxis)
  limbs.forEach(({thigh,shin,shoe,leather,arm,sleeve,hand,glove,legFabric,bootShaft,jacketArm,footwearSet},j)=>{
   const side=sx[j],hip=seat.clone().addScaledVector(hipAxis,.119*side)
   // Let the lower leg come forward under load as the horse pitches
   // down. The longer dressage leathers already open the knee.
   const down=dress?0:k*Math.tanh(Math.max(0,-pitch)*2.6)**2
   const heel=apply(V(dress?-.01:.059+.011*close+.104*down+aids[j].heelForward,
    dress?.914:(xc?1.096:1.043)-.025*down,(dress?.39:.41)*side),spine)
   reach(hip,heel,.938,.034)
   const knee=bendJoint(hip,heel,.489,.457,1,apply(V(.21,1.365,.394*side),spine),lateral)
   const anklePitch=.085+.079*cantering-.015*k+.052*brace+clip(-bob,-.035,.039)
   // Soften dorsiflexion as the saddle tips down. In boot space the
   // shin rotates towards the toe by exactly the boot pitch (XYZ).
   shoe.rotation.set(roll*.72,-side*.118,0)
   const shank=knee.clone().sub(heel).applyQuaternion(shoe.quaternion.clone().invert())
   const flex=Math.atan2(shank.x,shank.y)+anklePitch
   const excess=Math.max(0,flex-.52)
   shoe.rotation.z=anklePitch-excess+.17*Math.tanh(excess/.17)
   link(thigh,hip,knee);link(shin,knee,heel);shoe.position.copy(heel)
   link(leather,apply(V(.036,1.531,.269*side),spine),heel.clone().add(footwearSet.loop.clone().applyQuaternion(shoe.quaternion)))
   legFabric.pose(hip,knee,heel,lateral)
   hem(fold,side,hip,knee,torso,clip((speed-1)/7),phase,t,air?sin(pi*arc)**2:0,impact,back.lumbar,incoming)
   bootShaft.pose(hip,knee,heel,lateral,shoe)
   // Follow the motion of the crest with the knuckles outside the neck.
   const joint=sockets[j]
   const shoulder=at(joint.x,.419+joint.y,.179*side+joint.z)
   const grip=targets[j]
   if(salute){
    // Join above the crest, exchange reins, then swing the free arm clear.
    grip.lerp(seat.clone().add(V(.394,.224,side*.034)),gatherHands)
    if(j===1){
     grip.lerp(seat.clone().add(V(.047,-.069,.347)),drop)
     grip.z+=.114*Math.sin(Math.PI*drop)
    }
   }
   // Leave enough bend for the elbows to receive the landing.
   const limit=.582-offer*(.039-.021*extendArm)-.242*inclination+releaseArm-.013*following
   reach(shoulder,grip,limit,.024+.014*offer)
   const el=bendJoint(shoulder,grip,.304,.284,-1,seat.clone().addScaledVector(lateral,(.226+.031*liftArm+.012*openArm)*side),lateral)
   link(arm,shoulder,el);link(sleeve,el,grip);hand.position.copy(grip)
   jacketArm.pose(shoulder,el,grip,lateral)
   const forearm=grip.clone().sub(el)
   const wrist=.48*Math.atan2(forearm.y,Math.max(.03,forearm.x))-.058-.08*close
   hand.rotation.set(roll*.4,-.073*side,j===1?mix(wrist,-1.46,drop):wrist)
   glove.pose(pressure+.14*gatherHands,j===1?ramp(salute,.43,.84):0)
   const holding=j===1&&salute?grip.clone().lerp(limbs[0].hand.position,handoff):grip
   reins[j].forEach(({set},r)=>{
    const start=apply(V(r?1.371:1.336,r?1.472:1.5,(r?.111:.109)*side),headM)
    const target=r?holding.clone().add(V(-.004,.013,0)):holding
    const bow=side*(.131+.012*r+.027*k+.077*gatherHands+.017*handoff)
    let sag=.068-.043*col+.038*r+.018*k+.024*close
    if(loose>0)sag=mix(sag,walkingRein(start,target,bow,col),loose)
    if(following>0)sag=mix(sag,hangingRein(start,target,bow,lengthFor(side),.122,.018),following)
    if(feed>0){
     // Feed leather over the crest as the horse opens, then shorten
     // it on recovery. Outside the slack range the arm takes the load.
     const paid=1.026+.060*extendArm-.036*col+.031*effort
     sag=mix(sag,hangingRein(start,target,bow,paid,maxDrop),feed)
    }
    set(start,target,sag,bow,dress||xc||salute?Infinity:incoming,speed)
   })
  })
  spare?.pose(limbs[0].hand,limbs[1].hand,spine,neckM,t,close,active)
  const left=limbs[0].legFabric,right=limbs[1].legFabric
  seatCloth.join(left.cloth.geometry,right.cloth.geometry,left.n)
 }
 return {root,pose,rider,back,face,horse,coatState,head,feet,limbs,torso,saddle,bones,reins,spare,tail,mane,ears,nose}
}
function ease(x:number){return x*x*(3-2*x)}
