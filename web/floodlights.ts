import * as T from 'three'
import {V,box,mesh,group,bake,canvasTexture} from './mesh'

// Four 21 m masts. Each bank is pitched towards its own quarter of
// the 90 × 120 m field. The opposing diagonals supply the two grouped
// light directions. Keep just one high-resolution shadow on the pair.
export function bankAxis(side:number,end:number){
 return V(31*side,21,32*end)
}
export function spill(x:number,z:number){
 let strength=0
 for(const side of [-1,1])for(const end of [-1,1]){
  const u=side*x-19,v=end*z-25
  strength+=Math.exp(-((u-v)**2/1330+(u+v)**2/3800))
 }
 return .82+.245*strength
}
export function lightBank(scene:T.Scene,tower:T.Object3D,x:number,z:number){
 const warm=x<0
 const axis=bankAxis(Math.sign(x),Math.sign(z))
 const frame=group(tower,x,21,z)
 frame.rotation.set(Math.atan2(axis.y,Math.hypot(axis.x,axis.z)),Math.atan2(-axis.x,-axis.z),0,'YXZ')
 box(frame,0x272e36,0,0,0,5.7,2.8,.31)
 const bulbs=group(scene,x,21,z)
 bulbs.rotation.copy(frame.rotation)
 const core=new T.MeshBasicMaterial({color:warm?0xfff4db:0xe0f3ff})
 const reflector=new T.CircleGeometry(1,12)
 for(let i=0;i<18;i++){
  const u=(i%6-2.5)*.935,v=(Math.floor(i/6)-1)*.9
  box(frame,0x939ca1,u,v,.215,.816,.748,.25)
  mesh(bulbs,reflector,core,u,v,.35).scale.set(.37,.322,1)
 }
 bake(bulbs);bulbs.name='Floodlights'
 bulbs.children[0].castShadow=false
 const tex=canvasTexture(128,128,ctx=>{
  const g=ctx.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#ffffffaa');g.addColorStop(.34,'#ffffff31');g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 })
 const flare=new T.Sprite(new T.SpriteMaterial({map:tex,color:core.color,blending:T.AdditiveBlending,opacity:.76,transparent:true,depthWrite:false}))
 flare.name='Bank glow';flare.scale.set(17,11,1)
 flare.position.copy(frame.localToWorld(V(0,0,.64)))
 scene.add(flare)
}

// A turned silver face, gilt lip and a pressed olive sprig. The curved
// surfaces of the leaves catch glints separately from the satin field. Duplicate the face on the landing side for reverse views.
export function relief(local:T.Object3D,x:number,low:boolean,bronze=false){
 const plate=group(local,x,.9,.1)
 plate.name='Olive relief'
 const gilt=new T.MeshStandardMaterial({color:bronze?0xffe294:0xf7bf58,roughness:.31,metalness:.51})
 const silver=new T.MeshStandardMaterial({color:bronze?0xd7a248:0xdde4eb,roughness:.36,metalness:.53})
 const n=low?24:56
 const turn=(profile:number[][],mat:T.Material)=>{
  const geo=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n)
  mesh(plate,geo,mat).rotation.x=Math.PI/2
 }
 turn([[.317,-.087],[.337,-.109],[.38,-.11],[.402,-.102],[.421,-.083],[.421,.026],[.412,.045],[.39,.061],[.34,.061],[.318,.039]],gilt)
 for(const sign of [-1,1]){
  const face=group(plate,0,0,-.024)
  face.rotation.y=sign<0?Math.PI:0
  mesh(face,new T.LatheGeometry([[.34,.052],[.313,.078],[.275,.079],[.19,.088],[.075,.105],[0,.106]].map(([r,h])=>new T.Vector2(r,h)),n),silver).rotation.x=Math.PI/2
  mesh(face,new T.TorusGeometry(.367,.011,low?4:7,n),silver,0,0,.088)
  const stem=[[-.149,-.227,.09],[-.049,-.136,.107],[-.007,-.028,.113],[.012,.092,.109],[.062,.19,.098]]
  mesh(face,new T.TubeGeometry(new T.CatmullRomCurve3(stem.map(v=>V(...v))),12,.012,5),gilt)
  for(const [a,b,c,d] of [[-.098,-.174,-.238,-.094],[-.066,-.147,.122,-.173],[-.03,-.08,-.207,.044],[-.014,-.036,.211,-.058],[.005,.042,-.112,.194],[.018,.088,.202,.089],[.032,.131,.104,.254]]){
   const angle=Math.atan2(d-b,c-a),len=Math.hypot(c-a,d-b)
   const leaf=mesh(face,new T.SphereGeometry(1,low?6:10,low?4:6),gilt,(a+c)/2,(b+d)/2,.113)
   leaf.scale.set(len*.563,.042,.026);leaf.rotation.set(0,.12,angle,'ZYX')
  }
 }
 bake(plate)
 return plate
}
