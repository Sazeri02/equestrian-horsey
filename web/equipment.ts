import * as T from 'three'
import {V,mesh,loft,curve,group,oval,bake,box,rand} from './mesh'

// Diamond stitching in blanket space. Fade the recessed seam and its
// relief together before the weave drops below a pixel.
export function blanket(map:T.Texture,low:boolean){
 const mat=new T.MeshStandardMaterial({map,color:0xf1edda,roughness:.88,side:T.DoubleSide})
 if(low)return mat
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 quilt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nquilt=position;')
  s.fragmentShader='varying vec3 quilt;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 xy=vec2(quilt.x,quilt.y-.44*abs(quilt.z));
   vec2 uv=vec2(xy.x+xy.y,xy.x-xy.y)*17.;
   vec2 pitch=fwidth(uv);
   vec2 seam=abs(fract(uv)-.5);
   vec2 width=clamp(.57*pitch,.032,.45);
   vec2 thread=(1.-smoothstep(vec2(.0),width+.05,seam))*.07/width;
   float fade=1.-smoothstep(.25,.85,max(pitch.x,pitch.y));
   float crest=sin(6.283185*uv.x)*sin(6.283185*uv.y);
   diffuseColor.rgb*=1.+fade*(.052*crest-.275*max(thread.x,thread.y));
  `)
 }
 return mat
}

// Measured in metres. Chord spacing avoids a flat spot where the
// profile turns from the vertical wall into the top of the helmet.
function helmetProfile(){
 const stations=[
  [.025,.121,.103,-.012],[.029,.126,.106,-.012],[.04,.13,.108,-.012],
  [.07,.131,.109,-.013],[.091,.128,.107,-.014],[.111,.12,.102,-.017],
  [.136,.102,.084,-.019],[.155,.073,.062,-.018],[.168,.04,.037,-.018],
  [.173,.002,.002,-.016]
 ]
 const time=[0]
 for(let i=1;i<stations.length;i++){
  const [y,x,z]=stations[i], [a,b,c]=stations[i-1]
  time.push(time[i-1]+Math.hypot(y-a,(x-b+z-c)/2))
 }
 const slope=(i:number,j:number)=>{
  if(!j&&i===stations.length-1)return 0
  const a=Math.max(i-1,0),b=Math.min(i+1,stations.length-1)
  return (stations[b][j]-stations[a][j])/(time[b]-time[a])
 }
 const rings=[stations[0]]
 for(let i=1;i<time.length;i++)for(let k=1;k<=4;k++){
  const t=k/4,r=1-t,d=time[i]-time[i-1]
  rings.push(stations[i].map((v,j)=>stations[i-1][j]*r*r*(1+2*t)+v*t*t*(1+2*r)
   +d*t*r*(r*slope(i-1,j)-t*slope(i,j))))
 }
 return rings
}

// Split the rear seam for UV interpolation, then weld its normals.
// The last two millimetres at the pole are covered by the top button.
function cap(rings:number[][]){
 const n=128,w=n+1,p=[],uv=[],idx=[]
 let distance=0
 for(let i=0;i<rings.length;i++){
  const [y,x,z,c]=rings[i]
  if(i){
   const [h,a,b]=rings[i-1]
   distance+=Math.hypot(h-y,(a-x+b-z)/2)
  }
  for(let j=0;j<=n;j++){
   const a=(j%n/n-.5)*Math.PI*2,k=i*w+j
   p.push(c+x*Math.cos(a),y,z*Math.sin(a))
   uv.push(6*j/n,distance/.12)
   if(i&&j)idx.push(k-w-1,k-1,k,k,k-w,k-w-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 const normal=g.attributes.normal
 for(let i=0;i<rings.length;i++){
  const k=i*w,m=V().fromBufferAttribute(normal,k).add(V().fromBufferAttribute(normal,k+n)).normalize()
  for(const j of [k,k+n])normal.setXYZ(j,m.x,m.y,m.z)
 }
 return g
}

function twill(){
 const size=128,bytes=new Uint8Array(size*size*4),roll=rand(819)
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const diagonal=Math.cos((i+j)*Math.PI*.5)
  const fibre=(roll()+roll()-1)*39+diagonal*14
  const tone=Math.round(190+fibre)
  bytes.set([tone,tone,tone,255],(j*size+i)*4)
 }
 const t=new T.DataTexture(bytes,size,size)
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.minFilter=T.LinearMipMapLinearFilter;t.magFilter=T.LinearFilter
 t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true
 return t
}

// Interpolate six panels over the riding helmet. Two recessed ventilation
// strips flank the centre panel. The peak curls down toward the temples.
export function shell(face:T.Group){
 const frame=group(face)
 const cloth=twill()
 const crown=new T.MeshPhysicalMaterial({color:0x162440,map:cloth,
  sheen:.54,sheenColor:0x6a7996,sheenRoughness:.71,roughness:.84,roughnessMap:cloth,
  bumpMap:cloth,bumpScale:.000104,clearcoat:.052,clearcoatRoughness:.48})
 const rim=0x171821,metal=0xa8977b
 const rings=helmetProfile()
 mesh(face,cap(rings),crown).name='Woven crown'
 const path=(a:number,offset:number)=>rings.map(([h,rx,rz,x])=>[x+(rx+offset)*Math.cos(a),h+offset*.5,(rz+offset)*Math.sin(a)])
 for(const sign of [-1,1]){
  for(const a of [1.4,2.49])curve(frame,0x25324a,path(sign*a,.00046),.00103,32,5)
  curve(frame,0x080a0f,path(sign*.243,-.0026).slice(4,-2),.005,44,9)
  curve(frame,metal,path(sign*.304,.00078).slice(8,-3),.00094,48,6)
  for(let j=0;j<7;j++){
   const a=sign*(.52+j*.082)
   const [h,x,z,c]=rings[9]
   const at=(d:number)=>V(c+(x+d)*Math.cos(a),h,(z+d)*Math.sin(a))
   const angle=Math.atan2(x*Math.sin(a),z*Math.cos(a))
   // Flush extrusion with a narrow gunmetal bevel and a dark insert.
   for(const edge of [true,false]){
    const b=at(edge?.00013:.00047)
    const hole=oval(frame,edge?0x374356:0x070b12,b.x,b.y,b.z,.00042,edge?.0054:.0047,edge?.00214:.0016)
    hole.rotation.order='YXZ';hole.rotation.y=-angle;hole.rotation.z=-.076
   }
  }
 }
 const band=Array.from({length:81},(_,i)=>[-.012+.124*Math.cos(i*Math.PI/40),.0265,.105*Math.sin(i*Math.PI/40)])
 curve(frame,rim,band,.0028,80,7)
 const edge=(a:number,r:number)=>{
  const t=Math.cos(a)
  return V(-.012+(.127+r*.074*t)*t,.04-.013*(1-t)-r*(.012-.005*t)+.006*Math.sin(Math.PI*r),(.107+r*.015*t)*Math.sin(a))
 }
 const p=[],index=[],lip=[],uv=[]
 for(let i=0;i<=56;i++){
  const a=(i/56-.5)*2.89
  for(let j=0;j<=10;j++){
   const k=i*11+j
   const v=edge(a,j/10)
   p.push(...v.toArray());uv.push(v.x/.12,v.z/.12)
   if(i&&j)index.push(k-12,k-1,k,k,k-11,k-12)
  }
  lip.push(edge(a,1).toArray())
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);g.computeVertexNormals()
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const peak=crown.clone()
 peak.side=T.DoubleSide;peak.color.set(0x141c2b);peak.sheen=.23
 peak.roughness=.76;peak.clearcoat=.13;peak.bumpScale=.000068
 mesh(face,g,peak).name='Bound peak'
 curve(frame,rim,lip,.0025,64,8)
 curve(frame,metal,lip.map(([x,y,z])=>[x+.0023,y,z]),.00056,64,5)
 oval(frame,rim,-.018,.173,0,.013,.005,.013)
 oval(frame,metal,-.018,.176,0,.008,.0026,.008)
 bake(frame,true)
}

export function frontPanel(tack:T.Group,side:number,low:boolean,hide:T.Material,dark:T.Material,brass:T.Material,edge:number){
  // The front panel connects the pommel to the knee roll. A broad
  // girth follows the barrel and tucks under the flap at the top.
  loft(tack,hide,[[1.313,.049,.021,.228,.364*side],[1.392,.078,.032,.203,.350*side],[1.49,.082,.043,.184,.309*side],[1.562,.11,.057,.161,.231*side],[1.604,.139,.062,.155,.151*side],[1.641,.114,.045,.178,.087*side]])
  const path=(dx:number,dz:number)=>[[.209+dx,1.447,(.342+dz)*side],[.247+dx,1.303,(.377+dz)*side],[.257+dx,1.181,(.363+dz)*side],[.251+dx,1.01,(.310+dz)*side],[.25+dx,.887,(.217+dz)*side],[.25+dx,.823,(.113+dz)*side],[.25+dx,.807,0]]
  // Flatten the leather across its thickness, preserving its width
  // around the underside of the belly.
  const band=curve(tack,hide,path(0,0),.049,30,12)
  const tube=band.geometry as T.TubeGeometry
  const attr=tube.attributes.position
  const line=tube.parameters.path
  const rings=tube.parameters.tubularSegments
  const cols=tube.parameters.radialSegments+1
  for(let k=0;k<=rings;k++){
   const v=line.getPointAt(k/rings)
   for(let j=k*cols;j<(k+1)*cols;j++){
    attr.setY(j,v.y+(attr.getY(j)-v.y)*.39)
    attr.setZ(j,v.z+(attr.getZ(j)-v.z)*.39)
   }
  }
  band.geometry.computeVertexNormals()
  if(!low){
   for(const dx of [-.032,.032]){
    const seam=path(dx,.015)
    for(let j=3;j<seam.length;j++){
     const theta=(j-2)*Math.PI/8
     seam[j][1]-=.014*Math.sin(theta)
     seam[j][2]-=.015*side*(1-Math.cos(theta))
    }
    curve(tack,dark,seam,.0018,30,5)
   }
   curve(tack,edge,[[.269,1.372,.377*side],[.247,1.459,.349*side],[.231,1.531,.292*side],[.23,1.595,.206*side],[.257,1.628,.114*side]],.0015,20,5)
  }
  box(tack,dark,.248,1.308,.392*side,.081,.095,.008)
  for(const dx of [-.026,.026])box(tack,brass,.249+dx,1.306,.398*side,.005,.045,.006)
  for(const dy of [-.022,.022])box(tack,brass,.249,1.306+dy,.398*side,.057,.005,.006)
  box(tack,brass,.249,1.298,.4*side,.005,.029,.005)
}
