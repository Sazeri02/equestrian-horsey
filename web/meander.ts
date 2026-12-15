import * as T from 'three'
import {box,group,material} from './mesh'

// Open joinery. The second screen turns ninety degrees to the first.
// For a spread, the two returns extend to the landing standard.
const paint=[[0x1165bf,0x408be0,0x0c4699],[0xa2c42a,0xc1d951,0x71941f]]
export const colour=(side:number)=>paint[side<0?0:1][0]
// A milled edge catches a narrow line of light under the grandstand.
// Reuse the profile along each straight section and keep square ends.
function timber(p:T.Group,low:boolean,col:number,x:number,y:number,z:number,w:number,h:number,d:number){
 if(low)return box(p,col,x,y,z,w,h,d)
 const tall=h>w
 const a=(tall?w:h)/2,b=d/2,r=.007
 const length=tall?h:w
 const profile=new T.Shape([
  [-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]
 ].map(([s,t])=>new T.Vector2(s,t)))
 const g=new T.ExtrudeGeometry(profile,{depth:length,bevelEnabled:false,steps:1})
 g.translate(0,0,-length/2)
 g.rotateX(-Math.PI/2)
 if(!tall)g.rotateZ(Math.PI/2)
 const part=new T.Mesh(g,material(col))
 part.position.set(x,y,z)
 p.add(part)
 return part
}
function screen(p:T.Group,w:number,h:number,side:number,low:boolean,alternate:boolean){
 const [base,lip,deep]=paint[side<0?0:1]
 const dx=(w-.078)/5,dy=(h-.11)/10
 function bar(x:number,y:number,a:number,b:number){
  const vertical=x===a
  const length=vertical?dy*Math.abs(y-b):dx*Math.abs(x-a)
  timber(p,low,base,(x+a)*.5*dx,.055+(y+b)*.5*dy,vertical?.001:0,
   vertical?.052:length+.014,vertical?length+.009:.053,vertical?.09:.087)
 }
 for(const i of [0,5])timber(p,low,base,i*dx,h*.5,0,.078,h,.111)
 for(const i of [.055,h-.055])timber(p,low,base,2.5*dx,i,0,w,.101,.122)
 if(!low){
  for(const x of [0,5*dx])for(const y of [.121,h-.121]){
   for(const s of [-1,1])box(p,deep,x,y,s*.057,.021,.021,.007)
  }
 }
 // Alternate the two turns so the pattern still reads through the return.
 for(let j=0;j<2;j++){
  const flip=j===Number(alternate)
  const knots=[[0,2],[2,2],[2,1],[4,1],[4,3],[3,3],[3,4],[1,4],[1,3],[0,3]]
  const across=(x:number)=>flip?5-x:x
  for(let i=1;i<knots.length;i++){
   const [x,y]=knots[i-1],[a,b]=knots[i]
   bar(across(x),y+j*5,across(a),b+j*5)
  }
  bar(across(1),j*5,across(1),j*5+2)
  bar(across(4),j*5+3,across(4),j*5+5)
 }
 bar(0,5,5,5)
 if(!low)for(const face of [-1,1]){
  for(const i of [0,5])box(p,lip,i*dx,h*.5,.058*face,.018,h-.14,.009)
  box(p,deep,2.5*dx,.06,.063*face,w-.03,.03,.009)
  box(p,lip,2.5*dx,h-.025,.063*face,w,.018,.009)
 }
}
export function meander(p:T.Group,h:number,spread:number,side:number,low:boolean){
 const extent=Math.max(.95,spread+.14)
 const y=h-.103
 const front=group(p,.283,0,.047*side)
 screen(front,.917,y,side,low,false)
 const end=group(p,1.122,0,-.037*side)
 end.rotation.y=side*Math.PI/2
 screen(end,extent-.066,y,side,low,true)
 // Tie the return to the upright across the landing end.
 const c=colour(side)
 for(const z of [0,-side*(extent-.144)])box(p,c,.69,.043,z,.917,.086,.16)
 const back=-side*(extent-.144)
 timber(p,low,c,.69,y-.053,back,.917,.087,.095)
 timber(p,low,c,.283,y*.5,back,.079,y,.1)
 box(p,c,.283,.043,-.46*side*extent,.102,.085,extent)
}
export function meanderPanel(p:T.Group,w:number,h:number){
 const y=h-.655
 for(const side of [-1,1]){
  const paint=colour(side)
  for(const rise of [-.177,0,.177])box(p,paint,side*w*.248,y+rise,.104,w*.496,.045,.084)
  for(let i=0;i<8;i++){
   const x=side*(i+.5)*w*.062
   box(p,paint,x,y+(i%2?-.09:.09),.104,.048,.164,.083)
  }
 }
}
