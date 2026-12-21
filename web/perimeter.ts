import {standards} from './standards'
import {parade,printFlag} from './home-colours'
import {arenaLight,westLane,pavilionShadow,seatLight,terraceLight} from './arena-light'
import {daylightAxis} from './mast'
import {collectingRing} from './collecting-ring'
import type {Patron} from './terrace'
import {stairCut,plantedSoil,thatch} from './bank'
import {garden} from './park'
import {walkway} from './walkway'
import {noise} from './weather'
import {scoreOffset} from './timing'
import {stops} from '../content/circuit'
import * as T from 'three'
import type {Course} from '../content/courses'
import {bake,box,canvasTexture,group,mesh,rand,rod,V} from './mesh'

const {sin,cos,PI}=Math
const white=0xfffdee,steel=0x8a9aa4,shadow=0x394b56
const depth=2.96,stripHeight=1.46
// Coordinates are local to each side, with positive z facing the field.
// The three rails terminate either side of the opening in the south side.
export function enclosure(side:number,entry:number){
 const end=side%2?60:45
 const bounds=side===2?[[-end,-entry-2.8],[-entry+2.8,end]]:[[-end,end]]
 return bounds.map(([start,finish])=>{
  const span=finish-start,count=Math.max(1,Math.round(span/9))
  return {start,finish,count,pitch:span/count,posts:Math.ceil(span/2.76)}
 })
}

// The corners are tied back. The fabric billows between the four pins and
// the upper seam sags under its weight. A panel always occupies one UV band.
export function cloth(u:number,v:number,phase:number,time:number){
 const across=u*(1-u)*4,weight=across*v*(1-v)*4
 const bow=across*(.032+.036*(1-v))
 const fold=.018*sin(u*47+1.8*v+phase)+.012*cos(71*u-4*v)
 return {sag:bow+weight*.013*sin(time*2.35+u*8+phase),
  z:weight*(.043+.024*sin(10*u-time*2.35+phase)+fold)+.015*across}
}
// One prevailing breeze across the open stands. A slower gust changes the
// direction of the whole row. The trailing corners twist out of phase.
// Integrate along the weave so the changing ripples take up length.
export const flyLength=2.44,hoist=1.49
function ripple(u:number,v:number,phase:number,time:number,emit?:(x:number,y:number,z:number)=>void){

 const gust=.15*sin(1.51*time)+.067*cos(2.3*time+.4*sin(phase))
 const strength=.5+.5*sin(1.92*time+.73*sin(phase))
 let x=0,y=hoist*v,z=0
 emit?.(x,y,z)
 for(let i=0;i<10&&i<u*10;i++){
  // Sample the same tangent across a whole integration step. A
  // six-column flag can end partway through the tenth-width strip.
  const h=Math.min(.1,u-i*.1),t=i*.1+.05
  const roll=7.46*t-5.9*time+phase+.56*v+.26*sin(3.1*time+phase)
  const yaw=1.01+gust+(.19+.36*t)*sin(roll)+.16*t*sin(roll*2.14+v)
  const pitch=-.045-(.4-.25*strength)*t+.11*t*cos(roll-1.6*v)
  const step=h*flyLength,run=step*cos(pitch)
  x+=run*cos(yaw);y+=step*sin(pitch);z+=run*sin(yaw)
  emit?.(x,y,z)
 }
 return {x,y,z}
}

export function pennant(u:number,v:number,phase:number,time:number){
 return ripple(u,v,phase,time)
}

