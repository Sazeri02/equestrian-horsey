import * as T from 'three'
import {projectBank,secondaryBanks} from './crosslight'
import {daylightAxis} from './mast'

// Map the ground onto the stabilised shadow camera. Only X and Z vary
// on the arena plane. Both axes follow the moving lamp target.
export function sunWindow(sun:T.DirectionalLight){
 const right=new T.Vector4(),up=new T.Vector4()
 const d=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3()
 function update(){
  const p=sun.target.position,c=sun.shadow.camera
  d.subVectors(sun.position,p).normalize()
  x.crossVectors(sun.up,d).normalize()
  y.crossVectors(d,x)
  right.set(x.x,x.z,-x.dot(p),0).multiplyScalar(c.zoom/c.right)
  up.set(y.x,y.z,-y.dot(p),0).multiplyScalar(c.zoom/c.top)
 }
 return {right,up,update}
}

// Rasterise the union of the actual fence triangles along the sunlight
// onto the level riding surface. Positive Z increases down the texture.
// Scanline spans include the lower bound only, even on shared diagonals.
export function imprint(data:Uint8Array,width:number,sun:T.Vector3,root:T.Object3D,finite=false,opacity=255){
 const density=width/90
 const sx=sun.x/sun.y,sz=sun.z/sun.y
 const p=new T.Vector3(),q=new T.Vector2()
 root.updateWorldMatrix(true,true)
 root.traverseVisible(o=>{
  if(!(o instanceof T.Mesh)||!o.castShadow||o instanceof T.InstancedMesh)return
  const g=o.geometry as T.BufferGeometry,v=g.attributes.position
  const X=new Float32Array(v.count),Y=new Float32Array(v.count)
  for(let i=0;i<v.count;i++){
   p.fromBufferAttribute(v,i).applyMatrix4(o.matrixWorld)
   if(finite)projectBank(p,sun,q)
   else q.set(p.x-sx*p.y,p.z-sz*p.y)
   X[i]=(q.x+45)*density-.5
   Y[i]=(q.y+60)*density-.5
  }
  spans(data,width,g,X,Y,opacity)
 })
}

export function spans(data:Uint8Array,width:number,g:T.BufferGeometry,X:Float32Array,Y:Float32Array,opacity=255){
 const height=data.length/width
 const index=g.index?.array
 const end=Math.min(index?index.length:X.length,g.drawRange.start+g.drawRange.count)
 for(let i=g.drawRange.start;i<end;i+=3){
  let a=index?index[i]:i,b=index?index[i+1]:i+1,c=index?index[i+2]:i+2
  // A projected leaf or bevel contained between two sample lines
  // cannot mark a pixel. Skip the vertex sort and edge divisions.
  const row=Math.ceil(Y[a])
  if(row===Math.ceil(Y[b])&&row===Math.ceil(Y[c]))continue
  if(Y[a]>Y[b]){const t=a;a=b;b=t}
  if(Y[b]>Y[c]){const t=c;c=b;b=t}
  if(Y[a]>Y[b]){const t=a;a=b;b=t}
  const first=Math.max(0,Math.ceil(Y[a])),last=Math.min(height,Math.ceil(Y[c]))
  if(first>=last)continue
  const slope=(X[c]-X[a])/(Y[c]-Y[a])
  for(let j=first;j<last;j++){
   const d=j<Y[b]?a:b,e=j<Y[b]?b:c
   const u=X[a]+(j-Y[a])*slope,w=X[d]+(j-Y[d])*(X[e]-X[d])/(Y[e]-Y[d])
   const left=Math.max(0,Math.ceil(Math.min(u,w))),right=Math.min(width,Math.ceil(Math.max(u,w)))
   if(left<right){
    if(right-left<8)for(let u=left;u<right;u++)data[j*width+u]=opacity
    else data.fill(opacity,j*width+left,j*width+right)
   }
  }
 }
}

