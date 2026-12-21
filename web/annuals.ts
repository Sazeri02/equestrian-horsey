// One sheet of cut annuals per competition ring. The first twelve
// squares are the three colour schemes. Two more are veined leaves.
// The next contains a spray of three folded palm leaflets.
// Reserve the last square for untextured bark, boards and stems.
import * as T from 'three'
import {clip,rand} from './mesh'

const colours=[
 0xffe7a1,0xffbc34,0xe579af,0xae578f,
 0xffad30,0xffe7bf,0xe23a4a,0xbf254b,
 0xfa8348,0xeb4a27,0xfff6de,0xfdbbab
]
const petals=[15,24,9,12,26,12,11,16,10,14,18,10]
const tau=2*Math.PI,tile=128,size=tile*4
const channel=(v:number)=>Math.round(255*clip(v))
const smooth=(v:number)=>clip(v)**2*(3-2*clip(v))

export function garden(){
 const ink=new Uint8Array(size*size*4),h=new Float32Array(size*size)
 const normal=new Uint8Array(size*size*4)
 const r=rand(11481)
 for(let cell=0;cell<16;cell++){
  const count=petals[cell]??12,angle=r()*tau,wide=count<14
  const turns=count>19?3:2
  const lengths=Array.from({length:turns*count},()=>.84+.145*r())
  const shift=lengths.map(()=>.18*(r()-.5))
  const shades=lengths.map(()=>.82+.18*r())
  const paint=colours[cell]??0xffffff
  const red=paint>>16,green=(paint>>8)&255,blue=paint&255
  const vein=cell%3,phase=r()*7
  for(let j=0;j<tile;j++)for(let i=0;i<tile;i++){
   const x=(2*i+1)/tile-1,y=(2*j+1)/tile-1
   const k=(cell>>2)*tile*size+(cell%4)*tile+j*size+i
   const pixel=(a:number,b:number,c:number,alpha:number,rise:number)=>{
    ink[4*k]=Math.round(clip(a,0,255));ink[4*k+1]=Math.round(clip(b,0,255))
    ink[4*k+2]=Math.round(clip(c,0,255));ink[4*k+3]=channel(alpha);h[k]=rise
   }
   if(cell===15){pixel(255,255,255,1,0);continue}
   if(cell===14){
    // Fan the tips apart while keeping all three stalks at the rachis.
    // The midrib is raised above fine parallel veins on both sides.
    const t=(y+.968)/1.95
    let edge=-1,pigment=.57,fold=0
    for(let blade=-1;blade<=1;blade++){
     const s=t/(blade<0?.891:blade>0?.801:1)
     if(s<0||s>=1)continue
     const q=.616*blade*(.89+.26*t)+.067*Math.sin(t*4+blade)
     const u=x-q
     const w=.251*(1-.22*blade*blade)*Math.pow(Math.sin(Math.PI*s**.73),.61)
     if(w-Math.abs(u)<edge)continue
     edge=w-Math.abs(u)
     const vein=Math.cos(113*u+1.8*s)
     const ridge=Math.exp(-2800*u*u)
     const tilt=clip(u/(w+.001),-1,1)
     pigment=.69+.11*t+.115*tilt+.19*ridge+.036*vein+.045*r()
     fold=1.9*(1-Math.abs(tilt))+.47*ridge+.057*vein
    }
    pixel(247*pigment,255*pigment,226*pigment,edge*45,fold)
    continue
   }
   if(cell>=12){
    const t=.5+y*.54,u=x+.071*Math.sin(4*t+phase)
    const width=.84*Math.pow(Math.max(0,Math.sin(Math.PI*clip(t)**(.85+.12*vein))),.65)
    const serration=.024*Math.sin(83*t+.07*Math.cos(13*t))
    const edge=width*(1+serration)-Math.abs(u)
    const mid=Math.exp(-1900*u*u)
    const f=Math.sin(20*t-7*Math.abs(u)-1.8*u*u)
    const rib=Math.exp(-38*f*f)
    const light=.63+.18*edge+.14*t+.13*u+.08*rib+.18*mid+.055*r()
    pixel(222*light,255*light,203*light,Math.min(1,edge*52),1.15*width+1.64*edge+.91*mid+.53*rib)
    continue
   }
   const distance=Math.hypot(x,y),theta=Math.atan2(y,x)+angle
   let tone=.78,pink=1,shade=.9,alpha=0,rise=0
   // Stagger the shorter inner whorls. A broad outer petal has a
   // shallow notch, a cupped midrib and fine radiating veins.
   for(let row=0;row<turns;row++){
    const sector=theta*count/tau+.442*row+distance*(wide?.095:.235)
    const centre=Math.round(sector)
    for(let l=centre-1;l<=centre+1;l++){
     const id=(l%count+count)%count+row*count
     const s=(sector-l+shift[id])*tau/count
     const len=lengths[id]-(wide?.31:.228)*row
     const t=distance*Math.cos(s)/len
     if(t<0||t>1)continue
     const w=(wide?1.93:2.11)/count*Math.sqrt(Math.max(0,1-(2*t-1)**2))*(.6+.63*t)
     const u=distance*Math.sin(s)/(w+.00001)
     if(Math.abs(u)>1)continue
     const notch=wide?.051*Math.exp(-u*u*16):.008*Math.cos(u*6)
     const rim=Math.min((1-Math.abs(u))*w,1-t-notch)
     if(rim<0)continue
     const groove=Math.cos(19*u+Math.sin(5*t+phase))
     const vein=.086*Math.exp(-65*u*u)+.038*groove+.027*r()
     tone=shades[id]*(.65+.36*t+.105*u*u+vein)*(.86+.14*smooth(15*rim))
     pink=.67+.4*smooth(1.53*t)
     shade=.5+.61*smooth(1.26*t)
     rise=1.04*row+1.41*t+.65*u*u+.89*vein+.36*smooth(rim*30)
     alpha=Math.max(alpha,smooth(56*rim))
    }
   }
   const disc=(wide?.207:.171)+.008*Math.sin(theta*21)+.013*(r()-.5)
   if(distance<disc){
    const t=distance/disc
    const dust=(.86+.26*r())*(.77+.23*Math.cos(5*t+1.48)**2)
    const ring=smooth((t-.46)*5)*(1-.6*smooth(7*(t-.86)))
    const pollen=ring*(.51+.49*Math.cos(29*theta-7*t)**2)
    pixel(165*dust+139*pollen,86*dust+119*pollen,24*dust+31*pollen,1,3.4+1.62*(1-t*t)+.78*pollen+.59*r())
   }else pixel(red*tone,green*tone*pink,blue*tone*shade,alpha,rise)
  }
 }
 // The gradients describe the same petal folds as the colour map.
 // Keep the cutout edge neutral to avoid a dark fringe at distance.
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const k=x+y*size
  const at=(p:number)=>ink[p*4+3]>90?h[p]:h[k]
  const a=ink[k*4+3]>90?.48*(at(k-1)-at(k+1)):0
  const b=ink[k*4+3]>90?.48*(at(k-size)-at(k+size)):0
  const m=.5/Math.hypot(a,b,1)
  normal[k*4]=channel(.5+a*m);normal[k*4+1]=channel(.5+b*m)
  normal[k*4+2]=channel(.5+m);normal[k*4+3]=255
 }
 return {ink,normal}
}

