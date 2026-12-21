import {MeshLambertNodeMaterial,MeshStandardNodeMaterial,MeshPhysicalNodeMaterial} from 'three/webgpu'
import type {BankBinder} from './crosslight'
import {positionWorld,output,uniform,positionLocal,normalMap,materialNormal,cameraViewMatrix,vec4,normalLocal,transformNormalToView,varying,vertexColor,materialEmissive,diffuseColor,cameraPosition,materialColor,texture,mix,float,vec2,vec3,uv,smoothstep} from 'three/tsl'
import type * as T from 'three'
import {grainSlope} from './litter'
import {RGBAFormat} from 'three'
import {grassBanks} from './sward'
import {bends,diagonal,tuftContrast} from './footing-scans'
import {harrow} from './harrow'
import {rollPattern} from './mowing'
import {fineLayer,soilScan,rakedWear} from './ring-soil'
import type {Course} from '../content/courses'

// Both the base field and the inserted sand patches use arena UVs.
export function grain(scene:T.Scene,c:Course){
 const court=c.mode===1
 if(!court&&c.mode!==0&&c.mode!==3)return
 // Both sides of thin grass transmit light. Leave the interpolated
 // normals pointing up even when a blade faces away from the lens.
 const tips=scene.getObjectByName('Cut grass') as T.InstancedMesh|undefined
 if(tips){
  const blades=tips.material as T.MeshLambertMaterial
  const leaf=new MeshLambertNodeMaterial()
  leaf.side=blades.side;leaf.vertexColors=false;leaf.depthWrite=false
  leaf.color.copy(blades.color);leaf.emissive.copy(blades.emissive)
  // Match the covered samples on thin folded blades. The per-instance
  // root tint is constant across the triangle and applied by Three.
  const bladeTint=varying(vertexColor().rgb,'bladeTint').setInterpolation('perspective','centroid')
  const bladeNormal=varying(transformNormalToView(normalLocal),'bladeNormal').setInterpolation('perspective','centroid')
  leaf.colorNode=materialColor.rgb.mul(bladeTint)
  leaf.normalNode=bladeNormal.normalize()
  Object.assign(leaf,{emissiveNode:materialEmissive.mul(diffuseColor.g.mul(3.1).min(1))})
  tips.material=leaf
  blades.dispose()
 }
 const floor=scene.getObjectByName('Competition surface') as T.Mesh
 const source=floor.material as T.MeshStandardMaterial|T.MeshLambertMaterial
 const m=(source as T.MeshPhysicalMaterial).isMeshPhysicalMaterial?new MeshPhysicalNodeMaterial():
  (source as T.MeshStandardMaterial).isMeshStandardMaterial?new MeshStandardNodeMaterial():new MeshLambertNodeMaterial()
 if(m instanceof MeshPhysicalNodeMaterial)m.specularIntensity=(source as T.MeshPhysicalMaterial).specularIntensity
 m.vertexColors=true
 m.color.copy(source.color)
 m.map=source.map
 m.normalMap=source.normalMap
 m.normalScale.copy(source.normalScale)
 m.bumpMap=source.bumpMap
 m.bumpScale=source.bumpScale
 if(m instanceof MeshStandardNodeMaterial)m.roughness=(source as T.MeshStandardMaterial).roughness
 const tex=source.bumpMap!,coord=uv(),st=coord.mul(vec2(tex.repeat.x,tex.repeat.y))
 const sand=court||!!c.circuit?.sand,site=c.circuit?.site??0
 const contrast=tuftContrast(grassBanks(c))
 const width=court?40:90,length=court?80:120
 const local=coord.sub(.5).mul(vec2(width,-length))
 const wear=smoothstep(4,8,local.abs().sub(vec2(court?9:33,court?29:48)).max(0).length())
 let shade=materialColor.rgb.mul(1)
 const scan=soilScan.get(source)
 const p=coord.mul(vec2(scan?.repeat.x??1,scan?.repeat.y??1))
 const fine=fineLayer.get(source)
 const speck=vec2(local.dot(vec2(1.69,-1.04)),local.dot(vec2(1.04,1.69)))
 const footprint=speck.fwidth()
 const gain=smoothstep(.002,.013,footprint.x.max(footprint.y)).oneMinus()
 const angle=diagonal(sand)
 const q=vec2(p.dot(vec2(angle.x,-angle.y)),p.dot(vec2(angle.y,angle.x)))
 let bent=p
 let surface=materialNormal
 if(scan&&source.normalMap){
  for(const {x,y,u,v,amount} of bends){
   bent=bent.add(vec2(p.dot(vec2(x,y)),p.dot(vec2(u,v))).sin().mul(amount))
  }
  const n=texture(source.normalMap,bent).rgb
  // normalMap decodes 0..1 to -1..1 after combining the two layers.
  const {c:cosine,s:sine,centre,weight}=angle
  let field=n
  if(fine?.format===RGBAFormat){
   const wide=texture(source.normalMap,q).rg.sub(vec2(.5,centre))
   const slope=vec2(wide.dot(vec2(cosine,sine)),wide.dot(vec2(-sine,cosine)))
   field=vec3(n.xy.add(slope.mul(gain.oneMinus().mul(weight))),n.z)
  }
  surface=normalMap(field,vec2(source.normalScale.x,source.normalScale.y))
  m.normalNode=surface
  m.userData.scan=source.userData.scan
 }
 if(sand){
  const rake=harrow(site)
  const x=local.dot(vec2(rake.x,rake.z)),y=local.dot(vec2(rake.z,-rake.x))
  const drift=y.mul(.135).add(rake.phase).sin().mul(.24).add(y.mul(.38).add(x.mul(.15)).sin().mul(.079))
  const a=x.add(drift)
  const sample=texture(tex,vec2(a,y).mul(.108))
  const depth=float(1.15).sub(wear.mul(.84)).add(sample.r.sub(.55).mul(.64)).clamp(.14,1)
  const teeth=a.add(y.mul(3.7).add(x).sin().mul(.008)).mul(rake.frequency)
  const historyUV=local.mul(4).add(vec2(width*2+.5,length*2+.5)).div(vec2(width*4+1,length*4+1))
  const pressure=texture(rakedWear.get(source)!,historyUV).r
  const imprint=smoothstep(.0003,.006,positionLocal.y.abs())
  const relief=smoothstep(.9,3.8,teeth.fwidth()).oneMinus().mul(depth)
   .mul(pressure.mul(.94).oneMinus()).mul(imprint.oneMinus())
  // Same view-space rake slope as in ring-soil, on top of the scan
  // or the fallback bump surface when the offline pack is incomplete.
  const slope=teeth.cos().mul(.084).sub(teeth.mul(2).sin().mul(.043)).mul(relief)
  const across=cameraViewMatrix.mul(vec4(rake.x,0,rake.z,0)).xyz
  surface=surface.sub(across.mul(slope)).normalize()
  m.normalNode=surface
  const ridge=teeth.sin().mul(.043).add(teeth.mul(2).cos().mul(.019))
  shade=shade.mul(relief.mul(ridge).add(1)).mul(sample.g.mul(.76/.49).add(.24).clamp(.59,1.43))
 }else{
  const {cut,gain}=rollPattern(site,!!c.night)
  const across=local.dot(vec2(-cut.z,cut.x))
  const lay=across.mul(cut.rate).add(cut.phase).sin().mul(5).clamp(-1,1)
  const eye=vec3(cameraPosition.xz.sub(local),cameraPosition.y.max(.2)).normalize()
  const shine=lay.mul(eye.xy.dot(vec2(cut.x,cut.z))).mul(cut.strength*gain).mul(wear.mul(.87).oneMinus())
  const cutUV=vec2(st.dot(vec2(.147,-.109)),st.dot(vec2(.109,.147)))
  const tuft=texture(tex,cutUV).g.div(.258).sub(.97).clamp(-.42,.57)
  shade=shade.mul(vec3(1.06,1,1.16).mul(shine).add(1)).mul(vec3(.49,.46,.36).mul(tuft.mul(contrast.clump)).add(1))
 }
 if(fine){
  // Same footprint and mip selection on the floor and each printed patch.
  const loose=texture(fine,speck)
  const grain=loose.r.sub(.502).mul(gain)
  if(fine.format===RGBAFormat){
   const scatter=loose.gb.sub(128/255).mul(gain.mul(grainSlope(sand)))
   const shift=cameraViewMatrix.mul(vec4(scatter.x,0,scatter.y,0)).xyz
   m.normalNode=surface.sub(shift).normalize()
  }
  shade=shade.mul((sand?vec3(.92,.99,1.08):vec3(1.33,1.12,.84)).mul(grain).add(1))
 }
 if(scan){
  const map=mix(texture(scan,bent).rgb,texture(scan,q).rgb,sand?.32:.18)
  if(sand){
   const value=map.div(vec3(.298,.221,.127)).dot(vec3(.38,.49,.13))
   shade=shade.mul(value.sub(1).mul(1.26).add(1).clamp(.54,1.61))
  }else{
   const turf=map.div(vec3(.158,.117,.048))
   const cover=turf.dot(vec3(.4,.5,.1))
   const dry=turf.r.sub(turf.g).mul(1.09).clamp(-.43,.49)
   shade=shade.mul(cover.sub(1).mul(contrast.scan).add(1).clamp(.36,1.85)).mul(vec3(.34,-.09,.06).mul(dry).add(1))
  }
 }
 const fibre=texture(tex,st).rgb.dot(vec3(.25,.65,.1)).div(sand?.514:.221)
 m.colorNode=shade.mul(fibre.mul(.83).add(.17).clamp(.41,1.65))
 m.addEventListener('dispose',()=>{source.map?.dispose();source.dispose()})
 scene.traverse(o=>{if((o as T.Mesh).material===source)(o as T.Mesh).material=m})
}

// Centre follows the pair in XZ. The canvas is already laid out in
// world axes with flipY disabled. Fade the last metres of the mask
// before clamping, including on jumps close to the edge of the arena.
export const bankLight:BankBinder=(floor,mask,centre,span=40)=>{
 const m=floor as MeshStandardNodeMaterial|MeshLambertNodeMaterial
 const original=m.outputNode
 const shaded=original?vec4(original):output
 const local=positionWorld.xz.sub(uniform(centre)).div(span)
 const edge=local.x.abs().max(local.y.abs())
 const loss=texture(mask,local.add(.5)).r.mul(smoothstep(.41,.495,edge).oneMinus())
 m.outputNode=vec4(shaded.rgb.mul(loss.oneMinus()),shaded.a)
 return ()=>{m.outputNode=original}
}
