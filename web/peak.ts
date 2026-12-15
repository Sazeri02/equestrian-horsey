import * as T from 'three'

// The mobile depth map covers 28 m with only 512 samples. Resolve the
// centimetres between helmet and eyelids in head space as in gpu-face.
// Keep the existing shadow lookup, including directional light visibility.
export function peakShade(face:T.Group){
 const seen=new Set<T.Material>()
 for(const name of ['Complexion','Left eyelids','Right eyelids']){
  const skin=face.getObjectByName(name) as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
  const mat=skin.material
  if(seen.has(mat))continue
  seen.add(mat)
  const old=mat.onBeforeCompile,id=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>id+'-peak'
  mat.onBeforeCompile=(shader,r)=>{
   old.call(mat,shader,r)
   // Cover may already have expanded the light loop. Leave its shadow
   // on the whole direct contribution, outside the local helmet filter.
   const src=shader.fragmentShader.replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin)
   const shadow=/directLight\.color \*= (\( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]+);/
   if(!shadow.test(src))return
   shader.vertexShader='varying vec3 peakPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    peakPoint=transformed;`)
   shader.fragmentShader=`
    uniform mat4 modelMatrix;
    varying vec3 peakPoint;
    float peakLight(vec3 direction,float incoming){
     vec3 ray=normalize(direction*mat3(viewMatrix)*mat3(modelMatrix));
     float h=max(0.,.032-peakPoint.y);
     vec2 hit=peakPoint.xz+ray.xz*(h/max(.035,ray.y));
     float brim=length((hit-vec2(.077,0.))/vec2(.112,.114));
     float crown=length((hit+vec2(.012,0.))/vec2(.124,.106));
     float border=h*1.36+.047;
     float shade=(1.-smoothstep(1.-border,1.+border,min(brim,crown)))*smoothstep(.008,.146,ray.y);
     return mix(incoming,1.-.8*shade,.84);
    }
   `+src.replace(shadow,'directLight.color *= peakLight(directLight.direction,$1);')
  }
 }
}
