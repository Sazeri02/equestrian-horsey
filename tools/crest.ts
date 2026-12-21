import {Group,Mesh} from 'three'
import {writeFileSync} from 'node:fs'
import {ridges} from '../web/weather'
import {daylightAxis} from '../web/mast'
// Preserve the actual mountain outline and sun vector in the bake.
// Each cylinder starts at +Z and advances towards +X. The last ring of
// a meridian is its highest sample. Interpolate over the wrap as well.
const dest=process.argv[2]
if(!dest)throw Error('Specify the build directory')
for(const site of [0,2,6]){
 const scene=new Group(),sun=daylightAxis(site).normalize()
 ridges(scene,site,false,{sun,late:site===2,soft:false,sky:0,mid:0,zenith:0,key:0xfff2ed,fog:0xc4cfef},false)
 const data=sun.toArray()
 for(const child of scene.children){
  const p=(child as Mesh).geometry.attributes.position
  const rows=child.userData.meridian/6+1,cols=p.count/rows-1
  const height=(i:number)=>{
   const k=i*rows+rows-1
   return p.getY(k)/Math.hypot(p.getX(k),p.getZ(k))
  }
  for(let j=0;j<6144;j++){
   const a=j*cols/6144,i=Math.floor(a)
   data.push(height(i)+(height(i+1)-height(i))*(a-i))
  }
 }
 writeFileSync(dest+'/'+site+'.bin',new Uint8Array(new Float32Array(data).buffer))
}
