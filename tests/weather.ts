import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {DataUtils} from 'three'
import {skyPixels,noise,hillside,moonlight} from '../web/weather'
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

// Wrapped rock and scrub should meet along either edge, even where
// the warp takes a sample just outside the texture.
for(const [w,h] of [[8,4],[32,8],[64,32]]){
 const field=noise(7,w,h)
 for(let i=-32;i<32;i++){
  const u=i/8,v=-i/16
  assert.equal(field(u,v),field(u+w,v-h))
 }
}
for(const site of [0,2,6,7]){
 const tex=hillside(site)
 const {data,width:w,height:h}=tex.image
 const pixel=(x:number,y:number)=>data[((y%h)*w+x%w)*4+1]
 let seamX=0,seamY=0,across=0,down=0,rough=0
 for(let j=0;j<h;j++){
  seamX+=Math.abs(pixel(0,j)-pixel(w-1,j))
  for(let i=0;i<w;i++){
   if(!j)seamY+=Math.abs(pixel(i,0)-pixel(i,h-1))
   const q=pixel(i,j)
   across+=Math.abs(q-pixel(i+1,j))
   down+=Math.abs(q-pixel(i,j+1))
   rough+=Math.abs(q-pixel(i+22,j))
  }
 }
 assert.ok(seamX<1.6*across/w&&seamY<1.6*down/h)
 assert.ok(rough>1.7*across)
 tex.dispose()
}
console.log('Ridge seams and relief at multiple scales verified')

// Check the angular gradient across the whole azimuth. A single
// camera can miss a large bank of white cloud on the opposite side.
for(const w of [512,1536]){
 const pixels=skyPixels(0,false,{sun:V(19,31,-16),late:false,soft:false,sky:0xfff4d9,mid:0x88bfe9,zenith:0x245a9a,key:0xffefd6,fog:0xdde4e5},w)
 function band(degrees:number){
  let clear=0,red=0,blue=0
  const start=Math.floor(degrees*w/360)*4*w
  for(let i=start;i<start+4*w;i+=4){
   if(pixels[i+2]-pixels[i]>70)clear++
   red+=pixels[i]
   blue+=pixels[i+2]
   assert.equal(pixels[i+3],255)
  }
  return {clear:clear/w,red:red/w,blue:blue/w}
 }
 const horizon=band(0),flags=band(15),upper=band(40)
 assert(horizon.red>horizon.blue&&flags.red<horizon.red-70)
 assert(flags.clear>.92&&flags.blue>218)
 assert(upper.blue<flags.blue-20&&upper.red<flags.red-10)
 console.log('Attica skyline',w,horizon,flags,upper)
}

// Long lenses resolve the phase. At saddle scale the rim should
// disappear into transparent texels without cutting off the halo.
const moon=moonlight(),map=moon.material.map!
assert.ok(map.generateMipmaps&&!moon.material.depthWrite&&!moon.castShadow)
assert.ok(moon.position.length()<1400&&moon.position.length()>1100)
assert.ok(moon.position.y>0&&moon.position.z<0)
const {width:size,data}=map.image
const pixel=(x:number,y:number,k=0)=>255*DataUtils.fromHalfFloat(data[4*(y*size+x)+k])
for(let i=0;i<size;i++){
 for(const k of [0,1,2,3]){
  assert.equal(pixel(0,i,k)+pixel(size-1,i,k)+pixel(i,0,k)+pixel(i,size-1,k),0)
 }
}
const h=size/2
assert.ok(pixel(h,h)>pixel(h,h,2))
assert.ok(pixel(h+30,h)>pixel(h-30,h)+100)
assert.equal(pixel(h,h,3),255)
assert.ok(pixel(h+40,h,3)>0&&pixel(h+40,h,3)<36)
assert.ok(pixel(h+114,h,3)>0&&pixel(h+114,h,3)<1)
const diameter=2*Math.atan(moon.geometry.parameters.width/8/moon.position.length())*180/Math.PI
assert.ok(diameter>.5&&diameter<.75)
console.log('Gibbous phase, transparent margins and apparent diameter',diameter)
map.dispose();moon.material.dispose();moon.geometry.dispose()

// The four banks have separate glare sprites. A change to the shadow
// direction should never paint a fifth source across the cloud layer.
for(const w of [512,1536]){
 const bake=(x:number)=>skyPixels(0,true,{sun:V(x,21,-32),late:false,soft:false,sky:0x303960,mid:0x121e3b,zenith:0x050a1b,key:0xe6f1ff,fog:0x1b2538},w)
 const sky=bake(31)
 assert.deepEqual(sky,bake(-31))
 const band=(angle:number)=>{
  const p=Math.floor(angle*w/360)*4*w
  return [0,1,2].map(k=>{
   const values=Array.from({length:w},(_,i)=>sky[p+4*i+k])
   assert.ok(Math.abs(values[0]-values[w-1])<=3)
   return values.reduce((a,b)=>a+b,0)/w
  })
 }
 const flags=band(15),overhead=band(64)
 assert.ok(flags[1]-flags[0]>8&&flags[2]-flags[1]>12)
 assert.ok(overhead[2]<flags[2]-20&&overhead[0]<8)
 console.log('Athens night sky',w,flags,overhead)
}
