import {bankFooting} from './fence-light'
import {divots,rootWear} from './divots'
import {litterMap,grainSlope} from './litter'
import {mastShade} from './mast'
import {railShade} from './rail-shadow'
import {arenaLight} from './arena-light'
import {sward,grassBanks} from './sward'
import {harrow,sandTraffic} from './harrow'
import {scannedSoil,tuftContrast} from './footing-scans'
import * as T from 'three'
import {clip,rand,canvasTexture} from './mesh'
import {trackWear} from './track-wear'
import {rollPattern} from './mowing'
import {noise} from './weather'
import type {Course} from '../content/courses'

// A single map covers the 90 by 120 m arena. Both the floor and the
// replacement shoe patches use the same [0,1] UVs, including at seams.
export const fineLayer=new WeakMap<T.Material,T.Texture>()
export const rakedWear=new WeakMap<T.Material,T.DataTexture>()
export const soilScan=new WeakMap<T.Material,T.Texture>()
export function ringSoil(scene:T.Scene,c:Course,low:boolean,sun:T.Vector3){
 const floor=scene.getObjectByName('Competition surface') as T.Mesh<T.BufferGeometry,T.MeshLambertMaterial|T.MeshStandardMaterial>
 const mat=floor.material,detail=mat.map!,sand=!!c.circuit?.sand
 const grass=sand?undefined:sward(c,low)
 const prior=sand?sandTraffic(c):undefined
 if(prior){
  const {pixels,w,h}=prior
  const map=new T.DataTexture(pixels,w,h,T.RedFormat)
  map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true
  rakedWear.set(mat,map)
  mat.addEventListener('dispose',()=>map.dispose())
 }
 // In Athens the projected shadow includes the lattice and pole.
 const mast=c.circuit?.site?mastShade(c.circuit.site,c.night):undefined
 const incidence=arenaLight(c.circuit?.site??0,c.night)
 const fine=low&&sand?undefined:litterMap(sand,low)
 if(fine){
  fineLayer.set(mat,fine)
  mat.addEventListener('dispose',()=>fine.dispose())
 }
 const banks=grassBanks(c)
 const scan=scannedSoil(mat,sand,low,banks)
 if(scan)soilScan.set(mat,scan.albedo)
 const seed=21337+211*(c.circuit?.site??0),r=rand(seed)
 const rake=harrow(c.circuit?.site??0)
 const {tone,cut,gain}=rollPattern(c.circuit?.site??0,!!c.night)
 const field=noise(seed),density=low?12:20
 const w=90*density,h=120*density
 const roots=grass?rootWear(density):undefined
 const map=canvasTexture(w,h,ctx=>{
  const buffer=ctx.createImageData(w,h),data=buffer.data
  for(let j=0,n=0;j<h;j++){
   const z=(j+.5)/density-60
   for(let i=0;i<w;i++){
    const x=(i+.5)/density-45
    const patch=field(x*.23,z*.23),clump=field(x*1.8,z*1.8)
    const grain=field(x*6.5,z*6.5)
    const dry=clip(.19+patch*.79+.45*clump+.34*grain)
    const boundary=clip((Math.max(Math.abs(x)-42,Math.abs(z)-57))/3)
    const l=1+.053*patch+.062*clump+.096*grain+.08*(r()-.5)-.135*boundary
    const u=Math.max(Math.abs(x)-33,0),v=Math.max(Math.abs(z)-48,0)
    const edge=Math.sqrt(u*u+v*v)
    const rail=clip((edge-4.2)*.47)*clip((11.6-edge)*.79)
    const rut=Math.sin(edge*4.97+.41*patch+clump)
    if(sand){
     const moisture=clip(rake.damp+patch*.81+.46*clump+.26*grain)
     // The darker layer below the dry surface breaks through in
     // narrow clods where overlapping hoofprints cut into the bed.
     const pressure=prior!.wear(x,z)
     const churn=clip(pressure*(1+.67*clump+.82*grain))
     const ridges=rake.tracks(x,z,patch,clump,grain,rail)*(1-.92*churn)
     const d=1.027+.72*(l-1)+ridges+(.103+.16*churn)*(r()-.5)-.062*boundary
       -.097*moisture+rail*(.054*rut-.091)-churn*(.094+.082*moisture)
     data[n++]=d*(rake.red+dry*5);data[n++]=d*(rake.green+dry*9);data[n++]=d*(rake.blue+dry*14-9*churn)
    }else{
     const {wear,red,green,blue}=grass!
     const worn=rail*(.52-.31*rut+.24*grain)
     const stress=wear(x,z)
     const hay=grass!.straw(x,z)*(1-.67*clip(stress))*(1+.42*grain)
     // Grass goes pale before it tears. A passing hoof exposes
     // soil where the roots have already been worked loose.
     const use=clip((stress-grass!.stress-.045)*1.79)
     const thin=clip(stress+.24*patch+.35*clump+.29*grain)
     const bare=.62*use*clip((thin-.57)*2.25+clump*.43+grain*.91)
     // Bright leaf edges and roller tracks lose contrast in the
     // diffuse light under the covered stand.
     const shadow=grass!.overcast?clip((1-incidence(x,z))*grass!.overcast):0
     const d=l+tone(x,z,rail,thin,patch)*(1-.54*shadow)-.038*patch+(banks?-.021:.019)*clump-.066*rail+.032*rut*rail+.045*(thin-.25)-.074*bare
     data[n++]=(red+dry*5+thin*12+bare*27+worn*9+hay*28-5*shadow)*d
     data[n++]=(green+dry*4+thin*3-bare*24-worn*6+hay*6)*d
     data[n++]=(blue+dry*3+thin*4+bare*5-worn*3+hay*14+3*shadow)*d
    }
    const cast=mast?.(x,z)??0
    if(cast>0){
     // Preserve the stand shade already in the floor vertices.
     const dim=Math.max(0,cast+incidence(x,z)-1)
     data[n-3]*=1-.69*dim;data[n-2]*=1-.6*dim;data[n-1]*=1-.42*dim
    }
    data[n++]=255
   }
  }
  divots(data,w,h,c,seed,sand,sun,roots)
  ctx.putImageData(buffer,0,0)
  if(c.night&&!c.circuit?.site)bankFooting(scene,ctx)
  ctx.scale(density,density);ctx.translate(45,60)
  trackWear(ctx,c,seed,sand)
  railShade(ctx,c,sun)
  function shadow(x:number,z:number,u:number,v:number,opacity:number,angle=0){
   ctx.save();ctx.translate(x,z);ctx.rotate(angle);ctx.scale(u,v)
   const grad=ctx.createRadialGradient(0,0,0,0,0,1)
   grad.addColorStop(0,'rgba(16,20,18,'+opacity+')')
   grad.addColorStop(.4,'rgba(16,20,18,'+opacity*.72+')')
   grad.addColorStop(1,'rgba(16,20,18,0)')
   ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore()
  }
  const dx=-sun.x/sun.y,dz=-sun.z/sun.y
  // Baked contact at each actual base, including the collecting gate
  // outside the live shadow camera. Leave the diffuse core at night.
  const base=new T.Vector3()
  scene.traverse(o=>{
   if(o.userData.numberFoot){
    o.updateWorldMatrix(true,false)
    const {x,z}=base.copy(o.userData.numberFoot).applyMatrix4(o.matrixWorld)
    shadow(x,z,.638,.638,.76)
   }
   if(!o.userData.planters)return
   o.updateWorldMatrix(true,false)
   for(const local of o.userData.planters){
    const {x,z}=base.copy(local).applyMatrix4(o.matrixWorld)
    shadow(x,z,.335,.335,.77)
    if(!c.night)shadow(x+.27*dx,z+.27*dz,.41,.41,.29)
   }
  })
  function bed(x:number,z:number,timber:boolean){
   if(timber){
    shadow(x+.24*dx,z+.24*dz,1.01,.98,.52)
    shadow(x,z,.96,.96,.78)
    return
   }
   shadow(x+.43*dx,z+.43*dz,1.72,1.6,.54)
   shadow(x,z,1.36,1.36,.62)
  }
  for(const o of scene.children)if(o.name==='Flower border'&&o instanceof T.Mesh)bed(o.position.x,o.position.z,o.geometry.userData.timber)
  for(const g of c.g){
   const [x,v]=g.p,[a,b]=g.d,angle=Math.atan2(a,b)
   if(g.k===1)shadow(x+.5*a*g.l,-v-.5*b*g.l,g.w*.83,1.31+g.l,.21,angle)
   for(const side of [-1,1]){
    const d=(g.w/2+(g.k?.39:.14))*side
    const u=x+b*d,z=-v+a*d
    shadow(u+.39*dx,z+.39*dz,g.k?1.43:.58,g.k?1.05:.44,.39,angle)
    shadow(u,z,g.k?.91:.425,g.k?.87:.36,.63,angle)
   }
   if(g.k===2)for(const side of [-1,1]){
    for(let j=0;j<7;j++){
     const d=(g.w/2+.392)*side,m=g.l*(j+.5)/7
     shadow(x+b*d+a*m,-v+a*d-b*m,.62,.48,.52,angle)
    }
   }
  }
 })
 map.anisotropy=low?2:8
 // Preserve the fine relief in WebGPU. In WebGL, restore the high
 // frequency albedo from the same detail map at its original spacing.
 mat.map=map;mat.bumpMap=detail;mat.bumpScale=sand?.00094:.00153
 // Two different scales and a rotated sample keep a single coarse
 // texture from reading as a grid in a shallow tracking shot.
 const medium=sand?`
   vec2 local=(vMapUv-.5)*vec2(90.,-120.);
   float radius=length(max(abs(local)-vec2(33.,48.),vec2(0.)));
   float rail=smoothstep(4.,8.,radius);
   vec2 track=mat2(harrow.x,harrow.y,harrow.y,-harrow.x)*local;
   float drift=.24*sin(.135*track.y+harrow.w)+.079*sin(.38*track.y+.15*track.x);
   vec2 rake=vec2(track.x+drift,track.y);
   vec3 grains=texture2D(bumpMap,rake*.108).rgb;
   float wear=clamp(1.15-.84*rail+.64*(grains.r-.55),.14,1.);
   float tines=(rake.x+.008*sin(3.7*rake.y+track.x))*harrow.z;
   vec2 historyUV=(local*4.+vec2(180.5,240.5))/vec2(361.,481.);
   float pressure=texture2D(sandHistory,historyUV).r;
   float imprint=smoothstep(.0003,.006,abs(sandHeight));
   float relief=(1.-smoothstep(.9,3.8,fwidth(tines)))*wear*(1.-.94*pressure)*(1.-imprint);
   float ridge=.043*sin(tines)+.019*cos(2.*tines);
   diffuseColor.rgb*=1.+relief*ridge;
   diffuseColor.rgb*=clamp(.24+.76*grains.g/.49,.59,1.43);
  `:`
   // Map UV increases towards -z. Looking along the nap reveals more
   // of the pale sides of the leaves than looking back into their tips.
   vec2 local=(vMapUv-.5)*vec2(90.,-120.);
   vec2 run=mower.xy;
   float across=dot(local,vec2(-run.y,run.x));
   float lay=clamp(5.*sin(across*mower.z+mower.w),-1.,1.);
   float wear=smoothstep(4.,8.,length(max(abs(local)-vec2(33.,48.),vec2(0.))));
   vec3 eye=normalize(vec3(cameraPosition.xz-local,max(.2,cameraPosition.y)));
   float shine=lay*dot(eye.xy,run)*napStrength*(1.-.87*wear);
   diffuseColor.rgb*=1.+shine*vec3(1.06,1.,1.16);
   vec2 crossCut=mat2(.147,.109,-.109,.147)*vBumpMapUv;
   vec3 blades=texture2D(bumpMap,crossCut).rgb;
   float tuft=clamp(blades.g/.258-.97,-.42,.57);
   diffuseColor.rgb*=1.+tuft*${tuftContrast(banks).clump.toFixed(2)}*vec3(.49,.46,.36);
  `
 const old=mat.onBeforeCompile
 mat.onBeforeCompile=(shader,renderer)=>{
  old.call(mat,shader,renderer)
  if(fine&&!low){
   shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec2 scatter=(loose.gb-128./255.)*(closeGain*${grainSlope(sand)});
    normal=normalize(normal-mat3(viewMatrix)*vec3(scatter.x,0.,scatter.y));
   `)
  }
  if(sand){
   shader.uniforms.sandHistory={value:rakedWear.get(mat)}
   shader.vertexShader='varying float sandHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n sandHeight=transformed.y;')
   shader.fragmentShader='uniform sampler2D sandHistory; varying float sandHeight;\n'+shader.fragmentShader
   shader.uniforms.harrow={value:new T.Vector4(rake.x,rake.z,rake.frequency,rake.phase)}
   shader.fragmentShader='uniform vec4 harrow;\n'+shader.fragmentShader
   shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    // Incline the surface across the teeth. Filter out subpixel slopes.
    float slope=relief*(.084*cos(tines)-.043*sin(2.*tines));
    normal=normalize(normal-mat3(viewMatrix)*vec3(harrow.x,0.,harrow.y)*slope);
   `)
  }else{
   shader.uniforms.mower={value:new T.Vector4(cut.x,cut.z,cut.rate,cut.phase)}
   shader.uniforms.napStrength={value:cut.strength*gain}
   shader.fragmentShader='uniform vec4 mower; uniform float napStrength;\n'+shader.fragmentShader
  }
  if(fine){
   shader.uniforms.looseGrain={value:fine}
   shader.fragmentShader='uniform sampler2D looseGrain;\n'+shader.fragmentShader
  }
  if(scan){
   // Use the same warped coordinates for the scan's normal and colour.
   // Expand the normal chunk before adding the slope of the rake marks.
   shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',
    T.ShaderChunk.normal_fragment_maps.replaceAll('vNormalMapUv','st')
     .replace('mapN.xy *= normalScale;',scan.normal+'\nmapN.xy *= normalScale;'))
   shader.uniforms.surfaceColour={value:scan.albedo}
   shader.fragmentShader='uniform sampler2D surfaceColour;\n'+shader.fragmentShader
  }
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   ${medium}
   ${fine?`
   vec2 speck=mat2(1.69,1.04,-1.04,1.69)*local;
   vec3 loose=texture2D(looseGrain,speck).rgb;
   float grainValue=loose.r-.502;
   float closeGain=1.-smoothstep(.002,.013,max(fwidth(speck.x),fwidth(speck.y)));
   diffuseColor.rgb*=1.+grainValue*closeGain*${sand?'vec3(.92,.99,1.08)':'vec3(1.33,1.12,.84)'};
   `:''}
   ${scan?.fragment??''}
   vec3 fineGround=texture2D(bumpMap,vBumpMapUv).rgb;
   float fibre=dot(fineGround,vec3(.25,.65,.10)) / ${sand?'0.514':'0.221'};
   diffuseColor.rgb*=clamp(.17+.83*fibre,.41,1.65);
  `)
 }
 mat.customProgramCacheKey=()=>(sand?'harrowed-sand-5':banks?'mown-grass-banks':'mown-grass-5')+(scan?'-scan-diagonal':'')+(fine?low?'-loose':'-relief':'')
 mat.addEventListener('dispose',()=>detail.dispose())
 return grass&&{...grass,torn:roots?.at}
}
