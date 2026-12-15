import * as T from 'three'
import {foliage,treeShape,type Species,type Plant} from './groves'
import {V,rand} from './mesh'
import {stops} from '../content/circuit'

// Keep trunks on the far side of each stand. The projected crowns fill
// the open returns of the banks without reaching into the track or flags.
export function garden(site:number){
 const style=stops[site].scene,plan:Plant[]=[],r=rand(31071+site*37)
 if(style==='hall'||style==='glass')return plan
 function tree(kind:Species,x:number,z:number,w:number,h:number){
  plan.push({kind,x,y:0,z,w,h,yaw:r()*6.283,tint:.65+r()*.65})
 }
 const stone=style==='villa',port=style==='harbour',greek=style==='athens'
 for(const side of [-1,1]){
  if(stone)for(let i=-5;i<=5;i++){
   const h=18+r()*8
   tree('pine',side*(70+r()*5),10.8*i+r()*3,6+r()*3,h)
   if(r()<.45)tree('cypress',side*76,i*11+4,1.35,15+r()*8)
  }
  for(const sx of [-1,1]){
   const gap=port?13:greek?11:7
   for(let j=0;j<gap;j++){
    const slim=greek||stone||port||style==='crescent'
    const kind=slim&&j%4===0?'cypress':slim&&j%3===0?'pine':'olive'
    const h=6+r()*9+(kind==='cypress'?3:0)
    tree(kind,sx*(54+r()*15),side*(70+r()*14),kind==='cypress'?1.1+r():3+r()*4,h)
   }
  }
  // A second belt set well behind the buildings. Leave a lower centre
  // to preserve the distant skyline over the scoreboard.
  for(let i=-11;i<=11;i++){
   const h=(greek?8:port?10:14)+r()*(greek?8:15)
   const kind=greek||stone||port?'pine':'olive'
   if(!stone)tree(kind,side*(83+r()*23),i*7+r()*4,h*.39,h)
   tree(kind,i*6+r()*6,side*(99+r()*19),h*.39,h*(Math.abs(i)<5?.72:1))
  }
 }
 // The low belt is separate from the moving tree tops. Leave the
 // central opening behind the in-gate unobstructed.
 for(const side of [-1,1])for(const sx of [-1,1]){
  for(let i=0;i<17;i++){
   const t=i/16
   tree('scrub',sx*(39+36*t+r()*2),side*(95-26*t+r()*4),2.2+3*r(),2.3+4.4*r())
  }
  for(let i=0;i<10;i++){
   const t=i/9
   tree('olive',sx*(46+40*t+r()*2),side*(109-30*t+r()*6),3+3*r(),6+5*r())
  }
 }
 return plan
}
export function park(sc:T.Scene,site:number,low:boolean,night:boolean){
 const plan=garden(site)
 if(!plan.length)return
 const mat=new T.MeshBasicMaterial({map:foliage(low,true),vertexColors:true,alphaTest:.4,side:T.DoubleSide})
 const waves:((tick:number)=>void)[]=[]
 for(const kind of ['olive','pine','cypress','scrub'] as const){
  const specimens=plan.filter(p=>p.kind===kind)
  const variants=kind==='scrub'||kind==='cypress'?1:3
  for(let j=0;j<variants;j++){
  const entries=specimens.filter((_,i)=>i%variants===j)
  if(!entries.length)continue
  const {geo,wind}=treeShape(kind,low,site+4+j*43,true)
  const trees=new T.InstancedMesh(geo,mat,entries.length)
  trees.name='Park · '+kind
  for(const [i,p] of entries.entries()){
   const {x,y,z,yaw,h,w,tint}=p
   trees.setMatrixAt(i,new T.Matrix4().makeRotationY(yaw).scale(V(w,h,w)).setPosition(x,y,z))
   const warm=[2,4,9].includes(site)
   const col=night?new T.Color(.25,.3,.55):warm?new T.Color(1.35,1,.72):new T.Color(.93,1,.88)
   trees.setColorAt(i,col.multiplyScalar(tint))
  }
  sc.add(trees);waves.push(wind)
  }
 }
 return (s:Float32Array)=>{for(const wave of waves)wave(s[0])}
}
