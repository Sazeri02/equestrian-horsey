import {strict as assert} from 'node:assert'
import * as T from 'three'
import {surfaceView} from '../web/surface-view'
import {atmosphere} from '../web/weather'
import {V} from '../web/mesh'

const scene=new T.Scene(),sky=new T.Group(),view=surfaceView(),camera=new T.PerspectiveCamera(47,16/9,.04,1800)
scene.add(sky)
const p=V(),box=new T.Box3(),frustum=new T.Frustum(),clip=new T.Matrix4()
let cases=0,excluded=0,kept=0
for(const low of [true,false]){
 sky.clear()
 atmosphere(sky,low?0:2,false,{sun:V(19,31,-16),late:false,soft:false,sky:0xfff4d9,mid:0x88bfe9,zenith:0x245a9a,key:0xffefd6,fog:0xdde4e5},low)
 const layers=sky.children.filter(m=>m.userData.meridian||m.userData.cloudDome||m.userData.treeline) as T.Mesh<T.BufferGeometry>[]
 assert.equal(layers.length,5)
 const originals=layers.map(m=>m.geometry)
 for(const aspect of [.54,1.777,2.4])for(const a of [0,.001,1.83,3.14,4.1,6.282,0]){
  sky.position.set(62*a,0,-219*a)
  camera.aspect=aspect;camera.fov=a===4.1?18:47
  camera.position.copy(sky.position).add(V(12,a===1.83?95:3,6))
  camera.lookAt(p.copy(camera.position).add(V(Math.sin(a),a===1.83?-1.2:.08,Math.cos(a))))
  camera.updateProjectionMatrix()
  view.begin(scene,camera,false)
  try{
   frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   for(const [i,m] of layers.entries()){
    const source=originals[i],index=source.index!,active=m.geometry.index!,xyz=source.attributes.position
    let found=0
    for(let j=0;j<index.count;j+=3){
     if(m.visible&&found<m.geometry.drawRange.count&&active.getX(found)===index.getX(j)&&active.getX(found+1)===index.getX(j+1)&&active.getX(found+2)===index.getX(j+2)){
      found+=3;kept++;continue
     }
     box.makeEmpty()
     for(let k=0;k<3;k++)box.expandByPoint(p.fromBufferAttribute(xyz,index.getX(j+k)).applyMatrix4(m.matrixWorld))
     assert.ok(!frustum.intersectsBox(box),'Missing visible sky or ridge triangle at '+j)
     excluded++
    }
    if(m.visible)assert.equal(found,m.geometry.drawRange.count)
   }
  }finally{view.end()}
  for(const [i,m] of layers.entries())assert.ok(m.visible&&m.geometry===originals[i])
  cases++
 }
}
assert.ok(excluded>kept*3&&kept>10000)
console.log('Cloud, woodland and mountain visibility, triangle order and restoration', {cases,excluded,kept})
