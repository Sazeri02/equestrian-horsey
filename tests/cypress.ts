import assert from 'node:assert/strict'
import {xc} from '../content/courses'
import {joinery,cypress} from '../web/woodwork'

// Inspect the emitted draw, including the narrower alternative lines.
// Long cuts, radial end grain and untinted metal and cloth must stay
// in their own padded regions at both resolutions.
for(const low of [false,true]){
 const stock=cypress(low).map!.image
 for(let y=stock.height*.75;y<stock.height;y++)for(let x=stock.width*3/4;x<stock.width;x++){
  const k=4*(y*stock.width+x)
  assert.equal(stock.data[k]+stock.data[k+1]+stock.data[k+2],765)
 }
 let longitudinal=0,round=0,cuts=0,neutral=0
 for(const gate of xc.g.filter(g=>g.k>=3)){
  const geo=joinery(gate,low)
  const {uv,normal:n,position:p}=geo.attributes
  function layer(i:number){
   const u=uv.getX(i),v=uv.getY(i)
   assert.ok(u>=.003&&u<=.99&&v>=.013&&v<=.993)
   if(v<.75)return 0
   if(u>.75)return 5
   if(u>.5)return 6
   return 1+Math.floor(u*8)
  }
  const seams=new Map<string,number>()
  for(let i=0;i<p.count;i++){
   const l=layer(i)
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(i>=geo.userData.flagStart)assert.equal(l,5)
   else if(i>=geo.userData.firstStone)assert.equal(l,6)
   else assert.notEqual(l,6)
   if(l>0&&l<=4)cuts++
   if(l===5)neutral++
   if(l===0&&Math.abs(x)>gate.w*.5-.04)longitudinal++
   if(gate.k!==3||l!==0||Math.abs(Math.abs(x)-gate.w*.5-.022)>1e-5)continue
   // Adjacent sides share vertices in space with distinct UVs at
   // the back seam. They must still share lighting normals.
   const key=[x,y,z].join()
   const a=seams.get(key)
   if(a===undefined)seams.set(key,i)
   else {
    assert.ok(Math.hypot(n.getY(i)-n.getY(a),n.getZ(i)-n.getZ(a))<1e-5)
    assert.ok(Math.abs(1-Math.hypot(n.getY(i),n.getZ(i)))<1e-5)
    round++
   }
  }
  const ids=geo.index!.array
  for(let i=0;i<ids.length;i+=3){
   const a=layer(ids[i])
   assert.equal(layer(ids[i+1]),a)
   assert.equal(layer(ids[i+2]),a)
  }
 }
 assert.ok(longitudinal>1000&&round>1000&&cuts>1000&&neutral>1000)
 console.log({low,longitudinal,round,cuts,neutral})
}
