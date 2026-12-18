import * as T from 'three'

// The mobile depth map covers 28 m with only 512 samples. Resolve the
// centimetres between helmet and eyelids in head space as in gpu-face.
// Keep the existing shadow lookup, including directional light visibility.
export function peakShade(face:T.Group){
 const bound=face.userData.boundPeak===true||!!face.getObjectByName('Bound peak')
 const seen=new Set<T.Material>()
 for(const name of ['Complexion','Left eyelids','Right eyelids','Rider neck']){
  const neck=name==='Rider neck'
  const owner=neck?face.parent:face
  const skin=owner?.getObjectByName(name) as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
  if(neck&&!skin)continue
  const mat=skin.material
  if(seen.has(mat))continue
  seen.add(mat)
  const old=mat.onBeforeCompile,id=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>id+(neck?'-neck-peak':'-peak')+(bound?'-bound':'')
  mat.onBeforeCompile=(shader,r)=>{
   old.call(mat,shader,r)
   // Cover may already have expanded the light loop. Leave its shadow
   // on the whole direct contribution, outside the local helmet filter.
   const src=shader.fragmentShader.replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin)
   const shadow=/directLight\.color \*= (\( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]+);/
   if(!shadow.test(src))return
   if(neck)shader.uniforms.toHead={value:skin.userData.toHead}
   const space=neck?'uniform mat4 toHead;\n':''
   shader.vertexShader=space+'varying vec3 peakPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    peakPoint=${neck?'(toHead*vec4(transformed,1.)).xyz':'transformed'};`)
   shader.fragmentShader=space+`
    uniform mat4 modelMatrix;
    varying vec3 peakPoint;
    float peakLight(vec3 direction,float incoming){
     vec3 ray=normalize(direction*mat3(viewMatrix)*mat3(modelMatrix));
     ${neck?'ray=mat3(toHead)*ray;':''}
     float h=max(0.,${bound?'.027':'.032'}-peakPoint.y);
     vec2 hit=peakPoint.xz+ray.xz*(h/max(.035,ray.y));
     float brim=length((hit-${bound?'vec2(.066,0.)':'vec2(.077,0.)'})/${bound?'vec2(.115,.107)':'vec2(.112,.114)'});
     float crown=length((hit+vec2(.012,0.))/vec2(.124,.106));
     float border=${bound?'h*1.87+.062':'h*1.36+.047'};
     float shade=(1.-smoothstep(1.-border,1.+border,min(brim,crown)))*smoothstep(.008,.146,ray.y);
     return mix(incoming,1.-.8*shade,.84${neck?'*smoothstep(-.141,-.093,peakPoint.y)':''});
    }
   `+src.replace(shadow,'directLight.color *= peakLight(directLight.direction,$1);')
   if(neck)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float grazing=1.-max(0.,dot(normal,normalize(vViewPosition)));
    outgoingLight+=vec3(.095,.037,.024)*grazing*grazing*smoothstep(-.141,-.093,peakPoint.y);
    #include <opaque_fragment>
   `)
  }
 }
}