function branding(course:Course,low:boolean){
 const stop=course.circuit?.site?stops[course.circuit.site]:undefined
 // Each printed panel is about six times as wide as it is tall.
 // Match texel density on both axes so text and the reinforcing hems
 // stay legible at a grazing angle. Keep the smaller map on compact.
 const width=low?1024:1536,band=low?176:256
 const atlas=canvasTexture(width,band*6,ctx=>{
  ctx.scale(width/1536,band/128)
  const light=['#0964b5','#1278cf','#ffcb53','#abb635','#498fc5','#157dc4']
  const dark=['#063977','#094ca2','#e49714','#8c9a23','#2475a9','#095494']
  for(let row=0;row<6;row++){
   if(stop){
    const col=new T.Color([2,3].includes(row)?stop.gold:stop.trim)
    light[row]='#'+col.getHexString();dark[row]='#'+col.multiplyScalar(.52).getHexString()
   }
   ctx.save();ctx.translate(0,row*128)
   ctx.beginPath();ctx.rect(0,0,1536,128);ctx.clip()
   const fill=ctx.createLinearGradient(0,128,390,-210)
   fill.addColorStop(0,dark[row]);fill.addColorStop(1,light[row])
   ctx.fillStyle=fill;ctx.fillRect(0,0,1536,128)
   for(let j=0;j<7;j++){
    ctx.lineWidth=j===4?5:2.5;ctx.strokeStyle=j===4?'#f3d16eaa':'#fff9e650'
    ctx.beginPath();ctx.moveTo(-20,124-j*8)
    ctx.bezierCurveTo(224,90-j*16,343,-69+j*8,606,70+j*8)
    ctx.bezierCurveTo(930,219+j*11,1230,31+j*10,1600,65-j*18)
    ctx.stroke()
   }
   if(row===0||row===5){
    ctx.font='bold 61px sans-serif';ctx.textAlign='center'
    ctx.fillStyle='#fffaea'
    ctx.save();ctx.translate(825,86);ctx.scale(1.73,1)
    ctx.fillText(stop?stop.city.toUpperCase()+'   /   GRAND PRIX':'A T H E N S    2 0 0 4',0,0,674)
    ctx.restore()
   }
   for(let i=0;i<88;i++){
    const x=1536*i/88
    ctx.strokeStyle='rgba(10,36,70,'+(.013+.016*(1+sin(i*5.3)))+')'
    ctx.lineWidth=3+2*sin(i*11);ctx.beginPath();ctx.moveTo(x,0)
    ctx.quadraticCurveTo(x+8*cos(i),67,x+sin(i*4.5)*11,128);ctx.stroke()
   }
   // Folded canvas edge, paired stitch lines and crimped eyelets.
   // Keep these inside the guard band discarded by the UVs.
   for(const edge of [-1,1]){
    ctx.save();ctx.translate(0,64+edge*60);ctx.scale(1,-edge)
    ctx.fillStyle='#0e23353d';ctx.fillRect(0,0,1536,4.2)
    ctx.fillStyle='#fff9e740';ctx.fillRect(0,4,1536,.75)
    for(let i=0;i<256;i++){
     ctx.fillStyle='#f9ecd984';ctx.fillRect(i*6,2.85,3.5,.53)
     ctx.fillStyle='#152e413b';ctx.fillRect(i*6,3.38,3.5,.5)
    }
    for(let i=0;i<8;i++){
     ctx.save();ctx.translate(16+215*i,3.65);ctx.scale(1.94,1)
     for(const [r,tint] of [[2.85,'#344855'],[2.43,'#f8f4dc'],[1.43,'#172c41']] as const){
      ctx.fillStyle=tint;ctx.beginPath();ctx.arc(0,0,r,0,PI*2);ctx.fill()
     }
     ctx.restore()
    }
    ctx.restore()
   }
   ctx.restore()
  }
 })
 atlas.anisotropy=low?4:8
 return new T.MeshLambertMaterial({map:atlas,side:T.DoubleSide})
}

// Original mesh strips for national colours on the promenade. Stripes
// are painted into a single atlas so hue stays constant with distance.
// A square tile per flag prevents a long thin strip from sampling
// its neighbours when distant fabric shrinks to a handful of pixels.
export function flagUV(k:number,u:number,v:number){
 return [(k%6+.125+.75*u)/6,1-(Math.floor(k/6)+.125+.75*(1-v))/3]
}
function colours(room='athens'){
 const A='#f8f7ed',B='#1148a1',R='#d43237',Y='#ffc938',G='#14805a',D='#172637'
 const flags=[[B,A,R],[G,A,R],[R,A,G],[D,R,Y],[R,A,B],[B,Y,R],[R,Y,R],[B,A,B],[A,R],[G,A,'#e88027'],[B,A,R],[R,A,R],[Y,G,R],[D,Y,R]]
 const tex=canvasTexture(768,384,ctx=>{
  for(let k=0;k<18;k++){
   const x=k%6*128+16,y=Math.floor(k/6)*128+16
   ctx.save();ctx.translate(x,y)
   const rect=(col:string,l=0,t=0,w=96,h=96)=>{
    ctx.fillStyle=col;ctx.fillRect(l,t,w,h)
   }
   if(k===12&&room!=='athens'){
    const ink=ctx.createImageData(96,96)
    printFlag(room,ink.data,96,96)
    ctx.putImageData(ink,x,y)
   }else if(k<14){
    const stripes=flags[k],vertical=[0,1,5,9,13].includes(k),step=96/stripes.length
    stripes.forEach((color,i)=>vertical?rect(color,i*step,0,step):rect(color,0,i*step,96,step))
   }else if(k===14){
    rect(B)
    for(let j=1;j<9;j+=2)rect(A,0,j*96/9,96,96/9)
    rect(B,0,0,31,96*5/9);rect(A,0,192/9,31,96/9);rect(A,12,0,7,96*5/9)
   }else if(k===15){
    rect(B);rect(Y,0,38,96,20);rect(Y,30,0,12)
   }else{
    // Long Athens standards with a contrasting woven header and olive sprig.
    rect(k===17?'#0096d6':'#ffc229')
    ctx.fillStyle=k===17?'#47c6e2':'#ffdf64'
    ctx.beginPath();ctx.moveTo(0,96);ctx.lineTo(96,38);ctx.lineTo(96,71);ctx.fill()
    rect('#014c91',0,0,96,19);rect(A,0,19,96,1)
    ctx.save();ctx.scale(1,.33)
    ctx.strokeStyle=A;ctx.lineWidth=2.6
    ctx.beginPath();ctx.moveTo(14,42);ctx.quadraticCurveTo(53,35,78,13);ctx.stroke()
    for(let i=0;i<5;i++)for(const sign of [-1,1]){
     const u=26+11*i,v=40-2*i-.8*i*i
     ctx.beginPath();ctx.ellipse(u,v+sign*5,8,3,-.4+sign*.78,0,PI*2);ctx.fill()
    }
    ctx.restore()
    rect('#07599b',0,92,96,4)
    // Folded hems and seam tape along the load-bearing edges.
    for(const u of [0,92]){
     rect('#f3f7ea38',u,0,4)
     rect('#17334456',u?91:4,0,1)
    }
    rect('#101c423d',0,89,96,1)
    rect('#f4ecd551',0,90,96,1)
   }
   if(k<16){
    // Reinforced luff, double stitching along the fly.
    rect('#fff7dcac',0,0,2.3,96)
    rect('#25303542',2.3,0,.72,96)
    rect('#110c1445',93.8,0,.75,96)
    for(const v of [1,94])rect('#fff9ed67',0,v,96,.9)
   }
   ctx.restore()
   // Extend all four edges and corners into the guard area before mipmapping.
   for(const side of [-1,1]){
    const end=side===1?95:0,start=side===1?96:-16
    ctx.drawImage(ctx.canvas,x+end,y,1,96,x+start,y,16,96)
   }
   for(const side of [-1,1]){
    const end=side===1?95:0,start=side===1?96:-16
    ctx.drawImage(ctx.canvas,x-16,y+end,128,1,x-16,y+start,128,16)
   }
  }
 })
 return new T.MeshLambertMaterial({map:tex,side:T.DoubleSide})
}

