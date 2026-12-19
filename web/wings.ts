import {anthemion} from './anthemion'
import {myrtle} from './myrtle'
import {pergola} from './pergola'
import {island} from './island'
import {caique,planks} from './caique'
import {courtyard,blueGate} from './courtyard'
import {span} from './span'
import {pegasus} from './pegasus'
import {aqueductWing} from './aqueduct'
import {meander,meanderPanel} from './meander'
import * as T from 'three'
import type {Course,Gate} from '../content/courses'
import {stops} from '../content/circuit'
import {bake,box,group,mesh,rod,V} from './mesh'
import {relief} from './floodlights'

const ivory=0xfff8df,stone=0xe5d7b7,slate=0x253848,blue=0x106cc3,sea=0x54cafe
const {cos,sin,PI}=Math
// Coordinates on a wing run outwards from the inside edge of the jump.
// A half turn preserves triangle winding when baking the opposite wing.
function standard(c:Course,g:Gate){
 if(g.k!==1||c.mode===2)return ''
 const site=c.circuit?.site??0
 if(site&&(g.num===1||g.style===1))return stops[site].scene
 if(!site&&c.id==='school'&&g.num===2&&g.l)return 'anthemion'
 if(!site&&g.part&&g.num!==1&&c.id!=='school'&&g.num===c.g.find(a=>a.part===1&&a.num!==1&&a.k===1)?.num)return 'ionic'
 if(!site&&g.num===11&&!g.part&&!g.l&&g.h>=1.15)return 'courtyard'
 if(!site&&g.num===8&&!g.part&&!g.l&&g.h>=1.29&&g.style===3)return 'aqueduct'
 if(!site&&g.num===9&&!g.part&&g.h>=1.12)return 'meander'
 if(!site&&g.style===6&&!g.part&&g.num===c.g.find(a=>a.k===1&&a.style===6&&!a.part&&a.h>=1.1&&a.num>2&&a.num!==9)?.num)return 'pegasus'
 if(!site&&g.style===4&&g.l>=1&&!g.part&&g.num>=6&&
    !c.g.some(a=>a.k===1&&a.style===4&&a.l>=1&&!a.part&&a.num>g.num))return 'span'
 if(!site&&g.style===5&&!g.part&&!g.l&&g.h>=1.1&&g.num>1&&
    g.num===c.g.find(a=>a.k===1&&a.style===5&&!a.part&&!a.l&&a.h>=1.1&&a.num>1&&a.num!==9&&a.num!==11)?.num)return 'caique'
 if(!site&&g.style===0)return 'drachma'
 if(g.style===2)return 'lattice'
 return g.style===1?'athens':''
}

// Use the last undecorated tall vertical in these two colour families.
// Keep original combination wings and the earlier named designs.
export function wingStyle(c:Course,g:Gate){
 const style=standard(c,g)
 if(style||c.mode===2||c.circuit?.site)return style
 if(g.k===1&&g.num>1&&!g.part&&g.l>=1&&g.h>=1.05)return 'pergola'
 const single=(a:Gate)=>a.k===1&&a.num>1&&!a.l&&!a.part&&a.h>=1.1&&(a.style===3||a.style===6)
 return single(g)&&!c.g.some(a=>a.num>g.num&&single(a)&&!standard(c,a))?'island':''
}

function beam(p:T.Group,col:number,x:number,y:number,u:number,v:number,z:number,t:number,d:number){
 const b=box(p,col,(x+u)*.5,(y+v)*.5,z,Math.hypot(x-u,y-v)+.002,t,d)
 b.rotation.z=Math.atan2(v-y,u-x)
}
function slab(p:T.Group,col:number,outline:number[][],z:number,depth:number){
 const shape=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y)))
 const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,steps:1})
 mesh(p,geo,col,0,0,z-depth/2)
}
function vault(p:T.Group,col:number,x:number,y:number,rx:number,ry:number,z:number,t:number,d:number,n:number){
 const pts:number[][]=[]
 for(let i=0;i<=n;i++)pts.push([x+rx*cos(i*PI/n),y+ry*sin(i*PI/n)])
 for(let i=n;i>=0;i--)pts.push([x+(rx-t)*cos(i*PI/n),y+(ry-t)*sin(i*PI/n)])
 slab(p,col,pts,z,d)
}

