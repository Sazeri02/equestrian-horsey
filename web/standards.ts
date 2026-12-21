// Geneva. Each two-point cantilever carries a banner rod below
// the lighting bridges. All dimensions are in the stand frame.
import * as T from 'three'
import {V,box,rod,group,rand,canvasTexture,clip} from './mesh'

const {sin,cos,PI,sqrt}=Math
const height=8.04,width=3.46,top=20.22,depth=16
const aluminium=0x9ba7b0,dark=0x344252,warm=0xbba26a

export function stations(side:number){
 const n=side%2?13:9
 return Array.from({length:n},(_,i)=>(i-(n-1)/2)*9.36)
}
export function standardArms(root:T.Group,side:number){
 for(const x of stations(side)){
  const g=group(root,x,top,-depth)
  rod(g,aluminium,V(-1.966,.184),V(1.966,.184),.054,.054,8)
  for(const s of [-1,1]){
   const u=s*1.579
   box(g,dark,u,-.697,-6.678,.321,2.076,.289)
   box(g,aluminium,u,.296,-3.378,.132,.179,6.768)
   rod(g,aluminium,V(u,-1.479,-6.603),V(u,.256,-.412),.055,.062,5)
   rod(g,dark,V(u,.273,-4.522),V(u,-.967,-4.522),.044,.046,5)
   box(g,dark,u,.183,0,.181,.342,.157)
   rod(g,warm,V(s*1.946,.184),V(s*2.012,.184),.096,.094,8)
  }
  for(let j=-3;j<=3;j++){
   const u=.522*j
   box(g,aluminium,u,.088,0,.086,.222,.068)
   rod(g,warm,V(u,-.083,-.068),V(u,-.083,.068),.054,.054,8)
  }
 }
}

// White cross with arms seven sixths as long as they are wide.
// Allow for a folded hem, a double row of stitches and a reinforced head.
function bunting(low:boolean){
 const w=low?256:512,h=Math.round(w*height/width)
 const r=rand(323484)
 return canvasTexture(w,h,ctx=>{
  ctx.scale(w/width,h/height)
  ctx.fillStyle='#cf243b';ctx.fillRect(0,0,width,height)
  ctx.save()
  ctx.translate(width/2,height/2)
  const a=.708,b=a*.5,c=b+a*7/6
  ctx.beginPath()
  for(let i=0;i<4;i++){
   ctx.lineTo(-b,-b);ctx.lineTo(-b,-c);ctx.lineTo(b,-c)
   ctx.rotate(PI/2)
  }
  ctx.closePath();ctx.fillStyle='#fffcf0';ctx.fill()
  ctx.strokeStyle='#a239399e';ctx.lineWidth=.024;ctx.stroke()
  ctx.strokeStyle='#ffdfc693';ctx.setLineDash([.042,.032]);ctx.lineWidth=.011;ctx.stroke()
  ctx.restore()
  ctx.fillStyle='#83122d';ctx.fillRect(0,0,width,.186)
  for(let j=-3;j<=3;j++){
   const x=width/2+.522*j
   ctx.fillStyle='#42161c';ctx.fillRect(x-.068,.039,.136,.102)
  }
  ctx.strokeStyle='#680f235e';ctx.lineWidth=.058;ctx.strokeRect(.03,.03,width-.06,height-.06)
  ctx.setLineDash([.038,.027]);ctx.lineWidth=.011;ctx.strokeStyle='#ffe1c4a2'
  for(const d of [.048,.083])ctx.strokeRect(d,.156+d,width-2*d,height-.156-2*d)
  ctx.setTransform(1,0,0,1,0,0)
  for(let i=0;i<48000;i++){
   ctx.fillStyle=i%2?'#ffffff11':'#2d13142a'
   ctx.fillRect(r()*w,r()*h,1,1+r()*4)
  }
 })
}

