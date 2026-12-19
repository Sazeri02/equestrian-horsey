import {glazing,pane} from './glazing'
import {pressLip} from './arena-light'
import * as T from 'three'
import {stops} from '../content/circuit'
import {V,group,box,bake,rod,oval,rand,hoop,mesh} from './mesh'
const {sin,cos,PI,abs}=Math
const ivory=0xede9d9,stone=0xc5bba3,ink=0x222e36,windowBlue=0x365161,pearl=0xf8f7ed

// Spans use local x along the rail and negative z away from the track.
function span(g:T.Object3D,col:number,x:number,y:number,u:number,v:number,z:number,t:number,depth:number){
 box(g,col,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+.03,t,depth).rotation.z=Math.atan2(v-y,u-x)
}
function arch(g:T.Object3D,col:number,x:number,y:number,z:number,w:number,h:number,t:number,d:number,n=10){
 for(let i=0;i<n;i++){
  const a=i*PI/n,b=(i+1)*PI/n
  span(g,col,x+w*cos(a),y+h*sin(a),x+w*cos(b),y+h*sin(b),z,t,d)
 }
}
function gallery(g:T.Object3D,w:number,height:number,col:number,trim:number,levels=2){
 const n=Math.floor(w/3),pitch=2*w/n
 box(g,col,0,height/2,-26,w*2,height,8)
 const sill=height-3.7*levels
 if(sill>4){
  box(g,ink,0,sill*.5,-21.96,2*w,sill,.25)
  box(g,trim,0,sill-.47,-21.62,2*w,.94,.58)
  for(let i=0;i<n;i++){
   const x=(i+.5)*pitch-w
   pane(g,i%2?0x27333c:0x374854,x,sill*.5,-21.77,pitch-.21,sill-1.94,.17)
   box(g,col,x-pitch*.5,.5*sill,-21.4,.55,sill,.98)
   box(g,stone,x,sill*.59,-21.6,pitch-.29,.15,.26)
   for(const j of [-1,1])box(g,stone,x+j*pitch*.21,sill*.5,-21.58,.092,sill-1.91,.17)
  }
 }
 for(let k=0;k<levels;k++){
  const y=height-2-k*3.7
  box(g,trim,0,y-1.54,-21.76,w*2+.45,.32,.81)
  for(let i=0;i<n;i++){
   const x=(i+.5)*pitch-w
   box(g,ink,x,y,-21.94,3.72,2.95,.19)
   pane(g,i%3?windowBlue:0x557180,x,y+.33,-21.81,3.52,2.04,.11)
   for(const j of [-1,0,1])box(g,ivory,x+j*1.78,y,-21.69,.091,2.85,.12)
   box(g,ivory,x,y+.42,-21.67,3.68,.103,.13)
  }
 }
 box(g,ivory,0,height,-21.65,2*w+.64,.48,1.22)
}
function palms(st:T.Group,w:number){
 for(const x of [-w+3,-w+6.2,w-3,w-6.2]){
  const p=group(st,x,0,-.99),h=abs(x)>w-4?2.41:1.87
  rod(p,ivory,V(),V(0,.48),.54,.66,14)
  rod(p,0x3d592c,V(0,.46),V(0,.68),.65,.48,12)
  rod(p,0x745338,V(0,.49),V(0,h),.143,.092,9)
  for(let i=0;i<17;i++){
   const a=i*2.4,k=i%4,frond=group(p,0,h,0)
   frond.rotation.y=a;frond.rotation.z=k*.24-.16
   rod(frond,i%2?0x37562b:0x618033,V(),V(.69,.36),.045,.125,5)
   rod(frond,k?0x48682b:0x2c5124,V(.69,.36),V(1.12,.07+k*.065),.129,.013,5)
  }
 }
}
// Two occupied levels on top of the east bank. The first row of legs
// starts behind the last row of seats at z=-15, then rakes over the crowd.
// The open long side has two short tiers divided by a central stair.
// The last riser meets the raised landing at the commentator's door.
function commentary(st:T.Group,x:number,night:boolean){
 const g=group(st,x,0,0),blue=0x1466a4,light=0x499ac9,steel=0xbecad4
 const floor=1.59+10*.386
 for(let j=0;j<20;j++){
  const y=1.59+j*.193,z=-3.79-j*.42
  if(j%2)box(g,0xb7b5ab,0,y-.102,z,1.93,.204,.42)
  box(g,0xd7d3c4,0,y+.012,z,1.93,.024,.42)
  box(g,0x35454f,0,y+.027,z+.164,1.94,.009,.076)
 }
 for(const side of [-1,1]){
  const u=.92*side
  for(let i=0;i<=10;i+=2){
   const y=1.59+i*.386,z=-3.69-i*.84
   rod(g,steel,V(u,y-.14,z),V(u,y+.98,z),.036,.036,6)
  }
  rod(g,pearl,V(u,2.57,-3.69),V(u,floor+.98,-12.09),.043,.043,8)
 }
 // Solid core behind the stairs. Set the glazing back in the fascia.
 box(g,blue,0,floor/2,-13.64,10.46,floor,3.12)
 box(g,0x1d3957,0,floor-.09,-13.69,10.48,.19,3.42)
 box(g,ivory,0,floor,-12.032,10.46,.12,.126)
 box(g,blue,0,floor+1.72,-14.14,9.92,3.44,2.41)
 box(g,0x133253,0,floor+2.07,-12.93,9.7,1.99,.2)
 for(const d of [-1,1]){
  pane(g,windowBlue,2.798*d,floor+2.02,-12.79,3.9,1.71,.114)
  box(g,light,2.84*d,floor+.68,-12.84,4.11,.9,.31)
  for(let i=0;i<4;i++){
   const u=d*(.832+i*1.305)
   box(g,steel,u,floor+2.02,-12.669,.061,1.814,.099)
   box(g,pearl,u,floor+.53,-12.131,.052,.91,.061)
  }
  box(g,ivory,d*2.8,floor+.996,-12.131,4.006,.053,.071)
  box(g,blue,d*4.91,floor+1.755,-12.95,.31,3.46,.94)
  box(g,steel,d*.639,floor+1.16,-12.68,.069,2.29,.057)
 }
 box(g,ink,0,floor+1.19,-12.766,1.32,2.29,.13)
 pane(g,windowBlue,0,floor+1.62,-12.689,1.17,1.31,.076)
 box(g,steel,.418,floor+1.076,-12.599,.23,.047,.084)
 box(g,ink,0,floor+3.18,-13.65,10.09,.19,3.77)
 box(g,pearl,0,floor+3.33,-13.58,10.36,.18,3.98)
 box(g,blue,0,floor+3.431,-11.595,10.38,.35,.14)
 box(g,0x8ec8e0,0,floor+3.635,-11.595,10.39,.058,.146)
 for(const u of [-3.91,-1.86,1.86,3.91])
  box(g,night?0xffce7b:0xaeb7b9,u,floor+3.066,-12.06,1.06,.053,.26)
}

