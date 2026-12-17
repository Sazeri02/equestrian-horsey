import * as T from 'three'
import {response,type Bay} from './terrace'
import type {Course} from '../content/courses'

const blue=0x1663b7,white=0xfffbf1
const stripes=[[0x141626,0xd11920,0xffc61a],[0xb71d38,white,0x194894]]
// A positive v runs down from the top. The Greek canton spans five stripes.
function dye(team:number,x:number,y:number){
 if(team===3)return x<6?0x00975a:x<12?white:0xff7627
 if(team===2)return x<5&&y<5?(x===2||y===2?white:blue):(y%2?white:blue)
 return stripes[team][y]
}
export function handFlags(sc:T.Scene,bays:Bay[],course?:Course){
 const colors:number[]=[],tri:number[]=[],rgb=new T.Color()
 const fans=bays.flatMap(b=>b.people).flatMap(({team,grip,yaw,phase,shade})=>{
  if(team===undefined||!grip)return []
  const width=team===3?18:14,rows=team===2?9:team===3?6:3,start=colors.length/3
  const quad=(col:number)=>{
   const k=colors.length/3
   rgb.set(col).multiplyScalar(.24+.95*shade)
   for(let j=0;j<4;j++)colors.push(rgb.r,rgb.g,rgb.b)
   tri.push(k,k+1,k+2,k+1,k+3,k+2)
  }
  quad(0xe6cf96);quad(0xdfc99c)
  for(let x=0;x<width;x++)for(let y=0;y<rows;y++)quad(dye(team,x,y))
  const span=team===3?.755+.126*Math.sin(phase*3):.464
  return [{span,width,rows,start,grip,phase,s:Math.sin(yaw),c:Math.cos(yaw)}]
 })
 if(!fans.length)return
 const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(colors.length),3)
 g.setAttribute('position',p.setUsage(T.DynamicDrawUsage))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(tri)
 // Diffuse light transmitted through the cloth on the roofed side.
 const flags=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
 // Each cloth starts on a staff fixed to the spectator's hand. Every
 // row adds at most its full arc length to the distance from that grip,
 // including during a cheer. Keep this conservative bound across poses.
 g.userData.flagRuns=fans.map(({grip,span,rows,width,start})=>{
  const reach=.87+span
  const box=new T.Box3(grip.clone().addScalar(-reach),grip.clone().addScalar(reach))
  return {box,start:start/4*6,end:(start/4+2+rows*width)*6}
 })
 flags.name='Hand flags';flags.userData.count=fans.length;sc.add(flags)
 const update=(seconds:number,lift:number,age=Infinity,point?:number[],xHorse=Infinity,zHorse=Infinity)=>{
  for(const {span,width,rows,start,grip,phase,s,c} of fans){
   // Wave in short, staggered bursts. Acceleration travels down the free edge.
   const t=seconds*(5.2+.39*phase)+phase
   const reaction=point?response(age,Math.hypot(grip.x-point[0],grip.z+point[1]),phase):0
   const burst=Math.pow(.5+.5*Math.sin(seconds*.94+phase*5),3)
   const nearby=1/(1+((xHorse-grip.x)**2+(zHorse-grip.z)**2)/625)
   const amplitude=.09+.46*burst+nearby*(.116+.158*lift)+.24*reaction
   const swing=.16+amplitude*Math.sin(t)+.069*Math.sin(.61*t+phase)
   const u=Math.cos(swing),v=Math.sin(swing)
   let i=start
   const place=(x:number,h:number,z:number)=>{
    const a=x*u+h*v
    p.setXYZ(i++,grip.x+c*a+s*z,grip.y+h*u-x*v,grip.z+c*z-s*a)
   }
   for(const edge of [true,false])for(const h of [-.09,.86])for(const w of [-.011,.011])
    place(edge?w:0,h,edge?0:w)
   // Integrate each strip from the staff. A travelling bend changes
   // projected width without stretching the fabric when the hand turns.
   const step=span/width,height=width===18?span*.5:.299
   for(let j=0;j<=rows;j++){
    const q=j/rows
    let a=0,h=.842-height*q,z=0
    for(let x=0;x<=width;x++){
     // Adjacent quads have separate colours but share exact positions.
     const corner=start+8+4*(x*rows+j)
     if(j<rows){
      if(x<width){i=corner;place(a,h,z)}
      if(x){i=corner-4*rows+1;place(a,h,z)}
     }
     if(j){
      if(x<width){i=corner-2;place(a,h,z)}
      if(x){i=corner-4*rows-1;place(a,h,z)}
     }
     const f=(x+.5)/width,lag=t-5.62*f+.55*q
     const curl=(.23+.46*f+.46*amplitude)*Math.sin(lag)+.26*Math.sin(2.12*lag+q)
     const drop=.34*f+.24*Math.sin(lag+q)+.44*amplitude*Math.cos(t-4*f)
     const forward=step*Math.cos(drop)
     a+=forward*Math.cos(curl);z+=forward*Math.sin(curl);h-=step*Math.sin(drop)
    }
   }
  }
  p.needsUpdate=true;g.computeVertexNormals()
 }
 update(0,0)
 g.computeBoundingSphere();g.boundingSphere!.radius+=2
 return (s:Float32Array)=>{
  let age=Infinity,point
  if(course)for(let j=0;j<course.g.length;j++){
   const hit=Math.abs(s[64+j]),dt=(s[0]-hit)/120
   if(hit>0&&dt>=0&&dt<age&&dt<2.7){age=dt;point=course.g[j].p}
  }
  update(s[0]/120,Math.min(1,s[17]),age,point,s[1],-s[2])
 }
}
