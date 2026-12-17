import {mastShade,bankHeight,daylightAxis} from '../web/mast'
import {arenaLight} from '../web/arena-light'
import {backlitGrass,coverMap,coveredFloor,tipLight} from '../web/cover'
import {stops} from '../content/circuit'
import assert from 'node:assert/strict'
for(const [site,place] of stops.entries()){
 assert.equal(backlitGrass(site,true),false)
 assert.equal(backlitGrass(site,false),!['glass','hall','crescent'].includes(place.scene))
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

// Include the texture filtering the rider and ground actually share.
// Interpolate the two nearest texel centres along each world axis.
{
 const {width,height,pixels}=coverMap(0,false)
 const opacity=(x:number,z:number)=>{
  const u=width*(.5+x/90)-.5,v=height*(.5+z/120)-.5
  const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j
  const row=(n:number)=>(pixels[n*width+i]*(1-a)+pixels[n*width+i+1]*a)/255
  return row(j)*(1-b)+row(j+1)*b
 }
 let longest=0,shortest=1
 for(let z=-38;z<=38;z+=.25){
  const x=32.92-.115*z
  let span=0,prev=0
  for(let i=-50;i<=50;i++){
   const a=opacity(x+.01*i,z)
   assert.ok(a>=prev-1e-7)
   if(a>=.1&&a<=.9)span+=.01
   prev=a
  }
  assert.ok(opacity(x-.4,z)===0&&opacity(x+.4,z)>.98)
  assert.ok(Math.abs(opacity(x,z)-.495)<.09)
  longest=Math.max(longest,span);shortest=Math.min(shortest,span)
 }
 console.log('Filtered 10–90 percent penumbra, metres',shortest,longest)
 assert.ok(shortest>=.13&&longest<=.31)
 for(const sand of [false,true]){
  const [r,g,b]=coveredFloor(sand)
  assert.ok(r>.28&&r<g&&g<.55&&g<b&&b<1)
 }
}


// The sun slope can be zero in a hall. For every outdoor inclination
// verify the angular response and bound the direct RGB multiplier.
for(let site=0;site<stops.length;site++){
 if(!backlitGrass(site,false))continue
 const {x,y,z}=daylightAxis(site)
 const d=Math.hypot(x,z)
 function rim(yaw:number,pitch:number,roof:number){
  const facing=Math.max(0,Math.cos(yaw)*Math.cos(pitch)*d/Math.sqrt(.04*y*y+d*d))
  return facing*facing*(1-Math.sin(pitch))*(1-roof)
 }
 assert(rim(0,.1,0)>.68)
 assert(rim(Math.PI,.1,0)===0&&rim(0,.1,1)===0)
 assert(rim(0,Math.PI/2,0)===0)
 assert(rim(0,.1,0)>rim(0,.5,0))
 for(const channel of tipLight)assert(channel>0&&1+rim(0,0,0)*channel<1.5)
}
