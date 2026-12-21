import {leafAtlas,tracedLeaves} from './leaf-atlas'
import {footprint,shadowMask} from './tree-light'
import * as T from 'three'
import {xc,terrain,suggested} from '../content/courses'
import {singles,linked} from '../content/field'
import {audience,ropeOffset} from './banks'
import {canvasTexture,rand,V} from './mesh'
const {sin,cos,PI}=Math

export type Species='olive'|'cypress'|'pine'|'scrub'
export type Plant={kind:Species,x:number,y:number,z:number,w:number,h:number,yaw:number,tint:number}
const species:Species[]=['olive','pine','cypress','scrub']
// Plant in the common world frame. A short school's straight run-in can cut
// the inside of a bend. Reserve it even in the full event and vice versa.
export function planting(){
 const r=rand(320042),sites:Plant[]=[]
 const reserved=new Map<number,[number,number,number][]>()
 function block(x:number,z:number,d:number){
  const k=Math.floor(x/20)*1000+Math.floor(z/20)
  let a=reserved.get(k)
  if(!a)reserved.set(k,a=[])
  a.push([x,z,d])
 }
 for(const c of [xc,...singles,...linked]){
  for(const route of [c.route,suggested(c,true)]){
   for(let i=0;i<route.length;i+=3)block(route[i][0],-route[i][1],5.8)
   block(route.at(-1)![0],-route.at(-1)![1],5.8)
  }
  for(let i=0;i<=20;i++)block(c.spawn[0]+i*sin(c.yaw),-c.spawn[1]-i*cos(c.yaw),5.8)
 }
 for(const g of xc.g.filter(g=>g.k&&!g.alt)){
  const margin=ropeOffset(xc,g)
  for(let f=-20;f<=24;f+=2)for(const side of [-1,1]){
   block(g.p[0]+f*g.d[0]+side*margin*g.d[1],-g.p[1]-f*g.d[1]+side*margin*g.d[0],2.9)
  }
  block(g.p[0],-g.p[1],margin+.4)
  if(margin>8||[2,18,30,35].includes(g.num)){
   const a=margin>12?-11.4:12.7
   block(g.p[0]+11*g.d[0]+a*g.d[1],-g.p[1]-11*g.d[1]+a*g.d[0],4)
  }
 }
 for(const v of audience(xc))block(v.x,v.z,1.2)
 function place(kind:Species,x:number,z:number,scale=1){
  const c=kind==='cypress',p=kind==='pine',b=kind==='scrub'
  const w=(c?.73+r()*.48:p?3.3+r()*1.35:b?.59+r()*.66:2.05+r()*1.48)*scale
  const h=(c?6+r()*5:p?6+r()*3.9:b?.51+r()*.76:3.46+r()*2.53)*scale
  const k=Math.floor(x/20)*1000+Math.floor(z/20)
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const bucket=reserved.get(k+1000*i+j)
   if(bucket)for(const [u,v,d] of bucket)if((u-x)**2+(v-z)**2<(d+w)**2)return
  }
  sites.push({kind,x,z,y:terrain(x,-z),w,h,yaw:r()*PI*2,tint:.77+r()*.42})
  block(x,z,b?w*.41:w*.72)
 }
 // High, dark verticals around the first crossing. Umbrella pines frame
 // the second. Leave the open meadow substantially clearer on the skyline.
 for(const g of xc.g.filter(g=>g.k&&!g.alt)){
  const at=(kind:Species,f:number,a:number,s=1)=>place(kind,g.p[0]+g.d[0]*f+g.d[1]*a,-g.p[1]-g.d[1]*f+g.d[0]*a,s)
  if(g.num===11)for(let i=0;i<6;i++)at('cypress',28+i*3.7,19.4+i*1.07,1.11)
  if(g.num===26)for(let i=0;i<6;i++)at('pine',26+i*7,-17-i*1.63,1.14)
  for(const side of [-1,1]){
   const open=g.num>=13&&g.num<=16
   const k=g.num>=29&&g.num<=32?'olive':r()<.32?'pine':'olive'
   const a=side*(open?60:16+r()*14)
   for(let i=0;i<(open?4:15);i++)at(i%8===7?'cypress':k,r()*127-72,a+side*(r()*17-5))
   for(let i=0;i<21;i++)at('scrub',r()*148-75,side*(7+r()*13))
  }
 }
 for(let i=0;i<1850;i++){
  const x=r()*1810-1030,z=r()*1510-1200
  place(r()<.29?'pine':r()<.23?'cypress':'olive',x,z)
 }
 return sites
}

