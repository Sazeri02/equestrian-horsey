// Ground-floor viewing rooms on either side of the collecting gate.
// The window layer is a separate, transparent batch. A camera at the
// rail sees the tables and the spectators moving behind the mullions.
import * as T from 'three'
import {pane,glazing} from './glazing'
import {bake,box,group,rand,rod,V} from './mesh'
import type {Patron} from './terrace'

type Extent={start:number,finish:number}
const walnut=0x784932,brass=0xd2ac63,porcelain=0xefe4ce,slate=0x22313c
const floor=1.52

function readingRoom(st:T.Group,lamps:T.Group,panes:T.Group,x:number,width:number,paris:boolean,low:boolean,people:Patron[],monitors:number[]){
 const root=group(st,x,0,-8),lights=group(lamps,x,0,-8),windows=group(panes,x,0,-8)
 const frame=paris?0x163f3e:0x192c40,wall=paris?0xc6b89b:0xa77751
 const metal=paris?brass:0xbac5cc,band=paris?0xc5a764:0xd1323b
 const timber=paris?0x73543b:0x9e623e,shutter=paris?0x2b5b54:0x394f65
 const n=Math.max(2,Math.round(width/5.88)),pitch=width/n
 const r=rand(12878+Math.round(73*x)),props=rand(8957+Math.round(229*x))
 box(root,frame,0,(floor-.029)*.5,-2.571,width,floor-.029,5.142)
 box(root,walnut,0,floor-.051,-2.57,width,.102,5.12)
 box(root,wall,0,3.12,-5.049,width,3.26,.239)
 box(root,walnut,0,1.977,-4.855,width,.926,.184)
 box(root,frame,0,4.86,-2.575,width,.452,5.169)
 for(const s of [-1,1]){
  box(root,frame,s*(width/2-.132),3.067,-2.572,.264,3.217,5.148)
  box(root,shutter,s*width/2,2.73,-2.546,.057,5.46,4.82)
  for(let j=0;j<6;j++)box(root,frame,s*width/2,2.723,-.22-.928*j,.167,5.432,.101)
 }
 box(root,frame,0,1.72,.029,width,.481,.332)
 box(root,metal,0,1.94,.097,width,.089,.455)
 box(root,frame,0,4.586,.018,width,.216,.322)
 box(root,frame,0,5.268,-2.357,width,1.171,5.489)
 box(root,shutter,0,5.213,.449,width,.801,.217)
 box(root,band,0,5.649,.551,width,.105,.186)
 box(root,wall,0,5.765,-2.09,width,.207,6.427)
 box(root,frame,0,5.904,1.102,width,.254,.203)
 box(root,metal,0,5.978,1.189,width,.072,.123)
 for(let i=0;i<n;i++){
  const u=(i+.5)*pitch-width/2
  const b=group(root,u,0,0)
  // A continuous clear area between piers. Keep only these proxy
  // boxes out of the structural bake so glass has no opaque backing.
  pane(windows,slate,u,3.23,-.079,pitch-.221,2.632,.106)
  box(b,frame,0,.825,.053,pitch-.056,1.54,.134)
  box(b,shutter,0,.793,.137,pitch-.528,1.24,.114)
  box(b,metal,0,1.385,.183,pitch-.47,.059,.062)
  for(const j of [-1,1]){
   const v=j*pitch*.183
   box(b,frame,v,3.233,.031,.104,2.584,.195)
   box(b,metal,v,3.233,.132,.041,2.584,.051)
  }
  box(b,frame,0,4.053,.043,pitch,.123,.198)
  box(b,metal,0,4.053,.136,pitch,.034,.067)
  box(b,frame,0,2.616,.014,pitch,.066,.116)
  // A low writing desk behind the glass and a shaded line at
  // its junction with the floor.
  box(b,walnut,0,1.974,-.492,pitch-.557,.907,.096)
  box(b,timber,0,2.457,-.441,pitch-.481,.126,.575)
  box(b,brass,0,2.407,-.137,pitch-.461,.032,.048)
  box(b,walnut,0,1.589,-.588,pitch-.564,.143,.251)
  // Centre the live and static screens in matching timber reveals.
  monitors.push(-x-u)
  box(b,walnut,0,3.33,-4.794,3.27,1.712,.18)
  box(b,r()>.5?slate:0x121f23,0,3.33,-4.679,3.081,1.535,.073)
  box(b,walnut,0,4.514,-4.566,pitch-.342,.242,.579)
  box(lights,0xffd192,u,4.388,-4.332,pitch-.813,.076,.208)
  for(const j of [-1,1])box(b,frame,.5*j*(pitch-.161),3.074,-4.794,.142,3.222,.284)
  if(paris){
   for(let j=-2;j<=2;j++){
    const v=j*(pitch-.36)/5
    for(const s of [-1,1])rod(b,brass,V(v,4.428,.094),V(v+s*.409,4.074,.094),.019,.019,4)
   }
   rod(b,brass,V(0,4.636,-2.14),V(0,3.939,-2.14),.041,.04,6)
   rod(b,frame,V(0,3.822,-2.14),V(0,4.023,-2.14),.46,.191,10)
   rod(lights,0xffedc6,V(u,3.791,-2.14),V(u,3.844,-2.14),.448,.455,10)
  }else{
   box(b,frame,0,4.494,-2.079,pitch*.572,.234,.412)
   box(lights,0xffecc6,u,4.331,-2.079,pitch*.539,.117,.372)
  }
  const profiles=low?4:8
  for(let j=0;j<profiles;j++){
   const v=(pitch-.583)*((j+.5)/profiles-.5)
   if(!paris)box(b,j%2?timber:wall,v,5.227,.612,.129,.759,.176).rotation.y=.36
   else box(b,brass,v,5.215,.602,.111,.109,.111).rotation.z=Math.PI/4
  }
  if(!low)for(let j=0;j<3;j++){
   if(props()<.36)continue
   const a=(props()-.5)*(pitch-1.05)
   box(b,porcelain,a,2.533,-.448,.403,.023,.301).rotation.y=.35*props()
   rod(b,porcelain,V(a+.344,2.511,-.343),V(a+.344,2.666,-.343),.048,.062,7)
  }
  const count=r()<.168?0:1+Math.floor(3*r())
  for(let j=0;j<count;j++){
   const spacing=count===3?.313*pitch:Math.min(1.16,pitch*.19)
   const a=x+u+(j-(count-1)*.5)*spacing+.16*(r()-.5),z=69.19+.48*r()
   people.push({x:-a,y:floor,z,yaw:Math.PI-.27*Math.atan2(a,z)+.254*(r()-.5),width:.871+.173*r(),
    size:.907+.139*r(),phase:r()*2*Math.PI,lean:.035+.069*r(),shirt:Math.floor(3*r()),
    kind:Math.floor(8*r()),shade:.732+.158*r(),row:0})
  }
 }
 for(let j=0;j<=n;j++){
  const u=-width/2+j*pitch
  box(root,frame,u,2.895,.116,.354,5.79,.42)
  box(root,paris?wall:timber,u,3.045,.377,.226,3.793,.171)
  box(root,frame,u,.938,.403,.457,1.876,.374)
  for(const y of [1.803,4.537,5.696]){
   box(root,metal,u,y,.381,.497,.102,.56)
   box(root,frame,u,y-.126,.38,.561,.171,.564)
  }
  rod(root,frame,V(u,4.583,.317),V(u,5.781,1.109),.073,.073,6)
 }
}

