import * as T from 'three'

export type Path={offsets:Int32Array,weights:Float32Array}
export type FootLight=(x:number,z:number)=>number
// Two metre probe spacing, sampling the centres of the same one metre
// cells as the architecture. Store each signed axis in a separate slab.
// The half texel clamp keeps linear filtering inside the selected slab.
export const nx=47,ny=3,nz=63
export const start=new T.Vector3(-45.5,.5,-61.5)
export const extent=new T.Vector3(nx-1,ny-1,nz-1)
export const stride=new T.Vector3(nx,ny*6,nz)
export const decode=255/160

// The pitch environment already lights an unobstructed surface. Return
// the change to that reference, so light from the open sky and open
// footing is never counted twice. An opaque hit replaces sky with its
// diffuse exitance. A ground hit transfers the light loss under a roof.
export function ridingLight(volume:Uint32Array,row:number,rays:Path[][],floor:FootLight,span:number){
 const bytes=new Uint8Array(nx*ny*6*nz*4)
 const layer=row*row
 const tiles=new Float32Array(layer)
 const dx=nx+span,dz=nz+span
 for(let z=-dz;z<=dz;z++)for(let x=-dx;x<=dx;x++)
  tiles[(z+row/2)*row+x+row/2]=Math.min(1.25,Math.max(0,floor(x+.5,z+.5)))-1
 const encode=(v:number)=>Math.round(160*Math.min(1.55,1+v))
 for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
  const origin=2*x+start.x-.5+row/2+(2*z+start.z-.5+row/2)*row+2*y*layer
  for(let axis=0;axis<6;axis++){
   let r=0,g=0,b=0
   for(const ray of rays[axis]){
    for(let j=0;j<ray.offsets.length;j++){
     const cell=origin+ray.offsets[j]
     if(cell<0){
      const shade=tiles[cell+layer]*ray.weights[j]
      r+=shade*.75;g+=shade*.69;b+=shade*.56
      break
     }
     const colour=volume[cell]
     if(!colour)continue
     const w=ray.weights[j]
     // Retain a diffuse floor for multiple scattering and sub-cell
     // openings. The cell stores linear light in units of 1/192.
     r+=w*(((colour>>16)&255)*(.94/192)-.71)
     g+=w*(((colour>>8)&255)*(.94/192)-.71)
     b+=w*((colour&255)*(.94/192)-.71)
     break
    }
   }
   const k=4*(x+nx*(y+ny*(axis+6*z))),count=rays[axis].length
   bytes[k]=encode(r/count);bytes[k+1]=encode(g/count);bytes[k+2]=encode(b/count);bytes[k+3]=255
  }
 }
 const map=new T.Data3DTexture(bytes,nx,ny*6,nz)
 map.name='Arena diffuse light'
 map.minFilter=map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}

// Apply the local transfer to indirect diffuse only. The key light,
// specular lobe and eye highlights already have their own visibility.
export function receiveLight(root:T.Group,map:T.Data3DTexture){
 const altered=new Set<T.Material>(),restore:(()=>void)[]=[]
 root.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const m=o.material
  if(!(m instanceof T.MeshLambertMaterial||m instanceof T.MeshStandardMaterial)||altered.has(m))return
  altered.add(m)
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey,id=key.call(m)
  m.customProgramCacheKey=()=>id+'-riding-light'
  m.onBeforeCompile=(shader,renderer)=>{
   compile.call(m,shader,renderer)
   shader.uniforms.riding={value:map}
   shader.fragmentShader='uniform highp sampler3D riding;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',`
    #include <lights_fragment_end>
    vec3 coatPoint=cameraPosition-vViewPosition*mat3(viewMatrix);
    vec3 lightUVW=clamp((coatPoint-vec3(${start.toArray()}))*.5,vec3(0.),vec3(${extent.toArray()}))+.5;
    vec3 faceAxis=inverseTransformDirection(normal,viewMatrix);
    vec3 channel=vec3(0.,2.,4.)+step(vec3(0.),-faceAxis);
    vec3 fetchX=texture(riding,(lightUVW+vec3(0.,channel.x*${ny}.,0.))/vec3(${stride.toArray()})).rgb;
    vec3 fetchY=texture(riding,(lightUVW+vec3(0.,channel.y*${ny}.,0.))/vec3(${stride.toArray()})).rgb;
    vec3 fetchZ=texture(riding,(lightUVW+vec3(0.,channel.z*${ny}.,0.))/vec3(${stride.toArray()})).rgb;
    reflectedLight.indirectDiffuse*=${decode}*(mat3(fetchX,fetchY,fetchZ)*(faceAxis*faceAxis));
   `)
  }
  restore.push(()=>{m.onBeforeCompile=compile;m.customProgramCacheKey=key})
 })
 return ()=>{for(const release of restore)release()}
}
