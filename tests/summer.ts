import assert from 'node:assert/strict'
import {summer,sward} from '../web/sward'
import {visit,coursesAt} from '../content/circuit'

const means:number[]=[]
for(let site=0;site<10;site++){
 const field=summer(site),[a,b]=coursesAt(site)
 const first=sward(visit(a,site,0,false)),second=sward(visit(b,site,3,false))
 let total=0,samples=0,max=0,rise=0
 for(let x=-45;x<=45;x+=.25)for(let z=-60;z<=60;z+=.25){
  const dry=field(x,z)
  assert.equal(dry,first.straw(x,z))
  assert.equal(dry,second.straw(x,z))
  assert(dry>=0&&dry<=1)
  max=Math.max(max,dry)
  rise=Math.max(rise,Math.abs(field(x+.001,z)-dry))
  total+=dry
  samples++
 }
 const avg=total/samples
 means.push(avg)
 console.log(site,samples,max,avg,rise)
 assert(rise<.025&&avg>.001&&avg<.19)
}
assert(means[0]>3*means[1]&&means[4]>4*means[3])