// The two sets of diagonals are on opposite sides of the moulding.
function fret(p:T.Group,x:number,y:number,w:number,h:number,n:number,z=0){
 for(const a of [-1,1]){
  box(p,ivory,x,y+a*h/2,z,w+.027,.028,.091)
  box(p,stone,x+a*w/2,y,z,.027,h,.09)
 }
 const dx=w/n
 for(let i=0;i<n;i++){
  const u=x-w*.5+i*dx
  for(const j of [-1,1])beam(p,ivory,u,y-h*j/2,u+dx,y+h*j/2,z+.017*j,.022,.029)
 }
}
function tower(p:T.Group,y:number){
 const h=y-.46
 box(p,stone,.56,h/2,0,.97,h,.66)
 box(p,ivory,.56,.064,0,1.01,.128,.706)
 box(p,0xcabb9b,.56,h-.075,0,.992,.13,.69)
 for(const a of [-1,1]){
  const z=a*.337
  box(p,0xf5eacf,.56,h*.5,z,.87,h-.27,.029)
  for(let i=0;i<3;i++)box(p,ivory,.56+.449*(i-1),h+.091,z,.074,.227,.102)
  for(const j of [-1,1])fret(p,.56+j*.223,h+.095,.383,.16,3,z)
 }
 for(const i of [-1,1])box(p,ivory,.56+i*.451,h+.096,0,.07,.227,.66)
 box(p,stone,.56,h+.24,0,.984,.091,.704)
 for(let i=0;i<4;i++){
  const x=.143+i*.278
  for(const j of [-1,1]){
   box(p,0xf4e8cc,x,y-.142,j*.255,.151,.144,.177)
   box(p,ivory,x,y-.067,j*.255,.166,.035,.192)
  }
 }
}
// A cut-out Ionic scroll. Widen the stem towards the foot and let the
// amber inlay taper on both faces as it winds into the eye.
const cobalt=0x174497,amber=0xf59a32
function volute(p:T.Group,y:number,n:number){
 const s=(y-.135)/1.81
 const post=group(p,0,.109,0)
 post.scale.y=s
 const pt=(x:number,y:number)=>new T.Vector2(x,y)
 // Continue each tangent into a shrinking spiral. The small return
 // lies along the foot and has an open eye above the plinth.
 function scroll(foot:boolean){
  const stem=foot
   ?new T.CubicBezierCurve(pt(.948,.082),pt(.63,.082),pt(.117,.021),pt(.117,.338))
   :new T.CubicBezierCurve(pt(.95,.01),pt(.96,.36),pt(.251,.693),pt(.251,1.23))
  const centre=foot?pt(.373,.338):pt(.677,1.23)
  const count=foot?n*2:n*3
  const path=stem.getSpacedPoints(n)
  for(let i=1;i<=count;i++){
   const u=i/count,t=PI-(foot?2.64:2.82)*PI*u
   const r=foot?.256-.206*u:.426-.349*u
   path.push(pt(centre.x+r*cos(t),centre.y+r*sin(t)))
  }
  return path.map((v,i)=>{
   const tangent=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize()
   const r=foot?.073-.039*Math.max(0,i-n)/count:
    i<n?.114+.028*(1-i/n):.114-.062*(i-n)/count
   return {v,tangent,r}
  })
 }
 const head=scroll(false),foot=scroll(true)
 const outline=(path:typeof head,scale:number,depth:number,z:number,col:number)=>{
  const left:number[][]=[],right:number[][]=[]
  for(const {v,tangent,r} of path){
   const radius=scale*r
   for(const side of [1,-1]){
    const x=v.x-side*tangent.y*radius,h=v.y+side*tangent.x*radius
    ;(side>0?left:right).push([x,h])
   }
  }
  slab(post,col,[...left,...right.reverse()],z,depth)
 }
 outline(head,1,.214,0,cobalt)
 outline(foot,1,.192,0,cobalt)
 box(p,cobalt,.609,.069,0,1.046,.138,.47)
 box(p,amber,.609,.112,0,1.054,.022,.484)
 // Inlays on both faces sit just above the cobalt relief.
 for(const side of [-1,1]){
  outline(head,.73,.021,.114*side,0xf88719)
  outline(head,.48,.012,.129*side,0xff9c29)
  outline(foot,.72,.016,.101*side,0xf88719)
  if(n>10)outline(foot,.45,.009,.113*side,0xff9c29)
 }
}

