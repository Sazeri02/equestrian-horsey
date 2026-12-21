import {sight,horseIris,aqueous,chamber} from './equine-eye'
import type {attention} from './attention'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {grooming} from './groom'
import * as T from 'three'
import {group,oval,mesh,curve,material,rand,V,canvasTexture,clip} from './mesh'

const pi=Math.PI,{sin,cos,sqrt}=Math
const black=0x130f11
// Regular quad patch with independent vertices on the texture seam.
function sheet(nx:number,ny:number,sample:(i:number,j:number)=>[T.Vector3,T.Color]){
 const g=new T.BufferGeometry(),pos:number[]=[],tint:number[]=[],indices:number[]=[],uv:number[]=[]
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const [p,col]=sample(i/nx,j/ny)
  pos.push(...p.toArray());tint.push(...col.toArray());uv.push(i/nx,j/ny)
  const b=pos.length/3-1
  if(i&&j)indices.push(b-nx-2,b-nx-1,b,b,b-1,b-nx-2)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals();return g
}
const soft=(r:number)=>new T.MeshStandardMaterial({vertexColors:true,roughness:r,side:T.DoubleSide})

const iris=horseIris()
export function eyeUnit(parent:T.Group,side:number,low:boolean,mount=0){
 const socket=group(parent,1.252,1.9,.115*side)
 socket.rotation.y=.28*side
 socket.scale.set(.86,.87,1)
 const n=low?18:40
 // x increases towards the muzzle on both sides. A high temporal corner,
 // a more pointed tear duct and a shallow crease follow the same meridian.
 function meridian(u:number){
  const arc=Math.pow(Math.max(0,1-u*u),.68)
  const tilt=-.118*u
  return {arc,top:tilt+arc*(.627-.18*u),bottom:tilt-arc*(.505+.04*u),fold:tilt-.175*arc}
 }
 const point=(x:number,y:number,d=0)=>V(x*.042,y*.027,side*(.019-.013*x*x-.009*y*y+d))
 const lens=sheet(n,low?8:18,(a,b)=>{
  const u=2*a-1,{top,bottom}=meridian(u)
  const y=bottom+(top-bottom)*b
  return [point(u,y),new T.Color()]
 })
 const uv=lens.getAttribute('uv'),pos=lens.getAttribute('position')
 for(let k=0;k<uv.count;k++)uv.setXY(k,.5+pos.getX(k)/.084,.5+pos.getY(k)/.061)
 const gaze=new T.Vector4(0,0,0,1)
 const cornea=new T.MeshPhysicalMaterial({map:iris,color:[0xb59b83,0x867970,0xcaab93,0xac9481,0xbca688,0x977469][mount],roughness:.193,clearcoat:.41,clearcoatRoughness:.12,side:T.DoubleSide})
 // Limit the reflected sky beneath the hood of the upper lid. The
 // environment and arena lights supply the moving highlights.
 cornea.onBeforeCompile=shader=>{
  shader.uniforms.equineAxis={value:gaze}
  shader.vertexShader='varying vec3 toObserver;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   toObserver=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position;
   toObserver.z*=sign(position.z);
  `)
  shader.fragmentShader='varying vec3 toObserver; uniform vec4 equineAxis;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 cap=(vMapUv-.5)*vec2(2.,.061/.027);
   vec3 inward=refract(-normalize(toObserver),normalize(vec3(cap*vec2(.026/.042,.018/.027),1.)),${aqueous});
   float gap=max(0.,${chamber}-dot(vec2(.013,.009),cap*cap));
   vec2 xy=cap*vec2(.042,.027)+inward.xy*gap/max(.27,-inward.z)-equineAxis.xy;
   float cEye=cos(equineAxis.z),sEye=sin(equineAxis.z);
   vec2 pupil=mat2(cEye,sEye,-sEye,cEye)*xy;
   pupil.y/=mix(equineAxis.w,1.,smoothstep(.004,.019,abs(pupil.y)));
   diffuseColor*=texture2D(map,pupil/vec2(.084,.061)+.5);
  `).replace('#include <opaque_fragment>',`
   float u=vMapUv.x*2.-1.;
   float arc=pow(max(0.,1.-u*u),.68);
   vec3 reflection=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float shine=pow(max(0.,dot(reflection,normalize(vec3(.45,.52,.72)))),180.);
   float horizon=smoothstep(.08,.41,reflection.y)*(1.-smoothstep(.78,.92,reflection.y));
   outgoingLight+=vec3(.43,.54,.67)*(shine+.048*horizon);
   float rim=arc*(.627-.18*u)-.118*u-(vMapUv.y-.5)*2.25926;
   outgoingLight*=mix(.16,.84,smoothstep(0.,.39,rim))*mix(.36,1.,smoothstep(.0,.48,arc));
   #include <opaque_fragment>
  `)
 }
 const globe=mesh(socket,lens,cornea);globe.castShadow=false
 globe.userData.sight=gaze
 globe.name=side<0?'Left cornea':'Right cornea'
 const lids=[] as T.Mesh[]
 const tone=new T.Color(grooming[mount].rim).lerp(new T.Color(0x342825),mount===3?.86:.61)
 for(const upper of [true,false]){
  const sign=upper?1:-1
  function margin(u:number,down:number){
   const {arc,top,bottom,fold}=meridian(u)
   return {arc,y:T.MathUtils.lerp(upper?top:bottom,fold,down)}
  }
  const crease=(t:number)=>t*(.51+.49*t)
  function lid(down:number){
   const skin=sheet(n,low?8:22,(a,t)=>{
    const b=crease(t)
    const u=2*a-1,{y,arc}=margin(u,down)
    // The lid turns outwards into a shallow skirt over the orbital
    // hollow. Only the inner seam follows the entire blink excursion.
    const x=u*(1+.46*b)
    const depth=upper?1.65:1.87
    const v=T.MathUtils.lerp(y,sign*depth*sqrt(arc)-.1*u,b)
    const lip=.0017*sin(pi*Math.min(1,b*4))
    const hollow=.00112*Math.exp(-((b-.45+.036*sin(4*u))**2)/.015)
    const tear=upper?0:clip(b/.018)*Math.exp(-((b-.023)**2)/.00078)*arc
    const p=point(u,y,.0013)
    p.x=.042*x;p.y=.027*v
    const dip=upper?.0019:.0015
    const base=.019-.013*u*u-.009*(margin(u,0).y**2)
    const flux=side*p.z-.0013-base
    const corner=1-arc
    const rim=upper?.022-.01*u:-.008-.009*u
    const fold=lip-hollow+dip*sin(pi*b*2)+.00031*tear+.00029*sin(22*b+2*u)*b*(1-b)
    const delta=(rim-base)*(upper?b*b:b)
    p.z=side*(.0013+base+delta+flux*(1-b)**2+fold*arc-.012*b*corner-.016*b**6)
    const edge=upper?0x2b1c15:0x693e34
    const color=new T.Color(edge).lerp(new T.Color(0x231c1b),clip(b*9)).lerp(tone,clip(b*1.65))
    color.multiplyScalar(.92+.065*sin(87*u+2*sin(9*b))+.048*cos(147*u-7*b)-.13*hollow/.00112)
    color.lerp(new T.Color(grooming[mount].rim),clip((b-.25)*1.45))
    const cornerWet=clip((u-.69)*3.38)*clip(1-b*6.2)
    color.lerp(new T.Color(0x854237),cornerWet*.69)
    if(!upper)color.lerp(new T.Color(0xa8755d),.29*tear)
    return [p,color]
   })
   if(!upper)return skin
   // Each tapered ribbon shares the lid's morph weights. Merge them into
   // the same draw so blinking doesn't need per-frame buffer updates.
   const r=rand(871+mount*29+side)
   const count=low?23:65
   const patches=[skin]
   for(let i=0;i<count;i++){
    const u=-.91+1.63*(i+.75*r())/count
    const {arc,y}=margin(u,down)
    const length=(.007+.009*r())*arc*(.86+.14*cos(u*39))
    const sweep=(u*.5-.26+.24*r())*length
    const pitch=.44+.36*r()
    const tint=new T.Color(mount===3?0x3a302a:0x1b1310).multiplyScalar(.55+r()*.75)
    patches.push(sheet(1,low?2:4,(a,b)=>{
     const p=point(u,y+.026,.0017)
     p.x+=sweep*b+(a-.5)*.00079*(1-.96*b)
     p.z+=side*length*b
     p.y+=length*(.28*b*b-(pitch+down*.37)*b)
     return [p,tint]
    }))
   }
   return mergeGeometries(patches)!
  }
  // Two short chords follow the curved globe more closely through a blink.
  const open=lid(0),poses=[lid(.5),lid(1)]
  for(const k of ['position','normal'] as const)open.morphAttributes[k]=poses.map(p=>p.getAttribute(k) as T.BufferAttribute)
  const col=open.attributes.color,uv=open.attributes.uv
  const rgba=new Float32Array(col.count*4)
  for(let i=0;i<col.count;i++){
   const u=2*uv.getX(i)-1,b=crease(uv.getY(i))
   const edge=clip((b-.13)/(.67-.46*u*u))
   const alpha=i<(n+1)*(low?9:23)?1-edge*edge*(3-2*edge):1
   rgba.set([col.getX(i),col.getY(i),col.getZ(i),alpha],4*i)
  }
  open.setAttribute('color',new T.BufferAttribute(rgba,4))
  const mat=soft(.84)
  // A very narrow film at the lower lash line moves with the lid.
  if(!upper){
   const texels=new Uint8Array(64*4).fill(255)
   for(let i=0;i<64;i++)texels[4*i+1]=Math.round(255*(1-.82*clip((.095-i/64)*19)))
   const wet=new T.DataTexture(texels,1,64)
   wet.minFilter=wet.magFilter=T.LinearFilter;wet.needsUpdate=true
   mat.roughnessMap=wet
   mat.addEventListener('dispose',()=>wet.dispose())
  }
  mat.transparent=true;mat.forceSinglePass=true;mat.alphaTest=.01
  const skin=mesh(socket,open,mat);skin.castShadow=false;lids.push(skin)
 }
 return (amount:number,focus?:ReturnType<typeof attention>,headAngle=0,night=false)=>{
  if(focus)sight(focus,side,headAngle,night,gaze)
  for(const lid of lids){
   const weights=lid.morphTargetInfluences!
   weights[0]=1-Math.abs(2*amount-1)
   weights[1]=Math.max(0,amount*2-1)
  }
 }
}
// Short hair grows from the bowl and turns towards the ends. The seam
// runs down the inside of the ear. Repeat the same strokes across it.
function napMap(side:number){
 const r=rand(2884+side)
 const map=canvasTexture(384,512,c=>{
  c.fillStyle='#e8e5e3';c.fillRect(0,0,384,512)
  for(let i=0;i<12500;i++){
   const x=r()*384,y=r()*548-12,angle=x*pi/192
   const h=4+16*r(),drift=h*(-.34*sin(angle)+.12*sin(angle*3+y*.031)+.23*(r()-.5))
   c.lineWidth=.45+1.15*r()
   c.strokeStyle=r()<.38?'#fffafb9c':r()<.8?'#321d1831':'#60372570'
   for(const a of x<16?[x,x+384]:x>368?[x,x-384]:[x]){
    c.beginPath();c.moveTo(a,y);c.quadraticCurveTo(a+.67*drift,y-.35*h,a+drift,y-h);c.stroke()
   }
  }
  // Short bundles lie flat at the root and sweep inwards along
  // the rear of the pinna. Keep them large enough to survive the
  // first mip levels in the mounted camera. Leave the cup alone.
  for(let i=0;i<1300;i++){
   const x=88+208*r(),y=548*r(),u=(x-192)/104
   const peak=Math.sin(pi*Math.min(1,y/512))
   const h=(15+29*r())*(.62+.38*peak)
   const drift=h*(-.39*u+.10*side+.09*cos(.041*y)+.17*(r()-.5))
   const light=r()<.48+.22*Math.abs(u)
   for(let k=0;k<4;k++){
    const a=x+7*r(),b=y+12*r()
    c.lineWidth=.5+1.65*r()
    c.strokeStyle=light?'#fff6ea85':'#260e0b50'
    c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+.28*drift,b-.54*h,a+drift+3*r(),b-h);c.stroke()
   }
  }
 })
 map.wrapS=T.RepeatWrapping
 return map
}
const naps=[napMap(-1),napMap(1)]

