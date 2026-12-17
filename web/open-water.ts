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
 const uv=geometry.attributes.uv as T.BufferAttribute
 uv.setUsage(T.DynamicDrawUsage)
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
   // Project onto a liner about 14 cm beneath the moving surface.
   // A broad swell advects the smaller ripples against the crosswind.
   uv.setXY(i,(x+.17*dx+.052*Math.sin(b*.37-time)+.034*Math.cos(.24*d)+.032*time)/1.84,
    (z+.17*dz+.036*Math.cos(a*.29+time)-.039*time)/.97)
   const light=1+.63*s*Math.tanh(2.6*dz-1.2*dx+8*y)
   const spark=s*(.46*clamp((dz-.049)*20)**3+clamp(foam))
   c.setXYZW(i,rgba[i*4]*light+spark,rgba[i*4+1]*light+.83*spark,rgba[i*4+2]*light+.59*spark,.99)
  }
  uv.needsUpdate=p.needsUpdate=n.needsUpdate=c.needsUpdate=true
 }
 return {add,clear,draw}
}

// Focus refracted sunlight on the shallow blue liner. Accumulate a
// periodic field of rays onto a lower resolution grid so a moving
// highlight has width and does not break up in the distance.
let liner:Uint8Array<ArrayBuffer>|undefined
function focusRays(size:number){
 const energy=new Float32Array(size*size),samples=size*3
 const tau=2*Math.PI
 // Interfere ripples of different directions, frequencies and phases.
 // Use integer frequencies to keep the tile periodic on both axes.
 const waves=[[4,7,.62],[8,-4,.78],[1,11,.39],[13,2,.24],[6,4,.44],[3,-7,.61],[13,-7,.21],[6,13,.25],[7,-9,.32],[2,4,.73]]
 const sine=waves.map((_,k)=>Float32Array.from({length:samples},(_,n)=>Math.sin(tau*n/samples+3.74*k)))
 const index=new Int32Array(waves.length)
 for(let j=0;j<samples;j++)for(let i=0;i<samples;i++){
  let px=(i+.5)/3,py=(j+.5)/3
  for(let w=0;w<waves.length;w++){
   const a=waves[w]
   const f=sine[w][index[w]]*a[2]*.0021*size
   px+=a[0]*f;py+=a[1]*f
   index[w]+=a[0]
   if(index[w]>=samples)index[w]-=samples
   if(i===samples-1)index[w]=(index[w]+a[1]+samples)%samples
  }
  const k=Math.floor(px),l=Math.floor(py),s=px-k,t=py-l
  const x0=(k+size)%size,x1=(x0+1)%size,y0=(l+size)%size,y1=(y0+1)%size
  energy[y0*size+x0]+=(1-s)*(1-t)
  energy[y0*size+x1]+=s*(1-t)
  energy[y1*size+x0]+=(1-s)*t
  energy[y1*size+x1]+=s*t
 }
 const pixels=new Uint8Array(energy.length*4)
 for(let i=0;i<energy.length;i++){
  const gain=1-Math.exp(-energy[i]/16)
  pixels[4*i]=107+94*gain;pixels[4*i+1]=122+73*gain
  pixels[4*i+2]=163+47*gain;pixels[4*i+3]=255
 }
 return pixels
}
export function caustics(){
 const size=128
 liner??=focusRays(size)
 const texture=new T.DataTexture(liner,size,size)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter
 texture.generateMipmaps=true;texture.anisotropy=4;texture.needsUpdate=true
 return texture
}
