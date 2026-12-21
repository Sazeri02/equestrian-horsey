// The great hall. Each end light is viewed from inside the nave.
// Lay the glass and the ironwork out in XY, with +Z towards the ring.
import * as T from 'three'
import {pane} from './glazing'
import {V,mesh,group,box,rand} from './mesh'

const {PI,cos,sin}=Math
const green=0x23554e,lead=0x263f3c,patina=0x4a776b,bronze=0xb39757,gold=0xe4bf72
const porcelain=0xf0e8cf,mint=0x85b8aa,ocean=0x236c7b,amber=0xe8a753
const divisions=96

// An indexed batch of rectangular iron sections. Use separate vertices
// at the corners so the flanges cast and receive light on their own planes.
function foundry(){
 const points:number[]=[],rgb:number[]=[],ix:number[]=[],tint=new T.Color()
 function plate(a:T.Vector3,b:T.Vector3,c:T.Vector3,d:T.Vector3,col:number,light=1){
  tint.set(col).multiplyScalar(light)
  const k=points.length/3
  const triangle=a.equals(d)
  for(const p of triangle?[a,b,c]:[a,b,c,d]){
   points.push(p.x,p.y,p.z)
   rgb.push(tint.r,tint.g,tint.b)
  }
  ix.push(k,k+1,k+2)
  if(!triangle)ix.push(k+2,k+3,k)
 }
 function bar(a:T.Vector3,b:T.Vector3,width:number,depth:number,col:number,z=0){
  const n=V(b.y-a.y,a.x-b.x,0).setLength(width/2)
  const start=a.clone().lerp(b,-.012),end=b.clone().lerp(a,-.012)
  const A=start.clone().add(n).setZ(z),B=end.clone().add(n).setZ(z)
  const C=end.clone().sub(n).setZ(z),D=start.clone().sub(n).setZ(z)
  const E=A.clone().setZ(z-depth),F=B.clone().setZ(z-depth)
  const G=C.clone().setZ(z-depth),H=D.clone().setZ(z-depth)
  plate(A,B,C,D,col)
  plate(E,F,B,A,col,.78);plate(D,C,G,H,col,.78)
  plate(E,A,D,H,col,.69);plate(B,F,G,C,col,.69)
  plate(H,G,F,E,col,.7)
 }
 function geometry(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(ix);geo.computeVertexNormals()
  geo.userData.preserveTint=true
  return geo
 }
 return {plate,bar,geometry}
}

// The last light meets the 24 straight roof chords exactly. At the crown
// even a small step in a rectangular infill exposes a sliver of clear sky.
export function crown(i:number){
 const f=i*24/divisions,j=Math.floor(f),a=PI*j/24,b=PI*(j+1)/24
 const p=V(68*cos(a),18*sin(a))
 return p.lerp(V(68*cos(b),18*sin(b)),f-j)
}
function endFrame(root:T.Group,side:number){
 const g=group(root,0,18,82.72*side)
 if(side>0)g.rotation.y=PI
 return g
}

