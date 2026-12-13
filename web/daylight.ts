import * as T from 'three'

// Three's soft directional shadow has separable weights [1-f,1,1,f]/3.
// Use two filtered depth comparisons on each axis, keeping the turf's
// tighter kernel so the heel and toe retain their individual shade.
export function daylight(scene:T.Scene){
 const light=scene.children.find((o):o is T.DirectionalLight=>o instanceof T.DirectionalLight&&o.castShadow)
 if(!light||light.shadow.map)return
 const shadow=light.shadow,{x,y}=shadow.mapSize
 const depth=new T.DepthTexture(x,y)
 depth.compareFunction=T.LessEqualCompare
 depth.minFilter=depth.magFilter=T.LinearFilter
 shadow.map=new T.WebGLRenderTarget(x,y,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:depth})
 shadow.camera.updateProjectionMatrix()
 // The compatibility engine keeps the packed colour attachment as a
 // fallback for any material with an unfamiliar shader. Sample the same
 // pass's 24-bit depth attachment on standard lit materials.
 const materials=new Set<T.Material>(),undo:(()=>void)[]=[]
 scene.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const material=o.material
  if(!(material instanceof T.MeshLambertMaterial||material instanceof T.MeshStandardMaterial||material instanceof T.MeshPhongMaterial)||materials.has(material))return
  materials.add(material)
  const old=material.onBeforeCompile,key=material.customProgramCacheKey,id=key.call(material)
  const turf=material.userData.tightTurfShadow===true
  undo.push(()=>{material.onBeforeCompile=old;material.customProgramCacheKey=key;material.needsUpdate=true})
  material.customProgramCacheKey=()=>id+(turf?'-turf-depth':'-depth')
  material.onBeforeCompile=(shader,r)=>{
   old.call(material,shader,r)
   const source=shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',T.ShaderChunk.shadowmap_pars_fragment)
   const start=source.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )')
   const end=source.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )',start)
   if(start<0||end<=start)return
   shader.uniforms.sunDepth={value:depth}
   // A bilinear comparison at lo mixes taps -1 and 0. The matching hi
   // mixes 1 and 2. Their weights (2-f) and (1+f) sum to three.
   const taps=turf?'shadow=texture(sunDepth,shadowCoord.xyz);':`
    vec2 uv=shadowCoord.xy*shadowMapSize-0.5;
    vec2 f=fract(uv);
    vec2 a=vec2(2.)-f,b=vec2(1.)+f;
    vec2 center=floor(uv)+0.5;
    vec2 lo=(center-1.+1./a)/shadowMapSize;
    vec2 hi=(center+1.+f/b)/shadowMapSize;
    float z=shadowCoord.z;
    shadow=(a.y*(a.x*texture(sunDepth,vec3(lo,z))+b.x*texture(sunDepth,vec3(hi.x,lo.y,z)))+
            b.y*(a.x*texture(sunDepth,vec3(lo.x,hi.y,z))+b.x*texture(sunDepth,vec3(hi,z))))/9.;
   `
   shader.fragmentShader='uniform highp sampler2DShadow sunDepth;\n'+source.slice(0,start)+'#elif defined( SHADOWMAP_TYPE_PCF_SOFT )\n'+taps+'\n'+source.slice(end)
  }
  material.needsUpdate=true
 })
 return ()=>undo.forEach(fn=>fn())
}
