import * as T from 'three'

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
   if(y<.56||x>1.15||x<.08)continue
   q.fill(0)
   for(let k=start;k<start+4;k++)q[ids[k]]+=w[k]
   const strength=(1-fade(.045,.17,Math.abs(z)))*.72*fade(.81,.915,y)*(1-fade(1.19,1.4,y))*fade(.08,.24,x)
   if(strength>0){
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
