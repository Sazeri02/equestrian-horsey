import {arc,gate,length,type Course,type Gate,type P} from './courses'

// Each line has a south and north abscissa. Paired turns meet the
// longitudinal lines at a vertical tangent. The middle of a line can
// cross another line, so keep the crossings clear when placing fences.
type Plan=[name:string,advice:string,south:number[],north:number[],ends:number[],stations:number[][],water:number]
const plans:Plan[]=[
 ['Attica Cup','Straighten for the early double. Look across the centre before turning for home.',[-34,-11,12,34],[-34,12,-11,34],[30,-34,30],[[-30,-12,-1,18],[17,-18],[-15,16],[17,1,-15,-26]],8],
 ['Emperor’s Trophy','Keep the canter together through the treble. Open up on the final approach.',[34,11,-12,-34],[34,10,-14,-34],[36,-32,38],[[-30,-9,12,23],[21,3,-8,-19],[-19,1,20],[24,5,-11,-28]],10],
 ['Foothills Classic','Ride the outside sweep to the water and shorten before the return double.',[-33,12,-11,34],[-33,-11,12,34],[37,-32,37],[[-32,-14,5,23],[23,-18],[-19,20],[21,10,-9,-26]],3],
 ['Liffey Challenge','Prepare for the short turn by the iron stand. Save a stride for the last spread.',[32,9,-14,-36],[32,12,-8,-30],[31,-36,39],[[-27,-7,13],[17,-3,-14,-25],[-20,-9,9,24],[23,6,-11,-27]],2],
 ['Pine Terrace','Find the new line after the long bend. Stay centred through the last combination.',[-32,-10,13,35],[-32,13,-10,35],[28,-36,28],[[-31,-15,1,12],[15,-19,-30],[-16,15],[14,-2,-13,-24]],0],
 ['Grand Nave','Keep a compact canter in the double, then aim down the glass gallery.',[35,13,-9,-32],[35,6,-16,-37],[36,-39,35],[[-28,-7,4,21],[22,4,-14,-25],[-25,-4,15],[21,3,-8,-26]],0],
 ['Yacht Club Cup','Hold the harbour bend. Rebalance before the final combination.',[-31,-9,11,32],[-31,-11,10,35],[39,-37,33],[[-32,-11,10,21],[25,5,-14,-25],[-21,0,20],[18,-1,-18,-29]],0],
 ['Pearl Classic','Take the long diagonal under lights and collect before the home doubles.',[34,-12,11,-35],[34,11,-12,-35],[34,-33,34],[[-31,-15,-4,17],[19,-19],[-18,17],[19,8,-11,-22]],0],
 ['Palexpo Masters','Stay straight through the treble and set up the turn under the light bridges.',[-36,-16,6,31],[-36,-12,12,34],[37,-35,36],[[-29,-10,8,19],[22,5,-6,-17],[-22,-3,15],[23,4,-16,-27]],0],
 ['Chelsea Trophy','Ride forward through the central crossing. Take back before the last spread.',[33,11,-11,-33],[33,-11,11,-33],[29,-35,29],[[-31,-14,-3,14],[16,-18],[-15,15],[16,-1,-12,-28]],0]
]
const sprints:Plan[]=[
 ['Laurel sprint','Settle the double before the sweeping last turn.',[-31,-9,29],[-31,-9,29],[35,-29],[[-24,0,15],[17,6,-15],[-13,9,26]],0],
 ['Kaiser sprint','Hold the first turn tight. Let the stride open on the last line.',[30,6,-29],[30,5,-30],[24,-33],[[-29,-9,8],[9,-12],[-17,-6,17]],0],
 ['Spruce sprint','Lengthen up the first line and recover for the final pair.',[-34,1,23],[-34,2,30],[29,-37],[[-27,-5,12],[14,-6,-20],[-19,2,13]],0],
 ['Clover sprint','Balance the short bend after the double.',[-29,-8,20],[-29,-7,33],[37,-22],[[-24,-1,10],[21,-5],[-8,12,29]],0],
 ['Borghese sprint','Turn early onto the middle line, then push for home.',[31,-2,-28],[31,-4,-30],[26,-27],[[-25,-4,7],[10,-10],[-11,10,28]],0],
 ['Vault sprint','Meet the double straight after the first turn.',[-26,5,34],[-26,16,35],[27,-33],[[-24,3,14],[11,0,-16],[-18,4,24]],0],
 ['Marina sprint','Protect the outside shoulder through the tight harbour turn.',[27,6,-21],[27,4,-30],[40,-25],[[-29,-11,9,20],[25,-8],[-9,11,28]],0],
 ['Moonlit sprint','Look for the inside line after the third fence.',[-32,7,31],[-32,-5,27],[33,-34],[[-24,-4,16],[16,-3,-14],[-17,7,25]],0],
 ['Lac sprint','Collect through the double and accelerate past the suites.',[35,2,-21],[35,15,-33],[31,-34],[[-26,-3,8],[15,-10],[-18,0,17,28]],0],
 ['Thames sprint','Stay forward on the sweeping bend and shorten into the last double.',[-28,-4,34],[-28,2,26],[24,-30],[[-29,-9,8],[8,-14],[-15,7,18]],0]
]
function build([name,question,south,north,ends,stations,water]:Plan,site:number,off:boolean):Course{
 const heights=[1.25,1.34,1.29,1.39,1.31,1.37,1.27]
 const start:P=[south[0],-47],route:P[]=[start],g:Gate[]=[gate(start,[0,1])]
 let num=0
 for(const [i,row] of stations.entries()){
  const sign=i%2?-1:1
  const from=ends[i-1]??start[1],to=ends[i]??(sign*45)
  const a=sign===1?south[i]:north[i],b=sign===1?north[i]:south[i]
  const point=(v:number):P=>{
   const t=(v-from)/(to-from)
   return [a+(b-a)*t*t*(3-2*t),v]
  }
  const n=Math.ceil(Math.hypot(to-from,b-a)/.42)
  for(let j=1;j<=n;j++)route.push(point(from+(to-from)*j/n))
  for(const [j,v] of row.entries()){
   const t=(v-from)/(to-from),dx=6*t*(1-t)*(b-a)/(to-from)
   const y=sign/Math.hypot(1,dx)
   const part=Math.abs(v-row[j-1])<13?g.at(-1)!.part+1:Math.abs(v-row[j+1])<13?1:0
   if(part<2)num++
   const effort=g.length,style=effort===1?1:(num*3+site+(off?1:0))%7
   const open=water===effort,spread=!part&&(effort+site)%3===1
   const h=heights[(effort+2*site)%7]
   g.push(gate(point(v),[dx*y,y],num,open?.12:h,open?2.75:spread?1.04:0,style,part,open?2:1,open?4.8:4.3))
  }
  if(i<ends.length){
   const next=sign===1?north[i+1]:south[i+1],theta=b<next?Math.PI:0
   arc(route,(b+next)/2,to,Math.abs(b-next)/2,theta,theta+sign*Math.sign(b-next)*Math.PI)
  }
 }
 g.push(gate(route.at(-1)!,[0,off?1:-1],num+1))
 const len=length(route)
 return {id:'gp'+site+(off?'s':'m'),name,question,mode:off?3:0,night:false,route,g,spawn:[start[0],-54],yaw:0,len,limit:Math.ceil(len/(off?6.12:5.52))}
}
export const tour=plans.map((p,i)=>[build(p,i,false),build(sprints[i],i,true)])
