import * as T from 'three'
import {V,mesh,oval,curve,loft,material,group,bake,clip} from './mesh'
const {abs,sqrt,cos,sin,PI,exp}=Math
// Head local axes match the horse. Cross-sections are defined from the chin
// up. A second surface for each eye follows the orbital contour exactly.
export function portrait(face:T.Group,which:number,low:boolean,silk:T.Material,field:boolean){
 const hat=group(face)
 const base=[0xdba27d,0xa86c4d,0xd9a487][which]
 const hair=[0x331e17,0x211913,0x653525][which]
 const skin=material(base,.69),black=0x191717
 const helmet=field?silk:material(0x10192c,.66)
 const sections=[
  [-.101,.042,.013,.008],[-.099,.046,.023,.024],[-.091,.039,.036,.045],
  [-.078,.029,.047,.054],[-.064,.02,.057,.068],[-.044,.012,.066,.079],
  [-.029,.007,.073,.084],[-.014,.005,.076,.088],[.003,.003,.077,.09],
  [.019,.002,.079,.099],[.045,0,.084,.102],[.072,-.006,.083,.093],
  [.103,-.013,.072,.08],[.133,-.015,.044,.047],[.144,-.016,.002,.002]
 ]
 function shape(y:number){
  let n=0
  while(n<sections.length-2&&y>sections[n+1][0])n++
  const a=sections[n],b=sections[n+1],span=b[0]-a[0],t=clip((y-a[0])/span)
  return [1,2,3].map(j=>{
   // Match derivatives even where the vertical section spacing changes.
   const m=sections[n-1]||a,p=sections[n+2]||b
   const da=(b[j]-m[j])*span/(b[0]-m[0]),db=(p[j]-a[j])*span/(p[0]-a[0])
   return a[j]+(b[j]-a[j])*t*t*(3-2*t)+t*(1-t)*(da*(1-t)-db*t)
  })
 }
 const bell=(v:number,w:number)=>exp(-v*v/(w*w))
 function details(y:number,z:number){
  const a=abs(z)
  // The nasal bridge flows into the brow. Keep a narrower ridge
  // above the tip, with separate wings and a shadow beneath each.
  const nose=.013*bell(z,.0097)*bell(y+.012,.029)+.015*bell(z,.0105)*bell(y+.026,.010)
   +.010*bell(a-.011,.006)*bell(y+.029,.0065)+.003*bell(z,.004)*bell(y+.034,.006)
  const eye=bell(a-.032,.019)*bell(y-.001,.012)
  const cheek=bell(a-.044,.022)*bell(y+.019,.019)
  const brow=bell(a-.033,.024)*bell(y-.015,.009)
  const trough=bell(a-.031,.016)*bell(y+.007,.004)
  const jaw=bell(a-.043,.021)*bell(y+.047,.018)
  const philtrum=bell(a-.004,.0026)*bell(y+.042,.006)
  const seam=y+.053+.001*bell(a-.012,.007)-.0009*bell(a-.021,.004)
  const width=clip((.024-a)/.011)
  const top=width*bell(seam-.0024,.0026+.0016*bell(a-.005,.004))
  const bottom=width*bell(seam+.0032,.0039)
  const split=bell(seam,.00097)*clip((.024-a)/.005)
  const corner=bell(a-.022,.003)*bell(y+.053,.0027)
  const lips=.0043*top+.0042*bottom-.0015*split+.0016*width*bell(seam,.009)
  const chin=.0045*bell(y+.083,.010)*bell(z,.019)-.0022*bell(y+.066,.005)*bell(z,.014)
  const dx=nose-.006*eye+.006*cheek+.004*brow-.001*trough-.002*jaw+.0011*philtrum+lips+chin
  const shade=1-.39*eye-.12*brow-.11*trough-.16*bell(y+.036,.0038)*bell(a,.014)
   -.11*bell(a-.017,.003)*bell(y+.031,.005)-.13*bell(y+.065,.005)*bell(a,.017)-.21*corner
  return {dx,shade,cheek,top,bottom,split}
 }
 function xAt(y:number,z:number){
  const [x,w,d]=shape(y)
  return x+d*sqrt(Math.max(0,1-(z/w)**2))+details(y,z).dx
 }
 const pos=[],co=[],idx=[],ny=low?54:100,nx=low?64:114
 const color=new T.Color(base)
 for(let i=0;i<=ny;i++){
  // Spend more rings on the mouth, nose and eyelids than the skull.
  const t=i/ny,y=t<.14?-.101+.034*t/.14:t<.44?-.067+.027*(t-.14)/.30:t<.86?-.04+.064*(t-.44)/.42:.024+.12*(t-.86)/.14
  const [x,w,d]=shape(y)
  for(let j=0;j<nx;j++){
   const angle=j/nx*2*PI,t=angle-.66*sin(angle),z=w*sin(t),front=cos(t),q=details(y,z)
   const shade=(front>0?q.shade:1)*(.985-.34*clip((y-.004)/.036)-.15*clip((-y-.081)/.027))
   pos.push(x+d*front+(front>0?q.dx*clip(front*2):0),y,z)
   const lip=front>0?q.top+.68*q.bottom:0
   const mottling=sin(365*z+144*y)*sin(273*z-302*y)
   const fleck=Math.max(0,sin(990*z+450*y)*cos(669*z-811*y))**8
   const tone=shade*(1-(front>0?.67*q.split:0))*(1+.016*mottling-.135*fleck*q.cheek)
   co.push(color.r*tone*(1+.076*q.cheek-.22*lip),color.g*tone*(1-.17*q.cheek-.60*lip),color.b*tone*(1-.073*q.cheek-.27*lip))
   const a=i*nx+j,b=i*nx+(j+1)%nx
   if(i)idx.push(a-nx,a,b,b,b-nx,a-nx)
  }
 }
 const surface=new T.BufferGeometry()
 surface.setAttribute('position',new T.Float32BufferAttribute(pos,3));surface.setAttribute('color',new T.Float32BufferAttribute(co,3));surface.setIndex(idx);surface.computeVertexNormals()
 mesh(face,surface,new T.MeshStandardMaterial({vertexColors:true,roughness:.69}))
 const blinkers:((amount:number)=>void)[]=[]
 const line=(coords:number[][],c:number,r:number,offset=.001)=>curve(hat,c,coords.map(([y,z])=>[xAt(y,z)+offset,y,z]),r,10,5)
 for(const side of [-1,1]){
  const z=(v:number)=>side*v
  oval(hat,skin,.0005,-.013,z(.076),.015,.026,.011).rotation.z=-.18
  oval(hat,0x9d5947,.004,-.012,z(.084),.008,.016,.004)
  curve(hat,skin,[[.008,-.022,z(.083)],[-.006,-.017,z(.086)],[-.009,-.002,z(.084)],[.003,.006,z(.081)],[.011,-.002,z(.08)]],.0031,11,5)
  oval(hat,0x542d22,xAt(-.033,.009),-.033,z(.009),.0016,.00124,.0033).rotation.y=-side*.61
  // Taper the brow on both ends and break up its lower edge.
  for(let j=0;j<(low?2:5);j++){
   const t=j/(low?1:4)
   const yz=Array.from({length:10},(_,i)=>{
    const u=i/9,at=.015+.003*t+u*(.042-.007*t)
    return [.011+.006*sin(u*PI*.99)+.0033*(t-.5)*sin(u*PI)-.002*u+.00023*sin(i+j),z(at)]
   })
   line(yz,j===0?0x603b2e:hair,low?.00108:.00062,.00077)
  }
  // Each eye stays on a convex corneal patch. The upper lid travels
  // over the iris as it closes. Eye colour stays fixed in head space.
  const cols=low?20:40,rows=low?8:18,stride=rows+1
  const v=new Float32Array((cols+1)*stride*3),col=new Float32Array(v.length),indices=[]
  const iris=new T.Color([0x603d25,0x42271b,0x43584c][which])
  const white=new T.Color(0xc8b5a7),rim=new T.Color(0x341e18),glint=new T.Color(0xfff4dc)
  const lower=new T.Color(base).multiplyScalar(.6),pupil=new T.Color(0x130e0c)
  const shade=new T.Color()
  for(let i=1;i<=cols;i++)for(let j=1;j<=rows;j++){
   const k=i*stride+j
   if(side>0)indices.push(k-stride-1,k-stride,k,k,k-1,k-stride-1)
   else indices.push(k-stride-1,k-1,k,k,k-stride,k-stride-1)
  }
  const geometry=new T.BufferGeometry()
  const positions=new T.BufferAttribute(v,3),pigment=new T.BufferAttribute(col,3)
  geometry.setAttribute('position',positions);geometry.setAttribute('color',pigment);geometry.setIndex(indices)
  const eye=mesh(face,geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.34}))
  eye.castShadow=false
  let last=-1
  function lid(amount:number){
   if(last===amount)return
   last=amount
   for(let i=0;i<=cols;i++){
    const u=2*i/cols-1,arch=Math.max(.0001,1-u*u),a=.032+.0153*u
    const baseY=.0008+.0013*u-.0036*arch
    for(let j=0;j<=rows;j++){
     const b=j/rows,y=baseY+arch*(.0094*(1-.07*u)*b*(1-amount)+amount*(.0008+.00085*b))
     const k=i*stride+j,r=Math.hypot(a-.0312,y-.0018)
     const irisFade=clip((.0064-r)/.00085)
     shade.copy(white).multiplyScalar(.82-.29*u*u-.28*b*b)
     shade.lerp(iris,irisFade).multiplyScalar(1-.48*bell(r-.00565,.00059))
     shade.lerp(pupil,clip((.00331-r)/.00065))
     if(!low)shade.lerp(glint,.88*bell(a-.0298,.00096)*bell(y-.0032,.00097))
     shade.lerp(lower,clip((.15-b)*7)).lerp(rim,clip((b-.81)*8+amount))
     const bulge=.0029*arch*(.75+.25*sin(PI*b))
     positions.setXYZ(k,xAt(y,a)+.00074+bulge,y,z(a))
     pigment.setXYZ(k,shade.r,shade.g,shade.b)
    }
   }
   positions.needsUpdate=pigment.needsUpdate=true
   geometry.computeVertexNormals()
  }
  lid(0);blinkers.push(lid)
  line([[.001,z(.017)],[.006,z(.024)],[.0085,z(.033)],[.007,z(.041)],[.003,z(.047)]],0x835341,.00062,.0011)
  // Straps hug the cheek, passing below the earlobe and around the jaw.
  for(const pts of [
   [[.021,.047,.087],[.021,.009,.08],[.016,-.039,.069],[.025,-.076,.049],[.044,-.097,.028],[.048,-.103,0]],
   [[-.079,.049,.083],[-.046,-.007,.079],[.016,-.039,.069]]
  ])curve(hat,black,pts.map(([x,y,a])=>[x,y,z(a)]),.0051,14,6)
  oval(hat,0x454047,.017,-.043,z(.07),.008,.01,.006)
  if(!low)for(let i=0;i<6;i++)curve(hat,i%2?hair:0x492d20,[[.024-i*.002,.038,z(.079)],[-.021,-.019+i*.003,z(.082)],[-.063,-.052+i*.004,z(.055)],[-.108,-.052,z(.032)]],.003,10,4)
 }
 oval(hat,hair,-.048,.012,0,.073,.093,.087)
 oval(hat,hair,-.109,-.051,0,.05,.044,.051)
 if(!low)for(let i=0;i<9;i++){
  const a=i*PI*2/9
  curve(hat,i%3?hair:0x452f29,[[-.073,-.051+.031*cos(a),.038*sin(a)],[-.106,-.051+.045*cos(a+.39),.05*sin(a+.39)],[-.149,-.051+.019*cos(a+.55),.026*sin(a+.55)]],.004,9,4)
 }
 loft(hat,helmet,[[.026,.123,.104,-.012],[.04,.13,.108,-.012],[.076,.13,.109,-.013],[.111,.12,.102,-.017],[.136,.102,.084,-.019],[.155,.073,.062,-.018],[.168,.04,.037,-.018],[.173,.002,.002,-.016]],36)
 oval(hat,helmet,.087,.043,0,.099,.007,.114).rotation.z=-.072
 oval(hat,black,.081,.039,0,.102,.006,.113).rotation.z=-.073
 oval(hat,0x554839,-.018,.174,0,.012,.005,.012)
 for(let i=0;i<6;i++){
  const a=PI*i/3
  curve(hat,field?0x284467:0x213049,[[-.018,.172,0],[.064*cos(a)-.018,.16,.057*sin(a)],[.111*cos(a)-.018,.124,.095*sin(a)],[.13*cos(a)-.013,.076,.109*sin(a)],[.127*cos(a)-.012,.039,.107*sin(a)]],.0015,15,4)
 }
 bake(hat,true)
 return (t:number)=>{
  const closed=clip((cos(t*1.327+1.41+which)-.996)/.004)
  for(const blink of blinkers)blink(closed*closed*(3-2*closed))
 }
}
