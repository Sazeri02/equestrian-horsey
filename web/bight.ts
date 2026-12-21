// The two reins join beyond the thumbs. The bight can hang clear
// at the walk, or rest across the lifted crest on a jumping effort.
import * as T from 'three'
import {V,clip,mix,mesh} from './mesh'
import {ramp} from './grip'
import {cervical} from './skin'

// Heights in millimetres on the shared withers and neck. Columns run
// outward at 40 mm spacing. The first rows include the pommel.
const heights=[
 [1716,1714,1692,1655,1550,1520],[1716,1714,1692,1655,1550,1520],
 [1716,1714,1692,1655,1550,1520],[1716,1714,1692,1655,1550,1520],
 [1716,1714,1692,1655,1550,1520],[1714,1701,1670,1641,1577,1525],
 [1668,1649,1633,1617,1596,1587],[1647,1641,1625,1611,1614,1612],
 [1683,1674,1648,1619,1610,1606],[1736,1725,1690,1637,1597,1580],
 [1790,1780,1744,1675,1590,1547],[1838,1829,1797,1726,1603,1517],
 [1882,1873,1844,1778,1646,1474],[1922,1913,1885,1825,1689,1383],
 [1957,1948,1921,1863,1731,1380],[1987,1979,1952,1895,1768,1380],
 [2013,2005,1978,1920,1796,1380],[2035,2027,1999,1938,1828,1380]
]
function support(braids:boolean){
 const grid=heights.map((row,i)=>Array.from({length:11},(_,j)=>{
  const x=(i+1)*.05,z=(j-5)*.04,y=.001*row[Math.abs(j-5)]
  const hair=braids?[0,0,0,0,.024,.046,.024,0,0,0,0]:[0,0,0,0,.007,.022,.026,.031,.04,.018,0]
  const lift=clip((x-.386)/.062)*hair[j]
  const bind=V(x,y+lift,z)
  return {bind,point:bind.clone(),weight:cervical(x,y)}
 }))
 const next=V()
 function fit(spine:T.Matrix4,neck:T.Matrix4){
  for(const row of grid)for(const {point,bind,weight} of row){
   point.copy(bind).applyMatrix4(spine)
   if(weight)point.lerp(next.copy(bind).applyMatrix4(neck),weight)
  }
 }
 // Intersect a vertical plane through the leather with the deformed
 // grid, then interpolate up the crest in that plane.
 function floor(x:number,z:number){
  let px=0,py=0
  for(let i=0;i<grid.length;i++){
   const row=grid[i]
   let j=1
   while(j<10&&row[j].point.z<z)j++
   const a=row[j-1].point,b=row[j].point
   const t=clip((z-a.z)/(b.z-a.z))
   const qx=mix(a.x,b.x,t),qy=mix(a.y,b.y,t)
   if(i&&qx>=x)return mix(py,qy,clip((x-px)/(qx-px)))
   px=qx;py=qy
  }
  return py
 }
 return {fit,floor}
}

