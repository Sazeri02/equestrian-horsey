import {grooming} from './groom'
import * as T from 'three'
import {V,mesh,curve,rod,material,rand} from './mesh'

// Fit all straps in poll bind space. Transport the broad section across the
// tangent as the straps wrap around the nose, brow and underside of the jaw.
export function headstall(root:T.Group,low:boolean){
 const hide=material(0x271712,.4),brass=material(0xe3b878,.25,.72),welt=material(0x7c5232,.56)
 function strap(knots:number[][],width:number,fit:number[]=[]){
  // One sweep across the centre. The crown starts at the poll,
  // the brow and throat end at the centre, the noseband wraps fully.
  const start=knots[0][2]===0,closed=start&&knots[knots.length-1][2]===0
  const mirror=knots.map(([x,y,z,nx=0,ny=0,nz=1])=>[x,y,-z,nx,ny,-nz]).reverse()
  const points=start?[...mirror.slice(closed?1:0,-1),...knots]:[...knots,...mirror.slice(1)]
  const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>V(x,y,z)),closed)
  const normals=new T.CatmullRomCurve3(points.map(([, , ,x=0,y=0,z=1])=>V(x,y,z)),closed)
  // Start a closed sweep on the top of the nose so the same
  // adjustment holes are measured out from its centre on each side.
  if(closed){
   const pivot=knots.length-2
   for(const c of [path,normals])c.points.push(...c.points.splice(0,pivot))
  }
  const frame=(u:number)=>{
   const t=path.getUtoTmapping(u,0),p=path.getPoint(t),d=path.getTangent(t)
   const w=normals.getPoint(t).cross(d).normalize(),n=d.clone().cross(w)
   return (a:number,b:number,c=0)=>p.clone().addScaledVector(w,a).addScaledVector(n,b).addScaledVector(d,c)
  }
  const profile=[[-.8,1],[-1,.64],[-1,-.64],[-.8,-1],[.8,-1],[1,-.64],[1,.64],[.8,1]]
  const g=new T.BufferGeometry(),pos:number[]=[],uv:number[]=[],idx:number[]=[]
  const count=low?36:80
  for(let j=0;j<(closed?count:count+1);j++){
   const section=frame(j/count)
   for(const [a,b] of profile){
    const i=pos.length/3,k=i%8===7?i-7:i+1
    pos.push(...section(a*width,b*.0045).toArray());uv.push(a,j/count)
    if(j||closed){
     const prev=j?-8:(count-1)*8
     idx.push(i+prev,k+prev,k,k,i,i+prev)
    }
   }
  }
  if(!closed)for(let j=1;j<7;j++){
   const end=count*8
   idx.push(0,j+1,j,end,end+j,end+j+1)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  const leather=mesh(root,g,hide)
  leather.name=closed?'Noseband':start?'Crown':width>.01?'Browband':'Throatlash'
  if(!low)for(const edge of [-1,1]){
   const pts=Array.from({length:47},(_,i)=>frame(i/46)(edge*width*.69,.0046).toArray())
   curve(root,welt,pts,.0007,80,4)
  }
  for(const f of fit)for(const side of [-1,1]){
   const at=start&&!closed?.5+f*.5:f*.5
   const u=side===1?at:1-at
   const section=frame(u),a=width+.002
   const pts=[[-a,-.012],[-a,-.017],[a,-.017],[a,.017],[-a,.017],[-a,-.012]].map(([x,z])=>section(x,.0068,z))
   const arch=new T.CatmullRomCurve3(pts.slice(1),true,'catmullrom',.21)
   mesh(root,new T.TubeGeometry(arch,low?12:28,.0022,low?4:8,true),brass)
   rod(root,brass,section(0,.006,-.018),section(0,.0076,.003),.0019)
   for(let j=1;j<=3;j++){
    const v=frame(u+side*j*.012/path.getLength())
    rod(root,0x130b08,v(0,.0045),v(0,.0048),.0017,.0017,6)
   }
  }
 }
 strap([[1.005,2.09,0,0,1,0],[1.005,2.062,.066,0,.69,.72],[1.025,2.007,.121],[1.088,1.922,.151],[1.158,1.839,.156],[1.215,1.76,.13],[1.285,1.653,.104],[1.347,1.562,.108],[1.361,1.543,.109]],.011,[.44,.71])
 strap([[1.025,2.007,.131],[1.112,2.009,.134],[1.2,2.008,.116,.28,.42,1],[1.257,2.001,.084,.65,.65,.77],[1.303,1.986,.038,.8,.65,.22],[1.308,1.982,0,.9,.77,0]],.014)
 strap([[1.493,1.667,0,1,.44,0],[1.47,1.657,.074,.83,.44,.7],[1.403,1.622,.105],[1.336,1.579,.096],[1.314,1.544,.06,-.63,-.47,.66],[1.31,1.533,0,-.7,-.6,0]],.016,[.44])
 strap([[1.025,2.007,.121],[.997,1.941,.149],[.988,1.86,.166],[1.013,1.729,.15],[1.098,1.689,.097,0,-.72,1],[1.129,1.679,0,0,-1,0]],.008,[.36])
}

// Groups of tapering fibres share the same root, then fan across the brow.
export function forelock(root:T.Group,low:boolean,dress:boolean,mount=0){
 const {mane,streak}=grooming[mount]
 const rng=rand(53)
 for(let i=0;i<(low?12:32);i++){
  const z=(rng()-.5)*.084,f=rng(),offset=.009*(rng()-.5)
  const path=new T.CatmullRomCurve3([V(1.093,2.091,z*.5),V(1.17,2.089+.012*f+offset,z),V(1.23,2.041+.009*f,z*1.12+.018),V(1.272,2.011,z*.88+.024),V(1.306+.017*f,1.984-.015*f,z*.62+.046),V(1.318+.022*f+offset,1.957-.032*f+offset,z*.43+.024)])
  const n=low?13:18,g=new T.TubeGeometry(path,n,1,4,false),a=g.getAttribute('position')
  for(let j=0;j<=n;j++){
   const t=j/n,center=path.getPointAt(t*(dress?.66:1)),thick=(.004+.0045*f)*(1-t**1.6)+.00014
   for(let k=0;k<5;k++){
    const b=j*5+k,v=V().fromBufferAttribute(a,b).sub(path.getPointAt(t))
    v.multiplyScalar(thick).add(center)
    a.setXYZ(b,v.x,v.y,v.z)
   }
  }
  g.computeVertexNormals()
  mesh(root,g,i%4?mane:streak)
 }
}
