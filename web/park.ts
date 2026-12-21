import {tracedLeaves} from './leaf-atlas'
import {canopySun} from './park-light'
import * as T from 'three'
import {foliage,treeShape,type Species,type Plant} from './groves'
import {V,rand} from './mesh'
import {cornerFill} from './bank'
import {stops} from '../content/circuit'

// Distances up the two intersecting banks from the track corner, then
// crown radius and height. Leave the stair landings and flag bases clear.
const undergrowth=[
 [2.8,5.2,1.11,1.24],[4.2,5.7,1.39,1.57],[5.2,7.3,1.72,2.44],
 [7.4,6.2,1.48,2.27],[9.5,3.8,1.42,1.62],[11.3,5,1.8,2.82],
 [12.4,7.8,1.52,1.78],[11.6,10.5,2.3,2.13],[8.1,10.8,2.12,2.88],
 [6,13.2,1.64,2.15],[2.4,10.1,1.49,1.87],[3.5,9.3,1.43,2.16],[2.1,13.3,1.37,1.94]
]
const olives=[[4.8,10.9,2.35,4.1],[8.7,11.9,2.7,5.9],[11.9,7,2.55,4.57]]
function returnBank(p:Plant,side:number,[u,v,w,h]:number[]){
 const x=u+.34*Math.sin(p.yaw),z=v+.32*Math.cos(p.yaw),d=Math.max(x,z)
 // The higher surface hides the other bank. Set the roots slightly
 // into the soil to allow for the small relief on both meshes.
 const soil=d<9?.43+(d-4)*(6.96*.51-.43)/5:6.96*(.51+.49*(d-9)/6.7)
 p.x=side*(45+x);p.z=-60-z;p.y=soil+cornerFill(x,z)-.22
 p.w=w;p.h=h*(1+.23*Math.sin(1.8*p.yaw))
}

