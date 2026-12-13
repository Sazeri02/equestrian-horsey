import {Mark,test,pct,stationary,scoreMark} from '../content/tests'
import {len} from '../content/courses'
import {angle,nearest} from './sim'
import {clip} from './mesh'
export class Judge{
 moves;marks:Mark[]=[];id:string;j=0;index=0;hold=0;start=0;errors=0;lastStep=0;beat=1;changes=0;progress=0;sum=[0,0,0,0];n=0;coverage=0;prev=0;total=0
 lastAngle=0;travel=0;samples=0;saluteTick=-1
 constructor(id:string,public revision=2){this.moves=test(id,revision);this.id=id}
 get holdGoal(){return this.revision>=2&&this.m?.special===1?720:360}
 get m(){return this.moves[this.index]}
 get done(){return !this.m}
 get score(){return pct(this.marks)}
 get still(){return stationary(this.m)}
 onStep(limb:number,tick:number,rate:number){
  if(limb!==0||!rate)return
  if(this.lastStep)this.beat=1-clip(Math.abs((tick-this.lastStep)*rate/120-1)*2)
  this.lastStep=tick
 }
 update(s:Float32Array,press:boolean,omit=false){
  if(this.done||s[25]<0)return
  const [tick,u,v,yaw,speed]=s,m=this.m,p=m.path,still=this.still
  let j=nearest(p,u,v,this.j,8),dist=len(p[j],[u,v]),final=len(p.at(-1)!,[u,v])
  const circle=this.revision>=2&&m.name.includes('20 m circle')
  if(circle){
   const theta=Math.atan2(v-30,u),r=Math.hypot(u,v-30)
   if(this.samples&&r>6.6&&r<13.4)this.travel+=angle(theta-this.lastAngle)
   this.lastAngle=theta;this.samples++
   dist=Math.max(dist,Math.abs(r-10))
  }
  const right=s[6]===m.gait,spec=m.special,ending=j>=p.length-3
  let q=m.lead&&s[8]!==m.lead?.24:1
  if(spec===6)q=j>p.length-10?1-Math.max(0,s[37]):clip(.19+s[37])
  if(spec===7)q*=.27+.73*s[13]
  if(Math.abs(spec)===5||spec===4)q=clip(s[39]*Math.sign(spec))
  if(spec>=1&&spec<=3)q*=s[45]===spec?1:.1
  if(!this.start)this.start=tick
  this.j=j
  if(still){
    let stable=(spec===1?s[45]===1:speed<.05)&&dist<1.8
    this.hold=stable?this.hold+1:0
    this.progress=clip(this.hold/this.holdGoal)
  }else{
    let goal=p[Math.min(j+1,p.length-1)]
    let target=Math.atan2(goal[0]-p[j][0],goal[1]-p[j][1])
    if(dist<1.72&&j>this.prev){this.coverage+=Math.min(1,j-this.prev);this.prev=j}
    if(!ending)dist+=.51*Math.abs(angle(yaw-target))
    this.progress=j/(p.length-1)
  }
  const transition=tick-this.start<160
  if(!transition&&!right)this.errors++
  this.total++
  if(!transition||right){
   this.n++
   this.sum[0]+=1-clip(dist/(still?1.65:2.7))
   this.sum[1]+=right?(still&&spec!==1?1:.3+.7*this.beat):0
   this.sum[2]+=q
   this.sum[3]+=s[11]
  }
  const finished=still?this.hold>=this.holdGoal&&(press||spec===1):ending&&final<1.82&&(!circle||this.travel>1.9*Math.PI)
  if(!finished&&!omit)return
  if(finished&&!omit&&still&&spec!==1&&press)this.saluteTick=tick
  const metrics=this.sum.map(v=>v/Math.max(1,this.n))
  if(!still)metrics[0]*=clip(this.coverage/Math.max(1,p.length-3))
  if(spec===8)metrics[2]=clip(this.changes/4)
  const beat=s[26]/.625
  const musical=this.revision===1?1-2*Math.abs(tick%75/75-.5):1-2*Math.abs(beat-Math.round(beat))
  metrics.push(1-clip(this.errors/Math.max(1,this.total)*1.4),musical)
  this.marks.push(scoreMark(m,metrics,tick,omit,this.id==='music'))
  this.travel=this.samples=this.lastAngle=0
  this.index++;this.n=this.j=this.start=this.progress=this.errors=this.hold=this.changes=this.prev=this.coverage=this.total=0
  this.sum=[0,0,0,0];this.lastStep=0;this.beat=1
 }
}
