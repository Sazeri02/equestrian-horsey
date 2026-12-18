import {timber} from './timber'
import {footfall,type Footing} from './footfalls'
import type {Timbre} from './impacts'
// Original modal/noise synthesis. One short mono buffer per variant, cached
// on first use. No network audio, sampled broadcasts or external libraries.
export const rate=24000
// seconds, primary resonance, upper resonance, dry attack, friction, body
const model:Record<Exclude<Timbre,Footing|'wood'|'pole'|'cup'>,number[]>={
 breath:[.38,112,223,.004,.9,.035],
 water:[.395,148,218,.72,.87,.54],
 leather:[.203,284,463,.02,.53,.24],buckle:[.123,2684,4198,.63,.06,.44]
}
export function voice(kind:Timbre,variant:number){
 if(kind==='grass'||kind==='earth'||kind==='sand'||kind==='scuff')return footfall(kind,variant,rate)
 if(kind==='wood'||kind==='cup'||kind==='pole')return timber(kind,variant,rate)
 const [length,base,upper,attack,friction,body]=model[kind]
 const out=new Float32Array(Math.ceil(rate*length))
 let seed=(variant+2)*31+base
 const noise=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2147483648-1}
 const {sin,exp,PI}=Math,metal=kind==='buckle'
 const shift=1+noise()*.082,k=2*PI*shift,high=upper*(1+.076*noise())
 const onset=kind==='breath'?.058:metal?.009:kind==='leather'?.045:.002
 let lp=0,lo=0,peak=.00001
 const cutoff=kind==='water'?.67:.52
 for(let i=0;i<out.length;i++){
  const t=i/rate,f=t/length,x=noise()
  lp+=cutoff*(x-lp);lo+=.096*(lp-lo)
  const grain=.56+.44*Math.sin(k*t*(kind==='leather'?42:19))
  const colour=kind==='leather'?t+.0017*sin(63*t):metal?t:t+.0017*(1-exp(-94*t))
  const lower=sin(k*base*colour)*exp(-f*(metal?4:8))
  const overtone=sin(k*high*t)*exp(-f*(metal?6:13))
  const core=body*(.72*lower+.41*overtone)*(kind==='leather'?grain:1)
  const bed=friction*(lp-lo)*2.6*exp(-f*4)*(.55+.63*grain)
  const rim=attack*(x-lp)*exp(-t*267)
  const value=(core+bed+rim)*Math.min(1,t/onset)*Math.min(1,35*(1-f))
  out[i]=value
 }
 // A shorter second rim contact, a latch rattle, or individual droplets.
 const water=kind==='water',after=kind==='breath'?0:water?14:metal?2:kind==='leather'?0:1
 for(let j=0;j<after;j++){
  const start=Math.floor(rate*(water?.023+(.5+.5*noise())*.287:.008+.004*noise()+j*.018))
  const pitch=water?950+noise()*510:high
  for(let i=start;i<Math.min(out.length,start+945);i++){
   const t=(i-start)/rate
   out[i]+=(water?.16:.24)*sin(2*PI*pitch*t*(water?1+16*t:1))*exp(-t*116)
  }
 }
 for(const value of out)peak=Math.max(peak,Math.abs(value))
 for(let i=0;i<out.length;i++)out[i]*=.95/peak
 return out
}
