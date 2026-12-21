import {pasture} from './pasture'
import * as T from 'three'
import {terrain,suggested,type Course} from '../content/courses'
import {rand,clip} from './mesh'

// Short sunburnt grass, dry awns, and patches of deeper green around
// the route. The strip beside the hoof line thins toward the centre.
export function tussock(low:boolean){
 const xyz:number[]=[],rgb:number[]=[],indices:number[]=[]
 const r=rand(8441)
 function vertex(x:number,y:number,z:number,light:number){
  xyz.push(x,y,z)
  rgb.push(light*1.09,light,light*.76)
  return xyz.length/3-1
 }
 for(let i=0;i<(low?12:19);i++){
  const seed=i%6===2
  const a=i*2.3999,u=Math.cos(a),v=Math.sin(a),d=r()*.16
  const x=d*u,z=d*v,w=seed?.005:low?.023:.019
  const h=(seed?.28:.107)+r()*.111,lean=seed?.05:.057+.087*r(),light=.64+.48*r()
  const m=vertex(x+w*v,-.015,z-w*u,.18)
  vertex(x-w*v,-.015,z+w*u,.21)
  const far=x+lean*u+.044,deep=z+lean*v
  if((!low&&i%4===0)||seed){
   vertex(x+.34*lean*u+.012+w*v*.54,h*.6,z+.34*lean*v-w*u*.54,light*.74)
   vertex(x+.34*lean*u+.012-w*v*.54,h*.6,z+.34*lean*v+w*u*.54,light*.92)
   vertex(far,h,deep,light)
   indices.push(m,m+1,m+2,m+1,m+3,m+2,m+2,m+3,m+4)
  }else{
   vertex(far,h,deep,light)
   indices.push(m,m+1,m+2)
  }
  if(seed){
   vertex(far-.02*u-.01+.011*v,h-.06,deep-.023*v-.011*u,1.28)
   vertex(far-.02*u-.01-.011*v,h-.06,deep-.023*v+.011*u,1.56)
   vertex(far+.014*u+.01,h+.034,deep+.01*v,1.47)
   indices.push(m+5,m+6,m+7)
  }
 }
 // A low dark rosette under the roots, with blades occluding the centre.
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3,u=Math.cos(a),v=Math.sin(a)
  const m=vertex(0,.017,0,.19)
  vertex(.085*u+.04*v,-.004,.085*v-.04*u,.33)
  vertex(.125*u-.04*v,.003,.125*v+.04*u,.51)
  indices.push(m,m+1,m+2)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 return geo
}

// Index both lines by the same local grid used to fill new strips.
// Leave room to jump through the water and across the open trenches.
// Share the same route and alternate-line index with hoof audio.
// A course has immutable geometry throughout a ride.
const fields=new WeakMap<Course,(x:number,v:number)=>number>()
export function margin(c:Course){
 const cached=fields.get(c)
 if(cached)return cached
 const branch=suggested(c,true)
 const grid=new Map<number,number[]>()
 const key=(x:number,v:number)=>Math.floor(x/6)*4096+Math.floor(v/6)
 function block(x:number,v:number,w:number){
  const id=key(x,v)
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
   const n=id+a*4096+b
   let row=grid.get(n)
   if(!row)grid.set(n,row=[])
   row.push(x,v,w)
  }
 }
 for(const [i,[x,v]] of c.route.entries()){
  const width=3.19+.44*Math.sin(.12*x+.32*v)+.21*Math.cos(.76*x-.13*v)
  block(x,v,width)
  const b=branch[i]
  if(b[0]!==x||b[1]!==v)block(...b,2.93)
 }
 for(const g of c.g){
  const wet=g.num===11||g.num===26
  const width=wet?g.w/2+3.72:g.w/2+.91
  for(let u=-width;u<width+.49;u+=.5)for(let l=-1;l<=(wet?15:g.l+1);l++){
   block(g.p[0]+l*g.d[0]+u*g.d[1],g.p[1]+l*g.d[1]-u*g.d[0],.95)
  }
 }
 const clearance=(x:number,v:number)=>{
  const row=grid.get(key(x,v))
  if(!row)return 1
  let room=1
  for(let i=0;i<row.length;i+=3){
   const d=(x-row[i])**2+(v-row[i+1])**2,w=row[i+2]
   if(d<=w*w)return 0
   if(d<(w+room)**2)room=Math.sqrt(d)-w
  }
  return room
 }
 fields.set(c,clearance)
 return clearance
}

