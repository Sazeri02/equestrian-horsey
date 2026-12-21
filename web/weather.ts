import {foothills} from './foothills'
import {slopeMap} from './relief'
export {loadSkies} from './sky-atlas'
import {volumeSky} from './sky-atlas'
import * as T from 'three'
import {clip,rand,V,mesh} from './mesh'

// Continuous lattice noise. Cloud fields are sampled on a horizontal layer,
// so the same point is reached from both sides of the longitude seam.
// Powers of two up to 256 keep negative coordinates periodic as well.
export function noise(seed:number,columns=256,rows=256){
 const mx=columns-1,my=rows-1
 const r=rand(seed),a=Float32Array.from({length:65536},()=>r()-.5)
 return (x:number,y:number)=>{
  const i=Math.floor(x),j=Math.floor(y)
  let u=x-i,v=y-j
  u*=u*(3-2*u);v*=v*(3-2*v)
  const p=(j&my)<<8,q=((j+1)&my)<<8,l=i&mx,h=(i+1)&mx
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
 // Hot, dry Attica. Faint streaks of high ice cloud run across the
 // blue, above the sparse cumulus. Both layers meet at the wrap.
 const clear=site===0&&!night&&!soft&&!late
 const athensNight=site===0&&night
 const streak=clear?noise(41302):null
 const horizon=new T.Color(light.sky),mid=new T.Color(light.mid),deep=new T.Color(light.zenith)
 if(clear){
  horizon.setHex(0xe7e2d5)
  mid.setHex(0x508ff6)
  deep.setHex(0x1c438d)
 }
 if(athensNight){
  horizon.setHex(0x354359)
  mid.setHex(0x101d2d)
  deep.setHex(0x040913)
 }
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
  if(athensNight){
   // Aerosols above the lit tiers give way to clear air over the
   // ring. Leave the bright cores and their rays on the moving lamps.
   base.copy(horizon).lerp(mid,1-Math.exp(-10.2*y)).lerp(deep,1-Math.exp(-3.6*y*y))
  }
  if(clear){
   // Long slant paths lose contrast to dust near the horizon.
   base.copy(horizon).lerp(mid,1-Math.exp(-9.8*y)).lerp(deep,1-Math.exp(-2.11*y*y))
  }
  for(let i=0;i<width;i++){
   const dot=clip(r*(dx[i]*axis.x+dz[i]*axis.z)+axis.y*y)
   const x=dx[i]*plane,z=dz[i]*plane*.73
   const density=f(x,z)
   const cover=smooth((density+(clear?-.273:soft?.245:late?.045:night?.012:-.034))/.32)
   if(athensNight)c.copy(base)
   else c.copy(base).lerp(sun,(night?.03:late?.48:.2)*dot**8)
   if(streak){
    const a=.29*x+.12*z,b=.74*z-.37*x
    const shear=b+.47*streak(a,b*.22)
    const thin=smooth((streak(.65*a,shear)+.33*streak(1.8*a,4*shear)+.06)/.53)
    const aerosol=.102*dot**3+.026*(1-y)*(1-dot)
    c.lerp(bright,aerosol+.076*thin*haze)
   }
   if(athensNight){
    // The sun vector represents a single shadow bank at night.
    // Diffuse uplight under the clouds comes from the whole field.
    c.lerp(shade,cover*haze*.31*(1-y)**2)
   }else if(cover>0){
    const facing=density-f(x+.15*axis.x,z+.15*axis.z)
    const lightness=clip((night?.11:soft?.54:.69)+facing*.92-.61*density+.36*dot**9)
    cloud.copy(shade).lerp(bright,lightness)
    c.lerp(cloud,cover*haze*(clear?.6:night?.41:.93))
   }
   if(!night)c.lerp(sun,(soft?.18:.59)*dot**46)
   c.convertLinearToSRGB()
   rgba[n++]=Math.round(255*c.r);rgba[n++]=Math.round(255*c.g);rgba[n++]=Math.round(255*c.b);rgba[n++]=255
  }
 }
 return rgba
}
// A narrow piece of the existing tile holds the tree line on the near
// Attica ridge. Overlap broad pine crowns with a few pencil cypresses.
// Wrap the crowns across both edges and keep room for filtered tips.
const hillSize=512,treeTop=hillSize-12
function treeLine(){
 const r=rand(60502),line=new Float32Array(hillSize).fill(treeTop-27)
 for(let j=0;j<126;j++){
  const u=hillSize*r(),slim=r()<.10
  const w=slim?1.8+r():3+8*r(),h=slim?17+8*r():4+10*r()
  for(let i=Math.ceil(u-w);i<=u+w;i++){
   const t=1-((i-u)/w)**2
   const tip=treeTop-27+h*(slim?t:Math.sqrt(t))+2*(r()-.5)
   const x=(i+hillSize)%hillSize
   line[x]=Math.max(line[x],tip)
  }
 }
 return line
}
// One tile for all three ridges. Sampling in world coordinates keeps the
// ochre streaks, exposed rock and small patches of scrub continuous in azimuth.
export function hillside(site:number){
 const w=hillSize,f=noise(3917+site*151),pixels=new Uint8Array(w*w*4)
 const fold=noise(23793+site,8,4),rock=noise(634+site,32,8),trees=noise(85013+site,64,32)
 const pines=site===0?treeLine():null
 for(let j=0,n=0;j<w;j++)for(let i=0;i<w;i++){
  // Follow the drainage down the slopes. Warp the finer layers with
  // the wider folds, preserving a whole number of cycles in both axes.
  const u=i/w,v=j/w,bank=fold(8*u,4*v)
  const x=32*u+1.73*bank,y=8*v+.53*bank
  const stratum=rock(x,y),channel=1-2*abs(rock(x+.65*stratum+11,y+.8*bank))
  const canopy=trees(64*u+1.3*stratum,32*v+2.1*bank)
  const grain=f(i*.5+1.2*canopy,j*.5+stratum)
  const brush=smooth(.43+1.62*canopy-1.38*stratum+.67*grain)
  const ledge=trees(x*2+1.7*channel,y*4+stratum)
  const cleft=abs(ledge+.13*grain)
  let shade=.757+.103*bank+.157*stratum-.116*(channel-.58)-.093*(brush-.5)+.32*grain
    -.069*smooth((.08-cleft)*14)+.055*smooth((ledge-.06)*19)
  if(pines){
   // Broken courses of limestone emerge in the gaps in the scrub.
   const beds=fold(8*u+bank,32*v+1.7*bank+.38*stratum+.08*grain)
   const seam=smooth((.09-abs(beds))*14)*(1-brush)
   shade+=.19*seam-.134*brush+.11*ledge-.11*smooth((.09-abs(beds+.13))*15)
   const needles=smooth((j-pines[i]+36+19*canopy)/22)*smooth((w-j)/10)
   shade*=1-needles*(.42+.45*grain)
  }
  pixels[n++]=255*clip(shade+.046*(.5-brush))
  pixels[n++]=255*clip(shade+.013*brush)
  pixels[n++]=255*clip(shade-.066*stratum)
  pixels[n++]=pines&&j<w-2?255*clip(pines[i]-j+.5):255
 }
 const tex=new T.DataTexture(pixels,w,w)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}

