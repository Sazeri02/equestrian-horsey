import {readFileSync,writeFileSync,copyFileSync,mkdirSync} from 'node:fs'
const folder=process.env.MIX||'../mix',out=process.env.OUT||'../staged99/kit'
mkdirSync(out,{recursive:true})
const captions=[
 'The left hind catches the back rail. The cup clicks as it releases. The low knock and smaller rebound follow after the forefeet land.',
 'The same line with a clear back rail. The last approach beat is followed by a gap of almost nine tenths of a second before the first landing hoof.',
 'At working trot each diagonal pair lands together. Notice how the sand softens the strike and the toe leaves a short brushing sound.',
 'The first landing in water creates a sharp splash. Listen for the droplets after each strike, then the return to dry ground.'
]
const marks=[[[1271,'Cup'],[1321,'Ground'],[1343,'Bounce']],[[1181,'Last beat'],[1286,'Landing']],[[502,'Left fore + right hind'],[545,'Right fore + left hind']],[[21407,'Splash'],[21519,'Last wet step']]]
const tracks=JSON.parse(readFileSync(folder+'/listen.json')).map(({id,bins,first,hits},i)=>{
 copyFileSync(folder+'/'+id+'.wav',out+'/mix-'+id+'.wav')
 const cues=marks[i].map(([tick,title])=>{
  if(!hits.some(h=>h.tick===tick))throw Error(id+' missing event '+tick)
  return [(tick-first)/120,title]
 })
 return {id,bins,marks:cues,caption:captions[i]}
})
writeFileSync(out+'/listen.html',readFileSync('tools/studio/listen.html','utf8').replace('LISTEN_DATA',JSON.stringify(tracks)))
