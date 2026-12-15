import assert from 'node:assert/strict'
import * as T from 'three'
import {schooling} from '../content/courses'
import {appearance,headStyle} from '../web/spectator'
import {terraces,type Patron} from '../web/terrace'
import {figure} from '../web/banks'
import {createHash} from 'node:crypto'
const people:Patron[]=[]
for(let k=0;k<8;k++)for(let v=0;v<3;v++)for(let j=0;j<3;j++){
 const phase=(v+.51)/(3*17.37)
 assert.equal(appearance(phase),v)
 people.push({x:people.length*.6,y:1,z:-1,yaw:0,size:1,width:1,kind:k,shirt:j,phase,lean:.12,shade:1,row:1})
}
for(const low of [false,true]){
 const sc=new T.Scene(),s=new Float32Array(256)
 const update=terraces(sc,schooling,low,[{x:0,z:0,people}])
 const styles=new Set<string>(),shapes=new Set<string>()
 for(let k=0;k<8;k++)for(let v=0;v<3;v++){
  const style=headStyle(k,v)
  styles.add(JSON.stringify([k,style]))
  const geo=figure(k,low,false,true,0xeeeeee,v).head
  const hash=createHash('sha256')
  for(const key of ['position','color']){
   const a=geo.attributes[key].array
   assert(a.every(Number.isFinite))
   hash.update(new Uint8Array(a.buffer))
  }
  shapes.add(hash.digest('hex'))
 }
 assert.equal(styles.size,24)
 assert.equal(shapes.size,24)
 const perPose=[]
 for(const [x,time] of [[0,120],[37,620],[7,230],[0,120]]){
  s[1]=x;s[0]=time;update(s)
  const heads=sc.children.filter(m=>m.name.startsWith('Terrace ')&&m.name.endsWith('head')) as T.InstancedMesh[]
  assert.equal(heads.length,24)
  assert.equal(heads.reduce((n,m)=>n+m.count,0),x===37?0:people.length)
  for(const m of heads){
   assert(m.count<=m.instanceMatrix.count)
   assert(m.instanceMatrix.array.every(Number.isFinite))
  }
  perPose.push(heads.map(m=>Array.from(m.instanceMatrix.array)))
 }
 assert.deepEqual(perPose[0],perPose[3])
 assert.notDeepEqual(perPose[0],perPose[2])
 console.log(low?'Performance':'Full',styles.size,'styles',shapes.size,'distinct meshes, 72 combinations, far transition and rewind passed')
}
