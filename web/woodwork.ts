import {bundles,cuttings} from './brush'
import * as T from 'three'
import {Gate,terrain} from '../content/courses'
import {rand,mesh} from './mesh'

const {sin,cos,PI}=Math
type P=[number,number,number]

let grain:HTMLImageElement|undefined,pending:Promise<void>|undefined
export function loadCypress(){
 if(typeof Image==='undefined')return Promise.resolve()
 if(!pending){
  const image=new Image()
  image.src='./cypress.webp'
  pending=image.decode().then(()=>{
   if(image.naturalWidth===2048&&image.naturalHeight===1024)grain=image
  },()=>{})
 }
 return pending
}

// One shared atlas for all fixed fences. Brightness is a linear
// multiplier on the timber dye. Preserve the small procedural texture
// for compact devices or a missing atlas.
export function cypress(low:boolean){
 if(grain&&!low){
  const map=new T.Texture(grain)
  map.name='Cypress • cut timber'
  map.flipY=false;map.anisotropy=4;map.needsUpdate=true
  return new T.MeshStandardMaterial({name:'Oiled cypress',map,bumpMap:map,
   bumpScale:.011,vertexColors:true,side:T.DoubleSide,roughness:.78})
 }
 const w=low?256:512,h=w/2,r=rand(719),bytes=new Uint8Array(w*h*4)
 const knots=Array.from({length:6},(_,i)=>[(i+.1+.8*r())/6,.12+.76*r(),.6+r()])
 const bands=Array.from({length:75},()=>r())
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=i/w,v=j/h,t=u*2*PI
  if(v>=.75){
   // Retain the full atlas layout when reconstruction is necessary.
   // The white swatch keeps wood grain off the flags and hardware.
   const radial=Math.hypot((u*8)%1-.5,(v-.875)*4)
   const value=u>=.75?255:u>=.5?193+18*sin(15*u+61*v)+59*(r()-.5):203+21*sin(radial*113+u*36)
   bytes.set([value,value,value,255],(j*w+i)*4)
   continue
  }
  let y=v+.014*sin(t+v*26)+.005*sin(4*t+v*32)+.003*sin(11*t-14*v)
  let dark=0
  for(const [x,z,k] of knots){
   const d=Math.hypot((u-x)*23,(v-z)*12)*k
   if(d>1.5)continue
   y+=.46*(v-z)*(1.5-d)**2
   dark+=d<.32?85:d<1?(1-d)*(29+41*cos(d*37)):0
  }
  const a=y*75,ridges=Math.sin(a*PI*2)
  const value=Math.min(255,215+34*bands[(Math.floor(a)+75)%75]+10*ridges-31*Math.max(0,ridges)**7+21*(r()-.5)-dark)
  bytes.set([value,value,value,255],(j*w+i)*4)
 }
 const map=new T.DataTexture(bytes,w,h)
 map.name='Cypress • sun and checks'
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter
 map.anisotropy=low?1:4;map.generateMipmaps=true;map.needsUpdate=true
 return new T.MeshStandardMaterial({name:'Oiled cypress and packed soil',map,bumpMap:low?null:map,bumpScale:.006,vertexColors:true,side:T.DoubleSide,roughness:.83})
}
export function groundAt(g:Gate,x:number,z:number){
 return terrain(g.p[0]+x*g.d[1]-z*g.d[0],g.p[1]-x*g.d[0]-z*g.d[1])-terrain(...g.p)
}

// The numbered wing can be more than a quarter metre uphill from
// the centre line. Mount both faces and the annuals off that bank.
export function markerRise(g:Gate){
 return Math.max(0,groundAt(g,g.w/2+.565,-g.l*.51))
}