function wave(p:T.Group,y:number,n:number){
 const axle=y*.33
 vault(p,blue,.56,axle,.503,y-axle,0,.205,.284,n)
 for(const j of [-1,1]){
  const x=.56+.40*j
  box(p,blue,x,axle*.5,0,.206,axle,.284)
  box(p,0x083e7e,x,.081,0,.246,.162,.51)
  for(const k of [-1,1]){
   box(p,sea,x+.069*j,axle*.5,.149*k,.058,axle,.026)
   box(p,0x08468d,x-.07*j,axle*.5,.149*k,.055,axle,.024)
  }
 }
 for(const j of [-1,1]){
  vault(p,sea,.56,axle,.498,y-axle-.005,.15*j,.061,.022,n)
  vault(p,0x08468d,.56,axle,.358,y-axle-.145,.15*j,.056,.022,n)
  vault(p,ivory,.56,axle,.454,y-axle-.047,.166*j,.012,.012,n)
 }
 slab(p,0x198add,[[.15,.1],[.92,.1],[.88,.38],[.79,.54],[.68,.63],[.51,.62],[.42,.52],[.56,.53],[.61,.45],[.59,.37],[.42,.31],[.16,.45]],0,.134)
 for(const j of [-1,1])slab(p,0x81ddf2,[[.17,.34],[.42,.227],[.62,.31],[.71,.456],[.60,.555],[.65,.44],[.58,.347],[.424,.291],[.17,.408]],.074*j,.021)
}

function coins(p:T.Group,local:T.Group,w:number,y:number,l:number,side:number,low:boolean){
 const scale=Math.min(1.275,(y-.32)/.842),radius=scale*.421
 const plate=relief(local,(w+.625)*side,low,side>0)
 plate.position.set((w+.625)*side,radius+.16,.059)
 plate.scale.setScalar(scale)
 plate.rotation.y=-side*.138
 const gold=0xe2ad46,silver=0xd5dbe2
 for(const a of [-1,1])beam(p,0x8f8b75,.59,.74,.59+.328*a,.117,-.104*side,.074,.112)
 box(p,slate,.58,.078,0,1.01,.156,.489)
 const stack=group(local,w*side)
 stack.name='Drachma wing'
 const count=low?16:32
 function struck(x:number,cy:number,z:number,r:number,col:number){
  const disk=group(stack,x*side,cy,z)
  disk.rotation.y=-.21*side
  rod(disk,col,V(0,0,-.047),V(0,0,.047),r,r,count)
  for(const a of [-1,1]){
   const face=group(disk,0,0,a*.052)
   face.rotation.y=a<0?PI:0
   mesh(face,new T.TorusGeometry(r*.885,r*.047,4,count),col)
   const pts:number[][]=[]
   for(let i=0;i<16;i++){
    const s=r*(i%2?.292:.693)
    pts.push([s*cos(i*PI/8),s*sin(i*PI/8)])
   }
   slab(face,col,pts,.012,.033)
   rod(face,col,V(0,0,.02),V(0,0,.039),r*.19,r*.117,10)
  }
 }
 struck(.358,.256,.368,.244,side>0?silver:gold)
 struck(.788,.356,-.335,.337,side>0?gold:silver)
 if(l>.78){
  struck(.598,.613,-l,.487,gold)
  box(p,slate,.555,.086,-l*side,.944,.17,.499)
 }
 bake(stack)
 for(const o of stack.children)if(o instanceof T.Mesh){
  o.material=new T.MeshStandardMaterial({color:o.material.color,metalness:.43,roughness:.35})
 }
}

