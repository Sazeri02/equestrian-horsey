import * as T from 'three'
import {clip,rand} from './mesh'
import type {Impression} from './footing'
import {harrow} from './harrow'

// One contact displaces sand outwards at the toe and quarters. A second
// fan is carried back by the hoof on release. Read release from the
// live impression so a seek and continuous play share the same clock.
export function sandSpray(site:number,low:boolean){
 const contacts:Impression[]=[]
 const {red,green,blue,damp}=harrow(site)
 const grain=new T.Color().setRGB(red/255,green/255,blue/255,T.SRGBColorSpace)
 const matrix=new T.Matrix4(),tint=new T.Color(),scale=new T.Vector3()
 const dry=1-damp
 function strike(m:Impression){
  if(contacts.length>=24)contacts.shift()
  contacts.push(m)
 }
 function draw(mesh:T.InstancedMesh,tick:number,first:number){
  let n=first
  function plume(m:Impression,kick:boolean){
   const age=(tick-(kick?(m.off??Infinity):m.tick))/120
   if(age<0||age>.57)return
   const fore=m.limb%2===1,pace=clip((m.speed-1.05)/6.6)
   const energy=kick?pace*(fore?.52:1):m.landing?1:.079+.69*pace
   if(energy<.035)return
   const direction=kick?(m.releaseDir??m.dir):m.dir
   const a=Math.sin(direction),b=Math.cos(direction)
   const r=rand(748391+113*m.tick+237*m.limb+(kick?5903:0))
   const count=Math.ceil((4+energy*(103+dry*41))*(low?.61:1))
   for(let j=0;j<count&&n<mesh.instanceMatrix.count;j++){
    // Always advance a particle's random stream before checking its age.
    const angle=(r()-.5)*(kick?2.4:5.56)
    const reach=.061+r()*.031
    const vy=.22+(.16+.79*r()**1.5)*energy*(1.84+.51*dry)
    const speed=.14+(.28+1.54*r())*energy
    // A few damp aggregates stay together. Keep most of the grains
    // fine and close to the bed colour, including the darker underside.
    const t=age-r()*.028,size=r()
    const diameter=(.076+(.204+.109*damp)*size**2.27)*(.67+.54*energy)
    const shade=.77+.72*r()-.13*size*damp,spin=(r()-.5)*22
    if(t<0)continue
    // Exact flight under gravity and linear drag. Small dry grains
    // lose speed before the heavier damp clumps. Integrate from age
    // on every sample so a seek cannot inherit an earlier collision.
    const drag=.42+dry*2.13*(1-size)**2
    const elapsed=-Math.expm1(-drag*t)/drag
    let h=vy*elapsed-9.81*(t-elapsed)/drag
    let vertical=vy-(9.81+drag*vy)*elapsed
    let travel=elapsed
    if(h<0){
     // A single low rebound. Use the time of impact on the original
     // arc and dissipate most of the remaining lateral motion.
     if(t>2*vy/9.81+.095||vy<.68)continue
     let hit=2*vy/(9.81+.64*drag*vy)
     for(let pass=0;pass<2;pass++){
      const e=-Math.expm1(-drag*hit)/drag
      hit-=(vy*e-9.81*(hit-e)/drag)/(vy-(9.81+drag*vy)*e)
     }
     const age=t-hit,at=-Math.expm1(-drag*hit)/drag
     const up=((9.81+drag*vy)*at-vy)*(.085+.23*dry)*(.66+.34*size)
     h=age*(up-4.905*age)
     if(h<=0)continue
     vertical=up-9.81*age
     travel=at+.34*age*(1-drag*at)
    }
    const u=Math.sin(angle)*(reach+speed*travel)
    const v=kick?-.062-speed*travel*(.91+.44*Math.cos(angle)):
     Math.cos(angle)*(reach+speed*travel)-.38*pace*travel
    const d=diameter*clip(.15+h*141)
    // Stretch the fine fragments a little along their direction of
    // travel. Bigger clusters remain compact.
    const streak=1+.64*(1-size)*clip(Math.abs(vertical)*.65)
    scale.set(d*(1.14+.4*Math.sin(angle)),d*.85*streak,d)
    matrix.makeRotationZ(size>.56?spin*t+angle:-Math.atan2(speed*Math.sin(angle)*(1-drag*elapsed),vertical)).scale(scale)
    matrix.setPosition(m.x+b*u+a*v,.007+h,-m.v+a*u-b*v)
    mesh.setMatrixAt(n,matrix)
    mesh.setColorAt(n++,tint.copy(grain).multiplyScalar(shade))
   }
  }
  for(let j=contacts.length-1;j>=0&&n<mesh.instanceMatrix.count;j--){
   plume(contacts[j],false);plume(contacts[j],true)
  }
  return n
 }
 return {strike,draw,clear(){contacts.length=0}}
}
