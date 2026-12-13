// Dry footing is a short compression followed by the sole rolling onto
// loose material. The two impulses share one contact and never retrigger
// the clock. Filters below are driven by different noise on every take.
export type Footing='grass'|'earth'|'sand'|'scuff'
export function footfall(kind:Footing,take:number,rate:number){
 const earth=kind==='earth',sand=kind==='sand',lift=kind==='scuff'
 let seed=Math.imul(take+317,1597334677)^(earth?53:sand?67:lift?73:83)
 const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296}
 const vary=(a:number,b:number)=>a+(b-a)*random()
 const {exp,PI,sin}=Math
 // A damped band of soil movement. The width of the pass band is
 // comparable to its centre frequency, so no stable note rings out.
 function band(freq:number,q:number){
  const w=2*PI*freq/rate,alpha=sin(w)/(2*q),a=1/(1+alpha)
  const b=alpha*a,c=2*Math.cos(w)*a,d=(alpha-1)*a
  let x=0,x2=0,y=0,y2=0
  return (n:number)=>{
   const t=b*(n-x2)+c*y+d*y2
   x2=x;x=n;y2=y;y=t
   return t
  }
 }
 const depth=vary(.87,1.11)*(earth?1.18:sand?.87:1)
 const base=band(88*depth,.84),chest=band(153*depth,1.08),hollow=band(294*depth,1.27)
 const grit=band(vary(500,825)*(sand?1.22:1),.86),leaf=band(vary(1180,1880),.94)
 const delay=vary(.008,.023),spread=vary(.89,1.15),duration=(sand?.26:lift?.156:.211)*spread
 const pcm=new Float32Array(Math.ceil(rate*duration))
 const edge=earth?.29:sand?.11:.18
 let fibres=0,low=0,prev=0,peak=0,energy=0
 for(let i=0;i<pcm.length;i++){
  const t=i/rate,dt=t/spread,u=Math.max(0,t-delay)
  const n=random()*2-1
  // Short irregular clusters of torn turf or grit scattering.
  fibres*=.986
  if(random()<(sand?.018:.009))fibres+=random()*.57
  const pressure=(1-exp(-dt*530))*exp(-dt*27)
  const roll=(1-exp(-u*295))*exp(-u*44)
  const earthNoise=base(n)*3.1+chest(n)*1.84
  const sole=hollow(n)*1.34+grit(n)*edge
  const surface=leaf(n)*.28+.36*(n-prev)
  prev=n
  const crunch=surface*(.32+fibres)*(1-exp(-dt*91))*exp(-dt*(sand?19:30))
  const hit=(earthNoise*(pressure+.38*roll)+sole*(pressure*exp(-dt*38)+roll*.48))
  const raw=lift?crunch+.23*sole*roll:hit+crunch*(sand?.61:earth?.15:.27)
  // Soften the top end of sand and grass. A fresh low-pass memory
  // for each contact prevents the last step bleeding into a seek.
  low+=(raw-low)*(earth?.41:sand?.29:.32)
  const value=low*Math.min(1,(duration-t)*130)
  pcm[i]=value;peak=Math.max(peak,Math.abs(value));energy+=value*value
 }
 const rms=Math.sqrt(energy/pcm.length)
 const scale=Math.min(.91/peak,(lift?.123:.108)/rms)
 for(let i=0;i<pcm.length;i++)pcm[i]*=scale
 return pcm
}