function city(p:T.Group,style:string,y:number,trim:number,gold:number,n:number){
 const top=y-.08
 box(p,trim,.565,.083,0,.995,.166,.474)
 box(p,gold,.565,.176,0,.952,.029,.405)
 if(style==='cable'){
  // Aachen's peaked roof and white guy lines.
  for(const x of [.21,.91]){
   rod(p,trim,V(x,.15,0),V(x,y,0),.055,.025)
   for(let i=0;i<6;i++){
    const u=.19+i*.149
    rod(p,ivory,V(x,top,0),V(u,.51+.44*Math.abs(u-.56),0),.015,.015,6)
   }
   beam(p,trim,x,top,.56,.85,0,.074,.165)
   beam(p,gold,x,top+.032,.56,.882,0,.022,.187)
  }
  box(p,trim,.56,.344,0,.83,.34,.175)
 }else if(style==='alpine'){
  for(let j=-3;j<=3;j++)box(p,j%2?0x874626:0x9c5839,.56+j*.124,top*.403,0,.12,top*.64,.138)
  for(const j of [-1,1]){
   beam(p,ivory,.56+j*.394,.21,.56-j*.394,top*.68,.008,.061,.167)
   beam(p,trim,.56+j*.485,top*.69,.56,top,.002,.115,.33)
   beam(p,ivory,.56+j*.485,top*.69+.058,.56,top+.058,.002,.024,.342)
  }
  box(p,trim,.56,top*.68,0,.915,.1,.257)
  box(p,gold,.56,top*.83,0,.16,.16,.145).rotation.z=.785
 }else if(style==='iron'||style==='glass'){
  const paris=style==='glass',steel=paris?0x326761:trim
  for(const j of [-1,1]){
   const x=.56+j*.393
   box(p,steel,x,(top-.456)*.5,0,.088,top-.456,.161)
   for(const h of [.345,top-.46])box(p,gold,x,h,0,.114,.05,.202)
   for(let k=0;k<3;k++)beam(p,steel,.56,.253,.56+j*(.065+.123*k),top-.445,0,.032,.062)
  }
  vault(p,steel,.56,top-.456,.44,.466,0,.068,.161,n)
  if(paris){
   for(let i=0;i<9;i++){
    const a=i*PI/8
    beam(p,gold,.56,top-.456,.56+.397*cos(a),top-.456+.415*sin(a),0,.026,.07)
   }
   box(p,steel,.56,top-.453,0,.77,.061,.171)
  }else{
   for(const [x,h] of [[.56,top-.221],[.399,top-.46],[.721,top-.46]])mesh(p,new T.TorusGeometry(.144,.033,6,n),steel,x,h,0)
   box(p,gold,.56,top-.39,0,.133,.133,.099).rotation.z=.785
  }
 }else if(style==='villa'||style==='royal'){
  const rome=style==='villa',ty=top-.389
  for(const j of [-1,1]){
   const x=.56+j*.338
   box(p,rome?stone:0x8d4839,x,ty*.5,0,.175,ty,.27)
   for(const a of [.23,ty-.07])box(p,ivory,x,a,0,.232,.11,.345)
   if(!rome)for(let k=0;k<7;k++)box(p,stone,x,.34+k*.105,0,.178,.011,.275)
   if(rome)for(let k=-1;k<=1;k++)box(p,ivory,x+k*.051,ty*.5+.085,0,.029,ty-.37,.299)
  }
  if(rome){
   vault(p,stone,.56,ty-.044,.429,.437,0,.165,.28,n)
   for(let i=0;i<=8;i++){
    const a=i*PI/8
    beam(p,ivory,.56+.274*cos(a),ty-.044+.274*sin(a),.56+.425*cos(a),ty-.044+.425*sin(a),0,.022,.291)
   }
   box(p,ivory,.56,top-.095,0,.123,.236,.354)
  }else{
   slab(p,0x934d3b,[[.12,ty],[.56,top],[1,ty]],0,.224)
   for(const j of [-1,1])beam(p,ivory,.56,top,.56+j*.46,ty,0,.076,.33)
   box(p,ivory,.56,ty,0,.967,.098,.34)
   box(p,gold,.56,ty+.144,0,.128,.128,.24).rotation.z=.785
   for(let k=-3;k<=3;k++)box(p,trim,.56+k*.069,ty*.5,0,.037,ty,.094)
  }
 }else if(style==='harbour'){
  rod(p,slate,V(.481,.24,0),V(.481,y,0),.034,.017)
  slab(p,ivory,[[.525,.527],[1.031,.527],[.92,top*.62],[.525,top]],0,.115)
  slab(p,trim,[[.086,.527],[.435,.527],[.435,top*.9]],0,.114)
  slab(p,trim,[[.087,.434],[1.049,.434],[.868,.205],[.307,.205]],0,.282)
  for(const j of [-1,1])for(let i=0;i<3;i++)box(p,trim,.648,.614+i*.104,j*.062,.231,.048,.02)
 }else if(style==='crescent'){
  for(let i=0;i<4;i++){
   const x=.56+(i-1.5)*.218
   beam(p,trim,x,.174,.56,top,0,.043,.089)
  }
  for(const j of [-1,1]){
   beam(p,gold,.56,top,.56+j*.431,top*.553,0,.095,.158)
   beam(p,gold,.56,.22,.56+j*.431,top*.553,0,.095,.158)
  }
  box(p,ivory,.56,top*.553,0,.398,.398,.151).rotation.z=.785
  box(p,trim,.56,top*.553,0,.226,.226,.183).rotation.z=.785
 }else if(style==='hall'){
  for(const j of [-1,1]){
   const x=.56+.347*j
   for(const a of [-1,1])box(p,trim,x+a*.089,top*.5,0,.046,top,.17)
   for(let i=0;i<6;i++)beam(p,ivory,x+(-1)**i*.089,.19+(top-.19)*i/6,x-(-1)**i*.089,.19+(top-.19)*(i+1)/6,0,.027,.122)
  }
  for(const h of [.28,top-.067])box(p,trim,.56,h,0,.91,.104,.215)
  box(p,gold,.56,top*.56,0,.548,.693,.146)
  for(const j of [0,1])box(p,ivory,.56,top*.56,0,.113,.389,.174+j*.002).rotation.z=j*PI/2
 }
}