export function bight(parent:T.Group,low:boolean,braids:boolean){
 const crest=support(braids)
 const n=low?24:44,m=low?6:10
 const points=Array.from({length:n+1},()=>V())
 const position=new T.BufferAttribute(new Float32Array((n+1)*m*3),3).setUsage(T.DynamicDrawUsage)
 const color:number[]=[],index:number[]=[]
 const dye=new T.Color()
 for(let i=0;i<=n;i++)for(let j=0;j<m;j++){
  const a=i*m+j,b=i*m+(j+1)%m
  const edge=j===0||j===m/2
  dye.setHex(edge?0x52301e:0x29170f).toArray(color,a*3)
  if(i)index.push(a-m,b-m,a,b-m,b,a)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',position);geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geo.setIndex(index)
 const strip=mesh(parent,geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.41}))
 strip.name='Rein bight';strip.frustumCulled=false
 const tangent=V(),wide=V(),thin=V(),q=V(),a=V(),b=V(),u=V(),v=V()
 const hull=new Int32Array(n+1),gap=new Float64Array(n+1)
 const offsets=Array.from({length:m},(_,j)=>[.0085*Math.cos(j*2*Math.PI/m),(low?.0032:.00235)*Math.sin(j*2*Math.PI/m)])
 function pose(left:T.Group,right:T.Group,spine:T.Matrix4,neck:T.Matrix4,clock:number,close:number,swing:number){
  crest.fit(spine,neck)
  const anchor=(q:T.Vector3,hand:T.Group,side:number,x:number,y:number,z:number)=>
   q.set(x,y,side*z).applyQuaternion(hand.quaternion).add(hand.position)
  anchor(points[0],left,-1,.023,.031,-.009)
  anchor(points[n],right,1,.023,.031,-.009)
  anchor(a,left,-1,.019,.052,-.023)
  anchor(b,right,1,.019,.052,-.023)
  // Swing the hanging span back as the rider closes the hip angle.
  // At the canter the horse can also raise its crest between the
  // hands. Trade vertical drop for rearward swing at nearly fixed radius.
  const turn=ramp(close,0,.24)*(1-ramp(close,.24,.81))
  const space=(a.y+b.y)*.5-crest.floor((a.x+b.x)*.5-.062,(a.z+b.z)*.5)
  const sweep=(1-ramp(space,.076,.23))*ramp(space,-.084,.01)
  const drift=.048+.061*(1-(1-turn)*(1-sweep))+.006*Math.sin(clock*6.6)*swing
  const radius=.138-.013*close+.003*Math.sin(clock*11)*swing
  const drop=Math.sqrt(Math.max(.0025,radius*radius-drift*drift))
  let size=0
  // Subtract the freely hanging parabola. The shortest lift that
  // clears the neck is the upper concave envelope of the residuals.
  // Solve with a monotone stack so a replay seek needs no history.
  for(let i=1;i<n;i++){
   const t=(i-1)/(n-2),bow=4*t*(1-t)
   const p=points[i].lerpVectors(a,b,t)
   p.x-=drift*bow
   p.y-=drop*bow
   // A soft transition into contact rounds the tension change
   // over several ticks. The correction vanishes at each hand.
   const clearance=crest.floor(p.x,p.z)+.012-p.y
   gap[i]=i===1||i===n-1?0:.5*(clearance+Math.sqrt(clearance*clearance+.0012*bow))
   while(size>=2){
    const l=hull[size-2],j=hull[size-1]
    if((gap[j]-gap[l])*(i-j)>(gap[i]-gap[j])*(j-l))break
    size--
   }
   hull[size++]=i
  }
  for(let k=1;k<size;k++){
   const l=hull[k-1],h=hull[k]
   for(let j=l;j<h;j++)points[j].y+=mix(gap[l],gap[h],(j-l)/(h-l))
  }
  // Ease the two changes of direction over the gloved index fingers.
  for(let i=0;i<3;i++){
   u.copy(points[0])
   for(let j=1;j<n;j++){
    v.copy(points[j])
    points[j].multiplyScalar(.6).addScaledVector(u,.2).addScaledVector(points[j+1],.2)
    u.copy(v)
   }
  }
  for(let i=0;i<=n;i++){
   tangent.subVectors(points[Math.min(i+1,n)],points[Math.max(i-1,0)]).normalize()
   wide.set(1,0,0).addScaledVector(tangent,-tangent.x).normalize()
   thin.crossVectors(tangent,wide)
   for(let j=0;j<m;j++){
    q.copy(points[i]).addScaledVector(wide,offsets[j][0]).addScaledVector(thin,offsets[j][1])
    position.setXYZ(i*m+j,q.x,q.y,q.z)
   }
  }
  position.needsUpdate=true
  geo.computeVertexNormals()
 }
 return {pose,points,strip}
}