// Integrate each fold across the cloth instead of offsetting a flat
// sheet. Enforce the cut lengths across and down the panel. The
// projected width narrows as the folds get deeper.
export function fabricGrid(low:boolean){
 const columns=low?14:24,rows=low?17:29
 const dx=width/columns,dy=height/rows
 const across=new Float64Array(columns+1),wave=new Float64Array(columns+1)
 const pieces=Array.from({length:4},(_,side)=>stations(side).map((x,i)=>{
  const a=side*PI/2,c=cos(a),s=sin(a),phase=1.63*i+3.27*side
  const z=-depth-(side%2?45:60)
  const fold=Array.from({length:columns+1},(_,k)=>{
   const u=k/columns,main=5.3*PI*u+phase
   return [.096*sin(main)+.024*sin(13.41*PI*u+1.79*phase),.052*cos(main),.052*sin(8.78*u+phase)]
  })
  return {x,c,s,z,phase,fold}
 })).flat()
 const n=(columns+1)*(rows+1),count=n*pieces.length
 const pos=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
 const tint=new T.BufferAttribute(new Float32Array(count*3),3)
 const uv:number[]=[],indices:number[]=[]
 for(let k=0;k<pieces.length;k++)for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
  const u=i/columns,v=j/rows
  const index=k*n+j*(columns+1)+i
  uv.push(u,1-v)
  const hem=.86+.14*clip(13*Math.min(u,1-u))
  const gain=(1.49-.37*v-.43*Math.exp(-v*32))*hem
  tint.setXYZ(index,gain,gain*.95,gain*.923)
  if(i&&j){
   const a=index-columns-2
   indices.push(a,a+columns+1,index,a,index,a+1)
  }
 }
 const geo=new T.BufferGeometry()
 const normal=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('normal',normal)
 geo.setAttribute('position',pos)
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',tint)
 geo.setIndex(indices)
 const span=6*columns*rows
 // The cloth keeps its cut width even at full excursion. Allow for
 // both the lateral sweep and the maximum depth of all fold modes.
 geo.userData.motionRuns=pieces.map(({x,z,s,c},i)=>{
  const centre=V(c*x+s*z,top-height*.5,c*z-s*x)
  const ext=V(2.01*Math.abs(c)+.76*Math.abs(s),height*.5+.14,2.01*Math.abs(s)+.76*Math.abs(c))
  return {box:new T.Box3(centre.clone().sub(ext),centre.clone().add(ext)),start:i*span,end:(i+1)*span}
 })
 let last=-1
 function pose(tick:number){
  const frame=Math.floor(tick/5)
  if(last===frame)return
  const time=frame/24
  last=frame
  let index=0
  for(const {x,z,c,s,phase,fold} of pieces){
   const flutter=sin(1.052*time+phase),roll=sin(.853*time+1.12*phase)
   for(let j=0;j<=rows;j++){
    const v=j/rows,belly=1-Math.exp(-5.6*v)
    const left=.101*flutter*v*v
    const billow=.183*roll*v*v+.089*sin(v*PI)
    const a=belly*(.9+.187*sin(4.91*v+phase)),b=belly*sin(v*4+phase+.31*flutter),f=belly*cos(2*v+phase+.44*roll)
    across[0]=0
    for(let i=0;i<=columns;i++){
     const m=fold[i]
     wave[i]=billow+a*m[0]+b*m[1]+f*m[2]
     if(i){
      const gap=wave[i]-wave[i-1]
      across[i]=across[i-1]+sqrt(dx*dx-gap*gap)
     }
    }
    for(let i=0;i<=columns;i++){
     const u=x+left+across[i]-.5*across[columns],d=z+wave[i]
     const px=c*u+s*d,pz=c*d-s*u
     const h=index-columns-1
     const py=j?pos.getY(h)-sqrt(dy*dy-(px-pos.getX(h))**2-(pz-pos.getZ(h))**2):top
     pos.setXYZ(index++,px,py,pz)
    }
   }
  }
  pos.needsUpdate=true
  // Two tangents per knot, using one-sided differences at the edges.
  // Rebuilding from the indexed faces at 24 Hz would revisit most knots
  // six times and bias the specular response to one diagonal of the weave.
  const p=pos.array,r=normal.array,stride=(columns+1)*3
  let k=0
  for(let a=0;a<pieces.length;a++)for(let j=0;j<=rows;j++){
   const up=j?stride:0,down=j===rows?0:stride
   for(let i=0;i<=columns;i++,k+=3){
    const l=i?k-3:k,h=i===columns?k:k+3
    const x=p[h]-p[l],y=p[h+1]-p[l+1],z=p[h+2]-p[l+2]
    const u=p[k-up]-p[k+down],v=p[k-up+1]-p[k+down+1],w=p[k-up+2]-p[k+down+2]
    const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
    const scale=1/sqrt(nx*nx+ny*ny+nz*nz)
    r[k]=nx*scale;r[k+1]=ny*scale;r[k+2]=nz*scale
   }
  }
  normal.needsUpdate=true
 }
 pose(0)
 geo.computeBoundingSphere();geo.boundingSphere!.radius+=.75
 return {geo,columns,rows,n,count:pieces.length,pose}
}

export function standards(sc:T.Scene,low:boolean){
 const {geo,pose}=fabricGrid(low)
 const o=new T.Mesh(geo,new T.MeshStandardMaterial({map:bunting(low),vertexColors:true,roughness:.89,side:T.DoubleSide}))
 o.name='Swiss standards'
 sc.add(o)
 return pose
}
