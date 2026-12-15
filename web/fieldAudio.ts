// The shipped mono WAV is also playable directly. See tools/field_audio.py
// for the independent contact, fibre, grit and breath windows.
import type {Hit} from './impacts'
import {voice,rate} from './voices'

export function fieldAudio(data:ArrayBuffer){
 const v=new DataView(data)
 if(data.byteLength!==514604||v.getUint32(0)!==0x52494646||v.getUint32(8)!==0x57415645||
    v.getUint32(36)!==0x64617461||v.getUint16(20,true)!==1||v.getUint16(22,true)!==1||
    v.getUint32(24,true)!==rate||v.getUint16(34,true)!==16||v.getUint32(40,true)!==514560)
  throw Error('Unexpected stride audio format')
 const samples=new Int16Array(data,44)
 function clip(start:number,len:number,i:number){
  const from=start+i*len
  return samples.subarray(from,from+len)
 }
 return (h:Hit)=>{
  const {kind,sample}=h
  if(kind==='breath'){
   const air=clip(165120,11520,sample)
   return Float32Array.from(air,x=>x/32768)
  }
  const turf=kind==='grass',sand=kind==='sand',earth=kind==='earth',release=kind==='scuff'
  const out=voice(kind,sample)
  if(!turf&&!sand&&!earth&&!release)return out
  // A light, slower foot disturbs more loose material relative to its
  // weight. Retain a little of the procedural soil response underneath.
  const light=h.light,fore=h.limb%2===1
  const impact=clip(0,4800,sample)
  const grain=(sample*5+(sample>>3)*3+(light?2:0)+(fore&&!release?3:0))%8
  const leaves=turf||(release&&h.turf)
  const grit=leaves?clip(76800,5280,grain):clip(119040,5760,grain)
  const lag=release?0:Math.round(rate*((fore?.004:.014)+.0027*(sample%6)))
  const mix=release?.58:(sand?.36:turf?.348:.28)*(light?1.13:1)*(fore?.87:1.07)
  const weight=release?0:(sand?.54:earth?.85:.72)*(light?.73:1)
  const depth=release?.42:(light?.189:.259)
  const pcm=new Float32Array(Math.max(out.length,grit.length+lag))
  let sub=0,grainLow=0,rounded=0,shoe=0,sole=0,soil=0,high=0
  const softness=release?.26:leaves?.384:.286
  const cushion=(earth?.42:sand?.21:.29)*(light?.88:1)
  // Keep the two loading peaks close together, but let the sole settle
  // at different rates on loose and firm ground. Vary by take to keep
  // identical feet in a diagonal pair from doubling a sharp edge.
  const roll=Math.round(rate*(.011+.0015*(sample%7)))
  const follow=release?0:light?.17:.27
  for(let i=0;i<pcm.length;i++){
   // Give the drier grains a soft edge. The shoe brushes loose grains
   // on release without a second sharp attack.
   grainLow+=softness*((grit[i-lag]||0)/32768-grainLow)
   rounded+=softness*(grainLow-rounded)
   const raw=((impact[i]||0)+follow*(impact[i-roll]||0))/32768
   shoe+=cushion*(raw-shoe)
   sole+=cushion*(shoe-sole)
   const load=sole/Math.sqrt(1+4.4*sole*sole)
   const x=depth*(out[i]||0)+weight*load+mix*rounded
   // The recorded transients and generated soil overlap around
   // 300–700 Hz. Recess that band with two low-pass crossovers.
   soil+=.057*(x-soil)
   high+=.226*(x-high)
   // Give the toe room to brush the footing after the heel settles.
   // Recess rumble from the synthesized layer, especially at a walk.
   sub+=.021*(x-sub)
   const shaped=release?x:.915*x-.684*high+1.068*soil-(light?.27:.15)*sub
   const gain=release?1.57:light?3.67:2.96
   pcm[i]=gain*shaped/Math.sqrt(1+(release?1.2:2.1)*gain*gain*shaped*shaped)*Math.min(1,(pcm.length-1-i)/128)
  }
  return pcm
 }
}
