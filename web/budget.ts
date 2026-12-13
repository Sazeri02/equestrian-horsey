// Measure intervals between actual draws, not polls of a capped loop.
// Only the live view uses this controller. Replays and explicit presets
// hold a fixed resolution. None of these values reach the riding model.
export class FrameBudget{
 private samples:number[]=[]
 private prior=0
 private ready=0
 private spare=0
 private native=1
 private soft=false
 level=0
 scale=1
 reset(scale:number,software:boolean){
  this.native=this.scale=scale
  this.soft=software
  this.level=this.spare=0
  this.skip()
 }
 skip(){
  this.prior=0;this.samples.length=0;this.ready=0;this.spare=0
 }
 frame(ms:number,capped:boolean,protect:boolean){
  const interval=ms-this.prior
  const warm=!this.prior
  this.prior=ms
  if(warm||interval>750||interval<=0){this.samples.length=0;this.spare=0;return}
  if(ms<this.ready)return
  this.samples.push(interval)
  if(this.samples.length<21)return
  if(this.samples.length>21)this.samples.shift()
  // Collect data during a jump, defer any visible change until landing.
  if(protect)return
  const mid=[...this.samples].sort((a,b)=>a-b)[10]
  this.samples.length=0
  const slow=mid>(capped?43:28)
  this.spare=mid<(capped?35:18)?this.spare+1:0
  const next=slow?Math.min(this.soft?2:5,this.level+1):
   this.spare>=3?Math.max(0,this.level-1):this.level
  if(next===this.level)return
  this.spare=0
  this.ready=ms+(slow?2750:5500)
  this.level=next
  // Drawing fewer pixels has little effect once the software preset
  // already fits in 680 pixels. Preserve the lettering and reins there.
  this.scale=next<=2?this.native:Math.max(Math.min(this.native,.64),this.native*.865**(next-2))
  return {level:next,scale:this.scale}
 }
}
