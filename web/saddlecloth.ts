import {ramp} from './grip'
import * as T from 'three'
import {canvasTexture,mesh,mix,curve,oval} from './mesh'
import {blanket} from './equipment'

// The binding, inset thread and badge use the same surface as the
// quilt. Mirror the cutting pattern, never the printed competition ID.
const rows=[
 [1.215,.363,-.25,.163],[1.22,.37,-.286,.192],
 [1.233,.375,-.315,.22],[1.254,.377,-.336,.234],
 [1.289,.375,-.348,.247],[1.35,.363,-.353,.26],
 [1.418,.344,-.36,.279],[1.47,.324,-.365,.292],
 [1.511,.294,-.367,.308],[1.549,.249,-.367,.319],
 [1.577,.198,-.362,.324],[1.6,.14,-.355,.321],
 [1.614,.079,-.344,.311],[1.62,0,-.331,.303]]
export function clothShape(side:number,low:boolean){
 const p=[],uv=[],idx=[],n=low?12:32
 for(let i=0;i<rows.length;i++){
  const [y,z,left,right]=rows[i]
  for(let j=0;j<=n;j++){
   const u=j/n,x=mix(left,right,u)
   const bend=Math.min(1,z/.18)
   const arch=bend*(.01*Math.cos(4*(u-.5))-.014*(u-.48)**2)
   p.push(x,y,side*(z+arch))
   uv.push(.5+side*x/.8,(y-1.2)/.45)
   const k=i*(n+1)+j
   if(i&&j){
    if(side>0)idx.push(k-n-2,k-n-1,k,k,k-1,k-n-2)
    else idx.push(k-n-2,k-1,k,k,k-n-1,k-n-2)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}

// Keep the spine, saddle tree and forward edge fixed. The bottom
// follows the breathing barrel. The free rear corner curls outward
// as the pad unloads and settles back against the flank on landing.
export function drape(g:T.BufferGeometry){
 const p=g.getAttribute('position') as T.BufferAttribute
 const rest=p.array.slice(),weight=new Float32Array(3*p.count)
 p.setUsage(T.DynamicDrawUsage)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const free=1-ramp(x,-.28,.064),edge=1-ramp(y,1.23,1.47)
  const bottom=1-ramp(y,1.22,1.345)
  const rear=(1-ramp(x,-.335,-.136))*edge
  weight[3*i]=bottom*(1-ramp(x,.065,.19))*Math.exp(-(((x+.05)/.53)**2+((y-1.16)/.38)**2))
  weight[3*i+1]=rear
  weight[3*i+2]=free*edge
 }
 return (breath:number,release:number,swing:number)=>{
  for(let i=0;i<p.count;i++){
   const k=3*i,z=rest[k+2],side=Math.sign(z)
   const b=weight[k]*breath
   const lift=weight[k+1]*(release+.24*side*swing)
   const ripple=weight[k+2]*Math.sin(71*rest[k]+22*rest[k+1]+.55*swing)
   p.setXYZ(i,rest[k]-.004*lift,rest[k+1]-.003*b+.009*lift,
    z+.019*b*z+side*(.017*lift+.0024*ripple+.002*weight[k+2]))
  }
  p.needsUpdate=true
  g.computeVertexNormals()
 }
}

export function saddlecloth(root:T.Group,silk:T.Material,number:number|undefined,low:boolean,colours=false){
 const panels:ReturnType<typeof drape>[]=[]
 for(const side of [-1,1]){
  const map=canvasTexture(low?512:1024,low?288:576,c=>{
   c.scale(low?.64:1.28,low?.64:1.28);c.translate(400,0)
   // Ten millimetres of binding, a narrow gold cord and inset
   // backstitch around the competition pad.
   const team='#'+(silk as T.MeshStandardMaterial).color.getHexString()
   c.fillStyle=colours?team:'#f6f2e1'
   c.fillRect(-400,0,800,450)
   c.save()
   c.translate(0,300)
   c.rotate(Math.PI/4)
   const step=50/Math.SQRT2
   for(let j=0;j<2;j++){
    c.rotate(Math.PI/2)
    c.beginPath()
    for(let n=-16;n<=16;n++){
     c.moveTo(n*step,-600);c.lineTo(n*step,600)
    }
    c.strokeStyle='rgba(28,18,12,.25)';c.lineWidth=2.1;c.stroke()
    c.setLineDash([2.8,2.1]);c.strokeStyle='rgba(255,249,225,.32)';c.lineWidth=.95;c.stroke()
    c.setLineDash([])
   }
   c.restore()
   c.beginPath()
   for(const [y,,x] of rows)c.lineTo(side*1000*x,1650-1000*y)
   for(const [y,,,x] of rows.slice().reverse())c.lineTo(side*1000*x,1650-1000*y)
   c.closePath();c.lineJoin='round'
   for(const [width,color] of [[46,'#b49a66'],[40,'#fffaf0'],[32,colours?'#bb9754':team],[25,team]] as const){
    c.lineWidth=width;c.strokeStyle=color;c.stroke()
   }
   if(number!==undefined){
    c.translate(-side*214,315)
    c.beginPath();c.ellipse(0,0,81,49,0,0,2*Math.PI)
    c.fillStyle='#fcfbf6';c.fill()
    c.lineWidth=5;c.strokeStyle='#202a3f';c.stroke()
    c.fillStyle='#101728';c.font='bold 67px sans-serif';c.textAlign='center';c.fillText(String(number),0,24)
   }
  })
  const mat=blanket(map,low)
  mat.name=side>0?'Offside saddlecloth':'Nearside saddlecloth'
  const geo=clothShape(side,low)
  mesh(root,geo,mat)
  panels.push(drape(geo))
 }
 return (breath:number,release:number,swing:number)=>{
  for(const draw of panels)draw(breath,release,swing)
 }
}

// One continuous hide over the foam knee roll. Sample by distance
// from the leading edge to keep the stitching and the roll parallel.
export function flap(tack:T.Group,side:number,hide:T.Material,low:boolean){
 const p=[],uv=[],idx=[],colors:number[]=[],n=low?16:52,m=low?15:48
 // Rear, front, offset of roll from front, width and height of foam.
 const pattern=[
  [.035,.162,.044,.05,0],[-.011,.221,.047,.055,.002],
  [-.033,.253,.049,.060,.011],[-.059,.272,.054,.064,.025],
  [-.089,.282,.064,.069,.032],[-.133,.284,.073,.077,.036],
  [-.181,.282,.079,.082,.032],[-.233,.279,.070,.082,.020],
  [-.266,.269,.064,.078,.012],[-.277,.243,.063,.075,.004],
  [-.266,.213,.062,.066,0]]
 const sections=pattern.map((row,i)=>[...rows[i+3],...row])
 const tint=new T.Color()
 const rear:number[][]=[],front:number[][]=[],inside:number[][]=[],top:number[][]=[]
 let arc=0,lastY=0,lastZ=0
 for(let i=0;i<=m;i++){
  const t=10*i/m,j=Math.min(9,Math.floor(t)),f=t-j
  const values=sections[j].map((a,k)=>{
   const b=sections[j+1][k]
   const u=j?(b-sections[j-1][k])*.5:b-a
   const v=j<9?(sections[j+2][k]-a)*.5:b-a
   return a+f*(u+f*(3*(b-a)-2*u-v+f*(2*(a-b)+u+v)))
  })
  const [y,z,left,right,a,b,centre,radius,h]=values
  if(i)arc+=Math.hypot(y-lastY,z-lastZ)
  lastY=y;lastZ=z
  const angle=Math.atan2(Math.max(0,y-1.305),z*.6)
  const ny=Math.sin(angle),nz=Math.cos(angle)
  function surface(x:number,depth=0){
   const u=(x-left)/(right-left)
   const arch=Math.min(1,z/.18)*(.01*Math.cos(4*(u-.5))-.014*(u-.48)**2)
   const roll=Math.max(0,1-((b-x-centre)/radius)**2)
   const lift=.012+depth+.005*Math.sin(Math.PI*(x-a)/(b-a))+h*roll**2
   return [x,y+ny*lift,side*(z+arch+nz*lift)]
  }
  rear.push(surface(a,-.004))
  front.push(surface(b,-.004))
  inside.push(surface(a+.009,.0004))
  if(t>.93&&t<8.8)top.push(surface(Math.max(a+.02,b-centre-radius-.004),.0003))
  if(i===Math.round(m*.68)&&!low){
   const [x,y,z]=surface(a+.022,.002)
   oval(tack,0xb68b51,x,y,z,.008,.007,.005)
  }
  for(let l=0;l<=n;l++){
   const x=mix(a,b,l/n),gap=Math.min(x-a,b-x,arc)
   const [X,Y,Z]=surface(x)
   p.push(X,Y,Z);uv.push(X*7.5,arc*7.5)
   const piping=Math.exp(-((gap/.008)**2))
   const seam=Math.exp(-(((b-x-centre-radius)/.009)**2))*Math.min(1,h/.012)
   tint.setHex(0x321d14).multiplyScalar(1-.42*piping-.28*seam).toArray(colors,colors.length)
   const k=i*(n+1)+l
   if(i&&l){
    if(side>0)idx.push(k-n-2,k-n-1,k,k,k-1,k-n-2)
    else idx.push(k-n-2,k-1,k,k,k-n-1,k-n-2)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(idx);g.computeVertexNormals()
 mesh(tack,g,hide)
 // Round the two bottom corners in the binding. A single sweep
 // avoids an open tube at the junction of the three edges.
 const bottom=Array.from({length:9},(_,i)=>rear[0].map((x,k)=>mix(x,front[0][k],(i+1)/10)))
 curve(tack,0x281610,[...rear.reverse(),...bottom,...front],.0054,92,7)
 if(!low){
  curve(tack,0x795238,inside,.001,48,4)
  curve(tack,0x66452e,top,.001,48,4)
 }
}

// Sky visibility sampled on the bare sculpt misses both
// the pad and the tail. Estimate the extra shelter in the rest pose.
// The bottom of the quilt moves with the ribs and has a looser falloff.
function padLoss(x:number,y:number,z:number){
 let square=Infinity
 for(let i=1;i<rows.length;i++){
  const [a,b,l,r]=rows[i-1],[c,d,u,v]=rows[i]
  const dy=c-a,dz=d-b
  const f=Math.min(1,Math.max(0,((y-a)*dy+(z-b)*dz)/(dy*dy+dz*dz)))
  const gap=Math.max(0,mix(l,u,f)-x,x-mix(r,v,f))
  const dist=(a+dy*f-y)**2+(b+dz*f-z)**2+gap*gap
  square=Math.min(square,dist)
 }
 return (.46+.31*ramp(y,1.22,1.48))*Math.exp(-square/.0031)
}

// Change only the indirect light and hair scattering. Keep a live
// highlight on the gluteals when the sun reaches under the tail.
export function shelterCoat(g:T.BufferGeometry){
 const {position:p,_hide:hide}=g.attributes
 for(let i=0;i<p.count;i++){
  const y=p.getY(i)
  if(y<1.04)continue
  const x=p.getX(i),z=Math.abs(p.getZ(i))
  let loss=0
  if(x<-.75&&z<.28){
   const anchor=ramp(-x,.75,.915)*ramp(y,1.04,1.42)
   const radius=.094+.047*ramp(1.49-y,0,.27)
   const drop=Math.max(0,y-1.481)
   loss=.85*anchor*Math.exp(-((z/radius)**2+(drop/.073)**2))
  }else if(x>-.55&&x<.51&&y>1.05&&y<1.8)loss=padLoss(x,y,z)
  if(loss>0)hide.setX(i,hide.getX(i)*(1-loss))
 }
}
