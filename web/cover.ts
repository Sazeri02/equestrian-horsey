import {fenceLight} from './fence-light'
import {mastShade} from './mast'
import * as T from 'three'
import {arenaLight,projectedRoof} from './arena-light'
import {clip} from './mesh'

// Linear colour at full occlusion. The cool sky remains visible to
// the sand, while blades also lose the warm transmission at their tips.
export function coveredFloor(sand:boolean){
 // Sky illumination already carries blue. Avoid adding another blue
 // transmission lobe to the shaded turf once the key is suppressed.
 return sand?[.375,.467,.652]:[.326,.469,.535]
}

// The ground colour handles skylight. Block the solar contribution
// separately, including the crown of each instanced clump in Athens.
export const canopySunLoss=.94

// Looking towards the sun reveals light transmitted through the tips
// of short leaves. Only the key light carries this warm grazing lobe.
export const tipLight=[.49,.285,.069] as const
// Upper leaves transmit more light than their sheltered roots. A shoe
// presses the blades back below this band while bearing weight.
export const exposedLeaf=[.0015,.018] as const
export function backlitGrass(site:number,night:boolean){
 return !night&&site!==5&&site!==7&&site!==8
}

// Measure the light on the floor once. Every point above it looks up the
// same ray, projected back to the ground parallel to the key light.
export function coverMap(site:number,night:boolean,width=576){
 const height=width*4/3,pixels=new Uint8Array(width*height)
 const light=arenaLight(site,night),mast=mastShade(site,night)
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const u=90*((x+.5)/width-.5),v=120*((y+.5)/height-.5)
  const l=Math.min(light(u,v),1-mast(u,v))
  pixels[y*width+x]=Math.round(255*clip((1-l)*1.94))
 }
 return {pixels,width,height}
}
export function cover(sc:T.Scene,actor:T.Group,site:number,night:boolean){
 const sun=sc.children.find((o):o is T.DirectionalLight=>o instanceof T.DirectionalLight&&o.castShadow)!
 const {pixels,width,height}=coverMap(site,night)
 const map=new T.DataTexture(pixels,width,height,T.RedFormat)
 map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true
 const shade=night?undefined:fenceLight(sc,sun,site)
 const applied=new Map<T.Material,T.Material>()
 const targets=new Set<T.Object3D>([actor])
 for(const obj of sc.children)if(obj.userData.fence||obj.name==='Flower border')targets.add(obj)
 const ground=sc.getObjectByName('Competition surface') as T.Mesh<T.BufferGeometry,T.Material>
 const projected=projectedRoof(site)&&!night
 const sand=ground.userData.groundGrid==='court'
 const tint=coveredFloor(sand)
 const direction=new T.Vector2()
 const before=ground.material.onBeforeCompile,key=ground.material.customProgramCacheKey
 const id=key.call(ground.material)
 const common='varying vec3 canopyPoint; uniform sampler2D canopyMap; uniform vec2 canopySun;\n'
 function project(shader:T.WebGLProgramParametersWithUniforms){
  shader.uniforms.canopyMap={value:map};shader.uniforms.canopySun={value:direction}
  shader.vertexShader='varying vec3 canopyPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 canopyVertex=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    canopyVertex=instanceMatrix*canopyVertex;
   #endif
   canopyPoint=(modelMatrix*canopyVertex).xyz;
  `)
  shader.fragmentShader=common+shader.fragmentShader.replace('void main() {',`
   void main() {
    vec2 floorPos=canopyPoint.xz-canopySun*max(0.,canopyPoint.y);
    float coverAmount=texture2D(canopyMap,.5+floorPos/vec2(90.,120.)).r;
  `)
 }
 const sample=T.ShaderChunk.lights_fragment_begin
 for(const object of targets)object.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const original=o.material
  if(!(original instanceof T.MeshStandardMaterial||original instanceof T.MeshLambertMaterial))return
  let mat=applied.get(original)
  if(!mat){
   mat=original.clone()
   const program=original.customProgramCacheKey(),compile=original.onBeforeCompile
   mat.customProgramCacheKey=()=>program+'-arena-cover'
   mat.onBeforeCompile=(shader,renderer)=>{
    compile.call(original,shader,renderer)
    project(shader)
    shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',sample.replace(
     'getDirectionalLightInfo( directionalLight, directLight );',`
     getDirectionalLightInfo( directionalLight, directLight );
     #if UNROLLED_LOOP_INDEX == 0
      directLight.color*=1.-.97*coverAmount;
     #else
      directLight.color*=1.-.58*coverAmount;
     #endif
    `)).replace('#include <opaque_fragment>',`
     outgoingLight*=mix(vec3(1.),vec3(.64,.78,1.0),coverAmount);
     #include <opaque_fragment>
    `)
   }
   applied.set(original,mat)
  }
  o.material=mat
 })
 // Roots already carry the diffuse skylight. A horse cannot block
 // sunlight that the roof has removed. Match the grass to the soil.
 const filtered=sample.replace('directionalLightShadow.shadowIntensity,','directionalLightShadow.shadowIntensity*(1.-.86*coverAmount),')
 const warm=!sand&&backlitGrass(site,night)
 function sunlit(lights:string,blade=false){
   if(!warm)return lights
   const height=blade?`*smoothstep(${exposedLeaf.join(',')},canopyPoint.y)`:''

   // Keep the colour on direct irradiance so the moving shadow and
   // the distant fence mask also attenuate it. The projection slope
   // points toward the key in world XZ, independent of camera yaw.
   return lights.replace('getDirectionalLightInfo( directionalLight, directLight );',`
    getDirectionalLightInfo( directionalLight, directLight );
    #if UNROLLED_LOOP_INDEX == 0
     ${projected?`directLight.color*=1.-${canopySunLoss}*coverAmount;`:''}
     vec3 viewGrass=normalize(cameraPosition-canopyPoint);
     float facingGrass=max(0.,-dot(viewGrass.xz,canopySun)*inversesqrt(.04+dot(canopySun,canopySun)));
     float rimGrass=facingGrass*facingGrass*(1.-abs(viewGrass.y))*(1.-coverAmount)${height};
     directLight.color*=1.+rimGrass*vec3(${tipLight.join(',')});
    #endif
   `)
 }
 const tips=(sc.getObjectByName('Cut grass') as T.Mesh<T.BufferGeometry,T.Material>|undefined)?.material
 const blade=tips?.onBeforeCompile,bladeKey=tips?.customProgramCacheKey
 if(tips&&blade&&bladeKey){
  const base=bladeKey.call(tips)
  tips.customProgramCacheKey=()=>base+'-blade-cover'+(projected?'-roof':'')+(warm?'-tips':'')
  tips.onBeforeCompile=(shader,r)=>{
   blade.call(tips,shader,r)
   project(shader)
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',sunlit(filtered,true))
  }
 }
 const mat=ground.material
 mat.customProgramCacheKey=()=>id+'-canopy-floor'+(warm?'-tips':'')+(shade?'-cast':'')+(projected?sand?'-sand':'-grass':'')
 mat.onBeforeCompile=(shader:T.WebGLProgramParametersWithUniforms,renderer:T.WebGLRenderer)=>{
  before.call(mat,shader,renderer)
  project(shader)
  if(projected)shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   diffuseColor.rgb*=mix(vec3(1.),vec3(${tint.join(',')}),coverAmount);
  `)
  let lights=filtered
  if(shade){
   shader.uniforms.farFence={value:shade.map}
   shader.uniforms.spanX={value:shade.frame.right}
   shader.uniforms.spanY={value:shade.frame.up}
   shader.fragmentShader='uniform sampler2D farFence; uniform vec4 spanX,spanY;\n'+shader.fragmentShader
   // Crossfade direct light in the outer band of the moving shadow
   // map. Neither diffuse sky nor a second directional light is lost.
   lights=lights.replace('directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap',`
    vec3 metres=vec3(canopyPoint.xz,1.);
    float edge=max(abs(dot(spanX.xyz,metres)),abs(dot(spanY.xyz,metres)));
    float fixedShade=texture2D(farFence,.5+canopyPoint.xz/vec2(90.,120.)).r;
    float distant=1.-fixedShade*(1.-.86*coverAmount);
    float nearLight=( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap`)
    .replace('vDirectionalShadowCoord[ i ] ) : 1.0;',`vDirectionalShadowCoord[ i ] ) : 1.0;
    directLight.color *= mix(nearLight,distant,smoothstep(.76,.98,edge));`)
  }
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',sunlit(lights))
 }
 // Light and target translate together to stabilise the shadow map.
 // Read their separation once, after the venue has set the first pose.
 const delta=new T.Vector3()
 const update=()=>{
  shade?.update()
  delta.subVectors(sun.position,sun.target.position)
  direction.set(delta.x,delta.z).multiplyScalar(1/Math.max(.1,delta.y))
 }
 const release=()=>{
  if(tips&&blade&&bladeKey){tips.onBeforeCompile=blade;tips.customProgramCacheKey=bladeKey}
  mat.onBeforeCompile=before;mat.customProgramCacheKey=key
  shade?.map.dispose()
  map.dispose()
 }
 return {update,release}
}
