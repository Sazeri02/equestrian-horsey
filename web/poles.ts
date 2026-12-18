import * as T from 'three'
import {box,mesh,rod,V} from './mesh'

const nickel=0x9daab2,shadow=0x3a4851
// The shallow shelf is open in the direction the top rail releases.
// The front lip follows the 51 mm radius up to the retaining edge.
export function cup(p:T.Group,side:number,w:number,y:number,z:number,low:boolean,row=0){
 const x=(w+.027)*side
 box(p,shadow,x,y-.061,z+.029,.071,.018,.052)
 box(p,nickel,side*(w+.071),y-.081,z+.03,.046,.024,.058)
 // Lower rails stagger towards the approach. Return their mounting
 // tab to the same socket line as the top rail.
 if(row)box(p,nickel,side*(w+.092),y-.081,z+.03-row*.0225,.012,.024,.032+.045*row)
 if(low){
  box(p,nickel,x,y-.051,z+.052,.071,.044,.014)
  return
 }
 const path=[]
 for(const r of [.052,.067])for(let i=0;i<=8;i++){
  const a=(r===.052?i:8-i)*.165
  path.push(new T.Vector2(-r*Math.cos(a),r*Math.sin(a)))
 }
 const shape=new T.Shape(path)
 const geo=new T.ExtrudeGeometry(shape,{depth:.074,bevelEnabled:false,steps:1})
 // Extrude along local X. Shape coordinates are Y and Z.
 geo.rotateZ(Math.PI/2);geo.rotateY(Math.PI/2)
 mesh(p,geo,nickel,x-.037,y,z)
 const pin=side*(w+.045)
 rod(p,0x63727f,V(pin,y-.088,z+.042),V(pin,y-.088,z+.01),.013,.013,8)
 rod(p,0xcfd5d7,V(pin,y-.088,z+.041),V(pin,y-.088,z+.048),.01,.01,8)
}

// Symmetric paint layouts, with a single continuous round profile.
// Define half the pattern from the centre to one end, in fractions of
// half the length. Duplicate the paint boundary, never the end caps.
const patterns=[
 [.14,.42,.74,1],
 [.14,.19,.26,.59,.66,.72,.94,1],
 [.095,.29,.36,.63,.70,.9,1],
 [.205,.55,.81,1],
 [.075,.15,.44,.51,.79,.86,1],
 [.19,.26,.31,.64,.69,.76,1]
]
export function pole(p:T.Group,length:number,y:number,z:number,style:number,low:boolean,paint:(i:number)=>number,finish?:T.Material,phase=0){
 const uv:number[]=[],pos:number[]=[],normal:number[]=[],color:number[]=[],idx:number[]=[]
 const count=low?10:20,h=length/2,pigment=new T.Color()
 // Keep the original nine fields on the two-tone and night designs.
 const breaks=style<0?[1/9,3/9,5/9,7/9,1]:patterns[style%patterns.length]
 const edges=[...breaks].reverse().map(t=>-t).concat(breaks)
 function ring(x:number,tint:number,shade:number,cap=0){
  const base=pos.length/3
  // Split only the UV seam. The final corner shares the exact position
  // and normal of the first. No triangle interpolates across the wrap.
  const seam=!!finish&&!cap
  for(let i=0;i<count+Number(seam);i++){
   const a=2*Math.PI*(i%count)/count,c=Math.cos(a),s=Math.sin(a)
   if(finish)uv.push(cap?.5+.012*c:x/length+.5,phase+(cap?.5+.17*s:i/count))
   pos.push(x,.051*c,.051*s)
   normal.push(cap,cap?0:c,cap?0:s)
   const grain=.976+.018*Math.cos(7*a+x)+.013*Math.sin(9*a-2*x)
   pigment.setHex(tint).multiplyScalar(shade*grain).toArray(color,color.length)
  }
  return base
 }
 for(let j=1;j<edges.length;j++){
  const u=edges[j-1],v=edges[j],tint=paint(4+j-breaks.length)
  const left=ring(h*u,tint,u===-1?.49:1)
  const right=ring(h*v,tint,v===1?.49:1)
  for(let i=0;i<count;i++){
   const next=finish?i+1:(i+1)%count
   idx.push(left+i,left+next,right+i,right+i,left+next,right+next)
  }
 }
 for(const sign of [-1,1]){
  const base=ring(h*sign,0x8d765e,.6,sign)
  for(let i=1;i<count-1;i++){
   if(sign>0)idx.push(base,base+i,base+i+1)
   else idx.push(base,base+i+1,base+i)
  }
 }
 const g=new T.BufferGeometry()
 for(const [key,data] of Object.entries({position:pos,normal,color}))g.setAttribute(key,new T.Float32BufferAttribute(data,3))
 g.setIndex(idx);g.userData.preserveTint=true
 if(finish)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 mesh(p,g,finish??0xffffff,0,y,z)
}
