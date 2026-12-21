import {compactPeak} from '../web/equipment'
import {webbing} from '../web/webbing'
import {Color,Vector3,Group,Mesh,MeshStandardMaterial,ShaderLib,Vector2,WebGLRenderer,type WebGLProgramParametersWithUniforms} from 'three'
import assert from 'node:assert/strict'
import {portrait} from '../web/portrait'
import {mouthWidth,lipRise,globeRadius,corneaRadius,irisDetail,glintVariance} from '../web/expression'
import {withDetail} from '../web/mesh'

// The amber collarette and dark limbal ring should survive averaging.
// The middle band needs variation along the circumference as well.
{
 const {data,width:n}=irisDetail.image
 assert(irisDetail.generateMipmaps&&n===irisDetail.image.height)
 const band=(radius:number)=>{
  let red=0,blue=0,squares=0,count=0
  for(let i=0;i<n*n;i++){
   const x=(i%n+.5)/n-.5,y=(Math.floor(i/n)+.5)/n-.5
   if(Math.abs(Math.hypot(x,y)*1.12-radius)>.012)continue
   red+=data[i*4];blue+=data[i*4+2];squares+=data[i*4]**2;count++
  }
  return {r:red/count,b:blue/count,sigma:Math.sqrt(squares/count-(red/count)**2)}
 }
 const inner=band(.31),middle=band(.38),rim=band(.48)
 assert(inner.r>1.14*inner.b&&inner.r>1.18*middle.r)
 assert(rim.r<middle.r*.55&&middle.sigma>16&&middle.sigma<39)
 assert(glintVariance[0]<glintVariance[1]&&glintVariance[1]<.0045)
}
for(const low of [false,true])for(const rider of [0,1,2]){
 const face=new Group()
 const express=withDetail(low,()=>portrait(face,rider,low,new MeshStandardMaterial(),false))
 // Test the hair against its own triangle normals and the repeated
 // texture seam where both sides meet behind the coil.
 const hair=face.getObjectByName('Swept hair') as Mesh
 const bun=face.getObjectByName('Coiled hair') as Mesh
 assert.equal(!!bun,rider!==1)
 if(bun)assert.equal(hair.material,bun.material)
 assert.equal(hair.material,(face.getObjectByName('Temple hair') as Mesh).material)
 const {position:hp,normal:hn,uv:hu}=hair.geometry.attributes
 const hi=hair.geometry.index!,row=low?13:27,half=hp.count/2
 const ha=new Vector3(),hb=new Vector3(),hc=new Vector3(),centre=new Vector3(-.048,.012,0)
 for(let j=0;j<hi.count;j+=3){
  ha.fromBufferAttribute(hp,hi.getX(j))
  hb.fromBufferAttribute(hp,hi.getX(j+1)).sub(ha)
  hc.fromBufferAttribute(hp,hi.getX(j+2)).sub(ha)
  const outward=hb.cross(hc)
  assert(outward.length()>3e-7&&outward.dot(ha.sub(centre))>0)
  outward.normalize()
  for(let k=j;k<j+3;k++)assert(outward.dot(ha.fromBufferAttribute(hn,hi.getX(k)))>.8)
 }
 for(let i=half-row;i<half;i++){
  for(const attr of [hp,hn])assert(ha.fromBufferAttribute(attr,i).distanceTo(hb.fromBufferAttribute(attr,i+half))<1e-7)
  assert(Math.abs(hu.getX(i)-hu.getX(i+half))<1e-7)
  assert.equal(hu.getY(i),hu.getY(i+half))
 }
 const lids=['Left eyelids','Right eyelids'].map(k=>face.getObjectByName(k) as Mesh)
 const eyes=lids.map(m=>m.geometry)
 const rows=low?12:24,cols=low?22:48
 const close=(Math.PI*2-1.41-rider)/1.327
 const aperture=()=>{
  const g=eyes[0].attributes.position,start=(cols/2)*(rows+1)
  return (g.getY(start+2*rows/3)-g.getY(start+rows/6))*1000
 }
 express(0,0,0)
 const rest=aperture()
 // Inspect five vertical sections through the iris. A flat or concave
 // section leaves the cornea behind the lower eyelid in profile.
 for(const [t,turn,effort,contact] of [[0,0,0,Infinity],[7.48,-1,.45,-.02],[7.7,1,.45,.2],[6,0,1,-.26]]){
  express(t,turn,effort,contact,contact===Infinity?0:7.2)
  for(const g of eyes)for(let j=-2;j<=2;j++){
   const p=g.attributes.position,k=(cols/2+j)*(rows+1)
   const x=(v:number)=>p.getX(k+v*rows/12)
   const bow=x(5)-.5*(x(2)+x(8))
   assert(bow>.0001&&bow<.002)
  }
 }
 express(0,0,0)
 const capture=()=>eyes.flatMap(g=>['position','normal','color'].map(k=>g.attributes[k].array.slice()))
 const initial=capture()
 const tint=()=>eyes.map(g=>g.attributes.stroma.array.slice())
 const baseline=tint()
 for(const g of eyes){
  const pigment=g.attributes.stroma
  assert.equal(pigment.itemSize,4)
  assert.equal(pigment.count,g.attributes.position.count)
  assert.equal(pigment.getW(cols/2*(rows+1)+rows/2),1)
 }
 express(close,0,0)
 const shut=aperture()
 assert(rest>9.3&&rest<10.2&&shut<.4)
 for(const g of eyes)assert.equal(Math.max(...g.attributes.wetness.array),0)
 express(0,0,1)
 const fold=aperture()
 assert(fold<rest&&fold>7)
 express(close-31/120,-1,.72)
 let maxStep=0
 for(let i=-30;i<=30;i++){
  const before=aperture()
  express(close+i/120,i/30,.72)
  maxStep=Math.max(maxStep,Math.abs(aperture()-before))
  for(const g of eyes){
   for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
   for(let j=0;j<=cols;j++)for(let k=0;k<rows;k++){
    const n=j*(rows+1)+k,p=g.attributes.position
    assert(p.getY(n+1)>p.getY(n))
   }
  }
 }
 // The jump suppresses the blink. Also exercise an uninterrupted
 // closure and recovery at rest, including intermediate waterline tints.
 assert(maxStep<.001)
 let fastest=0
 express(close-31/120)
 for(let i=-30;i<=30;i++){
  const a=aperture()
  express(close+i/120)
  fastest=Math.max(fastest,Math.abs(aperture()-a))
  for(const g of eyes){
   const edge=cols/2*(rows+1)+rows/6
   const margin=g.attributes.color
   assert.equal(margin.getW(edge),1)
   assert(margin.getW(edge-1)<1)
   const pigment=g.attributes.stroma
   for(let j=0;j<pigment.count;j++){
    const row=j%(rows+1),visibility=pigment.getW(j)
    assert(visibility>=0&&visibility<=1)
    if(!i||row<=rows/6||row>=2*rows/3)assert.equal(visibility,0)
   }
   if(!i)assert.equal(Math.max(...g.attributes.wetness.array),0)
  }
 }
 assert(fastest>1&&fastest<2.5)
 express(0,0,0);assert.deepEqual(capture(),initial);assert.deepEqual(tint(),baseline)
 express(0,1,0);const right=capture()
 express(0,-1,0);const left=capture()
 for(const i of [0,3]){
  assert.deepEqual(right[i],left[i]);assert.notDeepEqual(right[i+2],left[i+2])
 }
 // Hold the viewer and light still. The corneal centre should travel
 // with the pupil on a shorter arc, including during the landing.
 for(const [i,eye] of lids.entries()){
  const shader={...ShaderLib.standard,uniforms:{}} as WebGLProgramParametersWithUniforms
  ;(eye.material as MeshStandardMaterial).onBeforeCompile(shader,{} as WebGLRenderer)
  const axis=shader.uniforms.eyeAxis.value as Vector2
  assert.equal(axis,eye.userData.eyeAxis)
  assert.equal(shader.uniforms.irisDetail.value,irisDetail)
  const sample=(turn:number)=>{
   express(6,turn,.76,-.08,7.2)
   const {position:p,uv}=eye.geometry.attributes,k=cols/2*(rows+1)+rows/2
   const y=p.getY(k)-globeRadius*uv.getX(k)-.00162
   const z=p.getZ(k)-globeRadius*uv.getY(k)-(i?1:-1)*.03145
   assert(y<-.001&&Math.abs(y-globeRadius*axis.x)<1e-8)
   assert(Math.abs(z-globeRadius*axis.y)<1e-8)
   return {pupil:z,reflection:z-corneaRadius*axis.y}
  }
  const a=sample(-1),b=sample(1)
  assert(b.pupil-a.pupil>.005)
  const travel=b.reflection-a.reflection
  assert(travel>.0016&&travel<.0019)
  assert.deepEqual(sample(-1),a)
 }
 // Follow the skin itself from contact to the landing breath. The lip
 // centre parts, while the tissue at either end descends as one piece.
 const faceSkin=face.getObjectByName('Complexion') as Mesh
 const skin=faceSkin.geometry.attributes.position
 const landmark=(z:number,y:number)=>{
  let best=-1,error=Infinity
  for(let i=0;i<skin.count;i++){
   if(skin.getX(i)<.05)continue
   const d=(1000*skin.getZ(i)-z)**2+(1000*skin.getY(i)-y)**2
   if(d<error){best=i;error=d}
  }
  assert(error<6)
  return best
 }
 const marks=[landmark(0,-51),landmark(0,-55)]
 const rise=lipRise(.022,rider)*1000,width=mouthWidth[rider]
 for(const side of [-1,1])marks.push(landmark(side*22*width,-51+rise),landmark(side*22*width,-55+rise),
  landmark(side*32*width,-48+rise),landmark(side*42*width,-44+rise))
 const breath=(t:number)=>{
  express(6+t,0,0,t,7.2)
  return marks.map(i=>1000*faceSkin.getVertexPosition(i,ha).y)
 }
 const contact=breath(0),open=breath(.2)
 const drop=contact.map((y,i)=>y-open[i])
 assert(drop[1]-drop[0]>2&&drop[1]-drop[0]<6)
 for(const i of [2,6]){
  assert(Math.abs(drop[i]-drop[i+1])<1)
  for(const mm of drop.slice(i,i+4))assert(mm>.52&&mm<2.5)
 }
 assert.deepEqual(breath(0),contact)
 assert.deepEqual(breath(.2),open)
 console.log(JSON.stringify({low,rider,rest,shut,fold,maxStep,fastest,frames:122,drop}))
}

