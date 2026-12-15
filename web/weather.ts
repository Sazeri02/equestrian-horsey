import * as T from 'three'
import {clip,rand,V,mesh} from './mesh'

// Continuous lattice noise. Cloud fields are sampled on a horizontal layer,
// so the same point is reached from both sides of the longitude seam.
export function noise(seed:number){
 const r=rand(seed),a=Float32Array.from({length:65536},()=>r()-.5)
 return (x:number,y:number)=>{
  const i=Math.floor(x),j=Math.floor(y)
  let u=x-i,v=y-j
  u*=u*(3-2*u);v*=v*(3-2*v)
  const p=(j&255)<<8,q=((j+1)&255)<<8,l=i&255,h=(i+1)&255
  return (a[p+l]*(1-u)+a[p+h]*u)*(1-v)+(a[q+l]*(1-u)+a[q+h]*u)*v
 }
}
type Light={sun:T.Vector3,late:boolean,soft:boolean,sky:number,mid:number,zenith:number,key:number,fog:number}
const {cos,sin,abs,PI}=Math
const smooth=(u:number)=>{const x=clip(u);return x*x*(3-2*x)}
function cloudField(seed:number){
 const value=noise(seed)
 return (x:number,z:number)=>{
  let f=0
  for(let k=0,w=.76;k<7;k++,w*=.54){
   f+=value(x,z)*w
   const a=x*1.81+z*1.03
   z=z*1.81-x*1.03;x=a
  }
  return f
 }
}
// Bake the upper hemisphere once on venue entry. Avoid a ray march per
// fragment. A second sample towards the key light picks out the lit edge.
export function skyPixels(site:number,night:boolean,light:Light,width:number){
 const height=width/4,rgba=new Uint8Array(width*height*4)
 const f=cloudField(6742+site*182),axis=light.sun.clone().normalize()
 const {late,soft}=light
 const horizon=new T.Color(light.sky),mid=new T.Color(light.mid),deep=new T.Color(light.zenith)
 const base=new T.Color(),c=new T.Color(),cloud=new T.Color()
 const bright=new T.Color(night?0xa58a95:late?0xffecd2:0xfffdfa)
 const shade=new T.Color(night?0x262942:late?0xb77c77:soft?0x77879d:0x899db1)
 const sun=new T.Color(night?light.mid:light.key)
 const dx=[],dz=[]
 for(let i=0;i<width;i++){
  const phi=(i+.5)*2*PI/width
  dx.push(-cos(phi));dz.push(sin(phi))
 }
 for(let j=0,n=0;j<height;j++){
  const angle=(j+.5)*PI/(2*height),y=sin(angle),r=cos(angle)
  const plane=2.75*r/(y+.057),haze=smooth((y-.006)/.14)
  base.copy(horizon).lerp(mid,clip(y*3.65)**.68).lerp(deep,clip(y*1.42)**.87)
  for(let i=0;i<width;i++){
   const dot=clip(r*(dx[i]*axis.x+dz[i]*axis.z)+axis.y*y)
   const x=dx[i]*plane,z=dz[i]*plane*.73
   const density=f(x,z)
   const cover=smooth((density+(soft?.245:late?.045:night?.012:-.034))/.32)
   c.copy(base).lerp(sun,(night?.03:late?.48:.2)*dot**8)
   if(cover>0){
    const facing=density-f(x+.15*axis.x,z+.15*axis.z)
    const lightness=clip((night?.11:soft?.54:.69)+facing*.92-.61*density+.36*dot**9)
    cloud.copy(shade).lerp(bright,lightness)
    c.lerp(cloud,cover*haze*(night?.41:.93))
   }
   if(!night)c.lerp(sun,(soft?.18:.59)*dot**46)
   c.convertLinearToSRGB()
   rgba[n++]=Math.round(255*c.r);rgba[n++]=Math.round(255*c.g);rgba[n++]=Math.round(255*c.b);rgba[n++]=255
  }
 }
 return rgba
}
// One tile for all three ridges. Sampling in world coordinates keeps the
// ochre streaks, exposed rock and small patches of scrub continuous in azimuth.
export function hillside(site:number){
 const w=512,f=noise(3917+site*151),pixels=new Uint8Array(w*w*4)
 for(let j=0,n=0;j<w;j++)for(let i=0;i<w;i++){
  // Periodic lattice noise. Warp the sampling positions before adding
  // high-frequency weathering to avoid visible straight fault lines.
  const x=i*.5,y=j*.5,vein=f(x,y),cut=f(2*x+vein,y*2+vein)
  const earth=f(3*x+cut,3*y-.42*vein),leaf=f(5*x,5*y)
  const grain=clip(.75+.15*vein+.17*cut+.15*earth+.16*leaf)
  pixels[n++]=255*clip(grain+.065*vein)
  pixels[n++]=255*clip(grain+.03*leaf)
  pixels[n++]=255*clip(grain-.084*vein)
  pixels[n++]=255
 }
 const tex=new T.DataTexture(pixels,w,w)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}

