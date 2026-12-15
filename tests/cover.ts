import {arenaLight} from '../web/arena-light'
import {coverMap} from '../web/cover'
import {stops} from '../content/circuit'
import assert from 'node:assert/strict'
for(const [site,place] of stops.entries()){
 if(['hall','crescent'].includes(place.scene))continue
 const {pixels,width,height}=coverMap(site,false)
 assert.equal(width*4,height*3)
 const sample=arenaLight(site,false)
 let lo=1,hi=0
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const projected=pixels[y*width+x]/255
  const light=sample((x+.5)*90/width-45,(y+.5)*120/height-60)
  assert(Math.abs(projected-Math.min(1,Math.max(0,(1-light)*1.94)))<=.5/255+1e-8)
  lo=Math.min(lo,projected);hi=Math.max(hi,projected)
 }
 assert(hi>.2&&lo===0)
 if(!site){
  const row=Math.floor(47*height/120)
  const trace=[26,34.9,39].map(x=>pixels[row*width+Math.floor((x+45)*width/90)])
  assert(trace[0]===0&&trace[1]>235&&trace[2]>245)
  const helmet=34.9-2.5*19/31
  assert(pixels[row*width+Math.floor((helmet+45)*width/90)]<35)
 }
 console.log(place.city,'cover range',lo,hi)
}