// Full-detail crown has a continuous silhouette with a UV cut at the
// rear. An accidental wrap through the texture shows as a vertical stripe.
for(const low of [false,true]){
 const face=new Group()
 withDetail(low,()=>portrait(face,0,low,new MeshStandardMaterial(),false))
 const crown=face.getObjectByName('Woven crown') as Mesh
 if(low){assert(!crown);continue}
 for(const part of [crown,face.getObjectByName('Bound peak') as Mesh]){
  const {position:p,normal:n,uv}=part.geometry.attributes
  assert.equal(p.count,uv.count)
  assert(uv.array.every(Number.isFinite))
  const mat=part.material as MeshStandardMaterial
  assert(mat.map?.generateMipmaps)
  assert.equal(mat.map,mat.roughnessMap)
  assert.equal(mat.map,mat.bumpMap)
  if(part!==crown){
   assert.equal(mat.vertexColors,false)
   // The centre of the peak meets the shadow approximation within
   // one millimetre. Check the crown end and lip at the centre line.
   const first=28*11,last=first+10
   assert(Math.abs(p.getX(last)-.181)<.001)
   assert(Math.abs(p.getY(last)-.027)<.0011)
   assert(p.getY(first)>p.getY(last)+.012)
   for(let i=first+1;i<=last;i++)assert(p.getY(i)<p.getY(i-1))
   continue
  }
  const dye=part.geometry.attributes.color
  assert.equal(dye.count,p.count)
  assert(mat.vertexColors&&dye.array.every(v=>v>.15&&v<=1))
  for(let k=0;k<p.count;k+=129)assert.equal(dye.getX(k),dye.getX(k+128))
  assert(dye.getX(12*129+64)>dye.getX(64)*1.4)
  assert(p.count<5000)
  const w=129
  for(let k=0;k<p.count;k++){
   if(k>=w)assert(p.getY(k)>p.getY(k-w))
   if(k%w===0){
    for(const a of [p,n])for(const f of ['getX','getY','getZ'] as const)assert(Math.abs(a[f](k)-a[f](k+w-1))<1e-7)
    assert.equal(uv.getX(k+w-1)-uv.getX(k),6)
   }
   assert(n.getX(k)*(p.getX(k)+.016)+n.getZ(k)*p.getZ(k)>0)
  }
  const a=part.geometry.index!.array
  for(let k=0;k<a.length;k+=3){
   const u=Array.from(a.slice(k,k+3),j=>uv.getX(j))
   assert(Math.max(...u)-Math.min(...u)<.08)
  }
  console.log({crown:p.count,triangles:a.length/3})
 }
}

