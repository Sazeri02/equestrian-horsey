// Compare the optional historical captures with current replay views.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const root=process.env.REVIEW||'../review'
const read=n=>readFileSync(root+'/'+n)
const hash=n=>createHash('sha256').update(read(n)).digest('hex')
const a=JSON.parse(read('grove-092-study.json')),b=JSON.parse(read('grove-current-study.json'))
assert.deepEqual(Object.keys(a),Object.keys(b));assert.equal(Object.keys(a).length,8)
for(const k in a){
 const old=a[k],now=b[k]
 for(const prop of ['cam','tick','revision','lh','rh','detail','horseTriangles','status'])assert.equal(old[prop],now[prop],k+' '+prop)
 assert.equal(old.hash,hash('grove-092-'+k+'.jpg'))
 assert.equal(now.hash,hash('grove-current-'+k+'.jpg'))
 assert.notEqual(old.hash,now.hash,'Unchanged landscape for '+k)
 console.log(k,'tick',now.tick,'camera',now.cam,'draws',old.calls,now.calls,'triangles',old.triangles,now.triangles)
}
console.log('Eight distinct matching views verified')
