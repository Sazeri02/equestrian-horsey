import * as T from 'three'
import {jointView} from './bends.ts'
import {gameView} from '../web/scene'
import {schooling} from '../content/courses'
import {Run} from '../web/run'
import {empty,gait} from '../web/sim'
const $=(id:string)=>document.getElementById(id) as HTMLInputElement
const base=document.createElement('base');base.href='/';document.head.append(base)
const dst=$('review') as unknown as HTMLCanvasElement
const ctx=dst.getContext('2d')!,src=$('arena') as unknown as HTMLCanvasElement
const view=await gameView(src)
view.prepare(schooling)
view.r.setSize(960,540,false)
const c=new T.PerspectiveCamera(29,16/9,.05,120)
const scene=view.scene,actor=view.actor
for(const node of scene.children)if(node!==actor.root&&!(node instanceof T.Light))node.visible=false
scene.background=new T.Color(0x96a9b8)
scene.fog=new T.FogExp2(0x96a9b8,.041)
const floor=new T.Mesh(new T.PlaneGeometry(180,180).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0xa7b6bc}))
floor.receiveShadow=true;scene.add(floor)
const grid=new T.GridHelper(160,320,0x293b50,0x728793);grid.position.y=.002;scene.add(grid)
const module=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
const trace=await (await fetch('/tests/traces/school.json')).json()
trace.c=schooling
const run=new Run(module,schooling,0,0,0,0,trace)
const clips=['#ffb842','#71d4ff','#ff7e76','#70f0b4']
const labels=['LH','LF','RH','RF']
const asPoint=(v:T.Vector3)=>{const p=v.clone().project(c);return [480*(1+p.x),270*(1-p.y)] as const}
function foot(s:Float32Array,i:number){
 const [x,y,z]=s.slice(48+i*4,51+i*4)
 return new T.Vector3(x,y,z).applyAxisAngle(new T.Vector3(0,1,0),Math.PI/2-s[3]).add(new T.Vector3(s[1],s[33],-s[2]))
}
function render(target:number,cam=0,markers=true){
 const t=Math.max(0,Math.min(trace.ticks,Math.round(target)))
 const hist:T.Vector3[][]=[[],[],[],[]]
 const a=Array<T.Vector3|undefined>(4)
 run.seek(Math.max(0,t-88))
 const s=run.s
 for(;;){
  for(let i=0;i<4;i++){
   const v=foot(s,i);hist[i].push(v)
   if(!(s[15]&1<<i))a[i]=undefined;else if(!a[i])a[i]=v
  }
  if(s[0]>=t||run.finished)break
  run.step(empty())
 }
 actor.pose(s);view.land.update(s)
 const center=new T.Vector3(s[1],1.28+.61*s[17],-s[2])
 c.position.copy(new T.Vector3([0,4.6,-4.6][cam],.19,[7.35,5.9,5.9][cam]).applyAxisAngle(new T.Vector3(0,1,0),Math.PI/2-s[3])).add(center)
 c.lookAt(center);view.r.render(scene,c)
 ctx.drawImage(src,0,0)
 const soles=actor.feet.map(f=>f.getWorldPosition(new T.Vector3()))
 const error=soles.map((v,i)=>v.distanceTo(hist[i].at(-1)!))
 const drift=soles.map((v,i)=>a[i]?.distanceTo(v)??0)
 if(markers){
  ctx.fillStyle='#0c1d32eb';ctx.fillRect(0,0,960,42);ctx.fillRect(0,499,960,41)
  ctx.fillStyle='#fff';ctx.font='bold 15px monospace';ctx.fillText('THALIA   /   '+String(t).padStart(4,'0')+'   ·   '+gait[s[6]].toUpperCase()+'    '+(s[8]>0?'R':'L')+'   ·   '+s[4].toFixed(2)+' m/s    ·   PHASE '+s[7].toFixed(2)+'   ·   GRID 0.5 m',20,26)
  for(let i=0;i<4;i++){
   ctx.lineWidth=2;ctx.strokeStyle=ctx.fillStyle=clips[i]
   ctx.beginPath()
   for(const v of hist[i].slice(-26))ctx.lineTo(...asPoint(v))
   ctx.stroke()
   const v=soles[i],p=asPoint(v)
   ctx.beginPath();ctx.arc(...p,5,0,2*Math.PI);ctx.stroke()
   if(a[i]){
    ctx.fill();ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...asPoint(v.clone().add(new T.Vector3(0,.22,0))));ctx.stroke()
    ctx.strokeRect(p[0]-6,p[1]-6,12,12)
   }
   ctx.fillText(labels[i]+'  '+(a[i]?'LOAD '+(1000*drift[i]).toFixed(1)+' mm':'SWING')+'  '+Math.round(180*s[51+i*4]/Math.PI)+'°',20+i*235,525)
  }
 }
 const joints=$('joints').value?jointView(ctx,actor.bones,asPoint,clips,labels,$('joints').value):[]
 $('seek').value=String(t)
 // Compare the centre of each leather cross section against the physical bit
 // ring and knuckle. Measure vertices, independently of the actor targets.
 const straps=actor.reins.map(([strap],j)=>{
  const attr=strap.leather.geometry.getAttribute('position')
  const centre=(first:number)=>{
   let v=new T.Vector3()
   for(let k=0;k<6;k++)v.add(new T.Vector3().fromBufferAttribute(attr,first+k))
   return v.multiplyScalar(1/6)
  }
  const bit=new T.Vector3(1.377,1.507,.109*(j?1:-1)).applyMatrix4(actor.head.matrix)
  const ring=Math.abs(centre(0).distanceTo(bit)-.042)
  const grip=centre(attr.count-6).distanceTo(actor.limbs[j].hand.position)
  return [ring,grip,...centre(60).toArray()]
 })
 const tail=actor.tail.ends.map(t=>t.toArray())
 return {joints,straps,tail,tick:t,mask:s[15],error:Math.max(...error),drift:Math.max(...drift),hands:actor.limbs.map(b=>b.hand.position.toArray()),seat:actor.torso.position.toArray(),matrices:actor.bones.map(b=>b.matrix.toArray())}
}
let playing=false,previous=0
const paint=(n=+$('seek').value)=>render(n,($('camera') as unknown as HTMLSelectElement).selectedIndex,$('debug').checked)
$('seek').max=String(trace.ticks)
for(const key of ['camera','debug','seek','joints'])$(key).oninput=()=>{cursor=+$('seek').value;paint()}
let cursor=+$('seek').value
function jump(t:number){if(playing)play();paint(t);cursor=+$('seek').value}
$('prev').onclick=()=>jump(+$('seek').value-1)
$('next').onclick=()=>jump(+$('seek').value+1)
$('moment').onchange=()=>{if($('moment').value)jump(+$('moment').value);$('moment').value=''}
function play(){playing=!playing;$('play').textContent=playing?'Pause':'Play';previous=performance.now()}
$('play').onclick=play
function frame(now:number){
 if(playing){cursor+=(now-previous)*.12*(+$('rate').value);if(cursor>trace.ticks){play();cursor=0}paint(cursor);previous=now}
 requestAnimationFrame(frame)
}
paint();requestAnimationFrame(frame)
Object.assign(window,{study:render})
