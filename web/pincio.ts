// Piazza di Siena. The arcade is built bay by bay in the local X/Y
// plane. Positive Z faces the track, the villa sits behind the loggia.
import * as T from 'three'
import {group,mesh,box,V,rod,rand} from './mesh'
import {pane} from './glazing'
const {PI,sin,cos}=Math
const tufa=0xd4bc94,cream=0xede1c9,marble=0xe7d4af,sand=0xbfaa87,cut=0x967e5c
const ochre=0xd69050,tile=0xaf5434,oxide=0x80422c,green=0x254738,shade=0x152824
const spring=11.08,radius=3.75

// Cut stone, stepped mouldings and a projecting keystone. Each block
// runs through the full depth of the soffit. Recess the mortar in the
// joints without leaving holes for sky light to pass through.
function vault(){
 const p:number[]=[],tint:number[]=[]
 const dye=new T.Color()
 function quad(a:T.Vector3,b:T.Vector3,c:T.Vector3,d:T.Vector3,col:number,gain=1){
  dye.setHex(col).multiplyScalar(gain)
  for(const v of [a,b,c,c,d,a]){
   p.push(v.x,v.y,v.z)
   tint.push(dye.r,dye.g,dye.b)
  }
 }
 const n=23,random=rand(3297)
 let last:number[][]=[]
 for(let i=0;i<n;i++){
  const a=i*PI/n,b=(i+1)*PI/n,mid=i===(n-1)/2
  const lift=mid?.177:0
  const shade=.883+.154*random()
  function q(r:number,t:number,z:number){
   return V(r*cos(t),spring+r*sin(t),z)
  }
  // March outwards, from the back of the soffit up to the outer lip.
  const profile=[
   [3.18-lift,-.87,tufa],[3.18-lift,.796+lift,sand],
   [3.112-lift,.801+lift,cream],[3.112-lift,.938+lift,cream],
   [3.218-lift,.941+lift,cream],[3.269-lift,.837+lift,cut],
   [3.634,.841+lift,marble],[3.669,.897+lift,cream],
   [3.743,.897+lift,cream],[3.75,.738,sand]
  ]
  for(let j=1;j<profile.length;j++){
   const [r,z]=profile[j-1],[s,w,col]=profile[j]
   const l=a+(i?.002:0),u=b-(i<n-1?.002:0)
   quad(q(r,l,z),q(s,l,w),q(s,u,w),q(r,u,z),col,shade)
   // The bed between two blocks. The small return at the edge of
   // the keystone is visible along the arcade.
   if(i>0){
    const [x,h]=last[j-1],[y,k]=last[j]
    quad(q(x,a-.002,h),q(y,a-.002,k),q(s,l,w),q(r,l,z),cut,.79)
   }
  }
  last=profile
  quad(q(3.75,a,-.87),q(3.18-lift,a,-.87),q(3.18-lift,b,-.87),q(3.75,b,-.87),tufa)
  // Fill the spandrel all the way to the horizontal string course.
  const A=q(radius,a,.738),B=q(radius,b,.738)
  const top=(v:T.Vector3)=>V(v.x,15.13,v.z)
  quad(A,top(A),top(B),B,tufa)
  const C=q(radius,b,-.87),D=q(radius,a,-.87)
  quad(C,top(C),top(D),D,tufa)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 geo.userData.preserveTint=true
 geo.computeVertexNormals()
 return geo
}

// A stone urn with a return around its open mouth and a narrow neck.
function urn(){
 return new T.LatheGeometry([
  [.31,0],[.31,.115],[.181,.17],[.16,.278],[.333,.338],
  [.538,.588],[.571,.754],[.493,.885],[.584,.971],[.584,1.047],
  [.42,1.047],[.412,.961],[.389,.792],[.034,.562]
 ].map(([r,h])=>new T.Vector2(r,h)),12)
}
function arcade(g:T.Group,w:number){
 const stones=vault(),vase=urn(),count=Math.round(w/radius)
 const rail=group(g,0,0,-18)
 rail.name='Pincio arcade'
 // Give both ends of the walk a full pier. On the old count the last
 // arch of each wall ended in the air over the corner of the stands.
 for(let j=0;j<=count;j++){
  const x=j*7.5-w,end=j===0||j===count
  const width=end?1.584:1.247
  if(end)box(rail,tufa,x+(j?.381:-.381),13.104,-.066,.774,4.052,1.612)
  box(rail,sand,x,5.386,0,width,10.772,1.742).name='Travertine pier'
  for(let i=0;i<9;i++){
   const y=6.37+i*.48
   box(rail,i%3?tufa:marble,x,y,.828,width+.009,.461,.215)
  }
  for(const [y,h,d,c] of [[10.372,.173,.091,cut],[10.524,.196,.229,cream],[10.708,.197,.329,marble],
   [10.833,.107,.444,sand],[10.98,.203,.64,cream]]){
   box(rail,c,x,y,0,width+d,h,1.74+d)
  }
  if(j<count){
   const bay=mesh(rail,stones,tufa,x+radius,0,0)
   bay.name='Vault'
  }
  if(end||j%2===0){
   box(rail,marble,x,15.811,0,1.214,.464,1.426)
   box(rail,cream,x,16.056,0,1.34,.158,1.55)
   mesh(rail,vase,tufa,x,16.135,0)
  }
 }
 for(const [h,t,d,c] of [[15.142,.136,1.95,sand],[15.298,.194,2.16,marble],
  [15.443,.126,2.33,cut],[15.577,.237,2.48,cream]]){
  box(rail,c,0,h,0,2*w+1.97,t,d)
 }
}

function roof(g:T.Group,w:number,y:number,depth:number,ridge:number){
 const slope=ridge/depth
 // Four clay pitches and raised hip tiles. Each course is stepped
 // out beyond the one below it to cast a small shadow at sunset.
 const colours=[tile,0xad5538,0x9f4b32,0xb15a41]
 const rows=Math.ceil(depth/.42)
 for(let j=0;j<rows;j++){
  const d=(j+.5)*depth/rows
  for(const k of [-1,1]){
   const h=y+d*slope
   const width=depth/rows*Math.hypot(1,slope)+.088
   box(g,colours[(j+1)%4],0,h,k*(depth-d),2*(w-d),.154,width).rotation.x=k*Math.atan(slope)
   box(g,colours[j%4],k*(w-d),h,0,width,.152,2*(depth-d)).rotation.z=-k*Math.atan(slope)
  }
 }
 for(const a of [-1,1])for(const b of [-1,1]){
  rod(g,0xb25b38,V(a*w,y+.055,b*depth),V(a*(w-depth),y+ridge+.052,0),.201,.148,8)
 }
 rod(g,oxide,V(depth-w,y+ridge+.046,0),V(w-depth,y+ridge+.046,0),.186,.186,8)
}

function shutter(g:T.Group,x:number,y:number,h:number,d:number,closed:boolean){
 const window=group(g,x,y,d)
 box(window,shade,0,0,.024,1.656,h+.106,.117)
 pane(window,0x364954,0,0,.115,1.411,h-.128,.08)
 for(const k of [-1,1]){
  box(window,cream,.792*k,0,.181,.126,h+.14,.284)
  const leaf=group(window,k*.807,0,.264)
  leaf.rotation.y=-k*(closed?PI-.12:.047+.23*(.51+.49*cos(x+y)))
  box(leaf,green,k*.37,0,0,.728,h,.115)
  if(closed){
   // When the leaf folds in, its inner face is toward the ring.
   box(leaf,shade,k*.37,0,-.072,.578,h-.266,.063)
  }
  const s=closed?-1:1
  for(let j=-3;j<=3;j++)box(leaf,0x45644c,k*.37,h*j*.12,s*.104,.592,h*.066,.054).rotation.x=s*.19
  for(const j of [-1,1])box(leaf,shade,k*.37,h*j*.42,s*.089,.664,.069,.083)
 }
 box(window,tufa,0,0,.191,.067,h,.067)
 box(window,tufa,0,h*.189,.19,1.57,.075,.065)
 for(const [j,c,a] of [[1,marble,.17],[-1,cream,.195]]){
  box(window,c,0,(h*.5+.11)*j,.177,1.986,a,.51)
 }
 box(window,sand,0,h*.5+.232,.173,2.133,.102,.59)
 box(window,cream,0,h*.5+.359,.167,2.259,.15,.668)
}

function fanlight(g:T.Group,x:number,z:number){
 const recess=group(g,x,0,z)
 box(recess,green,0,2.724,.081,1.977,5.445,.233)
 pane(recess,0x242f34,0,4.243,.217,1.819,2.422,.09)
 for(const k of [-1,1]){
  box(recess,sand,k*1.064,2.752,.147,.204,5.498,.346)
  box(recess,marble,k*1.064,5.491,.182,.368,.214,.46)
 }
 box(recess,green,0,4.217,.306,.065,2.419,.079)
 box(recess,tufa,0,5.49,.288,1.947,.127,.27)
 box(recess,green,0,4.473,.303,1.854,.071,.085)
 const base=V(0,5.539,.142)
 rod(recess,shade,base,V(0,5.539,.178),1,1,24)
 for(let i=0;i<12;i++){
  const angle=(i+.5)*PI/12
  box(recess,i%2?tufa:marble,cos(angle)*1.081,5.539+sin(angle)*1.081,.17,.208,.28,.347).rotation.z=angle
  if(i%2)rod(recess,0x998d72,V(0,5.532,.19),V(.986*cos(angle),5.532+.986*sin(angle),.19),.026,.026,5)
 }
 box(recess,cream,0,6.596,.183,.288,.449,.398)
}

function villa(g:T.Group,w:number,side:number){
 const plaster=group(g,0,0,-23.32)
 const rng=rand(6876+side*91)
 const bays=2*w/7.5
 box(plaster,ochre,0,9.068,-4.086,2*w,18.136,8.16)
 box(plaster,0xc27e4b,0,4.051,-.112,2*w,8.102,.394)
 for(const [y,h,c,z] of [[7.58,.429,marble,.58],[11.78,.183,tufa,.531],[15.371,.314,marble,.668],
  [17.603,.221,sand,.618],[17.829,.29,cream,.831],[18.066,.172,marble,1.09]]){
  box(plaster,c,0,y,0,2*w+.38,h,z)
 }
 for(let i=0;i<bays;i++){
  const x=(i+.5)*7.5-w
  if(i!==0&&i!==bays-1)for(const k of [-1,1]){
   shutter(plaster,x+k*1.747,9.432,2.491,0,rng()<.143)
   shutter(plaster,x+k*1.747,13.313,2.122,0,rng()<.136)
  }
  if(side===2&&i!==0&&i!==bays-1)fanlight(plaster,x,.142)
  const axis=x-3.75
  box(plaster,tufa,axis,12.147,.117,.678,10.877,.443)
  box(plaster,marble,axis,17.46,.152,.942,.232,.63)
  if(i===0||i===bays-1)continue
  pane(plaster,green,x,16.481,.117,1.629,1.046,.153)
  for(const j of [-1,0,1])box(plaster,tufa,x+.805*j,16.481,.274,.089,1.093,.15)
  for(const j of [-1,1])box(plaster,cream,x,16.481+j*.56,.236,1.79,.114,.227)
 }
 roof(group(plaster,0,0,-4.038),w+.628,18.202,4.75,1.866)
 for(const k of [-1,1]){
  const block=group(plaster,k*(w-4.01),0,1.092)
  box(block,0xd7a464,0,10.42,-4.887,8.182,20.84,9.774)
  for(const hand of [-1,1])for(let j=0;j<28;j++){
   const width=j%2?.56:.836
   box(block,j%2?tufa:marble,hand*(4.167-width/2),.397+j*.734,.091,width,.709,.277)
  }
  for(const x of [-2.412,0,2.412]){
   fanlight(block,x,0)
   for(const y of [9.152,13.244,18.903]){
    pane(block,0x45413a,x,y,.11,1.46,2.17,.167)
    for(const s of [-1,1])box(block,marble,x+s*.794,y,.183,.145,2.361,.339)
    box(block,cream,x,y+1.2,.24,1.88,.178,.522)
    box(block,sand,x,y-1.148,.21,1.876,.198,.41)
    box(block,tufa,x,y,.278,.083,2.169,.075)
   }
  }
  for(const y of [7.65,11.71,15.4,17.297,20.56,20.913])
   box(block,marble,0,y,-4.856,8.88,.226,10.683)
  roof(group(block,0,0,-4.872),5.308,21.071,5.233,2.632)
 }
}

export function pincio(g:T.Group,w:number,long:boolean,side:number){
 arcade(g,w)
 if(!long)villa(g,w,side)
}
