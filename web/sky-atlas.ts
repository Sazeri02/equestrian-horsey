import {loadLeaves} from './leaf-atlas'
import {loadRelief} from './relief'
import type {Vector3} from 'three'

// The files contain only the upper hemisphere. Keep the compressed image
// sources available across changes of venue. Only the current sky needs
// to be copied into a texture, and only its own probe reads those pixels.
const plates=new Map<number,HTMLImageElement>()
const ids=[0,1,2,3,4,5,6,7,9,10,11]
let pending:Promise<void>|undefined
export function loadSkies(){
 if(typeof Image==='undefined')return Promise.resolve()
 return pending??=Promise.all([loadLeaves(),loadRelief(),...ids.map(id=>new Promise<void>(done=>{
  const img=new Image()
  img.onload=()=>{
   if(img.naturalWidth===3584&&img.naturalHeight===896)plates.set(id,img)
   done()
  }
  img.onerror=()=>done() // A partial pack can use the procedural sky.
  img.src='./sky/'+id+'.webp'
 }))]).then(()=>{})
}

export function volumeSky(site:number,night:boolean,sun:Vector3,low:boolean){
 // The dressage key is lower than the jumping and field key. Identify
 // it by direction, even when the caller supplies a unit vector.
 const dress=site===0&&!night&&sun.y<1.3*sun.x
 const id=site===0&&night?11:dress?10:site
 const source=plates.get(id)
 if(!source)return
 const canvas=document.createElement('canvas')
 const width=canvas.width=low?1536:source.naturalWidth
 const height=canvas.height=width/4
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 if(!ctx)return
 try{
  // Source row zero is the zenith. The dome and the reflection probe
  // both read row zero at the horizon and use increasing elevation.
  ctx.setTransform(1,0,0,-1,0,height)
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(source,0,0,width,height)
  const {data}=ctx.getImageData(0,0,width,height)
  return {width,rgba:new Uint8Array(data.buffer),id}
 }catch{
  return
 }finally{
  canvas.width=canvas.height=1
 }
}
