// Port Hercule. Longitudinal stations run from transom to stem.
// The deck narrows sharply forward and rises above the lounge windows.
import * as T from 'three'
import {box,group,mesh,rod,V,rand} from './mesh'
import {pane} from './glazing'
const clear=0xeceae1,white=0xfffcf4,aluminium=0xb5babc,teak=0xb98953,navy=0x192736
type Section=[number,number,number,number]
export function hull(){
 const stations:Section[]=[
  [-17.3,3.23,-.12,2.55],[-16.9,3.6,-.62,2.62],[-15.4,3.96,-1,2.69],[-12.7,4.21,-1.2,2.73],
  [-7,4.35,-1.35,2.74],[1,4.35,-1.36,2.76],[6.7,4.26,-1.25,2.93],[10,4.04,-1.16,3.18],
  [13.7,3.46,-.98,3.71],[16.1,2.56,-.66,4.14],[18,1.39,-.22,4.53],[19.4,.13,.25,4.93]]
 const pos:number[]=[],ix:number[]=[]
 const ring=[[0,0],[.08,.63],[.23,.87],[.55,.95],[.92,1],[.986,.998],[1,.96],
  [1,-.96],[.986,-.998],[.92,-1],[.55,-.95],[.23,-.87],[.08,-.63]]
 const n=ring.length
 for(let i=0;i<stations.length;i++){
  const [x,w,keel,sheer]=stations[i]
  for(let j=0;j<n;j++){
   const [h,t]=ring[j],a=n*i+j,b=n*i+(j+1)%n
   const rake=Math.max(0,x-12)*.34
   pos.push(x-rake*(1-h),keel+(sheer-keel)*h,w*t)
   if(i)ix.push(a-n,a,b,b,b-n,a-n)
  }
 }
 for(let i=1;i<n-1;i++){
  const end=n*(stations.length-1)
  ix.push(0,i,i+1,end,end+i+1,end+i)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setIndex(ix)
 geo.computeVertexNormals()
 return geo
}

// Taper a deck at both ends. The lightly rounded return lets the
// observer see the thickness of the cap from an oblique direction.
function deck(g:T.Group,tint:number,x:number,y:number,w:number,d:number,h:number){
 const p:number[]=[],ix:number[]=[]
 const n=16
 for(let i=0;i<n;i++){
  const a=(i+.5)*2*Math.PI/n
  const u=x+(w/2-.86)*Math.sign(Math.cos(a))+.86*Math.cos(a)
  const z=(d/2-.74)*(i<n/2?1:-1)+.74*Math.sin(a)
  p.push(u,y-h/2,z,u,y+h/2,z)
  const j=i*2,k=(j+2)%(2*n)
  ix.push(j,j+1,k,k,j+1,k+1)
  if(i>0&&i<n-1)ix.push(0,j,j+2,1,j+3,j+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setIndex(ix)
 geo.computeVertexNormals()
 mesh(g,geo,tint)
}
function spar(g:T.Group,a:number[],b:number[],w:number,tint=aluminium){
 rod(g,tint,V(...a),V(...b),w,w,5)
}
function rail(g:T.Group,x:number,u:number,y:number,z:number){
 for(const h of [.53,1.02])box(g,h>1?white:aluminium,(x+u)/2,y+h,z,u-x,.056,.054)
 const n=Math.ceil((u-x)/1.5)
 for(let i=0;i<=n;i++)box(g,aluminium,x+(u-x)*i/n,y+.51,z,.048,1.04,.048)
}
function bridge(g:T.Group,level:number,shade:number){
 const y=level*2.48+2.82,x=-1.47-level*.62,w=28-level*5,d=8.03-.76*level
 deck(g,white,x,y,w,d,.28)
 // Recessed wheelhouse and continuous pilothouse glass. Aft is open
 // to the weather. Each roof continues over the shaded cockpit.
 const f=x+w*.5-1.41,b=x-w*.5+5.69,h=d*.5-.53
 deck(g,shade,(b+f)*.5,y+.54,f-b,2*h,.9)
 deck(g,navy,(b+f)*.5,y+1.53,f-b,2*h-.1,1.18)
 deck(g,white,x-.61,y+2.31,w-1.55,d-.12,.33)
 for(const side of [-1,1]){
  const z=side*h
  if(side>0)pane(g,0x28434e,(f+b)/2,y+1.55,z,f-b-1.65,1.08,.062)
  for(let j=b+1.75;j<=f-1.35;j+=2.33){
   spar(g,[j+.56,y+.89,z+.07*side],[j,y+2.14,z+.07*side],.084,shade)
  }
  for(const q of [-1,1]){
   const u=q<0?b:f
   spar(g,[u,y+.88,z],[u-.76*q,y+2.24,z],.17,white)
  }
  spar(g,[b-4.72,y+.17,z],[b-2.48,y+2.19,z],.16,white)
  box(g,teak,b-2.82,y+.58,z,3.84,.18,.35)
  box(g,clear,b-2.82,y+.37,z,3.84,.33,.29)
  rail(g,x-w*.5+.68,x+w*.5-.89,y+.14,side*(d*.5-.09))
 }
}
function radar(g:T.Group,y:number,variant:number){
 const dark=variant%2===0?navy:0x404852
 for(const side of [-1,1]){
  const z=side*1.63
  spar(g,[-1.8,y,z],[-3.8,y+3.27,z],.32,white)
  spar(g,[-4.9,y,z],[-3.85,y+3.22,z],.23,dark)
  rod(g,white,V(-3.7,y+3.2,z),V(-3.7,y+3.82,z),.44,.56,10)
  const dome=mesh(g,new T.SphereGeometry(.68,12,8),clear,-3.7,y+3.86,z)
  dome.scale.y=1.13
  spar(g,[-3.89,y+3.27,1.5*z],[-4.03,y+6.14,1.5*z],.036)
  box(g,side===1?0xcb392e:0x22784f,-3.6,y+3.18,z*1.67,.26,.2,.29)
 }
 deck(g,white,-3.6,y+3.13,2.44,5.86,.23)
 rod(g,dark,V(-3.8,y+3.14),V(-4.83,y+7.25),.27,.097,8)
 for(let i=0;i<2;i++){
  const h=y+4.64+i*1.37,u=-3.94-.33*i
  box(g,dark,u,h,0,2.34,.14,.25)
  box(g,clear,u+.9,h+.21,0,2.2,.19,.33).rotation.y=.61+i*1.19
 }
 spar(g,[-4.83,y+7.14,0],[-4.96,y+9.48,0],.043)
 box(g,white,-4.86,y+7.57,0,.22,.35,.22)
}
function rig(g:T.Group,height:number){
 const top=V(1.3,height)
 rod(g,clear,V(2,4),top,.21,.082,9)
 for(const z of [-2.4,2.4]){
  rod(g,aluminium,V(-13.4,4,z),top,.032,.029,5)
  rod(g,aluminium,V(16.3,4,z*.54),top,.032,.029,5)
  rod(g,aluminium,V(-.3,4,z),top,.031,.029,5)
  for(let j=1;j<4;j++){
   const t=j/4,x=2-.7*t,y=4+(height-4)*t
   spar(g,[x,y,0],[x-.22,y-.3,1.3*z*(1-t)],.065,white)
  }
 }
 rod(g,clear,V(1.84,9.8),V(-12.1,10.1),.18,.09,8)
 rod(g,navy,V(1.84,10.03),V(-12.1,10.33),.28,.21,8)
 rod(g,aluminium,V(-12.1,10.33),top,.028,.026,5)
 for(let i=0;i<12;i++){
  const q=(i+1)/14
  const x=1.3+q*15,y=height+q*(4-height),z=q*1.296
  const pennant=box(g,[0xb71e37,clear,0x1e4067,0xf5bc3d][i%4],x-.43,y-.29,z,.89,.53,.035)
  pennant.rotation.z=.29
  pennant.rotation.y=.23
 }
}
function vessel(st:T.Group,num:number,x:number,z:number,scale:number,yaw:number,sail:boolean){
 const g=group(st,x,0,z)
 g.name=sail?'Cutter':'Motor yacht'
 g.rotation.y=yaw
 g.scale.set(scale,1,scale)
 const r=rand(71073+num*2479)
 const shade=[navy,clear,0x566777,0xd3c3a0][num%4]
 mesh(g,hull(),shade)
 const levels=sail?2:3
 for(let l=0;l<levels;l++)bridge(g,l,l?white:shade)
 const top=levels*2.48+2.81
 if(sail)rig(g,25+10*r())
 else{
  radar(g,top,num)
  for(const side of [-1,1]){
   rail(g,-9.8,4.45,top+.08,side*2.74)
   for(const x of [-8,-1])spar(g,[x,top+.1,side*2.2],[x+.24,top+2.05,side*2.2],.08,white)
   box(g,white,-7.1,top+.56,side*1.84,3.27,.78,.92)
  }
  deck(g,num%2?0x275676:0xd3ba89,-5,top+2.14,10.05,5.25,.2)
  deck(g,white,2,top+.42,5.42,4.4,.84)
  for(const u of [1,3])box(g,0x836c56,u,top+.91,0,1.88,.17,3.8)
 }
 for(const side of [-1,1]){
  for(let i=-4;i<4;i++){
   const h=mesh(g,new T.SphereGeometry(1,6,4),navy,2.3*i,1.86,side*(4.14-.0018*(i*2.3+3)**2))
   h.scale.set(.71,.24,.18)
  }
  for(let i=0;i<5;i++){
   const bow=[4,3.8,3.36,2.85,1.98,1.03]
   const x=10+i*1.8,z=side*bow[i],y=3.19+.35*i,u=side*bow[i+1]
   spar(g,[x,y,z],[x,y+1.04,z],.042)
   spar(g,[x,y+1.04,z],[x+1.8,y+1.39,u],.048,clear)
  }
  spar(g,[19,4.86,side*1.03],[19,5.98,side*1.03],.042)
  spar(g,[19,5.98,side*1.03],[19.4,5.98,0],.048,clear)
 }
 // Ensign on a raked staff at the stern.
 spar(g,[-16,2.54,0],[-17.17,7.28,0],.067,white)
 const phase=6.28*r()
 for(let i=0;i<2;i++){
  const p:number[]=[],ix:number[]=[]
  for(let j=0;j<=14;j++){
   const u=j/14
   for(const v of [i/2,(i+1)/2]){
    const wave=phase+9*u-.82*v,y=7.2-1.07*v-.29*u+.081*u*Math.sin(wave)
    p.push(-16-(y-2.54)*.2468-1.92*u,y,.34*u+.21*Math.sin(wave)*Math.sqrt(u))
   }
   const k=j*2
   if(k)ix.push(k-2,k,k+1,k-2,k+1,k-1,k-2,k+1,k,k-2,k-1,k+1)
  }
  // Make separate front and back faces for the single-sided shell
  // material. Shared opposing normals would cancel each other out.
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(ix.flatMap(k=>p.slice(3*k,3*k+3)),3))
  geo.setIndex(ix.map((_,k)=>k))
  geo.computeVertexNormals()
  mesh(g,geo,i?white:0xc91c2f)
 }
}
// Each berth lies between the back of the stands and the first row
// of apartments. The officials' box occupies the centre of side two.
export function fleet(st:T.Group,w:number,side:number){
 box(st,0x285363,0,-.12,-28,2*w,.24,18)
 box(st,0xbeb49e,0,.37,-19,2*w,.76,1.25)
 if(side%2){
  vessel(st,5*side,-40,-27,1.02,.18,true)
  vessel(st,5*side+1,-1,-27,.97,-.22,false)
  vessel(st,5*side+2,39,-27,.94,.24,side===3)
 }else{
  vessel(st,5*side,-23,-29,1.12,.14,false)
  vessel(st,5*side+1,21,-29,1.1,-.15,side===0)
 }
}
