import * as T from 'three'
import {V,box,rod,bake,mesh,clip,rand} from './mesh'

export const beamPitch=8.2,lightLevel=22.26
// Pull the end frames away from the inner faces of the end walls.
export const bridgeAt=(i:number)=>clip(i*beamPitch,-81,81)
export const banks=[-48,-24,0,24,48]
const pitch=2.45
const {sin,cos,abs,exp}=Math

function plate(w:number,h:number,pixel:(u:number,v:number)=>number[]){
 const pixels=new Uint8ClampedArray(w*h*4)
 for(let i=0;i<w*h;i++)pixels.set(pixel((i%w+.5)/w,(Math.floor(i/w)+.5)/h),4*i)
 const map=new T.DataTexture(new Uint8Array(pixels.buffer),w,h)
 map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.anisotropy=4;map.needsUpdate=true
 return map
}

// Twelve optics by six in each module. Model the central die,
// polished reflector, dim outer lip and the two crossbars separately.
// Integrate to mipmaps in linear light when the lamps recede.
export function optics(){
 return plate(384,192,(u,v)=>{
  const x=(u*12%1)*2-1,y=(v*6%1)*2-1
  const d=Math.sqrt(x*x+y*y)
  const rim=clip(4*(1.1-d)),shine=clip(.46+.27*cos(4*d)+.23*sin(8*d)+.3*x*y)
  const core=clip(3*(.63-d))
  const frame=abs(u-.5)<.006||abs(v-.5)<.011
  const glow=frame?.46:clip(.506+.176*rim+.302*shine+.329*core)
  return [255*glow,255*glow,255*(glow+.043*(1-core)),255]
 })
}

// The visible geometry and reflected lighting read the same
// calibrated position, size and colour for every plate.
export const emitters=(()=>{
 const r=rand(5138),plates=[]
 for(let row=-10;row<=10;row++)for(const col of banks){
  const z=bridgeAt(row),temp=r(),level=.967+.032*r()
  for(let k=-2;k<=2;k++){
   const l=level*(.955+.045*r())
   plates.push({x:col+pitch*k,z,halfX:1.136,halfZ:.657,r:l*(1.048-.089*temp),g:l,b:l*(.824+.292*temp)})
  }
 }
 return plates
})()

export function lampAt(x:number,z:number){
 const row=Math.round(z/beamPitch),col=Math.round(x/24),k=Math.round((x-col*24)/pitch)
 if(Math.abs(row)>10||Math.abs(col)>2||Math.abs(k)>2)return
 const plate=emitters[((row+10)*5+col+2)*5+k+2]
 if(abs(plate.x-x)<=plate.halfX&&abs(plate.z-z)<=plate.halfZ)return plate
}

// One light batch provides both the visible faces and the triangles
// in the specular ray tree. A second, depth-tested layer carries a
// weak halo in the immediate neighbourhood of the emitters.
function sheets(halo:boolean){
 const p:number[]=[],uv:number[]=[],index:number[]=[],colour:number[]=[]
 for(let i=halo?2:0;i<emitters.length;i+=halo?5:1){
  const {x,z,halfX,halfZ,r,g,b}=emitters[i]
  const y=lightLevel-(halo?.258:0),w=halo?8.8:halfX,h=halo?3.421:halfZ
  const first=p.length/3
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   p.push(x+u*w,y,z+v*h)
   uv.push(.5+.5*u,.5+.5*v)
   colour.push(r,g,b)
  }
  index.push(first,first+1,first+2,first,first+2,first+3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(colour,3))
 g.setIndex(index);g.computeVertexNormals()
 return g
}
export function luminaires(scene:T.Scene,lamps:T.Group){
 lamps.userData.galleryLamps=true
 const emit=new T.MeshBasicMaterial({map:optics(),vertexColors:true,toneMapped:false})
 const panels=new T.Mesh(sheets(false),emit)
 panels.name='LED matrices'
 lamps.add(panels)
 const diffuse=plate(512,192,(u,v)=>{
  const x=abs(u-.5)*17.6,z=abs(v-.5)*6.842
  const a=Math.max(0,x-6),b=Math.max(0,z-.64)
  const d=a*a+b*b
  const aperture=clip(6*Math.max(abs(v-.5)*6.842-.506,abs(u-.5)*17.6-5.92))
  return [255,249,234,255*(.167*exp(-d*3.12)+.092*exp(-d*.78))*(.24+.76*aperture)]
 })
 const mat=new T.MeshBasicMaterial({map:diffuse,toneMapped:false,transparent:true,blending:T.AdditiveBlending,vertexColors:true,depthWrite:false})
 const glow=new T.Mesh(sheets(true),mat)
 glow.name='Lamp diffusion'
 scene.add(glow)
}