// Recycle a fixed neighbourhood. Jittered patches of different densities
// prevent even rows of stalks being revealed at speed.
export function verge(scene:T.Scene,c:Course,low:boolean){
 const room=margin(c),width=10,range=low?2:3,grid=2*range+1
 const geo=tussock(low),amount=low?66:77
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const patch=new T.InstancedMesh(geo,m,grid*grid*amount)
 patch.name='Attica verge'
 patch.receiveShadow=true
 patch.frustumCulled=false
 patch.instanceMatrix.setUsage(T.DynamicDrawUsage)
 patch.instanceColor=new T.InstancedBufferAttribute(new Float32Array(patch.count*3),3).setUsage(T.DynamicDrawUsage)
 scene.add(patch)
 const matrix=new T.Matrix4(),size=new T.Vector3(),tint=new T.Color()
 // Cache the resting transforms in world cells, packing only the
 // currently visible plants into the draw buffer.
 const capacity=patch.count
 const roots=new Float32Array(16*capacity),tints=new Float32Array(3*capacity)
 const cells=Array.from({length:grid*grid},()=>({x:Infinity,v:Infinity}))
 const wrap=(n:number)=>(n%grid+grid)%grid
 let lastX=Infinity,lastV=Infinity,oldA=Infinity,oldB=Infinity
 function fill(a:number,b:number){
  const index=wrap(a)*grid+wrap(b),cell=cells[index]
  if(cell.x===a&&cell.v===b)return
  cell.x=a;cell.v=b
  const r=rand(Math.imul(a,12255671)^Math.imul(b,349125177)^873851)
  let x=0,v=0,h=0
  for(let i=0;i<amount;i++){
   if(i%3===0){
    x=(a+r())*width;v=(b+r())*width
    h=.77+.27*Math.sin(.73*x+.13*v)*Math.cos(.35*v-.2*x)+.35*r()
   }
   const t=index*amount+i,u=x+2.14*(r()-.5),w=v+2.14*(r()-.5)
   const y=terrain(u,w),s=h*(.49+.96*r())*room(u,w)
   // Avoid a singular instance transform when the root lies on the track.
   matrix.makeRotationY(r()*6.283).scale(size.set(1.76,h*(.51+.41*r()),1.73).multiplyScalar(Math.max(.01,s)))
   matrix.setPosition(u,y-(s<.025?.15:.003),-w)
   matrix.toArray(roots,16*t)
   const tuft=clip(.38+.31*Math.cos(.4*x-.5*v)+.21*Math.sin(1.6*w)+.23*r())
   const green=.42*tuft+.58*pasture(u,w,y)
   tint.setRGB(.61-.37*green,.48-.145*green,.189-.11*green).multiplyScalar(.78+.42*r()).toArray(tints,t*3)
  }
 }
 return (s:Float32Array)=>{
  // Grow out of the ground before the boundary comes into view.
  // Quantised at 25 cm for repeatable sampling in slow motion.
  const x=Math.round(s[1]*4)/4,v=Math.round(s[2]*4)/4
  if(x===lastX&&v===lastV)return
  lastX=x;lastV=v
  const a=Math.floor(x/width),b=Math.floor(v/width)
  if(a!==oldA||b!==oldB){
   oldA=a;oldB=b
   for(let i=a-range;i<=a+range;i++)for(let j=b-range;j<=b+range;j++)fill(i,j)
  }
  const data=patch.instanceMatrix.array,far=(range*width-1.5)**2,start=(range*width-11)**2
  let count=0
  const colors=patch.instanceColor!.array
  for(let i=0;i<capacity;i++){
   const offset=16*i,r2=(roots[offset+12]-x)**2+(roots[offset+14]+v)**2
   if(r2>=far||roots[offset+5]<.012)continue
   const f=clip((far-r2)/(far-start)),scale=f*f*(3-2*f)
   if(scale<.024)continue
   const at=count*16
   for(let j=0;j<12;j++)data[at+j]=roots[offset+j]*scale
   for(let j=12;j<16;j++)data[at+j]=roots[offset+j]
   for(let j=0;j<3;j++)colors[3*count+j]=tints[3*i+j]
   count++
  }
  patch.count=count
  patch.instanceColor!.needsUpdate=patch.instanceMatrix.needsUpdate=true
 }
}