export function atmosphere(sky:T.Group,site:number,night:boolean,light:Light,low:boolean){
 sky.userData.horizon=true
 const width=low?1536:2560
 const tex=new T.DataTexture(skyPixels(site,night,light,width),width,width/4)
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 const dome=new T.SphereGeometry(1400,80,48)
 const uv=dome.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setY(i,Math.max(0,2*uv.getY(i)-1))
 const o=mesh(sky,dome,new T.MeshBasicMaterial({side:T.BackSide,map:tex,fog:false}))
 o.name='Cloud layer';o.castShadow=o.receiveShadow=false;o.renderOrder=100
 const axis=light.sun.clone().normalize()
 const haze=new T.Color(light.fog),earth=new T.Color(),rock=new T.Color()
 const strength=[1.04,.45,1.58,.47,.72,.48,1.58,.4,.3,.25][site]
 const step=low?960:1740,rows=low?15:25
 const tile=hillside(site)
 for(let k=0;k<3;k++){
  const pts=[],idx=[],co=[],surface=[]
  const f=noise(57241+site*713+k*31)
  const radius=700-163*k
  const profile=(a:number,t:number)=>{
   const x=sin(a),z=cos(a)
   let h=.12-.019*k
   for(let scale=3,w=.076;scale<410;scale*=2.14,w*=.526){
    h+=w*f(x*scale*(.76+.24*t),z*scale*(.76+.24*t))
   }
   // A broad divide, broken by gullies running downhill.
   const gully=f(x*17+t*.78,z*17-t*.84)
   const ridge=1-2*Math.sqrt(.009+gully*gully)
   const peaks=site===2||site===6
   const edge=(peaks?.024:site===0?.009:.006)*(1-.21*k)
   return Math.max(.006,h+.015*f(x*6,z*6)+edge*(ridge-.56)+edge*.22*f(x*134,z*134))*strength
  }
  for(let i=0;i<=step;i++){
   const a=i/step*2*PI,x=sin(a),z=cos(a)
   for(let j=0;j<=rows;j++){
    const t=j/rows,d=radius*(.79+.21*t),h=profile(a,t)
    const y=-24*(1-t)+radius*t*h
    pts.push(d*x,y,d*z)
    // Cylindrical coordinates avoid stretched diagonal veins where
    // the face of the ridge slopes away from the camera. Integer
    // repeats make the first and last longitude share their texels.
    surface.push(i/step*(18-4*k)+.025*f(23*x,t*8+23*z),y/218+t*.29+.04*f(x*26+7*t,z*26))
    const slope=(profile(a+.004,t)-profile(a-.004,t))/.008
    const incline=(profile(a,t+.015)-profile(a,t-.015))/.03
    const rise=(24/radius+h+incline*t)/.21
    const normal=V(-x*rise-t*slope*z,1,-z*rise+t*slope*x).normalize()
    const sunlit=clip(.265+.84*normal.dot(axis))
    const exposed=clip(.71-normal.y+.33*sunlit)
    const scrub=f(x*87+t*17,z*87+t*25)+.5*f(x*300+t*39,z*300+t*32)
    const stone=smooth((h/strength-.112)*13+scrub*.59+.41*exposed)
    earth.setHex(night?0x101927:[0x404f67,0x384d4b,0x394827][k])
    rock.setHex(night?0x242336:site===2?0xb4b9c4:0xb69974)
    earth.lerp(rock,stone*(site===2?.86:.60)).multiplyScalar(.34+1.13*sunlit+.47*scrub)
    if(site===2&&k===0&&!night){
     const snow=smooth((t*h-.179+.025*scrub)*24)*smooth((normal.y-.33)*2.2)
     earth.lerp(rock.setHex(0xeef3ff).multiplyScalar(.61+.58*sunlit),snow)
    }
    // Depth haze increases towards the valley floor, preserving the
    // contrast of projecting spurs at the upper edge.
    earth.lerp(haze,(night?.33:.477)-.138*k+.26*(1-t)**2)
    earth.multiplyScalar(1.28)
    co.push(earth.r,earth.g,earth.b)
    if(i&&j){
     const v=i*(rows+1)+j,u=v-rows-1
     idx.push(u,u-1,v,v,u-1,v-1)
    }
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(surface,2))
  g.setAttribute('color',new T.Float32BufferAttribute(co,3));g.setIndex(idx)
  const ridge=mesh(sky,g,new T.MeshBasicMaterial({side:T.DoubleSide,map:tile,vertexColors:true,fog:false}))
  ridge.userData.meridian=rows*6
  ridge.name='Distant ridge '+k;ridge.castShadow=ridge.receiveShadow=false
 }
}
