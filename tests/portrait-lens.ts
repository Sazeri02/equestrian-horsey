import assert from 'node:assert/strict'
import {boom,portraitFocus,lensHeight,portraitAngle,waterLift} from '../web/portrait-lens'
import {Vector3,PerspectiveCamera} from 'three'
import {Run} from '../web/run'
import {empty,angle} from '../web/sim'
import {visit,coursesAt,stops} from '../content/circuit'
import {paceSections,Pace} from '../content/pace'
import {readFileSync} from 'node:fs'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
let n=0
const camera=new PerspectiveCamera()
const eyes=[[3.82,1.56,3.9],[boom.ahead,0,-boom.side]]
const screens=[[16/9,0],[9/16,0],[1,.24],[16/9,.42],[375/790,.52]].map(([aspect,inset])=>({aspect,inset,x:0,y:0}))
const out=eyes.map(([d,h,w])=>({d,h,w,head:0,chest:0,rider:0,any:0,both:0,near:0,last:0,delta:0}))
for(let site=0;site<stops.length;site++){
 const c=visit(coursesAt(site)[3],site,site%6,!!(site%2))
 const ride=new Run(wasm,c,site%3,0),zones=paceSections(c),s=ride.s
 for(const item of out)item.last=0
 let yaw=s[3]
 while(!ride.finished&&s[0]<120*c.limit){
  const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[ride.j]===Pace.Extend)
  if(s[0]<3)cmd[5]=1
  ride.step(cmd)
  if(s[0]%4)continue
  yaw+=angle(s[3]-yaw)*(1-Math.exp(-10/30))
  n++
  const gates=c.g.filter(g=>g.k===1&&Math.abs(s[1]-g.p[0])<13&&Math.abs(s[2]-g.p[1])<13)
  const points=[[1.21,1.91],[.59,1.21],[.07,2.32]]
  for(const item of out){
   const {d,h,w}=item
   const x=s[1]+d*Math.sin(yaw)-w*Math.cos(yaw),v=s[2]+d*Math.cos(yaw)+w*Math.sin(yaw),y=!h?lensHeight(x,-v,s[17])+waterLift(c,x,-v):Math.abs(x)>44.7||Math.abs(v)>59.6?Math.max(3.69,h+.4*s[17]):h+.4*s[17]
   if(item.last)item.delta=Math.max(item.delta,Math.abs(item.last-y))
   item.last=y
   if(!h){
    const a=yaw-s[3]
    const pt=(x:number,y:number,z=0)=>new Vector3(Math.cos(a)*x-Math.sin(a)*z,y,Math.cos(a)*z+Math.sin(a)*x)
    camera.position.copy(pt(d,y,-w))
    camera.lookAt(pt(boom.focus,portraitFocus(s[17])))
    camera.updateMatrixWorld()
    for(const screen of screens){
     const {aspect,inset}=screen
     camera.fov=portraitAngle(aspect,inset)
     camera.setViewOffset(aspect*384,384,0,inset*192,aspect*384,384)
     camera.updateProjectionMatrix()
     for(const i of [48,52,56,60]){
      const p=new Vector3().fromArray(s,i).project(camera)
      screen.x=Math.max(screen.x,Math.abs(p.x))
      screen.y=Math.max(screen.y,Math.abs(p.y-inset)/(1-inset))
     }
    }
   }
   // Approximate the wing, flag and top rail at the front plane only.
   // The three target points are nominal, not animated skin samples.
   let flags=0,near=false
   for(const g of gates){
    const [a,b]=g.d,dx=x-g.p[0],dv=v-g.p[1],pd=a*dx+b*dv,u=b*dx-a*dv
    if(Math.abs(pd)<.65&&Math.abs(Math.abs(u)-g.w/2-.54)<1.02&&y<g.h+1.05)near=true
    for(let j=0;j<3;j++){
     const [f,l]=points[j],mx=s[1]-g.p[0]+f*Math.sin(s[3]),mv=s[2]-g.p[1]+f*Math.cos(s[3])
     const d=a*mx+b*mv,lat=b*mx-a*mv
     const t=d/(d-pd)
     if(!(t>=0&&t<=1))continue
     const side=Math.abs(lat+(u-lat)*t)-g.w/2,alt=(l+s[17])*(1-t)+y*t
     if((side>=.045&&side<=.92&&alt<g.h+.5)||(side>=.10&&side<=.55&&alt<g.h+.735)||(side<.045&&Math.abs(alt-g.h)<.05))flags|=1<<j
    }
   }
   if(flags&1)item.head++
   if(flags&2)item.chest++
   if(flags&4)item.rider++
   if(flags)item.any++
   if(flags&1&&flags&2)item.both++
   if(near)item.near++
  }
 }
 if(s[29]!==1||s[27]!==0)throw Error('bad ride '+site)
}
console.log(n);console.table(out)
console.table(screens)
assert(n>40000 && out[0].any>500)
assert(out[1].any<10 && !out[1].near)
assert(out[1].delta<.14)
for(const screen of screens)assert(screen.x<1&&screen.y<1)
