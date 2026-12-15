import * as T from 'three'
import {bake,box,canvasTexture,group,mesh,rand,rod,V} from './mesh'
import type {Renderer} from './render'
import type {Course} from '../content/courses'

const chalk=0xf9f6e9,blue=0x0a5db3,cobalt=0x053970,gold=0xf4b932,slate=0x233341,steel=0xa1b2b9
export const scoreOffset=24
const screenX=-21,screenY=7.27,screenZ=-65.26

// House the panel inside a solid bezel. At the far gate a depth sample
// on a 24-bit buffer can span several centimetres. Keep the backing well
// behind the pixels and avoid coplanar strips around the picture.
export function cabinet(g:T.Group,color:number,x:number,y:number,z:number,w:number,h:number,depth:number,frame:number){
 const recess=.19
 box(g,color,x,y,z-(depth+recess)/2,w,h,depth-recess)
 for(const side of [-1,1]){
  box(g,color,x+side*(w-frame)/2,y,z-recess/2,frame,h,recess)
  box(g,color,x,y+side*(h-frame)/2,z-recess/2,w-2*frame,frame,recess)
 }
}

function portal(g:T.Group,x:number,z:number){
 const gate=group(g,x,0,z)
 for(const j of [-1,1]){
  box(gate,blue,3.48*j,2.38,-1.6,1.22,4.76,3.2)
  box(gate,cobalt,2.89*j,2.23,-1.63,.15,4.46,3.26)
  box(gate,chalk,2.81*j,2.23,.012,.102,4.46,.16)
  box(gate,cobalt,3.49*j,.39,.02,1.2,.78,.08)
  box(gate,gold,3.49*j,3.86,.02,1.2,.086,.09)
  for(let i=0;i<4;i++)box(gate,chalk,j*3.48,1.19+i*.29,.052,.59,.074,.064).rotation.z=j*.36
 }
 box(gate,slate,0,4.54,-1.57,8.32,.18,3.46)
 box(gate,blue,0,5.14,-1.56,8.42,1.11,3.47)
 box(gate,chalk,0,5.76,-1.58,8.6,.15,3.61)
 box(gate,gold,0,4.69,.2,8.43,.079,.14)
 for(let i=-3;i<=3;i++)box(gate,chalk,i*.84,5.18,.197,.5,.4,.065).rotation.z=.37
}
function gallery(g:T.Group,lit:T.Group,night:boolean){
 const front=group(g,0,0,-66)
 box(front,chalk,0,4.44,-3.2,15,8.88,6.4)
 box(front,gold,0,2.44,.038,14.99,4.88,.127)
 const r=rand(338)
 for(const y of [3.12,6.87,8.21]){
  const upper=y>5,h=upper?1.18:.86,n=upper?12:9
  for(let i=0;i<n;i++){
   const x=((i+.5)/n-.5)*14.6,w=14.6/n
   box(front,slate,x,y,.11,w-.033,h+.061,.12)
   box(night?lit:g,night?[0xc58f4f,0xffdb9c,0xecba80][i%3]:[0x465d69,0x375363,0x496479][i%3],x,y,-65.82,w-.118,h-.082,.044)
   box(front,upper?chalk:steel,x,y-h/2,.199,w,.077,.37)
   if(upper){
    box(front,0x263743,x,y+h*.31,.21,w-.09,h*.23,.06)
    if(r()>.34){
     box(front,slate,x,y-h*.354,.258,.45,.32,.082)
     if(!night)box(front,0xb8c9d7,x+.28,y-h*.241,.221,.21,.39,.062)
    }
   }
  }
 }
 // Projecting sunshade, cantilevered balcony and inclined supports.
 box(front,slate,0,8.97,-2.16,15.71,.222,8.85)
 box(front,chalk,0,9.13,-2.09,15.96,.204,9.13)
 box(front,cobalt,0,4.89,.91,15.65,.31,2.38)
 box(front,blue,0,5.49,2.02,15.65,.96,.16)
 box(front,chalk,0,6.16,2.05,15.78,.067,.083)
 box(front,steel,0,5.97,2.05,15.78,.036,.066)
 for(let i=-3;i<=3;i++){
  const x=i*2.526
  box(front,chalk,x,5.58,2.124,.087,1.23,.093)
  box(front,chalk,x,6.91,.29,.148,3.94,.241)
  rod(front,chalk,V(x,5.13,.43),V(x,8.89,1.79),.087,.087,6)
  box(front,steel,x,8.81,-2,.111,.16,8.66)
  for(const j of [-1,1])rod(front,slate,V(x,4.26,.16),V(x+j*.071,4.82,1.62),.076,.076,5)
  if(night)box(lit,0xfff2be,x,8.83,-64.09,1.05,.07,.22)
 }
}
function stair(g:T.Group,x:number){
 const steps=32
 for(let i=0;i<steps;i++){
  const y=(i+1)*7.11/steps,z=-63.14-i*.401
  box(g,0xc8c8bf,x,y-.168,z,3.52,.34,.407)
  box(g,chalk,x,y-.026,z+.183,3.54,.064,.053)
 }
 for(const a of [-1.74,0,1.74]){
  for(let i=0;i<=steps;i+=4)box(g,steel,x+a,.55+(i+1)*7.11/steps,-63.14-i*.401,.056,1.18,.056)
  for(const y of [.78,1.32])rod(g,chalk,V(x+a,y,-63.14),V(x+a,y+7.11,-75.972),.047,.047,6)
 }
}

