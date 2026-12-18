import * as T from 'three'
import {V,mesh,loft,curve,group,oval,bake,box,rand} from './mesh'

// A 50 mm repeat, with two lines of stitching meeting on the diagonal.
// The print uses the same coordinates as the padded relief. Filtering
// away the thread at distance leaves the underlying fabric colour.
export function quilting(){
 const size=64,data=new Uint8Array(size*size)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const a=(x+.5)/size,b=(y+.5)/size
  const d=Math.abs(Math.sin(Math.PI*(a+b))*Math.sin(Math.PI*(a-b)))
  data[y*size+x]=Math.round(255*(.73*Math.sqrt(d)+.27*(1-Math.exp(-24*d))))
 }
 const pad=new T.DataTexture(data,size,size,T.RedFormat)
 pad.wrapS=pad.wrapT=T.RepeatWrapping
 pad.repeat.set(16,9)
 pad.generateMipmaps=true
 pad.minFilter=T.LinearMipmapLinearFilter
 pad.magFilter=T.LinearFilter
 pad.needsUpdate=true
 return pad
}

export function blanket(map:T.Texture,low:boolean){
 const mat=new T.MeshPhysicalMaterial({map,color:0xfffdf6,roughness:.86,side:T.DoubleSide})
 if(!low){
  mat.bumpMap=quilting()
  mat.bumpScale=.0022
  mat.sheen=.22
  mat.sheenColor.setHex(0x989ba7)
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
 const n=128,w=n+1,p=[],uv=[],idx=[],dye=[]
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
   // Each strip catches the light differently where the nap changes
   // direction. Sink the colour inside the seams and above the binding.
   const t=Math.abs(a)
   const seam=Math.min(...[.243,1.4,2.49].map(b=>Math.abs(b-t)))
   const join=1-.46*Math.exp(-((seam/.042)**2))
   const lower=1-.41*Math.exp(-((y-.026)**2)/.00010)
   const velvet=(.91+.087*Math.cos(5*a+.7))*lower*join
   dye.push(velvet,velvet,velvet)
   if(i&&j)idx.push(k-w-1,k-1,k,k,k-w,k-w-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(dye,3))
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

// A separate woven ribbon for each rider's hat. Follow the
// meridian up from the peak and turn the tape under the top button.
// The outer piping and the gold share the existing trim material.
export function helmetRibbon(trim:T.Group,rings:number[][],rider=1){
 const pos=[],dye=[],idx=[]
 // End inside the button on both the faceted and the smooth shell.
 const last=rings.findIndex(([y,a])=>y>.168&&a<=.012)
 const prev=rings[last-1],next=rings[last]
 const t=(prev[1]-.010)/(prev[1]-next[1])
 const end=prev.map((v,k)=>v+(next[k]-v)*t)
 const profile=[...rings.slice(0,last),end,next]
 // Bind the edges in a darker thread. Keep the crown visible on
 // either side of the tape and taper all three colours at the button.
 const band=rider===0?
  [[-1,.00025,0x152945],[-.92,.001,0xb0bfd2],[-.81,.0012,0xf7f2e3],
   [-.72,.00136,0x164386],[-.27,.00155,0x146abe],[-.21,.00162,0xe2e1d8],
   [0,.00168,0xfff8ea],[.21,.00162,0xe2e1d8],[.27,.00155,0x146abe],
   [.72,.00136,0x164386],[.81,.0012,0xf7f2e3],[.92,.001,0xb0bfd2],[1,.00025,0x152945]]:
  rider===2?
  [[-1,.00025,0x113435],[-.93,.001,0x116048],[-.42,.0014,0x189a6b],
   [-.34,.00155,0xe1e2cf],[0,.00165,0xfff8ea],[.34,.00155,0xe1e2cf],
   [.42,.0014,0xcf2939],[.93,.001,0xa71725],[1,.00025,0x631a29]]:
  [[-1,.00025,0x671727],[-.84,.0013,0xc14238],[-.70,.0010,0x9d2832],
             [-.68,.0013,0xf0ae32],[0,.00165,0xffde73],[.68,.0013,0xf0ae32],
             [.70,.0010,0x9d2832],[.84,.0013,0xc14238],[1,.00025,0x671727]]
 const width=band.length
 for(let i=profile.findIndex(([y])=>y>=.04),start=i;i<profile.length-1;i++){
  const [y,a,b,x]=profile[i]
  const [y0,a0,,x0]=profile[i-1]
  const [y1,a1,,x1]=profile[i+1]
  const normal=V(y1-y0,a0+x0-a1-x1,0).normalize()
  for(let j=0;j<width;j++){
   const [lateral,height,colour]=band[j]
   const z=lateral*Math.min(rider===1?.009:.0148,b*.165)
   const v=V(x+a*Math.sqrt(1-(z/b)**2),y,z).addScaledVector(normal,height)
   pos.push(v.x,v.y,v.z)
   dye.push(...new T.Color(colour).toArray())
   const k=(i-start)*width+j
   if(i>start&&j)idx.push(k-width-1,k-1,k,k,k-width,k-width-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(dye,3))
 g.userData.preserveTint=true
 g.setIndex(idx)
 g.computeVertexNormals()
 mesh(trim,g,0xffffff)
}

function peakEdge(a:number,r:number){
 const t=Math.cos(a)
 return V(-.012+(.127+r*.066*t)*t,.04-.013*(1-t)-r*(.013+.001*t)+.0032*Math.sin(Math.PI*r),(.107+r*.012*t)*Math.sin(a))
}

// The folded peak shares the crown's draw on Performance. Follow
// the same template above the eyes as the full model. Each section
// rolls over the lip, then returns along the darker underside.
export function compactPeak(){
 const position=[],color=[],index=[]
 const profile=[
  [0,.0016,0x0d1120],[.39,.0017,0x181f2f],[.78,.0017,0x161c2e],
  [.966,.0018,0x10141c],[.99,.0016,0x464558],[1,.00065,0x282939],
  [1,-.00077,0x0d0e15],[.98,-.00174,0x090a10],[.68,-.0017,0x10111a],
  [.32,-.00165,0x10111a],[0,-.0016,0x090a10]
 ]
 const n=profile.length
 for(let i=0;i<=28;i++){
  const a=(i/28-.5)*2.89
  for(let j=0;j<n;j++){
   const [r,offset,tone]=profile[j],v=peakEdge(a,r)
   position.push(v.x,v.y+offset,v.z)
   color.push(...new T.Color(tone).toArray())
   const k=i*n+j
   if(i&&j)index.push(k-n-1,k-1,k,k,k-n,k-n-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.userData.preserveTint=true
 g.setIndex(index)
 g.computeVertexNormals()
 return g
}

// Interpolate six panels over the riding helmet. Two recessed ventilation
// strips flank the centre panel. The peak curls down toward the temples.
export function shell(face:T.Group,rider:number){
 const frame=group(face)
 const cloth=twill()
 const crown=new T.MeshPhysicalMaterial({color:0x0e1422,map:cloth,vertexColors:true,
  sheen:.47,sheenColor:0x49526a,sheenRoughness:.75,roughness:.955,roughnessMap:cloth,
  bumpMap:cloth,bumpScale:.000104,clearcoat:.012,clearcoatRoughness:.67})
 const rim=0x0b0b12,metal=0x554f48
 const rings=helmetProfile()
 mesh(face,cap(rings),crown).name='Woven crown'
 helmetRibbon(frame,rings,rider)
 const path=(a:number,offset:number)=>rings.map(([h,rx,rz,x])=>[x+(rx+offset)*Math.cos(a),h+offset*.5,(rz+offset)*Math.sin(a)])
 for(const sign of [-1,1]){
  for(const a of [1.4,2.49])curve(frame,0x171b28,path(sign*a,.00046),.00103,32,5)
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
 const p=[],index=[],lip=[],uv=[]
 for(let i=0;i<=56;i++){
  const a=(i/56-.5)*2.89
  for(let j=0;j<=10;j++){
   const k=i*11+j
   const v=peakEdge(a,j/10)
   p.push(...v.toArray());uv.push(v.x/.12,v.z/.12)
   if(i&&j)index.push(k-12,k-1,k,k,k-11,k-12)
  }
  lip.push(peakEdge(a,1).toArray())
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);g.computeVertexNormals()
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const peak=crown.clone()
 peak.vertexColors=false;peak.side=T.DoubleSide;peak.color.set(0x0e1220);peak.sheen=.17
 peak.roughness=.94;peak.clearcoat=.026;peak.bumpScale=.000068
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
  if(!low){
   curve(tack,edge,[[.269,1.372,.377*side],[.247,1.459,.349*side],[.231,1.531,.292*side],[.23,1.595,.206*side],[.257,1.628,.114*side]],.0015,20,5)
  }
  box(tack,dark,.248,1.308,.392*side,.081,.095,.008)
  for(const dx of [-.026,.026])box(tack,brass,.249+dx,1.306,.398*side,.005,.045,.006)
  for(const dy of [-.022,.022])box(tack,brass,.249,1.306+dy,.398*side,.057,.005,.006)
  box(tack,brass,.249,1.298,.4*side,.005,.029,.005)
}
