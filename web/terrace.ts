import {stops} from '../content/circuit'
import {bankAxis} from './floodlights'
import {deckParty} from './deck-party'
import {appearance,headStyle} from './spectator'
import * as T from 'three'
import {figure} from './banks'
import {clip,V} from './mesh'
import type {Course} from '../content/courses'

const {sin,cos}=Math
// Each cut is available in three shirt colours. The choice is independent
// of the occupant's face, skin, hair, props, seat and attention phase.
const palette=[
 [0xe8dfbc,0x2c6898,0xcc3729,0xedd694,0x467b77,0xe5edf4,0x324c98,0xfcf2db],
 [0xe3ebf2,0xfff4d9,0xf7f5ef,0xfffcf1,0xd3e4e9,0xf3c879,0xffebcd,0xb3d4f3],
 [0x2f5983,0xda8844,0x75a8c2,0x315282,0xe85640,0x283e6b,0x8ec1c0,0xc34554]
]
export function response(age:number,metres:number,phase:number){
 // A short delay for perception and a longer one toward distant blocks.
 // Weight the local reaction by distance and the individual's attention.
 const t=age-.124-metres*.0073-.154*(.5+.5*sin(phase*4))
 if(!Number.isFinite(t)||t<=0||t>=1.76)return 0
 const strength=(.62+.38*cos(7*phase))/(1+(metres/37)**2)
 return strength*clip(t/.19)*clip((1.76-t)/1.3)**2
}
const skin=[0xcb8c60,0x985b39,0xd99873,0xb47750,0xe4ac81,0x8a5236,0xd49869,0xc28a64]
export type Patron={x:number,y:number,z:number,yaw:number,size:number,width:number,kind:number,shirt:number,phase:number,lean:number,shade:number,row:number,rise?:number,brazil?:boolean,sweden?:boolean,supporter?:boolean,team?:number,corner?:-1|1,grip?:T.Vector3}
export type Bay={x:number,z:number,people:Patron[],raise?:(left:number,right:number)=>void}

// Some neighbours come together. Pick related colours, with one
// sitter turned slightly towards a companion. A vacancy breaks a
// group even when late arrivals were appended to the reservation.
const parties=[
 [0x31547a,0x739dc0,0xe2e9e5],
 [0xa24139,0xd8876d,0xebd7b9],
 [0x38726c,0x91b8af,0xf4e3b7],
 [0x364968,0xd1a361,0xf7f0de],
 [0x704d61,0xcd9d9d,0xe7dde1],
 [0xca7946,0xe9bb72,0x3c6690],
 [0x52718d,0xb4d5df,0xf9f1dc],
 [0x9da777,0x364659,0xe7d9bb]
]
const canvas=[0xf6eedc,0xd4bc8a,0x7995a6,0xede7d6,0x777b5c,0xb6b9ad]
const paperStock=[0xd6dfda,0xe9d2a5,0xeee7d8,0xc6d5df]
function neighbours(people:Patron[]){
 // Preserve the space around both wrists and the swinging hem.
 const grips=people.filter(p=>p.corner)
 const seats=people.filter(a=>a.row>=4&&!a.rise&&!a.brazil&&!a.sweden&&!a.supporter&&!a.corner&&a.team===undefined
  &&!grips.some(p=>(p.x-a.x)**2+(p.z-a.z)**2<1.35**2))
 const looks=new Map<Patron,{cloth?:number,lean:number,turn:number,slouch:number}>()
 if(!seats.length)return looks
 const c=cos(seats[0].yaw),s=sin(seats[0].yaw)
 seats.sort((a,b)=>a.row-b.row||(a.x-b.x)*c-(a.z-b.z)*s)
 for(let i=0;i<seats.length;){
  const first=seats[i]
  const seed=Math.abs(Math.floor(10007*sin(3.73*first.phase+.94*first.x+1.34*first.z)))
  const limit=[1,2,2,3][seed%4]
  let n=1
  while(n<limit&&i+n<seats.length){
   const prev=seats[i+n-1],next=seats[i+n]
   if(next.row!==prev.row||Math.hypot(next.x-prev.x,next.z-prev.z)>.69)break
   n++
  }
  const colours=parties[(seed>>2)%parties.length]
  const tilt=.137+.158*cos(first.phase*3.91)
  for(let j=0;j<n;j++){
   const a=seats[i+j],camera=a.kind===0||a.kind===6
   const side=Math.sign(n-1-2*j),phase=a.phase
   const cloth=n>1&&seed%5!==0?colours[(j+(seed>>6))%3]:undefined
   const turn=camera?0:side*(.124+.056*sin(phase*7.6))
   const lean=camera?a.lean:clip(.58*a.lean+.42*tilt+.082*sin(phase*4.71),-.045,.34)
   looks.set(a,{cloth,turn,lean,slouch:.05*sin(phase*5.15)-.12*lean})
  }
  i+=n
 }
 return looks
}

type Arm={person:Patron,shoulder:T.Vector3,start:number,end:number}
// Lift a bent arm at the shoulder. Transform the palm and the cuff from
// the same bind pose on every seek. Upload only the two arm ranges.
function bindArms(g:T.BufferGeometry,arms:Arm[]){
 const p=g.getAttribute('position') as T.BufferAttribute,n=g.getAttribute('normal') as T.BufferAttribute
 const rest=arms.map(({person,shoulder,start,end})=>({
  shoulder,start,side:person.corner,axis:V(cos(person.yaw),0,-sin(person.yaw)),
  grip:person.grip!,palm:person.grip!.clone().sub(shoulder),
  vertices:p.array.slice(start,end),normals:n.array.slice(start,end)
 }))
 const rotation=new T.Matrix4(),v=V()
 return (left:number,right:number)=>{
  p.clearUpdateRanges();n.clearUpdateRanges()
  for(const {shoulder,start,side,axis,grip,palm,vertices,normals} of rest){
   rotation.makeRotationAxis(axis,side===-1?-left:-right)
   grip.copy(palm).applyMatrix4(rotation).add(shoulder)
   for(let j=0;j<vertices.length;j+=3){
    v.fromArray(vertices,j).sub(shoulder).applyMatrix4(rotation).add(shoulder).toArray(p.array,start+j)
    v.fromArray(normals,j).applyMatrix4(rotation).toArray(n.array,start+j)
   }
   p.addUpdateRange(start,vertices.length);n.addUpdateRange(start,normals.length)
  }
  p.needsUpdate=true;n.needsUpdate=true
 }
}

