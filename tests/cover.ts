import {mastShade,bankHeight,daylightAxis} from '../web/mast'
import {arenaLight} from '../web/arena-light'
import {coverMap} from '../web/cover'
import {stops} from '../content/circuit'
import assert from 'node:assert/strict'
for(const [site,place] of stops.entries()){
 if(['hall','crescent'].includes(place.scene))continue
 const {pixels,width,height}=coverMap(site,false)
 assert.equal(width*4,height*3)
 const sample=arenaLight(site,false),mast=mastShade(site,false)
 let lo=1,hi=0
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const projected=pixels[y*width+x]/255
  const u=(x+.5)*90/width-45,v=(y+.5)*120/height-60
  const light=Math.min(sample(u,v),1-mast(u,v))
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

// A row of lamps and a lower pole must be on the same ray as the
// rendered fixtures. Check every outdoor day rig independently of
// the cover texture. Night and indoor scenes have no sun projection.
for(const [i,venue] of stops.entries()){
 const shadow=mastShade(i,false)
 const axis=daylightAxis(i)
 const x=50*Math.sign(axis.x),z=57*Math.sign(axis.z)
 if(['hall','glass','crescent'].includes(venue.scene)){
  assert.equal(shadow(0,0),0)
  continue
 }
 const dx=-axis.x/axis.y,dz=-axis.z/axis.y
 const yaw=Math.atan2(-x,-z)
 let hits=0
 for(let lamp=0;lamp<6;lamp++){
  const t=(lamp-2.5)*.935
  const u=x+bankHeight*dx+t*Math.cos(yaw),v=z+bankHeight*dz-t*Math.sin(yaw)
  assert.ok(shadow(u,v)>.4,venue.city+' lamp '+lamp)
  assert.equal(mastShade(i,true)(u,v),0)
  if(Math.abs(u)<45&&Math.abs(v)<60)hits++
 }
 assert.ok(shadow(x+dx*14,z+dz*14)>.35)
 assert.equal(shadow(0,0),0)
 console.log(venue.city,hits,'central lamps project inside')
}
