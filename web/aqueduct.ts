import * as T from 'three'
import {box,mesh,rand} from './mesh'

// A painted timber jump. Individual voussoirs sit proud of a dark core
// and the moulding runs round the opening on both sides of the panel.
const lime=[0x9ea897,0x93a493,0x869785,0xa8b19c,0xa0ae99,0xb6bfab,0x84948b]
const joint=0x344741,edge=0xd8dccc
function masonry(p:T.Group,x:number,base:number,y:number,w:number,h:number,seed:number,n:number){
 const r=rand(seed),radius=w*.5,depth=.202
 function voussoir(a:number,b:number,rx:number,ry:number,t:number,d:number,col:number){
  const pts=[[rx,a,ry],[rx,b,ry],[rx-t,b,ry-t],[rx-t,a,ry-t]].map(([u,j,v])=>
   new T.Vector2(x+u*Math.cos(j),y+v*Math.sin(j)))
  const g=new T.ExtrudeGeometry(new T.Shape(pts),{depth:d,bevelEnabled:false})
  mesh(p,g,col,0,0,base-d*.5)
 }
 for(let j=0;j<n;j++){
  const a=j*Math.PI/n,b=(j+1)*Math.PI/n
  voussoir(a,b,radius,h,.165,depth,joint)
  const key=2*j+1===n
  voussoir(a+.006,b-.006,radius-.008,h-.008,.141,depth+(key?.049:.015),key?edge:lime[Math.floor(r()*lime.length)])
  voussoir(a,b,radius-.127,h-.127,.021,depth+.027,edge)
  if(j%3===1)voussoir(a+.013,b-.013,radius-.025,h-.025,.034,depth+.019,0x7f9183)
 }
 for(const side of [-1,1]){
  const u=x+side*(radius-.083)
  box(p,joint,u,y*.5,base,.166,y,.21)
  const count=Math.max(1,Math.round(y/.139))
  for(let i=0;i<count;i++)box(p,lime[(i+seed)%7],u,(i+.5)*y/count,base,.174,y/count-.009,.231)
  box(p,joint,u,.044,base,.212,.088,.258)
  box(p,edge,u,y-.035,base,.203,.039,.244)
 }
}
export function aqueductWing(p:T.Group,low:boolean){
 masonry(p,.582,0,.203,1.054,.667,679,low?11:19)
}
export function aqueductPanel(parent:T.Group,width:number,level:number,low:boolean){
 const p=new T.Group()
 parent.add(p)
 p.position.z=.057
 const span=(width-.066)/2,top=level-.087,y=.245,rise=top-y-.126
 // Keep a continuous pier along the seam between the two vaults.
 box(p,joint,0,top*.5,.093,.067,top,.166)
 for(const side of [-1,1]){
  const x=side*span/2
  masonry(p,x,.093,y,span,rise,side===1?441:633,low?17:29)
  const fill=[new T.Vector2(x-span*.5,top-.106),new T.Vector2(x+span*.5,top-.106)]
  const steps=low?16:32
  for(let j=0;j<=steps;j++){
   const a=Math.PI*j/steps
   fill.push(new T.Vector2(x+(span*.5-.032)*Math.cos(a),y+(rise-.032)*Math.sin(a)))
  }
  // A recessed backing closes the triangular spandrels up to the cap.
  mesh(p,new T.ExtrudeGeometry(new T.Shape(fill),{depth:.145,bevelEnabled:false}),joint,0,0,.02)
  // Stagger the courses and cut off the stones that would fill the opening.
  const r=rand(side===1?602:811)
  for(let j=0;j<6;j++){
   const h=.132,at=top-.134-(j+.5)*h
   const clearance=span*.5*Math.sqrt(Math.max(0,1-((at-h*.5-y)/rise)**2))
   for(const s of [-1,1]){
    let cursor=span*.5
    while(cursor>clearance+.025){
     const w=Math.min(.132+.183*r(),cursor-clearance)
     box(p,lime[Math.floor(7*r())],x+s*(cursor-w*.5),at,.093,w-.005,h-.006,.176)
     cursor-=w
    }
   }
  }
 }
 box(p,joint,0,top-.063,.093,width,.126,.185)
 for(let i=0;i<19;i++){
  const w=width/19
  box(p,lime[(i*9)%7],(i-9)*w,top-.066,.093,w-.008,.094,.198)
 }
 box(p,edge,0,top-.008,.093,width,.016,.218)
}
// Stay inside the existing pole radius so the fallen coping clears the floor.
export function coping(rail:T.Group,width:number){
 box(rail,joint,0,0,0,width,.094,.091)
 const dx=width/17
 for(let i=-8;i<=8;i++)box(rail,i%4===0?edge:lime[(i+8)%7],i*dx,0,0,dx-.007,.101,.103)
 box(rail,edge,0,.052,0,width,.005,.106)
}
