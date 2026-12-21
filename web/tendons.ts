import * as T from 'three'
import {clip} from './mesh'

const bell=(u:number,w:number)=>Math.exp(-((u/w)**2))
function ease(u:number){const t=clip(u);return t*t*(3-2*t)}

// Longitudinal tracks in bind space. Keep the four leg axes, the heel
// bulbs and the coronet fixed. X points towards the nose, Z across the leg.
export function tendons(g:T.BufferGeometry){
 const p=g.attributes.position,c=g.attributes.color
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(y<.103||y>.991||Math.abs(x)<.29)continue
  const fore=x>0,side=Math.sign(z),across=Math.abs(z)-.167
  const start=fore?.546:.565
  const axis=fore?.614:-.784-.202*(y-.178)
  const u=x-axis
  const mask=ease((Math.abs(x)-.29)/.133)*ease((y-.103)/.043)*ease((.991-y)/.17)*ease((Math.abs(z)-.05)/.067)
  const cannon=ease((y-.183)/.077)*ease((start-.02-y)/.084)
  const ankle=bell(y-.175,.045)
  const pastern=bell(y-.125,.025)
  const hollow=bell(u+.016,.015)
  const strand=bell(u+.038,.014)
  let d=cannon*(.0037*bell(u-.012,.017)-.0065*hollow+.0035*strand)
  let shift=-.009*ankle*ease(-u/.05)-.004*strand*cannon
  d+=.004*ankle-.006*pastern-.004*bell(y-.233,.024)
  let groove=.205*cannon*hollow,spread=0,heel=0
  // Long head of the common extensor and the caudal flexor mass
  // diverge towards the elbow. Raise the accessory carpal behind the knee.
  if(fore){
   const line=x-.619+.405*(y-.55)
   const breakLine=line-.011-.019*Math.sin((y-.6)*10)
   const arm=bell(y-.786,.159)*ease((y-.529)/.123)
   d+=arm*(.012*bell(breakLine-.04,.043)-.007*bell(breakLine,.027)+.009*bell(line+.04,.044))
   d+=.02*bell(y-.904,.104)*bell(line,.086)
   groove+=arm*.16*bell(breakLine,.019)
   shift+=.008*arm*Math.tanh(line/.065)-.011*bell(y-.554,.038)*ease(-line/.064)
   shift+=.01*bell(y-.525,.032)*ease(line/.047)
   d+=.006*bell(y-.521,.037)-.009*bell(y-.614,.052)
  }else{
   // The cord of the hock crosses behind the tibia and merges into
   // the point of the calcaneus. Taper the gaskin towards that point.
   const line=x+.85-.828*(y-.574)
   const cord=line+.075+.416*(y-.61)
   const span=bell(y-.696,.128)*ease((y-.535)/.083)
   d+=span*(.007*bell(cord+.018,.021)-.008*bell(cord-.021,.039)+.008*bell(line-.04,.042))
   groove+=span*.18*bell(cord-.021,.029)
   shift-=.016*bell(y-.614,.047)*ease(-line/.093)
   shift+=.013*bell(y-.547,.03)*ease(line/.069)
   d-=.009*bell(y-.654,.06)
   // Carry the upper cannon into the hock without a pinched neck.
   // Narrow the heel cord more than the front of the joint and tuck
   // the underside of the calcaneus, keeping the leg axis fixed.
   const taper=ease((y-.37)/.055)*ease((.69-y)/.063)
   const back=ease((-u-.008)/.07)
   spread=taper*across*(.17*bell(y-.488,.041)-(.143+.076*back)*bell(y-.562,.058))
   heel=taper*back*.0046*bell(y-.542,.043)
   // Expose the point of the hock by scooping the cord above it
   // and the cannon below it, keeping the tip inside its old reach.
   const rim=taper*ease((.65-y)/.031)
   const rear=rim*ease((-.845-x)/.092)*ease(Math.abs(y-.575)/.034)
   heel+=rear*(.008*bell(y-.53,.033)+.0076*bell(y-.616,.027))
   spread-=rim*across*(.052*bell(y-.552,.06)*ease((-.84-x)/.062)+.05*bell(x+.89,.033)*bell(y-.61,.051))
  }
  const outer=Math.tanh(across/.046)
  // Attenuate the sculpt over long, narrow facets in the source mesh.
  const soften=fore?1-.935*bell(x-.583,.054)*bell(y-.699,.07)-.50*bell(x-.524,.074)*bell(y-.856,.062):1-.68*bell(y-.281,.056)-.41*bell(y-.65,.068)
  const tint=1+mask*(Math.min(0,d)*4.4-groove)*outer*outer
  c.setXYZ(i,tint*c.getX(i),tint*c.getY(i),tint*c.getZ(i))
  // Keep the flexion side compact at the fetlock and hock. Sculpt
  // the long tendons between the hinge centres, leaving a softer relief
  // over the creases where the skin has to slide around the joint.
  const elbow=1-.9*ease((y-.794)/.087)
  const joint=fore?bell(y-.533,.056):bell(y-.564,.082)
  const width=soften*elbow*ease((y-.194)/.065)*(1-.73*joint)
  const profile=width*(1-.83*joint)
  p.setXYZ(i,x+mask*(shift*profile+heel),y,z+side*mask*(d*outer*width+spread))
 }
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
}

// Fit the lower arm to the course mount before sculpting its fine
// tendon tracks. The same rest axes serve all three resolutions.
export function forearm(g:T.BufferGeometry){
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(x<=.297||x>=.805||y<=.196||y>=.914||Math.abs(z)<.076)continue
  const gate=ease((x-.297)/.114)*ease((.805-x)/.12)*ease((Math.abs(z)-.076)/.044)
  // Taper each shaft back to its joint. Preserve the notch behind
  // the knee and both ends of the skin over the fetlock.
  const cannon=ease((y-.196)/.092)*ease((.473-y)/.093)
  const arm=ease((y-.641)/.095)*ease((.914-y)/.117)
  // The caudal flexors fan out under the elbow. Leave room for
  // the folded metacarpus while retaining the extensor along the front.
  const radius=x-.619+.405*(y-.55)
  const belly=ease((y-.646)/.068)*ease((.914-y)/.117)*Math.exp(-(((y-.733)/.151)**2))
  const dx=belly*(.028*ease((.014-radius)/.102)-.003*ease(radius/.081))
   +cannon*(.007*ease((.632-x)/.05)-.004*ease((x-.622)/.036))
  const dz=(z-.167*Math.sign(z))*(.10*arm+.085*cannon)
  p.setXYZ(i,x+gate*dx,y,z-gate*dz)
 }
}
