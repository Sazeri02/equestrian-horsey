import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mounts,stops,tracks,visit} from '../content/circuit'
import {grooming} from '../web/groom'
import {pigmentFor,coat} from '../web/coat'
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
 assert.ok(new Set(values).size>4)
 samples.add(values.join(','))
}
assert.equal(samples.size,stops.length)
assert.ok(arenaLight(0,false)(40,0)<.6)
assert.equal(arenaLight(1,false)(40,0),1)
console.log(coats.size,'distinct coats and tails, source intact,',samples.size,'venue light patterns')
