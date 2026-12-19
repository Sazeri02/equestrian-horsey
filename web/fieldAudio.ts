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
 function sampleHit(h:Hit){
  const {kind,sample}=h
  if(kind==='breath'){
   const air=clip(165120,11520,sample)
   // Softer exhalation, with a little more weight on the occasional
   // long blow. Keep the same breath timing and original sample length.
   const amount=sample<4?[.31,.45,.36,.51][sample]:.63
   let low=0
   return Float32Array.from(air,(x,i)=>{
    low+=.224*(x/32768-low)
    return amount*(.3*x/32768+.7*low)*Math.min(1,i/1760,(air.length-1-i)/1920)
   })
  }
  const turf=kind==='grass',sand=kind==='sand',earth=kind==='earth',release=kind==='scuff'
  const out=voice(kind,sample)
  if(kind==='leather'||kind==='buckle'){
   let warm=0,body=0
   const metal=kind==='buckle'
   // Buckles sit against a padded strap. Let a little metal through
   // on a few strides, then damp the ring as the strap takes tension.
   const loose=[.51,.82,.39,.72,.42,.57][sample]
   return out.map((x,i)=>{
    warm+=(metal?.5:.19)*(x-warm)
    body+=(metal?.35:.097)*(warm-body)
    const decay=1/(1+(i/(rate*(.018+.017*loose)))**2)
    const tack=metal?loose*loose*decay*(.39*warm+.43*body):(.47+.56*loose)*(.29*warm+.51*body)
    return tack*Math.min(1,i/(metal?134:470),(out.length-1-i)/192)
   })
  }
  if(!turf&&!sand&&!earth&&!release)return out
  // A light, slower foot disturbs more loose material relative to its
  // weight. Retain a little of the procedural soil response underneath.
  const light=h.light,fore=h.limb%2===1
  const grain=(sample*5+(sample>>3)*3+(light?2:0)+(fore&&!release?3:0))%8
  const leaves=turf||(release&&h.turf)
  const grit=leaves?clip(76800,5280,grain):clip(119040,5760,grain)
  // The first tenth of each rustle's energy arrives 72–105 ms
  // into its cut. Move it under the planted shoe, leaving 55 ms
  // for the grass to bend, or catch it immediately at toe-off.
  // On sand the last grit cut has a second burst at 104 ms. Tuck it into
  // the same 50–60 ms slide as the other grains, before the next foot.
  const ms=rate/1000
  const onset=[73,72,81,83,77,74,94,105][grain]
  const trim=ms*(leaves?onset-(release?0:55):!earth&&grain===7?50:0)
  // The earlier material meets a stronger part of the envelope.
  // Match its level and fade the exposed edge of the recording.
  const scale=(leaves?(release?1:.62):trim?.73:1)/32768
  function texture(i:number){
   if(i<0)return 0
   const value=(grit[i+trim]||0)*scale
   return trim&&i<12*ms?value*i/(12*ms):value
  }
  if(release){
   // A grazing toe stirs loose grains without reloading the ground.
   // A toe leaving dry grit can skim it or carry a small amount
   // before it falls. Vary the texture of that release across takes.
   const liftAt=rate*(.011+.0037*((sample*5+1)%6))
   const give=[.72,1.08,.63,.85,.56,1.02][sample]
   // A planted toe straightens the blades gradually. Separate
   // the quiet heel lift from a driving push through longer turf.
   const flex=rate*(.009+.0016*grain+(light?.006:0))
   const pull=[.54,1.03,.79,.43,.89,.68][sample]*(light?.75:1)
   const stir=leaves?.38:.42,rustle=leaves?.90:.58
   let lo=0,roll=0,tail=0
   const brush=new Float32Array(Math.max(out.length,grit.length))
   for(let i=0;i<brush.length;i++){
    lo+=.26*(texture(i)-lo)
    roll+=.26*(lo-roll)
    const raw=.87*(stir*(out[i]||0)+rustle*roll)
    tail+=.13*(raw-tail)
    const u=i/liftAt
    const spring=i/flex
    const sweep=leaves?pull*(.28*raw+.72*tail)*spring*Math.exp(1-spring):0
    const y=leaves?sweep:give*(.55*raw+.45*tail)*(.39+.66*u*Math.exp(1-u))
    brush[i]=y/Math.sqrt(1+1.2*y*y)*Math.min(1,(brush.length-1-i)/128)
   }
   return brush
  }
  const impact=clip(0,4800,sample)
  // Centre the recorded strike on the first push of this take. On
  // sand the untrimmed strike could sound like a second tap.
  // A driving foot loads firm turf sooner but sinks further into sand.
  let advance=0,carry=0
  if(!earth){
   const peak=[25,23,23,26,30,33,31,28,36,29,32,29,25,27,37,29][sample]
   if(turf){
    // A brushed contact loads the grass for longer than a short stamp.
    // Read the energy after the crest in the actual recording, excluding
    // the late background. Apply only its contour, never a second hit.
    let total=0,after=0
    for(let i=(peak-5)*ms;i<(peak+25)*ms;i++){
     const e=impact[i]*impact[i]
     total+=e
     if(i>=(peak+2)*ms)after+=e
    }
    if(total)carry=Math.max(-1,Math.min(1,5*(after/total-.25)))
   }
   let energy=0,moment=0
   for(let i=0;i<rate*.022;i++){
    const e=out[i]*out[i]
    energy+=e
    moment+=e*i
   }
   const lagMs=sand?(light?1:3):(light?0:-1.5)
   if(energy)advance=Math.max(0,Math.round(rate*.001*(peak-lagMs)-moment/energy))
  }
  // The displaced turf was a second hard tap behind the heel.
  // Let the grass move with the shoe, with a slower onset for the
  // fine rustle. In the sand the displaced grit should slide under the
  // shoe as it bears weight. Keep a longer tail than on grass.
  const lag=Math.round(rate*(sand?.002+.00068*(sample%7):turf?.001+.00085*(sample%6):(fore?.004:.014)+.0027*(sample%6)))
  const mix=(sand?.125:turf?.28:.218)*(light?1.13:1)*(fore?.87:1.07)
  const weight=(sand?.235:earth?.367:.289)*(light?.8:1)
  const depth=light?.10:.136
  const pcm=new Float32Array(Math.max(out.length,grit.length+lag))
  // Let the recording drive more of the ground response. Couple
  // its lower midrange to the soil without amplifying the hard rim.
  const damping=sand?.059:.077
  // A gathering or unloading shoe rolls through loose material.
  // Ease the procedural punch and let the recorded sole and scuff
  // carry more of the sound without moving the strike.
  const rolling=h.rolling
  const coupling=rolling?1.96:earth?0:sand?1.4:1.5
  const support=rolling?.5:turf?.92:sand&&!light?.96:1
  let compression=0,grainLow=0,rounded=0,shoe=0,sole=0,soil=0,high=0
  const softness=sand?.235:leaves?.297:.386
  const cushion=(earth?.345:sand?.185:.239)*(light?.88:1)
  // Broad, damped soil response. Excite it with the impact and the
  // weight of the step, with no fixed interval between peaks.
  const pitch=(sand?119:138)*(fore?1.075:.944)*(light?1.064:1)
  const omega=2*Math.PI*pitch*(.927+.011*((sample*7)%15))/rate
  const alpha=Math.sin(omega)/(1.62+.069*(sample%6))
  const b=alpha/(1+alpha),c=2*Math.cos(omega)/(1+alpha),d=(alpha-1)/(1+alpha)
  const decay=rate*(sand?.088:light?.055:.065)
  // Emphasise the first loading of the hoof on grass and release
  // the lower midrange early. Let
  // the damp turf settle without another click from the fibres.
  const pulse=rate*((rolling?.031:.019)+.002*((sample*7)%5)+(fore?0:.004))
  const slope=.033+.003*((sample*3)%7)
  // Let the blades of grass or displaced grit colour the onset. Keep
  // the weight of the low impact without a pitched, ringing decay.
  const scrape=(1.04+.106*(sample%6))*(sand?.31:earth?.68:1.08)
  const rateMid=.177+.011*(sample%5)
  // The foot compresses a soft layer before the load reaches the
  // firmer ground beneath. Separate that slow pulse from the brush
  // of fibres, and leave some weight in the first part of the step.
  const drive=.42+.35*((sample*11)%17)/16+(fore?.044:0)
  const settleTime=rate*(.009+.0016*((sample*13)%8)+(sand?.006:0))
  const floor=light?.45:sand?.65:.57
  // Separately place the loose top layer along the heel-to-toe roll.
  // Offset each scrape within its own take. The contact itself stays
  // locked to the simulation and the original recording.
  const slip=rate*(.027+.003*((sample*5)%11))
  const brush=(light?.106:.099)*(sand?.24:earth?.52:1)*(.56+.073*((sample*7+3)%11))
  const dragAt=.005+.002*((grain*3+sample)%11)
  const slump=rate*((rolling?.047:.031)+.004*((sample*5)%8)+(fore?.008:0))
  const fold=rate*(.014+.0031*((sample*5+grain)%8)+(fore?0:.006))
  // Local give varies with the recorded take. Blend the leading
  // edge into a displaced layer of turf over the first few ms.
  const give=.16+.21*((sample*7+grain)%11)/10
  const flatten=rate*(.008+.0017*grain+(fore?.003:0))
  let blades=0,bed=0,press=0
  let turfLow=0,turfBody=0,sink=0,matted=0
  let pad=0,under=0,grainBody=0,grainAir=0
  let fibre=0,silt=0,mid=0,base=0,roll=0
  let x1=0,x2=0,y1=0,y2=0
  for(let i=0;i<pcm.length;i++){
   grainLow+=softness*(texture(i-lag)-grainLow)
   rounded+=softness*(grainLow-rounded)
   const raw=(impact[i+advance]||0)/32768*(advance?Math.min(1,i/112):1)
   shoe+=cushion*(raw-shoe)
   sole+=cushion*(shoe-sole)
   const load=sole/Math.sqrt(1+5.3*sole*sole)
   const hold=1/(1+(i/decay)**3)
   compression+=damping*(sole-compression)
   const pressure=(support*(out[i]||0)+.84*sole+coupling*compression)*hold
   const ground=b*(pressure-x2)+c*y1+d*y2
   x2=x1;x1=pressure;y2=y1;y1=ground
   const x=hold*(depth*(out[i]||0)+weight*load)+mix*rounded*(.43+.57*hold)*(sand?Math.min(1,i/(rate*.023)):turf?.65*Math.min(1,i/(rate*.027)):1)
   // Keep the hiss of kicked-up grains while recessing the hard
   // midrange in the close recordings.
   soil+=.042*(x-soil)
   high+=.277*(x-high)
   let shaped=1.44*x-1.342*high+.58*soil+(light?.522:.692)*ground
   if(turf){
    mid+=slope*(pressure-mid)
    base+=.034*(mid-base)
    roll+=.19*(shaped-roll)
    const strike=1/(1+(i/pulse)**2)
    shaped=(.65*shaped+.35*roll)*(.37+.83*strike)+.31*strike*(mid-base)
   }
   if(earth){
    // On packed earth let the first loading of the hoof travel through
    // the ground. Leave a little displaced grit after the impact, before
    // the next foot reaches the path. Different shoes carry different loads.
    const strike=1/(1+(i/(pulse*.87))**2)
    mid+=(.046+.002*(sample%6))*(pressure-mid)
    base+=.022*(mid-base)
    roll+=.15*(shaped-roll)
    shaped=(.67*shaped+.33*roll)*(.31+1.04*strike)+.39*strike*(mid-base)+.027*rounded*(1-strike)
   }
   fibre+=rateMid*(rounded-fibre)
   silt+=.057*(fibre-silt)
   const settle=1/(1+(i/(rate*(sand?.081:earth?.046:.061)))**3)
   shaped=(sand?.818:earth?.841:.83)*shaped+(scrape*(fibre-silt)+(sand?.145:earth?.11:.215)*(shoe-sole))*settle
   pad+=.082*(shaped-pad)
   under+=.046*(pad-under)
   const bearing=1/(1+(i/settleTime)**2)
   const strength=floor+drive*bearing
   // Keep the original transient tick and avoid the pitched thud
   // that comes from extending the low-mid component through decay.
   shaped+=((light?.82:.92)*strength-1)*pad+.108*(under-pad)
   const grainSample=texture(i)
   grainAir+=.62*(grainSample-grainAir)
   grainBody+=.18*(grainAir-grainBody)
   const slide=i/slip
   shaped+=brush*(grainAir-grainBody)*slide*Math.exp(1-slide)
   if(turf){
    // Load the turf in one short push. Let bent grass brush the shoe
    // without a delayed burst of sharp fibres between the footfalls.
    const heel=1/(1+(i/(pulse*1.49))**2)
    const brushTime=i/(rate*(.019+.0027*grain))
    turfLow+=.115*(shaped-turfLow)
    turfBody+=.085*(turfLow-turfBody)
    // The shoe meets the turf before the loose blades slide over it.
    // Dampen the late rasp more on a quiet step than on a fast stride.
    const cover=1/(1+(i/fold)**2)
    const direct=light?.14+.31*cover:.25+.32*cover
    blades+=(.17+.012*grain)*(grainAir-grainBody-blades)
    shaped=(direct*shaped+(.86-direct)*turfLow+.19*turfBody)*(.39+.71*heel)
     +(.083+.008*grain)*heel*(mid-base)
     +(.019+.0028*grain)*brushTime*Math.exp(1-brushTime)*blades
    bed+=.054*(shaped-bed)
    const yieldAt=1/(1+(i/flatten)**2)
    shaped+=give*yieldAt*(bed-.72*shaped)
    press+=(.136+.009*grain)*(shaped-press)
    shaped+=(light?.55:.49)*cover*(press-.97*shaped)
   }
   if(sand){
    // Sand under a loaded diagonal gives gradually, followed by a
    // quieter scatter as the toe presses through the loose surface.
    const u=i/slump
    const heel=1/(1+u*u)
    const toe=Math.max(0,i/rate-dragAt)/(.044+.002*grain)
    roll+=.072*(shaped-roll)
    mid+=.048*(pressure-mid)
    base+=.019*(mid-base)
    // A diagonal pair bears down on loose footing together. Reduce
    // the sharp crack at the onset without erasing the body of each
    // contact. Let the toe slide without boosting the brightest grit.
    sink+=(.091+.007*grain)*(shaped-sink)
    shaped=(.19*shaped+.46*roll+.35*sink)*(.26+.92*heel)
     +.16*heel*(mid-base)+(.013+.0021*grain)*toe*Math.exp(1-toe)*.43*grainAir
     +(.061+.006*(sample%6))*rounded*(1-heel)
   }
   const gain=(light?3.68:2.71)*(sand?.86:turf?(light?.86:.91):earth?.86:1)
   let hit=gain*shaped/Math.sqrt(1+1.65*gain*gain*shaped*shaped)
   if(turf){
    // Round the hard edge after saturation. Ease off as the shoe
    // settles so the trailing brush of the grass stays audible.
    matted+=.09*(hit-matted)
    const cover=.20+.62/(1+(i/(rate*.042))**2)
    hit+=cover*(1.13*matted-hit)
    // Shift some weight from heel to sole through the first 46 ms.
    // The release and the air between contacts stay untouched.
    if(i<rate*.046){
     const u=i/(rate*.011)-1
     hit*=1+.72*carry*u/(1+u*u)*(1-(i/(rate*.046))**2)
    }
   }
   pcm[i]=hit*Math.min(1,(pcm.length-1-i)/128)
  }
  return pcm
 }
 return (h:Hit)=>{
  const dry=sampleHit(h),mix=h.grassMix
  if(!mix)return dry
  // Both textures use the same impact, so a linear blend preserves
  // the common transient. Keep the longer tail when lengths differ.
  const leaf=sampleHit(h.kind==='scuff'?{...h,turf:true}:{...h,kind:'grass'})
  const out=new Float32Array(Math.max(dry.length,leaf.length))
  for(let i=0;i<out.length;i++)out[i]=(dry[i]??0)*(1-mix)+(leaf[i]??0)*mix
  return out
 }
}