// Draped over the upper rail. A few deep vertical folds interrupt
// the straight balcony edge. The colours share the architecture batch.
function drape(g:T.Group,x:number,y:number,stripes:number[],vertical=false){
 const points:number[]=[],indices:number[]=[],colors:number[]=[]
 const bands=stripes.length
 for(let b=0;b<bands;b++){
  const cols=vertical?5:15,rows=vertical?5:2
  const dye=new T.Color(stripes[b])
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=vertical?(i/cols+b)/bands:i/cols
   const v=vertical?j/rows:(j/rows+b)/bands
   const fold=sin(31*u+.7*v+x)+.6*cos(18*u-2*v)
   const depth=.076*fold*(.21+v)
   const k=points.length/3
   points.push(x+2.84*(u-.5),y-1.72*v-.12*sin(PI*u)+.045*v*fold,-15.52+depth-.17*v)
   dye.clone().multiplyScalar(.86+.089*fold).toArray(colors,colors.length)
   if(j&&i)indices.push(k-cols-2,k-1,k,k,k-cols-1,k-cols-2)
  }
 }
 const cloth=new T.BufferGeometry()
 cloth.setAttribute('position',new T.Float32BufferAttribute(points,3))
 cloth.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 cloth.setIndex(indices);cloth.computeVertexNormals()
 cloth.userData.preserveTint=true
 mesh(g,cloth,pearl)
 for(const end of [-1,1])box(g,ink,x+end*1.35,y,-15.805,.065,.084,.63)
}