// A relative shape for the cartilage and the fine hair on it. Ramp
// the angle from zero at the root. Use the same curve for both layers
// so the fringe stays attached as the tip bends in either direction.
export function earFlex(g:T.BufferGeometry,side:number){
 const p=g.attributes.position,n=g.attributes.normal
 const dp=new Float32Array(3*p.count),dn=new Float32Array(3*p.count)
 for(let i=0;i<p.count;i++){
  const h=clip((p.getY(i)-.048)/.141)
  const bend=.205*h*h
  const k=3*i
  dp[k]=.141*h*bend/3
  dp[k+1]=-bend*(p.getX(i)-.027*h+.005+side*.28*p.getZ(i))
  dp[k+2]=side*.28*dp[k]
  dn[k]=bend*n.getY(i)
  dn[k+1]=-bend*(n.getX(i)+side*.28*n.getZ(i))
  dn[k+2]=side*.28*dn[k]
 }
 g.morphTargetsRelative=true
 g.morphAttributes.position=[new T.BufferAttribute(dp,3)]
 g.morphAttributes.normal=[new T.BufferAttribute(dn,3)]
}

export function earUnit(parent:T.Group,side:number,low:boolean,mount=0,cover?:T.MeshStandardMaterial){
 const pigment=grooming[mount]
 const ear=group(parent,1.067,2.021,.073*side)
 const n=low?18:36,rows=low?12:23
 const tint=new T.Color(pigment.ear),edge=new T.Color(pigment.rim)
 const tip=new T.Color(pigment.tip)
 const warm=new T.Color(0x9b5748),cream=new T.Color(0xcda784)
 // Positive angles run towards the outer rim. Roll the two edges by
 // different amounts and let the tip lean a little towards the midline.
 function shell(angle:number,b:number):[T.Vector3,T.Color]{
  const q=cos(angle),s=sin(angle)*side,swell=sin(pi*b)
  const w=(.028+.029*sin(pi*b**.83))*Math.pow(1-b,.53)+.0009
  if(cover){
   // A fitted elastic sleeve bridges the opening of the ear.
   // Preserve the pinna pivot, flexible tip and ear-specific yaw.
   const r=w+.003*(1-b**4)
   const v=V(r*(q*.91-.17)+.027*b-.012*swell,.193*b,
    side*(r*s+.017*swell-.005*b**3))
   const k=.59+.56*swell+.14*cos(6*angle+4*b)
   return [v,new T.Color(k,k,k)]
  }
  const lip=Math.exp(-34*(q-.49+.076*s)**2)
  const cup=Math.pow(Math.max(0,q),1.58)*clip(b*5.7)
  const back=Math.max(0,-q),fold=Math.exp(-32*(s+.36-.42*b)**2)*back
  const root=Math.exp(-32*(b-.19)**2)
  const u=w*(q-(1.08-.19*root)*cup+(.245+.105*s)*lip-.061*cos(3*angle)*(1-cup)+.095*fold)
  const z=w*(s*(1+.052*back)-.103*lip*s+.071*root)
  const v=V(u+.027*b-.012*swell,.189*b+.002*s*swell,side*(z+.017*swell-.005*b**3))
  const rub=Math.exp(-34*(s-.72)**2)*back
  const col=tint.clone().lerp(edge,.26*back*swell+.36*rub)
  col.lerp(warm,cup*(.19+.56*swell)).lerp(edge,lip*.73)
  col.multiplyScalar((.65+.67*sin(pi*b*.87))*(1-.56*b**4)*(1-.28*fold-.4*root*cup-.53*cup**2))
  // Reflected light picks out the rolled edges beside a darker
  // central crease. Use the mount's guard hair and tip pigments.
  const ridge=Math.exp(-39*(s-.46+.16*b)**2)
  const rim=Math.exp(-60*(Math.abs(s)-.96)**2)
  const napLight=back*(.43*ridge+.52*rub)+.62*rim*(1-cup)
  col.lerp(tip,clip(napLight)*(.26+.74*swell))
  col.multiplyScalar(1+back*(.28*swell-.35*fold)+.52*rim*swell)
  return [v,col]
 }
 const skin=sheet(n,rows,(a,b)=>shell(a*2*pi,b))
 const normal=skin.attributes.normal
 for(let j=0;j<=rows;j++){
  const i=j*(n+1),a=V().fromBufferAttribute(normal,i).add(V().fromBufferAttribute(normal,i+n)).normalize()
  for(const k of [i,i+n])normal.setXYZ(k,a.x,a.y,a.z)
 }
 earFlex(skin,side)
 if(cover){
  mesh(ear,skin,cover).name='Ear sleeve'
  return ear
 }
 const nap=naps[side<0?0:1]
 const coat=soft(.68)
 coat.map=nap
 if(!low){coat.bumpMap=nap;coat.bumpScale=.00055}
 mesh(ear,skin,coat).name='Ear shell'
 if(!low){
  // Roots follow the actual cup and turn into it. A smaller fringe
  // feathers the outside edge. Each blade tapers to a point.
  const r=rand(side<0?883:839),pos:number[]=[],col:number[]=[],idx:number[]=[]
  for(let i=0;i<380;i++){
   const outer=i>=265,sign=r()<.5?1:-1
   const b=outer?.215+.71*r():.146+.514*r()**1.64
   const a=sign*(outer?1.09+1.04*r():.16+.85*r())
   const len=(outer?.016+.045*r():.063+.15*r())*(1-b*.62)
   const rise=outer?.0018+.0017*r():.003+.006*r()
   const width=.00031+.00056*r()
   const dye=(outer?tint:edge).clone().lerp(cream,outer?.04*r():.12+.72*r()**2)
   const curl=.17+.46*r()
   for(let j=0;j<=3;j++){
    const t=j/3,k=pos.length/3
    const [p]=shell(side*a*(1-(outer?.08:curl)*t),b+len*t)
    const out=rise*sin(t*2.3)-.0007*(1-t)
    p.x+=outer?out*cos(a):out
    p.z+=outer?out*sin(a)*side:0
    for(const d of [-1,1]){
     const delta=width*(1-.96*t)*d
     pos.push(p.x+(outer?delta:0),p.y,p.z+(outer?.45:1)*delta)
     col.push(...dye.clone().multiplyScalar(.41+.78*t).toArray())
    }
    if(j)idx.push(k-2,k,k+1,k-2,k+1,k-1)
   }
  }
  const hairs=new T.BufferGeometry()
  hairs.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  hairs.setAttribute('color',new T.Float32BufferAttribute(col,3))
  hairs.setIndex(idx);hairs.computeVertexNormals()
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.69,depthWrite:false,forceSinglePass:true})
  earFlex(hairs,side)
  const fringe=mesh(ear,hairs,mat)
  fringe.name='Ear fringe';fringe.castShadow=false
 }
 return ear
}
// The nasal wing opens across the face. The upper tip and the edge
// where it meets the hide move much less than the lower outer fold.
export function nasalWing(side:number,low:boolean,mount=0){
 const skinTone=new T.Color([0x4a3530,0x2b2729,0x633e2b,0x655954,0x4b362d,0x392826][mount])
 const nx=low?24:72,ny=low?14:38
 const rings=[0,.31,.58,.73,.81,.89,.98,1.10,1.22,1.38,1.54,1.71,1.82]
 // Height above the muzzle in metres. The base follows the asymmetric
 // depression in the sculpt, including the steeper curve towards the mouth.
 const levels=[.002,.0025,.004,.008,.012,.016,.018,.016,.010,.004,.001,-.0025,-.009]
 // Quadratic coefficients for the mean and five angular harmonics.
 // Fitted in millimetres from the rest mesh between .87 and 1.83 radii.
 const curvature=[
  [-16.66,11.88,-6.32,-4.62,2.71,10.19,-1.77,-1.32,1.46,-1.41,-1.05],
  [-5.54,-11.08,-5.97,-6.8,-1.61,6.35,-2.39,-.01,1.94,-.09,-.13],
  [-5.48,-11.38,-2.75,-1.38,-2.53,-.06,-.89,.46,.32,.52,.02]
 ]
 function bridge(radius:number,l:number){
  const x=radius-1.35
  const h=(j:number)=>(curvature[0][j]*x+curvature[1][j])*x+curvature[2][j]
  let d=h(0)
  for(let k=1;k<=5;k++)d+=h(2*k-1)*cos(k*l)+h(2*k)*sin(k*l)
  return d*.001
 }
 const tones=[0x060407,0x070406,0x0e090a,0x170e10,0x29181b,0x3c2a29,0x463434,0x483735,0x41302d,0x362626,0x322524,0x30241f,0x251f1e]
 const ramp=(x:number)=>{const t=clip(x);return t*t*(3-2*t)}
 function surface(open:number){
  return sheet(nx,ny,(a,b)=>{
   const phase=b*(rings.length-1),i=Math.min(rings.length-2,Math.floor(phase)),t=phase-i
   const sample=(row:number[])=>row[i]*(1-t)+row[i+1]*t
   const radius=sample(rings),l=(a===1?0:a)*2*pi,c=cos(l),s=sin(l)
   const lip=Math.exp(-(((radius-.99)/.22)**2))
   const root=1-ramp((radius-.89)/.74)
   const flare=open*root
   const valley=Math.exp(-(((c+.25)/.43)**2))*ramp(-s*2)
   // The wing rolls in toward the blind upper pocket. A fuller
   // ventral crescent forms the entrance to the breathing passage.
   // Allow the notch behind the fold to open when the horse inhales.
   const dorsal=ramp((-c-.05)/.81)
   const notch=Math.exp(-(((c+.54)/.30)**2))*ramp(-s*2)
   const swell=ramp((c+.36)/.98)
   const fold=radius*root
   const groove=Math.exp(-(((radius-1.24+.06*c)/.115)**2))
   const roll=lip*radius*(.0027*s-.0021*c+.0024*valley)
   const u=.036*radius*c*(1+.055*flare)+.0016*lip*s*radius
    +fold*(.0026*dorsal*s+.0016*swell*s-.0023*notch)
   const v=.0202*radius*(1+.315*c)*s*(1+flare*(.266+.129*s))+.004*radius*c*c-.0042*valley*root*radius
    +fold*(.0061*notch*(1-.43*open)-.0037*dorsal+.0018*sin(3*l+.6))
   const d=bridge(radius,l)*ramp((radius-.65)/.58)+sample(levels)+roll+.002*flare*lip*(1+s)*radius+.001*cos(2*l)*sin(pi*b)
    +fold*(.0029*notch+.0015*sin(3*l+.45))-.0023*groove*(.27+.73*valley+.36*dorsal)-.0037*swell*lip
   const p=V(.48*u+.747*v+.48*d,-.87*u+.445*v+.16*d,side*(.037*u-.48*v+.854*d))
   const tone=new T.Color(tones[i]).lerp(new T.Color(tones[i+1]),t)
   tone.lerp(skinTone,.78*ramp((radius-1.05)/.46))
   tone.multiplyScalar(1-.32*groove*(.34+.66*valley)-.24*dorsal*(1-ramp((radius-.75)/.20)))
   const fleck=.046*sin(39*l+9*b)*cos(17*l-21*b)+.035*cos(29*l+31*b)
   return [p,tone.multiplyScalar((1+(.14*s-.12*valley+fleck)*ramp(radius*2))*(.51+.49*ramp((radius-.56)/.31)))]
  })
 }
 const g=surface(0),expanded=surface(1)
 const a=V(),b=V()
 for(const shape of [g,expanded]){
  // The first quad strip is a fan with one face per sector.
  shape.setIndex(Array.from(shape.index!.array).filter((_,i)=>i>=6*nx||i%6>=3))
  // Average both sides of the UV seam and close the pole.
  const n=shape.attributes.normal
  for(let j=1;j<=ny;j++){
   const first=j*(nx+1),last=first+nx
   a.fromBufferAttribute(n,first).add(b.fromBufferAttribute(n,last)).normalize()
   n.setXYZ(first,a.x,a.y,a.z);n.setXYZ(last,a.x,a.y,a.z)
  }
  a.set(0,0,0)
  for(let i=0;i<nx;i++)a.add(b.fromBufferAttribute(n,nx+1+i))
  a.normalize()
  for(let i=0;i<=nx;i++)n.setXYZ(i,a.x,a.y,a.z)
 }
 // Let the underlying coat show through the outer edge of the fold.
 const color=g.attributes.color,rgba=new Float32Array(4*color.count)
 for(let i=0;i<color.count;i++){
  const b=g.attributes.uv.getY(i)
  rgba.set([color.getX(i),color.getY(i),color.getZ(i),1-ramp((b-.625)/.227)],4*i)
 }
 g.setAttribute('color',new T.BufferAttribute(rgba,4))
 g.morphAttributes.position=[expanded.attributes.position]
 g.morphAttributes.normal=[expanded.attributes.normal]
 return g
}
function nasalMaterial(){
 // One millimetre pores and radiating creases around the wing. Use a
 // periodic height field so that the tangents match across the seam.
 const w=256,h=96,noise=rand(3392),height=new Float32Array(w*h)
 const normals=new Uint8Array(w*h*4),finish=new Uint8Array(w*h*4)
 const ramp=(x:number)=>{const t=clip(x);return t*t*(3-2*t)}
 const at=(x:number,y:number)=>height[clip(y,0,h-1)*w+(x+w)%w]
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const l=2*pi*(x+.5)/w,b=(y+.5)/h
  const grain=noise()-.5
  const edge=ramp((b-.28)/.14)*(1-ramp((b-.73)/.11))
  const wrinkle=sin(26*l+1.7*sin(8*l+15*b)+1.8*sin(2*l-8*b))
  const score=Math.exp(-((wrinkle+1)**2)*23)
  const skin=ramp((b-.43)/.21)
  height[y*w+x]=edge*(.088*grain+.021*sin(52*l+19*b+3*wrinkle)
    -skin*score*(.048+.038*cos(9*l+13*b))+.014*sin(97*b+sin(17*l)))
  // A thin film gathers on the inner margin. Keep the shaded recess
  // matte and let the outer edge fade back to the dry coat.
  const wet=Math.exp(-(((b-.426-.013*sin(5*l))/.076)**2))
   *clip(.7+.39*grain+.22*sin(12*l+7*b)-.15*cos(3*l))
  const rough=.63-.36*wet+edge*(.085*grain+.036*score)
  const gloss=.018+ramp((b-.24)/.15)*(.76+.19*wet)
  finish.set([255,Math.round(255*rough),255,Math.round(255*gloss)],4*(y*w+x))
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=at(x-1,y)-at(x+1,y),b=at(x,y-1)-at(x,y+1)
  const f=127/Math.hypot(a,b,1)
  normals.set([Math.round(128+a*f),Math.round(128+b*f),Math.round(128+f),255],4*(y*w+x))
 }
 function map(data:Uint8Array){
  const t=new T.DataTexture(data,w,h)
  t.wrapS=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
  t.generateMipmaps=true;t.needsUpdate=true
  return t
 }
 const mask=map(finish)
 return new T.MeshPhysicalMaterial({vertexColors:true,roughness:1,side:T.DoubleSide,transparent:true,
  alphaTest:.01,forceSinglePass:true,normalMap:map(normals),roughnessMap:mask,specularIntensityMap:mask})
}
const nasalSkin=nasalMaterial()
export function muzzle(parent:T.Group,side:number,low:boolean,mount=0){
 const nose=group(parent,1.512,1.566,.092*side)
 const wing=mesh(nose,nasalWing(side,low,mount),nasalSkin)
 wing.name='Nasal wing';wing.castShadow=false
 return {nose,set:(value:number)=>{wing.morphTargetInfluences![0]=clip(value)}}
}