// The outside of the webbing turns below the jaw. A twist near the
// centreline can flip individual faces on the rolled edge.
for(const low of [true,false])for(const side of [-1,1])for(const keeper of [false,true])for(const who of [0,1,2]){
 const g=webbing(side,low,keeper,who),idx=g.index!
 const {position:p,normal:n,color:c}=g.attributes
 assert.equal(p.count,c.count)
 assert(g.userData.preserveTint&&c.array.every(x=>x>0&&x<.12))
 const a=new Vector3(),b=new Vector3(),d=new Vector3()
 let minimum=1
 for(let j=0;j<idx.count;j+=3){
  a.fromBufferAttribute(p,idx.getX(j))
  b.fromBufferAttribute(p,idx.getX(j+1)).sub(a)
  d.fromBufferAttribute(p,idx.getX(j+2)).sub(a)
  const normal=b.cross(d)
  assert(normal.length()>.000001)
  normal.normalize()
  for(let i=j;i<j+3;i++)minimum=Math.min(minimum,normal.dot(a.fromBufferAttribute(n,idx.getX(i))))
 }
 assert(minimum>.32)
 console.log({low,side,keeper,triangles:idx.count/3,minimum})
}

// Bell's gold centre thread belongs to the existing baked helmet trim.
// Check the final geometry, including the compact crown and field cover.
for(const low of [true,false])for(const rider of [0,1,2])for(const field of [true,false]){
 const face=new Group()
 withDetail(low,()=>portrait(face,rider,low,new MeshStandardMaterial(),field))
 assert.equal(face.userData.boundPeak===true,low&&!field)
 let samples=0
 face.traverse(o=>{
  if(!(o instanceof Mesh))return
  const {color,position,normal}=o.geometry.attributes
  if(!color||!normal)return
  const gold=new Vector3().setFromColor(new Color(0xffde73))
  const here=new Vector3(),prior=new Vector3()
  for(let i=0;i<color.count;i++){
   if(here.fromBufferAttribute(color,i).distanceTo(gold)>1e-6)continue
   here.fromBufferAttribute(position,i)
   assert.ok(here.x>-.01&&here.x<.122&&Math.abs(here.z)<1e-7)
   assert.ok(normal.getX(i)*.6+normal.getY(i)>.4)
   assert.ok(position.getZ(i-4)<-.001&&position.getZ(i+4)>.001)
   if(!samples)assert.ok(Math.abs(here.y-.04)<.001)
   else assert.ok(here.y>prior.y&&prior.distanceTo(here)<.044)
   prior.copy(here)
   samples++
  }
  if(prior.y)assert.ok(prior.y>.171&&prior.x<-.004)
 })
 assert.equal(samples,rider===1&&!field?(low?7:28):0)
}

