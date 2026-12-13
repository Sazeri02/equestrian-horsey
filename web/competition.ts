import {Course,ring,schooling,dressage,xc,sector} from '../content/courses'
import {rand} from './mesh'
import {overTime,point,timed} from './judging'
export const pairs=[
 {horse:'Thalia',name:'Elena Vardis',team:'GRE',bib:124,desc:'Dark bay warmblood · Balanced canter, responsive to a half-halt.'},
 {horse:'Orion',name:'Marcus Bell',team:'GBR',bib:209,desc:'Black warmblood · A long stride with more time needed to rebalance.'},
 {horse:'Sienna',name:'Marta Rovelli',team:'ITA',bib:316,desc:'Chestnut mare · Shorter strides and precise turns on tight lines.'}]
export const gp=dressage('gp','Grand Prix'),special=dressage('special','Grand Prix Special'),music=dressage('music','Freestyle'),eventTest=dressage('event','Eventing dressage')
export const practice=[schooling,dressage('test','Schooling test'),sector(10,12,'Water complex'),sector(22,24,'Narrow or wide'),xc]
export const programs=[
 {id:'jump',name:'Individual championship',stages:ring.slice(0,5),desc:'Three qualifiers · Final A and B'},
 {id:'short',name:'Condensed final',stages:ring.slice(3,5),desc:'Two rounds under floodlights'},
 {id:'team',name:'Team jumping',stages:[ring[0],ring[1]],desc:'Best three of four per nation'},
 {id:'dress',name:'Individual dressage',stages:[gp,special,music],desc:'Grand Prix · Special · Freestyle'},
 {id:'event',name:'Three-day event',stages:[eventTest,xc,ring[0],ring[3]],desc:'Dressage · 5,570 m · Two stadium tests'}]
export const disciplines=[
 {title:'Jumping',courses:[schooling,...ring],programs:[0,1,2]},
 {title:'Dressage',courses:[practice[1],gp,special,music],programs:[3]},
 {title:'Eventing',courses:[eventTest,xc,practice[2],practice[3]],programs:[4]}]
