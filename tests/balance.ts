import * as T from 'three'
import {gameView} from '../web/scene'
import {Sim,empty} from '../web/sim'
import {xc,schooling,terrain} from '../content/courses'
import {newPlant,plantStep,plantAt} from '../web/plant'
import {bearingToe,heelRoll} from '../web/hoof'
import {V} from '../web/mesh'
const base=document.createElement('base');base.href='/';document.head.append(base)
const view=await gameView(document.getElementById('arena') as HTMLCanvasElement)
const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
const axis=V(0,1,0)
const roll=(v:T.Vector3)=>Math.atan2(v.z,v.y)*180/Math.PI
const traces=new Map<string,Float32Array[]>()
function series(hill:boolean,left:boolean){
 const id=hill+'-'+left
 if(traces.has(id))return traces.get(id)!
 const course=hill?xc:schooling
 const sim=new Sim(wasm,{...course,spawn:[hill?13:(left?23:-23),hill?28:-13],yaw:0})
 const out=[sim.state.slice()]
 for(let t=1;t<=1800;t++){
  const input=empty()
  if(t<=3)input[5]=1
  if(t===155&&left)input[5]=16
  if(t>220)input[0]=.73*(left?-1:1)
  sim.step(input,()=>{})
  out.push(sim.state.slice())
 }
 traces.set(id,out)
 return out
}
let prepared=''
function prepare(hill:boolean){
 if(prepared!==String(hill)){view.prepare(hill?xc:schooling,0,false);prepared=String(hill)}
}
function survey(hill:boolean,left:boolean){
 prepare(hill)
 const actor=view.actor,states=series(hill,left)
 const plant=newPlant(),shoes:number[][]=[]
 const peak:Record<string,{value:number,tick:number}>={}
 let tick=0,bank=0,shoulder=0,bend=0,samples=0,wrong=0,yaw=0
 const update=(name:string,v:number)=>{
  if(!Number.isFinite(v))throw Error('Invalid '+name+' at tick '+tick)
  if(!peak[name]||v>peak[name].value)peak[name]={value:v,tick}
 }
 // Sample actual vertices of the steel bearing surface. They include
 // toe, quarters and heels, measured independently of the solver.
 const bearing=actor.feet.map(foot=>{
  const metal=foot.children.at(-1) as T.Mesh
  const v=metal.geometry.getAttribute('position'),pts:T.Vector3[]=[]
  for(let i=0;i<v.count;i++)if(v.getY(i)===0)pts.push(V().fromBufferAttribute(v,i))
  if(pts.length!==82)throw Error('Incomplete bearing surface')
  return pts
 })
 let contactCount=0
 const anchors:T.Vector3[][]=[[],[],[],[]]
 const prior:T.Vector3[]=[]
 const snap=new Map<number,number[]>()
 for(const s of states){
  tick=s[0]
  if(tick)plantStep(plant,states[tick-1][15],s[15],s[3]-states[tick-1][3])
  shoes[tick]=plantAt(plant,0)
  actor.pose(s,undefined,0,Infinity,false,1,s[32],undefined,17,shoes[tick])
  if(s[29])throw Error('Ride stopped at tick '+tick)
  const body=actor.bones[0].matrix
  const bankDeg=roll(V(0,1,0).transformDirection(body)),riderDeg=roll(axis.clone().applyQuaternion(actor.torso.quaternion))
  const poll=V(1.075,1.977,0).applyMatrix4(actor.head.matrix)
  const bodyPoll=V(1.075,1.977,0).applyMatrix4(body)
  if(tick>300){
   const direction=left?-1:1
   samples++;bank+=bankDeg*direction;shoulder+=riderDeg*direction;bend+=(poll.z-bodyPoll.z)*direction
   if(direction*bankDeg<0)wrong++
   yaw+=s[32]/120
  }
  for(let i=0;i<2;i++){
   const {thigh,shin,arm,sleeve,hand}=actor.limbs[i]
   for(const [name,obj,l] of [['thigh',thigh,.489],['shin',shin,.457],['arm',arm,.304],['sleeve',sleeve,.284]] as const)
    update(name,Math.abs(obj.scale.y-l)*1000)
   const end=V(0,sleeve.scale.y,0).applyQuaternion(sleeve.quaternion).add(sleeve.position)
   update('wrist',end.distanceTo(hand.position)*1000)
   const bit=V(1.336,1.5,.109*(i?1:-1)).applyMatrix4(actor.head.matrix)
   update('rein',bit.distanceTo(actor.reins[i][0].first)*1000)
   const knee=shin.position.clone().applyMatrix4(body.clone().invert())
   update('kneeOffset',Math.abs(knee.z-(i?1:-1)*.388)*1000)
   const elbow=sleeve.position.clone().applyMatrix4(body.clone().invert())
   update('elbowOffset',Math.abs(elbow.z-(i?1:-1)*.217)*1000)
  }
  const grip=actor.limbs[0].hand.position
  const seat=actor.torso.position
  const top=V(.029,.631,0).applyQuaternion(actor.torso.quaternion).add(seat)
  ;[grip,seat,top,poll].forEach((v,i)=>{
   if(prior[i])update(['handStep','seatStep','headStep','pollStep'][i],1000*v.distanceTo(prior[i]))
   prior[i]=v.clone()
  })
  const slope=hill?(terrain(s[1]+Math.cos(s[3])*.5,s[2]-Math.sin(s[3])*.5)-terrain(s[1]-Math.cos(s[3])*.5,s[2]+Math.sin(s[3])*.5)):0
  update('crossSlope',100*Math.abs(slope))
  for(let j=0;j<4;j++){
   if((s[15]&(1<<j))!==0){
    contactCount++
    const transform=actor.feet[j].matrix
    for(const [i,p] of bearing[j].entries()){
     const q=p.clone().applyMatrix4(transform)
     const x=s[1]+Math.sin(s[3])*q.x+Math.cos(s[3])*q.z
     const v=s[2]+Math.cos(s[3])*q.x-Math.sin(s[3])*q.z
     const world=V(x,q.y+s[33],v)
     update('rimError',1000*Math.abs(world.y-(hill?terrain(x,v):0)))
     if(anchors[j][i])update('rimShift',1000*anchors[j][i].distanceTo(world))
     else anchors[j][i]=world
    }
   }else anchors[j].length=0
   // Loading bends the pastern at the coronet. Its skin anchor must
   // follow the rigid hoof, while the shoe tracks the simulation.
   const fore=j%2===1,sole=actor.feet[j].matrix
   const pivot=V(fore?.669:-.739,.078,j<2?-.167:.167)
   const local=pivot.clone().sub(V(fore?.699:-.71,0,pivot.z))
   update('coronet',1000*pivot.applyMatrix4(actor.bones[6+j*4].matrix).distanceTo(local.applyMatrix4(sole)))
   const target=V().fromArray(s,48+j*4),shoe=V().setFromMatrixPosition(sole)
   if(hill&&fore){
    // In the rotated shoe frame the original flat support lies
    // behind the raised centre. Compare at the fixed toe instead.
    const angle=heelRoll(target.x,s[51+j*4],s[4])
    const delta=V(bearingToe*(Math.cos(angle)-1),bearingToe*Math.sin(angle),0)
    target.add(delta.applyMatrix4(sole).sub(shoe))
   }
   update('sole',shoe.distanceTo(target)*1000)
  }
  if([250,458,1045].includes(tick))snap.set(tick,[...body.toArray(),...seat.toArray(),...grip.toArray(),...poll.toArray()])
 }
 for(const [t,record] of [...snap].reverse()){
  actor.pose(states[t],undefined,0,Infinity,false,1,states[t][32],undefined,17,shoes[t])
  const poll=V(1.075,1.977,0).applyMatrix4(actor.head.matrix)
  const now=[...actor.bones[0].matrix.toArray(),...actor.torso.position.toArray(),...actor.limbs[0].hand.position.toArray(),...poll.toArray()]
  if(now.some((v,i)=>v!==record[i]))throw Error('Pose depends on seek order at '+t)
 }
 return {hill,left,contactCount,samples,wrong,turns:yaw/(2*Math.PI),bank:bank/samples,rider:shoulder/samples,poll:bend/samples*1000,peak}
}
function still(hill:boolean,left:boolean,t:number,angle:number){
 prepare(hill)
 const states=series(hill,left),s=states[t],plant=newPlant()
 for(let i=1;i<=t;i++)plantStep(plant,states[i-1][15],states[i][15],states[i][3]-states[i-1][3])
 const actor=view.actor
 actor.pose(s,undefined,0,Infinity,false,1,s[32],undefined,17,plant.angle);view.land.update(s);actor.root.updateMatrixWorld(true)
 const local=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(actor.root.matrixWorld)
 const c=new T.PerspectiveCamera(30,16/9,.04,1500)
 c.position.copy(local(...([[ -5.98,1.57,0],[5.97,1.61,0],[4.88,1.82,-4.76],[-4.88,1.7,4.42]][angle] as [number,number,number])))
 c.lookAt(local(.1,1.3,0))
 view.r.render(view.scene,c)
 return {tick:s[0],yaw:s[3],speed:s[4],steer:s[14],turn:s[32],u:s[1],v:s[2],lead:s[8],bank:roll(V(0,1,0).transformDirection(actor.bones[0].matrix))}
}
Object.assign(window,{survey,still})