// Carry the shape of the crest downhill. Sampling the divide at two
// widths keeps rock faces and the broader spur in the same light even
// where the mesh is coarse. This runs once, when entering Attica.
function attica(k:number,night:boolean,sun:T.Vector3,key:T.Color,f:ReturnType<typeof noise>,profile:(a:number,t:number)=>number){
 const n=2048,step=2*PI/n
 const crest=Float32Array.from({length:n},(_,i)=>profile(i*step,1))
 function height(i:number){
  const a=Math.floor(i),u=i-a
  return crest[a&(n-1)]*(1-u)+crest[(a+1)&(n-1)]*u
 }
 const rock=new T.Color(night?0x182336:0xc6ab86)
 const scrub=new T.Color(night?0x09121e:0x485437)
 const air=new T.Color(night?0x354359:0xa2b4d5)
 const depth=[.39,.177,.044][k]
 return (earth:T.Color,a:number,t:number,x:number,z:number,h:number)=>{
  const bend=f(12*x+1.7*t,12*z-2.5*t)
  const brush=f(41*x+t*7,41*z-t*11)+.42*f(159*x+t*17,159*z+t*25)
  const i=(a+(1-t)*(.066+.21*bend)+.007*brush)/step
  const left=height(i-9),right=height(i+9)
  const gully=smooth(.43+((left+right)*.5-height(i))*107-.26*brush)
  const slope=.65*(right-left)/(18*step)+.35*(height(i+2)-height(i-2))/(4*step)
  const lime=smooth(.2-k*.08+(t*h-.091)*13+.45*abs(slope)+.54*brush+.36*bend-.38*gully)
  earth.copy(scrub).lerp(rock,lime*(k===2?.47:.91))
  if(!night){
   const grade=.55+2.8*h+.4*bend
   const tilt=2.31*slope+.29*brush
   const light=sun.y-grade*(x*sun.x+z*sun.z)-tilt*(z*sun.x-x*sun.z)
   const direct=smooth(light*1.44/Math.sqrt(1+grade*grade+tilt*tilt)-.22*gully+.05)
   earth.r*=.26+1.46*key.r*direct
   earth.g*=.37+1.38*key.g*direct
   earth.b*=.64+1.23*key.b*direct
  }
  earth.multiplyScalar((1+.23*brush)*(1-.34*gully))
  // Let more light into the valleys. The floodlight vector describes
  // one stadium mast and must never cast a sunlit face at night.
  const glint=night?0:Math.max(0,x*sun.x+z*sun.z)**4
  const path=depth+.25*(1-t)**2+.47*glint
  earth.lerp(air,clip(path)).multiplyScalar(night?.705:1.34)
 }
}