export function decorateWing(local:T.Group,p:T.Group,c:Course,g:Gate,side:number,y:number,low:boolean){
 const style=wingStyle(c,g)
 if(!style)return
 const w=g.w/2,wing=group(p,w*side)
 wing.rotation.y=side<0?PI:0
 const n=low?10:24,stop=stops[c.circuit?.site??0]
 if(style==='anthemion')anthemion(wing,y,g.l,side,low)
 else if(style==='aqueduct')aqueductWing(wing,low)
 else if(style==='pergola')pergola(wing,y,g.l,side,low)
 else if(style==='island')island(wing,y,low)
 else if(style==='caique')caique(wing,y,low)
 else if(style==='courtyard')courtyard(wing,y,side,low)
 else if(style==='span')span(wing,y,g.l,side,low)
 else if(style==='meander')meander(wing,y,g.l,side,low)
 else if(style==='pegasus')pegasus(wing,y,low)
 else if(style==='ionic')volute(wing,y,n)
 else if(style==='athens')wave(wing,y,n)
 else if(style==='drachma')coins(wing,local,w,y,g.l,side,low)
 else if(style==='lattice'){
  tower(wing,y)
  if(!c.circuit?.site&&g.h>=1.1){
   // The tower disappears into the baked fence. Record the foot
   // in the surviving batch, including the left tower's half turn.
   const foot=myrtle(wing,y,side,low,3*g.num+g.part)
   wing.updateMatrix()
   const bases:T.Vector3[]=p.userData.planters??=[]
   bases.push(foot.applyMatrix4(wing.matrix))
  }
 }
 else city(wing,style,y,stop.trim,stop.gold,n)
}