// Measure the two margins independently of a blink and of the iris.
// A rising cheek should do most of the work through the landing.
for(const low of [true,false])for(const who of [0,1,2]){
 const face=new Group()
 const express=withDetail(low,()=>portrait(face,who,low,new MeshStandardMaterial(),false))
 const rows=low?12:24,mid=(low?11:24)*(rows+1)
 const eyes=['Left eyelids','Right eyelids'].map(k=>(face.getObjectByName(k) as Mesh).geometry.attributes.position)
 const pose=(t:number,pace:number)=>{
  express(6+t,0,0,t,pace,.85)
  return eyes.map(p=>{
   const lower=1000*p.getY(mid+rows/6),upper=1000*p.getY(mid+2*rows/3)
   return {lower,upper,gap:upper-lower}
  })
 }
 const idle=pose(.17,0),braced=pose(.17,7.2)
 for(const [i,lid] of braced.entries()){
  const raise=lid.lower-idle[i].lower,drop=idle[i].upper-lid.upper
  assert(raise>1&&raise<1.5&&drop>.5&&drop<raise)
  assert(lid.gap>6.7&&lid.gap<8.3)
 }
 let last=pose(-.25,7.2),peak=0
 for(let i=-29;i<=78;i++){
  const now=pose(i/120,7.2)
  for(const [j,lid] of now.entries()){
   assert(lid.gap>6&&lid.gap<9.3)
   peak=Math.max(peak,Math.abs(lid.gap-last[j].gap))
  }
  last=now
 }
 assert(peak<.2)
 assert.deepEqual(pose(.17,7.2),braced)
 console.log({who,low,braced,peak})
}

