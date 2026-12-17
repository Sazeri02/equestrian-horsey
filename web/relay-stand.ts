import {rand} from './mesh'

// One repeat spans a 24 m bay behind the horse. The fixed camera
// magnification leaves each seated spectator about seven pixels high
// on the smaller panel. Keep the main light and dark shapes legible.
export function relayStand(ctx:CanvasRenderingContext2D,night:boolean){
 const r=rand(219)
 const shirts=['#2e5375','#dce7e9','#f9f3db','#b64931','#71a1ac','#f8fcfa','#eab156','#345069','#a9c3cf']
 const skin=['#d3a079','#975933','#ffc395','#b87552','#855238']
 const hair=['#362420','#b68852','#271f24','#50403a','#dbbc78']
 const choose=(colors:string[])=>colors[Math.floor(r()*colors.length)]
 function block(x:number,y:number,w:number,h:number,color:string){
  ctx.fillStyle=color;ctx.fillRect(x,y,w,h)
 }
 function oval(x:number,y:number,a:number,b:number,color:string){
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill()
 }
 function line(x:number,y:number,u:number,v:number,width:number,color:string){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
 }
 block(0,0,768,256,night?'#253347':'#7c929c')
 for(let j=0;j<8;j++){
  const y=6+j*22
  block(0,y-5,768,22,'#506676')
  block(0,y-6,768,3,'#b3bec1')
  for(let seat=0;seat<48;seat++){
   const col=seat%24,x=seat*16+8
   if(col===0||col===23)continue
   const panel=r()<.08?'#d3d8d4':'#8fbdc9'
   block(x-7,y-4,14,13,panel)
   block(x-7,y+6,14,3,'#446784')
   if(r()<.13)continue
   const cloth=choose(shirts),face=choose(skin),cap=r()<.27
   ctx.save();ctx.translate(x+2*r()-1,y+2.4*r()-1.2);ctx.rotate((r()-.5)*.32)
   ctx.scale(.86+.16*r(),.83+.25*r())
   oval(.5,7,7,4,'#33445a')
   line(0,1,0,-4,4,face)
   oval(0,-3,6.8,3.7,cloth)
   block(-5.6,-3,11.2,9,cloth)
   block(2.8,-4,2.8,11,'#152a454a')
   block(-5,-4,1.3,8,'#fffbe346')
   for(const side of [-1,1]){
    const wave=r()<.06
    line(5*side,-4,6.5*side,1,3.8,cloth)
    line(6.5*side,1,(wave?8:3)*side,wave?-9:5,2.4,face)
   }
   const dx=r()*2-1
   oval(dx,-9,3.55,4.6,face)
   oval(dx+.36,-11.6,3.84,2.7,cap?'#fff9e6':choose(hair))
   if(cap)block(dx-5,-11,9,1.25,'#ebe4c8')
   if(r()<.38)block(dx-3,-9.4,6,1.6,'#29303b')
   ctx.restore()
  }
 }
 const shade=ctx.createLinearGradient(0,24,0,155)
 shade.addColorStop(0,night?'#0a1229a9':'#14274195')
 shade.addColorStop(.81,'#20263813')
 shade.addColorStop(1,'#1520315e')
 ctx.fillStyle=shade;ctx.fillRect(0,0,768,168)
 for(let x=0;x<768;x+=96){
  block(x,139,2.7,30,'#c4ced1')
  if(x%384===0)line(x,0,x,145,3,'#e3e1dc')
 }
 for(const y of [141,156]){
  block(0,y,768,3,'#3e4e5e')
  block(0,y-1,768,2,'#f4f2e6')
 }
 block(0,168,768,88,'#125a9e')
 block(0,168,768,3,'#80aacc')
 ctx.fillStyle='#f6f7e2';ctx.font='bold 23px sans-serif'
 for(let i=0;i<3;i++)ctx.fillText('ATHENS  2004',49+256*i,199)
 for(const y of [209,227,245]){
  block(0,y+2,768,6,'#083763')
  block(0,y,768,5,'#f6f7e2')
 }
 for(let x=36;x<768;x+=64)block(x,204,6,52,'#e8eeec')
}
