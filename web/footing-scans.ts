import * as T from 'three'

// Keep only the decoded image sources between venues. GPU textures belong
// to the floor material, including in the shared pressed-sand draw call.
const images=new Map<string,HTMLImageElement>()
let pending:Promise<void>|undefined
export function floorScan(sand:boolean){return images.get(sand?"dense_sand_diff":"grass_ground_diff")}
export function loadFootingScans(){
 return pending??=Promise.all(['grass_ground','dense_sand'].flatMap(name=>
  ['diff','nor_gl'].map(async kind=>{
   const key=name+'_'+kind
   try{
    const img=new Image()
    img.src='./footing/'+key+'_1k.jpg'
    await img.decode()
    images.set(key,img)
   }catch{/* A partial offline pack can always use the generated material. */}
  })
 )).then(()=>{})
}

// Offset in scan repeats. A broad bend and a shorter ripple break the
// translational symmetry without a seam or an extra texture read.
// Keep the sum of the two maximum derivative norms below 0.45.
export const bends=[
 {x:1.64,y:-.91,u:.83,v:1.72,amount:.134},
 {x:2.53,y:3.71,u:-3.98,v:2.86,amount:.033}
]
const distortion=bends.map(({x,y,u,v,amount})=>
 `+${amount}*sin(mat2(${x},${u},${y},${v})*scanUV)`
).join('')

// The broad scan runs on a diagonal. The slope of its height field in
// the original tangent basis is the transpose of that UV transform.
// Separate the rotation from the strength to avoid scaling the slope twice.
export function diagonal(sand:boolean){
 const x=.284,y=.217,length=Math.hypot(x,y)
 // The scanned sand has a slight average green-channel bias. Remove
 // it before rotating or the field leans in one direction in distant mips.
 return {x,y,c:x/length,s:y/length,centre:sand?.494:.5,weight:sand?.54:.72}
}
export function tuftContrast(banks:boolean){
 return banks?{scan:.68,clump:.53}:{scan:1.12,clump:1}
}
export function scannedSoil(mat:T.MeshStandardMaterial|T.MeshLambertMaterial,sand:boolean,low:boolean,banks:boolean,court=false){
 const name=sand?'dense_sand':'grass_ground'
 const colour=images.get(name+'_diff'),relief=images.get(name+'_nor_gl')
 if(!colour||!relief)return
 const metres=sand?2.6:3.35
 function tile(img:HTMLImageElement){
  const t=new T.Texture(img)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.repeat.set((court?40:90)/metres,(court?80:120)/metres)
  t.anisotropy=low?4:8
  t.needsUpdate=true
  return t
 }
 const normal=tile(relief),albedo=tile(colour)
 albedo.colorSpace=T.SRGBColorSpace
 mat.normalMap=normal
 mat.normalScale.setScalar(sand?.68:.79)
 mat.userData.scan=name
 mat.addEventListener('dispose',()=>{normal.dispose();albedo.dispose()})
 // Keep the normal map aligned with the principal sample. A larger,
 // oblique second pass breaks up the repeated clumps at riding distance.
 const blend= sand?`
   vec3 sandValue=sampled/vec3(.298,.221,.127);
   float sandGrain=dot(sandValue,vec3(.38,.49,.13));
   diffuseColor.rgb*=clamp(1.+1.26*(sandGrain-1.),.54,1.61);
 `:`
   vec3 turf=sampled/vec3(.158,.117,.048);
   float cover=dot(turf,vec3(.40,.50,.10));
   float drySpot=clamp(1.09*(turf.r-turf.g),-.43,.49);
   diffuseColor.rgb*=clamp(1.+${tuftContrast(banks).scan}*(cover-1.),.36,1.85)
     *(1.+drySpot*vec3(.34,-.09,.06));
 `
 const {x,y,c,s,centre,weight}=diagonal(sand)
 return {albedo,normal:low?'':`
   vec2 wideSlope=texture2D(normalMap,turn).rg-vec2(.5,${centre});
   vec2 tangentSlope=mat2(${c},-${s},${s},${c})*wideSlope;
   mapN.xy+=tangentSlope*(${2*weight}*(1.-closeGain));
 `,fragment:`
   vec2 scanUV=vNormalMapUv;
   vec2 st=scanUV${distortion};
   vec2 turn=mat2(${x},${y},-${y},${x})*scanUV;
   vec3 principal=texture2D(surfaceColour,st).rgb;
   vec3 mottling=texture2D(surfaceColour,turn).rgb;
   vec3 sampled=mix(principal,mottling,${sand?'.32':'.18'});
   ${blend}
 `}
}
