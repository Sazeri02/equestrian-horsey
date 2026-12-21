import {receiveLight} from './riding-light'
import {loadBrush} from './brush'
import type {Rails} from './rail-motion'
import {loadWoodland} from './woodland'
import {loadCypress} from './woodwork'
import {loadAnnuals} from './annuals'
import {loadSkies} from './weather'
import {peakShade} from './peak'
import {saddleView} from './saddle-view'
import {deposit} from './deposit'
import {crosslight} from './crosslight'
import {exposure} from './panning'
import {boom,portraitFocus,lensHeight,portraitAngle,waterLift} from './portrait-lens'
import {loadLight} from './stadium-light'
import {loadFootingScans} from './footing-scans'
import {cover} from './cover'
import {stops} from '../content/circuit'
import {cinematicModel} from './detail'
import {stand,standLens} from './grandstand'
import {daylight} from './daylight'
import {surfaceView} from './surface-view'
import {joinedInstances} from './batches'
import {edgePass} from './resolve'
import {pursuit,chaseFrame} from './pursuit'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Course} from '../content/courses'
import {V,clip,mix,withDetail} from './mesh'
import {pair} from './pair'
import {venue,illumination} from './venue'
import {traceGallery} from './looking-glass'
import {waterMirror} from './water-mirror'
import {renderer} from './render'
import {angle,currentRevision} from './sim'
export const cameras=['Follow','Tactical','Rider','Trackside','Overhead','Portrait','Footwork','Grandstand','Close-up']
const {sin,cos,PI}=Math
export async function gameView(canvas:HTMLCanvasElement){
 const {r,gpu,software,backend}=await renderer(canvas)
 const receive=backend==='WebGPU'?(await import('./gpu-riding-light')).receiveGPU:undefined
 const glass=backend==='WebGPU'?(await import('./gpu-glass')).glassGPU:undefined
 const face=backend==='WebGPU'?(await import('./gpu-face')).complexion:undefined
 const coat=backend==='WebGPU'?await import('./gpu-coat'):undefined
 const audience=backend==='WebGPU'?(await import('./gpu-terrace')).followPair:undefined
 const soil=backend==='WebGPU'?await import('./gpu-soil'):undefined
 const shelter=backend==='WebGPU'?(await import('./gpu-cover')).shelter:undefined
 const lens=backend==='WebGPU'?(await import('./gpu-lens')).lens:undefined
 let optics:ReturnType<NonNullable<typeof lens>>|undefined
 const smooth=software&&r instanceof T.WebGLRenderer?edgePass(r):undefined
 let occlusion:ReturnType<typeof edgePass>|undefined
 let tracking:ReturnType<typeof edgePass>|undefined
 const surface=surfaceView()
 const backdrop=document.createElement('canvas');canvas.before(backdrop);backdrop.id='behind';backdrop.hidden=true
 let saved=false
 const loader=new GLTFLoader()
 // The full mesh is kept for close-ups. Lower geometry density is optional.
 const [{scene:model}]=await Promise.all([loader.loadAsync('./thalia.glb'),loadFootingScans(),loadLight(),loadSkies(),loadAnnuals(),loadCypress(),loadBrush(),loadWoodland()])
 let lightModel:T.Group|undefined
 const optional=loader.loadAsync('./thalia-lite.glb').then(asset=>{lightModel=asset.scene}).catch(()=>{})
 if(software)await optional
 const camera=new T.PerspectiveCamera(46,innerWidth/innerHeight,.04,1800)
 let sc:T.Scene,land:ReturnType<typeof venue>,actor:ReturnType<typeof pair>,course:Course,horse=-1,low=false
 let reflection:ReturnType<typeof waterMirror>
 let comparison:ReturnType<typeof pair>|undefined
 const ghostInk=new T.MeshBasicMaterial({color:0x87f7fc,transparent:true,opacity:.27,depthWrite:false})
 // A single, depth-tested material keeps the ghost visually distinct. Fade
 // it at overlap so the player and the flags stay legible during a jump.
 function showGhost(s?:Float32Array,player?:Float32Array,turn?:number){
  if(!s||!player||course.mode!==2){
   if(comparison)comparison.root.visible=false
   return
  }
  const gap=Math.hypot(s[1]-player[1],s[2]-player[2])
  if(!comparison)prepareGhost()
  const actor=comparison!
  actor.root.visible=gap>2.3&&gap<75
  if(!actor.root.visible)return
  ghostInk.opacity=.23*clip((gap-2.3)/2.2)*clip((75-gap)/25)
  actor.pose(s,s[0]/120,0,Infinity,false,1,turn)
 }
 function prepareGhost(){
  if(comparison)return
  comparison=withDetail(true,()=>pair(lightModel||model,0,2,true,course))
  comparison.root.visible=false
  comparison.root.traverse(o=>{
   if(o instanceof T.Mesh){o.material=ghostInk;o.castShadow=o.receiveShadow=false}
  })
  sc.add(comparison.root)
 }
 const chase=pursuit()
 let banks:ReturnType<typeof crosslight>|undefined
 let canopy:ReturnType<typeof cover>|undefined
 let restoreIndirect:(()=>void)|undefined
 let restoreSun:(()=>void)|undefined
 let trackHorn:((tick:number)=>void)|undefined
 let streams:(()=>void)[]=[]
 let yaw=0,reset=true,scale=1,offset=0,tilt=0
 const resize=(s=scale)=>{
  const w=Math.round(innerWidth*s),h=Math.round(innerHeight*s)
  scale=s
  if(canvas.width!==w||canvas.height!==h){
   saved=false;r.setSize(w,h,false)
  }
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 }
 resize(Math.min(1.32,devicePixelRatio));window.addEventListener('resize',()=>resize())
 let closeModel:T.Group|undefined,cinematic=false,compactVenue=false
 function prepare(c:Course,h=0,perf=false,rich=false,reduceScenery=false){
  rich=rich&&!perf
  const light=perf||!!(reduceScenery&&software&&smooth)
  reset=true;offset=tilt=0;saved=false
  showGhost()
  if(course===c&&h===horse&&low===perf&&rich===cinematic&&light===compactVenue){land.clear();return}
  optics?.dispose();optics=undefined
  if(cinematic!==rich||light!==compactVenue){
   tracking?.dispose();tracking=undefined
   occlusion?.dispose()
   occlusion=undefined
  }
  if(rich&&!occlusion&&r instanceof T.WebGLRenderer)occlusion=edgePass(r,true,light)
  if(sc){
   sc.userData.airlight?.field.dispose()
   land.border?.restore()
   land.relay?.dispose()
   reflection?.dispose();reflection=undefined
   if(course?.mode===1||course?.mode===2)sc.environment?.dispose()
   restoreIndirect?.();restoreIndirect=undefined;land.indirect?.dispose()
   restoreSun?.();restoreSun=undefined
   banks?.release();banks=undefined
   canopy?.release();canopy=undefined
   let mats=new Set<T.Material>(),geos=new Set<T.BufferGeometry>()
   sc.traverse(o=>{
    if(o instanceof T.Mesh){mats.add(o.material);geos.add(o.geometry);if(o instanceof T.InstancedMesh)o.dispose()}
    if(o instanceof T.DirectionalLight)o.shadow.dispose()
    if(o instanceof T.SkinnedMesh)o.skeleton.dispose()
    if(o instanceof T.Sprite){o.material.map?.dispose();o.material.dispose()}
   })
   mats.forEach(m=>{if(m instanceof T.MeshStandardMaterial||m instanceof T.MeshBasicMaterial||m instanceof T.MeshLambertMaterial)m.map?.dispose();if(m instanceof T.MeshPhysicalMaterial)m.bumpMap?.dispose();m.dispose()});geos.forEach(g=>g.dispose())
  }
  comparison=undefined
  sc=new T.Scene();compactVenue=light;cinematic=rich;low=perf;course=c;horse=h
  if(backend==='WebGL 2')r.shadowMap.type=T.PCFSoftShadowMap
  withDetail(perf,()=>{
   // Keep the full horse and rider in close views even on software GL.
   land=withDetail(light,()=>venue(sc,c,light,cinematic))
   if(cinematic)traceGallery(sc,{...illumination(c),night:c.night},glass)
   audience?.(sc)
   streams=[]
   if(smooth&&c.mode!==2){
    for(const o of sc.children.slice())if(o instanceof T.InstancedMesh&&o.userData.cell){
     sc.remove(o);sc.add(joinedInstances(o).mesh)
    }
    const grass=land.turfLayer
    if(grass)for(const o of [grass.clumps,grass.flat,grass.soil]){
     const {mesh,write}=joinedInstances(o,true)
     sc.remove(o);sc.add(mesh);streams.push(write)
    }
   }
   actor=pair(cinematic?(closeModel??=cinematicModel(model)):perf&&lightModel?lightModel:model,h,c.mode,perf,c,!!coat);sc.add(actor.root)
   land.relay?.track(actor)
   if(cinematic)reflection=waterMirror(sc,land.key,actor.root,actor.rider)
   if(cinematic&&land.relay)land.relay.bind(actor.horse,(model.getObjectByName('Thalia') as T.SkinnedMesh).geometry)
   const marks=land.turfLayer?.records??land.court?.grid.impressions
   const pickup=marks&&deposit(actor.feet,!!land.court,c.circuit?.site??0)
   trackHorn=pickup&&marks?tick=>pickup(marks,tick):undefined
   coat?.corneas(actor.head)
   coat?.guardLight(actor.root)
   coat?.paleLocks(actor.tail.mesh)
   coat?.groom(actor.horse,actor.coatState,perf,c.circuit?.mount??h)
   face?.(actor.face,land.key)
   soil?.grain(sc,c)
   if(shelter&&!(r instanceof T.WebGLRenderer)&&(c.mode===0||c.mode===3)&&!c.night)canopy=shelter(r,sc,actor.root,land.key,c.circuit?.site??0)
   if(backend==='WebGL 2'&&(c.mode===0||c.mode===3)&&!c.night)canopy=cover(sc,actor.root,c.circuit?.site??0,c.night)
   if(c.night&&(c.mode===0||c.mode===3)){
    const room=stops[c.circuit?.site??0].scene
    if(room==='athens'||room==='hall')banks=crosslight(sc,actor,light,soil?.bankLight,room==='hall')
   }
   if(backend==='WebGL 2')peakShade(actor.face)
   if(land.indirect)restoreIndirect=r instanceof T.WebGLRenderer?receiveLight(actor.root,land.indirect):receive?.(r,actor.root,land.indirect)
   if(smooth&&light)restoreSun=daylight(sc)
   // The WebGPU material graph requests normals even for the
   // unlit ridge strips, park canopies and distant colour meshes.
   // Only fill missing attributes on these static shapes. Leave
   // posed garments and hair to their own per-frame updates.
   if(backend==='WebGPU')sc.traverse(o=>{
    // Three computes the light matrix before the first shadow render
    // changes the camera to WebGPU depth. Set the same clip range on
    // both sides of that comparison from the first draw in each venue.
    if(o instanceof T.DirectionalLight&&o.castShadow){
     o.shadow.camera.coordinateSystem=T.WebGPUCoordinateSystem
     o.shadow.camera.updateProjectionMatrix()
    }
    if(o instanceof T.Mesh&&o.material instanceof T.MeshBasicMaterial&&
     o.geometry.attributes.position&&!o.geometry.attributes.normal)o.geometry.computeVertexNormals()
   })
  })
 }
 // Keep the shadow window on the same tick as the moving geometry,
 // including replays rendered through a custom inspection camera.
 function syncInstances(tick?:number){
  canopy?.update();banks?.update()
  if(tick!==undefined)trackHorn?.(tick)
  for(const write of streams)write()
 }
 function draw(s:Float32Array,dt:number,time:number,cam:number,comfort=false,dist=6.1,fov=47,salute=0,bottomInset=0,touchdown=Infinity,hindLens=false,earlierSeat=false,prepared=1,turn=s[32],look={head:0,eye:0},revision=currentRevision,travel=0,shoes?:number[],rails?:Rails){
  actor.pose(s,time,salute,touchdown,earlierSeat,prepared,turn,look,revision,shoes);land.update(s,cam,touchdown,shoes,rails)
  syncInstances(s[0])
  const aspect=camera.aspect,x=s[1],z=-s[2],y=s[33],h=s[17],home=cam===-1,narrow=aspect<1.1
  const arena=course.mode===0||course.mode===3
  const follow=chase(s,reset,comfort,aspect)
  const frame=chaseFrame(follow,dist,fov,aspect)
  yaw=cam===0&&arena?frame.yaw:reset||comfort?s[3]:yaw+angle(s[3]-yaw)*(1-Math.exp(-dt*10))
  reset=false
  let a=yaw+offset,dx=sin(a),dz=-cos(a),ox=-dz,oz=dx
  const pt=(d:number,l:number,side=0)=>V(x+dx*d+ox*side,y+l,z+dz*d+oz*side)
  let pos=pt(-dist,3.27+.36*h),target=pt(2.06,1.08+.28*h)
  actor.rider.visible=cam!==2
  if(home){
   let drift=comfort?0:sin(time*.19)
   pos=pt(2.44+.028*drift,1.81+.016*drift,-2.05-.027*drift)
   target=pt(narrow?1.035:1.161,1.795,-.02)
   fov=narrow?42:Math.min(37,45/aspect)
   camera.setViewOffset(innerWidth,innerHeight,-innerWidth*(narrow?.117:.191),narrow?innerHeight*.248:0,innerWidth,innerHeight)
  }else{
   camera.clearViewOffset()
   if(cam===1){pos=pt(-9,7.2+.22*h);target=pt(2.7,.6);fov=51}
   if(cam===2){
    const seat=saddleView(actor.face.position,h,turn,look.head,comfort)
    pos=pt(seat.forward,seat.up,seat.side)
    target=pt(seat.forward+11.74,seat.up-.59-.25*h,seat.side+seat.look)
    fov=68
   }
   if(cam===3){pos=pt(1,1.25+.41*h,6.4);target=pt(.19,1.26+.74*h);fov=narrow?61:33}
   if(cam===3&&bottomInset>0){
    const half=Math.max(1.93/(1-bottomInset),2.04/aspect)
    fov=2*Math.atan(half/6.4)*180/PI
    target=pt(.15,1.285+.55*h)
    camera.setViewOffset(innerWidth,innerHeight,0,.5*innerHeight*bottomInset,innerWidth,innerHeight)
   }
   if(cam===7){
    pos=pt(stand.ahead,stand.up+.41*h,stand.side)
    target=pt(stand.focus,1.26+.74*h)
    fov=standLens(aspect,bottomInset)
    if(bottomInset>0)camera.setViewOffset(innerWidth,innerHeight,0,.5*innerHeight*bottomInset,innerWidth,innerHeight)
   }
   if(cam===6){
    // Look from the side of the supporting foot. Keep the hoof and point
    // of the shoulder above the transport on both screen orientations.
    const half=Math.max(.93/(1-bottomInset),1.15/aspect)
    fov=2*Math.atan(half/3.31)*180/PI
    pos=pt(hindLens?-.98:.46,1.16+.79*h,hindLens?-3.31:3.31)
    target=pt(hindLens?-.62:.47,.71+.80*h)
    camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*bottomInset*.5,innerWidth,innerHeight)
   }
   if(cam===8){
    // A dedicated replay lens follows the rider's head in world space.
    // Orbit changes the viewing direction without moving the target.
    const face=actor.face.position
    const anchor=face.clone().applyQuaternion(actor.root.quaternion).add(actor.root.position)
    target=anchor.add(V(0,.004,0))
    pos=target.clone().add(V(.54*dx+.88*ox,.142,.54*dz+.88*oz))
    fov=2*Math.atan(Math.max(.215/(1-bottomInset),.203/aspect)/1.042)*180/PI
    camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*bottomInset*.5,innerWidth,innerHeight)
   }
   if(cam===4){
    const roof=stops[course.circuit?.site??0].scene
    const indoor=roof==='hall'||roof==='glass'
    pos=pt(-.1,indoor?20:32);target=pt(0,0);fov=indoor?82:59
   }
   if(cam===5&&arena){
    pos=pt(boom.ahead,0,boom.side)
    pos.y=y+lensHeight(pos.x,pos.z,h)+waterLift(course,pos.x,pos.z)
    target=pt(boom.focus,portraitFocus(h))
    fov=portraitAngle(aspect,bottomInset)
    if(bottomInset>0)camera.setViewOffset(innerWidth,innerHeight,0,.5*innerHeight*bottomInset,innerWidth,innerHeight)
   }else if(cam===5){pos=pt(3.82,1.56+.4*h,-3.9);target=pt(.53,1.38+.65*h);fov=32}
   if(cam===5&&bottomInset>0&&course.id==='school'){
    // A side view of both hands and the shoulder line at the vertical.
    const half=Math.max(1.04/(1-bottomInset),1.31/aspect)
    pos=pt(.38,1.79+.76*h,3.68);target=pt(.31,1.80+.76*h)
    fov=2*Math.atan(half/3.68)*180/PI
    camera.setViewOffset(innerWidth,innerHeight,0,.5*innerHeight*bottomInset,innerWidth,innerHeight)
   }
   if(cam===5&&course.mode===1&&bottomInset>0){
    // Keep the open right hand and helmet above the replay controls.
    pos=pt(1.44,2.27,2.99);target=pt(.17,1.953)
    fov=2*Math.atan(Math.max(.70/(1-bottomInset),.9/aspect)/3.26)*180/PI
    camera.setViewOffset(innerWidth,innerHeight,0,.48*innerHeight*bottomInset,innerWidth,innerHeight)
   }
   if(cam===0&&!narrow){pos=pt(-dist,3.42+.39*h,.52);target=pt(2.5,.96+.36*h,.47)}
   if(cam===0&&narrow){pos=pt(-dist*1.17,4.2+.38*h);fov=57}
   if(cam===0&&arena&&!narrow){
    const {back,height:high}=frame
    pos=pt(-back,high)
    target=pt(2.5,high-frame.drop,follow.look)
    // Leave the transport bar clear on replay.
    if(bottomInset>0)camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*bottomInset*.54,innerWidth,innerHeight)
   }
   if(cam!==2&&cam!==4&&cam!==8&&course.mode!==2){
    const xbound=course.mode===1?19.35:44.7,zmin=course.mode===1?-69.45:-59.6,zmax=course.mode===1?9.5:59.6
    if(Math.abs(pos.x)>xbound||pos.z<zmin||pos.z>zmax)pos.y=Math.max(cam===7?stand.up:3.69,pos.y)
   }
   pos.y=Math.max(.4+y,pos.y+tilt)
  }
  // On a tall viewport retain enough foreground to show the ground down to the controls.
  camera.near=cam===6?Math.min(2.76,.38+2.17*aspect):.04
  camera.fov=fov;camera.position.copy(pos);camera.lookAt(target);camera.updateProjectionMatrix()
  camera.updateMatrix()
  land.border?.select(camera,canvas.height)
  land.selectSockets(camera,canvas.height)
  const pan=exposure(cam,comfort,s[4],s[3],camera.matrix.elements[0],camera.matrix.elements[2],pos.distanceTo(target),course.night)
  if(!home||!saved)land.relay?.update(r,actor.root,actor.rider,s[0],h,camera,travel)
  if(!home)reflection?.update(r,camera)
  backdrop.hidden=!home
  if(home){
   const scenery=sc.children.filter(o=>o!==actor.root&&!(o instanceof T.Light))
   if(!saved){
    // The backdrop is blurred by six CSS pixels. Draw only that pass
    // into a smaller viewport on software GL. Keep the full drawing
    // buffer for the animated portrait and restore it before rendering.
    const half=software&&r instanceof T.WebGLRenderer
    const viewport=half?r.getViewport(new T.Vector4()):undefined
    const w=half?Math.ceil(canvas.width/2):canvas.width
    const h=half?Math.ceil(canvas.height/2):canvas.height
    actor.root.visible=false
    try{
     if(half)r.setViewport(0,0,w,h)
     r.render(sc,camera)
     backdrop.width=w;backdrop.height=h
     backdrop.getContext('2d')!.drawImage(canvas,0,canvas.height-h,w,h,0,0,w,h)
     saved=true
    }finally{
     if(viewport)r.setViewport(viewport.x,viewport.y,viewport.z,viewport.w)
     actor.root.visible=true
    }
   }
   const seen=scenery.map(o=>o.visible);scenery.forEach(o=>o.visible=false);r.render(sc,camera)
   scenery.forEach((o,j)=>o.visible=seen[j])
  }else{
   const gl=r instanceof T.WebGLRenderer
   try{
    surface.begin(sc,camera,compactVenue,!gl)
    if((cam===8||pan)&&occlusion&&!comfort)occlusion(sc,camera,cam===8?pos.distanceTo(target):0,pan)
    else if(occlusion)occlusion(sc,camera)
    else if(pan&&pan.y>0&&gl){
     tracking??=edgePass(r,false,!!smooth,true)
     tracking(sc,camera,0,pan)
    }
    else if(lens&&!gl&&(cinematic||pan&&pan.y>0)){
     optics??=lens(r,sc,camera,!cinematic)
     optics.render(cam===8&&!comfort?pos.distanceTo(target):0,comfort?undefined:pan)
    }
    else if(compactVenue&&smooth)smooth(sc,camera)
    else r.render(sc,camera)
   }finally{surface.end()}
  }
 }
 return {backend,gpu,software,r,get reflection(){return reflection},listener:()=>({u:camera.position.x,v:-camera.position.z,rightX:camera.matrixWorld.elements[0],rightV:-camera.matrixWorld.elements[2]}),prepare,prepareGhost,showGhost,draw,syncInstances,resize,get scale(){return scale},get scene(){return sc},get actor(){return actor},get land(){return land},rotate:(x:number,y:number)=>{offset+=x;tilt=clip(tilt+y,-1.3,5)},reset:()=>{reset=true;offset=tilt=0}}
}
