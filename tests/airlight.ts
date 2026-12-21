import assert from 'node:assert/strict'
import * as T from 'three'
import {airlight,airScale,bridgeAir,floodAir} from '../web/airlight'
import {galleryShade} from '../web/gallery-shade'
import {emitters,lightLevel} from '../web/palexpo'
import {bake,box,V} from '../web/mesh'

// An oblique shaft below a square canopy. Check the lit and shaded
// volumes against a continuous intersection independent of the depth
// projection. Leave out the footprint of the filter around the edge.
for(const low of [true,false]){
 const roof=new T.Group()
 box(roof,0xffffff,-12,14,4,19,.24,21)
 bake(roof,true,12)
 const sun=V(11,8,-4)
 const {cover,map}=galleryShade([roof],sun,false,false,low)
 const air=airlight({sun,late:true,soft:false,key:0xffce88,sky:0xffc286},cover)
 const {data,width,height,depth}=air.field.image
 assert.equal(data.length,2*width*height*depth)
 assert.ok(airScale.distanceTo(V(1/width,1/height,1/depth))<1e-12)
 let shadow=0,lit=0,edge=0
 const bounds=new T.Box3().setFromObject(roof)
 const ray=new T.Ray(V(),sun.clone().normalize()),hit=V()
 for(let z=0,k=0;z<depth;z++)for(let y=0;y<height;y++)for(let x=0;x<width;x++,k+=2){
  const beam=data[k],total=data[k+1]
  assert(beam<=total)
  if(x===0||x===width-1||z===0||z===depth-1||y===height-1)assert.equal(total,0)
  if(beam&&beam<total)edge++
  if(!total||y===13||y===14)continue
  ray.origin.set(x+.5-width/2,y+.5,z+.5-depth/2)
  const t=(14-ray.origin.y)/sun.y
  const margin=Math.max(Math.abs(ray.origin.x+sun.x*t+12)-9.5,Math.abs(ray.origin.z+sun.z*t-4)-10.5)
  if(Math.abs(margin)<1.5)continue
  if(ray.intersectBox(bounds,hit)){
   assert.equal(beam,0)
   shadow++
  }else{
   assert.equal(beam,total)
   lit++
  }
 }
 assert.ok(lit>900000&&shadow>3000&&edge>150)
 console.log({low,lit,shadow,edge})
 map.dispose();air.field.dispose()
}

// A vertically lit pine. Compare through the crown, from within the
// foliage, above it and alongside it. One unit of optical path equals
// the vertical radius of this crown.
{
 const light={sun:V(0,1,0),late:false,soft:false,key:0xffffff,sky:0xffffff}
 const tree={kind:'pine' as const,h:10,w:4,x:.5,y:.6,z:.5,tint:1,yaw:0}
 const air=airlight(light,()=>0,[tree])
 const {width,height,depth,data}=air.field.image
 const at=(x:number,y:number)=>{
  const i=2*((depth/2*height+y)*width+width/2+x)
  return data[i]/data[i+1]
 }
 assert(Math.abs(at(0,2)-Math.exp(-1.92))<.005)
 assert(Math.abs(at(0,8)-Math.exp(-.96))<.005)
 assert.equal(at(0,12),1)
 assert.equal(at(4,2),1)
 air.field.dispose()
}

// Check all four channel assignments and the angular edges of each
// bank using explicit angles from the visible fixture to the ground.
for(const [w,d,mid] of [[50,57,0],[25,37,-30]]){
 const {field}=floodAir(w,d,mid)
 const {width,height,depth,data}=field.image
 const ray=V(),to=V()
 let off=0,full=0,shoulder=0
 for(let k=0;k<4;k++){
  const side=k<2?-1:1,end=k%2?1:-1
  const source=V(w*side,21,mid+d*end)
  const target=V((w-31)*side,0,mid+(d-32)*end).sub(source)
  for(let i=0;i<width;i+=3)for(let j=0;j<height;j+=2)for(let l=0;l<depth;l+=3){
   const actual=data[4*((l*height+j)*width+i)+k]
   ray.copy(to.set(i+.5-width/2,j+.5,l+.5-depth/2)).sub(source)
   const angle=ray.angleTo(target),down=ray.angleTo(V(0,-1,0))
   if(down>Math.PI/2||angle>Math.acos(.76)){
    assert.equal(actual,0);off++
   }else{
    const peak=255/Math.hypot(1,ray.length()/12)
    if(angle<Math.acos(.964)&&down<Math.acos(.13)){
     assert.equal(actual,Math.round(peak));full++
    }else{
     assert(actual<=Math.round(peak))
     if(actual>0&&actual<Math.round(peak))shoulder++
    }
   }
  }
 }
 console.log({w,d,mid,off,full,shoulder})
 assert(off>120000&&full>2500&&shoulder>7500)
 field.dispose()
}

// Evaluate every panel even when it is outside the projected bounds.
// This includes the compressed spacing of the last two bridges,
// luminous falloff midway between banks and the dark ceiling plenum.
{
 const t=performance.now(),{field}=bridgeAir()
 const ms=performance.now()-t
 const {width,height,depth,data}=field.image
 let count=0,dark=0,bright=0,peak=0
 function inspect(i:number,j:number,l:number){
  const x=i+.5-width/2,z=l+.5-depth/2,y=j+.5
  const id=2*((l*height+j)*width+i)
  if(y>lightLevel){
   assert.equal(data[id]+data[id+1],0)
   return
  }
  const pos=V(x,y,z)
  let sum=0
  for(const p of emitters){
   const v=V(p.x,lightLevel,p.z).sub(pos)
   const exposure=v.clone().normalize().y**2
   const u=Math.min(1,Math.max(0,(exposure-.2)/.19))
   const area=4*p.halfX*p.halfZ
   const luma=p.r*.2126+p.g*.7152+p.b*.0722
   sum+=area*luma*exposure**2*u*u*(3-2*u)/(v.lengthSq()+p.halfX**2+p.halfZ**2)
  }
  const density=255*(.69+.31*Math.exp(-y/5))
  assert.equal(data[id+1],Math.round(density))
  const error=Math.abs(data[id]-density*Math.min(1,1.6*sum))
  peak=Math.max(peak,error)
  if(data[id]===0)dark++
  if(data[id]===data[id+1])bright++
  count++
 }
 for(let j=0;j<height;j++)for(let i=0;i<width;i+=7)for(let l=2;l<depth;l+=9)inspect(i,j,l)
 // Deliberately target the cells directly below all 525 plates.
 for(const p of emitters)for(let j=19;j<=21;j++)inspect(Math.floor(p.x+width/2),j,Math.floor(p.z+depth/2))
 console.log({count,dark,bright,peak,ms})
 assert(count>10000&&dark>500&&bright>50&&peak<.501)
 field.dispose()
}