// Work down a vertical strip from the fixed spar. Integrating a unit
// tangent keeps the hem from stretching as the wind lifts the corners.
// One gust travels along the ridge, then breaks into shorter waves.
export function standard(u:number,phase:number,time:number,rows:number,emit:(x:number,y:number,z:number)=>void){
 const gust=.5+.5*sin(time*1.73-.24*phase)
 const wave=time*3.7-.42*phase
 const step=4.72/rows
 let x=0,y=0,z=0
 emit(x,y,z)
 for(let j=0;j<rows;j++){
  const f=(j+.5)/rows
  const a=6.9*f-wave+.37*sin(phase)
  const pitch=.046+.108*gust+(.038+.094*f)*sin(a)
  const curl=(.085+.38*f)*cos(a+.47*u)+.085*sin(11*f-1.48*wave+2.4*u)
  const down=step*cos(pitch)
  x+=step*sin(pitch);y-=down*cos(curl);z+=down*sin(curl)
  emit(x,y,z)
 }
}

// The sun is behind the timing end. A pale woven panel transmits
// some of that light through to the face seen from the arena.
export function backlight(incidence:number){
 const through=Math.max(0,-incidence)
 return 1+1.86*through/(.36+through)
}

// Small parties tie their colours over the front rail, below the hand flags.
// Along each bank the aisles fall at odd multiples of 5.25 m.
export const railParties=[
 // side, centre along bank, flag atlas index, width
 [3,-33.6,3,1.26],[3,-31.9,3,1.43],[3,-21,0,1.19],
 [3,-3.1,14,1.44],[3,.18,14,1.22],[3,3.51,14,1.32],
 [3,7,13,1.4],[3,18.7,9,1.45],[3,20.45,9,1.29],[3,30.2,4,1.21],
 [1,-29.7,3,1.36],[1,-20.11,0,1.19],[1,-12.28,15,1.31],
 [1,-2.87,14,1.45],[1,-1.15,14,1.23],[1,12.75,13,1.28],
 [1,18.12,4,1.12],[1,22.9,4,1.42],[1,32,1,1.35]
]
export function hangingFold(u:number,v:number,phase:number,time:number){
 // The header folds over the square rail. Below the bar, a breeze
 // lifts the loose hem and travels obliquely through the pleats.
 if(v<0)return {y:2.549,z:v===-2?-3.264:-3.189}
 const pleat=sin(22*u+phase+v*.86)+.52*cos(41*u-phase-v)
 const gust=.5+.5*sin(3.93*time+phase+4*u-2*v)
 const curl=v*v*gust*(.6+.4*cos(8*u+phase))
 const fall=.7+.044*sin(phase)+.027*(u-.5)*cos(phase*5)
 return {y:2.546-v*fall+.012*v*pleat+.026*curl,
  z:-3.189+v*(.032+.019*pleat)+.068*curl}
}
function railFlags(sc:T.Scene,atlas:T.Texture,night:boolean,low:boolean,sun:T.Vector3){
 const cols=low?12:24,rows=low?3:6
 const g=new T.BufferGeometry(),tri:number[]=[],uv:number[]=[],tint:number[]=[]
 const p=new T.BufferAttribute(new Float32Array(railParties.length*(cols+1)*(rows+3)*3),3)
 for(const [side,x,band] of railParties){
  const light=night?terraceLight(side,x,0):seatLight('athens',side,x,0,sun,false)
  for(let j=-2;j<=rows;j++)for(let i=0;i<=cols;i++){
   const k=uv.length/2
   uv.push(...flagUV(band,i/cols,j<0?1:.998*(1-j/rows)))
   const l=(.45+.65*light)*(j<0?.88:1)
   tint.push(l,l,l)
   if(i&&j>-2)tri.push(k-cols-2,k-1,k,k,k-cols-1,k-cols-2)
  }
 }
 g.setAttribute('position',p.setUsage(T.DynamicDrawUsage));g.setIndex(tri)
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 const m=mesh(sc,g,new T.MeshLambertMaterial({map:atlas,vertexColors:true,side:T.DoubleSide}))
 m.name='Rail flags';m.castShadow=m.receiveShadow=false
 const pose=(time:number)=>{
  let k=0
  for(const [side,x,,width] of railParties){
   const sign=side===1?1:-1
   for(let j=-2;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i/cols,{y,z}=hangingFold(u,j<0?j:j/rows,x*2.42,time)
    p.setXYZ(k++,sign*(z-45),y,-sign*(x+(u-.5)*width))
   }
  }
  p.needsUpdate=true;g.computeVertexNormals()
 }
 pose(0);g.computeBoundingSphere();g.boundingSphere!.radius+=.1
 return pose
}

