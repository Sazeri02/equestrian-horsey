import * as T from 'three'

// The moving light covers the horse and a short length of rail. Project
// the static shells separately so distant galleries can shadow themselves
// even when the rider's light camera is on the far side of the ring.
export function galleryShade(roots:T.Group[],sun:T.Vector3,soft:boolean,night:boolean,low:boolean){
 const size=low?1024:1536
 const n=sun.clone().normalize(),u=new T.Vector3(n.z,0,-n.x).normalize()
 const v=new T.Vector3().crossVectors(n,u)
 const scale=size/256
 const depth=new Uint16Array(size*size)
 const planes=new Map<T.BufferAttribute|T.InterleavedBufferAttribute,Float32Array>()
 const parts:T.Mesh[]=[]
 let triangles=0
 // Shared positions are projected once. Each section has a different
 // index range into the same vertex pool.
 for(const root of roots)for(const part of root.children){
  if(!(part instanceof T.Mesh))continue
  const g=part.geometry as T.BufferGeometry,p=g.attributes.position
  const idx=g.index!.array
  parts.push(part)
  let pts=planes.get(p)
  if(!pts){
   pts=new Float32Array(3*p.count)
   const point=new T.Vector3()
   for(let i=0;i<p.count;i++){
    point.fromBufferAttribute(p,i)
    pts[3*i]=size/2+scale*point.dot(u)
    pts[3*i+1]=size/2+scale*point.dot(v)
    pts[3*i+2]=32768+256*point.dot(n)
   }
   planes.set(p,pts)
  }
  for(let i=0;i<idx.length;i+=3){
   const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2]
   const x=pts[a],y=pts[a+1],h=pts[a+2]
   const bx=pts[b]-x,by=pts[b+1]-y,cx=pts[c]-x,cy=pts[c+1]-y
   const area=bx*cy-by*cx
   if(Math.abs(area)<.16)continue
   const left=Math.max(0,Math.ceil(Math.min(x,x+bx,x+cx)-.5))
   const right=Math.min(size-1,Math.floor(Math.max(x,x+bx,x+cx)-.5))
   const top=Math.max(0,Math.ceil(Math.min(y,y+by,y+cy)-.5))
   const bottom=Math.min(size-1,Math.floor(Math.max(y,y+by,y+cy)-.5))
   const du=cy/area,dv=-by/area,dh=pts[b+2]-h,dk=pts[c+2]-h
   for(let j=top;j<=bottom;j++){
    const t=j+.5-y
    let f=(left+.5-x)*du-t*cx/area,k=(left+.5-x)*dv+t*bx/area
    for(let l=left;l<=right;l++,f+=du,k+=dv){
     if(f<0||k<0||f+k>1)continue
     const pixel=j*size+l
     depth[pixel]=Math.max(depth[pixel],Math.min(65535,h+f*dh+k*dk))
    }
   }
   triangles++
  }
 }
 // Bake a conservative vertex approximation for renderers that don't
 // run WebGL hooks. Never multiply the same shared colours twice.
 const done=new Set<T.BufferAttribute|T.InterleavedBufferAttribute>()
 let sheltered=0,vertices=0
 for(const part of parts){
  const {position:p,color,normal}=part.geometry.attributes
  if(done.has(color))continue
  done.add(color)
  const pts=planes.get(p)!
  for(let i=0;i<p.count;i++){
   const x=pts[3*i]|0,y=pts[3*i+1]|0
   const blocked=depth[y*size+x]>pts[3*i+2]+146
   const lowWall=1-Math.min(1,Math.max(0,p.getY(i)/3.4))
   const down=Math.max(0,-normal.getY(i))
   const shade=(blocked?(night?.92:.84):1)*(1-.23*lowWall-.16*down)
   color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade,color.getZ(i)*shade)
   if(blocked)sheltered++
   vertices++
  }
 }
 // Store high and low bytes in separate normalised channels. Comparing
 // nearest depths before interpolation avoids leaking sky across eaves.
 const bytes=new Uint8Array(size*size*2)
 for(let i=0;i<depth.length;i++){bytes[2*i]=depth[i]>>8;bytes[2*i+1]=depth[i]&255}
 const map=new T.DataTexture(bytes,size,size,T.RGFormat)
 map.needsUpdate=true
 const mat=new T.MeshStandardMaterial({roughness:.8,vertexColors:true})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.galleryDepth={value:map}
  shader.uniforms.galleryBasis={value:new T.Matrix3().set(u.x,u.y,u.z,v.x,v.y,v.z,n.x,n.y,n.z)}
  shader.uniforms.galleryPower={value:night?.31:soft?.49:.84}
  shader.uniforms.gallerySize={value:size}
  shader.vertexShader='uniform mat3 galleryBasis; varying vec3 facade;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   facade=galleryBasis*position;
  `)
  shader.fragmentShader=`
   uniform sampler2D galleryDepth;
   uniform float gallerySize,galleryPower;
   varying vec3 facade;
   float beam(vec2 texel,float point){
    vec2 packedDepth=texture2D(galleryDepth,(texel+.5)/gallerySize).rg;
    float above=dot(packedDepth,vec2(255.,255./256.))-128.-point;
    return smoothstep(.23,.65,above);
   }
  `+shader.fragmentShader.replace('#include <lights_fragment_begin>',`
   vec2 cell=(facade.xy/256.+.5)*gallerySize-.5;
   vec2 blend=fract(cell);
   vec2 lo=floor(cell);
   float shelter=mix(mix(beam(lo,facade.z),beam(lo+vec2(1.,0.),facade.z),blend.x),
                     mix(beam(lo+vec2(0.,1.),facade.z),beam(lo+1.,facade.z),blend.x),blend.y);
   `+T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );',`
    getDirectionalLightInfo( directionalLight, directLight );
    #if UNROLLED_LOOP_INDEX == 0
     directLight.color*=1.-galleryPower*shelter;
    #endif
   `)).replace('#include <aomap_fragment>',`
    #include <aomap_fragment>
    reflectedLight.indirectDiffuse*=1.-shelter*galleryPower*vec3(.41,.33,.22);
   `)
 }
 mat.customProgramCacheKey=()=>'gallery-depth-v1'
 mat.addEventListener('dispose',()=>map.dispose())
 for(const part of parts){
  if(part.userData.masonry&&part.material instanceof T.MeshStandardMaterial){
   // Keep the relief and albedo maps on brickwork under the same shadow projection.
   part.material.onBeforeCompile=mat.onBeforeCompile
   part.material.customProgramCacheKey=mat.customProgramCacheKey
  }else part.material=mat
 }
 const stats={size,vertices,triangles,sheltered}
 for(const root of roots)root.userData.shade=stats
 // Read the same projection while assembling the seats. Interpolate
 // visibility rather than depth at the canopy edge. The caller stores
 // only the resulting colours, never the depth buffer or sampler.
 function cover(x:number,y:number,z:number){
  const col=size/2+scale*(x*u.x+y*u.y+z*u.z)-.5
  const row=size/2+scale*(x*v.x+y*v.y+z*v.z)-.5
  const i=Math.floor(col),j=Math.floor(row)
  if(i<0||j<0||i+1>=size||j+1>=size)return 0
  const limit=32768+256*(x*n.x+y*n.y+z*n.z)+146
  const k=i+j*size,f=col-i,t=row-j
  const a=(1-f)*Number(depth[k]>limit)+f*Number(depth[k+1]>limit)
  const b=(1-f)*Number(depth[k+size]>limit)+f*Number(depth[k+size+1]>limit)
  return a*(1-t)+b*t
 }
 return {map,stats,cover}
}
