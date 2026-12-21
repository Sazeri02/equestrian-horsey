import * as T from 'three'
import {bend,breeze} from './borders'
import {mesh,V,rand} from './mesh'

const {sin,cos,PI,sqrt}=Math
const planting=[
 // offset beyond long and short rails, clear stem, crown radius
 [4.7,7.7,3.74,2.65],[10.43,9.55,5.31,3.36],
 [8.82,3.32,2.86,2.21],[5.94,12.21,3.67,2.36]
]

function plantingBed(low:boolean){
 const positions:number[]=[],rgb:number[]=[],index:number[]=[]
 const xWind:number[]=[],zWind:number[]=[],flutter:number[]=[]
 const tint=new T.Color()
 function vertex(x:number,y:number,z:number,col:number,gain:number,flex=0,twist=0){
  positions.push(x,y,z)
  tint.setHex(col)
  rgb.push(tint.r*gain,tint.g*gain,tint.b*gain)
  xWind.push(flex,0,0)
  zWind.push(0,0,flex)
  flutter.push(0,twist,0)
  return positions.length/3-1
 }
 // Folded, waxy leaves with a lighter sunward edge.
 function aloe(root:T.Vector3,r:number,seed:number){
  const rng=rand(seed),n=low?13:26
  const shade=rng()<.5?0x709072:0x809944
  for(let i=0;i<n;i++){
   const a=2.39996*i+.32*rng(),t=i/n,dx=cos(a),dz=sin(a)
   const l=r*(.69+.44*rng()),w=.104*l,h=l*(1.35-.92*t)
   const x=root.x+dx*l*t,z=root.z+dz*l*t
   const gain=.81+.62*rng()-.31*t
   const k=vertex(root.x,root.y-.115,root.z,0x355129,.44)
   for(const s of [-1,0,1]){
    const u=(root.x+x)*.5+dz*w*s,v=(root.z+z)*.5-dx*w*s
    vertex(u,root.y+h*.78+w*.49*Math.abs(s),v,shade,(s?1:.65)*gain)
   }
   vertex(x,root.y+h,z,0xb4b770,1.17*gain)
   index.push(k,k+1,k+2,k,k+2,k+3,k+2,k+1,k+4,k+3,k+2,k+4)
  }
 }
 function palm(root:T.Vector3,h:number,r:number,seed:number){
  const rng=rand(seed),dir=PI*2*rng()
  const lean=h*(.035+.061*rng())
  const cx=root.x+lean*cos(dir),cy=root.y+h,cz=root.z+lean*sin(dir)
  // Stagger the scars left by the previous rings of fronds. The
  // thickest part of each stem sits just below the live crown.
  const rings=Math.ceil(h*(low?3.4:6.8)),around=low?7:10
  for(let i=0;i<=rings;i++){
   const v=i/rings,q=v*(2-v),swell=.154+.094*(1-v)**6+.097*v**5
   for(let j=0;j<around;j++){
    const a=dir+2*PI*(j+(i%2)*.5)/around
    const scar=(.69+.32*rng())*(i%2?.98:1.01)
    const rad=swell*(.93+.18*rng())
    const x=root.x+lean*q*cos(dir)+rad*cos(a),z=root.z+lean*q*sin(dir)+rad*sin(a)
    const k=vertex(x,root.y-.26+(h+.34)*v+.069*sin(a*3),z,i%2?0x855135:0xab805c,scar*(.41+.64*sin(v*PI)+.3*v))
    if(i){
     const l=j===around-1?k+1-around:k+1
     index.push(k-around,k,l,l,l-around,k-around)
    }
   }
  }
  // Feather palms have a long central rachis with two ranks of
  // narrow blades. New spears stand upright, mature fronds turn
  // down and the oldest hang below the springing point.
  const fronds=low?18:29,n=low?12:24,segments=low?6:10
  for(let i=0;i<fronds;i++){
   const leaf=rand(761*seed+5291*i)
   const t=i/(fronds-1),a=dir+i*2.39996+.33*leaf()
   const dx=cos(a),dz=sin(a),length=r*(.85+.22*leaf())
   const reach=length*(.36+.64*sin(PI*.89*t)**.78)
   const lift=length*(1.32-.64*t+.15*(leaf()-.5)),drop=length*(.38+1.17*t+.14*leaf())
   const flex=.085+.081*leaf(),gain=.57+.56*leaf()
   const shade=t<.29?0x9caa58:t<.74?0x6d8d44:t<.93?0x465337:0x86673b
   let last=0
   for(let j=0;j<=segments;j++){
    const s=j/segments,x=cx+dx*reach*s,z=cz+dz*reach*s,y=cy+s*(lift-drop*s)
    const w=(.054-.046*s)*(low?1.36:1)
    const k=vertex(x+w*dz,y,z-w*dx,0xbc985a,.69+.41*s,flex*s*s)
    vertex(x-w*dz,y,z+w*dx,0x8b7938,1,flex*s*s)
    if(j)index.push(last,last+1,k,k,last+1,k+1)
    last=k
   }
   for(const side of [-1,1])for(let j=0;j<n;j++){
    const s=.16+.82*(j+.63*leaf())/n
    const strip=s*segments,u=Math.min(segments-1,Math.floor(strip)),f=strip-u
    // Fit to the segmented centreline even at the compact setting.
    const y=cy+s*(lift-drop*s)-drop*f*(1-f)/(segments*segments)
    const x=cx+reach*s*dx,z=cz+reach*s*dz,w=reach*.65/n
    const l=length*(.117+.11*sqrt(sin(s*PI)))*(.8+.38*leaf())*(1-.54*s**6)
    const across=side*l*(.83-.36*s),ahead=l*(.42+.55*s)
    const ex=x+ahead*dx+across*dz,ez=z+ahead*dz-across*dx
    const ey=y+(.41-.61*s-.21*t+.12*leaf())*l
    const b=flex*s*s,twist=.051*sin(13*s+2.15*i+side)
    const tone=(.65+.37*leaf()+.19*s)*gain
    const k=vertex(x-w*dx,y,z-w*dz,shade,.63*tone,b)
    vertex(x+w*dx,y,z+w*dz,shade,.71*tone,b)
    vertex(ex,ey-l*.38,ez,shade,1.18*tone,b*1.1,twist)
    if(low)index.push(k,k+1,k+2)
    else{
     vertex((x+ex)*.5+w*dx,(y+ey)*.5,(z+ez)*.5+w*dz,shade,.97*tone,b*1.05,.4*twist)
     index.push(k,k+1,k+3,k,k+3,k+2)
    }
   }
  }
  return {root,cx,cy,cz,r}
 }
 function finish(sc:T.Scene){
  const geo=new T.BufferGeometry()
  const attr=(a:number[])=>new T.Float32BufferAttribute(a,3)
  geo.setAttribute('position',attr(positions))
  geo.setAttribute('color',attr(rgb))
  geo.setIndex(index)
  geo.computeVertexNormals()
  geo.morphAttributes.position=[attr(xWind),attr(zWind),attr(flutter)]
  geo.morphTargetsRelative=true
  const obj=mesh(sc,geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  obj.castShadow=obj.receiveShadow=false
  obj.name='Date palms'
  return obj.morphTargetInfluences!
 }
 return {aloe,palm,finish}
}

// The north end has two intersecting slopes. The southern return
// has just one. Use the highest actual triangle under every trunk.
export function dates(sc:T.Scene,land:T.Group,low:boolean){
 land.updateWorldMatrix(true,true)
 const soil:T.Mesh[]=[]
 land.traverse(o=>{if(o instanceof T.Mesh&&o.name==='Grass bank')soil.push(o)})
 const shadows=[]
 const ray=new T.Raycaster()
 ray.ray.direction.set(0,-1,0)
 const beds:number[][]=[]
 for(const side of [-1,1])for(const end of [-1,1]){
  const patch=plantingBed(low)
  const plants=rand(35811+side*2317+end*345)
  for(const [i,[u,v,h,r]] of planting.entries()){
   ray.ray.origin.set(side*(45+u),16,end*(60+v))
   const hit=ray.intersectObjects(soil,false)[0]
   if(!hit)continue
   const seed=40376+side*125+end*7871+1417*i
   shadows.push(patch.palm(hit.point,h*(.91+.16*plants()),r,seed))
   for(let j=0;j<8;j++){
    const a=j*2.4+plants(),d=.87+.176*j
    ray.ray.origin.copy(hit.point).setY(16)
    ray.ray.origin.x+=d*cos(a)
    ray.ray.origin.z+=d*sin(a)
    const floor=ray.intersectObjects(soil,false)[0]
    if(floor)patch.aloe(floor.point,.39+.53*plants(),seed+j*5511)
   }
  }
  beds.push(patch.finish(sc))
 }
 // Attenuate the closest lamp contribution on each return. The centre
 // of a crown falls away from the nearest source. The other banks
 // project far beyond the edge of the bank and leave a diffuse fill.
 for(const hill of soil){
  const {position:p,color}=hill.geometry.attributes
  const point=V()
  for(let i=0;i<p.count;i++){
   point.fromBufferAttribute(p,i).applyMatrix4(hill.matrixWorld)
   const u=Math.abs(point.x)-45,v=Math.abs(point.z)-60
   if(u<0||v<0)continue
   let shade=1
   for(const {root,cx,cy,cz,r} of shadows){
    const d=(point.x-root.x)**2+(point.z-root.z)**2
    if(d<86){
     const roots=.68*Math.exp(-d/1.52)
     const scale=(cy-point.y)/(21-cy)
     const cover=((point.x-cx-(cx-Math.sign(cx)*50)*scale)**2+
      (point.z-cz-(cz-Math.sign(cz)*57)*scale)**2)/(1.35*r*r)
     shade*=1-Math.max(roots,.33*Math.exp(-cover))
    }
   }
   color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade,color.getZ(i)*shade)
  }
 }
 return (tick:number)=>{
  const wind=breeze(tick/120)
  for(let i=0;i<beds.length;i++)bend(beds[i],wind,2.79*i,0)
 }
}