// Keep trunks on the far side of each stand. The projected crowns fill
// the open returns of the banks without reaching into the track or flags.
export function garden(site:number){
 const style=stops[site].scene,plan:Plant[]=[],r=rand(31071+site*37)
 if(style==='hall'||style==='glass')return plan
 function tree(kind:Species,x:number,z:number,w:number,h:number){
  const p={kind,x,y:0,z,w,h,yaw:r()*6.283,tint:.65+r()*.65}
  plan.push(p)
  return p
 }
 const stone=style==='villa',port=style==='harbour',greek=style==='athens'
 for(const side of [-1,1]){
  if(stone)for(let i=-5;i<=5;i++){
   const h=18+r()*8
   tree('pine',side*(70+r()*5),10.8*i+r()*3,6+r()*3,h)
   if(r()<.45)tree('cypress',side*76,i*11+4,1.35,15+r()*8)
  }
  for(const sx of [-1,1]){
   const gap=port?13:greek?11:7
   for(let j=0;j<gap;j++){
    const slim=greek||stone||port||style==='crescent'
    const kind=slim&&j%4===0?'cypress':slim&&j%3===0?'pine':'olive'
    const h=6+r()*9+(kind==='cypress'?3:0)
    const p=tree(kind,sx*(54+r()*15),side*(70+r()*14),kind==='cypress'?1.1+r():3+r()*4,h)
    // The large trees belong on the level ground beyond the bank.
    // A trunk buried in the slope leaves only its highest fork visible.
    if(greek&&side<0&&(Math.abs(p.x)<60.7||p.z> -75.7)){
     const offset=28.5+1.25*Math.cos(p.yaw)
     if(Math.abs(p.x)-45> -p.z-60)p.x=sx*(45+offset)
     else p.z=-60-offset
     p.h+=1.35
    }
   }
  }
  // A second belt set well behind the buildings. Leave a lower centre
  // to preserve the distant skyline over the scoreboard.
  for(let i=-11;i<=11;i++){
   const h=(greek?8:port?10:14)+r()*(greek?8:15)
   const kind=greek||stone||port?'pine':'olive'
   if(!stone)tree(kind,side*(83+r()*23),i*7+r()*4,h*.39,h)
   const p=tree(kind,i*6+r()*6,side*(99+r()*19),h*.39,h*(Math.abs(i)<5?.72:1))
   if(greek&&side<0){
    // Two groups behind the white wall, with a dip above the gallery.
    const rise=Math.max(0,1-((p.x+30)/14)**2,1-((p.x-35)/12)**2)
    p.z+=9*rise;p.h+=3.9*rise
   }
  }
 }
 // The low belt is separate from the moving tree tops. Leave the
 // central opening behind the in-gate unobstructed.
 for(const side of [-1,1])for(const sx of [-1,1]){
  for(let i=0;i<17;i++){
   const t=i/16
   const p=tree('scrub',sx*(39+36*t+r()*2),side*(95-26*t+r()*4),2.2+3*r(),2.3+4.4*r())
   if(greek&&side<0){
    if(i<undergrowth.length)returnBank(p,sx,undergrowth[i])
    else{
     // The strip between the mast line and the white retaining wall.
     p.x=(sx<0?[-46,-44.5,-28,-26.4]:[18,19.4,41,43])[i-undergrowth.length]
     p.y=6.78;p.z=-78.83;p.w=1.08;p.h=2.26+.72*Math.sin(p.yaw)
    }
   }
  }
  for(let i=0;i<10;i++){
   const t=i/9
   const p=tree('olive',sx*(46+40*t+r()*2),side*(109-30*t+r()*6),3+3*r(),6+5*r())
   if(greek&&side<0&&i<olives.length)returnBank(p,sx,olives[i])
  }
 }
 // The harbour occupies the entire strip from the sea wall to
 // the back of the houses. Leave the corners planted and put the
 // taller belt behind the roofs, including room for branch movement.
 if(port)for(const p of plan){
  const margin=1.28*p.w+.36
  const x=Math.abs(p.x)-45,z=Math.abs(p.z)-60
  if(x>18.26-margin&&z<margin&&x<62.1+margin){
   if(z>=-1)p.z=Math.sign(p.z)*(60+margin)
   else if(x<21)p.x=Math.sign(p.x)*(45+18.26-margin)
   else p.x=Math.sign(p.x)*(107.1+margin)
  }
  if(z>18.26-margin&&x<margin&&z<62.1+margin){
   if(x>=-1)p.x=Math.sign(p.x)*(45+margin)
   else if(z<21)p.z=Math.sign(p.z)*(60+18.26-margin)
   else p.z=Math.sign(p.z)*(122.1+margin)
  }
 }
 // Move the inner belt outside the Doha gallery, including the
 // radius of the return and the crown's full reach under wind.
 if(style==='crescent')for(const p of plan){
  const u=Math.max(0,Math.abs(p.x)-45),v=Math.max(0,Math.abs(p.z)-60)
  const d=Math.hypot(u,v),clear=31+1.24*p.w
  if(d<clear&&d>0){
   p.x+=Math.sign(p.x)*u*(clear/d-1)
   p.z+=Math.sign(p.z)*v*(clear/d-1)
  }
 }
 return plan
}
// A species batch spans the entire park, so its bounding sphere alone
// cannot reject the trees behind the camera. Keep the original instance
// order and buffers. Only rewrite slots whose occupants actually change.
function treeView(trees:T.InstancedMesh){
 const g=trees.geometry
 // Three wraps static instance colours in a second attribute on WebGPU.
 // Update before the draw so the first frame after a seek gets its own tint.
 trees.instanceColor!.setUsage(T.DynamicDrawUsage)
 g.computeBoundingBox()
 // treeShape's maximum local wind displacement is .014 * 1.44,
 // with vertical and depth components .18 and -.51 times this.
 const hull=g.boundingBox!.clone().expandByVector(V(.021,.004,.011))
 const bounds:T.Box3[]=[],all=new T.Box3(),m=new T.Matrix4()
 const source=trees.instanceMatrix.array.slice(),rgb=trees.instanceColor!.array.slice()
 const slots=new Uint16Array(trees.count)
 for(let i=0;i<trees.count;i++){
  slots[i]=i
  const box=hull.clone().applyMatrix4(m.fromArray(source,16*i))
  bounds.push(box);all.union(box)
 }
 // Compute before compaction. Otherwise Three could cache just the first
 // view's bounds and reject the whole batch after a turn or a replay seek.
 trees.boundingSphere=all.getBoundingSphere(new T.Sphere())
 const frustum=new T.Frustum()
 return (clip:T.Matrix4,camera:T.Camera)=>{
  if(!trees.visible)return
  frustum.setFromProjectionMatrix(m.multiplyMatrices(clip,trees.matrixWorld),camera.coordinateSystem,camera.reversedDepth)
  let count=0,changed=false
  for(let i=0;i<bounds.length;i++){
   if(!(camera instanceof T.ArrayCamera)&&!frustum.intersectsBox(bounds[i]))continue
   if(slots[count]!==i){
    slots[count]=i;changed=true
    for(let j=0;j<16;j++)trees.instanceMatrix.array[16*count+j]=source[16*i+j]
    for(let j=0;j<3;j++)trees.instanceColor!.array[3*count+j]=rgb[3*i+j]
   }
   count++
  }
  trees.count=count
  if(changed){trees.instanceMatrix.needsUpdate=true;trees.instanceColor!.needsUpdate=true}
 }
}

