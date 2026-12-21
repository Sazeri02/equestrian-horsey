import {Vector4} from 'three'
import type {attention} from './attention'
import {clip,canvasTexture,rand} from './mesh'

// A small convergence toward the fence, a glance to the inside of a
// bend and a quicker shift towards a listening ear. The horizontal
// pupil counter-rotates as the horse lowers its head. Rebuild from the
// same attention clock that drives the ears and lids on every seek.
export function sight(a:ReturnType<typeof attention>,side:number,headAngle:number,night:boolean,out=new Vector4()){
 const still=1-a.focus
 const glance=a.listen*(a.side===side?1:.13)
 const lateral=.0026*clip(side*a.bend,-1,1)
 const survey=.00127*Math.sin(1.64*a.t+.76*a.shift+.25*side)*still
 const x=.0015+.0027*a.focus-lateral-.0038*glance+survey
 const y=-.00055-.0012*a.focus+.00112*glance-.00066*a.bounce+.00068*still*Math.cos(1.08*a.t+a.shift)
 return out.set(x,y,clip(.73*headAngle,-.46,.46),night?1.32:1)
}

// The pupil is a rounded horizontal slot. The fringe at the upper
// margin is formed by pigmented granules projecting into the opening.
export function horseIris(){
 const random=rand(1723)
 return canvasTexture(512,384,c=>{
  c.translate(256,192)
  const base=c.createRadialGradient(0,0,28,0,0,213)
  for(const [r,tint] of [[0,'#201511'],[.36,'#83502d'],[.62,'#724126'],[.81,'#462716'],[.94,'#211614'],[1,'#171214']] as const)
   base.addColorStop(r,tint)
  c.fillStyle=base;c.fillRect(-256,-192,512,384)
  // Broken, overlapping fibres fan out from the elliptical margin.
  // Longer strands peek through a fine, uneven mesh near the collarette.
  for(let i=0;i<4100;i++){
   const a=random()*Math.PI*2,x=Math.cos(a),y=Math.sin(a)
   const root=1/Math.hypot(x/119,y/36)
   const start=root+random()*(183-root),end=start+(207-start)*(.14+.82*random())
   const mid=start+(end-start)*random(),curl=14*(random()-.5)
   c.beginPath();c.moveTo(x*start,y*start)
   c.quadraticCurveTo(x*mid-y*curl,y*mid+x*curl,x*end+curl*.32,y*end+curl*.63)
   c.lineWidth=.41+2.36*random()
   c.strokeStyle=random()<.56?'#180d094a':'#c6833d28'
   c.stroke()
  }
  for(let i=0;i<170;i++){
   const a=random()*Math.PI*2,r=129+random()*72
   c.beginPath();c.ellipse(0,0,r,.85*r,.07,a,a+.065+.34*random())
   c.lineWidth=.75+1.45*random();c.strokeStyle='#1c100e4a';c.stroke()
  }
  const fall=c.createLinearGradient(0,-96,0,82)
  fall.addColorStop(0,'#0a0807a1');fall.addColorStop(.69,'#0e0b0a26');fall.addColorStop(1,'#0a090818')
  c.fillStyle=fall;c.fillRect(-256,-192,512,384)
  c.beginPath()
  c.moveTo(-121,0)
  c.bezierCurveTo(-121,-48,121,-48,121,0)
  c.bezierCurveTo(121,57,-121,57,-121,0)
  c.fillStyle='#07070a';c.fill()
  for(let j=-6;j<=6;j++){
   const x=j*13+4*random(),y=-32+.001*x*x,r=5+random()*7
   c.fillStyle='#100c0a'
   c.beginPath();c.ellipse(x,y,r,.71*r,random()-.5,0,2*Math.PI);c.fill()
   c.fillStyle='#402919'
   c.beginPath();c.ellipse(x,y-3,.64*r,.18*r,random()-.5,0,2*Math.PI);c.fill()
  }
 })
}

// Lens coordinates are in metres in the unscaled socket. The live
// pupil is recessed beneath a paraboloidal cap with a 5 mm chamber.
export const aqueous=1/1.336
export const chamber=.005
