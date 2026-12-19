import assert from 'node:assert/strict'
import * as T from 'three'
import {ridges,skyPixels} from '../web/weather'
import {daylightAxis} from '../web/mast'

function draw(low:boolean,night:boolean,sun=daylightAxis(0)){
 const sky=new T.Group()
 const light={sun,late:false,soft:false,sky:0xfff4d9,mid:0x88bfe9,zenith:0x245a9a,
  key:night?0xe6f1ff:0xffefd6,fog:night?0x1b2538:0xdde4e5}
 ridges(sky,0,night,light,low)
 const layers=sky.children as T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>[]
 assert.equal(layers.length,3)
 const tile=layers[0].material.map as T.DataTexture
 assert.equal(tile.image.width,512)
 assert.ok(tile.generateMipmaps)
 const rows=low?15:25,columns=low?960:1740
 const luminance=layers.map(({geometry,material,userData},k)=>{
  const {position,uv,color}=geometry.attributes
  assert.equal(material.map,tile)
  assert.equal(material.alphaTest>0,k===2)
  assert.equal(userData.meridian,rows*6)
  assert.equal(geometry.index!.count,columns*rows*6)
  for(let j=0;j<=rows;j++){
   const end=position.count-rows-1+j
   assert.ok(Math.abs(uv.getX(end)-uv.getX(j)-(18-k*4))<1e-5)
   assert.equal(uv.getY(end),uv.getY(j))
   for(const c of [0,1,2])assert.ok(Math.abs(color.getComponent(j,c)-color.getComponent(end,c))<1e-6)
  }
  let sum=0
  for(let i=0;i<position.count;i++){
   // Sampling the tree strip on a distant face would emboss a line of
   // trees into bare rock. Leave mipmap room above the two outer layers.
   assert.ok(uv.getY(i)>0&&uv.getY(i)<(k===2?.99:.86))
   const r=color.getX(i),g=color.getY(i),b=color.getZ(i)
   assert.ok(Math.min(r,g,b)>0&&Math.max(r,g,b)<1.65)
   if(i%(rows+1)===rows)sum+=.21*r+.72*g+.07*b
  }
  return sum/(columns+1)
 })
 console.log(low?'Compact':'Full',night?'under lamps':'in sun',luminance)
 assert.ok(luminance[0]>1.2*luminance[1]&&luminance[1]>1.2*luminance[2])
 if(night){
  // Compare the far crest with the sky at the same elevation. A
  // stadium lamp must not illuminate the distant limestone as well.
  const {position,uv,color}=layers[0].geometry.attributes
  const sky=skyPixels(0,true,light,512),c=new T.Color()
  let dark=0
  for(let j=0;j<columns;j++){
   const i=j*(rows+1)+rows
   const angle=Math.atan2(position.getY(i)-1.7,Math.hypot(position.getX(i),position.getZ(i)))
   const x=Math.floor((j/columns+.25)*512)%512,y=Math.floor(angle*512/(2*Math.PI))
   const green=sky[4*(512*y+x)+1]/255
   const u=Math.floor(uv.getX(i)*512)&511,v=Math.floor(uv.getY(i)*512)
   const stone=color.getY(i)*tile.image.data[4*(v*512+u)+1]/255
   if(stone<c.setRGB(0,green,0,T.SRGBColorSpace).g)dark++
  }
  console.log('Night crest samples darker than sky',dark,columns)
  assert.ok(dark>.95*columns)
 }
 return layers
}
const day=draw(true,false),full=draw(false,false)
const west=draw(true,true,new T.Vector3(-31,21,-32)),east=draw(true,true,new T.Vector3(31,21,-32))
for(let k=0;k<3;k++){
 const compact=day[k].geometry.attributes,fine=full[k].geometry.attributes
 assert.deepEqual(compact.position.array,west[k].geometry.attributes.position.array)
 assert.deepEqual(east[k].geometry.attributes.color.array,west[k].geometry.attributes.color.array)
 // Both quality levels agree at the 60 longitudes they share.
 for(let i=0;i<=60;i++)for(let c=0;c<3;c++){
  const a=compact.color.getComponent(i*16*16+15,c),b=fine.color.getComponent(i*29*26+25,c)
  assert.ok(Math.abs(a-b)<1e-6)
 }
}

// At riding distance a filtered silhouette needs both gaps and crowns.
// Check the underlying terrain is solid all the way up to this strip.
const near=day[2],image=(near.material.map as T.DataTexture).image
const alpha=(x:number,y:number)=>image.data[4*(y*image.width+x)+3]
let tall=0,low=0
for(let x=0;x<image.width;x+=4){
 for(let j=0;j<473;j++)assert.equal(alpha(x,j),255)
 let cover=0
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  assert.equal(alpha(x+i,500+j),0)
  cover+=alpha(x+i,484+j)
 }
 if(cover>near.material.alphaTest*255*16)tall++
 else low++
}
assert.ok(tall>10&&low>10)
console.log('Four-texel tree line samples',{tall,low})
