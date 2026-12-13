import * as T from 'three'
import {gameView} from '../web/scene'
import {Run} from '../web/run'
import {schooling,ring,dressage,xc} from '../content/courses'
import {empty} from '../web/sim'
import {pairs} from '../web/competition'
import {map} from '../web/map'
import {timeFormat} from './meters'
const oldFetch=window.fetch
// Resolve the same public URLs from a dev-only standalone harness.
const base=document.createElement('base');base.href='/';document.head.append(base)
const view=await gameView(document.getElementById('arena') as HTMLCanvasElement)
const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
let prior='',run:Run
async function frame(id:string,tick:number,cam:number,low=false,revision=0){
 if(typeof low!=='boolean')throw Error('Pass a Boolean for the detail level')
 if(id+low+revision!==prior){
  let c=id==='c'?ring[2]:id==='xc'?xc:id==='test'?dressage('test','Schooling test'):schooling
  const tr=await (await fetch('/tests/traces/'+id+'.json')).json()
  if(revision)tr.version=revision
  tr.c=c;run=new Run(wasm,c,0,tr.help,0,0,tr)
  view.prepare(c,0,low);prior=id+low+revision
 }
 const start=performance.now()
 view.reset()
 view.land.clear()
 run.seek(Math.max(0,tick-90))
 if(view.land.footing)run.restoreFooting(view.land.footing.stepAt)
 while(run.s[0]<tick&&!run.finished)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,run.s[3],e.tick,e.limb,e.value,e.impression)})
 if(cam===3)view.rotate(-.095,0)
 view.land.board(timeFormat(run.s[26]),String(run.score.toFixed(1)),'GRE  124  ELENA VARDIS',run.finished?'FINISH':'NEXT   '+run.s[24])
 view.draw(run.s,1/60,run.s[0]/120,cam,false,6.1,47,0,0,run.landingAt())
 if(cam>=6&&cam<=18){
  // Camera bookmarks in actor coordinates, preserving actual arena lighting.
  const lens=new T.PerspectiveCamera(cam===6?29:26,16/9,.018,1800)
  const local=(x:number,y:number,z:number)=>new T.Vector3(x,y,z).applyMatrix4(view.actor.root.matrixWorld)
  if(cam>=14){
   const centre=view.actor.torso.position.clone()
   if(cam===15)centre.copy(view.actor.face.position).add(new T.Vector3(0,.012,0))
   else if(cam===16)centre.copy(view.actor.limbs[1].shoe.position).add(new T.Vector3(.05,.166,0))
   else if(cam===17)centre.copy(view.actor.limbs[1].hand.position).lerp(view.actor.limbs[1].arm.position,.52)
   else if(cam===18)centre.add(new T.Vector3(.07,.051,0))
   else centre.add(new T.Vector3(.1,.036,0))
   const eye=centre.clone().add(new T.Vector3(...[[.67,.07,3.56],[.66,.02,.74],[.12,-.057,1.47],[.25,.044,1.58],[-2.75,.37,2.18]][cam-14]))
   lens.position.copy(local(eye.x,eye.y,eye.z))
   lens.lookAt(local(centre.x,centre.y,centre.z))
  }else if(cam===13){
   const gate=xc.g.find(g=>g.num===11)!
   const point=(across:number,forward:number,h:number)=>new T.Vector3(gate.p[0]+gate.d[1]*across+gate.d[0]*forward,run.s[33]+h,-gate.p[1]+gate.d[0]*across-gate.d[1]*forward)
   lens.position.copy(point(3,1,1.52))
   lens.lookAt(point(10,1,1.14))
  }else if(cam>=10){
   const foot=view.actor.feet[cam===10?3:0]
   const at=(x:number,y:number,z:number)=>new T.Vector3(x,y,z).applyMatrix4(foot.matrixWorld)
   lens.position.copy(cam===12?at(.47,.16,-.63):at(.06,-.51,cam===10?.176:-.176))
   lens.lookAt(at(0,cam===12?.071:.014,0))
  }else if(cam===9){
   lens.position.copy(local(-1.03,.74,-3.17))
   lens.lookAt(local(-.82,.665,0))
  }else if(cam===8){
   if(run.s[29]!==1||timeFormat(run.s[26])!=='0:46.10')throw Error('The finish gate must be crossed before the scoreboard photograph')
   lens.position.set(6.6,4.8,-36.4)
   lens.lookAt(0,5.58,-64)
  }else if(cam===6){
   lens.position.copy(local(1.65,1.892,-1.78))
   lens.lookAt(local(1.176,1.805,-.09))
  }else{
   lens.position.copy(local(8,1.183,.018))
   lens.lookAt(local(0,1.27,0))
  }
  view.r.render(view.scene,lens)
 }
 const r=view.r
 return {tick,revision:run.rec.version,lh:run.s[48],rh:run.s[56],detail:low?"Performance":"Full",horseTriangles:view.actor.horse.geometry.index!.count/3,elapsed:performance.now()-start,gpu:view.gpu,calls:r.info.render.calls,triangles:r.info.render.triangles,programs:r.info.programs?.length,geometries:r.info.memory.geometries,textures:r.info.memory.textures,status:run.s[29]}
}
async function perf(low=false){
 let r=view.r,times:number[]=[]
 let data=[]
 for(let id of ['school','c','xc']){
  let base=id==='school'?622:id==='c'?2764:21378
  await frame(id,base,0,low)
  let now=performance.now()
  for(let j=0;j<13;j++){
   await new Promise(requestAnimationFrame)
   const f=await frame(id,base+j*9,0,low)
   r.getContext().readPixels(0,0,1,1,6408,5121,new Uint8Array(4))
   let t=performance.now();times.push(t-now);now=t
   if(j===5)data.push(f)
  }
 }
 return {times,data}
}
// A held starting pose with the same breathing, ears, blinks and rider
// code as the title screen. The camera moves gently towards the near eye.
const macro=new T.PerspectiveCamera(29,16/9,.018,1800)
function portrait(i:number){
 const {actor,r,scene}=view,t=i/24
 actor.pose(run.s,t)
 actor.root.updateMatrixWorld(true)
 const point=(x:number,y:number,z:number)=>new T.Vector3(x,y,z).applyMatrix4(actor.root.matrixWorld)
 const drift=(1-Math.cos(Math.PI*t/4))*.5
 macro.position.copy(point(2.42-.79*drift,1.86+.13*drift,-1.55+.39*drift))
 macro.lookAt(point(1.201,1.801+.062*drift,-.083))
 r.render(scene,macro)
 let blend:number[]=[]
 actor.head.traverse(o=>{if(o instanceof T.Mesh&&o.morphTargetInfluences)blend.push(...o.morphTargetInfluences)})
 const body=actor.head.matrixWorld.toArray()
 const data=(document.getElementById('arena') as HTMLCanvasElement).toDataURL('image/jpeg',.965).split(',')[1]
 return {data,blend,body}
}
Object.assign(window,{frame,perf,portrait})