let cache:ReturnType<typeof garden>|undefined
let sheets:HTMLImageElement[]|undefined,pending:Promise<void>|undefined
// Keep the albedo and surface normals paired. If either download
// fails, reconstruct both from the same seed once per session.
export function loadAnnuals(){
 if(typeof Image==='undefined')return Promise.resolve()
 return pending??=Promise.all(['annuals','petals'].map(async name=>{
  const img=new Image()
  img.src='./'+name+'.webp'
  await img.decode()
  if(img.naturalWidth!==size||img.naturalHeight!==size)throw Error('Invalid planting sheet')
  return img
 })).then(images=>{sheets=images},()=>{})
}

export function blooms(low:boolean){
 function layer(id:0|1){
  const map=sheets?new T.Texture(sheets[id]):
   new T.DataTexture((cache??=garden())[id?'normal':'ink'],size,size)
  map.flipY=false
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
  map.anisotropy=low?1:4;map.needsUpdate=true
  return map
 }
 const map=layer(0)
 map.colorSpace=T.SRGBColorSpace
 const material=new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,roughness:.86,alphaTest:.30})
 if(!low){
  material.normalMap=layer(1)
  material.normalScale.setScalar(.74)
  material.addEventListener('dispose',()=>material.normalMap?.dispose())
 }
 return material
}