// Four original foliage sprays, including the fine silver glints at the
// edge of an olive branch. Dark twig cores keep the mip chain continuous.
export function foliage(low:boolean,park=false){
 const detailed=leafAtlas()
 if(detailed)return detailed
 const n=low?128:256
 const tex=canvasTexture(2*n,2*n,ctx=>{
  const r=rand(714)
  ctx.scale(n/256,n/256)
  function mark(x:number,y:number,a:number,b:number,t:number,col:string){
   ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,a,b,t,0,2*PI);ctx.fill()
  }
  for(let cell=0;cell<4;cell++){
   ctx.save();ctx.translate(256*(cell%2),cell>1?256:0)
   const conifer=cell===2,pine=cell===1
   const palette=[
    ['#283325','#3c4932','#526044','#6c794f','#87946c','#abb28a','#d3d2aa'],
    ['#212e20','#303f26','#465632','#566536','#677a3e','#899556','#b6b977'],
    ['#192720','#22362a','#304432','#3b5339','#536747','#66784d','#91a06b'],
    ['#383516','#514a1f','#675f2e','#78743a','#93904b','#a59e63','#d7c689']
   ][cell]
   if(park){
    ctx.beginPath();ctx.rect(20,20,216,216);ctx.clip()
    // Subdivide a woody branch into short fans. Cluster leaves at the
    // tips so that sky survives between adjacent boughs in smaller mips.
    const rng=rand(18274+137*cell)
    const bark='#4e432e'
    ctx.lineCap='round'
    const line=(x:number,y:number,u:number,v:number,w:number)=>{
     ctx.beginPath();ctx.strokeStyle=bark;ctx.lineWidth=w
     ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
    }
    const count=conifer?19:pine?13:15
    const fans=[]
    for(let j=0;j<count;j++){
     const a=j*2.39996+.52*rng(),length=.54+.46*rng()
     const y=130+Math.sin(a)*length*86
     const x=128+Math.cos(a)*length*(conifer?27+.39*y:85)
     const bx=128+(x-128)*.41+14*rng()-7,by=158+(y-158)*.51
     line(128,169,bx,by,3.1);line(bx,by,x,y,2.1)
     const brightness=(132-y)*.017+rng()*1.58-.84
     for(let k=0;k<7;k++){
      const t=.26+.74*rng(),u=bx+(x-bx)*t,v=by+(y-by)*t
      const angle=a+(k%2?1:-1)*(.64+rng()*.65)
      const reach=10+21*rng()
      const end=u+Math.cos(angle)*reach,top=v+Math.sin(angle)*reach-8
      line(u,v,end,top,1.51)
      fans.push({end,top,angle,brightness})
     }
    }
    for(const {end,top,angle,brightness} of fans.sort((a,b)=>b.top-a.top)){
     const level=brightness+2.55+1.18*rng()
     for(let i=0;i<37;i++){
      const phi=6.283*rng(),d=17*Math.sqrt(rng()),dx=d*cos(phi),dy=d*sin(phi)
      const code=Math.max(0,Math.min(6,Math.floor(level-.09*dy+rng()*2.3-1.35)))
      mark(end+dx,top+dy,(pine?5:3.6)+rng()*2.7,1.13+1.89*rng(),
       (conifer?-1.47:angle)+(rng()-.5)*2.09,palette[code])
     }
    }
    ctx.restore()
    continue
   }
   const twigs=[]
   for(let j=0;j<112;j++){
    const a=r()*PI*2,q=Math.sqrt(r())
    let x=128+90*q*cos(a),y=126+85*q*sin(a)
    if(conifer)x=128+(x-128)*(.38+y/307)
    twigs.push({x,y,q})
   }
   for(const {x,y} of twigs){
    ctx.lineWidth=2+r()*1.9;ctx.strokeStyle='#393724';ctx.beginPath();ctx.moveTo(128,174);ctx.lineTo(x,y);ctx.stroke()
    mark(x,y,15+r()*9,13+r()*6,r(),palette[y<100?2:1])
   }
   for(const {x,y,q} of twigs.sort((a,b)=>b.y-a.y)){
    const base=(1-y/230)*2.8+r()*2.25
    for(let i=0;i<52;i++){
     const a=r()*PI*2,d=Math.sqrt(r())*22
     const dx=d*cos(a),dy=d*sin(a)
     const b=base+.53-dy/18+r()*1.8-.7*q
     mark(x+dx,y+dy,pine?5.7:5.1,1.55+r()*1.85,conifer?-1.46+(r()-.5)*1.2:a+r()*.59,palette[Math.min(6,Math.max(0,Math.floor(b)))])
    }
   }
   ctx.restore()
  }
  ctx.fillStyle='#fff';ctx.fillRect(0,0,12,12)
 })
 tex.anisotropy=1
 return tex
}

