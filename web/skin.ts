import * as T from 'three'
import {fitCarpus} from './carpal'

function fade(lo:number,hi:number,x:number){
 const t=Math.min(1,Math.max(0,(x-lo)/(hi-lo)))
 return t*t*(3-2*t)
}

export const cervical=(x:number,y:number)=>fade(-.06,.55,.70*(x-.575)+.71*(y-1.46))*fade(1.18,1.38,y)
export const jaw=(x:number,y:number)=>fade(.835,1.126,x+Math.max(-.07,Math.min(.15,1.93-y))*.18)

// Work on the final rest surface, before the extra muscle joints are bound.
// Slots 0–2 hold trunk, neck and poll. The paired limb chains start at
// 3 and 11 for the hind legs, 7 and 15 for the front.
export function fitSkin(g:T.BufferGeometry){
 const {position:p,skinIndex,skinWeight}=g.attributes
 const incident=new Float32Array(5*p.count)
 const tri=g.index!.array
 const front=[7,8,15,16]
 const ids=skinIndex.array,w=skinWeight.array,q=new Float64Array(21)
 for(let pass=0;pass<3;pass++){
  incident.fill(0)
  // Average over the one-ring neighbourhood of each shoulder. Smooth
  // left and right lower-leg influences independently across the breast.
  for(let j=0;j<tri.length;j++){
   const a=tri[j],b=tri[j%3===2?j-2:j+1]
   const y=p.getY(a)
   if(y<.64||y>1.4||p.getX(a)<.08)continue
   const r=5*a
   incident[r]++
   for(let k=4*b;k<4*b+4;k++){
    const joint=front.indexOf(ids[k])
    if(joint>=0)incident[r+1+joint]+=w[k]
   }
  }
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),start=i*4
   const rear=pass===2&&x<-.226&&x>-1.025&&y>.81&&y<1.337&&Math.abs(z)>.107
   // The source sculpt spills trunk weights onto the lower lip.
   // Keep the jaw in poll space before binding the facial correctives.
   if(pass===0&&x>1.25&&y>1.35){
    ids[start]=2;w[start]=1
    for(let k=start+1;k<start+4;k++){ids[k]=0;w[k]=0}
    continue
   }
   if(!rear&&(y<.56||x>1.15||x<.08))continue
   q.fill(0)
   for(let k=start;k<start+4;k++)q[ids[k]]+=w[k]
   const strength=(1-fade(.045,.17,Math.abs(z)))*.72*fade(.81,.915,y)*(1-fade(1.19,1.4,y))*fade(.08,.24,x)
   if(!rear&&strength>0){
    for(let k=0;k<4;k++){
     const j=front[k]
     const change=strength*(incident[5*i+k+1]/incident[5*i]-q[j])
     q[j]+=change;q[0]-=change
    }
   }
   if(pass===0){
    // Ease each pectoral into the midline. Remove spill across the
    // sternum where the four slots used to alternate between legs.
    const side=z>0?8:0,near=7+side,far=15-side
    const active=fade(.56,.7,y)*fade(.08,.27,x)
    // Widen trunk support along the lower breast, then taper it
    // towards the shoulders so a reaching elbow can move freely.
    const width=.144-.042*fade(.88,1.14,y)
    const share=fade(-.01,width,Math.abs(z))
    const loss=active*(1-share)*q[near]
    q[0]+=loss+active*q[far]
    q[near]-=loss
    q[far]*=1-active
    q[0]=Math.max(0,q[0])
    // Share the pull of both forearms across the lower breast. Keep
    // the sum independent of side, so the first hoof to bear weight
    // doesn't pull a ridge down the centre of the chest.
    const chest=.84*fade(.51,.666,x)*(1-fade(.05,.17,Math.abs(z)))*fade(.87,.945,y)*(1-fade(1.12,1.26,y))
    if(chest>0){
     const support=(.22-.07*fade(.56,.9,x))*(1-fade(.896,1.234,y))
     const bias=Math.tanh(z*13)
     const left=chest*(support*(1-bias)-q[8])
     const right=chest*(support*(1+bias)-q[16])
     q[8]+=left;q[16]+=right;q[0]-=left+right
    }
    // Distribute the rotation along the oblique cervical axis. Limit
    // influence of the jaw to the throatlatch and keep the bit rigid.
    const blend=fade(.23,.5,x)
    const reach=cervical(x,y),poll=jaw(x,y)
    const sum=q[0]+q[1]+q[2]
    q[2]+=blend*(sum*poll-q[2])
    q[1]+=blend*(sum*(1-poll)*reach-q[1])
    q[0]=Math.max(0,sum-q[1]-q[2])
   }
   if(pass===2){
    if(x<0)haunch(q,x,y,z)
    else forelimb(q,x,y,z,p.count<15000?compactFit:elbowFit)
   }
   q[0]=Math.max(0,q[0])
   let sum=0
   for(let k=start;k<start+4;k++){
    let best=0
    for(let j=1;j<q.length;j++)if(q[j]>q[best])best=j
    ids[k]=best;w[k]=q[best];sum+=w[k];q[best]=0
   }
   for(let k=start;k<start+4;k++)w[k]/=sum
  }
 }
 fitCarpus(g)
}

