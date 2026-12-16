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

// Fixed rows of lamps with narrow punctuation. Use one pitch for a
// whole score, including the leading zeros after the decimal point.
const digits:Record<string,number[]>={
 '0':[60,126,231,195,195,195,195,195,195,195,231,126,60],
 '1':[12,28,60,124,76,12,12,12,12,12,12,127,127],
 '2':[60,126,231,195,3,7,14,28,56,112,224,255,255],
 '3':[126,255,195,3,7,62,62,7,3,3,195,255,126],
 '4':[6,14,30,62,118,102,198,198,255,255,6,6,6],
 '5':[255,255,192,192,252,254,7,3,3,3,195,255,126],
 '6':[62,126,224,192,220,254,231,195,195,195,231,126,60],
 '7':[255,255,3,7,6,14,12,28,24,24,56,48,48],
 '8':[60,126,231,195,231,126,126,231,195,195,231,126,60],
 '9':[60,126,231,195,195,195,231,127,59,3,7,126,124],
 ':':[0,0,7,7,7,0,0,0,7,7,7,0,0],'.':[0,0,0,0,0,0,0,0,0,0,7,7,7]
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
 shade.addColorStop(.17,night?'#182329':'#2a383e')
 shade.addColorStop(1,night?'#10191c':'#1c252b')
 const lamp=night?'#ffdc63':'#ffdc6a',dim=night?'#d3a34d':'#e7c16a'
 const allowed=Math.round(course.limit*100)
 const limit=Math.floor(allowed/6000)+':'+String(Math.floor(allowed/100)%60).padStart(2,'0')+'.'+String(allowed%100).padStart(2,'0')
 let last=''
 const draw=(time:string,fault:string,name:string,number:string)=>{
  const key=[time,fault,name,number].join('|')
  if(last===key)return
  const title=time==='FINAL',intro=number==='MARKOPOULO'
  ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
  function line(text:string,x:number,y:number,size:number,max:number,color=lamp){
   ctx.font='bold '+size+'px monospace'
   ctx.fillStyle=color
   ctx.fillText(text.toUpperCase().replace(/ +/g,' '),x,y,max)
  }
  function figures(text:string,center:number,max:number){
   const width=(ch:string)=>ch==='.'||ch===':'?3:8
   let columns=-2
   for(const ch of text){
    if(!digits[ch])return line(text,center-max/2,228,90,max)
    columns+=width(ch)+2
   }
   const pitch=Math.min(6.9,max/columns)
   let x=Math.round(center-columns*pitch/2)
   ctx.fillStyle=night?'#ffe977':'#ffe480'
   for(const ch of text){
    const n=width(ch)
    for(let j=0;j<13;j++){
     const bits=digits[ch][j]
     for(let i=0;i<n;i++)if(bits&(1<<(n-1-i))){
      const left=Math.round(x+i*pitch)
      ctx.fillRect(left,156+6*j,Math.round(x+(i+1)*pitch)-left,6)
     }
    }
    x+=pitch*(n+2)
   }
  }
  line('ATHENS 2004',24,35,24,211,dim)
  line('JUMPING',246,35,24,132,dim)
  line(number,398,35,24,220)
  ctx.fillStyle=dim
  ctx.fillRect(24,49,592,2)
  line(intro?course.name:name,24,96,39,592)
  if(intro){
   line('TIME ALLOWED',24,139,24,310,dim)
   figures(limit,228,408)
  }else{
   line(title?'RESULT':'TIME',24,139,24,168,dim)
   line(title?'PLACE':'FAULTS',490,139,24,126,dim)
   if(title)line(time,24,228,94,408)
   else figures(time,228,408)
   figures(fault,534,162)
  }
  ctx.fillStyle=dim
  ctx.fillRect(24,253,592,2)
  if(title)line('MARKOPOULO',24,292,28,535)
  else{
   line(intro?'COURSE LENGTH':'TIME ALLOWED  '+limit,24,292,27,410,dim)
   line(Math.round(course.len)+' M',471,292,27,146,dim)
  }
  ctx.drawImage(mask,0,0)
  screen.needsUpdate=true
  last=key
 }
 draw('0:00.00','0','ATHENS   2004','MARKOPOULO')
 return draw
}
