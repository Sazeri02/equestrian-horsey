import {reflections} from './reflections'
import {competitionBell} from './bell'
import {Recordings} from './recordings'
import {Course} from '../content/courses'
import {RideEvent} from './sim'
import {fieldAudio} from './fieldAudio'
import {Impacts,RideClock,Hit} from './impacts'
import {voice,rate} from './voices'
import type {Settings} from './controls'
type Bus='ground'|'horse'|'space'|'bell'|'cue'
import {measure} from './score'
// While stride.wav is loading (or unavailable), match the level and
// duration of the recorded takes. Process each cached voice just once.
// A late download takes effect at the next contact, never mid-strike.
function fallback(h:Hit){
 const pcm=voice(h.kind,h.sample)
 // Smoothing amount, decay time in milliseconds and level are
 // fitted to the mean attack and energy of each recorded group.
 let amount:number,ms:number,gain:number
 switch(h.kind){
  case 'grass':amount=.08;ms=21;gain=h.light?1.4:1.48;break
  case 'sand':amount=.093;ms=54;gain=h.light?1.05:1.11;break
  case 'earth':amount=.67;ms=44;gain=h.light?.95:1;break
  case 'scuff':amount=.255;ms=h.turf?37:138;gain=h.turf?.25:.28;break
  case 'leather':amount=.109;ms=0;gain=.53;break
  case 'buckle':amount=.58;ms=24;gain=.22;break
  case 'breath':amount=.14;ms=237;gain=h.sample<4?6.1:7.9;break
  default:return pcm
 }
 const span=ms*rate/1000
 let lo=0,air=0
 for(let i=0;i<pcm.length;i++){
  lo+=amount*(pcm[i]-lo)
  const u=span?i/span:0
  // A breath swells gradually, while a hoof or buckle decays.
  let value=lo/(1+u*u)
  if(h.kind==='breath'){
   air+=amount*(lo-air)
   value=air*Math.min(1,u**1.7)
  }
  pcm[i]=gain*value*Math.min(1,(pcm.length-1-i)/128)
 }
 return pcm
}
export class ArenaAudio{
 a?:AudioContext;fx?:GainNode;music?:GainNode;amb?:GainNode;noise?:AudioBuffer;beat=-1;barBeat=-1;next=0;cue=-1
 impacts=new Impacts()
 private bank?:ReturnType<typeof fieldAudio>
 async loadField(url='./sound/stride.wav'){
  const response=await fetch(url)
  if(!response.ok)throw Error('Missing stride audio')
  this.bank=fieldAudio(await response.arrayBuffer())
  this.samples.clear()
 }
 private location?:Recordings
 private active=new Set<AudioScheduledSourceNode>()
 private samples=new Map<string,AudioBuffer>()
 private channels={} as Record<Bus,GainNode>
 private compressor?:DynamicsCompressorNode
 private send?:GainNode
 private clock=new RideClock()
 private room?:Course
 private detach?:()=>void
 private closeRoom(){this.detach?.();this.detach=undefined;this.room=undefined}
 private correction=0
 private track(source:AudioScheduledSourceNode){
  this.active.add(source)
  source.onended=()=>{this.active.delete(source);source.disconnect()}
 }
 // Keep the wind bed alive. Stop scheduled one-shots, including notes that
 // have not yet started. Never re-use the audio epoch across a seek.
 endRide(){this.closeRoom();this.location?.clear();if(this.a)this.amb?.gain.setTargetAtTime(.002,this.a.currentTime,.15)}
 clear(){
  this.location?.clear()
  this.impacts.clear()
  this.barBeat=this.beat=-1;this.clock.reset();this.closeRoom()
  for(const node of this.active)try{node.stop()}catch{}
  this.active.clear()
  if(this.a){this.amb?.gain.setTargetAtTime(.002,this.a.currentTime,.017);this.send?.gain.setTargetAtTime(0,this.a.currentTime,.01)}
 }
 async unlock(){
  try{
   if(!this.a){
    let a=this.a=new AudioContext()
    const out=this.compressor=a.createDynamicsCompressor();out.connect(a.destination)
    out.threshold.value=-8;out.knee.value=8;out.ratio.value=5;out.attack.value=.003;out.release.value=.22
    this.fx=a.createGain();this.music=a.createGain();this.amb=a.createGain()
    this.fx.gain.value=0;this.music.gain.value=0
    this.fx.connect(out);this.music.connect(out);for(const key of ['ground','horse','space','bell','cue'] as const){
     const bus=this.channels[key]=a.createGain();bus.connect(this.fx)
    }
    void this.loadField().catch(()=>{/* Keep procedural audio available offline. */})
    this.location=new Recordings(a,this.music,this.channels.space)
    this.amb.connect(this.channels.space)
    const send=this.send=a.createGain();send.gain.value=0
    this.channels.horse.connect(send);this.channels.ground.connect(send);this.channels.bell.connect(send)
    let buf=this.noise=a.createBuffer(1,a.sampleRate*3,a.sampleRate),b=buf.getChannelData(0)
    for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1
    let wind=a.createBufferSource(),filter=a.createBiquadFilter();wind.buffer=buf;wind.loop=true;filter.type='lowpass';filter.frequency.value=700;wind.connect(filter).connect(this.amb);wind.start()
    this.amb.gain.value=.02
   }
   if(this.a.state==='suspended')await this.a.resume()
  }catch{}
 }
 set(c:Settings){
  if(!this.a||!this.compressor)return
  const now=this.a.currentTime
  const change=(node:GainNode,v:number)=>node.gain.setTargetAtTime(v,now,.018)
  change(this.fx!,c.mute?0:c.fx*.86);change(this.music!,c.mute?0:c.music*.56)
  for(const key of Object.keys(this.channels) as Bus[])change(this.channels[key],c[`${key}Mix`])
  this.compressor.threshold.setTargetAtTime(c.quiet?-24:-8,now,.02)
  this.compressor.ratio.setTargetAtTime(c.quiet?9:5,now,.02)
  this.correction=c.offsetMs/1000
 }
 buffer(a:BaseAudioContext,h:Hit){
  const step=h.kind==='grass'||h.kind==='sand'||h.kind==='earth'
  const soft=h.light&&(step||h.kind==='scuff')
  const fore=this.bank&&step&&h.limb%2===1
  const id=h.kind+h.sample+(soft?'L':'')+(h.turf?'T':'')+(fore?'F':'')+(this.bank&&h.rolling?'R':'')+(h.grassMix?'G'+h.grassMix:'')
  let b=this.samples.get(id)
  if(!b){
   const pcm=this.bank?this.bank(h):fallback(h)
   b=a.createBuffer(1,pcm.length,rate);b.getChannelData(0).set(pcm);this.samples.set(id,b)
  }
  return b
 }
 strike(a:BaseAudioContext,h:Hit,b:AudioBuffer,at:number,dest:AudioNode){
  const src=a.createBufferSource(),env=a.createGain(),pan=a.createStereoPanner()
  src.buffer=b;src.playbackRate.value=h.rate;env.gain.value=h.level;pan.pan.value=h.pan
  if(h.yielding){
   // At a walk or trot the sole takes weight as the heel sinks.
   // Ease into the existing brush without triggering another sound.
   const lift=h.level*h.yielding
   env.gain.value=h.level-.82*lift
   const turf=h.kind!=='sand'
   env.gain.setTargetAtTime(h.level+(turf?1.16:.79)*lift,at,.03/h.rate)
   env.gain.setTargetAtTime(h.level,at+(turf?.045:.037)/h.rate,.014/h.rate)
  }
  src.connect(env).connect(pan).connect(dest)
  this.track(src);src.start(at)
 }
 flush(tick:number,c:Course){
  const a=this.a,list=this.impacts.hits
  if(!a||a.state!=='running'){list.length=0;return}
  if(this.room!==c){
   this.closeRoom()
   this.room=c
   if(this.fx)this.detach=reflections(a,this.send!,this.fx,c)
   this.send!.gain.setTargetAtTime(1,a.currentTime,.04)
  }
  if(!list.length)return
  const b=list.map(h=>this.buffer(a,h)),times=this.clock.times(list,tick,a.currentTime)
  for(let i=0;i<list.length;i++){
   const h=list[i],dest=h.kind==='breath'||h.kind==='leather'||h.kind==='buckle'?'horse':'ground'
   this.strike(a,h,b[i],times[i],this.channels[dest])
  }
  list.length=0
 }
 note(freq:number,gain:number,dur:number,delay=0,noise=false,pan=0,music=false,bus:Bus='cue'){
  const a=this.a;if(!a||a.state!=='running')return
  let t=a.currentTime+delay,source:AudioScheduledSourceNode,filter=a.createBiquadFilter()
  filter.type='lowpass';filter.frequency.value=freq*(noise?1:2.5)
  if(noise){let b=a.createBufferSource();b.buffer=this.noise!;b.playbackRate.value=.91+Math.random()*.21;source=b}
  else{let o=a.createOscillator();o.type=music?'triangle':'sine';o.frequency.setValueAtTime(freq,t);if(!music)o.frequency.exponentialRampToValueAtTime(freq*.62,t+dur*.84);source=o}
  let env=a.createGain();env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(gain,t+(music&&dur>.2?.145:noise&&dur>.38?.08:.004))
  env.gain.exponentialRampToValueAtTime(.0001,t+dur)
  let stereo=a.createStereoPanner();stereo.pan.value=pan
  source.connect(filter).connect(env).connect(stereo).connect(music?this.music!:this.channels[bus])
  this.track(source);source.start(t);source.stop(t+dur+.01)
 }
 play(e:RideEvent,c:Course,s:Float32Array,horse=0){
  if(!this.a||this.a.state!=='running')return
  this.impacts.event(e,c,s,horse)
  if(e.type===2||e.type===9){
   const a=this.a,key='bell'+e.type
   let buffer=this.samples.get(key)
   if(!buffer){
    const pcm=competitionBell(a.sampleRate,e.type===9)
    buffer=a.createBuffer(1,pcm.length,a.sampleRate)
    buffer.copyToChannel(pcm,0)
    this.samples.set(key,buffer)
   }
   const source=a.createBufferSource()
   source.buffer=buffer
   source.connect(this.channels.bell)
   this.track(source);source.start()
  }
  if(e.type===7)this.note(430,.165,.48,0,true,0,false,'horse')
  // An arrival event is not an extra hoof. Only the actual feet sound.
  if(e.type===9){
   const clap=this.location?.finish(c.mode===2?.62:s[27]===0?1:.66)
   if(clap){this.track(clap);return}
  }
  // Keep the continuous stand ambience through ordinary landings.
  // Save the applause fallback for a finish with no recording.
  if(e.type===9&&c.mode!==2){
   for(let i=0;i<80;i++)this.note(1900+Math.random()*1600,.028,.118,.3+Math.random()*1.9,true,Math.random()*2-1,false,'space')
  }
 }
 closing(place:number){
  for(let i=0;i<64;i++)this.note(1900+Math.random()*1350,.035,.14,.2+Math.random()*2.1,true,Math.random()*2-1,false,'space')
  const theme=place<=3?[293.66,440,493.88,587.33]:[293.66,392,369.99,293.66]
  theme.forEach((note,i)=>this.note(note,.052,1.9,.18+i*.38,false,.13,true))
 }
 advance(){
  const a=this.a
  return a?Math.min(.23,(a.baseLatency||0)+(a.outputLatency||0)+this.correction):0
 }
 loop(home:boolean,s:Float32Array|undefined,freestyle=false,course?:Course){
  let a=this.a;if(!a)return
  const now=a.currentTime
  let background=home?.021:course?.mode===1?.016:course?.night?.052:.041
  let proximity=0
  if(s&&course?.mode===2){
   let pan=0
   for(const gate of course.g){
    const du=gate.p[0]-s[1],dv=gate.p[1]-s[2]
    const range=gate.num===11||gate.num===26||gate.k===0?62:25
    const dist=Math.hypot(du,dv)
    if(1-dist/range>proximity){
     proximity=1-dist/range
     pan=(du*Math.cos(s[3])-dv*Math.sin(s[3]))/Math.max(1,dist)
    }
   }
   background=.0035+.00074*s[4]+.026*proximity*proximity
   if(now>this.next&&proximity>.31){
    this.next=now+.48+Math.random()*.84
    this.note(1450+Math.random()*680,.029*proximity,.78,0,true,pan,false,'space')
   }
  }
  if(!home&&course&&s)this.location?.ride(s,course.mode,!!course.night,proximity)
  this.amb!.gain.setTargetAtTime(background,now,.28)
  if(freestyle&&s){
   const music=s[26]/.625
   const latency=this.advance()
   if(this.barBeat>music+1||this.barBeat<music-1.3)this.barBeat=Math.floor(music)-1
   while(this.barBeat+1<=music+(.19+latency)/.625){
    this.barBeat++
    measure(this.barBeat,this.note.bind(this),Math.max(0,(this.barBeat-music)*.625-latency))
   }
   return
  }
  this.barBeat=-1
  if(!home||this.location?.menu())return
  const beat=Math.floor(now/.83333)
  if(beat===this.beat)return
  this.beat=beat
  const root=[50,46,53,48,50,46,45,45][Math.floor(beat/8)%8],tone=(key:number)=>440*2**((key-69)/12)
  if(beat%4===0)for(let n of [0,7,12])this.note(tone(root+n),.041,3.75,0,false,-.2,true)
  this.note(tone(root+[12,19,24,27,26,24,19,15][beat%8]),.038,1.53,0,false,.22,true)
 }
}