// The front tapes are merged with the other trim. Inspect each rider's
// coloured piping on the final mesh, including its normals and winding.
for(const low of [false,true])for(const rider of [0,2])for(const field of [false,true]){
 const face=new Group()
 withDetail(low,()=>portrait(face,rider,low,new MeshStandardMaterial(),field))
 const blue=new Vector3().setFromColor(new Color(0x146abe))
 const green=new Vector3().setFromColor(new Color(0x189a6b))
 const red=new Vector3().setFromColor(new Color(0xcf2939))
 const v=new Vector3(),first=new Vector3(),other=new Vector3()
 let pairs=0
 face.traverse(part=>{
  if(!(part instanceof Mesh))return
  const {position:p,color:c,normal:n}=part.geometry.attributes
  if(!c)return
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(c,i)
   if(v.distanceTo(blue)>1e-6&&v.distanceTo(green)>1e-6)continue
   first.fromBufferAttribute(p,i)
   if(first.z>=0)continue
   assert(v.distanceTo(rider===0?blue:green)<1e-6)
   const j=i+4
   assert(v.fromBufferAttribute(c,j).distanceTo(rider===0?blue:red)<1e-6)
   other.fromBufferAttribute(p,j)
   assert(Math.abs(first.z+other.z)<1e-7&&other.z<.007)
   assert(Math.abs(first.y-other.y)<1e-7&&first.x<.122)
   for(const k of [i,j])assert(n.getX(k)+n.getY(k)>.55)
   if(!pairs)assert(Math.abs(first.y-.04)<.001)
   pairs++
  }
 })
 assert.equal(pairs,field?0:low?7:28)
 if(pairs)assert(first.y>.171&&first.x<-.004)
}

// Top, binding, underside. Check the peak radius and both temple ends.
{
 const g=compactPeak(),{position:p,normal:n,color:c}=g.attributes
 const row=11,half=14*row
 assert.equal(p.count,29*row)
 assert.equal(g.index!.count,28*10*6)
 assert(g.userData.preserveTint&&c.count===p.count)
 for(let i=0;i<=28;i++){
  const k=row*i
  // The outer four sections roll down beside each temple.
  const up=Math.abs(i-14)>10?.28:.82
  assert(n.getY(k)>up&&n.getY(k+10)<-up)
  if(Math.abs(i-14)===14)assert(n.getY(k)<.5&&n.getY(k+10)>-.5)
  assert(Math.abs(p.getY(k+5)-p.getY(k+6)-.00142)<1e-6)
  for(let j=0;j<row;j++){
   const u=k+j,v=(28-i)*row+j
   assert(Math.abs(p.getZ(u)+p.getZ(v))<1e-7)
   assert(Math.abs(p.getX(u)-p.getX(v))<1e-7)
  }
 }
 assert(Math.abs(p.getX(half+5)-.181)<1e-6)
 assert(Math.abs((p.getY(half+5)+p.getY(half+6))/2-.026)<.0002)
 for(let i=0;i<g.index!.count;i+=3){
  const [a,b,c]=[i,i+1,i+2].map(k=>new Vector3().fromBufferAttribute(p,g.index!.getX(k)))
  assert(b.sub(a).cross(c.sub(a)).length()>1e-7)
 }
}
