import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {visit,coursesAt} from '../content/circuit'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {cinematicModel} from '../web/detail'
import {withDetail} from '../web/mesh'
import './rig-canvas'
import {crossings} from './skin-contact'

const {pair}=await import('../web/pair')
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const c=visit(coursesAt(0)[3],0,0,false)
for(const mode of ['Performance','Balanced','Cinematic']){
 const low=mode==='Performance',raw=readFileSync(low?'public/thalia-lite.glb':'public/thalia.glb')
 const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'')
 const actor=withDetail(low,()=>pair(mode==='Cinematic'?cinematicModel(scene):scene,0,0,low,c))
 const ride=new Run(wasm,c,0,0)
 // Check each fold in isolation. Keep the same leading and trailing
 // hooves, joint angles, stride and other morphs in both measurements.
 const check=(name:string,ticks:number[],keep:Parameters<typeof crossings>[1],limit:number)=>{
  const index=actor.horse.geometry.morphAttributes.position!.findIndex(d=>d.name==='Left '+name)
  assert(index>=0)
  return {name,index,count:crossings(actor.horse,keep),ticks,limit,before:0,after:0}
 }
 const regions=[
  check('thigh roll',[738,742,750,774,786,798,806,814],p=>p.x<=-.57&&p.y>=.64&&p.y<=1.274&&Math.abs(p.z)>=.05,.12),
  check('pectoral fold',[744,752,764,772,776,780,784,796],p=>p.x>.34&&p.x<.99&&p.y>.39&&p.y<1.33,.30)
 ]
 const lower=crossings(actor.horse,p=>p.x>.31&&p.x<.78&&p.y>.12&&p.y<.879)
 let through=0
 while(ride.s[0]<814){
  const cmd=empty();cmd[6]=0
  if(ride.s[0]<3)cmd[5]=1
  ride.step(cmd)
  const s=ride.s,t=s[0]
  const active=regions.filter(r=>r.ticks.includes(t))
  if(!active.length)continue
  actor.pose(s,t/120,0,ride.landingAt(s),false,ride.prepared,ride.leanAt(s),ride.lookAt())
  actor.root.updateMatrixWorld(true)
  if(active.includes(regions[1]))through+=lower()
  const morph=actor.horse.morphTargetInfluences!
  for(const r of active){
   r.after+=r.count()
   const left=morph[r.index],right=morph[r.index+1]
   assert(left>=0&&right>=0&&Number.isFinite(left+right))
   morph.fill(0,r.index,r.index+2)
   r.before+=r.count()
   morph[r.index]=left;morph[r.index+1]=right
  }
 }
 console.log(mode,'cannon crossings',through)
 assert(through<=({Performance:80,Balanced:3,Cinematic:3} as Record<string,number>)[mode])
 for(const {name,before,after,limit} of regions){
  console.log({mode,name,before,after})
  assert(before>100&&after<before*limit)
 }
}
