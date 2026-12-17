import * as T from 'three'

// Translate the light and its target together in its own image plane.
// A fixed point on a rail then moves by whole shadow texels as the horse
// advances, even during a diagonal turn or a change in terrain height.
export function followSun(light:T.DirectionalLight,rise:number,offset=new T.Vector3(19,rise,-16)){
 const normal=offset.clone().normalize()
 const right=new T.Vector3().crossVectors(light.up,normal).normalize()
 const up=new T.Vector3().crossVectors(normal,right)
 const target=light.target.position
 const {camera,mapSize}=light.shadow
 return (x:number,y:number,z:number)=>{
  const width=(camera.right-camera.left)/(camera.zoom*mapSize.x)
  const height=(camera.top-camera.bottom)/(camera.zoom*mapSize.y)
  target.set(x,y,z)
  const a=target.dot(right),b=target.dot(up)
  target.addScaledVector(right,Math.round(a/width)*width-a)
  target.addScaledVector(up,Math.round(b/height)*height-b)
  light.position.copy(target).add(offset)
 }
}

// Occlusion at the shoe is strongest within a few centimetres of the
// surface. Release it quickly as the heel rises. The moving directional
// shadow remains visible even when every foot is clear.
export function contactShade(gap:number){
 const t=Math.min(1,Math.max(0,gap/.165))
 return .9*(1-t)*(1-t)
}

// In compact WebGL, a 28 m region on a 512 map makes the default
// three-texel filter almost as wide as a hoof. Interpolate the four
// nearest comparisons on turf only. Keep the engine shader elsewhere.
export function grassShadow(material:T.MeshLambertMaterial){
 material.userData.tightTurfShadow=true
 material.onBeforeCompile=shader=>{
  const source=T.ShaderChunk.shadowmap_pars_fragment
  const start=source.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )')
  const end=source.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )',start)
  if(start<0||end<=start)return
  const filter=`#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
   vec2 grid=shadowCoord.xy*shadowMapSize-.5;
   vec2 f=fract(grid);
   vec2 texel=1.0/shadowMapSize;
   vec2 p=(floor(grid)+.5)*texel;
   float z=shadowCoord.z;
   shadow=mix(
    mix(texture2DCompare(shadowMap,p,z),texture2DCompare(shadowMap,p+vec2(texel.x,0.),z),f.x),
    mix(texture2DCompare(shadowMap,p+vec2(0.,texel.y),z),texture2DCompare(shadowMap,p+texel,z),f.x),
    f.y);
   `
  shader.fragmentShader=shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',source.slice(0,start)+filter+source.slice(end))
 }
}

// Diffuse sky occlusion on a level riding surface. For a sphere of
// radius r at height h and horizontal distance d, the cosine-weighted
// fraction of the hemisphere is (r/R)^2 h/R, R² = h² + d².
// Approximate the overlapping volumes with a weighted sum. Bake once
// in horse space. Forward is positive at the top of the texture.
export function barrelShade(forward:number,across:number){
 const r2=across*across
 const lobe=(x:number,h:number,r:number)=>{
  const d2=(forward-x)**2+r2+h*h
  return r*r*h/(d2*Math.sqrt(d2))
 }
 // Taper the residual energy smoothly before the edge of the mesh.
 const fade=Math.max(0,Math.min(1,2-Math.max(Math.abs(forward)/2.9,Math.abs(across)/2.2)*2))
 return (lobe(-.64,1.255,.42)+lobe(0,1.19,.41)+lobe(.58,1.29,.41)+lobe(1.06,1.76,.25))*
  fade*fade*(3-2*fade)
}
export function barrelLight(rise:number,incident:number){
 const scale=1+Math.max(-.15,rise)/1.22
 // More of the light on the turf is diffuse under the roof. Limit the
 // response at the sun boundary and spread the footprint in flight.
 return {scale,opacity:Math.min(1,(.61+.32*Math.min(1,Math.max(0,(1-incident)*2)))/(scale*scale))}
}
