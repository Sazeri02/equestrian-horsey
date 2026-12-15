import * as T from 'three'
import type {Gate} from '../content/courses'

type Contact={tick:number,x:number,z:number}
const clamp=(x:number)=>Math.max(0,Math.min(1,x))
// Width follows local X. Depth runs towards -Z, with the origin at
// the middle of the pool. Derive the wave field from race time, so
// replay can reconstruct the same normals in any frame order.
export function surface(geometry:T.PlaneGeometry,g:Gate){
 const {position:p,normal:n,color:c}=geometry.attributes
 const rgba=c.array.slice()
 const base=new Float32Array(p.count),taper=new Float32Array(p.count)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i)
  base[i]=p.getY(i)
  // Leave the white boards dry and the waterline fixed.
  taper[i]=clamp((g.l*.5-Math.abs(z))/.23)*clamp((g.w*.5-Math.abs(x))/.19)
 }
 for(const a of [p,n,c])(a as T.BufferAttribute).setUsage(T.DynamicDrawUsage)
 let hits:Contact[]=[],last=NaN
 function clear(){hits=[];last=NaN}
 function add(x:number,v:number,tick:number){
  const u=x-g.p[0],w=v-g.p[1],a=u*g.d[1]-w*g.d[0],b=u*g.d[0]+w*g.d[1]
  if(Math.abs(a)>g.w/2||b<0||b>g.l)return false
  const z=g.l/2-b
  if(hits.some(h=>Math.abs(h.tick-tick)<6&&Math.hypot(h.x-a,h.z-z)<.24))return false
  if(hits.length===16)hits.shift()
  hits.push({tick,x:a,z})
  last=NaN
  return true
 }
 function draw(tick:number){
  if(tick===last)return
  last=tick
  const time=tick/120
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),s=taper[i]
   // Crosswind over longer capillary bands. Use the analytic slope
   // for lighting so the highlights move between adjacent vertices.
   const a=4.7*x+11*z-5.1*time,b=8.6*x-6*z+3.7*time,d=3.4*x-17*z-6.2*time
   let y=.005*Math.sin(a)+.003*Math.sin(b)+.002*Math.sin(d)
   let dx=.0235*Math.cos(a)+.0258*Math.cos(b)+.0068*Math.cos(d)
   let dz=.055*Math.cos(a)-.018*Math.cos(b)-.034*Math.cos(d)
   let foam=0
   for(const hit of hits){
    const t=(tick-hit.tick)/120
    if(t<0||t>=1.64)continue
    const u=x-hit.x,v=z-hit.z,r=Math.sqrt(u*u+v*v+.0004)
    // Incoming ripples break up the expanding rim.
    const offset=r-.085-1.43*t+.021*Math.sin(14*u-6*t)*Math.sin(10*v+5*t)
    if(Math.abs(offset)>.68)continue
    const wave=16*offset,envelope=(1-t/1.64)**2*Math.exp(-11*offset*offset)
    const lift=.028*envelope*Math.cos(wave)
    const slope=(-.448*envelope*Math.sin(wave)-22*offset*lift)/r
    y+=lift;dx+=u*slope;dz+=v*slope
    foam+=Math.max(0,lift*14)
   }
   p.setY(i,base[i]+s*Math.max(-.041,Math.min(.066,y)))
   const inv=1/Math.sqrt(1+(dx*dx+dz*dz)*s*s)
   n.setXYZ(i,-dx*s*inv,inv,-dz*s*inv)
   const light=1+.63*s*Math.tanh(2.6*dz-1.2*dx+8*y)
   const spark=s*(.46*clamp((dz-.049)*20)**3+clamp(foam))
   c.setXYZW(i,rgba[i*4]*light+spark,rgba[i*4+1]*light+.83*spark,rgba[i*4+2]*light+.59*spark,.99)
  }
  p.needsUpdate=n.needsUpdate=c.needsUpdate=true
 }
 return {add,clear,draw}
}
