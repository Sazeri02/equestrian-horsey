import * as T from 'three'
import {box,canvasTexture,mesh,rod,V} from './mesh'

const dark=0x14253a,slate=0x3b495b,pearl=0xfff9ed,metal=0xb8c2c6
// A paired photocell looks across the clock line. The signs sit clear
// of the optical axis and have independent front and reverse faces.
export function timePost(local:T.Group,p:T.Group,x:number,side:number,finish:boolean,ink:number){
 const accent=finish?0xdc962e:0x1c926c
 const axis=(a:number,b:number,r:number,s:number,c:number)=>rod(p,c,V(x,a,0),V(x,b,0),r,s,12)
 box(p,dark,x,.032,0,.44,.064,.38)
 box(p,slate,x,.079,0,.37,.03,.33)
 axis(.094,.19,.173,.106,ink)
 axis(.19,.63,.106,.086,ink)
 for(const y of [.2,.225,.59])axis(y,y+.013,.11-.05*(y-.2),.11-.05*(y-.2),pearl)
 axis(.63,.677,.096,.076,metal)
 box(p,slate,x,.773,0,.18,.206,.196)
 box(p,dark,x,.84,0,.208,.046,.219)
 for(const [a,b,r,c] of [[.09,.122,.069,metal],[.122,.159,.059,dark],[.159,.163,.042,0x194f69],[.163,.166,.029,0x061428]]){
  rod(p,c,V(x-side*a,.766,0),V(x-side*b,.766,0),r,r,12)
 }
 for(const face of [-1,1]){
  box(p,dark,x,.758,face*.101,.126,.073,.009)
  box(p,0x7bd295,x-side*.026,.763,face*.107,.028,.021,.006)
  box(p,0xd19c52,x+side*.025,.763,face*.107,.022,.021,.006)
 }
 axis(.875,1.89,.038,.038,metal)
 for(const y of [1.034,1.682])axis(y-.035,y+.035,.059,.059,ink)
 box(p,dark,x,1.355,0,.872,.566,.101)
 box(p,pearl,x,1.355,0,.85,.54,.11)
 const art=canvasTexture(512,320,c=>{
  c.fillStyle='#f9f7ef';c.fillRect(0,0,512,320)
  c.fillStyle='#102a49';c.fillRect(0,0,512,68)
  c.fillStyle='#faf8f2';c.font='bold 30px sans-serif';c.textAlign='center'
  c.fillText('T H E   L A S T   S T R I D E',256,46)
  c.fillStyle='#0a2240';c.font='900 148px sans-serif';c.fillText(finish?'FINISH':'START',256,223,462)
  c.fillStyle='#'+accent.toString(16);c.fillRect(0,262,512,58)
  if(finish){
   for(let i=0;i<16;i++)for(let j=0;j<2;j++){
    c.fillStyle=(i+j)%2?'#102a49':'#f9f7ef';c.fillRect(i*32,262+j*29,32,29)
   }
  }else{
   c.strokeStyle='#f9f7ef';c.lineWidth=9
   for(const dx of [-62,0,62]){
    c.beginPath();c.moveTo(234+dx,304);c.lineTo(256+dx,281);c.lineTo(278+dx,304);c.stroke()
   }
  }
 })
 const face=new T.MeshStandardMaterial({map:art,roughness:.62})
 for(const sign of [1,-1]){
  const panel=mesh(local,new T.PlaneGeometry(.832,.52),face,x,1.355,.056*sign)
  panel.rotation.y=sign>0?0:Math.PI
  panel.name=finish?'Finish board':'Start board';panel.castShadow=false
 }
}
