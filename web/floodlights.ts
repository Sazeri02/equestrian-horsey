import * as T from 'three'
import {V,box,mesh,group,bake,rod,canvasTexture} from './mesh'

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
// A shallow lamp dish with a bright centre, a cooler or warmer outer
// rim and a little reflected light along the lower lip.
export function dish(warm:boolean,power:number){
 const sides=14,rings=3,position=[],colour=[],index=[]
 const glass=new T.Color(warm?0xffe9be:0xcceaff),white=new T.Color(0xffffff)
 for(let j=0;j<=rings;j++){
  const r=j/rings
  const c=glass.clone().lerp(white,1-r*r)
  for(let i=0;i<(j?sides:1);i++){
   const a=i*2*Math.PI/sides,x=r*Math.cos(a),y=r*Math.sin(a)
   // Leave the outer rim below white, with excess radiance in
   // the centre for the lens to scatter across the housing.
   const k=power*(.45+1.27*(1-r*r)+.38*Math.max(0,-y)+8.6*(1-r*r)**4)
   position.push(.394*x,.354*y,.117*r*r)
   colour.push(k*c.r,k*c.g,k*c.b)
   if(j){
    const u=1+(j-1)*sides+i,v=u+(i===sides-1?1-sides:1)
    if(j===1)index.push(0,u,v)
    else index.push(u-sides,u,v,u-sides,v,v-sides)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colour,3))
 g.setIndex(index)
 g.computeVertexNormals()
 return g
}

export function lightBank(scene:T.Scene,tower:T.Object3D,x:number,z:number){
 const warm=x<0
 const axis=bankAxis(Math.sign(x),Math.sign(z))
 const frame=group(tower,x,21,z)
 frame.rotation.set(Math.atan2(axis.y,Math.hypot(axis.x,axis.z)),Math.atan2(-axis.x,-axis.z),0,'YXZ')
 // Open frame. The post ends at the crosshead behind the reflectors.
 for(const u of [-1.68,1.68]){
  box(frame,0x717b83,u,0,-.24,.13,2.92,.13)
  rod(frame,0x585f6b,V(0,-1.12,-.43),V(u,.57,-.28),.064,.064,6)
 }
 for(const v of [-1.36,-.45,.45,1.36])box(frame,0x8b959d,0,v,-.15,5.82,.091,.16)
 const hinge=V(x,19.25,z)
 rod(tower,0x889096,hinge,frame.localToWorld(V(0,0,-.36)),.16,.15,10)
 for(const j of [-1,1])rod(tower,0x889096,V(x,18.59,z),frame.localToWorld(V(1.68*j,-1.31,-.27)),.082,.082,8)
 const bulbs=group(scene,x,21,z)
 bulbs.rotation.copy(frame.rotation)
 const core=new T.MeshBasicMaterial({vertexColors:true})
 for(let i=0;i<18;i++){
  const u=(i%6-2.5)*.935,v=(Math.floor(i/6)-1)*.9
  box(frame,0x373f46,u,v,.022,.834,.786,.407)
  // Keep the lip clear of the glowing face even at the far rail.
  // A centimetre of separation used to flicker at long distances.
  box(frame,0x80858a,u,v+.39,.287,.866,.047,.63)
  const power=.92+.09*Math.cos(17*i+x)
  mesh(bulbs,dish(warm,power),core,u,v,.358)
 }
 bake(bulbs);bulbs.name='Floodlights'
 bulbs.children[0].castShadow=false
 const tex=canvasTexture(256,256,ctx=>{
  // A compact core from the reflector faces, then a much wider
  // blue-grey skirt from light scattered above the far stand. Fall
  // off gradually even when the bank itself is outside the frame.
  ctx.translate(128,128)
  const fog=ctx.createRadialGradient(0,0,0,0,0,128)
  for(const [r,ink] of [[0,'#ffffffff'],[.045,'#fffffff3'],[.088,'#ffffffab'],
   [.138,'#e7efff60'],[.226,'#c4d9ff40'],[.366,'#afceff29'],[.56,'#a6caff16'],
   [.76,'#87b8ff08'],[1,'#82baff00']] as const)fog.addColorStop(r,ink)
  ctx.fillStyle=fog;ctx.fillRect(-128,-128,256,256)
  // The six rays from a hexagonal aperture stay level in the
  // camera frame. Undo the 25 by 17 sprite aspect before rotating
  // so the diagonals keep their angles on the screen.
  ctx.scale(17/25,1)
  for(const angle of [0,Math.PI/3,-Math.PI/3]){
   ctx.save();ctx.rotate(angle)
   for(const [radius,width,peak,tail] of [[63,.083,.24,.08],[57,.039,.54,.18]]){
    ctx.save();ctx.scale(1,width)
    const wash=ctx.createRadialGradient(0,0,0,0,0,radius)
    wash.addColorStop(0,'white')
    wash.addColorStop(.26,'rgba(255,255,255,'+peak+')')
    wash.addColorStop(.55,'rgba(255,255,255,'+tail+')')
    wash.addColorStop(1,'rgba(255,255,255,0)')
    ctx.fillStyle=wash;ctx.fillRect(-radius,-radius,2*radius,2*radius);ctx.restore()
   }
   ctx.restore()
  }
 })
 const flare=new T.Sprite(new T.SpriteMaterial({map:tex,color:warm?0xffefcd:0xd4ecff,blending:T.AdditiveBlending,opacity:.36,transparent:true,depthWrite:false}))
 flare.name='Bank glow';flare.scale.set(65,44.2,1)
 flare.position.copy(frame.localToWorld(V(0,0,1.49)))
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