type Piece={x:number,y:number,z:number,turn:number,band:number,width:number,phase:number}
function fabric(sc:T.Scene,course:Course,panels:Piece[],flags:boolean,low:boolean,atlas?:T.MeshLambertMaterial){
 const cols=flags?low?6:10:low?9:21,rows=flags?(course.circuit?.site?low?3:7:low?6:12):low?2:4
 const g=new T.BufferGeometry(),idx:number[]=[],uv:number[]=[]
 const per=(cols+1)*(rows+1)
 const p=new T.BufferAttribute(new Float32Array(panels.length*per*3),3)
 g.setAttribute('position',p.setUsage(T.DynamicDrawUsage))
 for(const [k,a] of panels.entries())for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  if(flags)uv.push(...flagUV(a.band,i/cols,j/rows))
  else uv.push(.003+.994*i/cols,1-(a.band+.03+.94*(1-j/rows))/6)
  const t=k*per+j*(cols+1)+i
  if(i&&j)idx.push(t-cols-2,t-cols-1,t,t,t-1,t-cols-2)
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
 const m=mesh(sc,g,atlas??branding(course,low))
 m.name=flags?'Crest flags':'Tied perimeter panels';m.castShadow=m.receiveShadow=false
 m.userData.pieces=panels.length
 const transmit=flags&&!course.night&&panels.some(a=>a.band>=16)
 const sun=daylightAxis(0).normalize()
 const tint=transmit?new T.BufferAttribute(new Float32Array(p.count*3).fill(1),3):null
 if(tint){
  g.setAttribute('color',tint.setUsage(T.DynamicDrawUsage))
  m.material.vertexColors=true
 }
 function pose(time:number){
  let t=0
  for(const a of panels){
   const c=cos(a.turn),s=sin(a.turn)
   if(flags&&a.band<16&&cols===10){
    const scale=a.width/flyLength
    const sample=(x:number,y:number,z:number)=>p.setXYZ(t++,a.x+x*scale,a.y+y*scale,a.z+z*scale)
    for(let j=0;j<=rows;j++)ripple(1,j/rows,a.phase,time,sample)
    continue
   }
   if(flags&&a.band>=16){
    for(let i=0;i<=cols;i++){
     const u=i/cols
     let k=t+rows*(cols+1)+i
     standard(u,a.phase,time,rows,(x,y,z)=>{
      p.setXYZ(k,a.x+u*a.width+x,a.y+y,a.z+z)
      k-=cols+1
     })
    }
    t+=per
    continue
   }
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i/cols,v=j/rows
    if(flags){
     const f=pennant(u,v,a.phase,time)
     const scale=a.width/flyLength
     p.setXYZ(t++,a.x+f.x*scale,a.y+f.y*scale,a.z+f.z*scale)
    }else{
     const f=cloth(u,v,a.phase,time)
     p.setXYZ(t++,a.x+a.width*u*c+s*f.z,a.y+stripHeight*v-f.sag,a.z+c*f.z-a.width*u*s)
    }
   }
  }
  p.needsUpdate=true;g.computeVertexNormals()
  if(tint){
   const n=g.attributes.normal
   for(let i=0;i<panels.length;i++)if(panels[i].band>=16)for(let j=i*per;j<(i+1)*per;j++){
    const gain=backlight(sun.x*n.getX(j)+sun.y*n.getY(j)+sun.z*n.getZ(j))-1
    tint.setXYZ(j,1+1.23*gain,1+gain,1+.77*gain)
   }
   tint.needsUpdate=true
  }
 }
 pose(0)
 if(!flags&&(course.circuit?.site??0)<=1&&!course.night){
  // The tied panels move only a few centimetres between their pins.
  g.setAttribute('color',new T.BufferAttribute(new Float32Array(p.count*3).fill(1),3))
  shadeBoundary(g,course.circuit?.site);m.material.vertexColors=true
 }
 g.computeBoundingSphere();g.boundingSphere!.radius+=.6
 return pose
}

// Smaller 1.6 m flags, all on the same breeze, including those
// mounted along the two short sides of the dressage rectangle.
export function courtFlags(sc:T.Scene,course:Course,low:boolean,posts:T.Vector3[]){
 const pieces=posts.map(({x,y,z})=>({x,y,z,turn:0,phase:.17*x-.29*z,band:14,width:1.6}))
 const pose=fabric(sc,course,pieces,true,low,colours())
 return (tick:number)=>pose(tick/120)
}

