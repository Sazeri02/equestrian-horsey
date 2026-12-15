import type {Course} from '../content/courses'

// Approximate excess path lengths in metres from the boards, nearest
// occupied stand, roof or opposite terrace, and back wall. Effective
// paths for the mix, not acoustic measurements of the real venues.
const rings=[
 [11,19,34,51,.88,2900], // Athens
 [9,16,27,43,1.02,2600], // Aachen
 [13,24,36,56,.71,2490], // Calgary
 [12,17,31,46,.91,2370], // Dublin
 [15,26,42,62,.53,2180], // Rome
 [8,14,25,39,1.28,3940], // Paris
 [10,22,39,57,.65,3280], // Monaco
 [9,18,30,44,.97,3040], // Doha
 [7,13,21,33,1.41,3110], // Geneva
 [14,23,32,54,.72,2440]  // London
]
export function acoustic(c:Course){
 const site=c.circuit?.site??0
 const enclosed=site===5||site===8
 const [a,b,d,e,wet,cut]=rings[site]
 const gain=c.mode===2?.042:c.mode===1?.48:wet
 const paths=[a,b,d,e]
 const early=enclosed?[.142,.127,.098,.069]:[.101,.079,.049,.029]
 const pan=[-.48,.44,-.23,.19]
 const taps=paths.map((metres,i)=>({
  time:metres/343,level:early[i]*gain,pan:pan[i],cut:cut/(1+metres*.018)
 }))
 // The indoor surfaces return a diffuse decay beyond the early
 // reflections. Use dissimilar, non-harmonic loop lengths on each side.
 const decay=enclosed?(site===5?1.08:.83):0
 return {taps,decay}
}

export function reflections(a:BaseAudioContext,input:GainNode,out:AudioNode,c:Course){
 const {taps,decay}=acoustic(c)
 const entries:AudioNode[]=[],loops:GainNode[]=[]
 for(const [i,tap] of taps.entries()){
  const delay=a.createDelay(.25),eq=a.createBiquadFilter(),gain=a.createGain(),side=a.createStereoPanner()
  delay.delayTime.value=tap.time;eq.frequency.value=tap.cut;eq.Q.value=-3
  gain.gain.value=tap.level;side.pan.value=tap.pan
  input.connect(delay).connect(eq).connect(gain).connect(side).connect(out)
  entries.push(delay)
  if(decay&&i>=2){
   const tail=a.createDelay(.15),feedback=a.createGain(),damp=a.createBiquadFilter()
   const period=i===2?.0517:.0671
   tail.delayTime.value=period
   feedback.gain.value=Math.pow(.001,period/decay)
   damp.frequency.value=tap.cut*.74;damp.Q.value=-4
   // Repeated returns are quieter and darker. Cut the feedback path
   // completely on a seek, restart, or change of course.
   gain.connect(tail).connect(damp).connect(feedback)
   feedback.connect(tail);feedback.connect(side)
   loops.push(feedback)
  }
 }
 return ()=>{
  for(const node of entries){input.disconnect(node);node.disconnect()}
  for(const gain of loops)gain.disconnect()
 }
}