// A carved wave with a returning tip. Extrude a single profile so both
// faces and the edge catch the sun. The moulding follows the same path.
function breaker(p:T.Group,x:number,y:number,width:number,height:number,dir:number,high:boolean,low:boolean){
 const curve=new T.CurvePath<T.Vector2>()
 const v=(u:number,h:number)=>new T.Vector2(x+dir*width*u,y+height*h)
 curve.add(new T.CubicBezierCurve(v(-.46,0),v(-.18,.03),v(-.32,.83),v(.065,.83)))
 curve.add(new T.CubicBezierCurve(v(.065,.83),v(.445,.83),v(.445,.25),v(.117,.28)))
 curve.add(new T.CubicBezierCurve(v(.117,.28),v(-.08,.30),v(-.018,.57),v(.116,.55)))
 const steps=low?13:24,path=curve.getSpacedPoints(steps)
 const outline=(scale:number)=>{
  const a:number[][]=[],b:number[][]=[]
  for(let j=0;j<=steps;j++){
   const centre=path[j],t=path[Math.min(j+1,steps)].clone().sub(path[Math.max(0,j-1)]).normalize()
   const r=scale*height*(.139-.082*j/steps)
   a.push([centre.x-r*t.y,centre.y+r*t.x])
   b.push([centre.x+r*t.y,centre.y-r*t.x])
  }
  return [...a,...b.reverse()]
 }
 slab(p,high?0xffc568:0x123988,outline(1),.118,.103)
 const inlay=outline(high?.61:.76)
 for(const side of [-1,1])slab(p,high?cobalt:0x2469c2,inlay,.118+.060*side,.02)
}

function wavePanel(p:T.Group,g:Gate,level:number,low:boolean){
 // The first panel hangs below the lower pole. The second is a deeper
 // blue ground line with the waves turned back towards the centre.
 const high=g.part===1
 const w=g.w-.042,tiles=Math.round(w/(high?.43:.60)),pitch=w/tiles
 const base=high?level-.698:.086
 const height=high?.246:Math.min(.483,level-.565)
 const panel=group(p)
 panel.name=high?'Hanging wave':'Ground wave'
 box(panel,cobalt,0,base,.118,w,high?.055:.119,.162)
 box(panel,high?amber:0x428eda,0,base+.016,.118,w,.027,.176)
 for(let i=0;i<tiles;i++){
  const dir=high?1:i<tiles/2?1:-1
  breaker(panel,(i+.5-tiles/2)*pitch,base+.02,pitch,height,dir,high,low)
 }
 for(const side of [-1,1]){
  const x=side*(w/2-.047)
  if(high){
   // Catch the panel at both ends on the fixed standards. The falling
   // top rail moves away from these brackets towards negative Z.
   box(panel,cobalt,x,base+.118,.118,.06,.252,.099)
   box(panel,0x2455a1,x+.057*side,base+.201,.123,.138,.069,.098)
   box(panel,0x8696a4,x+.132*side,base+.201,.089,.088,.095,.071)
  }else box(panel,cobalt,x,.04,.118,.129,.078,.214)
 }
}