// A low berm rises behind the open bleachers. Its return at each corner
// hides the underside of the end bays. The northern mast sits on a plinth.
export function earth(st:T.Group,a:number,b:number,cap:number,low:boolean,grass:T.Texture,steps=false,soil?:ReturnType<typeof plantedSoil>){
 const r=rand(987+Math.round(b*10)),n=Math.ceil((b-a)/(low?1.55:.88))
 const cover=noise(7241+Math.round(b*10))
 const shape=[[2.9,-.025],[4,.43],[9,cap*.51],[15.7,cap],[20.5,cap],[27,-.05]]
 const geo=new T.BufferGeometry(),p=[],rgb=[],uv=[],indices=[]
 const profile=shape.flatMap(([z,h],i)=>{
  if(!i)return [[z,h]]
  const [start,base]=shape[i-1],count=Math.ceil((z-start)/1.2)
  return Array.from({length:count},(_,j)=>[start+(z-start)*(j+1)/count,base+(h-base)*(j+1)/count])
 })
 for(const [row,[z,h]] of profile.entries())for(let i=0;i<=n;i++){
  const x=a+(b-a)*i/n
  const moss=cover(x*.17,z*.24),fine=cover(x*.74,z*.82)
  const variation=(.33*moss+.093*fine)*Math.sin(Math.PI*h/cap)
  p.push(x,steps?stairCut(x,z,h+variation):h+variation,-z);uv.push(x/6.2,z/6.2)
  const color=new T.Color(z>19?0xaeb0a3:0x557438)
  const dry=Math.min(1,Math.max(0,.18+.77*moss+.51*fine))
  if(z<18)color.lerp(new T.Color(0xa38d4e),dry)
  const occlusion=1-.36*Math.exp(-((15.7-z)**2)/1.4)-.34*Math.exp(-h*1.5)
  color.multiplyScalar((.87+.13*r()+.43*moss+.33*fine)*occlusion)
  rgb.push(...color.toArray())
  const t=row*(n+1)+i
  if(i&&row)indices.push(t-n-2,t-n-1,t,t,t-1,t-n-2)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices)
 if(soil)soil(st,geo)
 else geo.computeVertexNormals()
 const m=mesh(st,geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:grass}))
 m.castShadow=false;m.receiveShadow=false;m.name='Grass bank'
}

// The warm-up end of each hall is recessed on both sides of the
// horse passage. Fronts sit behind the three metre rail apron.
function collecting(st:T.Group,x:number,width:number,glass:boolean,low:boolean){
 const base=group(st,x,0,-8),ink=glass?0x184942:0x142637,fascia=glass?0xc7b798:0x294c76
 const pitch=width/Math.ceil(width/5.8)
 box(base,ink,0,2.72,-2.55,width,5.44,5.1)
 for(let i=0;i<Math.ceil(width/5.8);i++){
  const u=-width/2+pitch*(i+.5)
  box(base,fascia,u,1.04,.072,pitch-.05,2.08,.16)
  box(base,i%3?0x385160:0x455a65,u,3.38,.071,pitch-.16,2.42,.15)
  for(const q of [-1,0,1])box(base,ink,u+q*pitch/3,3.38,.18,.074,2.54,.11)
  if(!low)box(base,0xc6cfcd,u,4.38,.154,pitch-.37,.052,.03)
 }
 box(base,fascia,0,5.27,.19,width,1.1,.5)
 box(base,ink,0,5.84,.61,width+.14,.23,1.44)
 box(base,glass?0xe5cc88:0xdb4340,0,5.87,1.35,width,.095,.045)
 box(base,0xe8e3d5,0,5.69,1.14,width-.2,.064,.12)
}

