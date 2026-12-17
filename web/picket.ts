import {rand} from './mesh'

// Small timber tubs among the open flower beds in Athens. Keep the trunk
// and crown together so Trackside can omit both above the rosettes.
export function tub(vertex:(x:number,y:number,z:number,color:number,b:number)=>number,ix:number[],low:boolean){
 const trunk:number[]=[],far:number[]=[]
 const r=rand(5012),tau=2*Math.PI
 function radial(a:number,d:number,y:number,w:number,col:number,b:number){
  const x=Math.cos(a),z=Math.sin(a)
  return vertex(x*d-z*w,y,z*d+x*w,col,b)
 }
 // A little depth at each top catches the sun even in the chase view.
 const boards=40,paint=0xf0f2ed
 for(let i=0;i<boards;i++){
  const a=i*tau/boards,h=.245+.009*r(),b=.86+.15*r()
  const n=radial(a,.745,-.004,-.055,paint,b*.58)
  radial(a,.745,-.004,.055,paint,b*.58)
  radial(a,.752,h,.055,paint,b)
  radial(a,.752,h,-.055,paint,b)
  radial(a,.718,h,-.055,paint,b)
  radial(a,.718,h,.055,paint,b)
  for(const faces of [ix,far])faces.push(n,n+3,n+2,n+2,n+1,n,n+3,n+4,n+5,n+5,n+2,n+3)
  if(!low)for(const s of [-1,1]){
   const q=radial(a,.746,0,.055*s,paint,.39)
   radial(a,.752,h,.055*s,paint,.66)
   radial(a,.718,h,.055*s,paint,.55)
   radial(a,.718,0,.055*s,paint,.32)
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
 // Rosettes with a darker centre and turned leaves over the rim.
 const count=low?155:320
 for(let i=0;i<count;i++){
  const a=i*2.4,t=Math.sqrt(r()),d=.14+.51*t
  const h=.51-.152*t*t+.106*r(),w=.027+.048*r(),u=.05+.148*r()
  const drift=.109*(r()-.5),green=[0x345322,0x729038,0x4b7022,0x819d4b][i%4]
  const n=radial(a,d,.217,0,0x233710,.56)
  radial(a,d+u*.45,h-.044,-w,green,.64)
  radial(a,d+u*.45,h-.022,w,green,1.05)
  radial(a,d+u,h-.117*t**4,drift,green,1.24)
  ix.push(n,n+1,n+2,n+2,n+1,n+3)
  if(i%3===0)far.push(n,n+1,n+2,n+2,n+1,n+3)
 }
 return {far,trunk}
}
