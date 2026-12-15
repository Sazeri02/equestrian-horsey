import {sandPlate,floorFill} from './ground-light'
import {terrainLight} from './sky-probe'
import {athensLight} from './athens-light'
import {hallLight} from './hall-light'
import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {stops} from '../content/circuit'
import type {Course} from '../content/courses'

// Two studio probes taken on real pitches. Keep both as lighting inputs
// only. The horizon seen by the camera is the local arena geometry.
const plates=['orlando_stadium','stadium_01']
const lamps=[614.5,360.5]
const probes:T.DataTexture[]=[],sandProbes:T.DataTexture[]=[]
let pending:Promise<void>|undefined
export function loadLight(){
 return pending??=Promise.all(plates.map(async (name,i)=>{
  try{
   const tex=await new HDRLoader().loadAsync('./light/'+name+'_1k.hdr')
   const pixels=tex.image.data as unknown as Uint16Array
   const {fromHalfFloat,toHalfFloat}=T.DataUtils
   // The moving key already provides the direct component. Compress
   // extreme sky radiances to avoid a second unshadowed solar disc.
   for(let j=0;j<pixels.length;j+=4){
    const r=fromHalfFloat(pixels[j]),g=fromHalfFloat(pixels[j+1]),b=fromHalfFloat(pixels[j+2])
    const y=.213*r+.715*g+.072*b
    if(y<2&&!i)continue
    const scale=y<2?1:(2+3*(1-Math.exp(-(y-2)/3)))/y
    // The sunrise plate has a very cold sky. Match the sunset key.
    pixels[j]=toHalfFloat(r*scale*(i?1.17:1))
    pixels[j+1]=toHalfFloat(g*scale)
    pixels[j+2]=toHalfFloat(b*scale*(i?.74:1))
   }
   tex.mapping=T.EquirectangularReflectionMapping
   tex.name=name
   probes[i]=tex
  }catch{/* Direct and hemisphere lighting also work without a probe. */}
 })).then(()=>{})
}
export function fieldLight(scene:T.Scene,c:Course,pos:T.Vector3){
 if(c.mode===1||c.mode===2){
  const sky=scene.children.find((o):o is T.Group=>o instanceof T.Group&&o.userData.horizon)
  const fill=scene.children.find((o):o is T.HemisphereLight=>o instanceof T.HemisphereLight)
  if(!sky||!fill||c.night)return
  scene.environment=terrainLight(sky,c.mode===1,pos)
  scene.environmentIntensity=.59
  fill.intensity*=.74
  return
 }
 const which=stops[c.circuit?.site??0].scene
 if(which==='glass'||which==='hall'){
  const glass=which==='glass'
  const sky=scene.children.find((o):o is T.HemisphereLight=>o instanceof T.HemisphereLight)
  if(!sky)return
  scene.environment=hallLight(glass)
  scene.environmentIntensity=glass?.31:.394
  sky.intensity*=glass?.50:.48
  return
 }
 if(c.night&&which==='athens'){
  const sky=scene.children.find((o):o is T.HemisphereLight=>o instanceof T.HemisphereLight)
  if(!sky)return
  scene.environment=athensLight(!!c.circuit?.sand)
  scene.environmentIntensity=.64
  sky.intensity*=.52
  return
 }
 if(c.night)return
 const late=['alpine','villa','royal'].includes(which)
 const i=late?1:0,base=probes[i],sand=!!c.circuit?.sand
 const sky=scene.children.find((o):o is T.HemisphereLight=>o instanceof T.HemisphereLight)
 if(!sky)return
 sky.groundColor.copy(floorFill(c.circuit?.site??0,sand,late))
 if(!base)return
 scene.environment=sand?(sandProbes[i]??=sandPlate(base,late)):base
 scene.environmentIntensity=late?.179:which==='iron'?.43:.64
 scene.environmentRotation.y=(lamps[i]/1024-.5)*2*Math.PI-Math.atan2(pos.z,pos.x)
 // Reduce the artist fill to allow the stadium and turf to contribute.
 sky.intensity*=late?.78:.72
}
