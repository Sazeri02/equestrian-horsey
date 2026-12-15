import {strict as assert} from 'node:assert'
import * as T from 'three'
import {sandSpray} from '../web/spray'
import type {Impression} from '../web/footing'
const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(.014,0),new T.MeshLambertMaterial(),360)
const sample=(landing:boolean,speed:number,limb=1):Impression=>({tick:25,dir:0,limb,speed,landing,x:0,v:0})
for(const low of [true,false]){
 const sand=sandSpray(5,low)
 function read(tick:number){
  const n=sand.draw(mesh,tick,0)
  const transforms=mesh.instanceMatrix.array.slice(0,16*n)
  for(let i=0;i<n;i++){
   assert.ok(transforms[i*16+13]>=0&&transforms[i*16+13]<.32)
   assert.ok(Math.abs(transforms[i*16+12])<1.45&&Math.abs(transforms[i*16+14])<1.45)
  }
  return [transforms,mesh.instanceColor?.array.slice(0,3*n)]
 }
 const counts=[]
 for(const m of [sample(false,1.5),sample(false,6),sample(true,6)]){
  sand.clear();sand.strike(m)
  assert.equal(sand.draw(mesh,24.5,0),0)
  assert.equal(sand.draw(mesh,25,0),0)
  counts.push(sand.draw(mesh,30,0))
  const first=read(31.25)
  for(let t=26;t<=98;t++)read(t)
  assert.equal(sand.draw(mesh,98,0),0)
  assert.deepEqual(read(31.25),first)
 }
 assert.ok(counts[0]<counts[1]&&counts[1]<counts[2])
 const mark=sample(false,7,0)
 sand.clear();sand.strike(mark)
 const before=read(37)
 mark.off=45;mark.releaseDir=.07
 const after=read(50)
 assert.deepEqual(read(37),before)
 sand.clear();sand.strike({...mark})
 assert.deepEqual(read(50),after)
 assert.ok(after[0]!.length>0)
 for(let i=0;i<40;i++)sand.strike(sample(true,7))
 assert.equal(sand.draw(mesh,30,13),mesh.instanceMatrix.count)
 sand.clear()
 assert.equal(sand.draw(mesh,30,13),13)
 console.log({low,counts})
}

// Measure dimensions in metres for the shared 14 mm radius fragment mesh.
for(const site of [0,1,2,3,4,5,6,7,8,9]){
 const sand=sandSpray(site,false),widths=[]
 for(let k=0;k<10;k++){
  sand.clear();sand.strike({...sample(true,8),tick:k})
  const n=sand.draw(mesh,k+8,0)
  const m=new T.Matrix4(),scale=new T.Vector3(),color=new T.Color()
  for(let j=0;j<n;j++){
   mesh.getMatrixAt(j,m);mesh.getColorAt(j,color)
   scale.setFromMatrixScale(m)
   const width=.028*Math.max(scale.x,scale.y,scale.z)
   assert.ok(width>0&&width<.02&&color.r>.1)
   widths.push(width)
  }
 }
 widths.sort((a,b)=>a-b)
 assert.ok(widths.length>600&&widths[Math.floor(widths.length/2)]<.0065)
 console.log('Sand',site,widths.length,widths[Math.floor(widths.length/2)],widths.at(-1))
}

// Follow one identified grain through contact with the floor. The first
// particle is still first in the buffer until it has settled. Independent
// reference integrates the differential equations in 0.1 ms steps.
for(const site of [5,7]){
 const sand=sandSpray(site,false)
 const mark=sample(true,8)
 sand.strike(mark)
 const damp=site===5?.62:.23,dry=1-damp
 // Fixed random stream of this impact. Verify a particular particle,
 // including its release delay, instead of comparing different clumps.
 const vy=.22+(.16+.79*.9049083017744124**1.5)*(1.84+.51*dry)
 const size=.1960121828597039,drag=.42+dry*2.13*(1-size)**2
 const delay=.45287572126835585*.028
 let h=0,v=vy,t=0,hit=-1,peak=0,bounce=0,error=0
 for(let k=1;k<=5400;k++){
  const dt=.0001
  h+=v*dt
  v-=(9.81+(hit<0?drag*v:0))*dt
  t+=dt
  if(h<0){
   if(hit>0)break
   hit=t;h=0;v*=-1*(.085+.23*dry)*(.66+.34*size)
  }
  if(hit<0)peak=Math.max(peak,h)
  else bounce=Math.max(bounce,h)
  if(k%50||h<.001)continue
  assert(sand.draw(mesh,25+120*(t+delay),0)>0)
  error=Math.max(error,Math.abs(mesh.instanceMatrix.array[13]-.007-h))
 }
 assert(peak>.1&&peak<.23&&hit>.24&&hit<.46)
 assert(bounce>.001&&bounce<.012&&error<.00045)
 console.log({site,hit,peak,bounce,error})
}
