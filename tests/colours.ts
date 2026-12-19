import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mounts,stops,tracks,visit} from '../content/circuit'
import {grooming} from '../web/groom'
import {bay,pigmentFor,coat,floodBay} from '../web/coat'
import {plume} from '../web/tail'
import {arenaLight} from '../web/arena-light'

const bytes=readFileSync('public/thalia-lite.glb')
const model=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const source=(model.scene.getObjectByName('Thalia') as T.SkinnedMesh).geometry
const original=source.attributes.color.array.slice()
const tails=new Set<string>(),coats=new Set<string>()
assert.equal(grooming.length,mounts.length)
for(const [mount] of mounts.entries()){
 const geo=pigmentFor(source,mount)
 const tint=geo.attributes.color
 const mat=coat(mount,true).m.color
 let forehead=0
 const socks=new Set()
 let red=0,green=0,blue=0
 for(let i=0;i<tint.count;i++){
  const pos=geo.attributes.position
  if(pos.getX(i)>1.18&&pos.getY(i)>1.79&&Math.abs(pos.getZ(i))<.095){
   forehead=Math.max(forehead,tint.getY(i))
  }
  if(pos.getY(i)<.18){
   const rgb=[mat.r*tint.getX(i),mat.g*tint.getY(i),mat.b*tint.getZ(i)]
   if(Math.max(...rgb)>.2){
    assert.ok(Math.min(...rgb)>.28&&Math.max(...rgb)<1.45*Math.min(...rgb))
    socks.add((pos.getX(i)<0?'hind':'fore')+(pos.getZ(i)<0?'L':'R'))
   }
  }
  red+=mat.r*tint.getX(i);green+=mat.g*tint.getY(i);blue+=mat.b*tint.getZ(i)
 }
 if(mount===0)assert(forehead>.5)
 if(mount===1||mount===2||mount===5)assert(forehead<.07)
 assert.ok([red,green,blue].every(x=>Number.isFinite(x)&&x>0))
 coats.add([red,green,blue].join(','))
 const hair=plume(new T.Group(),true,mount).mesh.geometry.attributes.color
 tails.add(Array.from(hair.array.slice(0,3)).join(','))
 assert.deepEqual(source.attributes.color.array,original)
 if(mount)assert.notEqual(tint,source.attributes.color)
 assert.deepEqual([...socks].sort(),mount===5?['foreL','foreR','hindL','hindR']:mount===0||mount===2?['hindL']:[])
}
assert.equal(coats.size,mounts.length)
assert.equal(tails.size,mounts.length)
const samples=new Set<string>()
for(const [site] of stops.entries()){
 const c=visit(tracks[0],site,0,false),light=arenaLight(site,c.night)
 const values=[]
 for(let x=-45;x<=45;x+=1.5)for(let z=-60;z<=60;z+=1.5){
  const value=light(x,z)
  assert.ok(value>=.4&&value<=1.5)
  values.push(value.toFixed(3))
 }
 // The eastern roof shadow is narrower than two coarse sample cells.
 for(let x=43;x<=45;x+=.125)values.push(light(x,0).toFixed(3))
 assert.ok(new Set(values).size>4)
 samples.add(values.join(','))
}
assert.equal(samples.size,stops.length)
assert.equal(arenaLight(0,false)(40,0),1)
assert.ok(arenaLight(0,false)(44.5,0)<.6)
assert.equal(arenaLight(1,false)(40,0),1)
console.log(coats.size,'distinct coats and tails, source intact,',samples.size,'venue light patterns')

