import {fibres,fringeTexture} from './mane'
import {grooming} from './groom'
import * as T from 'three'
import {clip,V,mesh,curve,rod,material,rand} from './mesh'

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
 strap([[1.005,2.09,0,0,1,0],[1.005,2.062,.066,0,.69,.72],[1.025,2.007,.121],[1.088,1.922,.151],[1.158,1.839,.156],[1.215,1.76,.13],[1.285,1.653,.104],[1.347,1.562,.108],[1.353,1.554,.109]],.011,[.44,.71])
 strap([[1.025,2.007,.131],[1.112,2.009,.134],[1.193,2.004,.112,.28,.42,1],[1.252,1.996,.081,.65,.65,.77],[1.292,1.974,.038,.8,.65,.22],[1.303,1.976,0,.9,.77,0]],.014)
 strap([[1.493,1.667,0,1,.44,0],[1.47,1.657,.074,.83,.44,.7],[1.403,1.622,.105],[1.336,1.579,.096],[1.314,1.544,.06,-.63,-.47,.66],[1.31,1.533,0,-.7,-.6,0]],.016,[.44])
 strap([[1.025,2.007,.121],[.997,1.941,.149],[.988,1.86,.166],[1.013,1.729,.15],[1.098,1.689,.097,0,-.72,1],[1.129,1.679,0,0,-1,0]],.008,[.36])
}

// Section measurements at 20 mm intervals down the poll, starting
// 185 mm behind the datum. The first row is the centre line. The
// second gives the fall toward either temple at a 50 mm offset.
const ridge=[-19,0,14,24,32,36,39,40,38,36,34,32,30,30,29,29,27,24,19,15]
const fall=[22,17,15,14,14,13,13,13,11,11,12,12,15,20,24,25,25,23,19,18]
function section(values:number[],s:number){
 const a=clip((s+.185)*50,0,values.length-1),i=Math.floor(a),t=a-i
 const p=values[Math.max(0,i-1)],q=values[i],r=values[Math.min(i+1,values.length-1)],u=values[Math.min(i+2,values.length-1)]
 return .001*(q+.5*t*((r-p)+t*((2*p-5*q+4*r-u)+t*(3*(q-r)+u-p))))
}