// Gibbous moon above the open end of the Athens ring. Paint the lit
// hemisphere in linear colour, with the terminator on the left. A
// separate high resolution disc keeps its phase at long focal lengths.
export function moonlight(){
 // Half floats preserve the halo below a single 8-bit linear step.
 const size=256,pixels=new Uint16Array(size*size*4),half=T.DataUtils.toHalfFloat
 const f=noise(902)
 for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++){
  const x=8*((i+.5)/size-.5),y=8*((j+.5)/size-.5)
  const r=Math.hypot(x,y),z=Math.sqrt(Math.max(0,1-r*r))
  const light=clip(.56*x+.16*y+.813*z)
  const phase=smooth(light*14)
  const basin=f(3.8*x,3.8*y)+.52*f(8*x,8*y)+.35*f(15*x,15*y)
  const stone=.93+.18*f(22*x,22*y)-.29*smooth((basin+.23)*2)
  const glow=.083*Math.exp(-1.65*Math.max(0,r-1))*smooth(3.96-r)
  const limb=smooth((1-r)*size/8+.5)
  const value=limb*phase*(.55+.45*Math.sqrt(light))*stone+glow
  pixels[k++]=half(clip(value*1.36))
  pixels[k++]=half(clip(value*1.05))
  pixels[k++]=half(clip(value*.68))
  pixels[k++]=half(clip(limb+glow))
 }
 const map=new T.DataTexture(pixels,size,size,T.RGBAFormat,T.HalfFloatType)
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 // The map holds premultiplied light. Using the sky's depth keeps the
 // moon behind masts, flags and roof panels even with a long lens.
 const mat=new T.MeshBasicMaterial({map,fog:false,transparent:true,depthWrite:false,blending:T.CustomBlending,
  blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor})
 const radius=1270,span=8*radius*Math.tan(.006)
 const disc=new T.Mesh(new T.PlaneGeometry(span,span),mat)
 disc.name='Athens moon'
 disc.position.set(.223,.369,-1).setLength(radius)
 disc.lookAt(0,0,0)
 return disc
}

export function atmosphere(sky:T.Group,site:number,night:boolean,light:Light,low:boolean){
 sky.userData.horizon=true
 if(night&&site===0)sky.add(moonlight())
 const plate=volumeSky(site,night,light.sun,low)
 const width=plate?.width??(low?1536:2560)
 const tex=new T.DataTexture(plate?.rgba??skyPixels(site,night,light,width),width,width/4)
 tex.name=plate?'Volume sky '+plate.id:'Procedural sky'
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 const dome=new T.SphereGeometry(1400,80,48)
 const uv=dome.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setY(i,Math.max(0,2*uv.getY(i)-1))
 const o=mesh(sky,dome,new T.MeshBasicMaterial({side:T.BackSide,map:tex,fog:false}))
 o.userData.cloudDome=true
 o.name='Cloud layer';o.castShadow=o.receiveShadow=false;o.renderOrder=100
 ridges(sky,site,night,light,low)
 foothills(sky,site,night,light,low)
}