// Behind each seating block a service floor spans the full side.
// Wrap the exposed returns with doors, window mullions and striped
// louvers. No turf, outdoor masts or canvas tents inside the halls.
function concourse(st:T.Group,side:number,w:number,glass:boolean,low:boolean){
 const frame=glass?0x244e49:0x172738,pier=glass?0xd1c5ad:0x38475a
 const band=glass?0xb0925c:0xc53838,soffit=glass?0xeee7d2:0xc2c9cc
 const extent=w+(side===0?16:14),length=2*extent
 const y=side===0?6.16:6.96
 box(st,frame,0,y/2,-17.9,length,y,4.6)
 box(st,pier,0,y+.4,-15.64,length,.81,.27)
 box(st,frame,0,y+.84,-15.64,length,.09,.33)
 box(st,band,0,y+.12,-15.478,length,.115,.063)
 const count=Math.ceil(length/4)
 for(let i=0;i<count;i++)box(st,frame,(i+.5)*length/count-extent,y+.48,-15.47,.087,.75,.114)
 // The ends of the long banks and the opening beside the clock
 // reveal the unoccupied sections. Recess the passage at their feet.
 const bay=(x:number,width:number,corner:boolean)=>{
  const b=group(st,x,0,corner?-9.48:-10.62)
  const n=Math.round(width/4.7),pitch=width/n
  box(b,frame,0,y/2,-3.52,width,y,7.04)
  box(b,pier,0,y-.56,.034,width,1.11,.25)
  box(b,band,0,y-.29,.18,width,.134,.1)
  box(b,frame,0,y-.05,.32,width+.18,.19,.72)
  box(b,soffit,0,y-1.16,.244,width,.09,.24)
  box(b,pier,0,.31,.089,width,.62,.23)
  for(let i=0;i<n;i++){
   const u=-width/2+(i+.5)*pitch
   box(b,pier,u-pitch/2,(y-1.05)*.5,.21,.24,y-1,.47)
   box(b,i%2?0x40596a:0x314958,u,y-2.03,.048,pitch-.35,1.49,.10)
   box(b,frame,u,y-2.03,.135,.085,1.54,.08)
   const h=y-2.98
   box(b,pier,u,h,.24,pitch,.28,.62)
   if(i===Math.floor(n/2)){
    for(const j of [-1,1]){
     box(b,glass?0x193330:0x0e1a28,u+j*.72,1.37,.246,1.39,2.74,.26)
     box(b,0x627787,u+j*.72,1.83,.387,.96,.84,.05)
     box(b,steel,u+j*.236,1.1,.414,.065,.45,.056)
    }
    box(b,0x328359,u,2.94,.39,1.14,.265,.1)
    box(b,0xe2eae7,u,2.94,.45,.62,.087,.024)
   }else{
    box(b,glass?0x50716a:0x2a394b,u,1.77,.105,pitch-.33,2.31,.13)
    if(!low)for(let j=0;j<8;j++)box(b,frame,u,.81+.27*j,.191,pitch-.38,.092,.096)
   }
  }
  box(b,pier,width/2,(y-1.05)*.5,.21,.24,y-1,.47)
  for(const j of [-1,1])box(b,pier,j*width/2,y/2,-3.4,.26,y,7.13)
 }
 if(side===0)bay(0,22,false)
 // Long banks extend to x=57.75. The end wall reaches x=42.
 for(const j of [-1,1])bay(j*(w+(side===0?6.6:6.9)),side===0?18.4:17.8,true)
}

// The positive X rail in Athens crosses both ends of the canopy.
// Insert sections only near its two edges. Shift each interior section
// along the sun ray so the shade travels continuously over the top.
const roof=arenaLight(0,false),ray=daylightAxis(0)
export function railOcclusion(x:number,y:number,z:number){
 if(x<44.9||y>1.76||Math.abs(z)>51)return 0
 const light=roof(x-y*ray.x/ray.y,z-y*ray.z/ray.y)
 return (1-light)/.51
}
function roofCuts(span:number){
 const {start,end,along}=pavilionShadow
 return [-span/2,start-along,start,start+along,end-along,end,end+along,span/2]
}
function alignCuts(g:T.BufferGeometry,span:number,cuts:number[],level:number){
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const j=Math.round((p.getX(i)/span+.5)*(cuts.length-1))
  const y=p.getY(i)+level
  p.setX(i,cuts[j]+(j>0&&j<cuts.length-1?y*ray.z/ray.y:0))
 }
 return g
}
export function railBoard(span:number,height:number,depth:number,level:number){
 const cuts=roofCuts(span)
 return alignCuts(new T.BoxGeometry(span,height,depth,cuts.length-1),span,cuts,level)
}
// Painted round tubes keep the three existing heights and the shadow
// footprint. Split the canopy edge at the same light-space cuts as the
// apron. A darker underside picks up less light from the court.
function enamel(g:T.BufferGeometry,tone:(y:number)=>number){
 const {position:p}=g.attributes,base=new T.Color(0xfffce9)
 const colour=new T.BufferAttribute(new Float32Array(3*p.count),3)
 for(let i=0;i<p.count;i++){
  const k=tone(p.getY(i))
  colour.setXYZ(i,base.r*k,base.g*k,base.b*k)
 }
 g.deleteAttribute('uv')
 g.setAttribute('color',colour)
 g.userData.preserveTint=true
 return g
}
export function fieldTube(span:number,level:number,roofEdge:boolean,low:boolean){
 const cuts=roofEdge?roofCuts(span):[-span/2,span/2]
 const g=new T.CylinderGeometry(.047,.047,span,low?8:12,cuts.length-1)
 g.rotateZ(-PI/2);g.scale(1,1,.044/.047)
 alignCuts(g,span,cuts,level)
 return enamel(g,y=>.36+.29*y/.047+.34*(y/.047)**2)
}
export const fitting={shaft:.609,lip:1.214,cap:1.31}
export function fieldPost(low:boolean){
 // Socket, flared lip and ball overlap so the cap remains seated
 // even when seen against the bright sky from the landing camera.
 const n=low?8:12
 const shaft=enamel(new T.CylinderGeometry(.076,.081,1.238,n,1,true),y=>.58+.29*y)
 const lip=enamel(new T.CylinderGeometry(.092,.086,.055,n),y=>.62+7*y)
 const cap=enamel(new T.SphereGeometry(.101,n,low?5:7),y=>.69+2.7*y)
 return {shaft,lip,cap}
}
function shadeBoundary(g:T.BufferGeometry,site=0){
 const occlusion=site===0?railOcclusion:westLane()
 const {position:p,color:c}=g.attributes
 for(let i=0;i<p.count;i++){
  const k=occlusion(p.getX(i),p.getY(i),p.getZ(i))
  if(k)c.setXYZ(i,c.getX(i)*(1-.68*k),c.getY(i)*(1-.586*k),c.getZ(i)*(1-.42*k))
 }
}