const cache=new WeakMap<T.BufferGeometry,T.BufferGeometry>()
export function fitted(src:T.BufferGeometry){
 let g=cache.get(src)
 if(!g){
  g=src.clone()
  fitSkin(g)
  cache.set(src,g)
 }
 return g
}

// Forelimb correction fitted to the moving surface. Each pair of
// coefficients scales the upper arm and forearm in log space. The
// grid runs along X, then up Y, then out from the chest on either side.
const elbowFit=[
 -0.2069,0.3953,-0.4797,0.125,-0.1973,-0.4167,-0.1659,0.2119,0.9776,0.8489,0.0098,-0.2034,0.0949,0.2844,-0.2924,0.2145,0.0244,0.0093,0.2811,0.0958,
 0.0408,-0.0685,0.265,-0.2258,-0.7305,-0.2214,0.1299,0.064,-0.3205,0.2883,-0.2266,-0.4153,0.0029,0.2175,0.1002,0.213,-0.0767,-0.0051,-1.0,0.0279,
 0.0778,-0.445,-0.0451,0.3212,-0.1967,0.3099,0.167,-0.2565,0.2642,-0.2154,-0.3702,0.5549,0.0785,-0.0363,0.0326,-0.2702,-0.0434,-0.2296,-0.0158,-0.3553,
 -0.1606,-0.213,-0.0742,-1.0,-0.4159,0.0317,0.7747,-0.7737,-0.5312,0.3798,0.5732,-1.0,0.3892,0.5046,-0.2937,-1.0,-0.1506,-0.4598,0.4268,-0.6632,
]
const compactFit=[
 -0.3279,0.8094,-0.1337,-0.094,-0.1678,-0.5172,-0.2645,0.333,0.443,1.0,0.1314,-0.2106,0.0515,0.149,-0.1827,0.1009,0.0004,0.0057,0.0676,0.0627,
 0.1603,-0.2023,0.6894,-0.0048,-0.4864,-0.2337,0.3911,-0.0789,-0.5655,0.8044,-0.275,-0.5896,0.0326,0.1277,0.1564,0.2099,-0.065,-0.0003,-0.8912,0.0428,
 0.0369,-0.0696,0.1205,0.0803,-0.2024,0.1406,0.2088,-0.1761,0.348,-0.0693,-0.0792,0.3148,0.1502,-0.0167,0.0319,-0.2009,0.0162,-0.097,0.061,-0.2097,
 -0.0887,-0.112,0.0206,-0.9054,-0.4856,0.2506,0.5955,-0.8861,-0.028,0.095,0.1894,-0.7779,0.2958,0.2821,-0.2381,-0.6665,-0.1911,-0.17,0.5663,-0.3692,
]
function forelimb(q:Float64Array,x:number,y:number,z:number,fit:number[]){
 const mask=fade(.18,.345,x)*(1-fade(.8,.975,x))*fade(.63,.78,y)*(1-fade(1.285,1.51,y))
 if(!mask||!(q[7]+q[8]+q[15]+q[16]))return
 const inner=Math.exp(-(((Math.abs(z)-.075)/.142)**2))
 const outer=Math.exp(-(((Math.abs(z)-.225)/.142)**2))
 let arm=0,leg=0,k=0
 for(let i=0;i<4;i++){
  const u=mask*Math.exp(-(((x-.36-.15*i)/.138)**2))
  for(let j=0;j<5;j++){
   const r=u*Math.exp(-(((y-.75-.145*j)/.136)**2))
   arm+=r*(inner*fit[k]+outer*fit[k+2])
   leg+=r*(inner*fit[k+1]+outer*fit[k+3])
   k+=4
  }
 }
 // Multiplying existing weights preserves the boundaries of each
 // limb. Keep the sum on the chest fixed, protecting the neck and knee.
 const total=q[0]+q[7]+q[8]+q[15]+q[16]
 const a=Math.exp(arm),b=Math.exp(leg)
 const f=total/(q[0]+(q[7]+q[15])*a+(q[8]+q[16])*b)
 q[0]*=f;q[7]*=a*f;q[15]*=a*f;q[8]*=b*f;q[16]*=b*f
}

