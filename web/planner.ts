import {Course,len,type P} from '../content/courses'
import {clip} from './mesh'
import {map} from './map'

// The advisory envelope follows the yaw-rate cap in sim/ride.cpp. A sampled
// circumcircle estimates bend radius without penalizing individual line segments.
export function radii(path:P[],speed:number,horse:number){
 const radius=speed/Math.min(1.21,(horse===1?5.2:5.95)/speed)
 const tight=path.map((b,j)=>{
  const a=path[Math.max(0,j-8)],c=path[Math.min(path.length-1,j+8)]
  const twice=Math.abs((a[0]-b[0])*(c[1]-b[1])-(a[1]-b[1])*(c[0]-b[0]))
  return twice>.002&&len(a,b)*len(a,c)*len(b,c)/(2*twice)<radius
 })
 return {radius,tight}
}
export function planner(c:Course,path:P[],horse:number,onChange:()=>void){
 const canvas=document.getElementById('course') as HTMLCanvasElement
 const slider=document.getElementById('designpace') as HTMLInputElement
 const display=document.getElementById('radius')!
 const ctx=canvas.getContext('2d')!,scale=Math.min(canvas.width/104,canvas.height/135)
 const px=([x,y]:P):P=>[canvas.width/2+x*scale,canvas.height/2-y*scale]
 const world=(e:PointerEvent):P=>{
  const rect=canvas.getBoundingClientRect()
  return [((e.clientX-rect.left)/rect.width-.5)*canvas.width/scale,(.5-(e.clientY-rect.top)/rect.height)*canvas.height/scale]
 }
 const lock=path.map(p=>Math.min(...c.g.map(g=>len(g.p,p))))
 let radius=0,drag=-1,prior:P[]=[],from:P=[0,0]
 function redraw(){
  const v=+slider.value,info=radii(path,v,horse)
  radius=info.radius
  const n=info.tight.reduce((s,a,i)=>s+Number(a&&!info.tight[i-1]),0)
  display.textContent=v.toFixed(1)+' m/s · '+radius.toFixed(1)+' m minimum radius · '+(n?n+' tight sections':'No tight sections')
  map(canvas,c,undefined,path,false,true)
  ctx.save()
  ctx.lineJoin='round';ctx.lineCap='round'
  ctx.beginPath();for(let p of path)ctx.lineTo(...px(p))
  ctx.strokeStyle='#ffdf8a66';ctx.lineWidth=scale*1.25;ctx.stroke()
  ctx.lineWidth=2;ctx.strokeStyle='#fff0a9';ctx.stroke()
  ctx.beginPath();ctx.lineWidth=4;ctx.strokeStyle='#ff8359'
  for(let i=1;i<path.length;i++)if(info.tight[i]){ctx.moveTo(...px(path[i-1]));ctx.lineTo(...px(path[i]))}
  ctx.stroke()
  const [x,y]=px(drag>=0?path[drag]:[0,0])
  ctx.beginPath();ctx.arc(x,y,scale*radius,0,Math.PI*2)
  ctx.strokeStyle='#9fdafa';ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.stroke()
  ctx.restore()
 }
 canvas.style.touchAction='none';canvas.style.cursor='crosshair'
 canvas.onpointerdown=e=>{
  from=world(e)
  let best=6
  for(let i=0;i<path.length;i++){
   let d=len(path[i],from)
   if(lock[i]>4.5&&d<best){best=d;drag=i}
  }
  if(drag>=0){prior=path.slice();canvas.setPointerCapture(e.pointerId);redraw()}
 }
 canvas.onpointermove=e=>{
  if(drag<0)return
  const p=world(e),a=prior[drag-1],b=prior[drag+1],dist=len(a,b)
  if(dist<.02)return
  const dx=(b[1]-a[1])/dist,dy=(a[0]-b[0])/dist
  const offset=clip((p[0]-from[0])*dx+(p[1]-from[1])*dy,-6,6)
  for(let i=Math.max(0,drag-34);i<=Math.min(path.length-1,drag+34);i++){
   const t=clip((lock[i]-4.5)/6),weight=t*t*(3-2*t)*(.5+.5*Math.cos(Math.PI*(i-drag)/34))
   path[i]=[clip(prior[i][0]+dx*offset*weight,-43,43),clip(prior[i][1]+dy*offset*weight,-58,58)]
  }
  redraw();onChange()
 }
 canvas.onlostpointercapture=()=>{drag=-1;redraw()}
 slider.oninput=redraw
 redraw()
}