// The dressage course is centred thirty metres north of the entrance.
// Cluster windbreaks beyond the seating, leaving a dip behind each short
// end and a second, less regular line against the lower slopes.
export function orchard(){
 const plan:Plant[]=[],r=rand(38917)
 function tree(kind:Species,x:number,z:number,w:number,h:number){
  plan.push({kind,x,y:-.06,z:z-30,w,h,yaw:r()*6.283,tint:.8+r()*.44})
 }
 for(const side of [-1,1]){
  for(let i=-11;i<=11;i++){
   const z=6.8*i+3*r(),h=(8+11*r())*(.81+.24*Math.cos(i*.76+side))
   tree(i%4?'pine':'cypress',side*(53+13*r()),z,i%4?h*.413:1.67,h)
   if(i%2)tree('olive',side*(46+7*r()),z-4,3.7+1.3*r(),5+4*r())
  }
  for(let i=-13;i<=13;i++){
   const x=5.6*i+3*r(),peak=Math.min(1,Math.abs(x)/23)
   // Keep part of the mountain skyline visible beyond the flags.
   const gap=(x-27*side)/21
   const h=(6+peak*(4+8*r())+3*r())*(.94-.44*Math.exp(-gap*gap))
   tree(i%3?'pine':'olive',x,side*(84+24*r()),h*(.36+.11*r()),h)
   if(i%2===0)tree('cypress',x+3,side*(70+9*r()),.94+.92*r(),h*(.6+.38*r()))
  }
  for(let i=-10;i<=10;i++){
   const x=i*4.8+r()*2
   tree('olive',x,side*(58+7*r()),2.8+1.9*r(),4.2+3.9*r())
   for(const j of [-1,1]){
    tree('scrub',x+j*1.25,side*(51+5*r()),1.9+1.3*r(),1.6+2.5*r())
   }
  }
  // Isolated spires and olive trees close the two open corners.
  for(const sx of [-1,1])for(let i=0;i<6;i++){
   const x=sx*(26+3.1*i+1.6*r()),z=side*(52-1.5*i+2*r())
   if(i===2||i===4)tree('cypress',x,z,1.04+r()*.55,7+r()*4)
   else tree('olive',x,z,3+1.1*r(),4.8+r()*3.6)
  }
 }
 return plan
}

export function park(sc:T.Scene,site:number,low:boolean,night:boolean,dress=false){
 const plan=dress?orchard():garden(site)
 if(!plan.length)return
 const sunlight=night?undefined:canopySun(plan,site,dress)
 const mat=new T.MeshBasicMaterial({map:foliage(low,true),vertexColors:true,alphaTest:.335,side:T.DoubleSide})
 const waves:((tick:number)=>void)[]=[]
 const views:ReturnType<typeof treeView>[]=[]
 for(const kind of ['olive','pine','cypress','scrub'] as const){
  const specimens=plan.filter(p=>p.kind===kind)
  const variants=kind==='scrub'||kind==='cypress'?1:3
  for(let j=0;j<variants;j++){
   const entries=specimens.filter((_,i)=>i%variants===j)
   if(!entries.length)continue
   const {geo,wind}=treeShape(kind,low,site+4+j*43,true,tracedLeaves(mat.map))
   const trees=new T.InstancedMesh(geo,mat,entries.length)
   trees.name='Park · '+kind
   for(const [i,p] of entries.entries()){
    const {x,y,z,yaw,h,w,tint}=p
    trees.setMatrixAt(i,new T.Matrix4().makeRotationY(yaw).scale(V(w,h,w)).setPosition(x,y,z))
    const warm=[2,4,9].includes(site)
    const col=night?new T.Color(.25,.3,.55):warm?new T.Color(1.35,1,.72):new T.Color(.93,1,.88)
    if(site===0&&kind==='scrub'&&y>0)col.multiply(new T.Color(.72,1.12,1.42))
    const direct=sunlight?.get(p)??1
    const lit=site===3?.65+.35*direct:direct
    col.multiply(new T.Color(.33+.73*lit,.405+.655*lit,.54+.48*lit))
    trees.setColorAt(i,col.multiplyScalar(tint))
   }
   sc.add(trees);waves.push(wind);views.push(treeView(trees))
  }
 }
 // Both renderers run this after updating the camera and before uploading
 // instances. Include independent survey cameras. The trees cast no shadows,
 // so a nested WebGPU shadow render must leave the main selection intact.
 const prior=sc.onBeforeRender,clip=new T.Matrix4()
 sc.onBeforeRender=function(...args){
  prior.apply(this,args)
  if(sc.overrideMaterial)return
  const camera=args[2]
  clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  for(const select of views)select(clip,camera)
 }
 return (s:Float32Array)=>{for(const wave of waves)wave(s[0])}
}
