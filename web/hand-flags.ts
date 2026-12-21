import {printFlag} from './home-colours'
import {stops} from '../content/circuit'
import * as T from 'three'
import {response,type Bay} from './terrace'
import type {Course} from '../content/courses'

// The flag, its staff and the banner use independent quads with a
// single diagonal. Only that diagonal shares normals. Keep the same
// Float32 rounding as the two indexed triangles in computeVertexNormals.
function shadeQuads(p:Float32Array,n:Float32Array){
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3()
 const left=new T.Vector3(),right=new T.Vector3(),edge=new T.Vector3(),middle=new T.Vector3()
 for(let k=0;k<p.length;k+=12){
  a.fromArray(p,k);b.fromArray(p,k+3);c.fromArray(p,k+6);d.fromArray(p,k+9)
  left.subVectors(c,b).cross(edge.subVectors(a,b))
  right.subVectors(c,d).cross(edge.subVectors(b,d))
  left.toArray(n,k)
  middle.fromArray(n,k).add(right).toArray(n,k+3)
  right.toArray(n,k+9)
  left.fromArray(n,k).normalize().toArray(n,k)
  middle.fromArray(n,k+3).normalize()
  middle.toArray(n,k+3);middle.toArray(n,k+6)
  right.fromArray(n,k+9).normalize().toArray(n,k+9)
 }
}

