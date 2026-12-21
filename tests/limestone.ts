import assert from 'node:assert/strict'
import {xc} from '../content/courses'
import {joinery,groundAt,markerRise} from '../web/woodwork'

for(const low of [false,true]){
 const sides=low?6:9,stride=(low?3:5)*sides+1
 let highest=-Infinity,edge=Infinity,margin=Infinity,rims=0,stones=0,steepest=1,worst=1
 for(const g of xc.g.filter(g=>g.k>=3)){
  const geo=joinery(g,low)
  const {position:p,uv,normal}=geo.attributes
  const {firstStone,flagStart}=geo.userData
  assert.equal((flagStart-firstStone)/stride,low?20:38)
  for(let start=firstStone;start<flagStart;start+=stride){
   let base=-Infinity,cap=Infinity
   for(let i=start;i<start+stride;i++){
    const x=p.getX(i),z=p.getZ(i),y=p.getY(i),height=y-groundAt(g,x,z)
    highest=Math.max(highest,height)
    edge=Math.min(edge,Math.abs(x)-g.w*.5)
    if(x>0)margin=Math.min(margin,.323+markerRise(g)-y)
    const u=uv.getX(i),v=uv.getY(i)
    worst=Math.min(worst,u-.5,.75-u,v-.75,1-v)
    if(i<start+sides){
     base=Math.max(base,height)
     rims++
    }else if(i>=start+stride-sides-1){
     cap=Math.min(cap,height)
     steepest=Math.min(steepest,normal.getY(i))
    }
   }
   assert.ok(base<-.041&&cap>0)
   stones++
  }
 }
 console.log({low,highest,edge,margin,rims,stones,steepest,worst})
 assert.ok(steepest>0&&edge>0&&margin>0&&worst>.005)
}
