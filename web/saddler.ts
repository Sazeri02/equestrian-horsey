// Sections of a close-contact jumping seat. The cantle is broad at
// the back, the waist narrows under the rider and the pommel rises
// over the front of the tree. All dimensions are in metres.
import * as T from 'three'
import {V,clip,mesh,rand} from './mesh'

type Cut={x:number,y:number,width:number,round:number,drop:number}
const cuts=[
 [-.343,1.668,0,0,0],
 [-.339,1.666,.049,.018,.005],
 [-.326,1.659,.095,.038,.017],
 [-.304,1.650,.142,.058,.036],
 [-.276,1.642,.173,.059,.046],
 [-.242,1.636,.191,.054,.050],
 [-.185,1.633,.198,.046,.052],
 [-.118,1.634,.184,.039,.043],
 [-.051,1.636,.158,.033,.032],
 [ .011,1.636,.136,.032,.026],
 [ .076,1.637,.122,.034,.023],
 [ .134,1.641,.115,.038,.027],
 [ .186,1.648,.117,.043,.036],
 [ .231,1.659,.122,.049,.047],
 [ .259,1.667,.114,.047,.052],
 [ .280,1.672,.095,.032,.043],
 [ .292,1.676,.062,.018,.022],
 [ .298,1.678,0,0,0]
]
function section(t:number):Cut{
 const i=Math.min(Math.floor(t),cuts.length-2),f=t-i,s=1-f
 const a=cuts[Math.max(0,i-1)],b=cuts[i],c=cuts[i+1],d=cuts[Math.min(cuts.length-1,i+2)]
 function sample(k:number){
  // Vertical tangent at both ends of the cut leather.
  const left=i?(c[k]-a[k])*.5:k>1?c[k]:0
  const right=i<cuts.length-2?(d[k]-b[k])*.5:k>1?-b[k]:0
  return b[k]*s*s*(1+2*f)+c[k]*f*f*(1+2*s)+f*s*(s*left-f*right)
 }
 return {x:sample(0),y:sample(1),width:sample(2),round:sample(3),drop:sample(4)}
}

function point(c:Cut,angle:number){
 const u=Math.sin(angle)
 return V(c.x,c.y+c.round*Math.cos(angle)-u*u*c.drop,u*c.width)
}