export function roomPlan(blocks:Extent[],paris:boolean,low:boolean,people:Patron[]){
 const shell=new T.Group(),glow=new T.Group(),monitors:number[]=[]
 const orient=(root:T.Group)=>{
  const g=group(root,0,0,60);g.rotation.y=Math.PI
  return g
 }
 const windows=orient(new T.Group()),frame=orient(shell),lights=orient(glow)
 for(const {start,finish} of blocks){
  const width=finish-start-2.7
  if(width>7)readingRoom(frame,lights,windows,(start+finish)*.5,width,paris,low,people,monitors)
 }
 shell.userData.displays=monitors
 return {shell,glow,windows}
}

export function salons(sc:T.Scene,blocks:Extent[],paris:boolean,low:boolean,people:Patron[]){
 const {shell,glow,windows}=roomPlan(blocks,paris,low,people)
 sc.add(shell,glow)
 glazing(sc,windows,false,true,'Ringside windows',true)
 bake(shell,true,30);bake(glow,true)
 shell.name='Ringside rooms'
 glow.name='Ringside lamps'
 glow.userData.galleryLamps=true
 shell.userData.galleryShell=true
 for(const batch of [shell,glow])for(const o of batch.children)if(o instanceof T.Mesh){
  o.castShadow=o.receiveShadow=false
  if(batch===glow)o.material=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 }
 return shell
}
