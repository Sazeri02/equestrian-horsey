import {Course,P,label,len} from '../content/courses'
import {letters} from './venue'
import {clip} from './mesh'
export function map(canvas:HTMLCanvasElement,c:Course,s?:Float32Array,route=c.route,guide=true,full=false,ghost?:Float32Array){
 if(!canvas)return
 const ctx=canvas.getContext('2d')!,dress=c.mode===1,xc=c.mode===2
 const w=canvas.width,h=canvas.height
 ctx.clearRect(0,0,w,h)
 const size=dress?[33,74]:xc?[2000,1750]:[104,135]
 let X=0,Y=dress?30:0
 if(xc&&(!s||full)){let xs=c.route.map(a=>a[0]),ys=c.route.map(a=>a[1]),l=Math.min(...xs),r=Math.max(...xs),t=Math.max(...ys),b=Math.min(...ys)
  X=(l+r)*.5;Y=(t+b)*.5;size[0]=(r-l)*1.16;size[1]=(t-b)*1.16
 }
 if(xc&&!full&&s){X=s[1];Y=s[2];size[0]=190;size[1]=230}
 const scale=Math.min(w/size[0],h/size[1]),px=(x:number)=>w*.5+(x-X)*scale,py=(y:number)=>h*.5-(y-Y)*scale
 ctx.save()
 ctx.lineJoin='round';ctx.lineCap='round'
 if(!xc){
  ctx.fillStyle=dress?'#95886c66':'#24544b94';ctx.strokeStyle='#98b0b999';ctx.lineWidth=2
  let a=dress?10:45,b=dress?30:60
  ctx.fillRect(px(-a),py(Y+b),2*scale*a,2*scale*b);ctx.strokeRect(px(-a),py(Y+b),2*scale*a,2*scale*b)
 }
 if(guide||full){
  ctx.beginPath()
  let drawing=false
  for(let i=0;i<route.length;i+=xc?3:1){
   if(xc&&!full&&s&&(Math.abs(route[i][0]-X)>148||Math.abs(route[i][1]-Y)>168)){drawing=false;continue}
   const x=px(route[i][0]),y=py(route[i][1])
   if(drawing)ctx.lineTo(x,y);else ctx.moveTo(x,y)
   drawing=true
  }
  const masters=c.id.startsWith('masters')
  ctx.strokeStyle=masters?'#d1e0d983':'#ecc675c5';ctx.lineWidth=full?3.8:2.25;ctx.stroke()
  if(masters){
   // Locate the previous and next gates on the route in course order.
   // At a crossing the nearest segment alone can point the wrong way.
   let first=0,last=route.length-1
   if(s&&!full){
    const next=clip(s[24],1,c.g.length-1)
    const nearest=(p:P)=>{
     let best=Infinity,index=0
     for(let i=0;i<route.length;i++){
      const d=len(route[i],p)
      if(d<best){best=d;index=i}
     }
     return index
    }
    first=nearest(c.g[next-1].p);last=nearest(c.g[next].p)
    ctx.beginPath()
    for(let i=first;i<=last;i++)ctx.lineTo(px(route[i][0]),py(route[i][1]))
    ctx.strokeStyle='#081c28';ctx.lineWidth=5.5;ctx.stroke()
    ctx.strokeStyle='#ffcf63';ctx.lineWidth=3;ctx.stroke()
   }
   ctx.strokeStyle='#ffdf87';ctx.lineWidth=full?3:2
   for(let i=first+(full?22:9);i<last-3;i+=full?40:24){
    const a=route[i-2],b=route[i+2]
    ctx.save();ctx.translate(px(route[i][0]),py(route[i][1]))
    ctx.rotate(Math.atan2(a[1]-b[1],b[0]-a[0]))
    const n=full?6:3.5
    ctx.beginPath();ctx.moveTo(-n,-n);ctx.lineTo(n,0);ctx.lineTo(-n,n);ctx.stroke()
    ctx.restore()
   }
  }
 }
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+(full?16:13)+'px sans-serif'
 if(dress){
  for(let [t,x,y] of letters){ctx.fillStyle='#fff';ctx.fillText(t,px(x*1.2),py(30+(y-30)*1.078))}
  ctx.fillStyle='#ffcb70';ctx.fillText('X',px(0),py(30))
 }else{
  c.g.forEach((g,j)=>{
   let [x,y]=g.p,[a,b]=g.d,d=Math.max(g.w*scale*.5,xc?3:6),u=px(x),v=py(y)
   let active=s&&j===s[24]
   if(!g.k){ctx.fillStyle='#fff';if(!xc||!full)ctx.fillText(g.num?'F':'S',u+15,v)}
   ctx.strokeStyle=active?'#ffd060':s&&j<s[24]?'#6fe6bc':'#f5f8ff';ctx.lineWidth=active?6:3;ctx.beginPath();ctx.moveTo(u-b*d,v-a*d);ctx.lineTo(u+b*d,v+a*d);ctx.stroke()
   if(full&&g.k&&!g.alt){
    const text=label(g),x=u+(u>w*.8?-1:1)*(d+14)
    ctx.fillStyle='#fff'
    if(c.id.startsWith('masters')){
     ctx.lineWidth=5;ctx.strokeStyle='#143638';ctx.strokeText(text,x,v)
    }
    ctx.fillText(text,x,v)
   }
  })
 }
 if(ghost){
  ctx.save()
  ctx.translate(px(ghost[1]),py(ghost[2]))
  ctx.rotate(ghost[3]);ctx.beginPath()
  ctx.moveTo(0,-14);ctx.lineTo(10,4);ctx.lineTo(0,11);ctx.lineTo(-10,4);ctx.closePath()
  ctx.strokeStyle='#75f3fa';ctx.lineWidth=3;ctx.stroke();ctx.restore()
 }
 if(s){
  ctx.translate(clip(px(s[1]),9,w-9),clip(py(s[2]),9,h-9));ctx.rotate(s[3])
  ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(8,9);ctx.lineTo(0,5);ctx.lineTo(-8,9);ctx.closePath();ctx.fillStyle='#ffbf55';ctx.strokeStyle='#081428';ctx.lineWidth=3;ctx.stroke();ctx.fill()
 }
 ctx.restore()
}
