import assert from 'node:assert/strict'
import * as T from 'three'
import {bake,box} from '../web/mesh'
import {galleryBounce} from '../web/gallery-bounce'

// Two identical matte plinths. Only the western one sits beneath a
// coloured canopy. Test radiosity without the direct shadow pass.
function courtyard(low:boolean,split:boolean,roof:number|null,sand=false,site=0,u=0,v=0){
 const hall=new T.Group(),room=new T.Group()
 for(const x of [-18,18])box(room,0xffffff,x+u,2,v,1,1,1)
 if(roof!==null)box(hall,roof,u-18,6,v,18,.5,18)
 if(roof!==null)bake(hall,true,split?3:0)
 bake(room,true,split?3:0)
 const {position:p,normal:n,color}=((room.children[0] as T.Mesh).geometry.attributes)
 const original=p.array.slice()
 const options={low,site,late:false,night:false,sand,soft:false,sun:new T.Vector3(0,1,0),cover:()=>1}
 const stats=galleryBounce([room,hall],options)
 assert.ok(stats.probes>0&&stats.paths===stats.probes*(low?12:28))
 assert.ok(stats.hits>0&&stats.hits<=stats.paths)
 assert.equal(stats.vertices,roof===null?48:72)
 assert.deepEqual(p.array,original)
 const roofSide=new T.Color(0),open=new T.Color(0),down=new T.Color(0)
 for(let i=0;i<p.count;i++){
  const value=new T.Color().fromBufferAttribute(color as T.BufferAttribute,i)
  for(const channel of value.toArray())assert.ok(Number.isFinite(channel)&&channel>=0&&channel<=1.34)
  if(n.getY(i)===1)(p.getX(i)<u?roofSide:open).add(value)
  if(n.getY(i)===-1&&p.getX(i)>u)down.add(value)
 }
 assert.equal(open.r,4)
 return {roofSide,open,down,stats}
}
for(const low of [true,false]){
 const red=courtyard(low,true,0xff0808)
 assert.deepEqual(red,courtyard(low,false,0xff0808))
 // Translating both plinths to the quay must preserve every ray.
 const port=courtyard(low,false,0xff0808,true,6)
 for(const x of [-98,98])for(const z of [-117,117])
  assert.deepEqual(courtyard(low,true,0xff0808,true,6,x,z),port)
 const blue=courtyard(low,true,0x0808ff)
 assert.ok(red.roofSide.g<red.open.g*.75)
 assert.ok(red.roofSide.r>blue.roofSide.r+.1)
 assert.ok(blue.roofSide.b>red.roofSide.b+.1)
 const clear=courtyard(low,false,null)
 assert.equal(clear.roofSide.g,clear.open.g)
 const sand=courtyard(low,false,null,true)
 assert.ok(sand.down.r>clear.down.r)
 console.log({low,roof:red.roofSide.toArray(),open:red.open.toArray(),...red.stats})
}