// A miniature broadcast set. Keep the real skinned horse, rider, tack and
// lighting independent of the chase camera, with no recursive stadium pass.
function relay(sc:T.Scene,c:Course,low:boolean){
 const feed=new T.Scene(),set=group(feed)
 const camera=new T.PerspectiveCamera(32,1.5,.1,35)
 set.add(camera)
 const night=c.night,sand=c.circuit?.sand
 const target=new T.WebGLRenderTarget(low?192:384,low?128:256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 target.texture.colorSpace=T.SRGBColorSpace
 const display=mesh(sc,new T.PlaneGeometry(10.5,7),new T.MeshBasicMaterial({map:target.texture,toneMapped:false}),screenX,screenY,screenZ)
 display.name='Athens live relay';display.castShadow=display.receiveShadow=false
 const backdrop=canvasTexture(768,256,ctx=>{
  const r=rand(219)
  ctx.fillStyle=night?'#29374c':'#718492';ctx.fillRect(0,0,768,256)
  for(let j=0;j<7;j++)for(let i=0;i<56;i++){
   const x=i*14+r()*6,y=16+j*23+r()*6
   ctx.fillStyle=['#255787','#ead4b6','#9ebcbe','#feffff','#a24432'][Math.floor(r()*5)]
   ctx.beginPath();ctx.ellipse(x,y+9,5+r()*3,12,r()*.45,0,Math.PI*2);ctx.fill()
   ctx.fillStyle=r()>.5?'#b98f70':'#64584f';ctx.beginPath();ctx.arc(x,y-5,4,0,Math.PI*2);ctx.fill()
  }
  ctx.fillStyle='#1264b0';ctx.fillRect(0,168,768,88)
  ctx.fillStyle='#f6f7e2';ctx.font='bold 23px sans-serif'
  for(let i=0;i<3;i++)ctx.fillText('ATHENS  2004',49+256*i,199)
  for(const y of [209,227,245])ctx.fillRect(0,y,768,5)
  for(let x=0;x<768;x+=76)ctx.fillRect(x,204,6,52)
 })
 mesh(set,new T.PlaneGeometry(24,8),new T.MeshBasicMaterial({map:backdrop,color:night?0x959fb1:0xffffff}),0,4,-6)
 mesh(set,new T.PlaneGeometry(28,28),new T.MeshBasicMaterial({color:sand?0xddb585:night?0x697d42:0x83994d})).rotation.x=-Math.PI/2
 const shade=canvasTexture(64,64,ctx=>{
  const fill=ctx.createRadialGradient(32,32,0,32,32,32)
  fill.addColorStop(0,'#11170bcc');fill.addColorStop(1,'#11170b00')
  ctx.fillStyle=fill;ctx.fillRect(0,0,64,64)
 })
 const shadow=mesh(set,new T.PlaneGeometry(4,2.6),new T.MeshBasicMaterial({map:shade,transparent:true}),0,.013,0)
 shadow.rotation.x=-Math.PI/2
 const key=new T.DirectionalLight(night?0xe7efff:0xfff4da,2.48)
 key.position.set(4,7,4);set.add(key,key.target,new T.HemisphereLight(0xebf3ff,0xd3c398,1.69))
 const frustum=new T.Frustum(),clip=new T.Matrix4()
 let last=-1,topOrigin=false
 function update(r:Renderer,actor:T.Group,rider:T.Group,tick:number,height:number,lens:T.PerspectiveCamera){
  if(last>=0&&tick>=last&&tick-last<10)return false
  lens.updateMatrixWorld();display.updateMatrixWorld()
  frustum.setFromProjectionMatrix(clip.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse),lens.coordinateSystem)
  if(lens.position.z<screenZ||!frustum.intersectsObject(display))return false
  if(r.getRenderTarget())return false
  // WebGPU render targets put row zero at the top. The plane was
  // authored for the WebGL texture origin at the lower left.
  const flip=r.coordinateSystem===T.WebGPUCoordinateSystem
  if(topOrigin!==flip){
   const uv=display.geometry.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i))
   uv.needsUpdate=true;topOrigin=flip
  }
  const parent=actor.parent!,visible=rider.visible
  set.position.copy(actor.position);set.quaternion.copy(actor.quaternion)
  camera.position.set(1.2,1.55+.55*height,6.28)
  camera.quaternion.setFromRotationMatrix(clip.lookAt(camera.position,V(.11,1.4+.63*height,0),camera.up))
  shadow.material.opacity=.87/(1+height)
  try{
   // WebGLObjects keys uploads by frame, including the preceding
   // shadow pass. A new pose must upload both bones and dynamic meshes
   // before this camera draws, even after a long or backwards seek.
   if(r instanceof T.WebGLRenderer)r.info.render.frame++
   rider.visible=true;feed.add(actor)
   r.setRenderTarget(target);r.render(feed,camera)
   last=tick
  }finally{
   parent.add(actor);rider.visible=visible;r.setRenderTarget(null)
  }
  return true
 }
 function dispose(){
  target.dispose()
  feed.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})
 }
 return {update,dispose,display}
}