export function filler(p:T.Group,g:Gate,style:string,low=false){
 const level=g.h-(g.l?.11:0)
 if(style==='caique')planks(p,g.w,level)
 if(style==='courtyard')blueGate(p,g.w,level)
 if(style==='meander')meanderPanel(p,g.w,level)
 if(style==='ionic'&&level>.9&&(g.part===1||g.part===2))wavePanel(p,g,level,low)
 else if(style==='ionic'&&level>.9){
  const w=g.w-.05,count=Math.round(w/.435),dx=w/count
  box(p,cobalt,0,level-.641,.088,w,.054,.114)
  for(let i=0;i<count;i++){
   const x=(i+.5-count*.5)*dx
   vault(p,cobalt,x,level-.62,dx*.49,.189,.088,.084,.097,10)
   for(const side of [-1,1])vault(p,amber,x,level-.62,dx*.424,.161,.088+.053*side,.03,.014,10)
  }
 }
 if(style==='lattice'||(style==='athens'&&level>.9)){
  for(const a of [-1,1])box(p,slate,a*(g.w*.5-.025),level-.554,.086,.18,.047,.107)
 }
 if(style==='lattice'){
  fret(p,0,level-.554,g.w-.18,.18,Math.round(g.w/.168),.08)
 }else if(style==='athens'&&level>.9){
  box(p,blue,0,level-.558,.088,g.w-.14,.214,.113)
  for(const s of [-1,1])for(let i=0;i<32;i++){
   const dx=(g.w-.19)/32,x=-16*dx+i*dx
   const wave=(a:number)=>level-.56+.062*sin(a*PI/8)
   beam(p,sea,x,wave(i),x+dx,wave(i+1),.088+.065*s,.032,.034)
  }
 }
}

// The hoist stays between the two clips. The centre bellies out and
// the free corners turn at different points along a diagonal fold.
export function marker(p:T.Group,x:number,y:number,side:number){
 const red=side>0,n=6,w=red?.396:.332
 const dye=new T.Color(red?0xfa2c24:0xfffdf4),phase=.39*side+.43*sin(5*x+17*y)
 const pos:number[]=[],rgb:number[]=[],idx:number[]=[]
 for(const face of [-1,1]){
  for(let i=0;i<=n;i++){
   const k=pos.length/3,t=i/n,span=red?1-t:1,swell=sin(PI*t)
   const mid=y+.17-.023*t*t+(.012*swell+.004*t)*sin(7.7*t+phase)
   for(let j=0;j<(span?3:1);j++){
    const v=(1-j)*span,fold=sin(8.5*t+phase-.82*v)
    const z=(.023*swell+.016*t)*fold+.014*t*(1+v)+.012*swell*(1-v*v)
    pos.push(x+side*t*(w+.011*v),mid+.112*v,z)
    // Keep the folds readable under the stand roof. Each side catches
    // diffuse light on its own ridges. The double thickness at the clips
    // is darker and less translucent than the loose cloth.
    const ridge=.5+.5*face*fold
    const gain=i?.73+.49*ridge+.064*v:.61
    const sheen=red&&i?.038*ridge*ridge:0
    rgb.push(dye.r*gain,dye.g*gain+sheen,dye.b*gain+sheen)
   }
   if(i)for(let j=0;j<2;j++){
    const a=k-3+j,b=span?k+j:k
    const tri=[a,a+1,b]
    if(span)tri.push(b,a+1,b+1)
    idx.push(...(face*side===1?tri:tri.reverse()))
   }
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geometry.userData.preserveTint=true
 geometry.setIndex(idx);geometry.computeVertexNormals()
 mesh(p,geometry,0xffffff)
 // Spend the segments saved on the small clips on the centre fold.
 for(const v of [.065,.277])rod(p,slate,V(x,y+v-.01,0),V(x,y+v+.01,0),.04,.04,5)
 rod(p,ivory,V(x,y+.291,0),V(x,y+.335,0),.041,.019,7)
}
