import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {Impression} from '../web/footing'
import {bendAt,pressAt,shearAt} from '../web/turf'
import {schooling,ring} from '../content/courses'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
for(const [id,c] of [['school',schooling],['contact',schooling],['c',ring[2]]] as const){
 const r=JSON.parse(readFileSync('tests/traces/'+id+'.json','utf8'));r.c=c
 const run=new Run(wasm,c,0,r.help,0,0,r)
 const contacts:Impression[]=[],landings:number[]=[],masks=[0]
 while(!run.finished&&run.s[0]<r.ticks){
  run.step(empty(),e=>{
   if(e.type===12)landings.push(e.tick)
   if(e.type!==1)return
   const m=e.impression!
   assert.ok(m)
   assert.equal(run.s[15]&(1<<m.limb),1<<m.limb)
   assert.ok(run.s[49+4*e.limb]<.001,'Impression in flight')
   contacts.push(m)
  })
  masks.push(run.s[15])
 }
 for(const m of contacts){
  assert.equal(pressAt(m,m.tick-1),0)
  assert.ok(pressAt(m,m.tick)>.5)
  assert.equal(bendAt(m,m.tick-.5),0)
  assert.ok(bendAt(m,m.tick)>0&&bendAt(m,m.tick)<.2)
  assert.ok(bendAt(m,m.tick+.5)>bendAt(m,m.tick))
  if(m.off){
   assert.ok(m.off>m.tick)
   assert.ok(masks[m.off-1]&(1<<m.limb))
   assert.equal(masks[m.off]&(1<<m.limb),0)
   assert.ok(pressAt(m,m.off+600)<pressAt(m,m.off))
   assert.equal(shearAt(m,m.off-1),0)
   assert.equal(shearAt(m,m.off+400),shearAt(m,m.off+8))
   if(m.limb%2)assert.equal(shearAt(m,m.off+500),0)
  }
 }
 for(const tick of landings)assert.ok(contacts.some(m=>m.landing&&Math.abs(m.tick-tick)<25),'No landing pressure near '+tick)
 const checksum=(m:Impression,t:number)=>[m.x,m.v,m.tick,m.dir,pressAt(m,t),bendAt(m,t),shearAt(m,t)]
 const replay=new Run(wasm,c,0,r.help,0,0,r)
 for(const t of [r.ticks,150,676,732,1441,629,1199,722,723,724,760,r.ticks]){
  if(t>r.ticks)continue
  replay.seek(t)
  const a:number[][]=[]
  replay.restoreFooting(m=>a.push(checksum(m,t)))
  assert.deepEqual(a,contacts.filter(m=>m.tick<=t).map(m=>checksum(m,t)))
 }
 console.log(id,r.ticks,'ticks',contacts.length,'contacts',landings.length,'jumps',contacts.filter(m=>m.landing).length,'landing strokes',contacts.filter(m=>shearAt(m,r.ticks)>0).length,'hind scuffs')
}

