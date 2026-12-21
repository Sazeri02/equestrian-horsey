// The south rail runs along the open front of the hospitality deck.
// All dimensions are in the south stand's local frame, +Z to the arena.
import * as T from 'three'
import {box,group,mesh,rand,rod,V} from './mesh'
import {pane} from './glazing'
import type {Patron} from './terrace'
import {stops} from '../content/circuit'

const {PI,sin,cos}=Math
const linen=0xfff9e8,webbing=0xe4dcc9,iron=0x34404a,deck=1.16
const eave=3.68,depth=5.11,fore=-7.951

// Four gores meet at a square head plate. Vary the pull between the
// diagonal seams across each face and let the skirt hang below the cord.
function canvas(width:number,rise:number,trim:number,gold:number,site:number,low:boolean){
 const points:number[]=[],rgb:number[]=[],indices:number[]=[]
 const tint=new T.Color()
 const corners=[V(-width/2,0,depth/2),V(width/2,0,depth/2),V(width/2,0,-depth/2),V(-width/2,0,-depth/2)]
 const n=low?6:12,rows=low?3:5
 function point(p:T.Vector3,col:number,gain=1){
  tint.set(col).multiplyScalar(gain)
  points.push(p.x,p.y,p.z);rgb.push(tint.r,tint.g,tint.b)
 }
 for(let side=0;side<4;side++){
  const a=corners[side],b=corners[(side+1)%4]
  const base=points.length/3
  for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
   const v=j/rows,u=i/n,slack=sin(PI*u)
   const p=a.clone().lerp(b,u).multiplyScalar(1-.972*v)
   p.y=rise*(.45*v+.55*v**3)-(.024+.072*v)*slack*(1-v)
   point(p,site===6&&i%3===1?0xe6b7a9:linen,i===n||!i?.72:.955-.115*slack+.034*cos(PI*i))
   if(j&&i){
    const k=points.length/3-1
    indices.push(k-n-2,k-n-1,k,k,k-1,k-n-2)
   }
  }
  // A pale underside carries a little light into the space. Separate
  // the normals along the hem so light cannot leak across the fold.
  const end=points.length/3
  for(let i=base;i<end;i++){
   point(V(points[i*3],points[i*3+1]-.021,points[i*3+2]),webbing,.74)
   if((i-base)%(n+1)&&i-base>n){
    const k=points.length/3-1
    indices.push(k,k-n-1,k-n-2,k-n-2,k-1,k)
   }
  }
  const steps=low?12:24
  for(let i=0;i<=steps;i++){
   const u=i/steps,p=a.clone().lerp(b,u)
   const fold=sin(PI*u*6)**2,scallop=(site===3||site===7?.112:.029)*fold
   const y=-.024*sin(PI*u)
   for(const [d,col] of [[0,linen],[.065,webbing],[.069,trim],[.18+scallop,trim],[.213+scallop,gold]]){
    p.y=y-d
    point(p,col,.95+.05*fold)
    if(i&&d){
     const k=points.length/3-1
     indices.push(k-6,k-5,k,k,k-1,k-6)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.userData.preserveTint=true
 g.setIndex(indices)
 g.computeVertexNormals()
 return g
}

// Low troughs alternate with clear sections of handrail. Model the
// flower heads and leaves together to keep a single structural batch.
function border(seed:number,trim:number,gold:number,low:boolean){
 const r=rand(seed)
 const points:number[]=[],rgb:number[]=[],ix:number[]=[],tint=new T.Color()
 function tuft(x:number,y:number,z:number,w:number,h:number,col:number){
  const base=points.length/3
  tint.set(col).multiplyScalar(.78+.42*r())
  points.push(x,y+h,z)
  rgb.push(tint.r,tint.g,tint.b)
  const a=PI*r()
  for(let j=0;j<5;j++){
   const t=a+2*PI*j/5
   points.push(x+w*cos(t),y+.037*(r()-.5),z+w*sin(t))
   rgb.push(.62*tint.r,.62*tint.g,.62*tint.b)
   ix.push(base,base+1+(j+1)%5,base+1+j)
  }
 }
 for(let j=0;j<(low?20:42);j++){
  const x=r()*1.69-.845,z=.31*r()-.155
  const y=.071*r()-.027
  tuft(x,y,z,.138,.125+.056*r(),j%3?0x426028:0x7c8d32)
  const col=j%3===0?gold:j%3===1?0xffeee0:trim
  for(let k=0;k<(low?1:3);k++){
   tuft(x+.105*(r()-.5),y+.114+.094*r(),z+.12*(r()-.5),.034+.024*r(),.023+.029*r(),col)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.userData.preserveTint=true
 g.setIndex(ix)
 g.computeVertexNormals()
 return g
}

export function marquee(st:T.Group,start:number,finish:number,site:number,low:boolean,guests:Patron[]){
 const {trim,gold}=stops[site],width=finish-start-2.7,centre=(start+finish)/2
 if(width<4.23)return
 const root=group(st,centre,0,0)
 root.name='Hospitality terrace'
 const count=Math.max(1,Math.round(width/6.22)),pitch=width/count
 const timber=site===2||site===4||site===9,frame=timber?0x64432d:0xe4e2d9
 const r=rand(46119+17*site+Math.floor(43*width))
 const z=fore-depth/2,rail=fore+1.76
 box(root,iron,0,.511,z+.88,width,1.022,depth+1.76)
 box(root,0x997252,0,deck-.075,z+.88,width,.15,depth+1.76).name='Deck boards'
 box(root,trim,0,deck-.356,rail,width,.52,.124)
 box(root,gold,0,deck-.129,rail+.065,width,.066,.042)
 box(root,0x2e3941,0,2.478,fore-depth+.131,width,2.673,.18)
 for(const bar of [fore-.152,fore-depth+.236]){
  box(root,iron,0,eave-.119,bar,width,.134,.135)
  box(root,linen,0,eave-.223,bar,width,.094,.175)
 }
 for(const y of [deck+.464,deck+.946])box(root,y<2?frame:gold,0,y,rail,width,.064,.069)
 const cloth=new Map<number,T.BufferGeometry>()
 for(let j=0;j<=count;j++){
  const x=pitch*j-width/2
  box(root,frame,x,deck+.478,rail,.087,.983,.092)
  box(root,gold,x,deck+1.006,rail,.122,.074,.134)
  for(const bar of [fore-.152,fore-depth+.236]){
   box(root,frame,x,2.45,bar,.118,2.68,.118)
   box(root,iron,x,1.337,bar,.174,.425,.17)
   box(root,gold,x,3.21,bar,.152,.104,.147)
   for(const k of [-1,1]){
    if((k<0&&!j)||(k>0&&j===count))continue
    rod(root,frame,V(x,3.038,bar),V(x+k*.597,3.685,bar),.042,.042,5)
   }
  }
  box(root,frame,x,3.593,z,.104,.108,depth-.21)
  if(j===0||j===count){
   box(root,gold,x,deck+.947,z+.88,.091,.068,depth+1.76)
   box(root,frame,x,deck+.443,z+.88,.084,.054,depth+1.76)
   for(const k of [-1,1])rod(root,frame,V(x,1.252,z+2.29*k),V(x,3.597,z-2.29*k),.032,.032,5)
  }
  if(j===count)break
  const u=x+pitch/2,along=centre+u
  // Leave the two outermost windows a diagonal view of the far
  // corner board. The upper seam of a high roof crosses that line
  // long before it reaches the edge of the officials' building.
  const outer=Math.abs(along)-pitch/2>27.32
  const rise=outer?(site===7?1.877:1.426):.415
  if(!cloth.has(rise))cloth.set(rise,canvas(pitch,rise,trim,gold,site,low))
  mesh(root,cloth.get(rise)!,linen,u,eave,z).name='Tension roof'
  box(root,linen,u,eave+rise-.008,z,.313,.088,.314).name='Roof cap'
  if(outer){
   rod(root,gold,V(u,eave+rise,z),V(u,eave+rise+.347,z),.069,.021,8).name='Finial'
   rod(root,frame,V(u,3.575,z),V(u,eave+rise,z),.058,.058,6)
  }
  pane(root,0x314558,u,2.585,fore-depth+.252,pitch-.14,2.072,.127)
  for(const k of [-1,1])box(root,frame,u+pitch*.201*k,2.581,fore-depth+.37,.068,2.15,.084)
  for(const k of [-1,0,1])box(root,frame,u+pitch*.25*k,deck+.472,rail,.047,.921,.051)
  const trough=u+(j%2?1:-1)*pitch*.226
  box(root,trim,trough,1.877,rail+.218,1.847,.398,.447)
  box(root,gold,trough,2.032,rail+.219,1.933,.069,.51)
  mesh(root,border(j*17547+31*site,trim,gold,low),linen,trough,2.079,rail+.228)
  const n=3+Math.floor(r()*3),dir=j%2?-1:1
  for(let i=0;i<n;i++){
   const dist=i<3?i*.866-.891+(r()-.5)*.115:(i-3)*.921-.397
   const px=along+dir*.171*pitch+dist
   const behind=i>=3
   const pz=rail-(behind?2.593:.886)-r()*.343
   guests.push({x:-px,y:deck,z:60-pz,yaw:PI-Math.atan2(px,60-pz)+.366*(r()-.5),
    size:.905+.118*r(),width:.858+.198*r(),kind:Math.floor(r()*8),
    shirt:Math.floor(r()*3),phase:2*PI*r(),lean:.016+.071*r(),
    shade:(behind?.55:.87)*(.85+.227*r()),row:0})
  }
 }
}
