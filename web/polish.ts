import * as T from 'three'
import {clip} from './mesh'

// Short hair lies smoother over the convex parts of the limb girdles.
// Work in rest metres so the patches follow the shoulder and haunch,
// without making a stationary highlight or painting in a sun direction.
const bell=(x:number)=>Math.exp(-x*x)
const rise=(a:number)=>{const f=clip(a);return f*f*(3-2*f)}
// The gluteal shelf curves over the back of the hip. A narrower run of
// brushed hair follows the hamstring, with a dull fold on its outer edge.
export function quarterLay(x:number,y:number,side:number){
 if(x>=-.67||side>=.34||y<=.9||y>=1.62)return 0
 const rear=rise((-.67-x)/.28)*rise((.34-side)/.086)*rise((y-.9)/.15)*rise((1.62-y)/.108)
 const line=side-.178-.103*(y-1.19)
 const crown=bell((side-.188)/.118)*bell((y-1.476-.21*(side-.188))/.103)
 const cord=bell(line/.071)*bell((y-1.172)/.181)
 const fold=bell((line-.079)/.043)*bell((y-1.194)/.18)
 return rear*(.6*crown+.46*cord-.43*fold)
}
export function lay(x:number,y:number,z:number){
 const side=Math.abs(z)
 if(y<.78||y>1.99||side<.048||x>1.145)return 0
 const lateral=rise((side-.048)/.141)
 let k=0
 if(x<-.32){
  const line=x+.718-.18*(y-1.21)
  const glute=bell((y-1.456-.13*(x+.681))/.136)*bell((x+.685)/.232)
  const thigh=bell((line+.042)/.122)*bell((y-1.183)/.204)
  const rear=bell((line+.247)/.075)*bell((y-1.214)/.239)
  const hollow=bell((line+.172)/.045)*bell((y-1.194)/.158)
  k=(glute+.83*thigh+.54*rear-.52*hollow)*rise((-.32-x)/.16)
  k+=quarterLay(x,y,side)
 }else if(x>.285){
  const blade=x-.537+.51*(y-1.293)
  const crest=bell((y-1.706-.73*(x-.836))/.104)*bell((x-.826)/.212)
  const neck=bell((y-1.516-.75*(x-.83))/.071)*bell((x-.826)/.203)
  const point=bell((blade-.036)/.107)*bell((y-1.281)/.222)
  const arm=bell((x-.468-.18*(y-1.15))/.11)*bell((y-1.114)/.133)
  const hollow=bell((blade-.158)/.058)*bell((y-1.301)/.112)
  k=(point+.84*arm+.85*crest+.46*neck-.42*hollow)*rise((x-.285)/.13)*rise((1.145-x)/.119)
 }
 return clip(k*lateral*rise((y-.78)/.183)*rise((1.99-y)/.11),-.46,1)
}

export function polish(g:T.BufferGeometry){
 const p=g.attributes.position
 const strength=new Float32Array(p.count)
 for(let i=0;i<p.count;i++)strength[i]=lay(p.getX(i),p.getY(i),p.getZ(i))
 g.setAttribute('polish',new T.BufferAttribute(strength,1))
}
