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
  [-.107,.053,.025,.022],[-.104,.055,.033,.032],[-.094,.052,.046,.043],
  [-.08,.039,.055,.055],[-.064,.025,.058,.071],[-.044,.015,.067,.082],
  [-.029,.011,.074,.087],[-.014,.008,.078,.09],[.003,.005,.077,.092],
  [.019,.002,.079,.099],[.045,0,.084,.102],[.072,-.006,.083,.093],
  [.103,-.013,.072,.08],[.133,-.015,.044,.047],[.144,-.016,.002,.002]
 ]
 function shape(y:number){
  let n=0
  while(n<sections.length-2&&y>sections[n+1][0])n++
  const a=sections[n],b=sections[n+1],t=clip((y-a[0])/(b[0]-a[0]))
  return [1,2,3].map(j=>{
   const m=(sections[n-1]||a)[j],p=(sections[n+2]||b)[j]
   return a[j]+.5*t*(b[j]-m+t*(2*m-5*a[j]+4*b[j]-p+t*(3*a[j]-3*b[j]+p-m)))
  })
 }
 const bell=(v:number,w:number)=>exp(-v*v/(w*w))
 function details(y:number,z:number){
  const a=abs(z)
  const nose=bell(z,.009)*(.015*bell(y+.015,.031)+.014*bell(y+.03,.010))+.008*bell(y+.033,.007)*bell(a-.01,.006)
  const eye=bell(a-.034,.021)*bell(y-.001,.012)
  const cheek=bell(a-.045,.021)*bell(y+.022,.021)
  const brow=bell(a-.035,.025)*bell(y-.018,.009)
  const lips=bell(a,.024)*bell(y+.056,.014)
  return {dx:nose-.0055*eye+.005*cheek+.004*brow+.005*lips,shade:1-.34*eye-.14*brow-.18*bell(y+.04,.004)*bell(a,.014),cheek}
 }
 function xAt(y:number,z:number){
  const [x,w,d]=shape(y)
  return x+d*sqrt(Math.max(0,1-(z/w)**2))+details(y,z).dx
 }
 const pos=[],co=[],idx=[],ny=low?33:68,nx=low?44:88
 const color=new T.Color(base)
 for(let i=0;i<=ny;i++){
  const y=-.107+.251*i/ny,[x,w,d]=shape(y)
  for(let j=0;j<nx;j++){
   const t=j/nx*2*PI,z=w*sin(t),front=cos(t),q=details(y,z)
   const shade=(front>0?q.shade:1)*(.985-.34*clip((y-.004)/.036)-.15*clip((-y-.081)/.027))
   pos.push(x+d*front+(front>0?q.dx*clip(front*2):0),y,z)
   co.push(color.r*shade*(1+.055*q.cheek),color.g*shade*(1-.13*q.cheek),color.b*shade*(1-.075*q.cheek))
   const a=i*nx+j,b=i*nx+(j+1)%nx
   if(i)idx.push(a-nx,a,b,b,b-nx,a-nx)
  }
 }
 const surface=new T.BufferGeometry()
 surface.setAttribute('position',new T.Float32BufferAttribute(pos,3));surface.setAttribute('color',new T.Float32BufferAttribute(co,3));surface.setIndex(idx);surface.computeVertexNormals()
 mesh(face,surface,new T.MeshStandardMaterial({vertexColors:true,roughness:.69}))
 const blinkers:T.Mesh[]=[]
 const line=(coords:number[][],c:number,r:number,offset=.001)=>curve(hat,c,coords.map(([y,z])=>[xAt(y,z)+offset,y,z]),r,10,5)
 for(const side of [-1,1]){
  const z=(v:number)=>side*v
  oval(hat,skin,.0005,-.013,z(.076),.015,.026,.011).rotation.z=-.18
  oval(hat,0x9d5947,.004,-.012,z(.084),.008,.016,.004)
  curve(hat,skin,[[.008,-.022,z(.083)],[-.006,-.017,z(.086)],[-.009,-.002,z(.084)],[.003,.006,z(.081)],[.011,-.002,z(.08)]],.0031,11,5)
  oval(hat,0x683a31,xAt(-.036,.009),-.036,z(.009),.002,.0019,.0038).rotation.y=-side*.61
  line([[.012,z(.017)],[.016,z(.03)],[.019,z(.042)],[.017,z(.051)],[.014,z(.058)]],hair,.00245)
  line([[-.055,z(.0002)],[-.054,z(.006)],[-.055,z(.013)],[-.056,z(.021)]],0x984d44,.0024,.0016)
  line([[-.059,z(.0002)],[-.059,z(.007)],[-.058,z(.014)],[-.056,z(.021)]],0xba6a5d,.00225,.0015)
  line([[-.056,z(0)],[-.056,z(.008)],[-.056,z(.013)],[-.055,z(.021)]],0x602f29,.00076,.0039)
  // Curved, almond-shaped lids with a coloured iris and a single catchlight.
  const v=[],col=[],indices=[]
  const eyeCol=new T.Color()
  for(let i=0;i<=24;i++)for(let j=0;j<=10;j++){
   const u=i/12-1,b=j/10,dy=(1-u*u),y=.0005+.001*u+dy*(.010*b-.0037),a=.034+.016*u
   const rad=Math.hypot(a-.0325,y-.001)
   eyeCol.set(j>=9?0x382119:j===0?0x995a4b:rad<.003?0x191415:rad<.0057?[0x553721,0x41261c,0x395242][which]:0xc9bbaa)
   if((a-.0309)**2+(y-.003)**2<.00095**2)eyeCol.set(0xf7efe2)
   v.push(xAt(y,a)+.0006+.0027*dy*(.85+.15*sin(PI*b)),y,z(a))
   col.push(eyeCol.r,eyeCol.g,eyeCol.b)
   const k=i*11+j
   if(i&&j)indices.push(k-12,k-1,k,k,k-11,k-12)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(v,3));geometry.setAttribute('color',new T.Float32BufferAttribute(col,3));geometry.setIndex(indices);geometry.computeVertexNormals()
  const eye=mesh(face,geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));eye.castShadow=false
  blinkers.push(eye)
  line([[.003,z(.019)],[.008,z(.029)],[.009,z(.036)],[.007,z(.044)],[.003,z(.051)]],0x6f4131,.0009,.0017)
  // Straps hug the cheek, passing below the earlobe and around the jaw.
  for(const pts of [
   [[.021,.047,.087],[.021,.009,.08],[.016,-.039,.069],[.029,-.081,.055],[.05,-.104,.032],[.057,-.109,0]],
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
 const eyes=group(face)
 // Keep thin eye geometry in local space, collapsing it at lid closure.
 for(const m of blinkers)eyes.add(m)
 return (t:number)=>{eyes.scale.y=1-.97*Math.pow(clip((cos(t*1.327+1.41+which)-.997)/.003),2)}
}
