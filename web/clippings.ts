import * as T from 'three'
import {clip,rand} from './mesh'
import type {Impression} from './footing'
import type {Sward} from './sward'
import {shearAt} from './turf'

// Reconstruct loose material from the same planted contacts as the
// dark heel marks. Recent contacts are already available after seeking.
export function clippings(grass?:Sward){
 const leaf=new T.Color().setRGB((grass?.red??81)/255,(grass?.green??119)/255,(grass?.blue??60)/255,T.SRGBColorSpace)
 const soil=new T.Color(0x68462d),tint=new T.Color()
 const matrix=new T.Matrix4(),scale=new T.Vector3()
 return (mesh:T.InstancedMesh,records:Impression[],tick:number,first:number)=>{
  let n=first
  function cast(m:Impression,kick:boolean){
   const age=(tick-(kick?(m.off??Infinity):m.tick))/120
   if(age<0||age>.44)return
   // Only a loaded hind foot can tear the turf on departure.
   // Forefeet can throw a small, low fan when they land.
   const drive=kick?shearAt(m,m.off!+5):
    m.landing?.82:clip((m.speed-4.5)*.154)*(m.limb%2?.49:.29)
   if(drive<.08)return
   const wear=clip(grass?.wear(m.x,-m.v)??0)
   const r=rand(7113+213*m.tick+17*m.limb+(kick?65537:0))
   const dir=kick?m.releaseDir??m.dir:m.dir
   const a=Math.sin(dir),b=Math.cos(dir)
   const count=Math.floor(drive*(kick?16:11)+r())
   for(let j=0;j<count&&n<mesh.instanceMatrix.count;j++){
    const earth=r()<.12+.55*wear
    const side=r()>.5?1:-1
    const vx=side*(.1+.78*r())*drive,vf=kick?-(.4+1.65*r())*drive:(r()-.68)*1.45*drive
    const vy=.22+drive*(.32+r()*(kick?1.57:1.13))
    const t=age-r()*.026,spin=(r()-.5)*43,az=r()*6.28,size=.49+.59*r()
    const shade=.7+.8*r()
    const h=(vy-4.905*t)*t
    if(t<0||h<=0)continue
    const x=side*.053+vx*t,v=(kick?-.052:.027)+vf*t
    const q=size*clip(h*120)
    // The shared fragment primitive is 28 mm across. Flat torn leaves
    // turn edge-on while compact crumbs of loam tumble out of the cut.
    if(earth)scale.set(.55*q,.34*q,.37*q)
    else scale.set(.145*q,.74*q,.073*q)
    matrix.makeRotationFromEuler(rotation.set(az+t*spin,dir+az*3,az+spin*t*.68)).scale(scale)
    matrix.setPosition(m.x+b*x+a*v,.005+h,-m.v+a*x-b*v)
    mesh.setMatrixAt(n,matrix)
    mesh.setColorAt(n++,tint.copy(earth?soil:leaf).multiplyScalar(shade))
   }
  }
  for(let i=records.length-1;i>=0&&n<mesh.instanceMatrix.count;i--){
   const m=records[i]
   if(m.tick>tick)continue
   if(tick-m.tick>180)break
   cast(m,false)
   if(m.off!==undefined&&!(m.limb%2))cast(m,true)
  }
  return n
 }
}
const rotation=new T.Euler()