const frame=0x86959f,iron=0x394457,tray=0x232d3c,polished=0xcfd4d1
// Reuse one complete frame at all 105 positions. The deck and its
// hangers travel together when the geometry is split for culling.
function rig(){
 const g=new T.Group()
 for(let i=-2;i<=2;i++){
  const x=i*pitch
  box(g,iron,x,22.624,0,2.387,.643,1.422)
  for(const s of [-1,1]){
   // A shallow mirrored reveal leads into the optical plate.
   box(g,polished,x,22.233,s*.693,2.364,.193,.072).rotation.x=-s*.38
   box(g,frame,x+s*1.167,22.214,0,.075,.21,1.32).rotation.z=s*.35
   box(g,tray,x,22.472,s*.744,2.379,.102,.087)
  }
  for(const z of [-.246,.246])box(g,frame,x,22.19,z,2.29,.098,.037)
  box(g,frame,x,22.184,0,.05,.128,1.312)
 }
 for(const s of [-1,1]){
  const z=.895*s
  box(g,frame,0,22.037,z,12.859,.11,.127)
  box(g,iron,0,22.622,z,12.892,.151,.152)
  box(g,tray,0,23.048,z,12.927,.176,.237)
  for(let k=-3;k<=3;k++)box(g,frame,k*2.119,22.53,z,.092,1.021,.098)
  const x=s*5.31
  rod(g,frame,V(x-.62,23.945),V(x,22.889,z),.057,.079,6)
  rod(g,frame,V(x+.62,23.945),V(x,22.889,-z),.057,.079,6)
  box(g,frame,x,22.97,0,.25,.31,1.97)
  box(g,iron,x,23.884,0,1.655,.362,.439)
 }
 // A service loop keeps tension away from the connector on the bar.
 const line=new T.CatmullRomCurve3([V(-4,23.948),V(-5.11,23.57,.35),V(-6.53,23.27,.558),V(-6.64,22.29,.284),V(-6.23,22.398)])
 mesh(g,new T.TubeGeometry(line,15,.061,5),tray)
 box(g,iron,-6.254,22.549,0,.228,.49,.817)
 box(g,0xbb683a,-6.367,22.52,0,.101,.247,.289)
 bake(g,true)
 const geometry=(g.children[0] as T.Mesh).geometry
 geometry.userData.preserveTint=true
 return geometry
}

export function suspended(root:T.Group){
 const metal=rig()
 for(let row=-10;row<=10;row++){
  const z=bridgeAt(row)
  for(const x of banks)mesh(root,metal,iron,x,0,z)
  // The bridge runs from wall to wall, with the two suspension
  // points on either side of the local centre of gravity.
  const span=136,n=34
  for(const y of [23.932,25.564]){
   box(root,iron,0,y,z,span,.229,.263)
   for(const d of [-1,1])box(root,frame,0,y+.118*d,z,span,.064,.441)
  }
  for(let i=0;i<n;i++){
   const x=i*4-68
   box(root,frame,x+2,24.748,z,4.411,.14,.205).rotation.z=(i%2?-1:1)*Math.atan2(1.63,4)
   if(i%2)box(root,iron,x,24.748,z,.142,1.629,.185)
  }
  // The full feed runs along the inside of the bottom chord.
  box(root,0x98634e,0,24.188,z-.221,136,.096,.163)
 }
}

// Corrugated ceiling strips under the insulated deck. The square of
// the distance to the nearest lamp row controls the small reflected
// component. Keep the dark panel above the flutes as the reflector
// for long rays which cannot resolve the grooves.
function ceiling(root:T.Group){
 const col=new T.Color(0x606a79),tint=new T.Color(0x5e6b7d)
 for(let panel=-17;panel<17;panel++){
  const mid=4*panel+2
  box(root,col.getHex(),mid,26.1,0,4.001,.218,166)
  if(panel%2===0)box(root,iron,mid-2,25.847,0,.28,.291,166)
 }
 const p:number[]=[],idx:number[]=[],c:number[]=[]
 for(let j=-85;j<85;j++){
  const x=(j+.5)*.8
  const lateral=Math.max(0,abs(x-24*Math.round(x/24))-5.94)
  for(let m=-21;m<=21;m++){
   const z=clip(m*4.1,-83,83)
   const d=lateral*lateral+(z-bridgeAt(Math.round(z/beamPitch)))**2
   const bounce=1+1.42/(1+.157*d)
   const i=p.length/3
   for(const [dx,y,light] of [[-.174,26,.63],[-.094,25.829,.92],[.094,25.829,1.19],[.174,26,.78]]){
    p.push(x+dx,y,z)
    c.push(tint.r*bounce*light,tint.g*bounce*light,tint.b*bounce*light)
   }
   if(m===-21)continue
   for(let k=i;k<i+3;k++)idx.push(k-4,k-3,k+1,k-4,k+1,k)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 geo.userData.preserveTint=true
 mesh(root,geo,frame)
}

// Galvanised air supply between the lighting bridges. Keep the
// sleeve bands continuous across the pipe joints, with a downward
// diffuser on alternate bays. The clevises sit on the lower chord.
function ducts(root:T.Group){
 for(const x of [-60,-36,-12,12,36,60]){
  const h=23.041
  rod(root,0x768291,V(x,h,-83),V(x,h,83),.481,.481,16)
  for(let i=-10;i<=10;i++){
   const z=bridgeAt(i)
   rod(root,frame,V(x,h,z-.083),V(x,h,z+.083),.526,.526,16)
   for(const s of [-1,1])box(root,frame,x+.496*s,23.48,z,.046,.95,.141)
   if(i%2)continue
   box(root,frame,x,h-.422,z,.667,.192,1.64)
   box(root,tray,x,h-.526,z,.537,.042,1.491)
   for(let k=-4;k<=4;k++)box(root,frame,x,h-.546,z+.157*k,.553,.049,.051).rotation.x=-.22
  }
 }
}

export function hallRoof(root:T.Group){
 ceiling(root)
 ducts(root)
 suspended(root)
}
