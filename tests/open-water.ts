import assert from 'node:assert/strict'
import * as T from 'three'
import {surface,caustics} from '../web/open-water'
import {coursesAt,visit,stops} from '../content/circuit'

let pools=0,peak=0
for(const [site,stop] of stops.entries())for(const course of coursesAt(site)){
 const c=visit(course,site,0,stop.sand)
 for(const g of c.g.filter(g=>g.k===2))for(const low of [true,false]){
  pools++
  const geo=new T.PlaneGeometry(g.w,g.l,low?32:60,low?24:46)
  geo.rotateX(-Math.PI/2)
  const {position:p,normal:n}=geo.attributes
  geo.setAttribute('color',new T.Float32BufferAttribute(Array(p.count*4).fill(.85),4))
  const pool=surface(geo,g)
  const frame=(t:number)=>{
   pool.draw(t)
   return [p,n,geo.attributes.color,geo.attributes.uv].map(a=>a.array.slice())
  }
  const [a,b]=g.d,[x,v]=g.p
  const dry=frame(45)
  assert.ok(!pool.add(x-a,v-b,10))
  assert.ok(!pool.add(x+a*(g.l+1),v+b*(g.l+1),10))
  assert.ok(!pool.add(x+b*g.w+a,v-a*g.w+b,10))
  assert.deepEqual(frame(45),dry)
  const u=x+a*g.l/2,w=v+b*g.l/2
  assert.ok(pool.add(u,w,10))
  assert.ok(!pool.add(u,w,11))
  assert.ok(pool.add(u,w,29))
  const mid=frame(45)
  for(const [index,arr] of mid.entries())assert.notDeepEqual(arr,dry[index])
  for(const t of [0,10,29,33,39,63,110,150,211,245]){
   pool.draw(t)
   for(let i=0;i<p.count;i++){
    const y=Math.abs(p.getY(i))
    assert.ok(y<=.066001)
    if(Math.abs(p.getX(i))>g.w/2-.0001||Math.abs(p.getZ(i))>g.l/2-.0001)assert.ok(y<.00001)
    assert.ok(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<1e-6)
    peak=Math.max(peak,y)
   }
   const light=geo.attributes.color.array
   assert.ok(light.every(v=>Number.isFinite(v)&&v>=0))
  }
  const spent=frame(245)
  assert.deepEqual(frame(45),mid)
  pool.clear()
  assert.deepEqual(frame(45),dry)
  assert.deepEqual(frame(245),spent)
 }
}
assert.ok(pools>=108)
console.log({pools,peak})

const a=caustics(),b=caustics()
assert.notEqual(a,b)
assert.equal(a.image.data,b.image.data)
assert.equal(a.wrapS,T.RepeatWrapping)
assert.equal(a.wrapT,T.RepeatWrapping)
assert(a.generateMipmaps)
const blue=a.image.data.filter((_,i)=>i%4===2)
assert(Math.max(...blue)-Math.min(...blue)>30)
assert(a.image.data.every((v,i,p)=>i%4!==0||v<p[i+2]))
a.dispose();b.dispose()

import {droplets} from '../web/droplets'
for(const low of [false,true]){
 const {mesh,strike,draw,clear}=droplets(low)
 const matrix=new T.Matrix4(),scale=new T.Vector3()
 function frame(tick:number){
  draw(tick)
  assert.equal(mesh.count>0,mesh.visible)
  assert.ok(mesh.count<=mesh.instanceMatrix.count)
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,matrix)
   assert.ok(matrix.elements.every(Number.isFinite))
   const y=matrix.elements[13]
   assert.ok(y>1&&y<1.66)
   scale.setFromMatrixScale(matrix)
   assert.ok(scale.x<=.020&&scale.y<=.042&&scale.z<=.020)
  }
  return mesh.instanceMatrix.array.slice(0,mesh.count*16)
 }
 function hit(speed:number,edge=false){strike(0,1,0,0,12,1,speed,edge)}
 hit(7)
 assert.equal(frame(12).length,0)
 const flight=frame(20)
 for(let i=13;i<106;i+=.5)frame(i)
 assert.equal(mesh.count,0)
 assert.deepEqual(frame(20),flight)
 clear()
 assert.equal(frame(20).length,0)
 hit(7,true)
 const graze=frame(20)
 clear()
 hit(2)
 const walk=frame(20)
 assert.ok(walk.length>0&&walk.length<graze.length&&graze.length<flight.length)
 for(let i=0;i<25;i++)hit(7)
 frame(20)
 assert.equal(mesh.count,mesh.instanceMatrix.count)
 clear()
 assert.equal(mesh.visible,false)
 console.log({low,walk:walk.length/16,graze:graze.length/16,full:flight.length/16})
}