// A warm or cool dye lot and a value variation shared by the two
// representations. Keep the skin and printed programmes neutral.
function fabric(phase:number,out:T.Color){
 const t=sin(phase*11.47),light=1.12+.275*cos(phase*8.21)
 return out.setRGB(light*(1+.22*t),light*(1-.074*t),light*(1-.23*t))
}
// A cheek plane flanked by two temples, and three facets around the
// back. The centre of the front edge sits at z = 0.766 * depth.
const outline=[50,130,185,240,300,355].map(deg=>[cos(deg*Math.PI/180),sin(deg*Math.PI/180)])
// A narrower front plane gives room for the cheekbones. The temples
// slope away from the eyes without adding edges to the body or legs.
const skull=[[.43,.903],[-.43,.903],[-.881,.498],[-.981,-.319],[-.46,-.926],[.46,-.926],[.981,-.319],[.881,.498]]
// The same seats are occupied at every detail level. The upper rows
// use one indexed mesh per section. Each person still has solid depth.
function distant(rows:Patron[],low:boolean,upper:boolean,athens:boolean,bay?:Bay){
 const rgb:number[]=[],pos:number[]=[],tri:number[]=[],ends:number[]=[]
 const arms:Arm[]=[]
 // On the compact tier, reuse the same vertices, shading and seat
 // assignments in the distance. The second range contains the front
 // and flanks of the figure. Keep the original range for close views.
 const proxy:number[]=[]
 const far:number[]=[],tiny:number[]=[],profile:number[]=[],gaze:number[]=[]
 const dye=new T.Color(),wash=new T.Color(),compact=low&&upper
 const company=athens&&upper?neighbours(rows):undefined
 for(const a of rows){
  ends.push(pos.length/3)
  const k=a.kind,phase=a.phase,look=company?.get(a)
  fabric(phase,wash)
  const skinLight=athens?1.045+.115*sin(phase*15.37):1
  const turn=a.yaw+.105*sin(phase*3)+(look?.turn??0)
  const c=cos(turn),s=sin(turn),rock=.041*sin(phase*1.85),slant=.091*cos(phase*5)
  const head=.042*cos(phase*7.1),roll=.026*sin(phase*3)
  // The seat anchors the pelvis. A forward lean shortens the torso's
  // projection in Y, and brings the shoulders and temples forward.
  const standing=a.rise??0
  const lean=look?.lean??a.lean,slouch=look?.slouch??0
  const push=sin(lean),sink=1-cos(lean)
  function place(x:number,h:number,v:number,out?:T.Vector3){
   const shoulder=clip((h-.926)*1.68),neck=clip((h-1.51)*5)
   const rise=Math.max(h-.926,0)
   const X=(x+rock*shoulder+head*neck)*a.width,Z=(v+push*rise)*a.width
   const y=h-.46+standing-sink*rise+x*(slant*shoulder+roll*neck)+slouch*shoulder
   if(out)out.set(a.x+c*X+s*Z,a.y+y*a.size,a.z+c*Z-s*X)
   else pos.push(a.x+c*X+s*Z,a.y+y*a.size,a.z+c*Z-s*X)
  }
  function vertex(x:number,h:number,v:number,color:number,light=1){
   place(x,h,v)
   dye.set(color).multiplyScalar(a.shade*light)
   if(color===cloth&&!a.supporter)dye.multiply(wash)
   if(color===skin[k])dye.multiplyScalar(skinLight)
   rgb.push(dye.r,dye.g,dye.b)
  }
  function form(color:number,rings:number[][],torso=false,section=outline,portrait=false,locks=false){
   const n=section.length
   // Below eight pixels per metre, span the intermediate rings with
   // the same front and side vertices. Keep the original colour,
   // normals, seating pattern and head pivots across the switch.
   if(low){
    const base=pos.length/3
    // Across the arena a long stand is often seen end-on. Join two
    // full six-sided rings so both temples and the back of the head
    // stay solid as the people turn. Retain shoulder and collar width.
    const loop=(a:number,b:number)=>{
     for(let i=0;i<n;i++){
      const j=(i+1)%n,p=base+a*n,q=base+b*n
      profile.push(p+i,q+i,q+j,q+j,p+j,p+i)
     }
    }
    if(torso){loop(0,2);loop(2,4)}
    else if(color===skin[k])loop(0,3)
    else loop(0,2)
    const band=(a:number,b:number)=>{
     const p=base+a*n,q=base+b*n
     tiny.push(p,q,q+1,q+1,p+1,p)
     tiny.push(p+1,q+1,q+2,p,q+5,q)
    }
    if(torso){band(0,2);band(2,4)}
    else if(color===skin[k])band(1,3)
    else band(0,2)
   }
   for(let i=0;i<rings.length;i++){
    const [h,w,d,z,light=1]=rings[i],first=pos.length/3
    for(let j=0;j<n;j++){
     const [u,v]=section[j]
     // Tuck the back of the jaw up towards the ears. The centre
     // of the chin sits forward of the neck, catching less light.
     const temple=portrait&&i===1?Math.min(1,Math.max(0,1-v/section[0][1]))*.027:0
     const fringe=locks&&i===0?.022*(u*sin(phase*5)+v-.64):0
     const plane=portrait&&i===2&&v>0?(Math.abs(u)>.8?.82:1.09):1
     vertex(w*u,h+temple+fringe,z+d*v,color,light*plane*(v<0?.78:1))
     if(i){
      const p=first+j,q=first+(j+1)%n
      tri.push(p-n,p,q,q,q-n,p-n)
      if(low&&j===0){
       // Extend the front edge towards the seat on either side. The
       // side triangles keep the torso readable from an oblique angle.
       far.push(p-n,p,q,q,q-n,p-n)
       if(i===1||torso&&i===2)far.push(q-n,q,q+1,p-n,p+n-1,p)
      }
     }
    }
   }
  }
  // Local +Z always faces the arena. Thin props turn with the sitter.
  function patch(x:number,h:number,w:number,y:number,v:number,col:number,rise=0,depth=0){
   const f=pos.length/3
   for(let j=0;j<4;j++){
    const side=j%2?1:-1,up=j<2?-1:1
    vertex(x+w*side,h+up*y+rise*side,v+up*depth,col,j<2?.74:1)
   }
   tri.push(f,f+1,f+3,f,f+3,f+2)
   if(low&&w>=.1){
    far.push(f,f+1,f+3,f,f+3,f+2)
    if(y>.03)profile.push(f,f+1,f+3,f,f+3,f+2)
    if(h<=1.21||y>.03)tiny.push(f,f+1,f+3,f,f+3,f+2)
   }
  }
  const style=headStyle(k,appearance(phase)),{cap,glasses,brim}=style
  const hat=look&&style.hat===0xf9f1da?canvas[Math.floor(phase*19)%canvas.length]:style.hat
  const crown=cap?hat:style.hair
  const cloth=a.sweden?(phase<1.32?0x14538e:phase<2.24?0x1477ad:phase<4.57?0xffd52e:0xf2b924):
    a.brazil?(phase<1.95?0x176748:phase<4.21?0xf4c13e:0xfff8e7):
    a.corner||a.team===4?(phase<3.9?0xde2432:0xfff6e6):
    a.team===3?(phase<2.3?0x147755:phase<4.8?0xf8f4e8:0x278355):a.supporter?(phase>3.5?0xd56428:0xed9840):look?.cloth??palette[a.shirt][k]
  const camera=!a.corner&&a.team===undefined&&(k===0||k===6),paper=!a.corner&&a.team===undefined&&(k===2||k===5)
  const width=[1.04,.96,.87,1.04,.94,1,.9,1.06][k]
  const cut=look?.012*sin(phase*6.47)-.008:0
  const chest=.248*width+cut,chin=1.554+.018*cos(3.6*phase)
  const light=1.05+.14*sin(phase*3.46)
  const page=paper&&look?.075*sin(phase*4.3):0
  const tilt=.025*sin(phase)+(paper&&look?.021*cos(phase*7.1):0)
  // Flare at the sleeve, narrow at the waist and darken the neck
  // opening. Match the jaw to the articulated head at 1.56 m.
  form(cloth,[[.87,.205*width,.182,.042,.29],[1.193,.192*width-cut,.189,.038,.81*light],
    [1.407,chest,.201,.028,1.14*light],[1.475+cut,chest*.83,.148,.024,1.31*light],
    [chin-.035,.081,.097,.031,.52*light]],true)
  if(!upper&&(k===3||k===7))for(const y of [1.305,1.362])patch(0,y+.013,.16*width,.013,.188,k===3?0xc65a3c:0x416b89)
  if(upper&&phase>5.51){
   const seam=a.shirt===1?0x23496a:0xf0e9db
   for(const h of [1.19,1.267,1.344])patch(0,h,.146*width,.015,.188,seam)
  }else if(paper&&athens){
   // Reuse the shirt placket quad for the printed panel. Its slope
   // follows the cover held between the reader's two hands.
   patch(0,1.207+page,.091,.038,.365,k===2?0x397495:0xbf8046,tilt*.091/.136,-.043*.038/.088)
  }else if(!camera&&k%3!==1){
   patch(0,1.413,.013,.051,.177,a.shirt===1?0x38425a:0xfffaf3,0,-.016)
  }
  const neckStart=pos.length/3
  const contour=low?outline:skull
  const shape=.974+.077*sin(phase*10.9),jaw=.059+.009*cos(phase*6.2)
  const face=(d:number)=>d/contour[0][1]
  // Keep the eyes and jaw on the face at either resolution. Along
  // the centreline the four levels project to 90, 149, 164 and 156 mm.
  form(skin[k],[[chin-.072,.07,face(.064),.026,.38],[chin+.003,jaw,face(.099),.05,.77],
    [chin+.079,.101*shape,face(.118),.046,1.19],
    [chin+.204,.104*shape,face(.119),.037,cap?.55:1.02]],false,contour,true)
  // Keep the hairline at the temples while the crown changes height
  // and fullness. The middle ring also caps the most distant profile.
  const vary=athens&&!a.corner&&a.team===undefined
  const loft=vary?.008+.022*cos(phase*9.12):0
  const fullness=vary?sin(phase*7.34):0
  const rim=brim?.171+.02*fullness:.115+.005*fullness
  form(crown,[[chin+.171,rim,face(brim?.166:.131),.035,.68],
   [chin+.224+loft*.18,.114+.006*fullness,face(.127),.033,1.04],
   [chin+.264+loft*.72,.082+.015*fullness,face(.096),.03,1.32],
   [chin+.284+loft,.016+.009*fullness,.02,.029,1.27]],false,contour,false,!cap)
  if(cap&&!brim){
   // Build the front of the peak along the actual curved lip.
   // A separate normal at the rolled edge avoids a shiny seam.
   const f=pos.length/3
   for(const side of [-1,0,1]){
    const rise=side?-.014:0
    vertex(.097*side,chin+.187+rise,.103,crown,.75)
    vertex(.087*side,chin+.175+rise,side?.205:.241,crown,1.27)
   }
   for(const b of [f,f+2])tri.push(b,b+1,b+3,b,b+3,b+2)
   const lip=pos.length/3
   for(const side of [-1,0,1]){
    const h=chin+.175-(side?.014:0),v=side?.205:.241
    vertex(.087*side,h-.008,v-.002,crown,.71)
    vertex(.087*side,h,v,crown,1.12)
   }
   for(const b of [lip,lip+2])tri.push(b,b+2,b+1,b+1,b+2,b+3)
  }
  // Hair behind ears and beneath cap. Avoid a straight horizontal
  // hairline from temple to temple in profile.
  for(const j of [-1,1]){
   const f=pos.length/3
   vertex(j*.081,chin+.19,.146,style.hair,.86)
   vertex(j*.111,chin+.205,.021,style.hair,1.07)
   vertex(j*.095,chin+.117,.085,style.hair,.74)
   vertex(j*.099,chin+(style.long?-.067:.059),-.048,style.hair,.63)
   vertex(j*.053,chin+.151,-.096,style.hair,.89)
   if(j>0)tri.push(f,f+1,f+2,f+2,f+1,f+3,f+1,f+4,f+3)
   else tri.push(f,f+2,f+1,f+2,f+3,f+1,f+1,f+3,f+4)
   patch(j*.098*shape,chin+.104,.012,.029,.064,skin[k],.006*j,.012)
  }
  if(style.beard){
   const f=pos.length/3
   for(const j of [-1,1]){
    vertex(j*.03,chin-.007,.146,style.hair,.53)
    vertex(j*.055,chin+.039,.161,style.hair,.83)
    vertex(j*.081,chin+.081,.131,style.hair,.74)
   }
   tri.push(f,f+3,f+4,f,f+4,f+1,f+1,f+4,f+2,f+2,f+4,f+5)
  }
  const eye=chin+.124+.004*sin(phase*7)
  if(glasses){
   for(const j of [-1,1]){
    const f=pos.length/3
    // Tilt the temples inwards. The sky catches the top of the lens.
    for(const [x,y,v,l] of [[.011,-.015,.177,.41],[.064,-.014,.17,.52],
     [.006,.018,.176,1.36],[.076,.014,.162,1.92],[.103,.011,.047,.47]]){
     vertex(j*x,eye+y,v,0x253344,l)
    }
    if(j>0)tri.push(f,f+1,f+2,f+2,f+1,f+3,f+1,f+4,f+3)
    else tri.push(f,f+2,f+1,f+2,f+3,f+1,f+1,f+3,f+4)
   }
   patch(0,eye+.008,.011,.004,.179,0x3b3028)
  }else if(!camera)for(const j of [-1,1]){
   // Let both corners taper into the skin instead of stamping
   // a white rectangle behind a dark pupil. Shade the upper lid.
   const mid=.034+.003*sin(phase*5.1),tilt=.002*sin(phase*3.7)
   const f=pos.length/3
   for(const [x,y,d,col,gain] of [
    [mid-.020,-.001,.165,skin[k],.6],[mid,-.007,.167,0x755044,.88],
    [mid+.020,tilt,.162,skin[k],.62],[mid,.007,.167,0x432b21,.66],
    [mid-.001,.0005,.17,0x301e18,.65]]){
    vertex(j*x,eye+y,d,col,gain)
   }
   for(let i=0;i<4;i++){
    const m=f+i,n=f+(i+1)%4
    if(j>0)tri.push(m,n,f+4)
    else tri.push(n,m,f+4)
   }
   const brow=pos.length/3
   vertex(j*(mid-.020),eye+.015,.164,style.hair,.97)
   vertex(j*(mid+.006),eye+.024,.164,style.hair,1.24)
   vertex(j*(mid+.024),eye+.015+tilt,.158,style.hair,1.5)
   vertex(j*mid,eye+.015,.166,style.hair,.9)
   if(j>0)tri.push(brow,brow+3,brow+1,brow+3,brow+2,brow+1)
   else tri.push(brow,brow+1,brow+3,brow+3,brow+1,brow+2)
  }
  if(!camera){
   const grin=.005+.0065*cos(phase*4),f=pos.length/3
   const gap=.005+.008*Math.max(0,sin(phase*8))
   for(const j of [-1,0,1]){
    const h=chin+.046+(j?grin:0)
    vertex(.028*j,h-(j?.001:gap),j?.161:.166,0xa55c50,.92)
    vertex(.028*j,h+(j?.002:.004),j?.162:.165,0x673028,.86)
   }
   tri.push(f,f+2,f+1,f+1,f+2,f+3,f+2,f+4,f+3,f+3,f+4,f+5)
   const nose=pos.length/3
   vertex(-.016,chin+.078,.164,skin[k],.65)
   vertex(.016,chin+.078,.164,skin[k],.77)
   vertex(0,chin+.084,.187+.005*cos(phase),skin[k],1.58)
   vertex(0,eye+.013,.162,skin[k],1.11)
   tri.push(nose,nose+2,nose+3,nose+2,nose+1,nose+3,nose,nose+1,nose+2)
  }
  // Store the offsets from the base of the skull at bind time.
  // Only head vertices move. Cameras stay against their operators'
  // faces, and waving hands stay at the independent flag anchors.
  if(!camera){
   const h=chin+.016
   const X=(rock+head*clip((h-1.51)*5))*a.width,Z=(.039+push*(h-.926))*a.width
   const x=a.x+c*X+s*Z,z=a.z+c*Z-s*X
   const yaw=Math.round(Math.atan2(s,c)*127/Math.PI),timing=1+Math.round(126*(phase/(2*Math.PI)%1))
   while(gaze.length<4*(neckStart+contour.length))gaze.push(0)
   for(let i=neckStart+contour.length;i<pos.length/3;i++){
    gaze.push(Math.round(317*(pos[3*i]-x)),Math.round(317*(pos[3*i+2]-z)),yaw,timing)
   }
  }
  const trousers=[0x343745,0x967c52,0x243952,0x423a31,0x303451,0x243955,0x685a4d,0x162734][k]
  if(standing){
   // Both feet stay on the tread. The pelvis, head pivot, hand and pole
   // rise together. Keep the lower body in the upper-tier batches.
   for(const j of [-1,1]){
    const base=pos.length/3
    for(const [height,radius,reach,shade] of [[.46-standing,.061,.19,.47],[.74-standing*.43,.079,.166,.78],[.959,.106,.068,.98]]){
     for(const [dx,dz] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
      vertex(j*.109+dx*radius,height,reach+dz*radius,trousers,shade*(dz>0?1:.63))
     }
    }
    for(let k=0;k<8;k++){
     const i=base+k,l=base+(k%4===3?k-3:k+1)
     tri.push(i,l,l+4,i,l+4,i+4)
     if(low){
      profile.push(...tri.slice(-6))
      if(k%4===0){far.push(...tri.slice(-6));tiny.push(...tri.slice(-6))}
     }
    }
   }
  }else if(!low){
   form(trousers,
     [[.743,.187,.172,.224,.48],[.957,.238,.241,.22,.8],[1.015,.165,.165,.186]])
  }
  if(a.row===0)for(const j of [-1,1]){
   const f=pos.length/3
   for(let i=0;i<2;i++){
    const leg=(j*.125)+(i?.077:-.077)
    vertex(leg,.921,.121,trousers,.63)
    vertex(leg,.969,.399,trousers,1.15)
    vertex(leg,.86,.409,trousers,.77)
    vertex(j*.125+(i?.051:-.051),.537,.352,k===1||k===5||k===6?skin[k]:trousers,.46)
   }
   for(let r=0;r<3;r++){
    tri.push(f+r,f+r+1,f+r+5,f+r,f+r+5,f+r+4)
    if(low)profile.push(...tri.slice(-6))
    if(low&&r===2)tiny.push(f+r,f+r+1,f+r+5,f+r,f+r+5,f+r+4)
    if(low&&r!==0)far.push(f+r,f+r+1,f+r+5,f+r,f+r+5,f+r+4)
   }
  }
  // In the upper seats, reserve negative attention phases for a pair
  // of free hands. Encode the move from lap to chest in the same bytes
  // used for head pivots. Leave flags, programmes and cameras alone.
  const free=upper&&!camera&&!paper&&!a.corner&&a.team===undefined&&k!==7
  const pulse=1+Math.round(126*(.5+.5*sin(phase*13.71)))
  function applause(first:number,count:number,side:number,weight:number,elbow=false){
   if(!free)return
   while(gaze.length<first*4)gaze.push(0)
   for(let i=0;i<count;i++){
    const y=(elbow?.059:.29-.032*side)*a.size
    // Store the seated yaw, signed arm side and weight. The vertical
    // component also distinguishes elbow (below 0.1 m) from palm.
    gaze.push(Math.round(Math.atan2(s,c)*127/Math.PI),side*Math.round(127*weight),Math.round(y*254),-pulse)
   }
  }
  // Creased triangles run around the outside of each forearm. They
  // terminate at the lap, a programme or the two eyepieces. Fingers
  // and raised cameras use separate volumes in the close-range model.
  for(const j of [-1,1]){
   const holding=a.corner===j,raising=holding&&a.sweden
   const waving=holding||a.team!==undefined&&j===1
   const high=holding?.057:standing&&waving?.31+.074*sin(phase):0
   const elbow=waving?1.262+.79*high:camera?1.345:1.135+.05*sin(phase+2*j)
   const hand=waving?1.506+high:camera?chin+.118:paper?1.206+page+(look?j*tilt:0):k===7?1.091:1.036+j*.032
   const x=j*(waving?.221:camera?.103:paper?.159:k===7?.16:.06)
   const reach=holding?.433:waving?.35-.29*high:camera?.242:paper?.31:.337
   const e=j*(chest-.014),z=camera?.232:.143
   if(!low||waving||camera||free){
    const armStart=tri.length,start=pos.length
    // Keep the forearm solid in oblique views. Build its sections
    // normal to the long axis and carry a smaller hand past the wrist.
    const shoulder=V(j*(chest-.052),1.406,.037)
    const joint=raising?V(j*.312,1.59,.244):V(j*(chest-.004),elbow,camera?.234:.111)
    const palm=raising?V(j*.202,1.899,.357):V(x,hand,reach)
    const bent=camera||free||raising
    const axis=V(),side=V(),up=V()
    const ring=(a:T.Vector3,b:T.Vector3,layers:number[][])=>{
     axis.subVectors(b,a).normalize()
     const sides=raising?6:low&&!camera?3:4
     // A camera at eye level bends the elbow sharply. Share one
     // cross-section at the bend, perpendicular to the bisector.
     const continuation=bent&&a===joint
     const bisect=bent&&b===joint?V().subVectors(palm,joint).normalize().add(axis).normalize():axis
     for(let k=continuation?1:0;k<layers.length;k++){
      const direction=k===layers.length-1?bisect:axis
      side.set(1,0,0).cross(direction).normalize()
      up.crossVectors(direction,side)
      const [along,radius,scale,col,light]=layers[k]
      const u=a.x+(b.x-a.x)*along,v=a.y+(b.y-a.y)*along,w=a.z+(b.z-a.z)*along
      const first=pos.length/3
      applause(first,sides,j,clip(along),a!==joint)
      for(let i=0;i<sides;i++){
       const angle=2*Math.PI*(i+.5)/sides,dx=radius*cos(angle),dy=radius*sin(angle)*scale
       vertex(u+side.x*dx+up.x*dy,v+side.y*dx+up.y*dy,w+side.z*dx+up.z*dy,col,light)
       if(k){
        const h=first+i,q=first+(i+1)%sides
        tri.push(h-sides,q-sides,h,q-sides,q,h)
       }
      }
     }
    }
    ring(shoulder,joint,[
     [-.1,.087,1.18,cloth,1.1],[.56,.084,1.06,cloth,.99],
     [.59,.069,1,skin[k],.59],[bent?1:1.1,camera?.079:.064,camera?.85:.98,skin[k],.81]
    ])
    ring(joint,palm,[
     [-.08,.065,1,skin[k],.91],
     ...(bent?[[.24,.066,1,skin[k],.92]]:[]),
     [.76,.04,1,skin[k],.79],
     [1,free?.064:.049,1.21,skin[k],1.03],
     ...(raising?[[1.1,.045,1,skin[k],1.12]]:[]),
     [1.17,free?.026:.009,1,skin[k],.83]
    ])
    if(waving)place(palm.x,palm.y,palm.z,a.grip=V())
    if(raising){
     const pivot=V()
     place(shoulder.x,shoulder.y,shoulder.z,pivot)
     arms.push({person:a,shoulder:pivot,start,end:pos.length})
    }
    // A raised arm has a narrow silhouette and a flag at its tip.
    // Retain it even at a grazing angle or it can vanish behind a
    // single back-facing triangle, leaving the staff floating.
    if(low&&waving){
     const arm=tri.slice(armStart)
     far.push(...arm);tiny.push(...arm);profile.push(...arm)
    }
    if(!low||waving)continue
   }
   // Keep the simplified silhouette at distance. Camera operators
   // use closed arms in the near range, including compact scenery.
   const cheap=tri.length,f=pos.length/3
   vertex(j*(chest-.06),1.407,.115,cloth,1.08)
   vertex(j*(chest+.023),elbow,z,skin[k],.8)
   vertex(j*(chest-.056),elbow+.039,z+.075,skin[k],1.04)
   vertex(x,hand,reach,skin[k],.88)
   vertex(x-j*.047,hand+.034,reach-.026,skin[k],.77)
   const t=(i:number,b:number,d:number)=>j<0?tri.push(f+i,f+d,f+b):tri.push(f+i,f+b,f+d)
   // Wrap the sleeve from the shoulder to the upper arm. Keep
   // this separate from the hand so flag grips stay on the wrist.
   const sleeve=pos.length/3
   vertex(j*(chest-.081),1.448,.12,cloth,1.19)
   vertex(j*(chest+.021),1.403,.039,cloth,1.16)
   vertex(j*(chest+.037),.4*1.403+.6*elbow,z*.65+.04,cloth,.73)
   vertex(j*(chest-.058),.4*1.403+.6*elbow+.027,z*.65+.105,cloth,.96)
   if(j>0)tri.push(sleeve,sleeve+3,sleeve+2,sleeve,sleeve+2,sleeve+1)
   else tri.push(sleeve,sleeve+2,sleeve+3,sleeve,sleeve+1,sleeve+2)
   if(low){
    profile.push(...tri.slice(-6))
    far.push(...tri.slice(-6))
    if(j>0)tiny.push(sleeve,f+2,f+1,f+2,f+3,f+1)
    else tiny.push(sleeve,f+1,f+2,f+2,f+1,f+3)
   }
   t(0,2,1);t(2,3,1);t(2,4,3)
   if(low)profile.push(...tri.slice(-9))
   if(compact){
    vertex(e,elbow-.032,z-.031,skin[k],.54)
    t(1,3,9);t(0,1,9)
   }
   if(low){
    far.push(...tri.slice(compact?-15:-9,compact?-9:-3))
   }
   if(!compact){
    vertex(e-j*.058,elbow+.107,z-.031,cloth,.66)
    vertex(e,elbow-.034,z-.051,skin[k],.52)
    t(0,9,2);t(2,9,4);t(1,3,10);t(0,1,10)
   }
   if(free){
    applause(f,1,j,0,true)
    applause(f+1,2,j,1,true)
    applause(f+3,2,j,1)
    applause(f+5,2,j,0,true)
    applause(f+7,2,j,.6,true)
    applause(f+9,pos.length/3-f-9,j,1,true)
   }
   if(camera||free)proxy.push(...tri.splice(cheap))
  }
  // Preserve the raised sleeve, hand or programme in silhouette.
  if(paper)patch(0,1.207+page,.136,.088,.36,athens?paperStock[Math.floor(phase*8)%4]:0xeee7d8,tilt,-.043)
  if(camera){
   // Local +Z runs from the eyes towards the arena. In the near
   // range a tapered barrel carries a recessed, blue-grey front glass.
   // At distance the lower detail ranges keep the original dark patch.
   const y=chin+.117,ink=0x20262c
   if(low){
    const mark=tri.length
    patch(0,y,.104,.058,.273,0x13202a)
    proxy.push(...tri.splice(mark))
   }
   const binocular=k===6
   if(!binocular){
    const f=pos.length/3
    for(const depth of [.16,.262])for(const j of [-1,1])for(const sign of [-1,1]){
     vertex(.096*sign,y+.052*j,depth,j>0?0x414849:ink)
    }
    for(const [a,b] of [[0,1],[1,3],[3,2],[2,0]]){
     tri.push(f+a,f+b,f+a+4,f+b,f+b+4,f+a+4)
    }
    tri.push(f+4,f+5,f+7,f+4,f+7,f+6)
    patch(-.05,y+.049,.027,.01,.263,0x738087)
   }else patch(0,y,.034,.014,.26,ink)
   for(const j of binocular?[-1,1]:[0]){
    const x=j*.05,radius=binocular?.041:.055
    const sides=low?6:8,depth=binocular?.334:.369
    const start=pos.length/3
    for(const [z,r,col] of [[binocular?.168:.237,.82,ink],[depth,1,0x414853],[depth+.002,.76,0x142332]]){
     for(let i=0;i<sides;i++){
      const angle=i*2*Math.PI/sides
      vertex(x+r*radius*cos(angle),y+r*radius*sin(angle),z,col,.85+.46*sin(angle))
     }
    }
    const centre=pos.length/3
    vertex(x,y,depth-.006,0x5f96b9)
    for(let i=0;i<sides;i++){
     const a=start+i,b=start+(i+1)%sides
     for(const offset of [0,sides]){
      const u=a+offset,v=b+offset
      tri.push(u,v,u+sides,v,v+sides,u+sides)
     }
     tri.push(a+2*sides,b+2*sides,centre)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 while(gaze.length<4*pos.length/3)gaze.push(0)
 g.setAttribute('attention',new T.Int8BufferAttribute(gaze,4,true))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 // Compute normals for the distance-only silhouettes as well as
 // the near arms and glass. They have separate vertices.
 g.setIndex(low?tri.concat(proxy):tri);g.computeVertexNormals()
 if(bay&&arms.length)bay.raise=bindArms(g,arms)
 if(low){
  g.setIndex([...tri,...far,...tiny,...profile]);g.setDrawRange(0,tri.length)
  g.userData.near=tri.length
  g.userData.far=far.length
  g.userData.tiny=tiny.length
  g.userData.profile=profile.length
 }
 if(!upper)g.userData.ends=[...ends,pos.length/3]
 return g
}

// The Lambert crowd does not sample the arena environment map.
// Add the other two groups of lamps and diffuse ground reflection
// to the two existing directional lights. Scale in linear colour.
function terraceFill(c:Course){
 if(!c.night||(c.mode!==0&&c.mode!==3)||stops[c.circuit?.site??0].scene!=='athens')return
 return {
  axis:bankAxis(1,1).normalize(),
  cool:V(.26,.312,.38),warm:V(.413,.361,.273),
  ground:c.circuit?.sand?V(.236,.177,.117):V(.124,.166,.078)
 }
}
export type TerraceFill=ReturnType<typeof terraceFill>
export function terraces(sc:T.Scene,c:Course,low:boolean,bays:Bay[],guests:Patron[]=[]){
 const mat=new T.MeshLambertMaterial({vertexColors:true})
 // A shared clock taken from the replay drives the two static tiers.
 // Four signed bytes per vertex avoid streaming every spectator each
 // frame. The plain material remains usable on the WebGPU renderer.
 const watch=mat.clone(),target={value:new T.Vector3()}
 // The GPU adapter can load independently of this module. A scene
 // owns its live target even across development module replacements.
 sc.userData.terraceTarget=target.value
 const finish={value:V()}
 sc.userData.terraceFinish=finish.value
 const fill=terraceFill(c)
 sc.userData.terraceFill=fill
 watch.customProgramCacheKey=()=>fill?'terrace-banks':'terrace-attention'
 watch.onBeforeCompile=shader=>{
  shader.uniforms.competitor=target;shader.uniforms.applause=finish
  shader.vertexShader='attribute vec4 attention; uniform vec3 competitor, applause;\n'+shader.vertexShader
   .replace('#include <beginnormal_vertex>',`
    #include <beginnormal_vertex>
    vec2 offsetXZ=attention.xy*.4;
    mat2 turnHead=mat2(1.);
    float nod=0.;
    if(attention.w>0.){
     float facing=attention.z*3.14159265;
     vec2 delta=competitor.xz-position.xz+offsetXZ;
     float side=dot(delta,vec2(cos(facing),-sin(facing)))*inversesqrt(1.+dot(delta,delta));
     float phase=attention.w*6.2831853;
     float glance=competitor.y*(.74+.39*attention.w)+phase;
     float yaw=(.55+.22*sin(phase*3.))*side+.092*sin(glance);
     turnHead=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw));
     objectNormal.xz=turnHead*objectNormal.xz;
     nod=.008*sin(1.63*glance+phase);
    }
   `)
   .replace('#include <begin_vertex>',`
    #include <begin_vertex>
    transformed.xz+=turnHead*offsetXZ-offsetXZ;
    transformed.y+=nod;
    if(attention.w<0.&&applause.x>0.){
     float id=-attention.w;
     float age=applause.x-.13-.39*id;
     float lift=smoothstep(0.,.31,age);
     float cycle=max(0.,age-.24)*(2.12+1.29*id);
     float close=pow(abs(sin(3.141593*cycle)),3.);
     float amount=abs(attention.y);
     float palm=step(.2,attention.z);
     float yaw=attention.x*3.141593;
     vec3 joint=vec3(.012,.061,.015);
     vec3 hand=vec3(.082-.099*close,.5*attention.z+.016*close,-.031);
     vec3 d=mix(joint*mix(amount,1.,palm),hand,palm*amount);
     d.x*=sign(attention.y);
     transformed+=lift*vec3(dot(d.xz,vec2(cos(yaw),sin(yaw))),d.y,d.z*cos(yaw)-d.x*sin(yaw));
    }
   `)
  if(fill){
   shader.uniforms.bankAxis={value:fill.axis};shader.uniforms.cool={value:fill.cool}
   shader.uniforms.warm={value:fill.warm};shader.uniforms.bounce={value:fill.ground}
   shader.vertexShader='uniform vec3 bankAxis,cool,warm,bounce; varying vec3 spill;\n'+shader.vertexShader
    .replace('#include <defaultnormal_vertex>',`
     #include <defaultnormal_vertex>
     float lateral=dot(objectNormal.xz,bankAxis.xz);
     float rise=objectNormal.y*bankAxis.y+.09;
     spill=cool*max(0.,rise+lateral)+warm*max(0.,rise-lateral)
          +bounce*(.83-.67*objectNormal.y);
    `)
   shader.fragmentShader='varying vec3 spill;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`
     #include <color_fragment>
     totalEmissiveRadiance+=diffuseColor.rgb*spill;
    `)
  }
 }
 const athens=(c.mode===0||c.mode===3)&&stops[c.circuit?.site??0].scene==='athens'
 const group=(p:Patron[],name:string,bay?:Bay)=>{
  const m=new T.Mesh(distant(p,low,name==='rear',athens,bay),watch)
  m.name='Tier '+name;m.userData.patrons=p.length
  if(low){
   const g=m.geometry
   g.computeBoundingSphere()
   const center=g.boundingSphere!.center
   const inward=new T.Vector3()
   for(const person of p){
    inward.x+=sin(person.yaw)
    inward.z+=cos(person.yaw)
   }
   inward.normalize()
   const delta=new T.Vector3()
   // Select from the actual camera so a replay zoom can restore detail
   // immediately, independent of the horse's position or the last seek.
   m.onBeforeRender=(renderer,scene,cam)=>{
    const lens=cam as T.PerspectiveCamera
    delta.setFromMatrixPosition(lens.matrixWorld).sub(center)
    const distance=delta.length()
    // A metre of height projects to about 16 pixels at this limit on
    // a 384-line buffer. Keep the original range at steep angles and
    // at larger drawing sizes where the missing detail would be visible.
    const focal=.5*renderer.domElement.height*lens.projectionMatrix.elements[5]
    const far=lens.isPerspectiveCamera&&inward.dot(delta)>.67*distance&&distance>Math.max(24,focal/16)
    const tiny=far&&distance-g.boundingSphere!.radius>Math.max(30,focal/8)
    // At grazing angles keep a closed profile. Restore fine features
    // when zooming or passing a bay on the near rail.
    const profile=!far&&lens.isPerspectiveCamera&&inward.dot(delta)>0&&distance-g.boundingSphere!.radius>Math.max(30,focal/10)
    if(profile)g.setDrawRange(g.userData.near+g.userData.far+g.userData.tiny,g.userData.profile)
    else if(tiny)g.setDrawRange(g.userData.near+g.userData.far,g.userData.tiny)
    else g.setDrawRange(far?g.userData.near:0,far?g.userData.far:g.userData.near)
   }
  }
  sc.add(m);return m
 }
 const guestsAt=guests.length?deckParty(sc,guests,low,palette,stops[c.circuit?.site??0].scene==='alpine'):undefined
 const front=bays.map(b=>{
  const depth=low?3:4
  const people=b.people.filter(p=>p.row<depth)
  group(b.people.filter(p=>p.row>=depth),'rear',b)
  const mesh=group(people,'front')
  const p=mesh.geometry.getAttribute('position') as T.BufferAttribute
  p.setUsage(T.DynamicDrawUsage)
  return {...b,people,mesh,atRest:p.array.slice(),moved:false}
 })
 const cap=Array.from({length:8},(_,k)=>front.reduce((n,b)=>n+b.people.filter(a=>a.kind===k).length,0))
 const batches:T.InstancedMesh[]=[]
 const parts=Array.from({length:8},(_,k)=>{
  const f=figure(k,low,false,true,palette[0][k])
  const add=(geo:T.BufferGeometry,label:string,capacity=cap[k])=>{
   const m=new T.InstancedMesh(geo,mat,Math.max(1,capacity))
   m.name='Terrace '+k+' '+label
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;m.visible=false
   m.frustumCulled=false
   batches.push(m);sc.add(m);return m
  }
  // The three heads share a total capacity equal to the occupied
  // front seats of this body type, regardless of the viewing distance.
  const sizes=[0,1,2].map(v=>front.reduce((n,b)=>n+b.people.filter(a=>a.kind===k&&appearance(a.phase)===v).length,0))
  const heads=[add(f.head,'head',sizes[0])]
  const tops=palette.map((row,index)=>{
   if(!index)return add(f.body,'0 body')
   const spare=figure(k,low,false,true,row[k],index)
   spare.base.dispose();heads.push(add(spare.head,index+' head',sizes[index]))
   return add(spare.body,index+' body')
  })
  return {legs:add(f.base,'legs'),tops,heads}
 })
 const anchor=new T.Matrix4(),pivot=new T.Matrix4(),body=new T.Matrix4(),head=new T.Matrix4()
 const scale=V(),tint=new T.Color(),rotation=new T.Euler(0,0,0,'YXZ')
 return (s:Float32Array,touchdown=Infinity)=>{
  finish.value.x=(c.mode===0||c.mode===3)&&s[19]<0&&s[24]===c.g.length-1&&Number.isFinite(touchdown)?touchdown:0
  const time=s[0]/120,x=s[1],z=-s[2]
  target.value.set(x,time,z)
  guestsAt?.(x,z,time)
  let rail=-1,age=Infinity
  if(c.mode!==1)for(let i=0;i<c.g.length;i++){
   const tick=Math.abs(s[64+i]),delta=(s[0]-tick)/120
   if(tick&&delta>=0&&delta<age&&delta<3.25){rail=i;age=delta}
  }
  const point=rail<0?undefined:c.g[rail].p
  for(const m of batches)m.count=0
  for(const b of front){
   const dist=Math.hypot(x-b.x,z-b.z)
   b.mesh.visible=dist>(low?12.8:23)
   const distance=point?Math.hypot(point[0]-b.x,point[1]+b.z):Infinity
   if(!b.mesh.visible&&b.moved){
    // A pass beside the stand may replace a reacting block with the
    // articulated figures. Do not preserve a hidden lean across seeks.
    const attribute=b.mesh.geometry.getAttribute('position') as T.BufferAttribute
    attribute.array.set(b.atRest);attribute.needsUpdate=true;b.moved=false
   }
   if(b.mesh.visible){
    // Lean the first rows toward a falling rail, measured from their
    // fixed seat. Always start from the original positions on a seek.
    // Only copy the rest buffer when releasing an earlier lean.
    // A first reaction already starts with those positions. Skip
    // untouched banks during the delay and after the response.
    const active=distance<66&&age>.124+distance*.0073&&age<1.76+.278+distance*.0073
    if(b.moved||active){
     const p=b.mesh.geometry.getAttribute('position') as T.BufferAttribute
     const ends=b.mesh.geometry.userData.ends as number[]
     let changed=false
     if(b.moved)p.array.set(b.atRest)
     if(active)for(let j=0;j<b.people.length;j++){
      const a=b.people[j],lean=response(age,distance,a.phase)
      if(lean<=0)continue
      changed=true
      const dx=.132*sin(a.yaw),dz=.132*cos(a.yaw)
      for(let h=ends[j];h<ends[j+1];h++){
       const k=3*h,weight=clip((b.atRest[k+1]-a.y-.46)*1.3)*lean
       if(weight===0)continue
       p.array[k]+=dx*weight
       p.array[k+1]-=.038*weight
       p.array[k+2]+=dz*weight
      }
     }
     if(changed||b.moved)p.needsUpdate=true
     b.moved=changed
    }
    continue
   }
   for(const a of b.people){
    const g=parts[a.kind],i=g.legs.count
    if(i>=g.legs.instanceMatrix.count)throw Error('Spectator batch too small')
    const lean=response(age,distance,a.phase)
    const view=Math.atan2(x-a.x,z-a.z)-a.yaw
    const camera=a.kind===0||a.kind===6
    const tracking=Math.tanh(sin(view)*1.24)*(.62+.27*sin(a.phase*2))
    const swing=tracking*(camera?.85:.26),attend=tracking*(camera?.06:.67)
    const quiet=c.mode===1?.31:1
    const shift=.019*quiet*Math.sin(time*1.43+a.phase)+.19*lean
    // Keep both feet and the point of support fixed as the upper body turns.
    anchor.makeRotationY(a.yaw).scale(scale.set(a.width,a.size,a.width)).setPosition(a.x,a.y-.46*a.size,a.z)
    body.makeRotationFromEuler(rotation.set(a.lean+shift,swing,.023*sin(a.phase*4+time*.7))).setPosition(0,.926,0)
    body.multiply(pivot.makeTranslation(0,-.926,0)).premultiply(anchor)
    head.makeRotationFromEuler(rotation.set(.063+.034*cos(a.phase+time)*quiet,attend+shift,-shift))
    head.setPosition(0,1.56,.04).premultiply(body)
    for(const [m,transform] of [[g.legs,anchor],[g.tops[a.shirt],body],[g.heads[appearance(a.phase)],head]] as const){
     if(m===g.tops[a.shirt])fabric(a.phase,tint).multiplyScalar(a.shade)
     else tint.setScalar(a.shade)
     m.setColorAt(m.count,tint);m.setMatrixAt(m.count,transform);m.count++
    }
   }
  }
  for(const m of batches){
   m.visible=m.count>0
   if(!m.visible)continue
   m.instanceMatrix.needsUpdate=true;m.instanceColor!.needsUpdate=true
  }
 }
}