function pavilion(st:T.Group){
 const g=group(st,pressLip.centre,0,0)
 const w=28
 const guests=rand(97771)
 const blue=0x2662b1,red=0xd82f33
 drape(g,-26,12.25,[red,pearl,blue])
 drape(g,-18,12.25,[0x19975c,pearl,red],true)
 drape(g,14,12.25,[blue,pearl,red],true)
 drape(g,22,12.25,[ink,red,0xffc540])
 box(g,0x2b3a48,0,10.8,-24.8,2*w,8.6,6)
 for(const floor of [7.1,11.18]){
  box(g,0x455768,0,floor-.17,-19.12,56.6,.36,6.29)
  box(g,pearl,0,floor-.1,-15.96,56.68,.37,.19)
  box(g,0x819aa9,0,floor+.43,-16.03,56.6,.93,.12)
  box(g,pearl,0,floor+.96,-15.97,56.6,.081,.11)
  box(g,ink,0,floor-.325,-15.92,56.63,.103,.27)
  box(g,pearl,0,floor+.86,-15.85,56.6,.059,.15)
  for(let i=-w;i<=w;i+=2)box(g,ivory,i,floor+.5,-15.91,.069,.96,.12)
  for(let i=0;i<14;i++){
   const x=-w+2+i*4
   pane(g,i%3?0x557385:0x3d5261,x,floor+1.7,-21.69,3.85,3.12,.19)
   box(g,ivory,x,floor+2.48,-21.52,3.85,.073,.11)
   box(g,pearl,x,floor+1.69,-21.51,.082,3.14,.13)
   box(g,ivory,x-1.95,floor+1.99,-17.97,.28,4,.39)
   const panel=floor>9?i>2&&i<10:i%4===2
   if(panel){
    box(g,pearl,x,floor+.43,-15.87,3.96,1.34,.15)
    box(g,0xb3ada2,x,floor-.137,-15.77,3.96,.055,.1)
    for(const j of [-1,1])box(g,ivory,x+j*1.51,floor+.44,-15.76,.075,1.29,.16)
   }
   // The canopy shades the deeper end of the commentary booths.
   box(g,0x707881,x,floor+3.47,-19.15,3.95,.22,5.12)
   box(g,pearl,x,floor+3.46,-16.52,3.95,.22,.23)
   if(i%3!==1)box(g,0xaca993,x,floor+2.86,-21.25,3.82,.43+guests()*.62,.15)
   // Press desks with dark monitor backs and individual support feet.
   box(g,0x786655,x,floor+.86,-17.16,3.56,.14,.83)
   for(const j of [-1,1]){
    if(guests()<.78){
     const u=x+j*.84+.32*guests()-.16
     const h=floor+1.05+guests()*.18
     const jacket=[0x2c495a,0xd1d9d9,0x8e463c,0x506f9a,pearl][Math.floor(5*guests())]
     const skin=[0xb57658,0xbd947a,0x84503d][Math.floor(3*guests())]
     rod(g,jacket,V(u,floor+.56,-17.94),V(u,h,-17.75),.214,.261,6)
     rod(g,skin,V(u,h+.022,-17.74),V(u,h+.319,-17.7),.098,.145,6)
     rod(g,guests()<.67?ink:0x825d39,V(u,h+.247,-17.72),V(u,h+.356,-17.72),.153,.109,6)
    }
    box(g,ink,x+j*1.42,floor+.41,-17.15,.09,.82,.62)
    box(g,0x283139,x+j*.87,floor+1.21,-17.13,.68,.5,.12).rotation.x=.16
   }
  }
 }
 box(g,pearl,0,16.63,-17.9,61,.26,17.6).rotation.x=-.078
 box(g,pearl,0,pressLip.height,-pressLip.setback,pressLip.span,pressLip.rise,pressLip.depth)
 box(g,0x606771,0,17.064,-9.21,61,.072,.31)
 for(let i=0;i<6;i++)box(g,ivory,0,16.95-.194*i,-9.83-i*2.48,61,.116,.126)
 for(let x=-28;x<=28;x+=4){
  // Wide raking piers, tapering to the roof trusses.
  if(x%8===4||x%8===-4){
   const pier=box(g,pearl,x,11.93,-14.07,.59,11.46,.49)
   pier.rotation.x=.436
   box(g,0xb3b3a9,x,11.48,-14.32,.71,.42,.61).rotation.x=.436
   box(g,ivory,x,16.701,-11.82,.86,.34,1.09)
  }
  rod(g,ivory,V(x,6.62,-16.5),V(x,17.05,-11.64),.186,.136,7)
  rod(g,ivory,V(x,14.82,-22),V(x,17.15,-9.22),.116,.092,6)
  box(g,ivory,x,16.36,-17.91,.18,.28,17.6).rotation.x=-.078
  for(let k=0;k<7;k++){
   const z=-22+k*1.82
   rod(g,0xa4a596,V(x,14.82+.332*k,z),V(x,16.16+.141*k,z+.89),.049,.049,5)
  }
 }
}

