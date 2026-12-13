import {Course,Gate,xc,sector,len,gate,length,P} from './courses'

// One ground plan, reused in connected schools and the full event. Callsigns
// and question groupings are original to this route.
export const sectors=[
 {a:1,b:3,name:'Opening gallop',cue:'Find a steady rhythm on the gentle left bend before the first brush.'},
 {a:4,b:6,name:'Ditch and fork',cue:'Pick your flags before the ditch. The narrow timber follows in 31 m.'},
 {a:7,b:9,name:'Ridge path',cue:'Stay straight through the brush, then follow the curve down to the timber.'},
 {a:10,b:12,name:'Water complex',cue:'Balance for the bank at 10. Cross the water at 11 and organise the exit to 12.'},
 {a:13,b:16,name:'Upper meadow',cue:'Open your stride after the ditch and settle before the brush.'},
 {a:17,b:21,name:'Western banks',cue:'Keep a rhythm across the long bends and collect before the last bank.'},
 {a:22,b:24,name:'Narrow or wide',cue:'Choose a line for the narrow timber at 24. Wider flags give more room.'},
 {a:25,b:28,name:'Second crossing',cue:'Ride the brush straight and find your line across the shallows at 26.'},
 {a:29,b:32,name:'Olive turn',cue:'Prepare for the bank at 31 before you turn towards home.'},
 {a:33,b:35,name:'Home stretch',cue:'Decide on a route before 33, then rebalance for the last two efforts.'}
]
export const profile=(g:Gate)=>g.num===11||g.num===26?'Water entry':g.k===4?'Bank':g.k===5?'Brush':g.k===6?'Ditch':g.w<4?'Narrow timber':'Timber'
export const segment=(n:number)=>sectors.find(k=>k.a<=n&&n<=k.b)!
export const fieldIndex=(n:number)=>xc.g.find(g=>g.num===n&&!g.alt)!

// Short schools include a straight approach. Neighbouring questions are
// excluded on purpose, including the ditch before the narrow fifth.
function one(g:Gate):Course{
 const point=(l:number):P=>[g.p[0]+l*g.d[0],g.p[1]+l*g.d[1]]
 const route=Array.from({length:171},(_,i)=>point(i*.5-46)),fences=xc.g.filter(q=>q.num===g.num&&q.k)
 const l=length(route,true)
 return {...xc,id:'field'+g.num,name:'Fence '+g.num+' · '+profile(g),route,g:[gate(route[0],g.d),...fences,gate(route.at(-1)!,g.d,36)],spawn:point(-61),yaw:Math.atan2(...g.d),len:l,limit:Math.ceil(l/8),question:fences.length>1?'Aim between one pair of flags. Both routes earn this number.':g.k===6?'Meet the near edge straight and carry enough pace over the ditch.':g.k===4?'Rebalance before the bank and give the neck room over the crest.':g.num===11||g.num===26?'Keep a straight line through the splash and ride out of the water.':'Establish a rhythm before the start and ride through the finish.'}
}
export const singles=xc.g.filter(g=>g.k&&!g.alt).map(one)
export const linked=sectors.map(({a,b,name,cue})=>{
 const c=sector(a,b,name)
 // Preserve the existing practice recordings. For the new loops, put
 // timing flags across the local trail tangent, including at sharp turns.
 if(a!==10&&a!==22){
  const path=c.route
  function tangent(p:P,q:P):P{return [(q[0]-p[0])/len(p,q),(q[1]-p[1])/len(p,q)]}
  const d=tangent(path[0],path[1])
  c.g[0]=gate(path[0],d)
  c.g[c.g.length-1]=gate(path.at(-1)!,tangent(path.at(-2)!,path.at(-1)!),36)
  c.spawn=[path[0][0]-14*d[0],path[0][1]-14*d[1]]
  c.yaw=Math.atan2(...d)
 }
 c.question=cue
 return c
})
// First and last gates are timing lines. Stations stay in course space
// across alternatives so pace and inspection use the same numbered questions.
const cache=new WeakMap<Course,Map<number,number>>()
export function stationIndex(c:Course,g:Gate){
 let found=cache.get(c)
 if(!found){
  found=new Map()
  for(const q of c.g.filter(v=>v.k&&!v.alt)){
   let near=0
   for(let k=1;k<c.route.length;k++)if(len(c.route[k],q.p)<len(c.route[near],q.p))near=k
   found.set(q.num,near)
  }
  cache.set(c,found)
 }
 return found.get(g.num)??(g.num?c.route.length-1:0)
}
