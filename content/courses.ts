export type P=[number,number]
export type Gate={p:P,d:P,w:number,h:number,l:number,k:number,num:number,part:number,alt:number,style:number}
export type Course={circuit?:{site:number,mount:number,sand:boolean,floodlights?:true},id:string,name:string,mode:number,night:boolean,route:P[],g:Gate[],spawn:P,yaw:number,limit:number,len:number,question:string}
export const len=(a:P,b:P)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export const terrain=(u:number,v:number)=>2.7*Math.sin(u*.016)*Math.cos(v*.011)+1.9*Math.sin(v*.022)+.43*Math.sin((u+v)*.045)
export const label=(g:Gate)=>!g.k?g.num?'Finish':'Start':g.num+(['','A','B','C'][g.part]||'')+(g.alt?' • wide':'')
export function length(p:P[],hill=false){let d=0;for(let j=1;j<p.length;j++)d+=Math.hypot(len(p[j-1],p[j]),hill?terrain(...p[j])-terrain(...p[j-1]):0);return d}
export function line(p:P[],b:P){
 let a=p[p.length-1],n=Math.ceil(len(a,b)/.65)
 for(let i=1;i<=n;i++)p.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);return p
}
export function arc(p:P[],x:number,y:number,r:number,a:number,b:number){
 let n=Math.ceil(Math.abs(b-a)*r/.45)
 for(let i=1;i<=n;i++){let t=a+(b-a)*i/n;p.push([x+r*Math.cos(t),y+r*Math.sin(t)])}return p
}
export const gate=(p:P,d:P,num=0,h=0,l=0,style=0,part=0,k=h?1:0,w=k?4:9,alt=0):Gate=>({p,d,num,h,l,style,part,k,w,alt})
const pi=Math.PI
function school(id:string,name:string,question:string):Course{
 let g:Gate[]=[gate([-30,-47],[0,1])],route:P[]=[[-30,-47]]
 const fence=(x:number,y:number,d:number,num:number,h:number,l=0,style=num,part=0)=>g.push(gate([x,y],[0,d],num,h,l,style,part))
 fence(-30,-25,1,1,.8,0,1)
 if(id==='intro'){
  line(route,[-30,-8]);g.push(gate([-30,-8],[0,1],2))
 }else{
  fence(-30,3,1,2,.9,.75,3);fence(-30,23,1,3,.95,0,2)
  fence(0,1,-1,4,.95,0,4);fence(0,-23,-1,5,1,.85,0)
  fence(30,-6,1,6,.85,0,5,1);fence(30,4.8,1,6,.9,0,5,2)
  fence(30,26,1,7,1,0,6);g.push(gate([30,43],[0,1],8))
  line(route,[-30,23]);arc(route,-15,23,15,pi,0);line(route,[0,-23]);arc(route,15,-23,15,pi,pi*2);line(route,[30,43])
 }
 return {id,name,mode:0,night:false,question,g,route,spawn:[-30,-54],yaw:0,len:length(route),limit:id==='intro'?20:55}
}
export const intro=school('intro','The first fence','Find a steady canter, then clear the blue vertical.')
export const schooling=school('school','Schooling round','Keep the rhythm through two sweeping turns and a two-stride double.')
// Each row starts a new track. A turn joins consecutive tracks at the specified station.
function arena(id:string,name:string,question:string,X:number[],V:number[],ys:number[][],seed:number,night=false,off=false):Course{
 let route:P[]=[[X[0],V[0]]],g=[gate(route[0],[0,1])],num=0
 X.forEach((x,i)=>{
  const sign=i%2?-1:1
  ys[i].forEach((y,j)=>{
   let part=j>0&&Math.abs(y-ys[i][j-1])<13?g[g.length-1].part+1:0
   if(!part){num++;if(Math.abs(y-ys[i][j+1])<13)part=1}
   let style=(num+seed)%7,water=!off&&num===5+seed%3&&!part
   g.push(gate([x,y],[0,sign],num,water?.12:1.02+seed*.045+(num%3)*.06,water?2.7:(style%3===1&&!part?1.04:0),style,part,water?2:1,water?4.8:4.3))
  })
  line(route,[x,V[i+1]])
  if(i<X.length-1){
   const b=X[i+1];let a=x<b?pi:0
   arc(route,(x+b)/2,V[i+1],Math.abs(x-b)/2,a,a+(x<b?-1:1)*sign*pi)
  }
 })
 g.push(gate(route.at(-1)!,[0,X.length%2?1:-1],num+1))
 // Vary the tracks by a smooth lateral offset. Both tangent and station follow the same change.
 const offset=(v:number)=>off?6.2*Math.sin((v+34)*.052):[0,0,4.7,-3.8,6.55,-5.68][seed]*Math.sin((v+seed*6)*(.038+.0025*seed))
 const turn=(v:number)=>Math.atan((offset(v+.01)-offset(v-.01))/.02)
 const shaped=route.map(([x,v])=>[x+offset(v),v] as P)
 for(let item of g){
  const [x,v]=item.p,t=turn(v),sgn=item.d[1];item.p=[x+offset(v),v];item.d=[sgn*Math.sin(t),sgn*Math.cos(t)]
 }
 const l=length(shaped)
 return {id,name,question,mode:off?3:0,night,route:shaped,g,spawn:[X[0]+offset(V[0]-6),V[0]-6],yaw:turn(V[0]),len:l,limit:Math.ceil(l/(off?6.2:5.5))}
}
export const ring=[
 arena('a','Olive grove','Choose the right stride before the double.',[-33,-11,11,33],[-47,32,-31,32,-46],[[-31,-15,1,17],[17,-2,-13],[-16,4,21],[17,-3,-24]],1),
 arena('b','Aegean lines','Ride an even pace on the long sides. Leave room on the water approach.',[34,12,-12,-34],[-47,36,-35,31,-44],[[-31,-10,12,23],[21,0,-19],[-18,6,21],[15,-5,-25]],2),
 arena('c','The silver drachma','Meet the middle element of the treble under floodlights.',[-34,-10,13,34],[-47,30,-33,33,-45],[[-29,-8,13],[14,-3,-14,-25],[-18,-3,12,25],[16,-4,-24]],3,true),
 arena('d','Final A','Save balance for the last turn and find the centre of each spread.',[33,10,-11,-33],[-48,35,-32,36,-44],[[-32,-15,2,19],[21,1,-19],[-16,1,12,23],[20,-1,-22]],4,true),
 arena('e','Final B','Straighten early for the last double.',[-32,-12,10,32],[-47,38,-33,32,-46],[[-30,-10,13,24],[9,-7,-22],[-17,2,19],[17,-1,-12,-29]],5,true),
 arena('off','Against the clock','Take the inside line after two or make a wider, faster turn.',[-28,0,28],[-43,21,-24,42],[[-24,1],[2,-13],[-6,18]],2,true,true)
]
export function dressage(id:string,name:string):Course{
 return {id,name,mode:1,night:false,question:'Ride the pattern and prepare each transition. Halt at X for three seconds, then salute.',g:[gate([0,0],[0,1],0,0,0,0,0,0,4),gate([0,30],[0,1],1)],spawn:[0,-5],yaw:0,route:[[0,0],[0,60]],len:0,limit:0}
}
// A closed, C1 Catmull–Rom field loop with a short gap for the finish. Rescale horizontal axes against 3D length.
function country(){
 const pts:P[]=[[0,0],[0,200],[150,380],[410,425],[555,640],[407,852],[176,750],[9,563],[-161,675],[-287,932],[-582,854],[-581,610],[-322,475],[-200,268],[-420,166],[-666,330],[-810,128],[-575,-84],[-276,-148],[-55,-115]]
 function spline(i:number):P{let n=pts.length,l=Math.floor(i),t=i-l;return [0,1].map(j=>{
 let [a,b,c,d]=[-1,0,1,2].map(k=>pts[(l+n+k)%n][j]);return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)))
 }) as P}
 let p:P[]=Array.from({length:10000},(_,i)=>spline(i*.00198))
 for(let j=0;j<5;j++){const r=5570/length(p,true);p=p.map(([a,b])=>[a*r,b*r])}
 function station(d:number){
  let i=0;while(i<p.length-2&&d>len(p[i],p[i+1])){d-=len(p[i],p[i+1]);i++}
  const a=p[i],b=p[i+1],l=len(a,b),f:P=[(b[0]-a[0])/l,(b[1]-a[1])/l]
  return [[a[0]+d*f[0],a[1]+d*f[1]] as P,f] as const
 }
 const g=[gate(...station(0))]
 const dist=[102,294,470,599,630,852,1071,1210,1380,1520,1711,1770,1940,2081,2350,2495,2725,2890,3102,3225,3460,3692,3788,3990,4102,4284,4410,4560,4792,4930,5060,5190,5302,5390,5480]
 dist.forEach((d,i)=>{
  let [pos,f]=station(d),k=[5,9,20,30].includes(i)?4:[3,12,22].includes(i)?6:i%3===0?5:3
  let narrow=[4,23,32].includes(i)
  g.push(gate(pos,f,i+1,k===6?.25:.89+(i%4)*.065,k===6?1.6:.35,i%6,0,k,narrow?3.1:5))
  if(narrow)g.push(gate([pos[0]+8*f[1],pos[1]-8*f[0]],f,i+1,.8,.3,5,0,3,6,1))
 })
 g.push(gate(p.at(-1)!,g.at(-1)!.d,36))
 let [dx,dv]=g[0].d
 return {id:'xc',name:'Attica cross-country',mode:2,night:false,question:'Settle into gallop. Aim for 9:46 across the banks, brush and water of the southern loop.',g,route:p,spawn:[-12*dx,-12*dv] as P,yaw:Math.atan2(dx,dv),len:length(p,true),limit:586}
}
export const xc=country()
export function sector(a:number,b:number,name:string):Course{
 const fences=xc.g.filter(g=>g.k&&g.num>=a&&g.num<=b)
 const along=(g:Gate,l:number):P=>[g.p[0]+l*g.d[0],g.p[1]+l*g.d[1]]
 let f=fences[0],e=fences.filter(g=>!g.alt).at(-1)!,start=along(f,-34),finish=along(e,39)
 const near=(p:P)=>xc.route.reduce((best,v,j)=>len(p,v)<len(p,xc.route[best])?j:best,0)
 const route=xc.route.slice(near(start),near(finish)+1)
 return {...xc,id:'sector'+a,name,g:[gate(start,f.d),...fences,gate(finish,e.d,36)],route,spawn:along(f,-44),yaw:Math.atan2(...f.d),len:length(route,true),limit:Math.ceil(length(route,true)/8),question:'Prepare for the terrain and keep the red flags on your right.'}
}

