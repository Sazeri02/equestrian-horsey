import * as T from 'three'
import {clip,rand,canvasTexture} from './mesh'
import {noise} from './weather'
import type {Course} from '../content/courses'

// A single map covers the 90 by 120 m arena. Both the floor and the
// replacement shoe patches use the same [0,1] UVs, including at seams.
export function ringSoil(scene:T.Scene,c:Course,low:boolean,sun:T.Vector3){
 const floor=scene.getObjectByName('Competition surface') as T.Mesh<T.BufferGeometry,T.MeshLambertMaterial|T.MeshStandardMaterial>
 const mat=floor.material,detail=mat.map!,sand=!!c.circuit?.sand
 const seed=21337+211*(c.circuit?.site??0),r=rand(seed)
 const field=noise(seed),density=low?12:20
 const w=90*density,h=120*density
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
    const l=1+.077*patch+.109*clump+.151*grain+.14*(r()-.5)-.135*boundary
    if(sand){
     const pass=x+.072*Math.sin(z*.16)+.025*clump
     const rake=.042*Math.sin(pass*9.8)+.051*Math.cos(2.6*pass)
     const d=1+.46*(l-1)+.48*rake+.082*(r()-.5)-.057*boundary
     data[n++]=d*(197+dry*5);data[n++]=d*(167+dry*5);data[n++]=d*(130+dry*4)
    }else{
     const cut=Math.tanh(5*Math.sin(.65*z+.053*x+.067*clump))
     const d=l+.075*cut+.047*patch+.042*clump
     data[n++]=(85+dry*31)*d;data[n++]=(121+dry*10)*d;data[n++]=(55+dry*9)*d
    }
    data[n++]=255
   }
  }
  ctx.putImageData(buffer,0,0)
  ctx.scale(density,density);ctx.translate(45,60)
  function shadow(x:number,z:number,u:number,v:number,opacity:number,angle=0){
   ctx.save();ctx.translate(x,z);ctx.rotate(angle);ctx.scale(u,v)
   const grad=ctx.createRadialGradient(0,0,0,0,0,1)
   grad.addColorStop(0,'rgba(16,20,18,'+opacity+')')
   grad.addColorStop(.4,'rgba(16,20,18,'+opacity*.72+')')
   grad.addColorStop(1,'rgba(16,20,18,0)')
   ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore()
  }
  const dx=-sun.x/sun.y,dz=-sun.z/sun.y
  function bed(x:number,z:number){
   shadow(x+.43*dx,z+.43*dz,1.72,1.6,.54)
   shadow(x,z,1.36,1.36,.62)
  }
  for(const o of scene.children)if(o.name==='Flower border')bed(o.position.x,o.position.z)
  for(const g of c.g){
   const [x,v]=g.p,[a,b]=g.d,angle=Math.atan2(a,b)
   if(g.k===1)shadow(x+.5*a*g.l,-v-.5*b*g.l,g.w*.83,1.31+g.l,.21,angle)
   for(const side of [-1,1]){
    const d=(g.w/2+(g.k?.39:.14))*side
    const u=x+b*d,z=-v+a*d
    shadow(u+.39*dx,z+.39*dz,g.k?1.43:.58,g.k?1.05:.44,.39,angle)
    shadow(u,z,g.k?.91:.425,g.k?.87:.36,.63,angle)
   }
   if(!g.k)continue
   // Previous competitors leave broken lines of divots in the takeoff
   // and reception zones. Keep a clear gap over the fence itself.
   ctx.save();ctx.translate(x,-v);ctx.rotate(angle)
   for(let j=0;j<148;j++){
    const side=(r()+r()+r()-1.5)*1.4
    const y=(j%2?-1:1)*(1.65+r()*1.8+(r()-.5)*1.4)-(j%2?g.l:0)
    ctx.fillStyle=sand?(j%3?'#5a38202e':'#ffedca4a'):(j%4?'#3a27152d':'#cda4694d')
    ctx.beginPath();ctx.ellipse(side,y,.05+r()*.103,.065+r()*.19,r()-.5,0,2*Math.PI);ctx.fill()
   }
   ctx.restore()
  }
 })
 map.anisotropy=low?2:8
 // Preserve the fine relief in WebGPU. In WebGL, restore the high
 // frequency albedo from the same detail map at its original spacing.
 mat.map=map;mat.bumpMap=detail;mat.bumpScale=sand?.00094:.00153
 // Two different scales and a rotated sample keep a single coarse
 // texture from reading as a grid in a shallow tracking shot.
 const medium=sand?`
   vec2 rake=vec2(vBumpMapUv.x+.013*sin(vBumpMapUv.y*.72),vBumpMapUv.y);
   vec3 grains=texture2D(bumpMap,rake*.196).rgb;
   diffuseColor.rgb*=clamp(.55+.45*grains.g/.49,.72,1.29);
  `:`
   vec2 crossCut=mat2(.079,.053,-.053,.079)*vBumpMapUv;
   vec3 blades=texture2D(bumpMap,crossCut).rgb;
   float tuft=clamp(blades.g/.258-.97,-.42,.57);
   diffuseColor.rgb*=1.+tuft*vec3(.53,.415,.29);
  `
 const old=mat.onBeforeCompile
 mat.onBeforeCompile=(shader,renderer)=>{
  old.call(mat,shader,renderer)
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   ${medium}
   vec3 fineGround=texture2D(bumpMap,vBumpMapUv).rgb;
   float fibre=dot(fineGround,vec3(.25,.65,.10)) / ${sand?'0.514':'0.221'};
   diffuseColor.rgb*=clamp(.17+.83*fibre,.41,1.65);
  `)
 }
 mat.customProgramCacheKey=()=>sand?'granular-sand-1':'mown-grass-1'
 mat.addEventListener('dispose',()=>detail.dispose())
}