// Stream through cell corners, reverse direction and revisit a landing.
// Mock only the canvas used for generating the two print textures.
import {turf} from '../web/turf'
import * as T from 'three'
const pixels={createImageData:(w:number,h:number)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:()=>{}}
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>pixels})}})
for(const low of [true,false]){
 const patch=turf(new T.Scene(),low,false,()=>false,()=>1)
 const {position,normal,color}=patch.clumps.geometry.attributes
 const a=new T.Vector3(),b=a.clone(),c=a.clone()
 let folds=0
 assert.equal(position.count,low?30:72)
 for(let j=0;j<position.count;j++){
  const y=position.getY(j)
  if(low?j===8:j%15===8){
   // The tip bends away from the crown.
   const knee=position.getY(j-2)
   assert(knee>.004&&knee<y*.65)
   assert(normal.getY(j)<normal.getY(j-2))
   folds++
  }
  assert(Math.abs(a.fromBufferAttribute(normal,j).length()-1)<.02)
  assert(color.getY(j)>color.getX(j)&&color.getX(j)>color.getZ(j))
  if(j%3===2){
   a.fromBufferAttribute(position,j-2);b.fromBufferAttribute(position,j-1);c.fromBufferAttribute(position,j)
   assert(b.sub(a).cross(c.sub(a)).length()>1e-6)
  }
 }
 assert.equal(folds,low?1:5)
 if(low)for(const j of [9,21]){
  // Forks leave from the same crown and lean in opposite directions.
  const root=a.fromBufferAttribute(position,j).lerp(b.fromBufferAttribute(position,j+1),.5)
  const tip=b.fromBufferAttribute(position,j+2),tall=c.fromBufferAttribute(position,j+5)
  assert(tip.y<tall.y&&tip.y>tall.y*.68)
  tip.sub(root);tall.sub(root)
  assert(tip.x*tall.x+tip.z*tall.z<0)
 }
 // Include metre boundaries in a moving disc around the horse. Count
 // distance to a crown centre in mm, independent of blade direction.
 const state=new Float32Array(60)
 const distances:number[]=[]
 let rootCount=0
 for(let n=0;n<24;n++){
  const x=state[1]=-18+1.73*n,v=state[2]=n*2-22
  patch.update(state)
  const {instanceMatrix:{array:m},count}=patch.clumps
  const roots:number[]=[]
  for(let i=0;i<count;i++){
   const dx=m[16*i+12]-x,dv=-m[16*i+14]-v
   if(dx*dx+dv*dv<.60*.60)roots.push(dx,dv)
  }
  rootCount+=roots.length/2
  for(let a=-20;a<=20;a++)for(let b=-20;b<=20;b++){
   if(a*a+b*b>400)continue
   let best=Infinity
   for(let i=0;i<roots.length;i+=2){
    const d=(a*.021-roots[i])**2+(b*.021-roots[i+1])**2
    if(d<best)best=d
   }
   distances.push(1000*Math.sqrt(best))
  }
 }
 distances.sort((a,b)=>a-b)
 const quantile=(p:number)=>distances[Math.floor((distances.length-1)*p)]
 const density=rootCount/(24*Math.PI*.6**2)
 console.log('Crowns per square metre, median, 99th percentile and largest distance',low,density,quantile(.5),quantile(.99),quantile(1))
 assert(Math.abs(density/(low?277:992)-1)<.04)
 assert(quantile(.99)<(low?55:30))
 assert(quantile(1)<(low?80:48))
 const s=new Float32Array(60),m=new T.Matrix4()
 const pose=(x:number,v:number,t:number)=>{
  s[0]=t;s[1]=x;s[2]=v;patch.update(s)
  const g=patch.clumps
  assert.ok(g.count<=g.instanceMatrix.count)
  const close=new Map<string,number>()
  for(let i=0;i<g.count;i++){
   g.getMatrixAt(i,m)
   const [x0,,z0]=m.elements.slice(12)
   if(Math.hypot(x0-x,z0+v)<.55)close.set(x0+','+z0,m.elements[5])
  }
  return close
 }
 const first=pose(.02,.02,600)
 // Directly packed rows retain identity entries on buffer reuse.
 function matrices(){
  const g=patch.clumps
  for(let i=0;i<g.count;i++){
   g.getMatrixAt(i,m)
   const e=m.elements
   for(const j of [1,3,4,6,7,9,11,13])assert.equal(e[j],0)
   assert.equal(e[15],1)
   assert.equal(e[0],e[10]);assert.equal(e[2],-e[8])
   assert.ok(e[5]>0&&Number.isFinite(e[5]))
   assert.ok(Math.hypot(e[0],e[2])>.99999)
   for(let j=0;j<3;j++)assert.ok(g.instanceColor!.array[3*i+j]>0)
  }
 }
 matrices()
 assert.ok(first.size>(low?210:780))
 const next=pose(-.02,-.02,606)
 for(const [key,h] of first)if(next.has(key))assert.equal(next.get(key),h)
 for(let i=0;i<94;i++)pose(i*.47,-i*.64,612+i*6)
 matrices()
 assert.deepEqual(pose(.02,.02,600),first)
 patch.stepAt({x:0,v:0,limb:1,landing:true,tick:595,speed:7,dir:0})
 const under=pose(.02,.02,600)
 assert.ok([...under].some(([k,h])=>h<first.get(k)!*.2))
 assert.deepEqual(pose(.02,.02,575),first)
 // Fold in place, including sub-tick views and a reverse seek across
 // touchdown. Compare every active matrix and colour with a clean seek.
 const mark={x:0,v:0,limb:0,landing:true,tick:595,speed:7,dir:2.8,off:612}
 const capture=(t:number)=>{
  const heights=pose(.02,.02,t)
  const {clumps,flat,soil}=patch
  const hash=createHash('sha256')
  for(const g of [clumps,flat,soil]){
   hash.update(g.instanceMatrix.array.subarray(0,g.count*16))
   if(g.instanceColor)hash.update(g.instanceColor.array.subarray(0,g.count*3))
  }
  return {heights,hash:hash.digest('hex')}
 }
 const times=[594.5,595,595.5,596,597,598,599,599.5,612,613,614.5,620,635,720]
 patch.clear();patch.stepAt(mark)
 const frames=times.map(capture)
 for(let i=times.length-1;i>=0;i--){
  assert.equal(capture(times[i]).hash,frames[i].hash)
  patch.clear();patch.stepAt(mark)
  assert.equal(capture(times[i]).hash,frames[i].hash)
 }
 const key=[...first.keys()].find(k=>frames[7].heights.get(k)!<.1*first.get(k)!)!
 assert.ok(key)
 const height=frames.map(frame=>frame.heights.get(key)!/first.get(key)!)
 assert.equal(height[0],1)
 assert.ok(height[1]>.74&&height[1]<.85)
 for(let i=1;i<=6;i++)assert.ok(height[i]<height[i-1])
 assert.ok(height[7]<.07&&height[8]===height[7])
 for(let i=9;i<height.length;i++)assert.ok(height[i]>height[i-1])
 assert.equal(capture(599).hash,frames[6].hash)
 const axes=()=>Array.from(patch.clumps.instanceMatrix.array.slice(0,16*patch.clumps.count)).filter((_,i)=>[0,2,8,10,12,14].includes(i%16))
 const compressed=axes()
 capture(594.5)
 assert.deepEqual(axes(),compressed)
 console.log('Relative crown height',low,height.map(x=>x.toFixed(3)).join(' '))
 console.log('Root continuity, pressure and rewind',low,first.size)
}

