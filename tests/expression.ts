import {Group,Mesh,MeshStandardMaterial,Vector3} from 'three'
import assert from 'node:assert/strict'
import {wingOffset,mouthWidth,cornerRise,lipRise,lipSeam} from '../web/expression'
import {portrait} from '../web/portrait'
import {withDetail} from '../web/mesh'

// Test both facial resolutions. Reference each moving triangle to the
// undeformed normal to catch inversion at the mouth or chin.
for(const low of [false,true])for(const rider of [0,1,2]){
 const face=new Group()
 const express=withDetail(low,()=>portrait(face,rider,low,new MeshStandardMaterial(),false))
 const skin=face.getObjectByName('Complexion') as Mesh,g=skin.geometry
 const idx=g.index!.array,p=g.attributes.position
 // Sample the sagittal profile on the centre vertex of each ring.
 const centre=Array.from({length:low?67:121},(_,i)=>i*(low?78:154))
 const profile=(y0:number,y1:number)=>centre.filter(j=>p.getY(j)>=y0&&p.getY(j)<y1).map(j=>p.getX(j))
 // A step in wing height across the midline produces a hard vertical
 // line in the highlights. Check how smoothly normals turn over the tip.
 const normal=g.attributes.normal
 let kink=0
 for(const i of centre){
  const y=p.getY(i)
  if(y>-.018||y<-.04)continue
  const left=normal.getZ(i+centre[1]-1),right=normal.getZ(i+1)
  kink=Math.max(kink,Math.abs(left+right-2*normal.getZ(i)))
 }
 assert(kink<(low?.36:.15))
 const wings=[-1,1].map(side=>{
  let j=-1,best=Infinity
  for(let i=0;i<p.count;i++){
   if(p.getX(i)<.09)continue
   const d=(p.getY(i)+.031)**2+(p.getZ(i)-side*wingOffset[rider])**2
   if(d<best){j=i;best=d}
  }
  assert(best<.000003)
  return j
 })
 const chin=Math.max(...profile(-.086,-.073)),groove=Math.min(...profile(-.072,-.064))
 const lower=Math.max(...profile(-.059,-.054)),upper=Math.max(...profile(-.052,-.046))
 const nose=Math.max(...profile(-.03,-.02))
 assert(chin>.085&&chin<.093&&chin>groove&&chin-groove<.004)
 assert(lower-chin>.006&&lower-chin<.014&&Math.abs(lower-upper)<.002)
 assert(nose-upper>.012&&nose-upper<.021)
 // Both levels should keep the upper lip just ahead of the lower
 // and retain the shallow fold above the chin in the resting pose.
 assert(upper-lower>.0005&&upper-lower<.00155)
 assert(chin-groove>.00024&&chin-groove<.00088)
 const eye=face.getObjectByName('Left eyelids') as Mesh
 const lashes=face.getObjectByName('Left lashes') as Mesh|undefined
 assert.equal(!!lashes,!low)
 const map=(skin.material as MeshStandardMaterial).map!,{width,height,data}=map.image
 assert.equal(g.attributes.uv.count,p.count)
 assert(map.generateMipmaps&&data.length===width*height*4)
 for(const start of [0,width/2]){
  // The hair mask occupies the top 18 mm of the 144 mm atlas.
  let count=0,patches=0,centres=0,jaw=0,area=0,roots=0
  const browHeight=height/8
  for(let y=0;y<height;y++)for(let x=start;x<start+width/2;x++){
   const value=data[4*(y*width+x)]
   // Count distinct small pigment centres, excluding the eyelids,
   // lips and nose. Keep stochastic detail on both sides at both LODs.
   const cheek=Math.abs((x+.5)*144/width-72),elevation=(y+.5)*144/height-122
   if(cheek>=17&&cheek<=56&&elevation>=-33&&elevation<=-12){
    const k=4*(y*width+x)+1,a=data[k]
    if(a<214&&a<data[k-4]&&a<data[k+4]&&a<data[k-4*width]&&a<data[k+4*width])centres++
   }
   if(cheek<31&&elevation< -73&&elevation> -89){
    const k=4*(y*width+x)
    area++;jaw+=value
    if(value<165&&[-4,4,-4*width,4*width].every(j=>data[k+j]>value))roots++
   }
   if(y>=height-browHeight&&value<175)count++
   if(y>height*.57&&y<height*.76&&value<220)patches++
   assert.equal(data[4*(y*width+x)+3],255)
   if(y===0||y===height-1||!x||x===width-1)assert.equal(value,255)
  }
  if(rider===1){
   assert(jaw/area>220&&jaw/area<235)
   assert(roots>(low?240:490))
  }else assert(jaw/area>248&&roots===0)
  assert(count>width*browHeight*.02)
  // The three maps differ in the density of pigment. Keep a range
  // per rider on each cheek, including at the coarser atlas size.
  const floor=(low?[100,58,155]:[130,70,190])[rider]
  const ceiling=(low?[145,99,245]:[190,140,310])[rider]
  assert(centres>floor&&centres<ceiling)
  assert(patches>width*height*.0004)
 }
 const uv=g.attributes.uv
 const restUV=uv.array.slice()
 for(let i=0;i<p.count;i++){
  if(p.getX(i)>.052&&Math.abs(p.getZ(i))<.063&&p.getY(i)<.021){
   assert(Math.abs(uv.getY(i)*144-122-p.getY(i)*1000)<1e-4)
   assert(Math.abs((uv.getX(i)-.5)*144-p.getZ(i)*1000)<1e-4)
  }
  if(p.getX(i)<0)assert.equal(uv.getY(i),0)
 }
 // A flat recess slopes away from the nose all the way across the iris.
 // The exposed globe should instead project ahead of that chord.
 const rows=low?12:24,cols=low?22:48
 for(const name of ['Left eyelids','Right eyelids']){
  const lid=(face.getObjectByName(name) as Mesh).geometry.attributes.position
  const at=(i:number)=>lid.getX((cols/2+i)*(rows+1)+Math.round(5*rows/12))
  const half=Math.round(cols/4)
  const depth=at(0)-.5*(at(-half)+at(half))
  assert(depth>.001&&depth<.004)
 }
 const thin=g.attributes.transmissionWeight
 assert.equal(thin.count,p.count)
 let rim=0,tip=0
 for(let i=0;i<p.count;i++){
  const value=thin.getX(i)
  assert(value>=0&&value<=1)
  if(Math.abs(p.getZ(i))>.084&&value>.53)rim++
  if(p.getX(i)>.107&&value>.36)tip++
  if(p.getX(i)<0&&Math.abs(p.getZ(i))<.07)assert.equal(value,0)
 }
 assert(rim>100&&tip>10)
 const margin=eye.geometry.attributes.color
 assert.equal(margin.itemSize,4)
 const mid=Math.floor(margin.count/2)
 assert.equal(margin.getW(mid),1)
 assert.equal(margin.getW(mid-(low?6:12)),0)
 const hair=()=>lashes?.geometry.attributes.position.array.slice()
 const a=new Vector3(),b=a.clone(),c=a.clone(),v=a.clone(),w=a.clone(),point=a.clone()
 const positions=new Float32Array(p.count*3)
 const record=()=>[...skin.morphTargetInfluences!,skin.userData.opening.x,
  ...Object.values(eye.geometry.attributes).flatMap(t=>Array.from(t.array))]
 let minCos=1,peak=0
 const shapes=[]
 for(const contact of [Infinity,-.02,.2,.35]){
  express(7.5+Math.min(1,contact),.45,0,contact,6)
  assert.deepEqual(uv.array,restUV)
  const data=record(),tips=hair()
  assert.equal(skin.userData.opening.y,mouthWidth[rider])
  assert.equal(skin.userData.opening.z,cornerRise[rider])
  if(contact===-.02)assert(skin.userData.opening.x<.005)
  if(contact===.2)assert(skin.userData.opening.x>.99)
  // Compare the gap across the centreline from matching skin vertices.
  const at=(height:number)=>centre.reduce((j,k)=>Math.abs(p.getY(k)-height)<Math.abs(p.getY(j)-height)?k:j)
  const above=at(-.051),below=at(-.055)
  const increase=(skin.getVertexPosition(above,v).y-skin.getVertexPosition(below,w).y)-(p.getY(above)-p.getY(below))
  if(contact===.2)assert(increase>.002&&increase<.005)
  if(contact===-.02)assert(increase<0)
  if(contact===-.02||contact===.2)for(const i of wings){
   skin.getVertexPosition(i,v)
   const lift=(v.y-p.getY(i))*1000,out=(Math.abs(v.z)-Math.abs(p.getZ(i)))*1000
   assert(lift>.12&&lift<.67&&out>.28&&out<.86)
   if(contact===-.02)assert(lift>out)
   else assert(out>1.45*lift)
  }
  // Compare matching vertices either side of the actual curved seam.
  // Near the corners the lips should stay together through the breath.
  for(const sign of [-1,1])for(const edge of [true,false]){
   const target=sign*(edge?.022:.011)*mouthWidth[rider]
   const sample=(offset:number)=>{
    let nearest=Infinity,j=0
    for(let k=0;k<p.count;k++)if(p.getX(k)>.066){
     const z=p.getZ(k)/mouthWidth[rider]
     const line=lipSeam(p.getY(k)-lipRise(Math.abs(z),rider),z)
     const dist=(line-offset)**2+(p.getZ(k)-target)**2
     if(dist<nearest){nearest=dist;j=k}
    }
    return skin.getVertexPosition(j,v).y-p.getY(j)
   }
   const gap=sample(.002)-sample(-.002)
   if(contact===.2)assert(edge?Math.abs(gap)<.00085:gap>.00075)
  }
  const delta=[0,0,0,0]
  for(let i=0;i<p.count;i++){
   skin.getVertexPosition(i,v).toArray(positions,i*3)
   const x=p.getX(i),y=p.getY(i),z=Math.abs(p.getZ(i))
   const mm=v.distanceTo(point.fromBufferAttribute(p,i))*1000
   if(x<.023)assert.equal(mm,0)
   peak=Math.max(peak,mm)
   const region=y>.01?0:y>-.041?1:y>-.064?2:3
   if(x>.06&&(region!==1||z>.029))delta[region]=Math.max(delta[region],mm)
  }
  for(let i=0;i<idx.length;i+=3){
   const j=idx[i],k=idx[i+1],l=idx[i+2]
   a.fromBufferAttribute(p,j);b.fromBufferAttribute(p,k);c.fromBufferAttribute(p,l)
   v.crossVectors(b.sub(a),c.sub(a)).normalize()
   a.fromArray(positions,3*j);b.fromArray(positions,3*k);c.fromArray(positions,3*l)
   w.crossVectors(b.sub(a),c.sub(a)).normalize()
   minCos=Math.min(minCos,v.dot(w))
  }
  shapes.push({contact:contact===Infinity?'cruise':contact,mix:skin.morphTargetInfluences!.slice(),peakMM:delta})
  express(3,-1,1,0,8)
  express(7.5+Math.min(1,contact),.45,0,contact,6)
  assert.deepEqual(record(),data)
  assert.deepEqual(hair(),tips)
 }
 const close=(2*Math.PI-1.41-rider)/1.327
 express(close)
 const closed=hair()
 assert.equal(Math.max(...eye.geometry.attributes.wetness.array),0)
 express(0)
 if(!low)assert.notDeepEqual(closed,hair())
 assert.equal(Math.max(...eye.geometry.attributes.wetness.array),1)
 console.log(JSON.stringify({rider,low,kink,faces:idx.length/3,minCos,peak,shapes}))
 assert(shapes[1].peakMM[0]>1&&shapes[1].peakMM[1]>.85)
 assert(shapes[2].peakMM[2]>1.8&&shapes[2].peakMM[3]>1.8)
 assert(minCos>.5&&peak<4)
}
