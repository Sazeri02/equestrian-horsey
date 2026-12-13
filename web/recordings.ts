// Programme music and location beds. No sound here contains game commands.
// Decoding never blocks the first ride. A late download can only fill the cache.
// Only an active scene is allowed to start a source.
type Song='before-the-bell'|'tribune'|'hillside'|'finish'
type Bed={node:AudioBufferSourceNode,gain:GainNode,level:number}
export class Recordings {
 private data=new Map<Song,AudioBuffer>()
 private pending=new Set<Song>()
 private failed=new Set<Song>()
 private beds=new Map<Song,Bed>()
 private menuOffset=0
 private menuStart=0
 constructor(private a:AudioContext,private music:GainNode,private space:GainNode){}
 private read(key:Song){
  if(this.data.has(key)||this.pending.has(key)||this.failed.has(key))return
  this.pending.add(key)
  fetch('./sound/'+key+'.mp3').then(response=>{
   if(!response.ok)throw new Error(key)
   return response.arrayBuffer()
  }).then(raw=>new OfflineAudioContext(2,1,32000).decodeAudioData(raw))
    .then(buffer=>{this.data.set(key,buffer)})
    .catch(()=>{this.failed.add(key)})
    .finally(()=>{this.pending.delete(key)})
 }
 private fade(key:Song){
  const bed=this.beds.get(key)
  if(!bed)return
  const now=this.a.currentTime,decay=key==='before-the-bell'?.042:.015
  if(key==='before-the-bell')this.menuOffset=(now-this.menuStart+this.menuOffset)%bed.node.buffer!.duration
  bed.gain.gain.setTargetAtTime(0,now,decay)
  bed.node.stop(now+decay*6)
  this.beds.delete(key)
 }
 clear(){
  for(const key of this.beds.keys())this.fade(key)
 }
 private sustain(key:Song,level:number,t:number){
  if(level<=0){this.fade(key);return}
  this.read(key)
  const buffer=this.data.get(key)
  if(!buffer)return
  const menu=key==='before-the-bell',now=this.a.currentTime
  let bed=this.beds.get(key)
  if(!bed){
   const node=this.a.createBufferSource(),gain=this.a.createGain()
   node.buffer=buffer;node.loop=true;gain.gain.value=0
   node.connect(gain).connect(menu?this.music:this.space)
   node.onended=()=>{node.disconnect();gain.disconnect()}
   if(menu)this.menuStart=now
   node.start(now,menu?this.menuOffset:t%buffer.duration)
   this.beds.set(key,bed={node,gain,level:0})
  }
  if(Math.abs(bed.level-level)>.0004){
   bed.gain.gain.setTargetAtTime(level,now,menu?.22:.16)
   bed.level=level
  }
 }
 menu(){
  this.fade('hillside');this.fade('tribune')
  this.sustain('before-the-bell',.86,0)
  return !this.failed.has('before-the-bell')
 }
 ride(s:Float32Array,mode:number,night:boolean,proximity:number){
  this.fade('before-the-bell')
  const t=s[0]/120
  this.read('finish')
  // The crowd falls away beyond the arena. Keep a continuous low floor
  // while passing between spectator groups, without retriggering loops.
  const near=Math.min(1,Math.max(0,(Math.abs(s[1])-15)/27))
  const level=mode===2?.004+.047*proximity**2:mode===1?.024:(night?.078:.064)+.043*near
  this.sustain('tribune',level,t)
  this.sustain('hillside',night?0:mode===2?.093-.038*proximity:mode===1?.027:.018,t)
 }
 finish(strength:number){
  const buffer=this.data.get('finish')
  if(!buffer)return
  const node=this.a.createBufferSource(),gain=this.a.createGain()
  node.buffer=buffer;gain.gain.value=.33*strength
  node.connect(gain).connect(this.space)
  node.start(this.a.currentTime+.07)
  return node
 }
}