// Hair grows from below the poll and turns forward over the browband.
// Each lock gets a shared normal across its width to avoid hard tube seams.
export function forelock(root:T.Group,low:boolean,dress:boolean,mount=0){
 const {mane,streak,tip}=grooming[mount]
 const r=rand(53),n=low?12:20
 const pos:number[]=[],norm:number[]=[],col:number[]=[],uv:number[]=[],idx:number[]=[],lift:number[]=[],sweep:number[]=[],mask:number[]=[]
 const dark=new T.Color(mane),light=new T.Color(streak),end=new T.Color(tip)
 const count=low?46:129
 for(let i=0;i<count;i++){
  const under=i<count*.21,thin=i>count*.56
  const u=under?(i+.4)/Math.ceil(count*.21):thin?r():(i-Math.ceil(count*.21)+r())/(count*.35)
  const z=(u-.5)*(under?.071:.091),h=r(),q=r(),f=.71*r()+.29*(1-Math.abs(2*u-1))
  const part=under?0:.005*Math.sin(7*u)+.0023*Math.cos(19*u)
  const gap=under?.001:.006*h+.74*part+(thin?.004:0)
  const wave=Math.sin(23*u+.4)
  const tipZ=z*.75+.011+.027*q+.011*wave
  // Longitudinal arc, distance from the skin and sideways parting.
  const path=new T.CatmullRomCurve3([
   V(-.181+.012*r(),-.009+.003*h,.54*z),
   V(-.153,.002+.003*f+.36*gap,z*.77+.003*wave),
   V(-.113,.005+.004*f+.66*gap,z+part*.64+.007*wave),
   V(-.075,.004+.003*f+.74*gap,z+part+.003+.008*wave),
   V(-.016,.002+.003*f+.57*gap,z*.96+.008+part+.009*wave),
   V(.035,.002+.003*f+.67*gap,z*.88+.015-.51*part+.009*wave),
   V(.091+.011*f,.003+.005*f+.89*gap,z*.67+.024-.8*part+.009*wave),
   V(.121+.067*f,.006+.008*f+gap,tipZ)
  ])
  const width=(under?.0051:(thin?.00112:.0048)*(.47+.69*r()))*(low?1.79:1)
  const shade=dark.clone().lerp(light,.17+.51*r()).multiplyScalar((thin?1.16:.82)+.53*r())
  const length=(dress?.64:1)*(under?.68+.115*r():1-.29*r()**1.52)
  const point=(t:number)=>{
   const strand=path.getPoint(t*length),s=strand.x
   const z=strand.z+(under?0:(.007*Math.sin(26*u-4*t)*Math.sin(t*Math.PI)+.004*(q-.5)*Math.sin(7*t)))
   const skin=section(ridge,s)-section(fall,s)*Math.min(2.1,(z/.05)**2)
   // Turn up over the welt and settle again on the nasal plane.
   const band=.079-7.61*z*z
   const over=.0145*Math.exp(-(((s-band)/.034)**4))
   const d=skin+strand.y+over
   return V(1.22+.76*s+.65*d,2-.65*s+.76*d,z)
  }
  for(let j=0;j<=n;j++){
   const t=j/n,a=t*length,p=point(t),k=pos.length/3
   const tan=point(clip(t+.001)).sub(point(clip(t-.001))).normalize()
   const across=V(.18*Math.sin(12*u+3*t),.11*Math.cos(16*u-3*t),1)
   const normal=across.clone().cross(tan).normalize()
   across.crossVectors(tan,normal).normalize()
   const w=width*(1-.978*t**(under?4:2))
   const dye=shade.clone().lerp(end,.095*t**4).multiplyScalar((under?.29:.47)+.54*Math.sin(2.28*t))
   const loose=(dress?.18:1)*t**3*(.53+.56*h)
   for(const side of [-1,1]){
    p.clone().addScaledVector(across,w*side).toArray(pos,pos.length)
    normal.toArray(norm,norm.length)
    uv.push(.26+.58*u-.14*a*a-.057*a+side*w*5.4,a)
    const fade=clip((1-t)/(thin?.26:.36))
    col.push(dye.r,dye.g,dye.b,under?1:(thin?.62:.95)*fade*(2-fade))
    mask.push(side===1?1:0,t)
    const fan=loose*(under?.13:1)*(.65*wave+.35*(q-.5))
    sweep.push(.004*fan,.002*fan,.017*fan)
    lift.push(.011*loose,.012*loose,.007*loose*(q-.31))
   }
   if(j)idx.push(k-2,k-1,k+1,k-2,k+1,k)
  }
 }
 // The short, opaque undercoat keeps the roots planted against the
 // skull. Let light pass between individual locks below the browband.
 const under=Math.ceil(count*.21)
 function layer(start:number,end:number,soft:boolean){
  const g=new T.BufferGeometry(),a=start*(n+1)*2,b=end*(n+1)*2
  for(const [key,values,size] of [
   ['position',pos,3],['normal',norm,3],['color',col,4],['uv',uv,2],['uv1',mask,2]
  ] as const)g.setAttribute(key,new T.Float32BufferAttribute(values.slice(a*size,b*size),size))
  g.setIndex(idx.slice(start*n*6,end*n*6).map(k=>k-a))
  g.morphTargetsRelative=true
  g.morphAttributes.position=[lift,sweep].map(m=>new T.Float32BufferAttribute(m.slice(a*3,b*3),3))
  const mat=new T.MeshStandardMaterial({map:fibres,roughness:.61,vertexColors:true,side:T.DoubleSide,
   transparent:soft,forceSinglePass:true,depthWrite:!soft,alphaMap:soft?fringeTexture:null})
  const hair=mesh(root,g,mat)
  hair.name=soft?'Forelock tips':'Forelock'
  hair.castShadow=!soft
  return hair.morphTargetInfluences!
 }
 const base=layer(0,under,false),free=layer(under,count,true)
 return (time:number,speed:number,sway:number,touch:number)=>{
  const gait=clip(speed/9)
  const landing=Math.exp(-(((touch-.102)/.116)**2))
  const lift=.023*(1+Math.sin(2*time))+gait*(.26+.14*sway+.09*Math.sin(11*time))+.44*landing
  base[0]=.32*lift;free[0]=lift
  free[1]=.034*Math.sin(time*2.1)+gait*(.36*Math.sin(9*time)+.2*sway)+.37*landing
 }
}