// Open ends of the collecting ring stay clear for both directions of entry.
// A stair on each flank leads up to the officials' glass-fronted booth.
function officials(st:T.Group,trim:number,gold:number){
 const g=group(st,0,0,-16)
 box(g,ink,0,3.52,-3,34,7.04,6)
 for(let i=-4;i<=4;i++){
  const x=i*3.71
  pane(g,i%3?windowBlue:0x496775,x,5.53,.04,3.6,2.71,.16)
  box(g,ivory,x,5.43,.17,.082,2.81,.1)
  box(g,ivory,x,6.32,.18,3.66,.064,.11)
  box(g,trim,x,3.54,.18,3.7,1.21,.29)
 }
 box(g,gold,0,3.02,.36,34.2,.26,.12)
 box(g,pearl,0,7.61,-1.91,36,.28,9.6).rotation.x=-.073
 box(g,pearl,0,7.92,2.86,36,.34,.17)
 for(let x=-16;x<=16;x+=4)rod(g,ivory,V(x,3,.4),V(x,7.83,2.66),.113,.086,6)
 for(const j of [-1,1]){
  for(let i=0;i<19;i++)box(g,stone,j*(17.11+i*.32),1.51-i*.079,-1.03,.33,3.02-i*.158,2.32)
  for(const z of [-2.17,.13]){
   span(g,ivory,j*17,3.88,j*23,.94,z,.072,.088)
   for(let i=0;i<7;i++)box(g,ivory,j*(17+i),3.42-i*.49,z,.074,.92,.08)
  }
 }
}
function winterGarden(root:T.Group,glass:boolean){
 const rib=glass?0x39615c:0x47505c,steps=24
 const ceiling=(x:number)=>glass?18+18*Math.sqrt(Math.max(0,1-(x/68)**2)):26
 const panes=group(root)
 for(let i=0;i<steps;i++){
  const x=68*cos(i*PI/steps),u=68*cos((i+1)*PI/steps)
  if(glass){
   // Tempered panes between the transverse beams. Each half-span
   // has its own frame and a small variation in transmission.
   const pitch=166/40
   for(let j=0;j<40;j++){
    const z=(j-19.5)*pitch
    const tone=[0xc7dedd,0xa1ced4,0xa5c4cd,0xbcd4cf,0xd6e7e6][(i*19+j*13+i*j*3)%5]
    span(panes,tone,x,ceiling(x),u,ceiling(u),z,.07,pitch-.035)
    if(j)span(root,rib,x,ceiling(x)-.097,u,ceiling(u)-.097,z-pitch/2,.086,.092)
   }
   for(const f of [.33,.67]){
    box(root,rib,x+(u-x)*f,ceiling(x)+(ceiling(u)-ceiling(x))*f-.075,0,.083,.132,166)
   }
  }
  else span(root,0x242737,x,26,u,26,0,.28,166)
  box(root,rib,x,ceiling(x)-.18,0,.24,.38,166)
 }
 for(let bridge=-10;bridge<=10;bridge++){
  const z=bridge*8.2
  for(let i=0;i<steps;i++){
   const x=68*cos(i*PI/steps),u=68*cos((i+1)*PI/steps),y=ceiling(x)-.41,v=ceiling(u)-.41
   span(root,rib,x,y,u,v,z,.39,.37)
   span(root,rib,x,y-1.67,u,v-1.67,z,.22,.25)
   span(root,rib,x,y-(i%2?0:1.67),u,v-(i%2?1.67:0),z,.14,.17)
  }
  if(!glass)for(const x of [-48,-24,0,24,48]){
   // Bridge hangers, protective rim and cable trays on each light bank.
   for(const j of [-1,1]){
    box(root,rib,x+j*5.61,23.72,z,.112,1.48,.121)
    box(root,ink,x,22.44,z+j*.832,13,.39,.09)
    box(root,0x6d7581,x,23.13,z+j*.76,13.18,.104,.147)
   }
   box(root,ink,x,22.85,z,13,.83,1.69)
   box(root,pearl,x,22.42,z,12.5,.21,1.43)
  }
 }
 for(const j of [-1,1]){
  box(root,glass?stone:ink,j*68,glass?9:13,0,1,glass?18:26,166)
  box(root,glass?stone:ink,0,glass?9:13,j*83,136,glass?18:26,1)
  if(glass){
   for(let x=-66;x<=66;x+=4){
    const h=ceiling(x)-18
    box(panes,ivory,x,18+h/2,j*83,4,h,.15)
    box(root,rib,x,18+h/2,j*82.8,.27,h,.33)
   }
   for(const r of [4,8,12])arch(root,rib,0,18,j*82.3,r,r,.29,.32)
   for(let i=-6;i<=6;i++)span(root,rib,0,18,12*sin(i*.25),18+12*cos(i*.25),j*82.32,.125,.24)
  }
 }
 if(glass){
  // Keep the glazing out of the opaque shell bake. Otherwise the
  // second merge strips the transparent material and blocks the sky.
  root.parent!.add(panes)
  panes.name='Vault glazing'
  bake(panes,true)
  const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.37,depthWrite:false})
  for(const child of panes.children)if(child instanceof T.Mesh){
   child.material=mat;child.castShadow=child.receiveShadow=false
  }

 }
}
function marina(st:T.Group,w:number,side:number){
 const r=rand(78+113*side)
 for(let x=-w;x<=w;x+=16){
  const levels=4+Math.floor(r()*8),h=levels*3.24
  const block=group(st,x,0,-44-r()*17)
  const stucco=[0xe9c7a1,0xc79875,0xe2d6c5,0xc8bca7][Math.floor(r()*4)]
  box(block,stucco,0,h/2,0,15,h,11)
  box(block,ivory,0,h+.18,0,15.62,.4,11.61)
  box(block,stone,-2,h+1,1,5,2,4)
  box(block,pearl,-2,h+2,1,5.4,.28,4.41)
  for(let i=0;i<3;i++)box(block,ink,1.6+i*1.25,h+.7,2,.96,1.21,1)
  for(let j=0;j<levels;j++){
   pane(block,windowBlue,0,1.51+3.24*j,5.53,13.8,2.34,.24)
   box(block,pearl,0,.4+3.24*j,6,15.75,.55,2.18)
   const floor=j*3.24
   box(block,0x63564d,0,floor+.743,7,15.65,.18,.11)
   box(block,ivory,0,floor+1.59,7.04,15.82,.1,.12)
   for(const u of [-7.5,-5,-2.5,0,2.5,5,7.5])box(block,ivory,u,floor+1.06,7,.071,.98,.08)
   for(const u of [-5,0,5]){
    box(block,ivory,u,1.64+floor,6,.32,3.2,.33)
    if(r()<.28)box(block,r()<.4?0x8d5041:0xd4c6aa,u,2.96+floor,6.47,4.31,.14,1.87).rotation.x=.27
    if(r()<.42){
     box(block,0xa6664b,u,1+floor,6.75,2.3,.47,.44)
     box(block,0x465b32,u,1.32+floor,6.75,2.35,.32,.5)
    }
   }
  }
 }
 for(let x=-w+12;x<w;x+=26){
  const boat=group(st,x,5.25,-26)
  boat.rotation.y=.23
  for(let k=0;k<3;k++){
   box(boat,pearl,-k,1.8*k,0,22-k*4,1.83,6)
   pane(boat,windowBlue,-k,1.8*k+.24,3,19-k*4,.94,.17)
  }
  rod(boat,ivory,V(0,5),V(0,23),.16,.06)
  for(const j of [-1,1])rod(boat,stone,V(0,23),V(j*9,1),.049)
  box(boat,pearl,0,18,0,5,.15,.2)
  for(let i=0;i<8;i++)box(boat,i%2?0xd63a38:pearl,-.41-i*.78,22-i*1.72,.04,.66,.57,.12)
  for(let i=0;i<6;i++)box(boat,ivory,-6+i*2.4,5.38,2.7,.09,1.36,.12)
  box(boat,ivory,0,6,2.7,13,.085,.09)
 }
}
export function architecture(sc:T.Scene,site:number,night:boolean){
 const {scene,trim,gold}=stops[site],root=group(sc)
 // Keep luminous diffusers separate from the vertex-lit structural meshes.
 const lamps=group(sc)
 if(scene==='hall')for(let i=-10;i<=10;i++)for(const x of [-48,-24,0,24,48]){
  for(let k=-2;k<=2;k++)box(lamps,0xfff9ee,x+k*2.45,22.26,i*8.2,2.22,.17,1.34)
 }
 if(scene==='crescent')for(const side of [-1,1])for(let x=-57;x<60;x+=3){
  const y=14.15+7*((x+1.5)/60)**2
  span(lamps,0xffe7b7,x,y,x+3,14.15+7*((x+4.5)/60)**2,side*46.48,.26,.62)
 }
 if(lamps.children.length){
  bake(lamps,true)
  for(const o of lamps.children)if(o instanceof T.Mesh){
   o.material=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});o.castShadow=false
  }
 }
 root.name=stops[site].name
 const glass=scene==='glass',hall=scene==='hall'
 if(glass||hall)winterGarden(root,glass)
 for(let side=0;side<4;side++){
  const long=!!(side%2),w=long?60:45,d=long?45:60,a=side*PI/2
  const g=group(root,-d*sin(a),0,-d*cos(a));g.rotation.y=a
  if(side===2)officials(g,trim,gold)
  if(scene==='athens'){
   if(side===3){
    pavilion(g)
    for(const x of [-42,42])commentary(g,x,night)
   }
   if(long)palms(g,w)
  }else if(scene==='cable'){
   gallery(g,w,13,ivory,trim,1)
   if(long){
    const h=(x:number)=>13.4+.00172*x*x
    for(let x=-60;x<60;x+=4){
     span(g,ivory,x,h(x),x+4,h(x+4),-12,.43,22)
     span(g,trim,x,h(x)-.28,x+4,h(x+4)-.28,-1,.44,.25)
     box(g,stone,x,h(x)-.42,-12,.23,.57,22)
     const y=16+.0046*x*x
     span(g,ink,x,y,x+4,16+.0046*(x+4)**2,-4,.16,.24)
     box(g,ink,x,(y+h(x))/2,-4,.076,y-h(x),.088)
    }
    for(const j of [-1,1])rod(g,ivory,V(j*56,2,-14),V(j*60,33,-4),.63,.28)
   }
  }else if(scene==='alpine'){
   const n=long?7:5
   for(let i=0;i<n;i++){
    const p=group(g,(i-(n-1)/2)*17,0,0)
    gallery(p,8.5,13,0xa47a53,0x553422,1)
    for(const j of [-1,1]){
     span(p,trim,0,19,9*j,12.5,-24,.66,16)
     span(p,ivory,0,19,9*j,12.5,-15.92,.43,.29)
     for(let k=1;k<=7;k++)box(p,0x55301c,k*j,12.75+(8-k)*.35,-20,.94,(8-k)*.7,1)
     box(p,0x4c301b,j*7.9,7,-17,.53,13,.47)
    }
   }
   if(!long){
    box(g,ivory,0,13,-18,7,25,6)
    rod(g,trim,V(0,25,-18),V(0,33,-18),5.64,.08,4).rotation.y=PI/4
    hoop(g,ink,0,22,-14.89,2.45,.23)
    for(let i=0;i<12;i++)box(g,ink,1.95*cos(i*PI/6),22+1.95*sin(i*PI/6),-14.86,.21,.21,.14)
    span(g,ink,0,22,-1.25,23,-14.76,.18,.14);span(g,ink,0,22,1.84,22.45,-14.76,.14,.14)
   }
  }else if(scene==='iron'){
   gallery(g,w,15,0xa45a42,ivory)
   if(long){
    box(g,trim,0,14.1,-11,120,.51,19).rotation.x=.088
    for(let x=-60;x<60;x+=6){
     box(g,trim,x,6.83,-3.5,.2,13.66,.22)
     arch(g,trim,x+3,11.14,-3.5,3,1.93,.34,.29)
     hoop(g,gold,x,12.07,-3.45,.53,.087)
     for(const j of [-1,1])span(g,trim,x,10.5,x+j*2.94,13.2,-3.52,.12,.16)
    }
   }
  }else if(scene==='villa'){
   if(!long)gallery(g,w,16,0xcf9259,stone)
   for(let x=-w;x+7<=w;x+=7.5){
    box(g,stone,x,5.53,-18,.91,11.06,1.45)
    for(const [y,t,width] of [[10.5,.28,1.26],[10.84,.42,1.55],[11.09,.14,1.78]]){
     box(g,y===10.84?stone:ivory,x,y,-18,width,t,1.98)
    }
    arch(g,stone,x+3.75,11,-18.19,3.75,3.36,1.24,1.64,18)
    arch(g,ivory,x+3.75,11,-17.93,3.75,3.36,.77,1.6,18)
    box(g,stone,x+3.75,14.33,-17.86,.62,.99,1.86)
    box(g,ivory,x+3.75,15.43,-18,7.52,.23,2.43)
    box(g,0x8d7c68,x+3.75,15.23,-17.88,7.52,.12,2.21)
    box(g,stone,x+3.75,14.83,-18,7.52,1.03,2)
   }
  }else if(glass||hall){
   gallery(g,long?82:67,glass?17.6:19.5,glass?stone:0x28364e,glass?ivory:trim)
   for(let x=-w;x<w;x+=9){
    if(glass){
     box(g,trim,x,9,-18,.81,18,1.2)
     arch(g,trim,x+4.5,13,-18,4.5,4.5,.55,1.1)
    }else{
     box(g,0xbe2938,x,16,-16,3.34,8,.12)
     box(g,ivory,x,16,-15.89,2.38,.71,.08);box(g,ivory,x,16,-15.89,.71,2.38,.08)
    }
   }
  }else if(scene==='harbour'){
   marina(g,w,side)
  }else if(scene==='crescent'){
   gallery(g,w,14,0xc1a07a,trim,1)
   const h=(x:number)=>15+7*(x/w)**2
   for(let x=-w;x<w;x+=3){
    const y=h(x),v=h(x+3)
    span(g,ivory,x,y,x+3,v,-12,.67,21)
    span(g,gold,x,y-.57,x+3,v-.57,-1.48,.51,.54)
    rod(g,gold,V(x,9,-17),V(x,y-.3,-1.52),.216,.082,6)
    for(const j of [-1,1])span(g,gold,x,9,x+j*3,13,-17,.19,.19)
   }
  }else if(scene==='royal'){
   gallery(g,w,16,0xa5523c,ivory,3)
   for(let x=-w;x<=w;x+=9)box(g,0x82432e,x,17.5,-25,1.36,4,1.56)
   if(!long){
    box(g,ivory,0,15,-21,23,1,10)
    for(let x=-10;x<=10;x+=4)rod(g,ivory,V(x,0,-16),V(x,15,-16),.62,.51,10)
    for(const j of [-1,1])span(g,ivory,0,20,12*j,15,-16,.71,9)
    rod(g,stone,V(0,16,-23),V(0,23,-23),5,5,16)
    oval(g,0x435457,0,23,-23,5.4,5,5.4)
    rod(g,gold,V(0,27,-23),V(0,31,-23),.7,.05)
   }
  }
 }
 glazing(sc,root,night,glass||hall)
 bake(root,true,44)
 root.userData.galleryShell=true
 for(const o of root.children)if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=false
 return root
}