export type Result={status:number,score:number,time:number}
export type Rival={name:string,team:string,bib:number,risk:number,results:Result[],out:boolean,total:number,player:boolean}
export type Standing={team:string,total:number,names:string[],drop:string[]}
export type Session={id:string,horse:number,stage:number,seed:number,field:Rival[],teams:Standing[],ended:boolean,reason:string,fatigue:number}
const first=['Clara','Noah','Julia','Iris','Jo','Lina','Max','Fiona','Kara','Hugo','Ivo','Nina','Dani','Maya','Ana','Alix','Theo','Lucas','Nora','Luis','Dario']
const teams=['GRE','ITA','GBR','GER','USA','CAN','NZL','AUT','BRA','FRA','ESP','BEL','SWE','DEN','AUS','SUI','NED','IRL']
const last=['Asteri','Fiore','Vale','Heller','Castro','Page','Winter','Hart','Freire','Legrand','Rosa','Delcourt','Sund','Holm','Lane','Berger','Vos','Quill']
export function create(id:string,horse:number,seed=20482):Session{
 let field:Rival[]=[],p=pairs[horse],r=rand(seed)
 teams.forEach((team,i)=>{
  for(let j=0;j<(id==='event'?5:4);j++){
   const player=team===p.team&&j===0
   field.push({team,bib:player?p.bib:401+field.length,name:player?p.name:first[(j*3+i)%first.length]+' '+last[i],results:[],risk:r(),total:0,player,out:false})
  }
 })
 for(let j=field.length-1;j>0;j--){let k=Math.floor(r()*(j+1));[field[j],field[k]]=[field[k],field[j]]}
 return {id,horse,stage:0,seed,field,teams:[],ended:false,reason:'',fatigue:0}
}
export const convert=(score:number)=>Math.round((100-score)*15)/10
export const mean=(r:Result[])=>r.reduce((s,v)=>s+v.score,0)/r.length
export function rivalResult(q:Rival,c:Course,seed:number):Result{
 let r=rand(seed+q.bib*1234567),h=q.risk
 if(c.mode===1){
  const duration=c.id==='gp'?340:c.id==='special'?420:c.id==='music'?342:c.id==='event'?106:135
  return {status:1,score:52+h*21+r()*10,time:duration*(.94+r()*.14)}
 }
 let time=Math.round(100*c.len/((c.mode===2?8.84:5.48)+.92*r()+h*.35))/100
 let score=0,stops=0
 for(let g of c.g)if(g.k&&!g.alt){
  if(r()<.008+.013*(1-h))stops++
  else if(c.mode!==2&&r()<(.11-.07*h)*g.h+(g.k===2?.08:0))score+=4
 }
 time+=stops*9
 score+=c.mode===2?20*stops+(stops>1?20:0):4*stops
 score=point(score+overTime(time,c.limit,c.mode))
 return {score,status:stops>=(c.mode===2?3:2)?2:time>2*c.limit?4:1,time}
}
export function compare(s:Session,a:Rival,b:Rival){
 const ra=a.results.at(-1),rb=b.results.at(-1)
 return Number(a.out)-Number(b.out)||(s.id==='dress'?timed(b.total)-timed(a.total):timed(a.total)-timed(b.total))||
 (s.id==='dress'?timed(rb?.score||0)-timed(ra?.score||0):timed(ra?.time||0)-timed(rb?.time||0))
}
export function order(s:Session){return [...s.field].sort((a,b)=>compare(s,a,b))}
export const placeOf=(s:Session,rows:Rival[],r:Rival)=>r.out?0:1+rows.findIndex(q=>!compare(s,r,q))
export function teamSheet(field:Rival[]){
 const list:Standing[]=[]
 for(const team of teams){
  let q=field.filter(o=>o.team===team).sort((a,b)=>Number(a.out)-Number(b.out)||a.total-b.total)
  const counted=q.filter(a=>!a.out).slice(0,3)
  list.push({team,total:counted.length===3?counted.reduce((s,a)=>s+a.total,0):99999,names:counted.map(a=>a.name),drop:q.filter(a=>!counted.includes(a)).map(a=>a.name)})
 }
 return list.sort((a,b)=>a.total-b.total)
}
export function advance(s:Session,player:Result,fatigue:number){
 if(s.ended)return s
 const program=programs.find(q=>q.id===s.id)!,idx=s.stage,c=program.stages[idx]
 for(let row of s.field){
  if(row.out)continue
  let r=row.player?{...player}:rivalResult(row,c,s.seed+idx*17)
  if(s.id==='event'&&idx===0)r.score=convert(r.score)
  row.results.push(r)
  if(r.status!==1)row.out=true
  row.total=s.id==='dress'?mean(row.results):s.id==='jump'&&idx===3?r.score:row.total+r.score
 }
 if(s.id==='team'||s.id==='event'&&idx<3)s.teams=teamSheet(s.field)
 let ranked=order(s).filter(row=>!row.out),p=s.field.find(a=>a.player)!
 s.reason=p.out?player.status===6?'Retired':player.status===7?'Withdrawn':'Eliminated':''
 if(s.id==='jump'&&idx===2){
  let quota:Record<string,number>={},count=0
  for(let r of ranked){
   quota[r.team]=(quota[r.team]||0)+1
   r.out=quota[r.team]>3||++count>45
  }
  if(p.out)s.reason='Outside the top 45 or national quota'
 }
 let cap=s.id==='jump'&&idx===3?20:s.id==='event'&&idx===2?25:0
 if(cap){
  for(let i=cap;i<ranked.length;i++)if(ranked[i].total>ranked[cap-1].total||s.id==='event')ranked[i].out=true
  if(p.out)s.reason='Outside the top '+cap
 }
 s.stage++;s.fatigue=fatigue*.4;s.ended=p.out||s.stage>=program.stages.length
 if(!s.reason)s.reason=s.ended?'Championship complete':'Qualified for '+program.stages[s.stage].name
 return s
}
