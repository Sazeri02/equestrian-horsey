import type {Vector3} from 'three'
import type {Plant} from './groves'
import {daylightAxis} from './mast'

export function crownsAlong(plan:Plant[],ray:Vector3){
 return plan.map(p=>{
  const height=p.h*(p.kind==='pine'?.204:p.kind==='scrub'?.47:p.kind==='olive'?.33:.413)
  const y=p.y+p.h*(p.kind==='pine'?.79:p.kind==='scrub'?.49:p.kind==='olive'?.648:.544)
  const w=p.w*(p.kind==='cypress'?.68:.85)
  const r=1/(w*w),h=1/(height*height)
  const a=ray.y*ray.y*h+(ray.x*ray.x+ray.z*ray.z)*r
  return {p,x:p.x,y,z:p.z,w,height,r,h,a}
 })
}

// Tree-to-tree transmission. Trace from five places on each crown
// towards the venue's key light. Treat neighbours as porous ellipsoids,
// integrating only the positive length inside them. Each instance gets
// one average. Self shade is already in the branches and leaf atlas.
export function canopySun(plan:Plant[],site:number,dress=false){
 const ray=daylightAxis(site,dress).normalize()
 if(ray.y<=0)return new Map(plan.map(p=>[p,1]))
 const crowns=crownsAlong(plan,ray)
 const sun=new Map<Plant,number>()
 for(const c of crowns){
  const path=[0,0,0,0,0]
  for(const q of crowns){
   if(c===q||q.y+q.height<c.y)continue
   const dy=c.y-q.y,dx=c.x-q.x,dz=c.z-q.z
   const range=(q.height-dy)/ray.y+c.w+q.w
   if(dx*dx+dz*dz>range*range)continue
   for(let j=0;j<5;j++){
    const x=dx+(j===1?1:j===3?-1:0)*.62*c.w
    const z=dz+(j===2?1:j===4?-1:0)*.62*c.w
    const y=dy+(j?.02:.61)*c.height
    const b=(x*ray.x+z*ray.z)*q.r+y*ray.y*q.h
    const d=b*b-q.a*((x*x+z*z)*q.r+y*y*q.h-1)
    if(d<=0)continue
    const half=Math.sqrt(d)
    path[j]+=Math.max(0,half-Math.max(b,-half))/Math.sqrt(q.a)
   }
  }
  sun.set(c.p,path.reduce((t,x)=>t+Math.exp(-.96*x),0)*.2)
 }
 return sun
}