// The glass roof spreads a distant rail shadow across a few centimetres
// of sand. Keep this on the CPU so the far map needs just one lookup.
// The normalised weights preserve the optical area of a narrow pole.
export function softenImprint(pixels:Uint8Array,width:number,scratch:Uint8Array){
 for(let j=0;j<pixels.length;j+=width){
  scratch[j]=(3*pixels[j]+pixels[j+1]+2)>>2
  for(let i=j+1;i<j+width-1;i++)scratch[i]=(pixels[i-1]+2*pixels[i]+pixels[i+1]+2)>>2
  const last=j+width-1
  scratch[last]=(3*pixels[last]+pixels[last-1]+2)>>2
 }
 for(let i=0;i<pixels.length;i++){
  const a=i<width?i:i-width,b=i+width>=pixels.length?i:i+width
  pixels[i]=(scratch[a]+2*scratch[i]+scratch[b]+2)>>2
 }
}

export function fenceLight(scene:T.Scene,sun:T.DirectionalLight,site:number){
 const direction=daylightAxis(site)
 if(direction.y<=0)return
 const width=1440,height=1920
 const fixed=new Uint8Array(width*height)
 const rails:{rail:T.Object3D,raised:T.Object3D,down:boolean,z:number,yaw:number}[]=[]
 for(const group of scene.children){
  if(group.name==='Flower border')imprint(fixed,width,direction,group)
  if(!group.userData.fence)continue
  for(const part of group.children){
   if(part.userData.jumpingPole){
    // Keep the raised transform even when a seek lands partway
    // through a bounce. The mesh clone shares its source buffers.
    part.updateWorldMatrix(true,true)
    const raised=part.clone()
    raised.matrixAutoUpdate=false
    raised.matrix.copy(part.matrixWorld)
    rails.push({rail:part,raised,down:false,z:0,yaw:0})
   }
   else imprint(fixed,width,direction,part)
  }
 }
 const pixels=fixed.slice(),soft=site===5?new Uint8Array(fixed.length):undefined
 const map=new T.DataTexture(pixels,width,height,T.RedFormat)
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.anisotropy=4
 const frame=sunWindow(sun)
 function refresh(){
  pixels.set(fixed)
  for(const {rail,raised,down} of rails)imprint(pixels,width,direction,down?rail:raised)
  if(soft)softenImprint(pixels,width,soft)
  map.needsUpdate=true
 }
 refresh()
 return {map,frame,update(){
  frame.update()
  // Close to a fall the live shadow resolves the bounce. Rebuild the
  // far imprint once at rest, and once again if a replay is rewound.
  let changed=false
  for(const r of rails){
   const {position,rotation,userData}=r.rail
   const down=position.y<.065&&rotation.z===0&&!userData.rolling
   // A seek may skip directly between two falls of a reset combination.
   if(down!==r.down||down&&(r.z!==position.z||r.yaw!==rotation.y)){
    r.down=down;r.z=position.z;r.yaw=rotation.y;changed=true
   }
  }
  if(changed)refresh()
 }}
}

// Reuse one coverage buffer for the three secondary banks. Moving
// poles stay in the live shadow map. A fixed pole that crosses a wing
// darkens it only once for each source, even on complex cutouts.
export function fixedBank(scene:T.Scene,light:T.Vector3,data:Uint8Array,width:number){
 data.fill(0)
 for(const fence of scene.children)if(fence.visible&&fence.userData.fence){
  for(const part of fence.children)if(!part.userData.jumpingPole)imprint(data,width,light,part,true)
 }
}

// Burn the diffuse loss into the shared footing once at assembly.
// The colour map is sRGB. A 10% reduction here removes around 20%
// of the reflected light on bright sand. Feather the occupancy
// before applying it so small holes do not alias at a distance.
export function bankFooting(scene:T.Scene,ctx:CanvasRenderingContext2D){
 const width=1080,height=1440,data=new Uint8Array(width*height)
 const scratch=document.createElement('canvas')
 scratch.width=width;scratch.height=height
 const mask=scratch.getContext('2d')!
 const pixels=mask.createImageData(width,height)
 ctx.save()
 ctx.filter='blur('+(ctx.canvas.width/900)+'px)'
 for(const [i,light] of secondaryBanks.entries()){
  fixedBank(scene,light,data,width)
  for(let k=0;k<data.length;k++)pixels.data[4*k+3]=data[k]
  mask.putImageData(pixels,0,0)
  ctx.globalAlpha=i===0?.133:.094
  ctx.drawImage(scratch,0,0,ctx.canvas.width,ctx.canvas.height)
 }
 ctx.restore()
}