// One closed surface, including the underside of the cantle. Both
// ends terminate at a single vertex, without coincident cap faces.
export function seatShell(low:boolean){
 const rings=(cuts.length-1)*(low?1:4),n=low?18:40
 const pos:number[]=[],uv:number[]=[],colors:number[]=[],index:number[]=[]
 const base=new T.Color(0x382019),edge=new T.Color(0x281610),lining=new T.Color(0x190e0a)
 const shade=base.clone()
 for(let i=0;i<=rings;i++){
  const c=section(i*(cuts.length-1)/rings)
  for(let j=0;j<(i&&i<rings?n:1);j++){
   const a=2*Math.PI*j/n,q=point(c,a),h=Math.cos(a)
   pos.push(q.x,q.y,q.z)
   uv.push(q.x*7.5,q.z*7.5)
   // Burnish the centre and darken the return under the roll.
   shade.copy(base).lerp(edge,clip(1-h)).lerp(lining,clip(-h*2))
   const wear=Math.exp(-(((q.x+.068)/.19)**2+(q.z/.13)**2))
   shade.multiplyScalar(1+.23*wear*clip(h)).toArray(colors,colors.length)
  }
 }
 const end=pos.length/3-1
 for(let j=0;j<n;j++){
  const k=(j+1)%n
  index.push(0,1+k,1+j)
  for(let i=1;i<rings-1;i++){
   const start=(i-1)*n+1,a=start+j,b=start+k
   if(j<n/2)index.push(a,b,a+n,b,b+n,a+n)
   else index.push(a,b,b+n,a,b+n,a+n)
  }
  index.push(end-n+j,end-n+k,end)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(index);g.computeVertexNormals()
 return g
}

function perimeter(angle:number){
 const pts:T.Vector3[]=[],n=(cuts.length-1)*4
 for(let i=0;i<=n;i++)pts.push(point(section(i/4),angle))
 for(let i=n-1;i>0;i--)pts.push(point(section(i/4),-angle))
 return new T.CatmullRomCurve3(pts,true)
}

export function contactSeat(root:T.Group,low:boolean){
 const hide=new T.MeshStandardMaterial({vertexColors:true,roughness:.444})
 if(!low){
  hide.normalMap=calfskin()
  hide.normalScale.setScalar(.68)
  hide.addEventListener('dispose',()=>hide.normalMap?.dispose())
  mesh(root,thread(perimeter(1.165)),0xab7952)
 }
 mesh(root,seatShell(low),hide)
 mesh(root,new T.TubeGeometry(perimeter(1.515),low?96:240,.0032,low?5:8,true),0x4b2a1a)
 if(!low)mesh(root,new T.TubeGeometry(perimeter(1.293),240,.0011,5,true),0x170c09)
 return hide
}

// Periodic pebble grain. The height between neighbouring pores goes
// to zero at their shared boundary. Keep the burnished centres broad
// and the cuts narrow. Filter the relief as the camera pulls back.
export function calfskin(){
 const size=256,n=52,r=rand(17035)
 const cells=Array.from({length:n*n},()=>[.15+.7*r(),.15+.7*r(),.75+.25*r()])
 const h=new Float32Array(size*size),grain=new Uint8Array(size*size*4)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x*n/size,v=y*n/size
  let closest=4,next=4,rise=0
  for(let i=Math.floor(u)-1;i<=u+1;i++)for(let j=Math.floor(v)-1;j<=v+1;j++){
   const cell=cells[((j+n)%n)*n+(i+n)%n]
   const d=(u-i-cell[0])**2+(v-j-cell[1])**2
   if(d<closest){next=closest;closest=d;rise=cell[2]}
   else if(d<next)next=d
  }
  const ridge=Math.sqrt(next)-Math.sqrt(closest)
  h[x+size*y]=rise*(1-Math.exp(-5.2*ridge))+.11*r()
 }
 const height=(x:number,y:number)=>h[(x+size)%size+size*((y+size)%size)]
 const a=V()
 for(let i=0;i<h.length;i++){
  const x=i%size,y=Math.floor(i/size)
  a.set(.264*(height(x-1,y)-height(x+1,y)),.264*(height(x,y-1)-height(x,y+1)),1).normalize()
  grain[i*4]=Math.round((1+a.x)*127.5)
  grain[i*4+1]=Math.round((1+a.y)*127.5)
  grain[i*4+2]=Math.round((1+a.z)*127.5)
  grain[i*4+3]=255
 }
 const map=new T.DataTexture(grain,size,size)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true
 return map
}

// Space the thread by distance around the seat. Push each end under
// the surface. One indexed mesh keeps the cost independent of stitch count.
function thread(path:T.CatmullRomCurve3){
 path.arcLengthDivisions=1200
 const length=path.getLength(),n=Math.round(length/.0064)
 const positions:number[]=[],indices:number[]=[]
 const axis=V(),u=V(),v=V(),up=V(0,1,0),q=V()
 for(let j=0;j<n;j++){
  const t=(j+.5)/n
  const a=path.getPointAt(t-.36/n),b=path.getPointAt(t+.36/n)
  if(Math.abs(a.z)<.011)continue
  axis.subVectors(b,a).normalize()
  u.crossVectors(axis,up).normalize()
  v.crossVectors(axis,u).normalize()
  const start=positions.length/3
  for(let k=0;k<4;k++){
   const r=k===0||k===3?.00019:.00083
   for(let i=0;i<5;i++){
    const w=i*Math.PI*.4
    q.lerpVectors(a,b,[0,.18,.82,1][k]).addScaledVector(u,r*Math.cos(w)).addScaledVector(v,r*Math.sin(w))
    q.y+=r-.00055
    positions.push(q.x,q.y,q.z)
    if(k){
     const x=start+(k-1)*5+i,y=start+(k-1)*5+(i+1)%5
     indices.push(x,y,x+5,y,y+5,x+5)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
