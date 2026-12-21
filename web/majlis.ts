// Doha. Deep, pointed reveals across the viewing gallery, with an
// open bronze screen between the masonry and the curved eaves.
import * as T from 'three'
import {V,box,mesh,group,canvasTexture} from './mesh'
import {pearlPoint} from './pearl'
import {pane} from './glazing'

const {PI,sin,cos,sqrt}=Math
const limestone=0xe4c9a4,sand=0xc79b6d,bronze=0x74412c,brass=0xdcb373

// Draw the repeat including neighbouring tiles so all four selvedges
// continue through the mip chain. The spaces between strips are open.
function lattice(){
 const map=canvasTexture(512,512,ctx=>{
  ctx.fillStyle='#a8784903'
  ctx.fillRect(0,0,512,512)
  ctx.scale(512,512)
  ctx.lineJoin='round'
  ctx.beginPath()
  for(let x=-.5;x<2;x++)for(let y=-.5;y<2;y++){
   for(let i=0;i<8;i++){
    const a=i*PI/4,b=a+PI/8,c=a-PI/8
    ctx.moveTo(x+.165*cos(a),y+.165*sin(a))
    ctx.lineTo(x+.244*cos(c),y+.244*sin(c))
    ctx.moveTo(x+.244*cos(c),y+.244*sin(c))
    ctx.lineTo(x+.362*cos(a),y+.362*sin(a))
    ctx.lineTo(x+.244*cos(b),y+.244*sin(b))
    ctx.lineTo(x+.46*cos(b),y+.46*sin(b))
    ctx.lineTo(x+.57*cos(a),y+.57*sin(a))
    ctx.moveTo(x+.46*cos(b),y+.46*sin(b))
    ctx.lineTo(x+.57*cos(a+PI/4),y+.57*sin(a+PI/4))
   }
   for(const j of [-1,1])for(const k of [-1,1]){
    ctx.moveTo(x+j*.402,y+k*.402)
    ctx.lineTo(x+j*.5,y+k*.5)
   }
   ctx.moveTo(x+.165,y)
   for(let j=1;j<=16;j++){
    const a=PI*j/8,r=j%2?.103:.165
    ctx.lineTo(x+r*cos(a),y+r*sin(a))
   }
   ctx.closePath()
  }
  for(const [w,col] of [[.052,'#371d17'],[.041,'#e7bc82'],[.027,'#8b5531']] as const){
   ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke()
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 return map
}

// The variable head follows the actual shell instead of stepping up at
// each bay. UVs are in metres, never stretched to the height of a panel.
export function screens(){
 const p:number[]=[],uv:number[]=[],indices:number[]=[]
 function add(g:T.Group,t:number,w:number,width:number){
  g.updateWorldMatrix(true,false)
  for(let k=0;k<=6;k++){
   const x=(k/6-.5)*width
   const top=pearlPoint(w,t+k/6,21.85).y-.23
   const l=p.length/3
   for(const y of [14.23,top]){
    const a=V(x,y,-.16).applyMatrix4(g.matrixWorld)
    p.push(a.x,a.y,a.z)
    uv.push(k/3,(y-14.23)/2.72)
   }
   if(k)indices.push(l-2,l,l+1,l+1,l-1,l-2)
  }
 }
 function finish(sc:T.Scene){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  const panels=mesh(sc,geo,new T.MeshBasicMaterial({map:lattice(),transparent:true,depthWrite:false}))
  // Use filtered coverage even when a metal strip projects to
  // less than one pixel. The opaque backing already writes depth.
  panels.renderOrder=-1
  panels.castShadow=panels.receiveShadow=false
  panels.name='Doha bronze screens'
 }
 return {add,finish}
}

function arch(g:T.Group,light:T.Group,w:number){
 const p:number[]=[],rgb:number[]=[],idx:number[]=[]
 const base=11.16,steps=24
 // From the soffit to the outer fillet and triangular spandrels.
 const bands=[
  [2,-.52,0,0x523426],[2,.065,0,bronze],[2.07,.13,.068,brass],
  [2.21,.125,.208,limestone],[2.29,.17,.28,brass],
  [2.31,.03,.31,sand],[w/2,.03,0,limestone]
 ]
 const n=bands.length
 const tone=new T.Color()
 for(let i=0;i<=steps;i++){
  const a=(2*i/steps-1)*PI/2,u=sin(a)
  const rise=2.46*cos(a)*sqrt((1+.38*Math.abs(u))/(1+Math.abs(u)))
  for(let j=0;j<n;j++){
   const [radius,z,offset,col]=bands[j]
   const y=j===n-1?14.21:base+rise*(1+offset/2.46)
   p.push(u*radius,y,z)
   tone.setHex(col).multiplyScalar(.84+.38*cos(a))
   rgb.push(tone.r,tone.g,tone.b)
   const k=i*n+j
   if(j&&i)idx.push(k-n-1,k-1,k,k,k-n,k-n-1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(idx)
 geo.computeVertexNormals()
 geo.userData.preserveTint=true
 mesh(g,geo,limestone).name='Pointed reveal'
 for(const side of [-1,1]){
  const width=w/2-2
  box(g,sand,side*(2+width/2),10.78,-.245,width,.82,.56)
  box(g,limestone,side*2.155,10.79,.07,.31,.81,.14)
  box(g,brass,side*2.18,11.12,.082,.49,.15,.31)
  box(g,limestone,side*2.18,10.41,.09,.47,.12,.27)
 }
 box(g,bronze,0,10.27,.11,w,.18,.48)
 box(g,limestone,0,10.13,.12,w,.21,.41)
 box(g,brass,0,14.2,.06,w,.16,.28)
 box(light,0xffda8d,0,14.085,.067,w-.29,.052,.181)
}

// A concealed wash behind the fretwork, strongest beside the sill.
function backlight(light:T.Group,t:number,w:number,width:number){
 const p:number[]=[],rgb:number[]=[],idx:number[]=[]
 for(let i=0;i<=6;i++){
  const top=pearlPoint(w,t+i/6,21.85).y-.26
  for(let j=0;j<=4;j++){
   const v=j/4,h=(top-14.2)*v,u=i/6
   const wash=.098+1.15*Math.exp(-1.49*h)+.45*v**6
   const k=wash*(.53+.58*sin(u*PI))
   p.push((u-.5)*width,14.2+h,-.63)
   rgb.push(k,k*.57,k*.235)
   const l=i*5+j
   if(i&&j)idx.push(l-6,l-1,l,l,l-5,l-6)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(idx)
 geo.computeVertexNormals()
 geo.userData.preserveTint=true
 mesh(light,geo,0xffffff)
}

export function majlis(wall:T.Group,glow:T.Group,w:number,screen:ReturnType<typeof screens>){
 const depth=21.08
 for(let t=0;t<w/3+6;t++){
  const corner=t>=w/3,angle=corner?(t-w/3+.5)*PI/12:0
  const width=corner?2*depth*Math.tan(PI/24):6
  const x=corner?w+depth*sin(angle):6*t+3-w
  const g=group(wall,x,0,-depth*cos(angle)),light=group(glow,x,0,g.position.z)
  g.rotation.y=light.rotation.y=-angle
  if(corner){
   box(g,sand,0,6.985,-1.37,width+.52,13.97,1.51)
   box(g,0x68142f,0,9.58,-.12,width,.92,.56)
   box(g,0x221a21,0,12.01,-.54,4.29,3.44,.13)
   pane(g,t%2?0x425966:0x304453,0,12.09,-.419,3.88,3.16,.1)
   for(const u of [-1.9,0,1.9])box(g,brass,u,12.04,-.29,.085,3.27,.14)
   box(g,brass,0,11.87,-.27,3.91,.085,.15)
   box(g,limestone,0,8.96,0,width,.24,.39)
  }
  const peak=pearlPoint(w,t,21.85).y-.15
  box(g,sand,-width*.5,12.06,-.29,.86,4.08,.49)
  box(g,bronze,-width*.5,(peak+14.16)*.5,-.24,.213,peak-14.16,.67)
  box(g,brass,-width*.5,(peak+14.16)*.5,.11,.118,peak-14.16,.076)
  arch(g,light,width)
  backlight(light,t,w,width)
  screen.add(g,t,w,width)
 }
}
