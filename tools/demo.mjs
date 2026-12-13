import {readFileSync,writeFileSync} from 'node:fs'
let demos=['school','contact'].map(id=>JSON.parse(readFileSync('tests/traces/'+id+'.json','utf8')))
// Equal-length windows make it possible to compare on the same instant.
for(const id of ['balanced','deep','late']){
 const ride=JSON.parse(readFileSync('tests/traces/'+id+'.json','utf8'))
 const ticks=950
 if(ride.ticks<ticks||ride.version!==8)throw Error('Rebuild the practice inputs with tests/line.ts --traces')
 demos.push({...ride,ticks,steps:ride.steps.filter(q=>q.tick<=ticks),events:ride.events.filter(q=>q.tick<=ticks&&q.type!==17),result:{time:0,status:0,score:0}})
}
// Leave the horse stationary at X after the accepted salute.
const centre=JSON.parse(readFileSync('tests/traces/test.json','utf8'))
const salute=centre.marks[1].tick,stop=salute+218
const neutral={tick:salute+1,input:[0,0,0,0,0,0,1,0]}
demos.push({...centre,id:'salute',ticks:stop,steps:[...centre.steps.filter(q=>q.tick<=salute),neutral],
 events:centre.events.filter(q=>q.tick<=salute),marks:centre.marks.slice(0,2),result:{time:0,status:0,score:0}})
writeFileSync('public/rounds.json',JSON.stringify(demos))
// The archive contains only the useful part of the recovery from a refusal.
// Keep the original course clock, absolute event ticks and inputs intact.
const field=JSON.parse(readFileSync('tests/traces/return.json','utf8'))
const ticks=7420
writeFileSync('public/recovery.json',JSON.stringify({...field,ticks,steps:field.steps.filter(q=>q.tick<=ticks),events:field.events.filter(q=>q.tick<=ticks),result:{time:0,status:0,score:0}}))
