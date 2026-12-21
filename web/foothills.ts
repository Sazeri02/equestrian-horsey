import * as T from 'three'
import {clip,mesh,rand,V} from './mesh'

const {sin,cos,PI,floor}=Math
const spruce=0,oak=1,pine=2,cypress=3
const step=64,side=4*step

// A distant crown is typically 4–18 pixels high. Keep branching in the
// silhouette and leave enough coverage to survive two or three mip levels.
function leaves(){
 const r=rand(37563),pixels=new Uint8Array(side*side*4)
 for(let kind=0;kind<4;kind++)for(let variant=0;variant<4;variant++){
  const lean=(r()-.5)*7
  function mass(x:number,y:number,w:number,h:number,light:number){
   for(let v=Math.max(1,floor(y-h));v<=Math.min(62,y+h);v++)
    for(let u=Math.max(1,floor(x-w));u<=Math.min(62,x+w);u++){
     const d=((u-x)/w)**2+((v-y)/h)**2
     if(d>1.08-.30*r())continue
     const i=4*((kind*step+v)*side+variant*step+u)
     const l=Math.round(255*clip(light*(.83+.27*r()-.22*d+.13*(v-y)/h)))
     pixels[i]=pixels[i+1]=pixels[i+2]=l
     pixels[i+3]=255
    }
  }
  function limb(x:number,y:number,dx:number,dy:number,t:number){
   for(let i=0;i<13;i++){
    const a=i/12
    mass(x+dx*a,y+dy*a,t*(1-.6*a),1.7,.37)
   }
  }
  for(let i=0;i<57;i++)mass(32+lean*i/57,i,1.9-.88*i/57,1.5,.34)
  if(kind===spruce){
   for(let i=0;i<68;i++){
    const y=10+i*.73+r(),s=1-(y-10)/51
    const reach=(4+22*s)*(.6+.44*r())*(i%2?1:-1)
    const shade=.49+.36*r()
    for(let n=0;n<=10;n++){
     const t=n/10
     mass(32+lean*y/57+t*reach,y-9*s*t+4*s*t*t+r()*3,2.1+3*(1-t)*s,1.8+s*r()*3,shade+.16*t)
    }
   }
  }else if(kind===cypress){
   for(let i=0;i<450;i++){
    const t=r(),y=8+t*51,w=(1-t**2)**.69
    mass(32+lean*t+w*(r()-.5)*37,y,1.4+5*w*r(),3.1+r()*3,.53+.39*r())
   }
  }else{
   const high=kind===pine
   for(let j=0;j<13;j++){
    const a=2*PI*j/13+.55*r(),d=7+r()*14
    const x=32+cos(a)*d,y=(high?45:35)+sin(a)*d*(high?.39:.88)
    limb(32+lean*.32,17,x-32-lean*.32,y-17,1.6)
    for(let k=0;k<31;k++){
     const q=r()*6.28,f=r()*10
     mass(x+cos(q)*f,y+sin(q)*f*(high?.57:1),1.2+3.35*r(),1.34+3*r(),.57+.33*r()+.011*f*sin(q))
    }
   }
  }
 }
 // Extrude the colour across the transparent gutter. Transparent black
 // would create dark outlines around every branch under minification.
 for(let i=0;i<pixels.length;i+=4)if(!pixels[i+3])pixels[i]=pixels[i+1]=pixels[i+2]=152
 return pixels
}
let sprites:Uint8Array<ArrayBuffer>|undefined
function foliage(){
 const atlas=new T.DataTexture(sprites??=leaves(),side,side)
 atlas.magFilter=T.LinearFilter;atlas.minFilter=T.LinearMipmapLinearFilter
 atlas.generateMipmaps=true;atlas.needsUpdate=true
 return atlas
}