export function perimeter(sc:T.Scene,course:Course,low:boolean,sun:T.Vector3,guests:Patron[]=[]){
 walkway(sc,course,sun,low,enclosure)
 const banners=course.circuit?.site===8?standards(sc,low):undefined
 const cloths:Piece[]=[],flags:Piece[]=[],solid=group(sc),land=group(sc),r=rand(903)
 const palette=[0,2,1,3,5,1,2,0,3,1,2,5]
 const room=stops[course.circuit?.site??0].scene
 const indoor=room==='hall'||room==='glass'
 const entry=course.g[0].p[0],athens=!course.circuit?.site
 const soil=athens?plantedSoil(garden(0)):undefined
 const grass=indoor?undefined:canvasTexture(256,256,ctx=>{
  if(athens){
   const image=ctx.createImageData(256,256)
   thatch(image.data);ctx.putImageData(image,0,0)
   return
  }
  const seed=rand(356)
  ctx.fillStyle='#e9ecd9';ctx.fillRect(0,0,256,256)
  for(let i=0;i<19000;i++){
   ctx.fillStyle=i%3?'#fffdc968':'#343b3466'
   ctx.fillRect(seed()*256,seed()*256,1+seed(),1+seed()*4)
  }
 })
 if(grass)grass.wrapS=grass.wrapT=T.RepeatWrapping
 const post=athens?fieldPost(low):undefined,cap=new T.SphereGeometry(.124,8,6)
 for(let side=0;side<4;side++){
  const turn=side*PI/2,c=cos(turn),s=sin(turn),long=side%2===1
  const w=long?60:45,d=long?45:60
  const root=group(solid,-d*s,0,-d*c),green=group(land,-d*s,0,-d*c)
  root.rotation.y=green.rotation.y=turn
  // Keep the whole entrance passage clear, including the opening arc.
  for(const {start,finish,count,pitch,posts} of enclosure(side,entry)){
   const span=finish-start,x=(start+finish)*.5
   const board=(color:number,y:number,z:number,h:number,t:number)=>{
    if(athens&&side===3&&!course.night)mesh(root,railBoard(span,h,t,y),color,x,y,z)
    else if(room==='cable'&&!course.night&&side!==3){
     // Short segments keep the cable bands from smearing over the
     // full span. Only the last 12 m of the end rails can be shaded.
     const cuts=side===1?span:side===0?Math.min(span,Math.max(0,-33-start)):Math.min(span,Math.max(0,finish-33))
     const sign=side===2?1:-1
     if(cuts>0)mesh(root,new T.BoxGeometry(cuts,h,t,Math.ceil(cuts*(low?2:5))),color,x+sign*(span-cuts)/2,y,z)
     if(cuts<span)box(root,color,x-sign*cuts/2,y,z,span-cuts,h,t)
    }else box(root,color,x,y,z,span,h,t)
   }
   board(0xc7c3b5,-.074,-1.87,.096,3.74)
   board(0x7f817a,.023,-2.76,.092,.19)
   board(0x485361,.112,-3.082,.252,.1)
   if(!athens)board(0x626461,-.001,-.16,.024,.28)
   for(const y of [.312,.696,1.08]){
    if(athens)mesh(root,fieldTube(span,y,side===3&&!course.night,low),white,x,y,-.1)
    else board(white,y,-.1,.094,.088)
   }
   for(let i=0;i<=posts;i++){
    const u=start+span*i/posts
    if(post){
     mesh(root,post.shaft,white,u,fitting.shaft,-.173)
     mesh(root,post.lip,white,u,fitting.lip,-.173)
     mesh(root,post.cap,white,u,fitting.cap,-.173)
    }else{
     box(root,white,u,.59,-.173,.147,1.205,.131)
     if(!low)box(root,0xe4e6df,u,1.203,-.17,.168,.049,.157)
    }
   }
   for(let j=0;j<count;j++){
    const a=start+j*pitch+.036,band=palette[(j+side*4)%12]
    cloths.push({x:c*a-(d+depth)*s,y:.221,z:-s*a-(d+depth)*c,turn,width:pitch-.072,phase:r()*6,band})
    box(root,steel,a-.036,.865,-3.021,.073,1.73,.088)
   }
   board(steel,1.675,-3.011,.052,.067)
   if(side===2){
    // Touring outdoor decks belong to the shaded stand structure.
    const safe=span-2.7
    if(safe>7||athens){
     if(indoor)collecting(root,x,safe,room==='glass',low)
     else if(athens)collectingRing(root,start,finish,low,course.night,guests)
    }
    continue
   }
  }
  // A mitred fabric return closes the gap behind the corner post.
  cloths.push({x:-c*w-(d+depth)*s,y:.221,z:s*w-(d+depth)*c,
   turn:turn-3*PI/4,width:depth*Math.SQRT2,phase:r()*6,band:side%2?2:1})
  if(side===2)continue
  const crest=6.96
  if(!grass){
   concourse(root,side,w,room==='glass',low)
   continue
  }
  if(athens&&side===0){
   earth(green,-w-15.7,-40.3,crest,low,grass,false,soil)
   earth(green,-33.7,w+15.7,crest,low,grass,true,soil)
   box(root,shadow,-37,3.44,-13,6.71,6.93,6.7)
  }else earth(green,-w-15.7,w+15.7,crest,low,grass,false,soil)
  box(root,course.circuit?.site?stops[course.circuit.site].trim:0x6db0d8,0,crest+.601,-16.11,2*w+29,1.23,.16)
  box(root,0xa7c9dc,0,crest+1.227,-16.11,2*w+29,.08,.166)
  for(let j=-w-13;j<w+15;j+=6.03)box(root,steel,j,crest+.697,-16.01,.093,1.394,.113)
  if(side===0)for(const j of [-1,1]){
   box(root,0x619abf,j*60.23,crest+.623,-15.69,2.18,1.29,.124).rotation.y=-j*PI/4
  }
  if(athens&&side===0){
   for(let j=0;j<6;j++)for(let i=0;i<5;i++){
    const x=(j-2.5)*15.3+(i-2)*2.61,y=crest+8.41
    box(root,white,x,y-4.17,-17.1,.081,8.54,.081)
    box(root,steel,x+.81,y+.024,-17.1,1.69,.054,.067)
    flags.push({x,y,z:-d-17.1,turn,phase:.83*x,width:1.56,band:16+([0,2,5].includes(j)?0:1)})
   }
   continue
  }
  const poles=athens?28:long?16:14
  for(let i=0;i<poles;i++){
   const x=(i+.5-poles/2)*(2*w-1)/poles
   if(!course.circuit?.site&&((side===1&&Math.abs(x)<39)||(side===3&&Math.abs(x-3)<30)))continue
   const height=athens?5.94:4.82,y=crest+height,base=y-hoist-.16
   rod(root,white,V(x,crest,-15.62),V(x,y,-15.62),.076,.044,8)
   mesh(root,cap,0xd6b467,x,y+.014,-15.62).scale.setScalar(.73)
   if(!low){
    box(root,steel,x,crest+.16,-15.62,.192,.32,.192)
    rod(root,0xebdfc4,V(x-.14,crest+1,-15.62),V(x-.058,y-.04,-15.62),.012,.012,4)
    for(const h of [base,base+hoist])box(root,steel,x,h,-15.62,.126,.058,.126)
   }
   flags.push({x:c*x-(d+15.62)*s,y:base,z:-s*x-(d+15.62)*c,turn,phase:r()*PI*2,width:flyLength,band:parade(room,course.circuit?.site??0,side,i)})
  }
 }
 const cabinet=group(solid,athens?scoreOffset:0)
 // Catwalk, working access ladder and cabinet supports at the timing end.
 for(const j of [-1,1]){
  // A continuous rear wall or bank runs behind the scoreboard. The
  // opening is intentionally left clear of poles and braces.
  const x=6.3*j
  box(cabinet,shadow,x,1.56,-64.33,1.04,3.09,.66)
  box(cabinet,steel,x,.461,-64.33,1.57,.96,1.29)
  rod(cabinet,steel,V(x,1.22,-64.11),V(x+1.42*j,3.12,-64.11),.115,.115,5)
  if(!athens)box(cabinet,0x253244,8.398*j,6.1,-63.73,.186,5.93,1.06)
  for(const a of [-1,1])box(cabinet,steel,x+a*.3,2.28,-64.788,.076,3.4,.082)
  if(!low)for(let i=0;i<11;i++)box(cabinet,steel,x,.689+i*.274,-64.839,.64,.061,.079)
 }
 box(cabinet,shadow,0,2.94,-64.03,17.22,.281,1.12)
 // Only the original arena casts detailed shadows. This assembly sits
 // behind the playable rail and uses baked contact strips for the posts.
 bake(solid,true,39)
 // The spatial batches share one set of vertex attributes.
 if((athens||room==='cable')&&!course.night)shadeBoundary((solid.children[0] as T.Mesh).geometry,course.circuit?.site)
 for(const o of solid.children)if(o instanceof T.Mesh){o.castShadow=false;o.receiveShadow=false}
 const atlas=indoor?undefined:colours(room)
 const rail=athens&&atlas?railFlags(sc,atlas.map!,course.night,low,sun):undefined
 const fly=atlas?fabric(sc,course,flags,true,low,atlas):undefined,drape=fabric(sc,course,cloths,false,low)
 // The straps move just a few centimetres. Sample them at 24 Hz even
 // on faster machines, using the absolute tick so a seek restores the pose.
 let frame=-1
 return (tick:number)=>{
  banners?.(tick)
  fly?.(tick/120)
  const clothTick=Math.floor(tick/5)
  if(frame!==clothTick){frame=clothTick;drape(frame/24);rail?.(frame/24)}
 }
}
