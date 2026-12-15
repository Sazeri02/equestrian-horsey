import {arc,gate,line,length,type Course,type Gate,type P} from './courses'

// Signed circles specify the centre, radius and hand of each turn.
// Join successive arcs on their common tangent, with fences stationed
// in metres along that straight, so a change of rein can cross the arena.
type Bend=[number,number,number,number]
export type Plan=[Bend[],number[][]]
export function masters([turns,stations]:Plan,site:number,name:string,question:string,challenge=false):Course{
 const {cos,sin,atan2,asin,PI,hypot}=Math
 const [x,,r,hand]=turns[0],start:P=[x+hand*r,-47]
 const route:P[]=[start],g:Gate[]=[gate(start,[0,1])]
 let heading=PI/2,num=0
 // All original Masters combinations are exactly 11 m. Challenge
 // doubles and trebles vary the distance between adjacent centres.
 const linked=(gap:number)=>challenge?gap>=9&&gap<=12:gap===11
 const singles=stations.flatMap(row=>row.map((v,i)=>!linked(v-row[i-1])&&!linked(row[i+1]-v)))
 const options=singles.map((q,i)=>q&&i>=4&&i<singles.length-3?i+1:0).filter(Boolean)
 const water=options[site%options.length]
 for(const [j,row] of stations.entries()){
  const [u,v]=route.at(-1)!,dx=cos(heading),dy=sin(heading)
  for(const [k,dist] of row.entries()){
   const part=linked(dist-row[k-1])?g.at(-1)!.part+1:linked(row[k+1]-dist)?1:0
   if(part<2)num++
   const effort=g.length,open=water===effort,oxer=!part&&(effort+site)%3===1
   const h=challenge&&part===1&&dist<=12?1.26:challenge?[1.32,1.38,1.42,1.36,1.44,1.34,1.4][(effort*3+j+site)%7]:[1.28,1.39,1.33,1.41,1.36,1.31,1.38][(effort+site)%7]
   const depth=challenge?open?2.7+.05*(site%4):oxer?1+(site+effort)%3*.07:0:open?2.75:oxer?1.04:0
   const width=open?4.8:challenge&&part?3.85:4.3
   g.push(gate([u+dx*dist,v+dy*dist],[dx,dy],num,open?.12:h,depth,(effort*5+j+site)%7,part,open?2:1,width))
  }
  if(j===turns.length){line(route,[u,dy*45]);break}
  const [a,b,r,d]=turns[j],t=heading-PI/2*d
  line(route,[a+r*cos(t),b+r*sin(t)])
  if(j+1<turns.length){
   const [x,y,q,e]=turns[j+1]
   heading=atan2(y-b,x-a)-asin((q*e-r*d)/hypot(x-a,y-b))
  }else heading=b>0?-PI/2:PI/2
  const sweep=((heading-PI/2*d-t)*d+4*PI)%(2*PI)
  arc(route,a,b,r,t,t+d*sweep)
 }
 g.push(gate(route.at(-1)!,[0,sin(heading)],num+1))
 const len=length(route)
 return {id:(challenge?'challenge':'masters')+site,name,question,mode:0,night:false,route,g,spawn:[start[0],-54],yaw:0,len,limit:Math.ceil(len/(challenge?5.72:5.56))}
}

const plans:[string,string,...Plan][]=[
 ['Olive Crown','Balance through three right turns. Save a steady rhythm for five fences down the last line.',
  [[-22,30,10,-1],[23,7,9,-1],[-10,-36,10,-1],[7,31,13,1],[6,-27,9,1],[-26,16,11,-1],[26,37,13,-1]],
  [[18,33,44],[20,31],[14,38],[13,39,50],[12,28],[27,38],[12],[11,26,41,56,71]]],
 ['Soers Grand Medal','Use the long run to the first fence. After three left turns, change rein for the four right turns home.',
  [[22,35,9,1],[-20,0,12,1],[24,-21,13,1],[-15,35,13,-1],[2,-37,11,-1],[-23,30,9,-1],[28,2,12,-1]],
  [[47,70],[13,30],[22,33],[12,23,42],[17,41,57],[12,37],[11,30,41],[34]]],
 ['Prairie Gold','Find your rhythm early through the five opening efforts. Come back to a compact canter for the final treble.',
  [[22,39,11,1],[-3,-14,13,1],[15,31,10,-1],[18,-24,9,-1],[-20,25,9,1],[-26,-32,9,1]],
  [[16,32,43,59,75],[29,46],[11,26],[12,23,38],[21,32],[11,27,43],[34,45,56]]],
 ['Shamrock Plate','Start collected for the opening treble. Find the double immediately after the last left turn.',
  [[-19,31,9,-1],[26,7,11,-1],[-15,39,12,-1],[-3,-29,11,-1],[-16,26,10,1],[21,-40,9,1]],
  [[18,29,40,55],[26,37],[13,41],[19,39,50],[14,34],[12,39,50],[11,22,45,65]]],
 ['Pincio Trophy','Keep the shoulder up through the tight fourth bend. Sit tall before the treble.',
  [[27,30,10,1],[-22,10,10,1],[11,-39,12,1],[-27,13,9,1],[-14,-36,10,1],[-11,19,13,-1],[2,-35,9,1]],
  [[20,31,46,63],[20,36],[11,22],[25,45],[16,27,38],[22,37],[11,30],[30,45,60]]],
 ['Crystal Cup','Ride forward to the double across the gallery. Straighten early for three efforts to finish.',
  [[24,33,10,1],[2,-37,13,-1],[19,31,13,-1],[-16,-27,13,-1],[16,9,10,1],[-27,-20,11,1]],
  [[16,31,47,63],[21,48,59],[11,34,55],[43,54],[26],[24,40],[30,41,52]]],
 ['Riviera Masters','Settle the opening treble. Allow the stride to grow on the four-fence line, then collect on the left turn.',
  [[24,33,12,1],[-12,-1,12,1],[24,40,13,-1],[-11,-36,11,-1],[7,27,13,1],[-9,-34,13,-1]],
  [[17,28,39,54],[21,38],[16,27],[14,29,45,62],[11,48],[13,41],[12,49,65]]],
 ['Desert Pearl','Open up after the first vertical. Keep room to straighten before the last double.',
  [[-21,31,11,-1],[-1,-39,10,1],[15,19,12,1],[-28,-27,12,-1],[1,34,11,-1],[21,-33,10,1]],
  [[16,55,66],[12,27],[31,46],[11,22],[34,49],[11,27,43],[11,22,37,62]]],
 ['Alpine Medal','Change rein twice in the final three turns. Keep the canter even into the treble.',
  [[-19,36,11,-1],[-2,-27,13,-1],[-26,23,13,1],[24,-8,11,1],[-13,36,12,-1],[27,-16,11,1]],
  [[17,33,49,67],[12,32,43],[13,37],[11,29],[14],[14,37,48],[22,33,44]]],
 ['Serpentine Stakes','Hold the first double together. Find the treble after the fifth turn and keep enough energy for two more doubles.',
  [[-26,35,9,-1],[7,-13,13,1],[12,35,11,1],[-26,5,12,1],[28,14,9,-1],[23,-35,12,-1],[-11,36,10,1]],
  [[16,27,68],[17,28],[11,22],[17],[19,35],[15,26,37],[19,30,54],[22,33,49,64]]],
]
export const finals=plans.map(([name,question,turns,rows],i)=>masters([turns,rows],i,name,question))