// Move the suggested line to the wider flags. Preserve station indices so a player
// can take over the reins mid-sector without a discontinuity in course progress.
const branches=new WeakMap<Course,P[]>()
export function suggested(c:Course,wide=false):P[]{
 if(!wide||c.mode!==2)return c.route
 const cached=branches.get(c)
 if(cached)return cached
 const path=c.route.slice()
 for(let i=1;i<c.g.length;i++){
  const gate=c.g[i]
  if(!gate.alt)continue
  const direct=c.g[i-1],du=gate.p[0]-direct.p[0],dv=gate.p[1]-direct.p[1]
  const approach=Math.min(57,len(c.g[i-2].p,direct.p)-4)
  const depart=Math.min(58,len(c.g[i+1].p,direct.p)-4)
  for(let k=0;k<path.length;k++){
    const p=path[k],x=p[0]-direct.p[0],y=p[1]-direct.p[1]
    if(x*x+y*y>65*65)continue
    const d=x*gate.d[0]+y*gate.d[1],extent=d<0?approach:depart
    const t=Math.max(0,Math.min(1,(extent-Math.abs(d))/(extent-7)))
    if(t>0){let f=t*t*(3-2*t);path[k]=[p[0]+du*f,p[1]+dv*f]}
  }
 }
 branches.set(c,path)
 return path
}
const stations=new WeakMap<Course,Float64Array>()
export function progressAt(c:Course,j:number){
 let a=stations.get(c)
 if(!a){
  a=new Float64Array(c.route.length)
  for(let k=1;k<a.length;k++){
   const p=c.route[k-1],q=c.route[k]
   a[k]=a[k-1]+Math.hypot(len(p,q),terrain(...q)-terrain(...p))
  }
  stations.set(c,a)
 }
 return a[j]/a[a.length-1]
}
