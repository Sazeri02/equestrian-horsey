import assert from 'node:assert/strict'
import * as T from 'three'
import {group,withDetail,bake,V} from '../web/mesh'
import {mediaBox} from '../web/media-box'
import {earth} from '../web/perimeter'
import {stops} from '../content/circuit'

const s=new Float32Array(100),target=V(),direction=V(),bounds=new T.Box3()
let shots=0,desks=0,closest=Infinity
for(const low of [false,true])withDetail(low,()=>{
 // Cast through the full width of the open bay at either end,
 // including the irregular turf behind the row of chairs.
 const ground=new T.Group(),ray=new T.Raycaster()
 earth(ground,-75.7,75.7,6.96,low,new T.Texture())
 const test=new T.Scene(),st=new T.Group()
 mediaBox(test,st,42,1,0,false,low)
 const partition=st.getObjectByName('Studio wall') as T.Mesh
 const depth=-partition.getWorldPosition(V()).z-.5*partition.scale.z
 let top=0
 for(const x of [-42,42])for(let i=-13;i<=13;i++)for(let j=0;j<=6;j++){
  ray.set(V(x+i*.2,5,-5-(depth-5)*j/6),V(0,-1,0))
  top=Math.max(top,ray.intersectObjects(ground.children,false)[0].point.y)
 }
 assert(top<2.21,'Turf rises above the studio sill')
 console.log({low,depth,top})
 for(const site of [...stops.keys(),10])for(const side of [1,3]){
  if(site===0&&side===3)continue
  const dress=site===10,z0=dress?-30:0,w=dress?20:45
  const angle=side*Math.PI/2
  const scene=new T.Scene(),structure=group(scene)
  const wing=group(structure,-Math.sin(angle)*w,0,z0)
  wing.rotation.y=angle
  const gap=dress?21:42
  const draw=[-gap,gap].map(x=>mediaBox(scene,wing,x,side,dress?0:site,dress,low))
  const cameras=scene.children.filter(o=>o.name==='Broadcast camera')
  assert.equal(cameras.length,2)
  let panes=0
  structure.traverse(o=>{
   if(o.userData.desks){
    assert.equal(o.userData.desks,2)
    desks+=o.userData.desks
    const data=(o.children[0] as T.Mesh).geometry
    assert(data.userData.preserveTint)
    const colors=data.attributes.color.array
    assert(colors.every(Number.isFinite)&&colors.some((x:number)=>x>1))
   }
   if(o.userData.glazed)panes++
  })
  assert.equal(panes,4)
  bake(structure,true,32)
  for(const o of structure.children as T.Mesh[])assert(o.geometry.attributes.color.array.every(Number.isFinite))
  const earlier:number[][]=[]
  for(const i of [0,1,2,3,4,5,6,7,8,0]){
   s[1]=(i%3-1)*(dress?10:44)
   s[2]=-z0+(Math.floor(i/3)-1)*(dress?30:59)
   s[17]=i%2?1.54:0
   for(const track of draw)track(s)
   for(const [j,cam] of cameras.entries()){
    target.set(s[1],s[17]+1.64,-s[2]).sub(cam.position).normalize()
    cam.getWorldDirection(direction)
    assert(target.distanceTo(direction)<1e-6)
    bounds.setFromObject(cam,true)
    closest=Math.min(closest,bounds.min.y)
    assert(bounds.min.y>2.51&&bounds.max.y<3.79)
    assert(Math.min(Math.abs(bounds.min.x),Math.abs(bounds.max.x))>w+3.84)
    if(i===0){
     if(earlier[j])assert.deepEqual(cam.matrixWorld.elements,earlier[j])
     else earlier[j]=cam.matrixWorld.elements.slice()
    }
    shots++
   }
  }
 }
})
assert.equal(desks,168)
console.log({desks,shots,closest})
