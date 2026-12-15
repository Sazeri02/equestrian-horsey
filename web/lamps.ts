import * as T from 'three'
import {box,canvasTexture,mesh} from './mesh'
import {cabinet} from './timing'
import type {Course} from '../content/courses'

// The tall matrix in Athens sits beside the broadcast gallery. The case
// starts at 2.95 m, above the blue fascia and the service platform.
export const matrix=[16.9,8.46,.63,.257,.01,16.45,8.01] as const
export function housing(score:T.Group){
 const [w,h,d,b]=matrix,y=2.95+h/2
 cabinet(score,0x162026,0,y,.315,w,h,d,b)
 box(score,0x14202a,0,y+h/2+.037,-.17,w+.19,.195,1.26)
 for(const side of [-1,1]){
  box(score,0x29343a,side*8.403,y,-.09,.166,h,.93)
  box(score,0x394955,side*8.471,y,-.27,.092,h,.16)
  for(let j=0;j<7;j++){
   const a=2.99+j*1.2
   box(score,0x101b20,side*8.29,a,.324,.29,.033,.056)
   box(score,0x6b777c,side*8.33,a+.096,.325,.036,.036,.035)
  }
 }
}

export function results(score:T.Group,course:Course){
 const w=640,h=312,night=course.night
 const screen=canvasTexture(w,h,()=>{})
 const panel=mesh(score,new T.PlaneGeometry(matrix[5],matrix[6]),new T.MeshBasicMaterial({map:screen,toneMapped:false}),0,2.95+matrix[1]/2,.325)
 panel.castShadow=panel.receiveShadow=false
 panel.name='Athens results'
 const ctx=screen.image.getContext('2d')!
 // Precompute the dark gaps between lamps and tiles. Use mipmaps on the
 // finished image so the lamp pitch disappears naturally at a distance.
 const mask=document.createElement('canvas')
 mask.width=w;mask.height=h
 const grid=mask.getContext('2d')!
 grid.fillStyle='rgba(8,15,18,.29)'
 for(let y=0;y<h;y+=3)grid.fillRect(0,y,w,1)
 for(let x=0;x<w;x+=3)grid.fillRect(x,0,1,h)
 grid.fillStyle='rgba(0,4,7,.35)'
 for(let x=64;x<w;x+=64)grid.fillRect(x,0,1,h)
 for(let y=39;y<h;y+=39)grid.fillRect(0,y,w,1)
 const shade=ctx.createLinearGradient(0,0,0,h)
 shade.addColorStop(0,night?'#0d171d':'#1c282f')
 shade.addColorStop(.17,night?'#182329':'#384247')
 shade.addColorStop(1,night?'#10191c':'#273135')
 const lamp=night?'#ffdc63':'#edca63',dim=night?'#d3a34d':'#ceb362'
 const allowed=Math.round(course.limit*100)
 const limit=Math.floor(allowed/6000)+':'+String(Math.floor(allowed/100)%60).padStart(2,'0')+'.'+String(allowed%100).padStart(2,'0')
 let last=''
 return (time:string,fault:string,name:string,number:string)=>{
  const key=[time,fault,name,number].join('|')
  if(last===key)return
  const title=time==='FINAL',intro=number==='MARKOPOULO'
  ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
  function line(text:string,x:number,y:number,size:number,max:number,color=lamp){
   ctx.font='bold '+size+'px monospace'
   ctx.fillStyle=color
   ctx.fillText(text.toUpperCase().replace(/ +/g,' '),x,y,max)
  }
  line('ATHENS 2004',24,35,24,211,dim)
  line('JUMPING',246,35,24,132,dim)
  line(number,398,35,24,220)
  ctx.fillStyle=dim
  ctx.fillRect(24,49,592,2)
  line(name,24,103,39,592)
  if(!intro){
   line(title?'RESULT':'TIME',23,155,24,168,dim)
   line(title?'PLACE':'FAULTS',435,155,24,162,dim)
   line(time,21,226,67,376)
   line(fault,433,226,67,180)
  }
  ctx.fillStyle=dim
  ctx.fillRect(24,247,592,2)
  if(title||intro)line('MARKOPOULO',24,289,28,535)
  else{
   line('TIME ALLOWED  '+limit,24,289,27,351,dim)
   line(Math.round(course.len)+' M',435,289,27,180,dim)
  }
  ctx.drawImage(mask,0,0)
  screen.needsUpdate=true
  last=key
 }
}