export function treeShape(kind:Species,low:boolean,variant=0,park=false,atlas=false){
 const grain=rand(9451+variant*53)
 const forks:T.Vector3[]=[],twigs=rand(7019+variant*423)
 const r=rand(48520+variant*269+species.indexOf(kind)),pos:number[]=[],uv:number[]=[],co:number[]=[],idx:number[]=[],motion:number[]=[]
 const c=kind==='cypress',p=kind==='pine',b=kind==='scrub'
 // Trunk and leaves share the same material and submission. The solid
 // upper corner in the atlas carries the vertex colours of the bark.
 const extra=rand(82714+variant*7741)
 function stem(a:T.Vector3,z:T.Vector3,w:number,v:number,sides=3,dye=r){
  // Cut each ring perpendicular to the shoot. A horizontal ring
  // would present almost no wood on a branch growing sideways.
  const turn=new T.Quaternion().setFromUnitVectors(V(0,1,0),z.clone().sub(a).normalize())
  const start=pos.length/3
  for(let i=0;i<sides;i++){
   const t=2*PI*i/sides,dir=V(cos(t),0,sin(t)).applyQuaternion(turn)
   for(const k of [0,1]){
    const q=k?z:a,rad=k?v:w
    pos.push(q.x+dir.x*rad,q.y+dir.y*rad,q.z+dir.z*rad);uv.push(.0044,.9956)
    const col=new T.Color(p?0x644536:0x504637).multiplyScalar((.31+.78*dye())*(1.26-.91*q.y))
    co.push(col.r,col.g,col.b);motion.push(0)
   }
   const j=start+2*i,l=start+(i+1)%sides*2
   idx.push(j,j+1,l,l,j+1,l+1)
  }
 }
 function spray(x:number,y:number,z:number,width:number,height:number,angle:number,lean:number,light:number,dye=r){
  const start=pos.length/3,k=species.indexOf(kind),sx=(k%2)*.5,sy=k>1?0:.5
  const phase=dye()*6.28,slot=Math.floor(phase*4/6.28)
  for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
   const a=width*u*.5,h=height*v*.5
   pos.push(x+a*cos(angle)-sin(angle)*lean*h,y+h,z+a*sin(angle)+cos(angle)*lean*h)
   if(atlas)uv.push((slot+.5+.465*u)*.25,(3-k+.5+.465*v)*.25)
   else uv.push(sx+(u===1?.462:.038),sy+(v===1?.462:.038))
   // Bias toward the light in the upper boughs. Avoid the hard
   // diagonal contour from equally bright crossed cards.
   const amp=atlas?light*(v>0?1.06:.235)*(.86+.22*cos(angle+phase))*(b?.79:1):
    park?light*(v>0?1.04:.47)*(.96+.19*cos(angle+phase)):light*(v>0?1.18:.75)
   co.push(amp,amp,atlas?amp*(1.19-.19*v):amp);motion.push(v>0?phase:0)
  }
  idx.push(start,start+1,start+2,start+2,start+1,start+3)
 }
 if(c){
  // A dark, continuous leader behind much shorter upward sprays. Distribute
  // the outer boughs around the trunk so they overlap from oblique views.
  stem(V(0,-.07,0),V(.035,.76,0),.112,.032,4)
  const bend=.13*r()-.055
  for(let i=0;i<3;i++){
   const t=i*PI/3
   spray(0,.355,0,1.29,.62,t,.13,.52)
   spray(bend*.55,.72,0,.84,.51,t+.4,.17,.63)
   spray(bend,.93,0,.36,.20,t,.07,.9)
  }
  const shoots=low?33:68
  for(let i=0;i<shoots;i++){
   const t=2.39996*i+.57*r(),k=(i+r())/shoots
   const y=.139+.82*k
   const size=(1-.46*k-.45*k**4)*(.85+.30*r())
   const radius=size*(.47+.21*r())
   const u=cos(t),v=sin(t)
   const x=bend*k*k+u*radius,z=v*radius
   const h=(low?.36:.26)*(1-.53*k)*(.82+r()*.44)
   const light=(.79+.35*k+.26*r())*(.83+.37*cos(t+.7))
   spray(x,y,z,(low?1.3:1.05)*size,h,t+PI/2+.82*r()-.41,1.8*r()-.5,light)
  }
 }else{
  const base=V(.147*grain()-.037,p?.44:.174,.13*grain()-.037)
  const joint=V((grain()-.5)*.14,p?.58:.299,-.062)
  if(!b){
   stem(V(0,-.075,0),base,p?.055:.105,p?.037:.068,low?4:7)
   stem(base,joint,p?.038:.072,p?.028:.054,low?4:6)
  }
  const count=b?4:p?6:5
  for(let i=0;i<count;i++){
   const t=i*2*PI/count+.57*r(),u=cos(t),v=sin(t),d=(b?.39:.57)*(.64+.59*r())
   const h=(p?.652:b?.32:.444)+r()*(p?.186:b?.235:.334)
   const end=V(u*d,h,v*d),elbow=V(u*d*.59+.128*v,h*.55+joint.y*.45,v*d*.62-.128*u)
   if(!b){
    // Stagger the attachment along the trunk and place secondary
    // shoots partway along a supporting branch, away from the hub.
    const origin=joint.clone().lerp(base,twigs()*.54)
    if(low){
     stem(origin,end,.028,.009)
     forks.push(origin.clone().lerp(end,.57))
    }
    else{
     stem(origin,elbow,.032,.018,4)
     forks.push(elbow.clone().lerp(end,.23),elbow.clone().lerp(origin,.12))
     stem(elbow,end,.021,.008)
     stem(elbow,V(end.x+v*.22,h+.04,end.z-u*.22),.014,.004)
    }
   }
   // Each fork opens into two separate fans. Tip them away from the
   // trunk and keep low branches shorter than the central leader.
   const w=(.611+r()*.32)*(low?1.25:1),a=p?.198:b?.7:.314
   const k=.42+.29*grain()+.95*(h-.49)
   spray(end.x,h,end.z,w,a,t+1.49,(b?.48:1.04)*grain()-.64,k)
   spray(end.x+.16*v,h+.053,end.z-.16*u,w*.9,a*.94,t+.37,-.57+.94*grain(),k*1.13)
   if(!low)spray(end.x*1.21,h-.024,end.z*1.21,w*.66,a*.69,t+1.62,.62,k*.93)
  }
  // Grow a leader above the low forks. Carry each exposed clump
  // back to it, keeping the tips free to move around their stems.
  const hub=V(.09*extra()-.045,p?.765:.657,.09*extra()-.045)
  if(!b)stem(joint,hub,.032,.016,low?3:4,extra)
  for(let i=0;i<(low?3:5);i++){
   const t=2.4*i+.35*grain()
   const h=(p?.837:b?.63:.783)+.071*grain()
   if(!b)stem(hub,V(.22*cos(t),h,.22*sin(t)),.016,.005,3,extra)
   spray(.22*cos(t),h,.22*sin(t),(low?1.24:.83)+r()*.25,p?.225:b?.652:.334,t+1.46,.78*grain()-.58,.81+r()*.37)
  }
 }
 if(park&&!c&&!b){
  // Loose outer sprays open the perimeter of each crown. Each spray
  // starts at a short, tapered secondary branch above the fork.
  const count=low?9:19
  for(let i=0;i<count;i++){
   const theta=2.39996*i+.39*r(),x=cos(theta),z=sin(theta)
   const radius=.39+.56*r(),h=(p?.638:.419)+r()*(p?.251:.422)
   const tip=V(x*radius,h,z*radius)
   const fork=forks.reduce((a,q)=>q.distanceToSquared(tip)<a.distanceToSquared(tip)?q:a)
   // Limit the overhang of a light, unsupported tip. The hub can
   // carry long branches, but the outer forks bear shorter shoots.
   const length=tip.distanceTo(fork)
   if(length>.32)tip.lerp(fork,1-(.32+.135*Math.tanh((length-.32)/.135))/length)
   stem(fork,tip,.017,.004,3,!low||i%3===0?r:extra)
   const span=.265+.29*r(),rise=span*(p?.35:.424)
   const tint=.48+.37*r()+1.12*(h-.61)
   spray(tip.x,tip.y,tip.z,span,rise,theta+1.36,.85+r(),tint)
   // Leaflets also grow along the stem. Add a smaller, darker fan
   // where a long shaft crosses clear sky on its way out of the crown.
   if(tip.distanceToSquared(fork)>(low?.25:.072)){
    const distance=tip.distanceTo(fork)
    const reach=Math.min(.45,(.53+.26*extra())*rise/distance)
    const mid=tip.clone().lerp(fork,reach)
    const size=.83+.39*extra()
    spray(mid.x,mid.y,mid.z,span*size,rise*size,theta+.79+extra(),-.94+.81*extra(),.84*tint,extra)
    if(!low){
     const sign=extra()>.5?1:-1
     const side=mid.clone().add(V(sign*z*span*.39,rise*(.46*extra()-.08),-sign*x*span*.39))
     stem(mid,side,.0095,.003,3,extra)
     spray(side.x,side.y,side.z,span*.83,rise*.86,theta+1.91,-.16+extra(),tint*.94,extra)
    }
   }
   if(!low)spray(tip.x,tip.y+.022,tip.z,span*.76,rise*.88,theta+.21,-.36-r(),tint*1.08)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(co,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeBoundingSphere()
 // Only the loose tips move. Return to the exact same pose on a replay seek.
 const position=geo.attributes.position
 function wind(tick:number){
  const t=tick/120
  for(let i=0;i<motion.length;i++)if(motion[i]){
   const f=motion[i],d=(.009+.005*sin(t*.74+variant))*(sin(2.43*t+f)+.44*sin(4.19*t+f*.32))
   position.setXYZ(i,pos[3*i]+d,pos[3*i+1]+d*.18,pos[3*i+2]-d*.51)
  }
  position.needsUpdate=true
 }
 return {geo,wind}
}

let layout:Plant[]|undefined
export function fieldTrees():readonly Plant[]{return layout??=planting()}
export function groves(sc:T.Scene,low:boolean){
 const plan=fieldTrees()
 const foliageMat=new T.MeshBasicMaterial({map:foliage(low),vertexColors:true,alphaTest:.34,side:T.DoubleSide})
 const start=plan.map((p,i)=>{
  const {x,y,z,w,h,yaw,tint,kind}=p
  const shape=species.indexOf(kind)*2+i%2
  const matrix=new T.Matrix4().makeRotationY(yaw).scale(V(w,h,w)).setPosition(x,y,z)
  const colour=new T.Color(tint,tint*(1+.075*cos(yaw)),tint*(1+.135*sin(yaw)))
  const shade=footprint(p)
  return {x,z,matrix,colour,shape,shade}
 })
 function batch(geo:T.BufferGeometry,material:T.Material,n:number,name:string){
  const mesh=new T.InstancedMesh(geo,material,n)
  mesh.name=name;mesh.count=0;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  sc.add(mesh);return mesh
 }
 const shadows=species.map((kind,i)=>{
  const mat=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.72,map:shadowMask(kind)})
  return batch(new T.PlaneGeometry(1,1).rotateX(-PI/2),mat,start.filter(p=>(p.shape>>1)===i).length,'Grove shadows '+kind)
 })
 const groups=species.flatMap((kind,i)=>[0,1].map(j=>{
  const {geo,wind}=treeShape(kind,low,j,false,tracedLeaves(foliageMat.map))
  const mesh=batch(geo,foliageMat,start.filter(m=>m.shape===i*2+j).length,'Attica '+kind+' '+j)
  // Repacking the nearby trees after a seek changes both streams.
  // r180 wraps the colour array at shader creation, so mark it as
  // dynamic before the first render, just like the transform.
  mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(mesh.instanceMatrix.count*3),3).setUsage(T.DynamicDrawUsage)
  return {mesh,wind}
 }))
 let prior=''
 return (s:Float32Array)=>{
  for(const a of groups)a.wind(s[0])
  const x=Math.round(s[1]/5)*5,z=-Math.round(s[2]/5)*5,key=x+'/'+z
  if(key===prior)return
  prior=key
  for(const {mesh} of groups)mesh.count=0
  for(const shade of shadows)shade.count=0
  for(const p of start){
   const dx=x-p.x,dz=z-p.z,d=dx*dx+dz*dz
   if(d>(p.shape>=6?(low?75:108):low?169:242)**2)continue
   const {mesh}=groups[p.shape]
   mesh.setMatrixAt(mesh.count,p.matrix);mesh.setColorAt(mesh.count++,p.colour)
   const shade=shadows[p.shape>>1]
   shade.setMatrixAt(shade.count++,p.shade)
  }
  for(const {mesh} of groups){
   mesh.visible=mesh.count!==0;mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
  for(const shade of shadows)shade.instanceMatrix.needsUpdate=true
 }
}