// Mirrored inner and outer stations for the femur and tibia. Redistribute
// the existing total, leaving the lower limb and opposite leg alone.
const haunchFit=[
 -0.27000,0.27000,-0.27000,0.27000,
 0.08650,0.27000,0.27000,-0.27000,
 0.27000,0.18562,0.27000,-0.21603,
 0.27000,0.27000,0.27000,0.27000,
 0.17895,0.16479,0.27000,-0.25175,
 -0.27000,-0.07502,-0.27000,-0.27000,
 -0.27000,0.27000,-0.27000,-0.10473,
 -0.27000,0.27000,-0.08299,0.11445,
 -0.27000,0.27000,0.14961,-0.12246,
 -0.00367,0.05622,-0.24275,0.12984,
 -0.27000,-0.27000,0.18207,-0.27000,
 -0.27000,-0.27000,0.27000,-0.27000,
 -0.27000,0.09292,-0.13862,0.14446,
 -0.17710,0.16774,-0.18710,-0.13146,
 -0.03034,-0.00509,-0.07385,0.12199,
 0.05315,-0.27000,0.27000,-0.27000,
 0.27000,-0.27000,0.27000,-0.19615,
 -0.09838,-0.27000,0.10822,-0.27000,
 0.13705,-0.15027,0.13809,0.00524,
 0.00449,-0.00298,-0.27000,-0.08388,
 -0.06622,-0.27000,0.27000,-0.27000,
 0.10403,-0.27000,0.27000,0.24542,
 -0.27000,-0.27000,-0.16065,-0.27000,
 0.27000,-0.22973,0.27000,0.27000,
 0.10261,0.09330,0.27000,0.27000,
]
function haunch(q:Float64Array,x:number,y:number,z:number){
 const u=z<0?3:11,v=u+1
 if(!(q[u]+q[v]))return
 const thighBand=fade(.81,.933,y)*(1-fade(1.153,1.273,y))*(1-fade(1.175,1.337,y))
 const flank=fade(-1.025,-.895,x)*(1-fade(-.465,-.315,x))*(1-fade(-.348,-.226,x))
 const mask=thighBand*flank*(1-fade(1.034,1.156,y))*fade(.107,.184,Math.abs(z))
 const inner=Math.exp(-(((Math.abs(z)-.108)/.128)**2))
 const outer=Math.exp(-(((Math.abs(z)-.252)/.128)**2))
 let thigh=0,leg=0,k=0
 for(let i=0;i<5;i++){
  const row=mask*Math.exp(-(((x+.91-.145*i)/.121)**2))
  for(let j=0;j<5;j++){
   const r=row*Math.exp(-(((y-.76-.124*j)/.124)**2))
   thigh+=r*(inner*haunchFit[k]+outer*haunchFit[k+2])
   leg+=r*(inner*haunchFit[k+1]+outer*haunchFit[k+3])
   k+=4
  }
 }
 const a=Math.exp(thigh),b=Math.exp(leg)
 const scale=(q[0]+q[u]+q[v])/(q[0]+a*q[u]+b*q[v])
 q[0]*=scale;q[u]*=a*scale;q[v]*=b*scale
}