export function timingEnd(sc:T.Scene,c:Course,low:boolean){
 const g=group(sc),lit=group(sc)
 g.name='Markopoulo timing end'
 gallery(g,lit,c.night)
 for(const x of [-12,12,36.5])stair(g,x)
 const gate=group(g,c.g[0].p[0],0,60)
 gate.rotation.y=Math.PI
 portal(gate,0,-3.9)
 for(const j of [-1,1]){
  for(let i=1;i<4;i++)box(gate,chalk,2.8*j,.59,-i*1.27,.133,1.18,.133)
  for(const y of [.312,.696,1.08])box(gate,chalk,2.8*j,y,-2,.091,.094,3.98)
 }
 // Blue walk-in from the service apron and the two board plinths.
 portal(g,-37,-65.75)
 box(g,slate,-37,2.3,-69.1,6,4.6,.21)
 box(g,0x655e51,-37,.022,-66,6,.062,6.15)
 for(const j of [-1,1]){
  box(g,steel,-37+2.34*j,.73,-67,.08,1.47,3.9)
  box(g,chalk,-37+2.34*j,1.47,-67,.114,.084,3.96)
 }
 for(const [x,w,h,z] of [[screenX,14.6,3.64,-65.9],[scoreOffset,17.12,2.83,-64.56]]){
  box(g,blue,x,h*.5,z,w,h,.89)
  box(g,cobalt,x,h-.12,z+.46,w,.23,.13)
  for(let j=-3;j<=3;j++)box(g,0x176dc1,x+j*w/7,h*.49,z+.463,w/7-.034,h-.28,.056)
  for(let i=0;i<3;i++){
   for(let j=0;j<20;j++){
    const pitch=w/20,theta=(j+.5)*.31416
    box(g,i===1?0x719fc7:0x3981b9,x+pitch*(j-9.5),h*.68+.26*Math.sin(theta)+i*.087,z+.527,pitch+.02,.041,.033).rotation.z=.082*Math.cos(theta)/pitch
   }
  }
  for(const a of [-1,1])box(g,chalk,x+(w/2-.16)*a,h*.5,z+.49,.118,h,.078)
 }
 cabinet(g,slate,screenX,screenY,screenZ-.023,11.15,7.57,.882,.35)
 box(g,0x101923,screenX,screenY+3.82,screenZ-.41,11.41,.234,1.65)
 for(const j of [-1,1]){
  box(g,steel,screenX+5.56*j,screenY,screenZ-.37,.102,7.51,.842)
  box(g,0xa3adb1,j*26,8.24,-80.5,51,2.79,.52)
  for(let i=0;i<17;i++)box(g,0xbabebb,j*(i*3+.9),8.24,-80.2,.1,2.84,.19)
 }
 // Lavender beds and retaining walls follow the embankment, broken by
 // the three stairways. Dense rear rows catch the light above the hedge.
 const leaf=new T.IcosahedronGeometry(1,low?0:1),r=rand(732)
 for(const [left,right] of [[-45,-41],[-32,-14.2],[-9.8,9.8],[14.2,34.3],[38.7,45]]){
  for(const [z,y] of [[-72,5.3],[-68,3.04]]){
   box(g,0x65645c,(left+right)*.5,y,z,right-left,.85,1.12)
   box(g,0xc1bdb3,(left+right)*.5,y+.44,z,right-left,.09,1.21)
   for(let i=left+.38;i<right;i+=.79){
    for(let k=0;k<2;k++){
     const flower=mesh(g,leaf,k?[0x77708f,0x8b81a1,0x877783][Math.floor(3*r())]:0x425333,i+.13*r(),y+.64+.54*k+.15*r(),z+.18-.19*k)
     flower.scale.set(.68+r()*.21,.51+r()*.19,.63)
     flower.rotation.y=r()*5
    }
   }
  }
 }
 // Narrow terminal desks, chairs and seated officials inside the upper bays.
 for(let j=-2;j<=2;j++){
  const x=j*2.53+.48,y=6.31
  box(g,steel,x,y+.14,-65.16,1.87,.09,.75)
  box(g,slate,x,y+.32,-64.98,.52,.36,.061).rotation.x=-.18
  box(g,0x1b2d46,x-.33,y+.24,-65.52,.42,.37,.41)
  mesh(g,leaf,j%2?0xb2c6d7:chalk,x-.33,y+.38,-65.46).scale.set(.23,.31,.18)
  mesh(g,leaf,0xba8769,x-.33,y+.76,-65.41).scale.set(.129,.156,.129)
  mesh(g,leaf,0x44392b,x-.33,y+.83,-65.44).scale.set(.142,.113,.14)
 }
 for(const [x,w] of [[-44,4],[-31,4],[-9,2],[9,2],[41.5,6]]){
  box(g,0xafa899,x,1.12,-64.56,w,2.18,1.39)
  for(let i=0;i<w*2;i++){
   const bush=mesh(g,leaf,i%2?0x436725:0x355827, x-w*.5+.25+i*.5,2.31,-64.56)
   bush.scale.set(.59,.41+r()*.49,.61);bush.rotation.y=i*3.8
  }
 }
 bake(g,true,28)
 for(const m of g.children)if(m instanceof T.Mesh)m.castShadow=m.receiveShadow=false
 if(c.night){
  bake(lit,true)
  for(const o of lit.children)if(o instanceof T.Mesh){
   o.material=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
   o.castShadow=o.receiveShadow=false
  }
 }
 return relay(sc,c,low)
}