export function lunette(root:T.Group,panes:T.Group,side:number){
 const g=endFrame(root,side),glass=endFrame(panes,side)
 const metal=foundry(),tiles=foundry(),{bar}=metal
 const r=rand(360+side)
 // Brass and deep blue glass at the centre. A fan of small panes
 // transitions into the broad, nearly clear outer lights.
 const rows=[[0,0],[3.089,3.089],[3.803,3.803],[8.693,8.693],[10.18,10.18],
  [12.24,12.24],[13.02,13.02],[24.4,13.94],[38.52,14.8],[51.83,15.42],[61.3,16.28],[68,18]]
 const point=(j:number,i:number)=>{
  if(j===rows.length-1)return crown(i)
  const a=PI*i/divisions
  return V(rows[j][0]*cos(a),rows[j][1]*sin(a))
 }
 const ring=[green,bronze,patina,lead,green,bronze,patina,green,green,green,lead,patina]
 for(let j=1;j<rows.length;j++)for(let i=0;i<divisions;i++){
  const a=point(j-1,i),b=point(j,i),c=point(j,i+1),d=point(j-1,i+1)
  const even=Math.floor(i/6)%2===0
  const col=j===1?amber:j===2||j===6?(i%3?ocean:amber):j===3?(even?porcelain:mint):
   j===4?(even?amber:mint):j===5?(i%6===2||i%6===3?ocean:porcelain):
   j===10?(even?mint:0xb9d9dc):j===11?0x608b94:[0xd7e4e3,0xc3dcdf,0xe2e7df,0xc8d8d7][Math.floor(4*r())]
  tiles.plate(a,b,c,d,col,.851+.133*r())
  const heavy=[1,2,5,6,10,11].includes(j)
  bar(b,c,heavy?.212:.101,heavy?.214:.106,ring[j],heavy?.27:.136)
  if(i%2===0){
   const main=i%6===0
   bar(a,b,main?.173:.058,main?.165:.073,main?green:lead,main?.225:.098)
  }
 }
 // Curved tracery folded between adjacent spokes. Bring each ogee
 // forward of the radial bars so its tip catches a line of daylight.
 for(let j=0;j<16;j++){
  const spoke=(u:number,r:number)=>{
   const a=PI*(j+u)/16
   return V(r*cos(a),r*sin(a))
  }
  for(const s of [-1,1]){
   let last=spoke(.5,3.62)
   for(let k=1;k<=10;k++){
    const v=k/10
    const p=spoke(.5+s*.493*sin(PI*v)*(.55+.83*v),3.62+8.68*v)
    bar(last,p,.104,.143,patina,.334)
    last=p
   }
  }
  for(const [j1,j2] of [[7,8],[8,9],[9,10]]){
   const left=point(j1,6*j),right=point(j1,6*j+6)
   const tip=point(j2,6*j+3)
   bar(left,tip,.071,.072,green,.19);bar(right,tip,.071,.072,green,.19)
  }
 }
 for(const k of [-1,1]){
  for(let j=0;j<7;j++){
   const u=14+7.271*j,h=crown(Math.acos(u/68)*divisions/PI).y
   box(g,green,k*u,h*.49,.374,.182,h*.98,.267)
   box(g,bronze,k*u,1.141,.526,.268,.222,.267)
  }
 }
 box(g,green,0,.011,.402,136,.449,.714)
 box(g,gold,0,.162,.812,136,.092,.137)
 mesh(g,metal.geometry(),green).name='Radial tracery'
 mesh(glass,tiles.geometry(),porcelain).name='Fan glazing'
}

// A rolled section with two outer flanges. Follow the spring line
// continuously so adjacent chords meet flush along the underside.
function section(trace:ReturnType<typeof foundry>,radius:number,height:number,y:number,
 width:number,depth:number,count:number,circle=false){
 const point=(i:number,d:number,z:number)=>{
  const a=(circle?2:1)*i*PI/count
  return V((radius+d)*cos(a),y+(height+d)*sin(a),z)
 }
 const half=width/2
 for(let i=0;i<count;i++){
  const a=point(i,-half,0),b=point(i,half,0),c=point(i+1,half,0),d=point(i+1,-half,0)
  const e=point(i,-half,-depth),f=point(i,half,-depth),g=point(i+1,half,-depth),h=point(i+1,-half,-depth)
  trace.plate(a,b,c,d,green);trace.plate(h,g,f,e,green)
  trace.plate(e,a,d,h,patina,.86)
  trace.plate(b,f,g,c,green,.81)
  const t=half*.75
  trace.plate(point(i,-t,.032),point(i,t,.032),point(i+1,t,.032),point(i+1,-t,.032),circle?bronze:patina)
  if(!circle)trace.plate(point(i,-half,.055),point(i,-t,.055),point(i+1,-t,.055),point(i+1,-half,.055),bronze)
 }
}

