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
   const count=Math.ceil((3+energy*(67+dry*29))*(low?.54:1))
   for(let j=0;j<count&&n<mesh.instanceMatrix.count;j++){
    // Always advance a particle's random stream before checking its age.
    const angle=(r()-.5)*(kick?2.4:5.56)
    const reach=.061+r()*.031
    const vy=.22+(.16+.79*r()**1.5)*energy*(1.84+.51*dry)
    const speed=.14+(.28+1.54*r())*energy
    const t=age-r()*.028,diameter=(.105+.52*r()**1.52)*(.54+.82*energy)
    const shade=.145+1.58*r()**1.6,spin=(r()-.5)*22
    const h=vy*t-4.905*t*t
    if(t<0||h<0)continue
    const u=Math.sin(angle)*(reach+speed*t)
    const v=kick?-.062-speed*t*(.91+.44*Math.cos(angle)):
     Math.cos(angle)*(reach+speed*t)-.38*pace*t
    const d=diameter*clip(.19+h*135)
    scale.set(d*(1.14+.4*Math.sin(angle)),d*.77,d)
    matrix.makeRotationZ(spin*t+angle).scale(scale)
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
