import * as T from 'three'
import {canvasTexture,rand,V} from './mesh'
import {contactShade} from './sun'
import {landmarks} from './limb'
import {floorScan} from './footing-scans'
import type {pair} from './pair'

type Actor=Pick<ReturnType<typeof pair>,'bones'|'feet'|'torso'>

// Work at board resolution. Three repeats of the albedo scan fit inside
// a longer repeat of the cut or rake marks. Build once, then move the UVs.
export function relayFloor(sand:boolean,night:boolean){
 const period=3*(sand?2.6:3.35)
 const map=canvasTexture(768,256,ctx=>{
  const r=rand(217),scan=floorScan(sand)
  if(scan)for(let i=0;i<3;i++)ctx.drawImage(scan,i*256,0,256,256)
  const pixels=ctx.getImageData(0,0,768,256),a=pixels.data
  const mid=sand?[147,128,99]:[110,96,62],tone=sand?[212,177,132]:[126,148,74]
  for(let y=0;y<256;y++)for(let x=0;x<768;x++){
   const i=4*(768*y+x),u=Math.PI*x/384,v=Math.PI*y/128
   const grain=scan?.66*(a[i]-mid[0])+.96*(a[i+1]-mid[1])+.31*(a[i+2]-mid[2]):(r()-.5)*22
   const line=sand?4*Math.sin(31*v+Math.sin(2*u)):6*Math.tanh(6*Math.sin(2*u+.03*Math.sin(v)))
   const wear=4*Math.cos(3*u+2*v)+3*Math.sin(7*u-v)+2*Math.cos(12*u+5*v)
   for(let j=0;j<3;j++)a[i+j]=tone[j]+grain+line+wear
   a[i+3]=255
  }
  ctx.putImageData(pixels,0,0)
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(28/period,84/period)
 const material=new T.MeshBasicMaterial({map,color:night?0xacb9ce:0xffffff})
 return {material,pan:(distance:number)=>{map.offset.x=(distance/period)%1}}
}

// Project a small articulated silhouette along the stage key at (4,7,4).
// A single alpha plane replaces the old static oval. No second shadow map.
export function relayShade(){
 const map=canvasTexture(256,128,ctx=>ctx.scale(40,40))
 const ctx=map.image.getContext('2d') as CanvasRenderingContext2D
 const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
 const legs=[0,1,2,3].map(landmarks)
 const p=V(),q=V(),a=V(),b=V()
 function project(v:T.Vector3){
  v.x+=3.85-v.y*4/7;v.z+=2.7-v.y*4/7
  return v
 }
 function line(from:T.Vector3,to:T.Vector3,width:number){
  project(a.copy(from));project(b.copy(to))
  ctx.beginPath();ctx.moveTo(a.x,a.z);ctx.lineTo(b.x,b.z);ctx.lineCap='round'
  ctx.lineWidth=width;ctx.stroke()
 }
 function paint({bones,feet,torso}:Actor,height:number){
  ctx.clearRect(0,0,6.4,3.2)
  ctx.strokeStyle='#101a26'
  const part=(k:number,x:number,y:number,u:number,v:number,w:number)=>{
   const m=bones[k].matrix
   line(p.set(x,y,0).applyMatrix4(m),q.set(u,v,0).applyMatrix4(m),w)
  }
  part(0,-.72,1.32,.53,1.31,.67)
  part(1,.53,1.38,1.045,1.93,.42)
  part(2,1.06,1.94,1.46,1.56,.26)
  p.copy(torso.position)
  q.set(0,.74,0).applyQuaternion(torso.quaternion).add(p)
  line(p,q,.39)
  for(let i=0;i<4;i++){
   const leg=legs[i]
   for(let j=0;j<3;j++){
    const m=bones[3+4*i+j].matrix
    line(p.copy(leg[j]).applyMatrix4(m),q.copy(leg[j+1]).applyMatrix4(m),j===0?.26:j===1?.135:.086)
   }
   line(q,p.setFromMatrixPosition(feet[i].matrix),.111)
  }
  // Cap the entire cast shadow once so overlapping limbs do not
  // darken each other. The pressure spot is local to the shoe.
  ctx.globalCompositeOperation='destination-in'
  ctx.fillStyle='rgba(0,0,0,'+(.52/(1+.18*height))+')'
  ctx.fillRect(0,0,6.4,3.2)
  ctx.globalCompositeOperation='source-over'
  for(const foot of feet){
   p.setFromMatrixPosition(foot.matrix)
   const weight=contactShade(p.y)
   if(weight<=0)continue
   const x=p.x+3.85,y=p.z+2.7
   const spot=ctx.createRadialGradient(x,y,.04,x,y,.235)
   spot.addColorStop(0,'rgba(15,18,12,'+weight+')');spot.addColorStop(1,'rgba(15,18,12,0)')
   ctx.fillStyle=spot;ctx.fillRect(x-.25,y-.25,.5,.5)
  }
  map.needsUpdate=true
 }
 return {material,paint}
}