export function ridges(sky:T.Group,site:number,night:boolean,light:Light,low:boolean){
 const axis=light.sun.clone().normalize()
 const haze=new T.Color(light.fog),earth=new T.Color(),rock=new T.Color()
 const cool=new T.Color(light.late?0x697bab:0x749ac3)
 const direct=new T.Color(light.key)
 const mist=haze.clone().lerp(cool,night?0:light.late?.23:.30)
 const strength=[1.04,.45,1.58,.47,.72,.48,1.58,.4,.3,.25][site]
 const step=low?960:1740,rows=low?15:25
 const tile=hillside(site)
 const detail=night?undefined:slopeMap(site,low)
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
  const shade=site===0?attica(k,night,axis,direct,f,profile):
   (earth:T.Color,a:number,t:number,x:number,z:number,h:number)=>{
    const slope=(profile(a+.004,t)-profile(a-.004,t))/.008
    const incline=(profile(a,t+.015)-profile(a,t-.015))/.03
    const rise=(24/radius+h+incline*t)/.21
    const normal=V(-x*rise-t*slope*z,1,-z*rise+t*slope*x).normalize()
    // Separate the aspect of the entire hillside from small breaks
    // in the rock so that the two sides of a valley read as a unit.
    const left=profile(a-.023,t),right=profile(a+.023,t)
    const wide=t*(right-left)/(.046*(.79+.21*t))
    const grade=(24/radius+h+t*(profile(a,t+.08)-profile(a,t-.08))/.16)/.21
    const face=V(-x*grade-wide*z,1,-z*grade+wide*x).normalize()
    const hollow=smooth(((left+right)/2-h+.005)*59)
    const sunlit=smooth((.62*face.dot(axis)+.38*normal.dot(axis)+.01)*1.28)
    const scrub=f(x*87+t*17,z*87+t*25)+.5*f(x*300+t*39,z*300+t*32)
    // A spur receives the key on one face and cool scattered light
    // on the other. Exposed rock breaks through even on the low hills.
    const flank=clip(.87*(1-face.y)+.46*(1-normal.y)+.08*scrub)
    const exposed=smooth((h/strength-.109)*11+.57*flank+.29*scrub+.38*(t-.5)-.18*hollow)
    earth.setHex(night?0x101927:[0x4a5b71,0x455849,0x3e5029][k])
    rock.setHex(night?0x242336:site===2?0x999598:0xae9169)
    earth.lerp(rock,exposed*(site===2?.89:.79))
    if(site===2&&k===0&&!night){
     const snow=smooth((t*h-.185+.008*scrub+.012*hollow)*36)*smooth((normal.y-.29)*3.2)
     earth.lerp(rock.setHex(0xeef3ff),snow)
    }
    const key=night?0:light.soft?.57*sunlit+.14:sunlit
    if(!night){
     earth.r*=.42+1.42*direct.r*key
     earth.g*=.53+1.34*direct.g*key
     earth.b*=.81+1.29*direct.b*key
    }
    earth.multiplyScalar((1+.28*scrub)*(1-.29*hollow))
    // The distant face is veiled by more air than a projecting spur.
    // Let some light scatter forward when looking towards the sun.
    const glint=night?0:Math.max(0,x*axis.x+z*axis.z)**4
    const depth=(night?.33:.408)-.139*k+.24*(1-t)**2+.055*(1-flank)+.16*glint
    earth.lerp(mist,clip(depth)).lerp(haze,.12*glint)
    earth.multiplyScalar(1.28)
   }
  const wooded=site===0&&k===2
  for(let i=0;i<=step;i++){
   const a=i/step*2*PI,x=sin(a),z=cos(a)
   for(let j=0;j<=rows;j++){
    const t=j/rows,d=radius*(.79+.21*t),h=profile(a,t)
    const y=-24*(1-t)+radius*t*h
    pts.push(d*x,y,d*z)
    // Cylindrical coordinates avoid stretched diagonal veins where
    // the face of the ridge slopes away from the camera. Integer
    // repeats make the first and last longitude share their texels.
    const warp=.04*f(x*26+7*t,z*26),v=y/218+t*.29+warp
    // Only the near face reaches the tree line. Fade the warp there
    // to keep the top margin clear of filtered tips.
    const latitude=wooded?treeTop/hillSize-.615*(1-t)+warp*smooth((1-t)*8):site===0?.122+.84*v:v
    surface.push(i/step*(18-4*k)+.025*f(23*x,t*8+23*z),latitude)
    shade(earth,a,t,x,z,h)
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
  const ridge=mesh(sky,g,new T.MeshBasicMaterial({side:T.DoubleSide,map:tile,vertexColors:true,fog:false,alphaTest:wooded?.42:0}))
  detail?.(g,ridge.material as T.MeshBasicMaterial,k,step,rows)
  ridge.userData.meridian=rows*6
  ridge.name='Distant ridge '+k;ridge.castShadow=ridge.receiveShadow=false
 }
}
