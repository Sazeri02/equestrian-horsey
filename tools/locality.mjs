// Keep original vertex IDs, normals, weights and winding. Only the order of
// the triangles changes. Invert the vertex remap returned by meshoptimizer.
import {MeshoptEncoder} from 'meshoptimizer'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const hash=buf=>createHash('sha256').update(buf).digest('hex')
const expected={
 'thalia-lite':['1e96ef2576b18316ad591c451bae3b95c5234c31bb199d3d7a4c1cb0700cdbb9','3db41f0209a0a313bd79e58ab5a2f5fd4948c15ae538e5ece45f53f071028f46'],
 'thalia':['e16f2e6d3aed6ebc605ef188e0bb90655f9e9e0e0644fe2783d9f9d59fed8a4c','d2461847e98d0f829c9b4cf6de740dca76efc2ac0f8e0cbfcba991483df4d156']
}
await MeshoptEncoder.ready
for(const name of ['thalia-lite','thalia']){
 const file=(process.env.MODELS||'public')+'/'+name+'.glb',buf=readFileSync(file)
 const [raw,final]=expected[name],before=hash(buf)
 if(before===final){console.log(name,'verified',before);continue}
 assert.equal(before,raw,'Expected the exported reference sculpture. Preserve new sculpts and review their hashes separately.')
 assert.ok(process.argv.includes('--write'),'Pass --write to optimize a fresh export')
 assert.equal(buf.toString('ascii',0,4),'glTF')
 const end=20+buf.readUInt32LE(12),g=JSON.parse(buf.toString('utf8',20,end))
 const a=g.accessors[g.meshes[0].primitives[0].indices],view=g.bufferViews[a.bufferView]
 assert.equal(a.componentType,5123)
 const index=new Uint16Array(buf.buffer,buf.byteOffset+end+8+(view.byteOffset||0)+(a.byteOffset||0),a.count)
 const sorted=ids=>Array.from({length:ids.length/3},(_,i)=>ids.slice(3*i,3*i+3).join(',')).sort()
 const cost=ids=>[32,96,384,768].map(step=>{
  let n=0
  for(let j=0;j<ids.length;j+=step)n+=new Set(ids.subarray(j,j+step)).size
  return n
 })
 const result=new Uint32Array(index)
 const [remap,size]=MeshoptEncoder.reorderMesh(result,true,false)
 const back=new Uint32Array(size)
 remap.forEach((v,i)=>{if(v<size)back[v]=i})
 const ordered=result.map(n=>back[n])
 assert.deepEqual(sorted(index),sorted(ordered))
 console.log(name,cost(index),cost(ordered))
 index.set(ordered)
 assert.equal(hash(buf),final)
 writeFileSync(file,buf)
}