// Both halves of each varying need the same qualifier. Exercise the
// instance shader and the joined mesh used by software WebGL.
import {joinedInstances} from '../web/batches'
const layer=turf(new T.Scene(),false,false,()=>false,()=>1)
for(const object of [layer.clumps,joinedInstances(layer.clumps,true).mesh]){
 const shader={...T.ShaderLib.lambert}
 const material=object.material as T.MeshLambertMaterial
 material.onBeforeCompile(shader,{} as T.WebGLRenderer)
 for(const stage of [shader.vertexShader,shader.fragmentShader]){
  for(const name of ['vNormal','vColor']){
   assert.ok(stage.includes('centroid varying vec3 '+name+';'))
  }
 }
 assert.ok(shader.fragmentShader.includes('normal*=faceDirection'))
 assert.equal(material.depthWrite,false)
}

// The canopy lookup uses each root in world space for instanced grass,
// and the same location after compact WebGL has joined the meshes.
import {cover,exposedLeaf,canopySunLoss} from '../web/cover'
import {daylight} from '../web/daylight'
for(const joined of [false,true]){
 const scene=new T.Scene(),sun=new T.DirectionalLight(),root=new T.Group()
 sun.castShadow=true;sun.position.set(19,31,-16)
 const floor=new T.Mesh(new T.PlaneGeometry(),new T.MeshLambertMaterial())
 floor.name='Competition surface'
 const tips=joined?joinedInstances(layer.clumps,true).mesh:layer.clumps
 scene.add(sun,root,floor,tips)
 const mat=tips.material as T.MeshLambertMaterial
 const compile=mat.onBeforeCompile,key=mat.customProgramCacheKey
 const roof=cover(scene,root,0,false)
 const restore=joined?daylight(scene):undefined
 roof.update()
 const blade={...T.ShaderLib.lambert,uniforms:{}},grass={...T.ShaderLib.lambert,uniforms:{}}
 mat.onBeforeCompile(blade,{} as T.WebGLRenderer)
 floor.material.onBeforeCompile(grass,{} as T.WebGLRenderer)
 assert.ok(blade.vertexShader.includes('instanceMatrix*canopyVertex'))
 assert.ok(blade.fragmentShader.includes('normal*=faceDirection'))
 assert.ok(blade.fragmentShader.includes('smoothstep('+exposedLeaf.join(',')+',canopyPoint.y)'))
 assert.ok(!grass.fragmentShader.includes('smoothstep('+exposedLeaf.join(',')+',canopyPoint.y)'))
 for(const shader of [blade,grass]){
  assert.ok(canopySunLoss>.9&&canopySunLoss<1)
  assert.equal(shader.fragmentShader.split('directLight.color*=1.-'+canopySunLoss+'*coverAmount;').length,2)
  assert.ok(shader.fragmentShader.includes('directLight.color*=1.+rimGrass'))
  assert.ok(shader.fragmentShader.includes('shadowIntensity*(1.-.86*coverAmount)'))
  assert.ok(shader.fragmentShader.includes('texture2D(canopyMap'))
 }
 assert.equal((blade.uniforms as any).canopyMap.value,(grass.uniforms as any).canopyMap.value)
 restore?.();roof.release()
 assert.equal(mat.onBeforeCompile,compile)
 assert.equal(mat.customProgramCacheKey,key)
}

