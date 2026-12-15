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
  const light=h.light
  const impact=clip(0,4800,sample)
  const grain=(sample*5+(sample>>3)*3+(light?2:0))%8
  const leaves=turf||(release&&h.turf)
  const grit=leaves?clip(76800,5280,grain):clip(119040,5760,grain)
  const lag=release?0:Math.round(rate*(.006+.0027*(sample%6)))
  const mix=release?.48:(sand?.37:turf?.225:.23)*(light?1.05:1)
  const weight=release?0:(sand?.63:earth?.96:.83)*(light?.8:1)
  const depth=release?.74:(light?.49:.48)
  const pcm=new Float32Array(Math.max(out.length,grit.length+lag))
  let grainLow=0,rounded=0
  const softness=release?.22:leaves?.33:.185
  for(let i=0;i<pcm.length;i++){
   // Give the drier grains a soft edge. The shoe brushes loose grains
   // on release without a second sharp attack.
   grainLow+=softness*((grit[i-lag]||0)/32768-grainLow)
   rounded+=softness*(grainLow-rounded)
   const x=depth*(out[i]||0)+weight*(impact[i]||0)/32768+mix*rounded
   pcm[i]=1.57*x/Math.sqrt(1+2.8*x*x)*Math.min(1,(pcm.length-1-i)/128)
  }
  return pcm
 }
}
