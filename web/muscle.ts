// Corrective joints work in their driver's bind space. Each envelope takes
// weight only from that driver so neutral corrections preserve the IK pose.
import * as T from 'three'
type Signal='ribWave'|'neckWave'|'backWave'|'breath'|'reach'|'arch'|'turn'|'fore'|'knee'|'elbow'|'frontLoad'|'hind'|'stifle'|'hock'|'hindLoad'|'nostril'|'chew'|'blink'
type Patch={name:string,driver:string,side:number,x:number,y:number,z:number,rx:number,ry:number,rz:number,source:Signal,dx:number,dy:number,dz:number}
const fields:Patch[]=[]
function region(side:number){
 const prefix=side<0?'L':side>0?'R':''
 // Position and radius in metres. Peak excursion in millimetres.
 return (name:string,driver:string,x:number,y:number,z:number,rx:number,ry:number,rz:number,source:Signal,dx:number,dy:number,dz:number)=>{
  fields.push({name:prefix+name,driver,side,x,y,z:z*side,rx,ry,rz,source,dx,dy,dz:dz*side})
 }
}
const mid=region(0),body='Spine',neck='Neck',head='Poll'
mid('Lumbar',body,-.33,1.57,0,.24,.21,.32,'arch',-2,5,0)
mid('Sacrum',body,-.67,1.62,0,.24,.14,.26,'arch',-3,6,0)
mid('Dock',body,-.96,1.39,0,.16,.2,.2,'hind',-2,4,0)
mid('Withers',body,.399,1.63,0,.19,.13,.21,'fore',2,4,0)
mid('Sternum',body,.16,.84,0,.33,.14,.24,'breath',1,-9,0)
mid('CervicalBase',neck,.74,1.47,0,.23,.21,.2,'reach',5,-4,0)
mid('CervicalArch',neck,.913,1.955,0,.19,.15,.15,'arch',1,5,0)
for(const s of [-1,1]){
 const add=region(s),f=s<0?'LF':'RF',h=s<0?'LH':'RH'
 add('Jaw',head,1.18,1.739,.081,.128,.099,.095,'chew',-2,-3,1)
 add('Cheek',head,1.133,1.858,.141,.103,.119,.085,'chew',-1,1,3)
 add('Nostril',head,1.495,1.579,.091,.054,.044,.048,'nostril',1,2,3)
 add('UpperLip',head,1.523,1.485,.046,.056,.038,.047,'chew',2,1,1)
 add('Brow',head,1.232,1.949,.127,.064,.04,.048,'blink',1,-3,1)
 add('Throat',neck,1.018,1.745,.102,.125,.109,.078,'reach',4,-3,2)
 add('Crest',neck,.784,1.912,.081,.141,.122,.071,'turn',0,2,4)
 add('Splenius',neck,.805,1.736,.165,.169,.151,.097,'arch',-2,4,7)
 add('Brachiocephalicus',neck,.885,1.585,.134,.14,.148,.092,'fore',5,2,7)
 add('LowerNeck',neck,.741,1.423,.155,.172,.133,.102,'reach',3,-4,6)
 add('Ribs',body,-.017,1.154,.351,.29,.25,.153,'breath',-2,-3,14)
 add('Girth',body,.244,1.064,.296,.171,.19,.141,'breath',1,-4,7)
 add('Flank',body,-.347,1.211,.301,.154,.176,.134,'breath',-3,-6,13)
 add('Oblique',body,-.255,.97,.224,.226,.161,.139,'hind',4,4,8)
 add('Loin',body,-.342,1.461,.27,.177,.154,.126,'turn',-2,4,7)
 add('Pelvis',body,-.515,1.43,.324,.147,.165,.107,'hind',4,5,7)
 add('Gluteus',body,-.716,1.438,.313,.183,.167,.149,'hind',-4,8,13)
 add('Semitendinosus',body,-.91,1.242,.23,.12,.216,.138,'stifle',-7,4,9)
 add('Pectoral',body,.747,1.205,.141,.159,.162,.113,'fore',6,3,8)
 add('Scapula',body,.426,1.421,.289,.146,.217,.111,'fore',11,8,13)
 add('Deltoid',f+'Upper',.584,1.214,.273,.129,.158,.096,'elbow',4,6,10)
 add('Triceps',f+'Upper',.412,1.097,.249,.134,.134,.103,'elbow',-6,5,9)
 add('Elbow',f+'Lower',.422,.926,.21,.097,.11,.09,'elbow',-4,1,5)
 add('ForeExtensor',f+'Lower',.608,.785,.198,.08,.159,.08,'knee',4,2,5)
 add('ForeFlexor',f+'Lower',.504,.795,.19,.067,.143,.072,'elbow',-4,2,4)
 add('CarpalPad',f+'Carpus',.617,.55,.198,.084,.088,.082,'knee',5,1,4)
 add('ForeTendon',f+'Cannon',.582,.361,.177,.042,.153,.062,'frontLoad',-3,1,2)
 add('ForeFetlock',f+'Cannon',.616,.19,.199,.069,.064,.069,'frontLoad',-3,-2,4)
 add('BicepsFemoris',h+'Upper',-.699,1.173,.298,.188,.185,.107,'hind',-6,6,13)
 add('Quadriceps',h+'Upper',-.489,1.099,.274,.147,.15,.107,'stifle',7,5,10)
 add('Stifle',h+'Lower',-.448,.926,.228,.119,.111,.111,'stifle',6,3,5)
 add('Gaskin',h+'Lower',-.642,.808,.243,.136,.144,.09,'hock',4,4,7)
 add('Achilles',h+'Lower',-.832,.743,.171,.088,.136,.069,'stifle',-4,2,3)
 add('Hock',h+'Cannon',-.861,.579,.206,.091,.105,.073,'hock',-4,1,4)
 add('HindTendon',h+'Cannon',-.866,.353,.167,.044,.15,.066,'hindLoad',-3,1,2)
 add('HindFetlock',h+'Cannon',-.792,.195,.198,.072,.068,.067,'hindLoad',-3,-2,4)
}
// Additional moving regions, sampled along the horse rather than applied
// as a single offset to its trunk. Each station takes local motion from
// the limb chain or a phased wave along the rib cage and spine.
for(let i=0;i<17;i++){
 const u=i/16,x=-.91+1.37*u
 const y=1.533+.085*Math.exp(-(((x+.68)/.2)**2))+.097*Math.exp(-(((x-.46)/.19)**2))
 mid('Dorsal'+(i+1),body,x,y,0,.114,.102,.144,'backWave',4,11,0)
}
for(const s of [-1,1]){
 const add=region(s),f=s<0?'LF':'RF',h=s<0?'LH':'RH'
 for(let i=0;i<13;i++){
  const u=i/12
  add('Intercostal'+(i+1),body,-.428+.797*u,1.169+.052*u,.311+.048*Math.sin(Math.PI*u),.102,.291,.141,'ribWave',3,-4,13)
 }
 for(let i=0;i<6;i++){
  const u=i/5
  add('CervicalFan'+(i+1),neck,.616+.408*u,1.545+.39*u,.16-.043*u,.119,.146,.092,'neckWave',6,-8,11)
 }
 add('HipFlexor',body,-.493,1.296,.305,.137,.139,.13,'hind',11,-6,9)
 add('TailBase',body,-.954,1.376,.123,.102,.145,.108,'hind',-6,7,6)
 add('Croup',body,-.829,1.457,.251,.135,.107,.117,'hindLoad',-4,8,7)
 add('AbdominalWall',body,-.122,.947,.242,.27,.19,.134,'ribWave',-5,-11,9)
 add('Chest',body,.724,1.324,.168,.167,.114,.136,'frontLoad',8,5,9)
 add('ShoulderBlade',body,.439,1.506,.203,.14,.13,.117,'fore',17,10,8)
 add('ShoulderPoint',body,.662,1.268,.215,.152,.138,.14,'elbow',10,4,11)
 add('ForeBiceps',f+'Upper',.606,1.126,.192,.128,.137,.106,'elbow',9,4,10)
 add('Olecranon',f+'Upper',.416,1.072,.234,.137,.119,.126,'frontLoad',-6,4,8)
 add('RadiusHead',f+'Lower',.523,.905,.219,.089,.12,.097,'elbow',7,5,5)
 add('Forearm',f+'Lower',.565,.835,.239,.078,.123,.087,'frontLoad',4,8,6)
 add('ForeRadial',f+'Lower',.597,.685,.151,.08,.104,.087,'knee',-5,4,5)
 add('AccessoryCarpal',f+'Carpus',.573,.576,.172,.073,.084,.076,'frontLoad',-4,3,4)
 add('ForeSplint',f+'Cannon',.65,.414,.178,.057,.117,.079,'frontLoad',4,-1,2)
 add('ForeSuspensory',f+'Cannon',.583,.26,.172,.058,.105,.074,'knee',-4,2,3)
 add('ForeSesamoid',f+'Cannon',.589,.172,.145,.07,.058,.076,'frontLoad',-6,-4,4)
 add('Adductor',h+'Upper',-.654,1.08,.232,.168,.146,.145,'hind',-7,-4,-9)
 add('Vastus',h+'Upper',-.574,1.182,.286,.125,.143,.12,'stifle',10,8,11)
 add('Patella',h+'Lower',-.503,.853,.225,.099,.098,.111,'hindLoad',7,5,5)
 add('Tibial',h+'Lower',-.567,.824,.153,.119,.13,.094,'hock',6,4,5)
 add('Peroneal',h+'Lower',-.728,.715,.215,.114,.119,.084,'hindLoad',-4,7,6)
 add('Calcaneus',h+'Cannon',-.9,.614,.167,.091,.113,.09,'hock',-5,6,4)
 add('HindSplint',h+'Cannon',-.805,.438,.185,.058,.123,.077,'hindLoad',4,1,3)
 add('HindSuspensory',h+'Cannon',-.829,.271,.167,.059,.118,.073,'hock',-4,3,3)
 add('HindSesamoid',h+'Cannon',-.818,.17,.142,.065,.057,.068,'hindLoad',-5,-4,3)
}
function ease(u:number){
 const t=Math.min(1,Math.max(0,u))
 return t*t*(3-2*t)
}
export function bindMuscles(mesh:T.SkinnedMesh){
 const g=mesh.geometry,bones=mesh.skeleton.bones.slice(),rig=bones[0].parent!
 const patches=bones.map(()=>[] as (Patch&{id:number})[])
 for(const patch of fields){
  const b=new T.Bone();b.name=patch.name;b.userData.driver=patch.driver;rig.add(b)
  patches[bones.findIndex(v=>v.name===patch.driver)].push({...patch,id:bones.length})
  bones.push(b)
 }
 const {skinIndex,skinWeight,position}=g.attributes
 const ids=skinIndex.array,w=skinWeight.array
 const scores=new Float64Array(4),joints=new Uint16Array(4),owners=new Uint8Array(4)
 const original=new Float64Array(4),spent=new Float64Array(4)
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
  if(y<.126)continue
  const start=i*4
  // Near the shoulder and stifle all four weights may be nonzero.
  // Reassign only secondary weights below 0.9% to the selected driver.
  let slots=4
  while(slots&&w[start+slots-1]<.009)slots--
  if(slots===4)continue
  // Rank before subtracting from any driver. On the flank, adjacent
  // vertices can trade a rib for a thigh influence at the four-weight
  // limit. Ease the losing weights to zero before that boundary.
  if(x>-.78&&x<.04&&y>.78&&Math.abs(z)>.09&&ids[start]===0){
   const fade=ease((x+.78)/.16)*ease((.04-x)/.13)*ease((y-.78)/.16)*ease((Math.abs(z)-.09)/.1)
   const free=4-slots
   scores.fill(0);spent.fill(0)
   for(let k=0;k<slots;k++){
    original[k]=w[start+k]
    for(const p of patches[ids[start+k]]){
     const d=((x-p.x)/p.rx)**2+((y-p.y)/p.ry)**2+((z-p.z)/p.rz)**2
     if(d>=1.9)continue
     const q=original[k]*(1-d/1.9)**2
     if(q<=scores[free])continue
     let j=free
     while(j>0&&scores[j-1]<q){
      scores[j]=scores[j-1];joints[j]=joints[j-1];owners[j]=owners[j-1];j--
     }
     scores[j]=q;joints[j]=p.id;owners[j]=k
    }
   }
   // As a minor leg weight crosses the threshold, do not acquire an
   // entire extra muscle in a single vertex. Interpolate the cutoff
   // and available amplitude between successive slot counts.
   let budget=0
   for(let k=slots;k<4;k++)budget+=ease(1-Math.sqrt(w[start+k]/.009))
   const lo=Math.floor(budget)
   const cutoff=scores[lo]+(scores[Math.min(3,lo+1)]-scores[lo])*(budget-lo)
   for(let k=0;k<free;k++)spent[owners[k]]+=scores[k]*ease(budget-k)
   for(let k=0;k<free;k++){
    const j=start+slots+k,q=scores[k]
    if(q<.0002)break
    const owner=owners[k],source=start+owner,base=original[owner]
    const mobility=.54+.46*ease((budget-.64)/1.84)
    const soft=.74*mobility*q*ease((q-cutoff)/(.1+.29*base))/(.66+.7*spent[owner]/base)
    const value=soft*fade+w[source]*q/base*.58*(1-fade)
    w[source]+=w[j]-value;w[j]=value;ids[j]=joints[k]
   }
   continue
  }
  // Keep the strongest bell from each available slot. Fade each
  // influence to zero at the edge of its compact support.
  for(let slot=slots;slot<4;slot++){
   let best=0,index=-1,owner=-1
   for(let j=start;j<start+slots;j++){
    for(const p of patches[ids[j]]){
     const d=((x-p.x)/p.rx)**2+((y-p.y)/p.ry)**2+((z-p.z)/p.rz)**2
     if(d>=1.9||slot>slots&&(ids[start+slots]===p.id||slot>slots+1&&ids[start+slots+1]===p.id))continue
     const score=w[j]*(1-d/1.9)**2
     if(score>best){best=score;index=p.id;owner=j}
    }
   }
   if(best<.0002)break
   const dst=start+slot,weight=best*.58
   w[owner]+=w[dst]-weight
   ids[dst]=index;w[dst]=weight
  }
 }
 mesh.bind(new T.Skeleton(bones),mesh.bindMatrix.clone())
}
export function drivers(skeleton:T.Skeleton){
 const bone=(name:string)=>skeleton.getBoneByName(name)!
 if(!bone('Lumbar'))return
 const links=fields.map(p=>({p,b:bone(p.name),base:bone(p.driver)}))
 const relative=(a:T.Bone,b:T.Bone)=>{
  const m=a.matrix.elements,n=b.matrix.elements
  return m[0]*n[1]-m[1]*n[0]
 }
 const sides=['L','R'].map(s=>[bone('Spine'),...['F','H'].flatMap(l=>['Upper','Lower','Cannon','Foot'].map(k=>bone(s+l+k)))])
 const signals=sides.map(()=>({} as Record<Signal,number>))
 return (breath:number,effort:number,bend:number,active:number,t:number,phase:number,ground:number,blink=0)=>{
  const reach=relative(bone('Neck'),bone('Spine'))
  for(let i=0;i<2;i++){
   const [trunk,arm,radius,front,pastern,thigh,tibia,rear,foot]=sides[i],q=signals[i]
   q.fore=relative(trunk,arm);q.elbow=relative(arm,radius);q.knee=relative(radius,front);q.frontLoad=relative(front,pastern)
   q.hind=relative(trunk,thigh);q.stifle=relative(thigh,tibia);q.hock=relative(tibia,rear);q.hindLoad=relative(rear,foot)
   q.turn=(i?1:-1)*bend+.32*q.fore
   q.breath=breath;q.arch=.65*effort+.35*reach+.25*breath
   q.reach=reach+.15*q.fore
   q.chew=.3*Math.sin(4.1*t)+.2*breath+.32*relative(bone('Neck'),bone('Poll'))
   q.blink=blink
   q.nostril=.45*breath+.49*active+.13*effort
  }
  for(const {p,b,base} of links){
   const drive=active*ground
   const side=p.side>0?1:0,q=signals[side]
   const wave=p.source==='backWave'
    ?.44*breath+.5*effort+drive*Math.sin(phase-1.74*p.x-.81)
    :p.source==='ribWave'
    ?.68*breath+.43*q.fore-.34*q.hind+drive*(.63*p.side*Math.sin(phase-1.27*p.x)+.43*Math.sin(phase-.66*p.x))
    :p.source==='neckWave'
    ?.43*q.reach+.38*q.turn+.47*q.arch+.61*drive*Math.cos(phase-2.43*p.x)
    :undefined
   const v=wave===undefined?(p.side?signals[p.side>0?1:0][p.source]:(signals[0][p.source]+signals[1][p.source])*.5)*.001:wave*.001
   const m=b.matrix.copy(base.matrix).elements
   for(let j=0;j<3;j++)m[12+j]+=v*(p.dx*m[j]+p.dy*m[j+4]+p.dz*m[j+8])
   b.matrixAutoUpdate=false;b.matrixWorldNeedsUpdate=true
  }
 }
}
