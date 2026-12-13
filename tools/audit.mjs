import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const load=name=>readFileSync('public/'+name)
const wasm=new WebAssembly.Module(load('ride.wasm'))
assert.deepEqual(WebAssembly.Module.imports(wasm),[])
assert.equal(new WebAssembly.Instance(wasm).exports.memory.buffer.byteLength,2097152)
console.log('Simulation has no host imports and uses 2 MiB')
for(const [name,triangles] of [['thalia.glb',80000],['thalia-lite.glb',18000]]){
 const file=load(name),u=pos=>file.readUInt32LE(pos)
 assert.equal(file.toString('ascii',0,4),'glTF')
 assert.equal(u(4),2);assert.equal(u(8),file.length);assert.equal(u(16),0x4e4f534a)
 const off=20+u(12),meta=JSON.parse(file.toString('utf8',20,off))
 assert.equal(u(off+4),0x004e4942)
 const a=meta.meshes[0].primitives[0]
 const col=idx=>{
  const b=meta.accessors[idx],v=meta.bufferViews[b.bufferView]
  const T={5121:Uint8Array,5123:Uint16Array,5126:Float32Array}[b.componentType]
  return new T(file.buffer,file.byteOffset+off+8+v.byteOffset,v.byteLength/T.BYTES_PER_ELEMENT)
 }
 assert.equal(new Set(meta.nodes.map(n=>n.name)).size,meta.nodes.length)
 assert.ok(meta.nodes.every(n=>!n.scale||n.scale.every(v=>v>0)))
 // Matrices in the procedural rig are absolute in bind space. Skeleton
 // and mesh are siblings with identity rest transforms. No child order
 // may supply semantics at runtime.
 const {joints,skeleton,inverseBindMatrices}=meta.skins[0]
 const jointsByName=['Spine','Neck','Poll',...['LH','LF','RH','RF'].flatMap(leg=>['Upper','Lower','Cannon','Foot'].map(piece=>leg+piece)),'LFCarpus','RFCarpus']
 assert.equal(meta.nodes[skeleton].name,'Rig')
 assert.deepEqual([...meta.nodes[skeleton].children].sort(),[...joints].sort())
 assert.deepEqual(joints.map(i=>meta.nodes[i].name).sort(),jointsByName.sort())
 assert.deepEqual(meta.scenes[0].nodes.map(i=>meta.nodes[i].name).sort(),['Rig','Thalia'])
 assert.equal(inverseBindMatrices,undefined,'Expected glTF identity inverse binds')
 for(const node of meta.nodes)for(const key of ['matrix','scale','rotation','translation'])assert.equal(node[key],undefined,'Non-identity bind at '+node.name)
 console.log(name,'named skeleton, common parent and identity binds checked')
 const {POSITION:p,NORMAL:n,TEXCOORD_0:uv,WEIGHTS_0:w,JOINTS_0:j,COLOR_0:c}=Object.fromEntries(Object.entries(a.attributes).map(([k,v])=>[k,col(v)]))
 const count=p.length/3
 for(const id of ['_GROOM','_HIDE']){
  const index=a.attributes[id],attrib=meta.accessors[index]
  assert.ok(attrib.normalized&&attrib.type==='VEC4'&&attrib.componentType===5121)
  const data=col(index)
  assert.equal(data.length,count*4)
  if(id==='_GROOM'){
   let largest=0,err=0
   for(let k=0;k<count;k++){
    const [x,y,z]=data.subarray(4*k,4*k+3)
    const dx=x/127.5-1,dy=y/127.5-1,dz=z/127.5-1
    largest=Math.max(largest,Math.abs(dx*n[k*3]+dy*n[k*3+1]+dz*n[k*3+2]))
    err=Math.max(err,Math.abs(1-Math.hypot(dx,dy,dz)))
   }
   console.log('Packed flow field maximum tangent error',largest,'unit error',err)
   assert.ok(largest<.007&&err<.007)
  }
 }
 assert.equal(col(a.indices).length,triangles*3);assert.ok(col(a.indices).every(i=>i<count))
 assert.equal(n.length,p.length);assert.equal(uv.length,2*count);assert.equal(c.length,p.length)
 assert.equal(w.length,count*4);assert.equal(j.length,w.length)
 assert.ok([p,n,uv,c,w].every(v=>v.every(Number.isFinite)))
 assert.ok(j.every(i=>i<joints.length));assert.ok(w.every(x=>x>=0&&x<=1))
 let high=0,largest=0
 for(let i=0;i<count;i++){
   const a=i*4,b=i*3
   if(p[b]>.18&&p[b]<.45)high=Math.max(high,p[b+1])
   const err=Math.abs(w[a]+w[a+1]+w[a+2]+w[a+3]-1)
   largest=Math.max(largest,err)
   assert.ok(Math.abs(Math.hypot(n[b],n[b+1],n[b+2])-1)<.002,'Normal '+i)
 }
 assert.ok(largest<1e-5,'Unnormalized skin weights')
 assert.ok(Math.abs(high-1.68)<.012,'Withers outside tolerance')
 console.log(name,createHash('sha256').update(file).digest('hex'),count,'vertices',triangles,'triangles',high.toFixed(5),'m at withers, largest weight error',largest.toExponential(3))
}