const limestone=0xe4dbc0,shadow=0x4a5147,stone=0xb9ae90,sill=0xd1c7a9
export function palaisArcade(st:T.Group,long:boolean){
 // Meet the other arcade on the centre of the corner pier.
 const half=long?78:63,n=long?18:14,w=half*2,pitch=w/n
 const g=group(st,0,0,-18)
 g.name='Nave arcade'
 box(g,stone,0,8.875,-6.335,w+8,17.75,4.82)
 box(g,green,0,17.692,-1.872,w+.52,.699,5.22)
 box(g,patina,0,18.084,-1.937,w+.923,.206,5.667)
 box(g,bronze,0,17.541,.79,w+.66,.074,.223)
 box(g,lead,0,17.326,.444,w+.82,.16,1.057)
 // Recess the lower walk behind a stone string course.
 box(g,shadow,0,5.17,-3.81,w,10.34,.417)
 box(g,sill,0,10.114,-1.369,w,.561,5.016)
 box(g,limestone,0,10.425,-1.371,w,.127,5.248)
 box(g,green,0,9.784,-1.426,w,.217,4.892)
 box(g,bronze,0,9.937,1.165,w,.093,.114)
 for(const y of [10.695,11.25])box(g,green,0,y,1.04,w,.084,.112)
 box(g,gold,0,11.334,1.04,w,.066,.134)

 // Reuse the curved pieces across the nave. Piers are separate so
 // clipping out an entrance cannot change a neighbouring bay.
 const details=foundry()
 section(details,pitch/2,4.658,12.746,.537,1.062,18)
 const arch=details.geometry()
 const eye=foundry()
 section(eye,.68,.68,16.122,.171,.227,16,true)
 for(let i=0;i<4;i++){
  const a=i*PI/4
  eye.bar(V(.57*cos(a),16.122+.57*sin(a)),V(-.57*cos(a),16.122-.57*sin(a)),.055,.102,bronze,-.119)
 }
 const round=eye.geometry()
 for(let j=0;j<=n;j++){
  const x=-half+j*pitch
  if(!long||j>0&&j<n){
   box(g,green,x,6.506,0,.724,13.012,1.041).name='Nave pier'
   box(g,patina,x,6.225,.572,.534,12.45,.132)
   for(const sign of [-1,1]){
    box(g,lead,x+.303*sign,6.196,.609,.078,12.392,.132)
    box(g,bronze,x+.217*sign,11.671,.659,.056,1.724,.122)
   }
   box(g,patina,x,12.649,0,1.338,.266,1.465)
   box(g,bronze,x,12.44,.101,1.126,.149,1.221)
   box(g,green,x,12.274,.08,.953,.177,1.162)
   if(j>0&&j<n){
    mesh(g,round,green,x,0,.62).name='Spandrel eye'
    box(g,green,x,14.021,0,.166,2.964,.172)
    box(g,bronze,x,17.04,.37,.154,.613,.223)
    for(const k of [-1,1]){
     box(g,green,x+.546*k,16.878,.423,.105,1.181,.185).rotation.z=-k*.24
     box(g,bronze,x+.286*k,15.194,.222,.095,.798,.125).rotation.z=-k*.521
    }
   }else{
    box(g,green,x,15.071,0,.789,4.737,1.032)
    box(g,patina,x,17.261,0,1.475,.479,1.571)
   }
  }
  if(j===n)break
  const u=x+pitch/2
  mesh(g,arch,green,u,0,.531).name='Arcaded girder'
  box(g,bronze,u,16.976,.607,.635,.637,.159)
  box(g,gold,u,16.704,.711,.304,.34,.095).rotation.z=.785
  // Set the tall casements behind the arcade. Reveals cast bands
  // across the pane, with a separate sill over the lower service walk.
  box(g,sill,x,13.78,-3.376,.935,6.842,1.293)
  box(g,limestone,x,16.864,-3.305,1.46,.335,1.524)
  for(const [y,h,z] of [[6.1,6.941,-3.78],[13.723,5.823,-3.72]]){
   const open=pitch-1.631
   box(g,lead,u,y,z,open+.34,h+.348,.397)
   pane(g,0x253b40,u,y,z+.223,open,h,.131)
   box(g,limestone,u,y-h/2-.116,z+.142,open+.795,.225,.911)
   for(const k of [-2,-1,0,1,2]){
    box(g,k%2===0?green:limestone,u+open*k/4,y,z+.367,k%2===0?.151:.079,h,.097)
   }
   for(const h1 of [y+.17*h,y+.328*h])box(g,green,u,h1,z+.384,open,.084,.106)
  }
  for(let k=0;k<12;k++){
   const t=x+pitch*k/12
   box(g,k%3?green:patina,t,10.879,1.04,k%3?.056:.111,.797,.091)
   if(!(k%3))box(g,bronze,t,11.411,1.04,.152,.129,.147)
  }
 }
}
