// Separate the integrity of a reproducible development build from a final
// visual acceptance decision. Findings come from the versioned art review.
import {readFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {join} from 'node:path'
const sha=d=>createHash('sha256').update(d).digest('hex')
const art=JSON.parse(readFileSync('docs/art-review.json','utf8'))
const manifest=JSON.parse(readFileSync('dist/manifest.json','utf8'))
const version=sha(JSON.stringify(manifest)).slice(0,16)
assert.equal(version,art.version,'Art assessment belongs to a different distribution')
const ids=new Set()
for(const f of manifest){
 const data=readFileSync(join('dist',f.id))
 assert.equal(data.byteLength,f.bytes)
 assert.equal(sha(data),f.sha256,f.id+' differs from the manifest')
 ids.add(f.id)
}
assert.ok([...ids].some(id=>/^assets\/index-.+\.js$/.test(id)))
ids.add('application')
console.log('Validated',manifest.length,'payload files for',version)
const evidence=process.env.REVIEW
let unresolved=0
for(const item of art.assets){
 for(const file of item.delivery)assert.ok(ids.has(file),file)
 for(const file of item.source)assert.ok(existsSync(file),file)
 assert.ok(item.evidence.length)
 if(evidence)for(const file of item.evidence)assert.ok(existsSync(join(evidence,file)),file)
 if(item.status!=='accepted'){
  unresolved++
  console.log(item.status,item.id,'—',item.finding)
 }
}
for(const name of ['horse','rider','tack','stadium','court','field'])assert.ok(art.assets.some(a=>a.id===name))
if(unresolved){
 console.log('Final visual acceptance is open for',unresolved,'asset groups. The development build remains playable.')
 process.exitCode=1
}
