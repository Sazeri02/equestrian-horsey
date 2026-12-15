import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {skyPixels,noise} from '../web/weather'
import {V} from '../web/mesh'
const f=noise(78),clouds=new Set<string>()
for(let i=-32;i<32;i++){
 assert.ok(Math.abs(f(i-.000001,.7)-f(i+.000001,.7))<1e-8)
 assert.equal(f(i,1),f(i+256,1))
}
for(let site=0;site<10;site++){
 const width=512
 const render=()=>skyPixels(site,site===7||site===8,{sun:V(19,31,-16),late:false,soft:false,sky:0xfff4d9,mid:0x88bfe9,zenith:0x245a9a,key:0xffefd6,fog:0xdde4e5},width)
 const a=render()
 assert.deepEqual(a,render())
 let seam=0,inner=0
 for(let j=0;j<width/4;j++){
  const p=j*width*4
  seam+=Math.abs(a[p]-a[p+width*4-4])
  for(let i=p+4;i<p+width*4;i+=4)inner+=Math.abs(a[i]-a[i-4])
 }
 assert.ok(seam<3*inner/(width-1)+5)
 clouds.add(createHash('sha256').update(a).digest('hex'))
}
assert.equal(clouds.size,10)
console.log('Repeatable skies and continuous longitude samples for ten cloud fields')