const blue=0x1663b7,white=0xfffbf1
const stripes=[[0x141626,0xd11920,0xffc61a],[0xb71d38,white,0x194894]]
// A positive v runs down from the top. The Greek canton spans five stripes.
function dye(team:number,x:number,y:number){
 if(team===4)return x===3||y===3?white:0xd91a36
 if(team===3)return x<6?0x00975a:x<12?white:0xff7627
 if(team===2)return x<5&&y<5?(x===2||y===2?white:blue):(y%2?white:blue)
 return stripes[team][y]
}
// Use a printed surface so the diagonals and curved band can cross
// folds freely. Keep one white corner for all the vertex-dyed flags.
function brazil(){
 const width=320,height=224,pixels=new Uint8Array(width*height*4)
 // Small bright points in the globe, including the Southern Cross.
 const stars=[
  [124,97],[131,113],[137,108],[130,125],[127,118],[119,121],[135,131],
  [144,121],[148,116],[151,112],[165,96],[164,104],[160,118],[154,122],
  [165,122],[162,125],[160,129],[160,145],[177,121],[181,127],[185,122],
  [190,119],[188,128],[182,133],[176,135],[171,134],[172,129]
 ]
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const u=(x+.5)/width-.5,v=(y+.5)/width-.35
  let ink=0x009352
  if(x<8&&y<8)ink=0xffffff
  else if(Math.abs(u)/.415+Math.abs(v)/.265<=1){
   ink=0xffd331
   if(u*u+v*v<=.175**2){
    const band=Math.abs(v+.031-.28*u-.94*u*u)
    ink=band<.012||stars.some(([a,b])=>(x-a)**2+(y-b)**2<=1)?white:0x173687
   }
  }
  const k=(y*width+x)*4
  pixels[k]=ink>>16;pixels[k+1]=ink>>8;pixels[k+2]=ink;pixels[k+3]=255
 }
 return printed(pixels,width,height)
}
function home(scene:string){
 const pixels=new Uint8Array(192*96*4).fill(255),ink=new Uint8Array(160*96*4)
 printFlag(scene,ink,160,96)
 // Keep the white sample for staff and visiting colours outside the
 // printable area. Extend the hoist into the margin for mipmaps.
 for(let y=0;y<96;y++){
  const row=ink.subarray(y*640,y*640+640)
  pixels.set(row,(192*y+32)*4)
  for(let x=16;x<32;x++)pixels.set(row.subarray(0,4),(192*y+x)*4)
 }
 return printed(pixels,192,96)
}
function printed(pixels:Uint8Array,width:number,height:number){
 const print=new T.DataTexture(pixels,width,height)
 print.colorSpace=T.SRGBColorSpace
 print.magFilter=T.LinearFilter;print.minFilter=T.LinearMipmapLinearFilter
 print.generateMipmaps=true;print.needsUpdate=true
 return print
}
export function handFlags(sc:T.Scene,bays:Bay[],course?:Course){
 const colors:number[]=[],tri:number[]=[],rgb=new T.Color()
 const scene=stops[course?.circuit?.site??0].scene
 const fans=bays.flatMap(b=>b.people).flatMap(({team,grip,yaw,phase,shade})=>{
  if(team===undefined||!grip)return []
  const local=team===5
  const width=team===4?9:team===3?18:14,rows=local?5:team===4?7:team===2?9:team===3?6:3,start=colors.length/3
  const quad=(col:number)=>{
   const k=colors.length/3
   rgb.set(col).multiplyScalar(.24+.95*shade)
   for(let j=0;j<4;j++)colors.push(rgb.r,rgb.g,rgb.b)
   tri.push(k,k+1,k+2,k+1,k+3,k+2)
  }
  quad(0xe6cf96);quad(0xdfc99c)
  for(let x=0;x<width;x++)for(let y=0;y<rows;y++)quad(local?0xffffff:dye(team,x,y))
  const span=team===4?.388:team===3?.755+.126*Math.sin(phase*3):.464
  const height=local?(scene==='hall'?.36:scene==='harbour'?.345:scene==='crescent'?.201:.271):
   width===9?span*7/9:width===18?span*.5:.299
  return [{span:local&&scene==='hall'?.36:span,height,local,width,rows,start,grip,phase,s:Math.sin(yaw),c:Math.cos(yaw)}]
 })
 // Reserve one grid in the same draw for each pair of supporters.
 // Danish proportions are 37 × 28. Three cells per Swedish unit put
 // the seams exactly at 5/16, 7/16 across and 4/10, 6/10 down.
 const banners=bays.flatMap(({people,raise})=>{
  const left=people.find(p=>p.corner===-1),right=people.find(p=>p.corner===1)
  if(!left?.grip||!right?.grip)return []
  const start=colors.length/3,a=left.grip,b=right.grip
  const visiting=!!left.brazil,swedish=!!left.sweden
  const width=swedish?48:37,rows=swedish?30:28
  const span=a.distanceTo(b),depth=span*(visiting?.7:rows/width)
  const centre=a.clone().lerp(b,.5)
  const s=Math.sin(left.yaw),c=Math.cos(left.yaw)
  for(let x=0;x<width;x++)for(let y=0;y<rows;y++){
   const k=colors.length/3
   if(swedish)rgb.set(x>=15&&x<21||y>=12&&y<18?0xfecc02:0x006aa7)
   else rgb.set(visiting?0xffffff:x>=12&&x<16||y>=12&&y<16?white:0xd51533)
   rgb.multiplyScalar((.28+.48*(left.shade+right.shade))*(1-.21*y/rows))
   for(let j=0;j<4;j++)colors.push(rgb.r,rgb.g,rgb.b)
   tri.push(k,k+1,k+2,k+1,k+3,k+2)
  }
  const box=new T.Box3().setFromPoints([a,b]).expandByScalar(depth+.55)
  return [{a,b,depth,s,c,start,box,visiting,swedish,centre,raise,width,rows}]
 })
 if(!fans.length&&!banners.length)return
 const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(colors.length),3)
 const normal=new T.BufferAttribute(new Float32Array(colors.length),3).setUsage(T.DynamicDrawUsage)
 g.setAttribute('normal',normal)
 g.setAttribute('position',p.setUsage(T.DynamicDrawUsage))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(tri)
 // Diffuse light transmitted through the cloth on the roofed side.
 const cloth=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 for(const {start,visiting} of banners)if(visiting){
  const uv=new T.BufferAttribute(new Float32Array(p.count*2),2)
  for(let x=0;x<37;x++)for(let y=0;y<28;y++)for(let j=0;j<4;j++)
   uv.setXY(start+4*(28*x+y)+j,(x+j%2)/37,(y+(j>>1))/28)
  g.setAttribute('uv',uv);cloth.map=brazil()
 }
 if(fans.some(f=>f.local)){
  const uv=new T.BufferAttribute(new Float32Array(p.count*2),2)
  for(const {start,width,rows,local} of fans)if(local){
   for(let x=0;x<width;x++)for(let y=0;y<rows;y++)for(let j=0;j<4;j++)
    uv.setXY(start+8+4*(rows*x+y)+j,(1+5*(x+j%2)/width)/6,(y+(j>>1))/rows)
  }
  g.setAttribute('uv',uv);cloth.map=home(scene)
 }
 const flags=new T.Mesh(g,cloth)
 // Each cloth starts on a staff fixed to the spectator's hand. Every
 // row adds at most its full arc length to the distance from that grip,
 // including during a cheer. Keep this conservative bound across poses.
 g.userData.flagRuns=fans.map(({grip,span,rows,width,start})=>{
  const reach=.87+span
  const box=new T.Box3(grip.clone().addScalar(-reach),grip.clone().addScalar(reach))
  return {box,start:start/4*6,end:(start/4+2+rows*width)*6}
 })
 for(const {start,box,width,rows} of banners)g.userData.flagRuns.push({box,start:start/4*6,end:(start/4+width*rows)*6})
 flags.userData.banners=banners.length
 flags.name='Hand flags';flags.userData.count=fans.length;sc.add(flags)
 const update=(seconds:number,lift:number,age=Infinity,point?:number[],xHorse=Infinity,zHorse=Infinity)=>{
  for(const {span,height,width,rows,start,grip,phase,s,c} of fans){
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
   const step=span/width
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
     if(x===width)break
     const f=(x+.5)/width,lag=t-5.62*f+.55*q
     const curl=(.23+.46*f+.46*amplitude)*Math.sin(lag)+.26*Math.sin(2.12*lag+q)
     const drop=.34*f+.24*Math.sin(lag+q)+.44*amplitude*Math.cos(t-4*f)
     const forward=step*Math.cos(drop)
     a+=forward*Math.cos(curl);z+=forward*Math.sin(curl);h-=step*Math.sin(drop)
    }
   }
  }
  for(const {a,b,depth,s,c,start,visiting,swedish,centre,raise,width,rows} of banners){
   // Measure the reaction from the fixed seats, before moving either
   // hand. The two supporters lift a little out of time with each other.
   const t=swedish?seconds*3.16+3.57:visiting?seconds*4.41+1.89:seconds*3.78
   let cheer=0
   if(swedish){
    const near=1/(1+((xHorse-centre.x)**2+(zHorse-centre.z)**2)/784)
    const reaction=point?response(age,Math.hypot(centre.x-point[0],centre.z+point[1]),2.71):0
    cheer=Math.min(1,.68*near*Math.max(0,lift)+reaction)
    const pulse=.117+.024*cheer
    raise?.(pulse*Math.sin(t)+.029*Math.sin(1.51*t)+.026*cheer,
            pulse*Math.sin(t-.82)+.029*Math.cos(1.67*t)+.026*cheer)
   }
   // Carry the sag across the top edge and integrate each hanging strip.
   const sway=visiting?.18*Math.sin(2.34*seconds+.51):0
   const down=Math.cos(sway),along=Math.sin(sway),step=depth/rows
   for(let x=0;x<=width;x++){
    const f=x/width,slack=4*f*(1-f)
    let h=a.y+(b.y-a.y)*f-slack*(swedish?.084+.024*Math.cos(t):.102+.036*Math.sin(t))
    let z=slack*(swedish?.034+.015*Math.cos(t-4*f):.117+.043*Math.cos(t-8*f))
    let u=a.x+(b.x-a.x)*f,v=a.z+(b.z-a.z)*f
    const bow=z,offset=(u-centre.x)*s+(v-centre.z)*c
    let sweep=0
    for(let y=0;y<=rows;y++){
     const k=start+4*(rows*x+y),X=u+s*z,Z=v+c*z
     if(y<rows){
      if(x<width)p.setXYZ(k,X,h,Z)
      if(x)p.setXYZ(k-4*rows+1,X,h,Z)
     }
     if(y){
      if(x<width)p.setXYZ(k-2,X,h,Z)
      if(x)p.setXYZ(k-4*rows-1,X,h,Z)
     }
     if(y===rows)break
     if(swedish){
      // A raised wrist pulls in the upper pleats. Below them a broad
      // travelling wave carries finer diagonal creases toward the hem.
      // Aim back into the gap between rows as the grip influence falls.
      const q=(y+1)/rows,hold=(1-q)**4
      const ridge=.029*Math.sin(19*f+2.5*q-.73*t+.8*Math.sin(4*f-4*q))
      const pleat=.012*Math.sin(43*f-5*q+.61*t)
      const billow=.048+.027*Math.sin(t-4.34*q+1.13*f)+ridge+pleat
      // Roll over the fingers immediately below each grip.
      const dz=hold*(bow+.21*q*hold)+(1-hold)*(billow-offset)-z
      // Draw in the free sides slightly as the folds deepen.
      const tail=(.126+.044*cheer)*Math.sin(.774*t-2.16*q+.25*f)
      const dx=q*(tail+.027*Math.sin(1.9*t-2.3*q+2.1*f)+.064*(.5-f))-sweep
      const scale=step/Math.sqrt(step*step+dx*dx+dz*dz)
      sweep+=scale*dx;u+=scale*dx*c;v-=scale*dx*s
      z+=scale*dz;h-=scale*step
      continue
     }
     const q=y/rows,roll=.14+.23*Math.sin(t-4*q-8*f)+.19*Math.sin(25*f-1.7*q+.45*t)
     // Let the free hem swing along the row. Preserve the strip
     // length and the two fixed grips throughout the gesture.
     const drift=step*Math.cos(roll)
     h-=drift*down
     if(visiting){u+=drift*c*along;v-=drift*s*along}
     z+=step*Math.sin(roll)
    }
   }
  }
  shadeQuads(p.array as Float32Array,normal.array as Float32Array)
  p.needsUpdate=true;normal.needsUpdate=true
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
