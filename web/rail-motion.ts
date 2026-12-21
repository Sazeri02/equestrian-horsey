import type {Gate,Course} from '../content/courses'
import type {RideEvent} from './sim'

const {sin,cos,abs,min,max}=Math
const rate=480,dt=1/rate,radius=.055
const bound=(x:number,range:number)=>max(-range,min(range,x))

type Pose={y:number,tilt:number,slide:number,yaw:number,spin:number}
type Sound={age:number,across:number,advance:number,speed:number}
export type Blow={offset:number,forward:number,down:number,depth:number}
export type Motion=ReturnType<typeof dislodge>

// Treat the released pole as a cylinder. Work in its vertical plane and
// use the axial inertia for rolling. Distances in metres and mass factored
// out of all momenta. Positive advance carries the pole away from the cups.
export function dislodge(g:Gate,plane:number,hit:Blow,sand:boolean){
 const half=g.w*.5+.081
 const inertia=half*half/3+radius*radius*.25
 const axial=radius*radius*.5
 const arm=bound(hit.offset,half)
 const severity=min(1,max(0,hit.depth-.03)/.16)
 // The rim reacts against the first downward motion. Only a fraction
 // of the descending shoe velocity transfers to the loose top rail.
 const impulse=(.072+.027*min(6,max(0,hit.down))+.123*severity)/(1+arm*arm/inertia)
 let y=g.h-(plane===0&&g.l?.11:0),dy=-impulse
 let tilt=0,turn=-impulse*arm/inertia
 let slide=0,speed=.94+.048*min(10,max(0,hit.forward))+.16*severity
 let yaw=0,skew=bound(.185*speed*arm/inertia,.24/half)
 let spin=0,roll=bound(-1.1*max(0,hit.forward),9)
 const samples:Pose[]=[{y,tilt,slide,yaw,spin}]
 const sounds:Sound[]=[]
 const bounce=sand?.139:.228
 for(let k=1;k<=rate*2;k++){
  // Integrate the centre of mass and the three angles at four
  // substeps per riding tick. Resolve the floor against both tips.
  y+=dy*dt-4.905*dt*dt;dy-=9.81*dt
  tilt+=turn*dt;yaw+=skew*dt;slide+=speed*dt;spin+=roll*dt
  const span=half*sin(tilt),lever=half*cos(tilt)
  const first=span>0?-1:1
  let loud=0,where=0,load=0
  // Resolve a simultaneous flat impact as a pair of impulses. A
  // sequential solve would favour whichever end was visited first.
  if(y+abs(span)<=radius+1e-6){
   const closing=-dy+abs(lever*turn)
   const restitution=closing>.37?bounce:0
   const total=-dy*(1+restitution)
   const difference=-turn*(1+restitution)*inertia/lever
   if(total>=abs(difference)){
    loud=closing;load=total
    where=total>0?lever*difference/total:0
    dy*=-restitution;turn*=-restitution
   }
  }
  if(!load)for(const side of [first,-first]){
   if(y+side*span>radius+1e-6)continue
   const x=side*lever
   const approach=-(dy+x*turn)
   if(approach<=0)continue
   const j=approach*(1+(approach>.37?bounce:0))/(1+x*x/inertia)
   dy+=j;turn+=x*j/inertia
   load+=j
   if(approach>loud){loud=approach;where=x}
  }
  if(load){
   // Limit tangential impulse by friction and dissipate rolling energy
   // only while loaded. Loose sand resists rotation more than turf.
   const slip=speed+roll*radius
   const friction=bound(-slip/(1+radius*radius/axial),load*(sand?.54:.39))
   speed+=friction;roll+=friction*radius/axial
   const slow=max(0,1-load*(sand?.163:.103)/max(.001,abs(speed)))
   speed*=slow;roll*=slow
   skew*=max(0,1-load*.29)
   if(loud>.65){
    const age=Math.ceil(k*120/rate)
    const last=sounds.at(-1)
    if(!last||age-last.age>3){
     sounds.push({age,across:where*cos(yaw),advance:slide+where*sin(yaw),speed:loud})
    }
   }
  }
  y=max(y,radius+abs(span))
  if(load&&abs(span)<.00055&&abs(dy)+half*abs(turn)<.12){
   tilt=0;turn=0;y=radius;dy=0
   if(speed===0&&abs(skew)<.001)skew=0
  }
  samples.push({y,tilt,slide,yaw,spin})
  if(y===radius&&dy===0&&speed===0&&skew===0)break
 }
 function at(seconds:number):Pose{
  const frame=max(0,seconds*rate),i=Math.floor(frame)
  if(i>=samples.length-1)return samples[samples.length-1]
  const a=samples[i],b=samples[i+1],u=frame-i
  const tilt=a.tilt+(b.tilt-a.tilt)*u
  return {tilt,y:max(radius+half*abs(sin(tilt)),a.y+(b.y-a.y)*u),slide:a.slide+(b.slide-a.slide)*u,
   yaw:a.yaw+(b.yaw-a.yaw)*u,spin:a.spin+(b.spin-a.spin)*u}
 }
 return {at,sounds,hit,duration:(samples.length-1)/rate}
}

// Motion is a consequence of an adjudicated strike. Rebuild on replay
// from the same consecutive sole positions. A signed dislodging tick
// identifies both the effort and the plane, even after a combination reset.
export class Rails{
 private old=new Float32Array(16)
 private x=0
 private z=0
 private yaw=0
 private drops=new Map<number,Motion>()
 before(s:Float32Array){
  this.x=s[1];this.z=s[2];this.yaw=s[3]
  for(let i=0;i<16;i++)this.old[i]=s[48+i]
 }
 strike(s:Float32Array,c:Course,e:RideEvent){
  const g=c.g[e.index],tick=s[64+e.index]
  if(!g||g.k!==1||tick!==(e.plane?e.tick:-e.tick)||this.drops.has(tick))return
  const leg=e.limb*4
  const foot=(u:number,v:number,a:number,f:Float32Array,j:number)=>{
   const x=u+f[j]*sin(a)+f[j+2]*cos(a)-g.p[0]
   const z=v+f[j]*cos(a)-f[j+2]*sin(a)-g.p[1]
   return {offset:x*g.d[1]-z*g.d[0],along:x*g.d[0]+z*g.d[1],height:f[j+1]}
  }
  const a=foot(this.x,this.z,this.yaw,this.old,leg),b=foot(s[1],s[2],s[3],s,48+leg)
  const travel=b.along-a.along
  const t=travel>0?max(0,min(1,((e.plane?g.l:0)-a.along)/travel)):1
  const hit={offset:a.offset+(b.offset-a.offset)*t,forward:120*travel,down:120*(a.height-b.height),depth:e.value}
  this.drops.set(tick,dislodge(g,e.plane,hit,!!c.circuit?.sand))
 }
 get(tick:number){return this.drops.get(tick)}
}