// Check the blades against the actual turf stamp in floor coordinates.
// Restoring or recycling a cell must not grow back the cut crowns.
import {divots,rootWear} from '../web/divots'
import {sward} from '../web/sward'
for(const low of [true,false]){
 const d=low?12:20,w=90*d,h=120*d
 const data=new Uint8ClampedArray(w*h*4).fill(117),roots=rootWear(d)
 const sun={x:26,y:13,z:31},grass=sward(schooling,low)
 divots(data,w,h,schooling,21337,false,sun,roots)
 assert.ok(roots.bytes>0&&roots.bytes<w*h*.2)
 const base=turf(new T.Scene(),low,false,()=>false,()=>1,grass)
 const worn=turf(new T.Scene(),low,false,()=>false,()=>1,{...grass,torn:roots.at})
 const g=schooling.g.find(g=>g.k)!
 const s=new Float32Array(60)
 s[1]=g.p[0]-2*g.d[0];s[2]=g.p[1]-2*g.d[1]
 base.update(s);worn.update(s)
 let bare=0,cut=0,intact=0
 for(const [key,a] of base.patches){
  const b=worn.patches.get(key)!
  for(let i=0;i<a.length;i+=8){
   if(!a[i+4])continue
   const x=a[i],z=-a[i+1],loss=roots.at(x,z)
   if(!loss){
    intact++
    for(let j=i;j<i+8;j++)assert.equal(a[j],b[j])
   }else if(!b[i+4])bare++
   else{
    cut++
    assert.ok(b[i+4]<a[i+4]&&b[i+5]>a[i+5]&&b[i+6]<a[i+6])
    for(let j=i;j<i+4;j++)assert.equal(a[j],b[j])
   }
  }
 }
 assert.ok(bare>10&&cut>10&&intact>bare+cut)
 const n=worn.clumps.count,before=worn.clumps.instanceMatrix.array.slice(0,n*16)
 const far=new Float32Array(60)
 for(const x of [-33,33])for(const v of [-38,38]){
  far[1]=x;far[2]=v;worn.update(far)
 }
 worn.clear();worn.update(s)
 assert.equal(worn.clumps.count,n)
 assert.deepEqual(worn.clumps.instanceMatrix.array.slice(0,n*16),before)
 console.log('Previous turf wear',{low,bare,cut,intact,bytes:roots.bytes,original:base.clumps.count,n})
}