// Horizontal beams have a local cross section in (z,y). Cap and lining
// profiles are separate from the red/white poles and judging numbers.
export function joinery(g:Gate,low:boolean){
 const {h,l,k}=g,w=g.w*.5
 const seed=33179*g.num+g.alt*1709
 const r=rand(seed),grass=rand(seed+58)
 const pos:number[]=[],uv:number[]=[],rgb:number[]=[],indices:number[]=[]
 const tint=new T.Color()
 const curved:[number,number,number][]=[]
 const at=(x:number,z:number)=>groundAt(g,x,z)
 function vertex(a:P,c:number,lum:number,u:number,v:number){
  pos.push(...a);uv.push(u,v)
  tint.setHex(c).multiplyScalar(lum)
  rgb.push(tint.r,tint.g,tint.b)
 }
 function face(a:P,b:P,c:P,d:P|null,col:number,down=1,up=down,u=.864,v=.864,s=.022,t=.022){
  const n=pos.length/3
  vertex(a,col,down,u,v);vertex(b,col,down,u+s,v);vertex(c,col,up,u+s,v+t)
  indices.push(n,n+1,n+2)
  if(d){vertex(d,col,up,u,v+t);indices.push(n,n+2,n+3)}
 }
 // The grain wraps the profile. Only round logs share edge normals.
 function beam(x1:number,x2:number,profile:number[][],col:number,fade=false,round=false){
  const n=profile.length,U=r(),V=r()
  const point=(x:number,i:number):P=>[x,profile[i][1],profile[i][0]]
  const yAvg=profile.reduce((s,p)=>s+p[1],0)/n,zAvg=profile.reduce((s,p)=>s+p[0],0)/n
  const width=x2-x1,length=width*.139
  const start=.018+U*(.964-length)
  const radius=Math.max(...profile.map(([z,y])=>Math.hypot(z-zAvg,y-yAvg)))
  // Keep the grain continuous around each facet. A beam fits a
  // single run of fibres with a new starting point per cut.
  const edge=profile.map(([z,y],j)=>{
   const next=profile[(j+1)%n]
   return Math.hypot(next[0]-z,next[1]-y)
  })
  const perimeter=edge.reduce((s,q)=>s+q,0)
  const scale=Math.min(.672/perimeter,.275)
  let v=.025+V*(.70-perimeter*scale)
  for(let j=0;j<n;j++){
   const f=(j+1)%n
   const power=(i:number)=>round?.52+.53*Math.abs(cos(2*PI*i/n))+.138*sin(2*PI*i/n):fade&&profile[i][1]<yAvg?.51:1.09
   if(round){
    // The bark is smooth around a log, with hard creases at the saw cuts.
    // Use the ellipse gradient to match adjacent faces across UV seams.
    const m=pos.length/3
    for(const [q,i] of [j,j,f,f].entries()){
     const ny=sin(2*PI*i/n)*(profile[0][0]-zAvg)
     const nz=cos(2*PI*i/n)*(profile[1][1]-yAvg)/sin(2*PI/n)
     const inv=1/Math.hypot(ny,nz)
     curved.push([m+q,ny*inv,nz*inv])
    }
   }
   face(point(x1,j),point(x2,j),point(x2,f),point(x1,f),col,power(j),power(f),start,v,length,edge[j]*scale)
   v+=edge[j]*scale
   for(const x of [x1,x2]){
    const u=(.5+Math.floor(4*(x===x1?U:V)))/8
    const cut=(p:P,b:number)=>vertex(p,0xcf9f6c,b,u+.058*(p[2]-zAvg)/radius,.875+.116*(p[1]-yAvg)/radius)
    const m=pos.length/3
    cut(point(x,j),.78);cut(point(x,f),.78);cut([x,yAvg,zAvg],1.12)
    indices.push(m,m+1,m+2)
   }
  }
 }
 function hewn(x1:number,x2:number,z:number,base:number,top:number,d:number,col:number,lean=0){
  const a=d/2,e=Math.min(.018,d*.13,(top-base)/5)
  beam(x1,x2,[[a-e,base],[a,base+e],[a,top-e],[a-e,top],[-a+e,top],[-a,top-e],[-a,base+e],[-a+e,base]].map(([dz,y])=>[z+dz,y-lean*dz]),col,true)
 }
 function peg(x:number,y:number,z:number,sign:number){
  // A shallow zinc washer catches a thin light rim around the
  // darker hex nut. Keep the threaded stud clear of the cap.
  const spin=2.67*x+4.8*y
  function ring(sides:number,r1:number,r2:number,v1:number,v2:number,col:number,light:number,top:number){
   const p=(i:number,r:number,v:number):P=>{
    const a=spin+sign*i*2*PI/sides
    return [x+r*cos(a),y+r*sin(a),z+sign*v]
   }
   for(let j=0;j<sides;j++){
    face(p(j,r1,v1),p(j+1,r1,v1),p(j+1,r2,v2),r2?p(j,r2,v2):null,col,light,top)
   }
  }
  if(!low){
   ring(12,.031,.028,0,.004,0x736457,.4,1.2)
   ring(12,.028,.013,.004,.004,0xb9afa2,1,.55)
  }
  ring(6,.021,.021,0,.016,0x948579,.48,1.05)
  ring(6,.021,.018,.016,.019,0xcabfa6,.69,1.21)
  ring(6,.018,.009,.019,.019,0xbcb099,1.1,.7)
  ring(6,.009,0,.019,.021,0x5c5144,.55,.96)
 }
 function post(x:number,z:number,top:number,side:number,width:number){
  const bottom=at(x,z)-.08,d=width/2
  for(const s of [-1,1]){
   const l=x+s*d,v=z+s*d
   face([l,bottom,z-d],[l,top,z-d],[l,top,z+d],[l,bottom,z+d],0x895331,.82,1.1,.07+.63*r(),.07+.53*r(),.205,.061)
   face([x-d,bottom,v],[x-d,top,v],[x+d,top,v],[x+d,bottom,v],0x93613d,.75,1.1,.07+.63*r(),.07+.53*r(),.205,.061)
  }
  face([x-d,top,z-d],[x+d,top,z-d],[x+d,top,z+d],[x-d,top,z+d],0xd5ac78,1,1,.027,.805,.07,.14)
  for(let i=0;i<2;i++){
   const y=top-.091-.285*i,v=z+side*(d+.002)
   if(y<bottom+.065)break
   face([x-d,y-.027,v],[x+d,y-.027,v],[x+d,y+.027,v],[x-d,y+.027,v],0x503d31,.48,.9)
   peg(x,y,v+.002*side,side)
  }
 }
 // Stone pitching and shingle. Irregular fan avoids a line of identical boxes.
 function cobble(x:number,y:number,z:number,b:number,col:number){
  const n=low?4:6,top:P=[x+b*.14,y+b*(.4+.24*grass()),z-b*.12]
  const rim:P[]=Array.from({length:n},(_,i)=>{
   const a=i*2*PI/n,d=b*(.75+grass()*.48)
   return [x+cos(a)*d,y-.012,z+.7*sin(a)*d]
  })
  for(let j=0;j<n;j++)face(rim[j],rim[(j+1)%n],top,null,col,.39,1.08)
 }
 if(k===6){
  // Excavated bed follows the hill. The lip is at each touchdown
  // boundary. No change to the existing swept-toe penalty test.
  const nx=low?13:28,nz=low?4:9
  const sample=(i:number,j:number):P=>{
   const x=-w+g.w*i/nx,z=-l*j/nz
   return [x,at(x,z)-.303-.024*sin(x*7+z*11)-.038*sin(x*9-z*6),z]
  }
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const a=sample(i,j),b=sample(i+1,j),c=sample(i+1,j+1),d=sample(i,j+1)
   const light=(n:number)=>.23+.64*Math.sin(n*PI/nz)
   face(a,b,c,d,0x66432f,light(j),light(j+1))
   if(grass()<.35)cobble(a[0]+.06,a[1],a[2]-.063,.04+grass()*.09,0x837566)
  }
  const edge=(x:number,z:number,dx:number,dz:number,n:number)=>{
   const p=(j:number,y:number,s=0):P=>{
    const u=x+dx*j/n+s*dz,v=z+dz*j/n-s*dx
    return [u,at(u,v)+y,v]
   }
   for(let i=0;i<n;i++){
    const u=.023+.94*i/n,v=.052+.242*r()
    const j=i+1,a=p(i,.078),b=p(j,.078),e=.136/Math.hypot(dx,dz)
    face(p(i,-.41),p(j,-.41),b,a,i%2?0x956041:0x855638,.12,.77,u,v,.94/n,.131)
    face(a,b,p(j,.067,e),p(i,.067,e),0xc2945b,.97,1.18,u,v+.131,.94/n,.044)
    face(p(i,.067,e),p(j,.067,e),p(j,-.1,e),p(i,-.1,e),0x8d603d,1,.73,u,v+.175,.94/n,.072)
    if(i%2===0){
     const [x,y,z]=p(i+.5,.08,.55*e)
     const bolt=.018
     face([x-bolt,y,z-bolt],[x+bolt,y,z-bolt],[x+bolt,y,z+bolt],[x-bolt,y,z+bolt],0x4a382a)
    }
   }
  }
  edge(w,0,-g.w,0,20);edge(-w,0,0,-l,7);edge(-w,-l,g.w,0,20);edge(w,-l,0,l,7)
 }else{
  const brush=k===5,bank=k===4
  const cap=h-(brush?.31:.055),base=cap-.188
  // Earth is embedded across the entire slope, even on a narrow branch.
  hewn(-w+.028,w-.028,-l/2,-.31,base-.032,(bank||brush?l-.053:l*.38),0x6b452d)
  if(bank||brush){
   const n=brush?4:5,step=(base+.14)/n
   for(let i=0;i<n;i++){
    const y=-.14+step*i
    hewn(-w,w,-l/2,y,y+step+.002,l-.014+r()*.013,[0x9a6139,0xb07947,0x875735,0xac7147][(g.num+i)%4])
   }
  }else{
   const n=4,step=(base+.152)/n
   for(let i=0;i<n;i++){
    const sides=low?8:14
    const profile=Array.from({length:sides},(_,j)=>{
     const a=2*PI*j/sides
     return [-l*.5+cos(a)*l*.49,-.15+step*(i+.5)+sin(a)*step*.54]
    })
    beam(-w-.022,w+.022,profile,i%2?0x865436:0xa57140,true,true)
   }
  }
  // A sloping cap runs from the lower front to the back of the spread.
  // Use a closed, slightly rolled section, including both judged edges.
  const high=brush?cap:h-.055
  const lip=brush?0:.055
  beam(-w-.024,w+.024,[[0,base-.004],[0,high-lip],[.024-l*.5,high],[ -l,high+lip],[-l,base-.03],[-l+.03,base-.052],[-.018,base-.034]],bank?0xd09c5c:0xc78d4f,true)
  if(bank){
   for(const sign of [-1,1]){
    const z=sign>0?.009:-l-.009,y=high-sign*lip
    for(const [offset,height,col] of [[.041,.022,0xffe7ba],[.116,.075,0x265977],[.127,.011,0xf5c872]]){
     face([-w,y-offset,z],[w,y-offset,z],[w,y-offset+height,z],[-w,y-offset+height,z],col,.84,1.13)
    }
   }
  }
  for(const side of [-1,1])for(const dir of [-1,1]){
   const front=dir>0
   post((w-.18)*side,front?.052:-l-.052,cap-(front?.093:.02),dir,bank?.169:.136)
   if(bank)post(w*.41*side,front?.044:-l-.044,cap-(front?.193:.205),dir,.128)
  }
  if(brush){
   // The twig cores stay solid behind the finer, alpha-tested leaves.
   // Each group fans from a single point inside the timber cap.
   const count=Math.ceil(g.w*(low?11:21))
   for(let i=0;i<count;i++){
    const x=(i+.5)/count*g.w-w,z=-l*r()
    const bark=[0x806033,0x775029,0x67412a,0x97824b][i%4]
    for(let j=0;j<(low?2:3);j++){
     const d=Math.min(0,Math.max(-l,z+.188*(r()-.5)))
     const y=h-.11*(1+d/l)-.091*r(),u=x+.147*(r()-.5)
     const a=.004+.002*r()
     face([x-a,cap-.038,z],[x+a,cap-.034,z],[u+.002,y,d],[u-.002,y,d],bark,.18,1.08)
     face([x,cap-.036,z-a],[x,cap-.036,z+a],[u,y,d+.002],[u,y,d-.002],bark,.23,1.2)
    }
   }
  }
 }
 // Embedded limestone. Sink the whole rim into the local slope, then
 // roll into a low flattened crown. Sample the atlas in local rock
 // coordinates, independent of the timber's longitudinal grain.
 const firstStone=pos.length/3
 function stone(x:number,z:number,radius:number,angle:number,col:number){
  const n=low?6:9,start=pos.length/3
  const u=.562+.126*grass(),v=.836+.078*grass()
  const tall=.53+.41*grass(),breadth=.66+.24*grass()
  const phase=grass()*PI*2,tilt=.16*(grass()-.5),skew=.38*(grass()-.5)
  const c=cos(angle),s=sin(angle)
  const curves=Array.from({length:n},()=>.85+.23*grass())
  const levels=low?[[.92,-.6],[1,.36],[.57,.91]]:[[.84,-.61],[1,.21],[.88,.59],[.64,.88],[.34,.97]]
  const square=(t:number)=>Math.sign(t)*Math.pow(Math.abs(t),.81)
  const base=at(x,z)
  for(let j=0;j<levels.length;j++)for(let i=0;i<n;i++){
   const [spread,t]=levels[j],a=phase-2*PI*i/n+.081*grass()
   const raw=spread*curves[i]
   const dx=raw*square(cos(a))+skew*t,dz=raw*square(sin(a))*breadth+tilt*t
   const X=x+radius*(dx*c-dz*s),Z=z+radius*(dx*s+dz*c)
   const h=t*(.97+.05*grass())+tilt*dx+skew*dz*.5
   const y=!j?at(X,Z)-.045:base+radius*tall*h
   vertex([X,y,Z],col,.3+.82*Math.max(0,t)**.55,u+dx*.034,v+dz*.062)
   if(j){
    const k=start+j*n+i,b=start+j*n+(i+1)%n
    indices.push(k-n,b-n,k,k,b-n,b)
   }
  }
  const top=pos.length/3
  vertex([x+(skew*c-tilt*s)*radius,base+radius*tall,z+(skew*s+tilt*c)*radius],col,1.15,u+skew*.034,v+tilt*.062)
  for(let j=0;j<n;j++)indices.push(top-n+j,top-n+(j+1)%n,top)
 }
 const ring=low?10:13
 for(const side of [-1,1]){
  for(let i=0;i<(low?ring:ring+6);i++){
   const angle=(i+grass()*.38)*PI*2/ring
   const distance=i<ring?.88+.18*grass():1.12+.24*grass()
   const x=side*(w+.56+.318*cos(angle)*distance)
   const z=-l*.51+distance*sin(angle)*.415
   const radius=i<ring?.098+.056*grass():.046+.039*grass()
   const col=[0xe2cead,0xb7a38c,0xc5b498,0xc5a588,0xeacb9c][(i+g.num)%5]
   stone(x,z,radius,side*angle+PI/2+.68*(grass()-.5),col)
  }
 }
 const start=pos.length/3
 // Silk is sewn down the poles. Keep both faces visible after landing.
 const top=1.55+.276,panels=low?4:8
 for(const side of [-1,1])for(let j=0;j<panels;j++){
  const cloth=(i:number,v:number):P=>{
   const t=i/panels
   return [side*(w+.14+t*(side===1?.453:.38)),top-.117+v*.117*(side>0?1-.996*t:1),0]
  }
  face(cloth(j,-1),cloth(j+1,-1),cloth(j+1,1),cloth(j,1),side>0?0xdc2719:0xfffdf5,1.07,1.31)
 }
 const geo=new T.BufferGeometry()
 geo.userData.flagStart=start
 geo.userData.firstStone=firstStone
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 for(const [i,y,z] of curved)geo.attributes.normal.setXYZ(i,0,y,z)
 geo.name=['','','','Timber','Bank','Brush','Ditch'][k]+' '+g.num+(g.alt?' • outside':'')
 return geo
}
export function fixedFence(node:T.Group,g:Gate,low:boolean,surface:T.Material,heath?:T.Material){
 const geo=joinery(g,low),obj=mesh(node,geo,surface)
 obj.name=geo.name
 if(g.k===5)mesh(node,bundles(g,low),heath??cuttings()).name='Cut brush'
 const start:number=geo.userData.flagStart,p=geo.getAttribute('position') as T.BufferAttribute
 const rest=p.array.slice(3*start)
 // Grove tips and the free cloth respond to the same prevailing wind.
 // Convert (1, 0, -.51) to local coordinates for each facing direction.
 const windX=g.d[1]-.51*g.d[0],windZ=-g.d[0]-.51*g.d[1]
 const offset=g.p[0]*.013-g.p[1]*.008
 return function move(tick:number){
  const t=tick/120
  for(let i=start;i<p.count;i++){
   const j=(i-start)*3,x=rest[j],y=rest[j+1]
   const a=Math.max(0,Math.abs(x)-g.w/2-.14)/.44
   const phase=t*4.19-a*5+offset+.31*x
   const swing=a*(.057+.036*sin(phase)+.02*sin(2.43*t+offset))
   p.setXYZ(i,x+windX*swing*.19,y+a*(.018*sin(phase+.8)-.012),windZ*swing+.019*a*sin(phase+.4))
  }
  p.clearUpdateRanges();p.addUpdateRange(3*start,rest.length)
  p.needsUpdate=true
 }
}