type Light={sun:T.Vector3,key:number,fog:number,soft:boolean,late:boolean}
export function foothills(sky:T.Group,site:number,night:boolean,light:Light,low:boolean){
 // The desert, the glass roof and the indoor hall have no forested backdrop.
 if(site===5||site===7||site===8)return
 const ridge=sky.getObjectByName('Distant ridge 2') as T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>
 // Attica's fallback cuts silhouettes out of the top of the hill.
 // Once the trees are separate geometry, keep all the soil under them.
 ridge.material.alphaTest=0
 const rows=ridge.userData.meridian/6+1
 const field=ridge.geometry.attributes.position,cols=field.count/rows-1
 const pa=V(),pb=V(),pc=V(),root=V(),face=V()
 // Interpolate exactly on the submitted triangle. Trees in steep ravines
 // can otherwise float metres above the near side of the ridge.
 function plant(u:number,t:number){
  const x=(u-floor(u))*cols,y=t*(rows-1),i=floor(x)*rows+floor(y)
  const a=x-floor(x),b=y-floor(y)
  pa.fromBufferAttribute(field,i+1)
  pb.fromBufferAttribute(field,i+rows)
  pc.fromBufferAttribute(field,a+b<1?i:i+rows+1)
  root.copy(pc)
  pa.sub(pc);pb.sub(pc)
  root.addScaledVector(pa,a+b<1?b:1-a).addScaledVector(pb,a+b<1?a:1-b)
  face.crossVectors(pa,pb).normalize()
  if(face.y<0)face.negate()
 }
 const sun=light.sun.clone().normalize(),key=new T.Color(light.key)
 const haze=new T.Color(light.fog).lerp(new T.Color(light.late?0x9182a3:0x749ac3),night?0:.39)
 // Stamp canopy shadows in the receiver's own vertex lattice. Wrap
 // longitude before accumulating so no trees stop shading at the seam.
 const dim=new Float32Array(field.count)
 function shadow(u:number,t:number,w:number,h:number){
  const x=(u-floor(u))*cols,y=t*(rows-1)
  const across=clip(.5*(w+2)*cols/2350,1.12,4)
  const depth=clip((w+2)*rows/154,.94,2)
  const sx=night?0:-h*.34*(sun.x*cos(2*PI*u)-sun.z*sin(2*PI*u))*cols/2350
  const sy=night?0:-h*.34*(sun.x*sin(2*PI*u)+sun.z*cos(2*PI*u))*rows/78
  for(let i=floor(x+sx-across);i<=x+sx+across;i++)
   for(let j=Math.max(0,floor(y+sy-depth));j<=Math.min(rows-1,y+sy+depth);j++){
    const d=((x+sx-i)/across)**2+((y+sy-j)/depth)**2
    if(d<1){
     const k=((i+cols)%cols)*rows+j
     dim[k]+=(1-d)*.89
    }
   }
 }
 const pos=[],uv=[],tint=[],idx=[]
 const base=new T.Color(),r=rand(43921+753*site)
 const south=site===0||site===4||site===6,alpine=site===2
 const count=alpine?765:south?578:599
 for(let i=0;i<count;i++){
  const u=(i+r())/count,t=.20+.89*r(),spread=.002+r()*.008
  const h=(alpine?4.38:south?3.8:5.75)*(.54+.89*r())
  const type=r(),species=alpine?spruce:south?(type<.27?cypress:type<.73?pine:oak):type<.17?spruce:oak
  const n=alpine?23:18,young=.75+.52*sin(32*u+5*t+2*type)
  for(let j=0;j<n;j++){
   const lon=u+spread*(r()+r()-1)
   const lat=clip(t+.22*(r()+r()-1),0,.9999)
   const height=h*(.47+.67*r())*(1.20-.28*lat),w=height*[.49,.98,1.16,.25][species]*(.61+.62*r())
   const green=r(),tile=floor(4*r()),flip=r()<.5?-1:1
   plant(lon,lat)
   if(root.y< -height||face.y<.17)continue
   shadow(lon,lat,w,height)
   if(low&&j%2)continue
   const z=cos(lon*2*PI),x=sin(lon*2*PI)
   const glow=Math.max(0,x*sun.x+z*sun.z)
   const exposure=light.soft?.28+.27*clip(face.dot(sun)):clip(.32+.83*face.dot(sun)-.24*glow)
   if(night)base.setHex(0x0b1623)
   else{
    base.setHex([0x324339,0x454f2f,0x414d34,0x273923][species])
    base.r*=.53+key.r*1.45*exposure*young+.42*green
    base.g*=.61+key.g*1.42*exposure*young+.27*green
    base.b*=.92+key.b*1.05*exposure
   }
   const air=night?.10:.048+.062*lat+.056*glow**3
   base.lerp(haze,air)
   const start=pos.length/3
   for(const top of [0,1])for(const s of [-1,1]){
    const d=w*.5*s,sh=top?1.31+.51*s*(z*sun.x-x*sun.z):.41
    pos.push(root.x+d*z,root.y+height*(top-.09),root.z-d*x)
    tint.push(base.r*sh,base.g*sh,base.b*sh)
    uv.push((tile+.5+s*flip*.49)/4,(species+.01+.98*top)/4)
   }
   idx.push(start,start+2,start+1,start+1,start+2,start+3)
  }
 }
 const rock=ridge.geometry.attributes.color,detail=!!ridge.material.lightMap
 for(let i=0;i<field.count;i++){
  const a=dim[i%(cols*rows)],transmission=1-.69*a/(.97+a)
  rock.setXYZ(i,transmission*(detail?1:rock.getX(i)),transmission*(detail?1:rock.getY(i)),
   (.83*transmission+.17)*(detail?1:rock.getZ(i)))
 }
 ridge.material.vertexColors=true
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 geo.setIndex(idx)
 const mat=new T.MeshBasicMaterial({map:foliage(),vertexColors:true,alphaTest:.37,fog:false})
 const trees=mesh(sky,geo,mat)
 trees.castShadow=trees.receiveShadow=false
 trees.userData.treeline=true
 trees.name='Lower mountain woodland'
}
