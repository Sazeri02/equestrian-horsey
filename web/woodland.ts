import * as T from 'three'
import {terrain,xc} from '../content/courses'
import {singles} from '../content/field'
import {rand} from './mesh'

let atlas:HTMLImageElement|undefined,loading:Promise<void>|undefined
export function loadWoodland(){
 if(typeof Image==='undefined')return Promise.resolve()
 if(!loading){
  const image=new Image()
  image.src='./woodland.webp'
  loading=image.decode().then(()=>{
   if(image.naturalWidth===1024&&image.naturalHeight===1024)atlas=image
  },()=>{})
 }
 return loading
}

type Tree={x:number,z:number,y:number,w:number,h:number,tone:number,tile:number}
const interval=8,stride=64
const key=(x:number,z:number)=>x*4096+z
const {floor,cos,sin}=Math
// Leave an open corridor around every running line. The short
// practice approaches can cut the inside of a long sweeping bend.
export function clearance(){
 const occupied=new Set<number>()
 function protect(x:number,z:number){
  const i=floor(x/interval),j=floor(z/interval)
  for(let a=-7;a<=7;a++)for(let b=-7;b<=7;b++)if(a*a+b*b<52)
   occupied.add(key(i+a,j+b))
 }
 const seen=new Set<number>()
 for(const c of [xc,...singles]){
  for(const [x,v] of [c.spawn,...c.route]){
   const id=key(floor(x/interval),floor(-v/interval))
   if(!seen.has(id)){protect(x,-v);seen.add(id)}
  }
 }
 return occupied
}
let protectedLand:Set<number>|undefined
// Stable in world space. The same grove is visible from either side
// of a bend and when entering an isolated school from the menu.
export function copse(i:number,j:number){
 const mask=protectedLand??=clearance(),result:Tree[]=[]
 const r=rand(7159+Math.imul(i,32771)+Math.imul(j,98519))
 for(let m=0;m<stride/interval;m++)for(let n=0;n<stride/interval;n++){
  const a=i*stride/interval+m,b=j*stride/interval+n
  const x=(a+r())*interval,z=(b+r())*interval
  const dice=r(),width=r(),height=r(),tone=r(),species=r(),slot=floor(4*r())
  if(mask.has(key(a,b)))continue
  // Broad olive groves divided by grass clearings, dry stream beds
  // and denser stands of umbrella pine. Vary the direction of rows.
  const water=sin(x*.024+1.7*cos(z*.014)+z*.023)
  const field=sin(z*.057-x*.014)+.87*cos(x*.036+z*.013)+.48*sin(z*.121+x*.075)
  const density=.46+.24*field+.14*water
  if(dice>density)continue
  const row=species<.08?2:species<.51-.19*water?1:species<.86?0:3
  const w=[2.2+width*1.53,3.3+width*1.45,.88+width*.53,1.41+width*1.4][row]
  const h=[4.0+height*2.41,6+height*4,6+height*5,.93+height*1.42][row]
  result.push({x,z,y:terrain(x,-z),w,h,tone:.69+.47*tone,tile:row*4+slot})
 }
 return result
}

