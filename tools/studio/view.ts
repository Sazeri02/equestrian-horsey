import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {pair} from '../../web/pair'
import {Run} from '../../web/run'
import {withDetail,V} from '../../web/mesh'
import {schooling} from '../../content/courses'
import trace from '../../tests/traces/school.json'
declare const ASSETS:string[]
const id=(name:string)=>document.getElementById(name)!
const button=(name:string)=>id(name) as HTMLButtonElement
const select=(name:string)=>id(name) as HTMLSelectElement
const input=(name:string)=>id(name) as HTMLInputElement
const binary=(slot:number)=>Uint8Array.from(atob(ASSETS[slot]),c=>c.charCodeAt(0))
const note:Record<string,string>={
 coat:'The same coat, rider and tack as the stadium ride. Turn the light to see the reflection over the shoulder.',
 flow:'Gold arrows follow the hair field stored on the horse. Look for the whorl on the forehead and the turn above the flank.',
 clay:'Neutral clay shows the shape of the sculpt and where the skin compresses as the knees fold.',
 colour:'Unlit pigment before the shader adds the white marking detail, moisture and hair texture.',
 ao:'Dark areas receive less light from their surroundings. This layer comes from the horse in the rest pose.',
 curve:'Pale edges bend outwards. Darker areas curve inwards. The layer helps reveal the modelling around the jaw and elbows.',
 damp:'Bright areas show where sweat can darken the coat as the horse works. The live ride controls the amount.',
 skin:'The lighter areas around the eyes and muzzle have shorter hair and a softer surface response.',
 wire:'Triangle edges reveal the change in mesh density between Full and Performance.'
}
async function start(){
 const canvas=id('arena') as HTMLCanvasElement
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.012,60)
 const controls=new OrbitControls(camera,canvas)
 controls.enablePan=false;controls.minDistance=.24;controls.maxDistance=18
 const fill=new T.HemisphereLight(0xf8fbff,0xd7cfc4,1.67)
 const key=new T.DirectionalLight(0xfff5e7,2.32)
 const rim=new T.DirectionalLight(0xe7efff,1.04)
 rim.position.set(-4,2,-3)
 scene.add(key,fill,rim)
 const loader=new GLTFLoader()
 const wasm=await WebAssembly.compile(binary(2))
 const run=new Run(wasm,schooling,0,trace.help,0,0,{...trace,c:schooling} as any)
 const make=async(i:number)=>{
  const model=(await loader.parseAsync(binary(i).buffer,'')).scene
  const actor=withDetail(i===1,()=>pair(model,0,0,i===1))
  const mesh=actor.horse,geom=mesh.geometry,fields=geom.attributes
  const other:T.Object3D[]=[]
  actor.root.traverse(o=>{if(o!==mesh&&(o as T.Mesh).isMesh&&o.visible)other.push(o)})
  const materials:Record<string,T.Material>={
    coat:mesh.material as T.Material,flow:mesh.material as T.Material,
    colour:new T.MeshBasicMaterial({vertexColors:true}),
    wire:new T.MeshBasicMaterial({color:0xe5b96b,wireframe:true}),
    clay:new T.MeshStandardMaterial({color:0xb6bac4,roughness:.76})
  }
  for(const [k,ch] of Object.entries({ao:'x',curve:'y',damp:'z',skin:'w'})){
   const m=new T.MeshBasicMaterial()
   m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec4 _hide; varying float wMask;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wMask=_hide.'+ch+';')
    shader.fragmentShader='varying float wMask;\n'+shader.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vec3(wMask*wMask);')
   }
   m.customProgramCacheKey=()=>'visualize-'+ch
   materials[k]=m
  }
  // Thin the arrows in rest space so their locations stay stable through flight.
  const keep:number[]=[],cells=new Set<string>()
  const point=V()
  for(let k=0;k<fields.position.count;k++){
   point.fromBufferAttribute(fields.position,k)
   const cell=point.toArray().map(n=>Math.floor(n/.055)).join(':')
   if(cells.has(cell))continue
   cells.add(cell);keep.push(k)
  }
  const heads=new T.BufferGeometry(),attr=new T.BufferAttribute(new Float32Array(18*keep.length),3)
  heads.setAttribute('position',attr)
  const arrows=new T.LineSegments(heads,new T.LineBasicMaterial({color:0xffde84}))
  arrows.frustumCulled=false
  actor.root.add(arrows)
  function align(){
   const p=V(),n=V(),t=V(),bin=V(),v=V(),q=V()
   const map=(k:number,d:T.Vector3)=>mesh.applyBoneTransform(k,d.multiplyScalar(.01).add(v)).sub(p).normalize()
   let slot=0
   for(const k of keep){
    v.fromBufferAttribute(fields.position,k)
    mesh.getVertexPosition(k,p)
    map(k,n.fromBufferAttribute(fields.normal,k))
    map(k,t.fromBufferAttribute(fields._groom,k).multiplyScalar(2).subScalar(1))
    bin.crossVectors(n,t).normalize()
    const length=.014+fields._groom.getW(k)*.012
    p.addScaledVector(n,.006)
    function mark(a:number,b=0){
     q.copy(p).addScaledVector(t,a*length).addScaledVector(bin,b*length)
     attr.setXYZ(slot++,q.x,q.y,q.z)
    }
    mark(-.52);mark(.52);mark(.18,-.23);mark(.52);mark(.18,.23);mark(.52)
   }
   attr.needsUpdate=true
  }
  return {actor,materials,other,arrows,align}
 }
 const models=await Promise.all([make(0),make(1)])
 let lod=0,last=V(),dirty=true,pending=false
 const stage=id('stage'),slider=input('tick'),lamp=input('light')
 const rig=()=>models[lod]
 const focus=select('focus'),layer=select('layer')
 const anchor=(b:number,x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(rig().actor.bones[b].matrix)
 function frame(){
  const a=rig().actor,top=run.s[17]*.77
  switch(focus.value){
   case 'face':return [anchor(2,1.25,1.878,-.095),V(.42,.10,-.84)]
   case 'brow':return [anchor(2,1.318,1.938,0),V(.76,.36,-.09)]
   case 'nose':return [anchor(2,1.443,1.58,-.055),V(.33,.08,-.65)]
   case 'neck':return [anchor(0,.543,1.315,.234),V(.58,.13,1.12)]
   case 'seat':{
    const hips=a.torso.position
    return [V(.354+.40*hips.x,hips.y+.132,0),V(.155,.126,2.69)]
   }
   case 'tail':{
    const dock=anchor(0,-.917,1.506,0)
    const tip=a.tail.ends[0].clone().applyMatrix4(a.bones[0].matrix)
    return [dock.lerp(tip,.42),V(-.54,.18,2.96)]
   }
   case 'flank':return [anchor(0,-.58,1.201,.225),V(-.33,.18,1.32)]
   case 'knee':return [anchor(16,.62,.544,.167),V(.17,.11,1.91)]
   case 'boot':return [a.limbs[1].shoe.getWorldPosition(V()),V(.17,-.10,.94)]
   case 'profile':return [V(.08,1.30+top,0),V(.08,.20,5.56)]
   default:return [V(.16,1.35+top,0),V(2.29,.69,4.55)]
  }
 }
 function paint(){
  pending=false
  if(!dirty)return
  dirty=false
  renderer.render(scene,camera)
  canvas.dataset.frame=[lod,focus.value,layer.value,run.s[0],lamp.value].join('/')
 }
 function request(){
  dirty=true
  if(!pending){pending=true;requestAnimationFrame(paint)}
 }
 function aim(reset:boolean){
  const [target,offset]=frame()
  if(reset){
   camera.position.copy(target).addScaledVector(offset,Math.max(1,1.5/camera.aspect)*1.075)
  }else camera.position.add(target.clone().sub(last))
  last.copy(target);controls.target.copy(target);controls.update();request()
 }
 function pose(reset=false){
  const {actor,other,materials,arrows,align}=rig()
  for(const m of models)if(m.actor!==actor)scene.remove(m.actor.root)
  if(!actor.root.parent)scene.add(actor.root)
  run.seek(+slider.value)
  actor.pose(run.s,run.s[0]/120,0,run.landingAt())
  // The support plane and trajectory stay at the origin in this studio.
  actor.root.position.set(0,0,0);actor.root.rotation.set(0,0,0)
  actor.root.updateMatrixWorld(true)
  const mode=layer.value
  actor.horse.material=materials[mode]
  for(const o of other)o.visible=mode==='coat'
  arrows.visible=mode==='flow'
  if(arrows.visible)align()
  if(focus.value==='seat'){
   const incline=V(0,1,0).applyQuaternion(actor.torso.quaternion)
   const lean=Math.atan2(incline.x,incline.y)*180/Math.PI
   const {arm,sleeve,hand}=actor.limbs[1]
   const upper=arm.position.clone().sub(sleeve.position)
   const lower=hand.position.clone().sub(sleeve.position)
   const elbow=upper.angleTo(lower)*180/Math.PI
   id('note').textContent='Forward lean '+lean.toFixed(1)+'°  ·  Right elbow '+elbow.toFixed(1)+'°. Lean is measured from vertical. A straight elbow would read 180°.'
  }else id('note').textContent=note[mode]
  id('detail').textContent=(lod?'18,000':'80,000')+' triangles · 21 joints · WebGL 2'
  id('time').textContent='Tick '+run.s[0]+'  /  '+(run.s[0]/120).toFixed(3)+' s'
  id('caption').textContent=layer.selectedOptions[0].textContent+'   ·   '+(lod?'Performance':'Full')
  stage.classList.toggle('dark',['wire','ao','curve','skin','damp','colour'].includes(mode))
  for(const b of document.querySelectorAll<HTMLElement>('[data-tick]'))b.setAttribute('aria-pressed',String(b.dataset.tick===slider.value))
  button('stepPrev').disabled=slider.value===slider.min;button('stepNext').disabled=slider.value===slider.max
  for(const [k,b] of ['full','compact'].entries())button(b).setAttribute('aria-pressed',String(lod===k))
  aim(reset)
 }
 function resize(){
  const w=stage.clientWidth,h=stage.clientHeight
  const scale=Math.min(devicePixelRatio,1.5,Math.sqrt(1750000/(w*h)))
  renderer.setSize(Math.round(w*scale),Math.round(h*scale),false)
  camera.aspect=w/h;camera.updateProjectionMatrix();aim(true)
 }
 function light(){
  const rad=+lamp.value*Math.PI/180
  key.position.set(Math.sin(rad)*5,3,Math.cos(rad)*5)
  id('angle').textContent=lamp.value+'°';request()
 }
 function adjust(angle:number,gain:number){
  const v=camera.position.sub(controls.target)
  v.applyAxisAngle(V(0,1,0),angle).multiplyScalar(gain)
  camera.position.add(controls.target);controls.update();request()
 }
 const slow=button('slow')
 let raf=0,previous=0,elapsed=0
 function stop(){
  if(raf)cancelAnimationFrame(raf)
  raf=0
  slow.textContent='Play ¼×';slow.setAttribute('aria-label','Play at quarter speed')
  slow.setAttribute('aria-pressed','false')
 }
 function advance(now:number){
  elapsed+=Math.min(100,Math.max(0,now-previous))*.030
  previous=now
  const count=Math.floor(elapsed)
  if(count>0){
   slider.stepUp(count);elapsed-=count;pose()
   if(slider.value===slider.max){stop();return}
  }
  raf=requestAnimationFrame(advance)
 }
 slow.onclick=()=>{
  if(raf){stop();return}
  if(slider.value===slider.max){slider.value=slider.min;pose()}
  previous=performance.now();elapsed=0
  slow.textContent='Pause';slow.setAttribute('aria-label','Pause playback')
  slow.setAttribute('aria-pressed','true')
  raf=requestAnimationFrame(advance)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 button('stepPrev').onclick=()=>{stop();slider.stepDown();pose()}
 button('stepNext').onclick=()=>{stop();slider.stepUp();pose()}
 button('full').onclick=()=>{lod=0;pose()}
 button('compact').onclick=()=>{lod=1;pose()}
 button('left').onclick=()=>adjust(-Math.PI/9,1)
 button('right').onclick=()=>adjust(Math.PI/9,1)
 button('out').onclick=()=>adjust(0,1.22)
 button('in').onclick=()=>adjust(0,.82)
 button('reset').onclick=()=>aim(true)
 canvas.onkeydown=e=>{
  const name=({ArrowLeft:'left',ArrowRight:'right','+':'in','=':'in','-':'out',Home:'reset'} as Record<string,string>)[e.key]
  if(name){e.preventDefault();button(name).click()}
 }
 for(const b of document.querySelectorAll<HTMLButtonElement>('[data-tick]'))b.onclick=()=>{stop();slider.value=b.dataset.tick!;pose()}
 slider.oninput=()=>{stop();pose()};lamp.oninput=light
 focus.onchange=()=>{
  if(['seat','tail'].includes(focus.value))layer.value='coat'
  pose(true)
 }
 layer.onchange=()=>{
  if(['seat','tail'].includes(focus.value)&&layer.value!=='coat'){focus.value='flank';pose(true)}
  else pose()
 }
 controls.addEventListener('change',request)
 canvas.addEventListener('webglcontextlost',()=>{stop();id('notice').textContent='Graphics were interrupted. Reload the study to restart.'})
 canvas.addEventListener('webglcontextrestored',()=>{id('notice').textContent='';request()})
 new ResizeObserver(resize).observe(stage)
 light();pose(true);resize();paint()
 id('notice').textContent=''
}
start().catch(e=>{console.error(e);id('notice').textContent='This viewer needs WebGL 2 and WebAssembly. Open the comparison page for the saved views.'})
