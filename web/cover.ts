import {mastShade} from './mast'
import * as T from 'three'
import {arenaLight} from './arena-light'
import {clip} from './mesh'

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
 const applied=new Map<T.Material,T.Material>()
 const targets=new Set<T.Object3D>([actor])
 for(const obj of sc.children)if(obj.userData.fence||obj.name==='Flower border')targets.add(obj)
 const ground=sc.getObjectByName('Competition surface') as T.Mesh<T.BufferGeometry,T.Material>
 // Baked floor colours already include a shadow. Subdue the moving
 // shadow inside the canopy without multiplying the floor colour again.
 const direction=new T.Vector2()
 const before=ground.material.onBeforeCompile,key=ground.material.customProgramCacheKey
 const id=key.call(ground.material)
 const common='varying vec3 canopyPoint; uniform sampler2D canopyMap; uniform vec2 canopySun;\n'
 function project(shader:T.WebGLProgramParametersWithUniforms){
  shader.uniforms.canopyMap={value:map};shader.uniforms.canopySun={value:direction}
  shader.vertexShader='varying vec3 canopyPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   canopyPoint=(modelMatrix*vec4(transformed,1.)).xyz;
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
 const mat=ground.material
 mat.customProgramCacheKey=()=>id+'-canopy-floor'
 mat.onBeforeCompile=(shader:T.WebGLProgramParametersWithUniforms,renderer:T.WebGLRenderer)=>{
  before.call(mat,shader,renderer)
  project(shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',
   sample.replace('directionalLightShadow.shadowIntensity,','directionalLightShadow.shadowIntensity*(1.-.86*coverAmount),'))
 }
 // Light and target translate together to stabilise the shadow map.
 // Read their separation once, after the venue has set the first pose.
 const delta=new T.Vector3()
 const update=()=>{
  delta.subVectors(sun.position,sun.target.position)
  direction.set(delta.x,delta.z).multiplyScalar(1/Math.max(.1,delta.y))
 }
 const release=()=>{
  mat.onBeforeCompile=before;mat.customProgramCacheKey=key
  map.dispose()
 }
 return {update,release}
}