const capacity=12*12*64
// One indexed draw for all distant crowns. A five-metre locus is
// shared by the approach and reverse cameras, including on a seek.
export function woodland(scene:T.Scene,low:boolean,image=atlas){
 if(!image)return
 const layer=new T.Texture(image)
 layer.colorSpace=T.SRGBColorSpace
 layer.name='Attica tree line'
 layer.needsUpdate=true
 const geo=new T.BufferGeometry()
 const attribute=(name:string,size:number)=>{
  const a=new T.BufferAttribute(new Float32Array(capacity*4*size),size)
  geo.setAttribute(name,a.setUsage(T.DynamicDrawUsage));return a
 }
 const pos=attribute('position',3),uv=attribute('uv',2),color=attribute('color',4)
 const index=new Uint16Array(capacity*6)
 for(let i=0;i<capacity;i++){
  const a=i*4
  index.set([a,a+1,a+2,a+2,a+1,a+3],6*i)
 }
 geo.setIndex(new T.BufferAttribute(index,1))
 geo.setDrawRange(0,0)
 // The crown and its projected shadow use the same silhouettes.
 // Fit a three-by-three grid to the receiving slope so that four
 // smaller sections can follow a convex summit or a shallow hollow.
 const bed=new T.BufferGeometry()
 function groundAttribute(name:string,size:number){
  const a=new T.BufferAttribute(new Float32Array(capacity*9*size),size)
  bed.setAttribute(name,a.setUsage(T.DynamicDrawUsage));return a
 }
 const cast=groundAttribute('position',3),st=groundAttribute('uv',2),fade=groundAttribute('color',4)
 const faces=new Uint32Array(capacity*24)
 for(let i=0;i<capacity;i++)for(let j=0;j<4;j++){
  const a=i*9+j+(j>>1)
  faces.set([a,a+1,a+3,a+3,a+1,a+4],24*i+6*j)
 }
 bed.setIndex(new T.BufferAttribute(faces,1))
 bed.setDrawRange(0,0)
 const ground=new T.Mesh(bed,new T.MeshBasicMaterial({map:layer,color:0x221f2b,transparent:true,
  side:T.DoubleSide,opacity:.55,depthWrite:false,vertexColors:true}))
 ground.material.forceSinglePass=true
 ground.name='Attica tree line shade'
 ground.frustumCulled=false
 scene.add(ground)
 const mat=new T.MeshBasicMaterial({map:layer,alphaTest:.25,vertexColors:true,side:T.DoubleSide})
 const group=new T.Mesh(geo,mat)
 group.name='Attica tree line'
 group.frustumCulled=false
 scene.add(group)
 let lastX=Infinity,lastZ=Infinity
 const tiles=new Map<number,Tree[]>()
 const end=low?302:348
 return (s:Float32Array)=>{
  const x=Math.round(s[1]/5)*5,z=-Math.round(s[2]/5)*5
  if(x===lastX&&z===lastZ)return
  lastX=x;lastZ=z
  const left=floor((x-end)/stride),right=floor((x+end)/stride)
  const top=floor((z-end)/stride),bottom=floor((z+end)/stride)
  const used=new Set<number>()
  let count=0,shadow=0
  for(let i=left;i<=right;i++)for(let j=top;j<=bottom;j++){
   const k=key(i,j)
   used.add(k)
   let batch=tiles.get(k)
   if(!batch)tiles.set(k,batch=copse(i,j))
   for(const p of batch){
    const dx=p.x-x,dz=p.z-z,d2=dx*dx+dz*dz
    if(d2>end*end||d2<30*30)continue
    const d=Math.sqrt(d2)
    const opacity=Math.min(1,(d-30)/22,(end-d)/52)
    if(opacity<.25)continue
    const u=p.tile%4,v=3-floor(p.tile/4)
    const wx=2*p.w*dz/d,wz=-2*p.w*dx/d
    const base=p.y-p.h*.2-.056
    const lateral=2*p.w/Math.hypot(16,19)
    for(let row=0;row<3;row++)for(let col=-1;col<=1;col++){
     const height=(.8*row-.2)*p.h/31
     const u0=p.x-19*height+16*lateral*col
     const v0=p.z+16*height+19*lateral*col
     cast.setXYZ(shadow,u0,terrain(u0,-v0)+.035,v0)
     st.setXY(shadow,(u+.5+.496*col)/4,(v+.004+.496*row)/4)
     fade.setXYZW(shadow,1,1,1,opacity)
     shadow++
    }
    for(let m=0;m<4;m++){
     const side=(m&1)?1:-1,up=m>>1
     pos.setXYZ(count,p.x+side*wx,base+1.6*p.h*up,p.z+side*wz)
     uv.setXY(count,(u+.5+.496*side)/4,(v+.004+.992*up)/4)
     const shade=p.tone*(up?1.19:.62)
     color.setXYZW(count,shade,shade,shade*(up?.97:1.04),opacity)
     count++
    }
   }
  }
  for(const k of tiles.keys())if(!used.has(k))tiles.delete(k)
  geo.setDrawRange(0,count*1.5)
  bed.setDrawRange(0,shadow/9*24)
  for(const attr of [pos,uv,color,cast,st,fade]){
   attr.clearUpdateRanges()
   const vertices=attr===pos||attr===uv||attr===color?count:shadow
   if(vertices)attr.addUpdateRange(0,vertices*attr.itemSize)
   attr.needsUpdate=true
  }
 }
}