// The warm points must follow the skin without tinting the star or socks.
for(const path of ['public/thalia.glb','public/thalia-lite.glb']){
 const file=readFileSync(path)
 const rig=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
 const src=(rig.scene.getObjectByName('Thalia') as T.SkinnedMesh).geometry
 const copy=src.clone(),{position:p,color:c}=copy.attributes
 const base=src.attributes.color
 bay(copy)
 const bands=[[.53,1.29],[0,1.2],[-.69,1.41],[-.42,1.07]]
 const samples=bands.map(()=>[0,0,0])
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),side=Math.abs(p.getZ(i))
  for(let j=0;j<3;j++){
   const b=base.getComponent(i,j),a=c.getComponent(i,j)
   if(x>=1.15||y<=.505||side<=.016)assert.equal(a,b)
   assert.ok(a>=b&&a<=b*2.65)
  }
  if(side<.22)continue
  for(const [j,[u,v]] of bands.entries()){
   if(Math.hypot(u-x,v-y)>.065)continue
   samples[j][0]++
   samples[j][1]+=c.getX(i)/base.getX(i)
   samples[j][2]+=c.getY(i)/base.getY(i)
  }
 }
 const gain=samples.map(([n,r,g])=>[n,r/n,g/n])
 console.log(path,gain)
 assert.ok(gain.every(([n])=>n>3))
 assert.ok(gain[0][1]>gain[1][1]+.32&&gain[2][1]>gain[1][1]+.19)
 assert.ok(gain[3][2]>gain[3][1]+.24)
 assert.deepEqual(p.array,src.attributes.position.array)
 const second=src.clone()
 bay(second)
 assert.deepEqual(c.array,second.attributes.color.array)

 // Selene retains her dark nose and lower legs on both meshes.
 // Her dapples thin out towards the poll.
 const grey=pigmentFor(src,3),rgb=grey.attributes.color
 const sample=(x:number,y:number,w:number,h:number)=>{
  const values:number[]=[]
  for(let i=0;i<p.count;i++){
   if(Math.abs(p.getX(i)-x)<w&&Math.abs(p.getY(i)-y)<h)values.push(rgb.getX(i))
  }
  assert.ok(values.length>24)
  const mean=values.reduce((n,v)=>n+v,0)/values.length
  return {mean,sd:Math.sqrt(values.reduce((n,v)=>n+(v-mean)**2,0)/values.length)}
 }
 const neck=sample(.87,1.65,.15,.1),rear=sample(-.73,1.32,.21,.2)
 const shoulder=sample(.47,1.21,.15,.13)
 // A broad, warm grey with visible dappling in the haunch, even
 // on the reduced mesh. Retain the gradual lightening at the crest.
 assert.ok(rear.sd>.017&&rear.sd<.024&&shoulder.sd<.01)
 assert.ok(rear.mean>.46&&rear.mean<.49)
 for(let i=0;i<p.count;i++){
  if(Math.abs(p.getX(i)+.73)>.21||Math.abs(p.getY(i)-1.32)>.2)continue
  const red=rgb.getX(i)
  assert.ok(rgb.getY(i)>.93*red&&rgb.getY(i)<red)
  assert.ok(rgb.getZ(i)>.80*red&&rgb.getZ(i)<.88*red)
 }
 const greyMat=coat(3,path.includes('lite')).m,bayMat=coat(0,path.includes('lite')).m
 assert.ok(greyMat.roughness>bayMat.roughness)
 if(greyMat instanceof T.MeshPhysicalMaterial&&bayMat instanceof T.MeshPhysicalMaterial){
  assert.ok(greyMat.ior<bayMat.ior&&greyMat.sheen<bayMat.sheen)
 }
 greyMat.dispose();bayMat.dispose()
 assert.ok(rear.sd>shoulder.sd*1.5&&shoulder.sd>neck.sd*1.5)
 assert.ok(neck.mean>rear.mean+.03&&sample(1.48,1.55,.05,.049).mean<.13)
 let below=0
 for(let i=0;i<15;i++){
  const leg=sample(.53,.14+.055*i,.18,.028)
  assert.ok(leg.mean>below&&leg.mean-below<.10)
  below=leg.mean
 }
 assert.ok(below>.46)
 assert.deepEqual(rgb.array,pigmentFor(src,3).attributes.color.array)
 assert.deepEqual(p.array,grey.attributes.position.array)
}

// The floodlit coat keeps pale hair and the lower limbs out of the dye.
// Recolour the two independently authored meshes in their own rest space.
for(const [low,path] of [[true,'public/thalia-lite.glb'],[false,'public/thalia.glb']] as const){
 const bytes=readFileSync(path)
 const rig=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 const g=(rig.scene.getObjectByName('Thalia') as T.SkinnedMesh).geometry.clone()
 bay(g)
 const before=g.attributes.color.clone()
 const {position:p,color:c}=g.attributes
 const mat=coat(0,low).m,r0=mat.roughness
 floodBay(g,mat)
 assert(mat.roughness<r0&&mat.roughness>.4)
 let white=0,barrel=0,changed=0
 const rear=[[0,0,0],[0,0,0]]
 const regions=[[-.74,1.29],[.574,1.27],[.872,1.668],[0,1.22]].map(([x,y])=>({x,y,n:0,sum:0}))
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i)
  const r=before.getX(i),a=before.getY(i)
  if(x<-.89&&Math.abs(y-1.18)<.06){
   const side=Math.abs(p.getZ(i))
   for(const [j,z] of [.178,.257].entries())if(Math.abs(side-z)<.029){
    rear[j][0]++;rear[j][1]+=r/a;rear[j][2]+=c.getX(i)/c.getY(i)
   }
  }
  const pale=a>.28
  if(Math.abs(p.getZ(i))>.168&&r-a>.06&&a<.145){
   for(const region of regions)if(Math.abs(x-region.x)<.104&&Math.abs(y-region.y)<.084){
    region.sum+=c.getX(i)/r;region.n++
   }
  }
  if(pale)white++
  for(let j=0;j<3;j++){
   const prev=before.getComponent(i,j),next=c.getComponent(i,j)
   if(pale||y<=.505||x>=1.43||r-a<=.014)assert.equal(next,prev)
   assert.ok(next>=prev*.35&&next<=prev)
  }
  if(y>1&&y<1.43&&Math.abs(x)<.27&&Math.abs(p.getZ(i))>.22){
   barrel++
   if(c.getX(i)<r*.55&&c.getY(i)>a*.62)changed++
  }
 }
 const tones=regions.map(region=>region.sum/region.n)
 // The bay keeps its warmer hamstring beside the cooler fold after
 // the floodlight correction, without changing the lower leg.
 const [cord,fold]=rear
 for(const j of [1,2])assert(cord[j]/cord[0]>fold[j]/fold[0]+.04)
 console.log({path,white,barrel,changed,tones})
 assert.ok(tones[3]<.49)
 for(const warm of tones.slice(0,3))assert.ok(warm>tones[3]+.116&&warm<.88)
 assert(white>0&&barrel>15&&changed>barrel*.86)
}
