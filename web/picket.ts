import {rand} from './mesh'

// Small timber tubs among the open flower beds in Athens. Keep the trunk
// and crown together so Trackside can omit both above the rosettes.
type Corner=[x:number,y:number,z:number,color:number,b:number]
export function tub(vertex:(...vertex:Corner)=>number,ix:number[],low:boolean,
 leaf:(...vertex:[...Corner,cell:number,u:number,v:number])=>number){
 const trunk:number[]=[],far:number[]=[]
 const r=rand(5012),tau=2*Math.PI
 function radial(a:number,d:number,y:number,w:number,col:number,b:number){
  const x=Math.cos(a),z=Math.sin(a)
  return vertex(x*d-z*w,y,z*d+x*w,col,b)
 }
 // Cut adjacent boards to the same joint line, with a narrow reveal
 // at both radii. Let the widths vary without opening up the seams.
 const boards=40,paint=0xf0f2ed
 function joint(i:number){
  const t=i*tau/boards
  return t+.014*Math.sin(17*t)+.009*Math.cos(7*t)
 }
 for(let i=0;i<boards;i++){
  const a=joint(i)+.002,b=joint(i+1)-.002
  const h=.246+.008*r()+.004*Math.sin(4*a),light=.87+.13*r()
  const heel=light*(.59+.066*Math.cos(9*a))
  const n=radial(a,.747,-.004,0,0xdcd9c6,heel)
  radial(b,.747,-.004,0,0xdcd9c6,heel)
  radial(b,.754,h,0,paint,light)
  radial(a,.754,h,0,paint,light)
  radial(a,.72,h,0,paint,light*1.12)
  radial(b,.72,h,0,paint,light*1.12)
  for(const faces of [ix,far])faces.push(n,n+3,n+2,n+2,n+1,n,n+3,n+4,n+5,n+5,n+2,n+3)
  if(!low)for(const s of [-1,1]){
   const edge=s<0?a:b,q=radial(edge,.747,-.004,0,paint,.39)
   radial(edge,.754,h,0,paint,.66)
   radial(edge,.72,h,0,paint,.55)
   radial(edge,.72,-.004,0,paint,.32)
   if(s<0)ix.push(q,q+2,q+1,q,q+3,q+2)
   else ix.push(q,q+1,q+2,q,q+2,q+3)
  }
 }
 const start=ix.length
 // Duplicate the inner ring where the trunk meets the soil so the
 // trunk can be omitted without leaving a hole in the bed.
 const profile=[[.729,.002],[.723,.218],[.64,.26],[.29,.31],[.105,.29],[.001,.31],[.105,.29],[.078,1.015]]
 const sides=24
 for(const [j,[radius,y]] of profile.entries())for(let i=0;i<=sides;i++){
  const n=radial(tau*i/sides,radius,y,0,j<4?0x253515:0x68503b,.62+.16*r())
  if(!i||!j||j===6)continue
  const faces=j===7?trunk:ix
  faces.push(n-sides-2,n-1,n,n,n-sides-1,n-sides-2)
 }
 far.push(...ix.slice(start))
 // A ring of cut leaf bases marks each season's growth.
 const rows=low?7:11
 for(let i=0;i<rows;i++)for(let j=0;j<7;j++){
  const a=(j+i*.47+.11*r())*tau/7,y=.37+.56*i/(rows-1)
  const d=.109-.019*i/rows,b=.65+.6*r(),bark=0x885f3d
  const n=radial(a,d,y-.065,0,bark,.39*b)
  radial(a,d,y,-.057,bark,.76*b)
  radial(a,d,y,.057,bark,.97*b)
  radial(a,d+.018+.027*r(),y+.036,0,0xd6ad75,b)
  radial(a,d-.024,y+.064,0,bark,.33)
  trunk.push(n,n+3,n+1,n,n+2,n+3,n+1,n+3,n+4,n+4,n+3,n+2)
 }
 // Grow the trailing rosettes in clumps. Only curl the tips down
 // once they project beyond the painted boards.
 const count=low?155:320
 for(let i=0;i<count;i++){
  const a=i*2.4,t=Math.sqrt(r()),d=.14+.51*t
  const clump=.5+.5*Math.sin(5*a+1.13*Math.sin(3*a))
  const h=.495-.15*t*t+.095*r()+.037*clump,w=.032+.052*r()
  const u=.064+.147*r()+(.059+.045*t*t)*clump
  const drift=.129*(r()-.5),green=[0x396027,0x8ba441,0x598629,0x92ae53][i%4]
  const over=Math.min(1,Math.max(0,(d+u-.761)/.103))
  const fall=.08*t**3+(.095+.112*clump)*over
  // Carry each serrated leaf over the lip, keeping the centre of
  // the arch and the wind shelter at the base of the trunk.
  const dx=Math.cos(a),dz=Math.sin(a)
  for(let j=0;j<3;j++)for(const side of [-1,1]){
   const t=j/2,s=d+u*t,q=drift*t*t+side*w
   const level=(j===0?.228:j===1?h-.018:h-fall)+.013*side
   const n=leaf(s*dx-q*dz,level,s*dz+q*dx,green,.47+.85*t+.23*clump+.106*side,
    12+i%2,side,j-1)
   if(j&&side>0){
    ix.push(n-3,n-2,n-1,n-1,n-2,n)
    if(i%6===Math.floor(i/6)%6)far.push(n-3,n-2,n-1,n-1,n-2,n)
   }
  }
 }
 return {far,trunk}
}
