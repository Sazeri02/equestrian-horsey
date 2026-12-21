import * as T from 'three'
import {V,bake,box,clip,group,loft,mesh,rod} from './mesh'

const {sin,cos,atan2,hypot}=Math
const ink=0x181d26,grip=0x303039,ivory=0xf3eee1
// Field-side lane. Each station has a planted base, a waist swivel and
// a pitch pivot through the eyepiece. All angles come from replay state.
export function photographers(sc:T.Scene,cover?:(x:number,y:number,z:number)=>number){
 const bases=group(sc),ball=new T.SphereGeometry(1,10,7)
 // Static ambient contact survives outside the horse's travelling shadow map.
 const shadows:number[]=[],alpha:number[]=[],indices:number[]=[]
 const contact=(x:number,z:number,w:number,d:number,opacity:number)=>{
  const start=alpha.length/4
  shadows.push(x,-.003,z);alpha.push(.025,.021,.018,opacity)
  for(let j=0;j<16;j++){
   const t=j*Math.PI/8
   shadows.push(x+w*sin(t),-.003,z+d*cos(t))
   alpha.push(.025,.021,.018,0)
   indices.push(start,start+1+j,start+1+(j+1)%16)
  }
 }
 const stations:{torso:T.Group,lens:T.Group,side:number}[]=[]
 for(const side of [-1,1]){
  const places=side===1?[-33,-31.8,-12,-1,.43,1.64,17,30,31.45]:[-28,-26.5,-16,-.61,.61,14,24,25.5,34]
  for(const [index,z] of places.entries()){
   const i=index+(side===1?0:3),low=i%4===1
   const skin=[0xd79c73,0x975335,0xc38156,0xa46343,0xe0a682][i%5]
   const vest=[0x22628c,0x365948,0x205287,0xb69355,0x63734f][i%5]
   const shirt=[ink,0xd9d1be,0x3d4c60,0x982e23][i%4],cap=[ivory,ink,0x234068,0xadb39b,ivory][i%5]
   const x=side*(46.61+.37*sin(13*i)),waist=(low?.575:.985)+.046*sin(i*5)
   const legs=group(bases,x,0,z),torso=group(sc,x,waist,z)
   contact(x,z,low?.86:.63,.65,.36)
   legs.rotation.y=-side*Math.PI/2
   const joint=(root:T.Object3D,color:number,x:number,y:number,z:number,w:number,h:number,d:number)=>{
    mesh(root,ball,color,x,y,z).scale.set(w,h,d)
   }
   if(low){
    box(legs,ink,0,.397,-.049,.427,.078,.357)
    for(const j of [-1,1])for(const m of [-1,1])
     rod(legs,grip,V(.183*j,0,.15*m-.049),V(.183*j,.4,-.15*m-.049),.016)
   }
   if(i%3===0){
    contact(x+.1*side,z-.425*side,.443,.3,.74)
    box(legs,grip,-.425,.14,-.1,.28,.29,.49)
    box(legs,ink,-.425,.276,-.1,.31,.078,.51)
    box(legs,0x706a5e,-.425,.149,.158,.25,.177,.024)
   }
   for(const j of [-1,1]){
    const knee=V(.19*j,.49,low?.375:.07+.073*j),ankle=V(.211*j,.124,low?.338:.084*j)
    rod(legs,ink,V(j*.091,waist-.051,0),knee,.119,.091,9)
    rod(legs,i%3?skin:grip,knee,ankle,.078,.046,8)
    rod(legs,ivory,ankle,ankle.clone().add(V(0,.097,0)),.054,.059,8)
    contact(x-side*(ankle.z+.047),z+side*ankle.x,.294,.166,.86)
    joint(legs,ink,ankle.x,.084,ankle.z+.037,.075,.084,.148)
    joint(legs,0x878382,ankle.x,.031,ankle.z+.047,.076,.033,.152)
   }
   joint(legs,ink,0,waist-.072,0,.224,.121,.163)
   loft(torso,vest,[[-.054,.16,.192],[.04,.146,.193],[.33,.168,.24,.037],[.447,.128,.237,.048],[.493,.102,.076,.037]],14)
   rod(torso,skin,V(0,.436,.055),V(0,.583,.1),.073,.068)
   joint(torso,skin,0,.636,.117,.093,.127,.107)
   joint(torso,0x372828,0,.671,.078,.104,.11,.097)
   joint(torso,cap,0,.722,.104,.115,.078,.134)
   joint(torso,cap,0,.71,.18,i%3?.107:.161,.016,.153)
   if(i%3===0)joint(torso,cap,0,.711,.092,.162,.014,.185)
   for(const j of [-1,1]){
    joint(torso,skin,j*.096,.63,.109,.021,.035,.022)
    rod(torso,ink,V(j*.091,.47,.158),V(0,.237,.215),.008)
    box(torso,0x293840,j*.13,.075,.142,.104,.11,.049)
    box(torso,0x697782,j*.13,.121,.155,.112,.037,.039)
    const shoulder=V(j*.216,.389,.071),elbow=V(j*.272,j<0?.338:.222,.287)
    const hand=V(j<0?-.091:.039,j<0?.583:.55,j<0?.296:.519)
    joint(torso,shirt,shoulder.x,shoulder.y,shoulder.z,.086,.086,.09)
    rod(torso,shirt,shoulder,shoulder.clone().lerp(elbow,.75),.087,.077,8)
    rod(torso,skin,shoulder.clone().lerp(elbow,.71),elbow,.061,.054,8)
    joint(torso,skin,elbow.x,elbow.y,elbow.z,.054,.054,.054)
    rod(torso,skin,elbow,hand,.054,.037,8)
    joint(torso,skin,hand.x,hand.y,hand.z,.052,.062,.061)
   }
   box(torso,ivory,0,.203,.213,.095,.126,.009)
   box(torso,0x3175ab,0,.248,.219,.095,.029,.006)
   box(torso,0xcf9664,-.018,.198,.22,.042,.051,.006)
   bake(torso,true)
   // Long prime with focus ring, tripod collar, hood, recessed glass.
   const lens=group(torso,0,.639,.224)
   box(lens,ink,0,-.014,.063,.175,.151,.103)
   box(lens,grip,0,.06,.048,.078,.05,.062)
   box(lens,grip,-.069,-.006,.11,.043,.119,.058)
   const tube=(c:number,z:number,end:number,r:number,r2=r)=>rod(lens,c,V(0,0,z),V(0,0,end),r,r2,14)
   tube(ivory,.105,.204,.051,.061);tube(ink,.152,.186,.061)
   tube(ivory,.204,.426,.067,.076);tube(grip,.232,.294,.074)
   tube(ink,.352,.365,.076);tube(0x9e2d22,.394,.406,.077)
   tube(i%3?ivory:ink,.426,.561,.082,.087)
   tube(ink,.56,.577,.088);tube(0x233a44,.577,.579,.069)
   joint(lens,0x789ca8,.023,.026,.579,.014,.007,.002)
   bake(lens,true);torso.name='Long lens'
   stations.push({torso,lens,side})
  }
 }
 bake(bases,true,22)
 // Sample a fixed light level at the waist swivel, keeping the
 // response stable as each photographer follows a moving horse.
 if(cover){
  function tint(part:T.Mesh,level?:number){
   const {color:c,position:p}=part.geometry.attributes
   for(let i=0;i<p.count;i++){
    const loss=level??cover!(p.getX(i),p.getY(i),p.getZ(i))
    c.setXYZ(i,c.getX(i)*(1-.68*loss),c.getY(i)*(1-.586*loss),c.getZ(i)*(1-.42*loss))
   }
  }
  for(const {torso} of stations){
   const {x,y,z}=torso.position,level=cover(x,y+.39,z)
   torso.traverse(o=>{if(o instanceof T.Mesh)tint(o,level)})
  }
  // The leg batches share their vertex buffers.
  tint(bases.children[0] as T.Mesh)
 }
 const shade=new T.BufferGeometry()
 shade.setAttribute('position',new T.Float32BufferAttribute(shadows,3))
 shade.setAttribute('color',new T.Float32BufferAttribute(alpha,4))
 shade.setIndex(indices)
 sc.add(new T.Mesh(shade,new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})))
 return (state:Float32Array)=>{
  for(const {torso,lens,side} of stations){
   const dx=state[1]-torso.position.x,dz=-state[2]-torso.position.z
   torso.rotation.y=side*(-Math.PI/2+clip(atan2(dz,-side*dx),-1.14,1.14))
   lens.rotation.x=clip(atan2(torso.position.y+.639-state[33]-state[17]-1.64,hypot(dx,dz)),-.144,.144)
  }
 }
}
