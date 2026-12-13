import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:1280,height:720}})
p.on('pageerror',e=>{console.log('ERROR',e);process.exitCode=1});p.on('console',e=>{if(e.type()==='error')console.log(e.text())})
await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/gallery.html')
await p.waitForFunction(()=>window.frame!==undefined)
mkdirSync('../review',{recursive:true})
const shots=[['school',0,6,'bridle'],['school',475,7,'headon'],
 ['school',433,3,'canter'],['school',470,0,'chase'],['school',627,3,'compress'],['school',675,3,'apex'],['school',716,3,'land'],
 ['school',5768,0,'finish-gate'],['school',5768,8,'board'],['contact',1270,3,'before'],['contact',1292,3,'after'],['test',1630,3,'halt'],['test',4150,5,'diagonal'],['c',2650,0,'night'],['c',2834,5,'relief'],['xc',21355,0,'water'],['xc',21488,3,'exit']]
try{
const report={}
for(let args of process.argv.includes('--portraits')?shots.slice(0,2):shots){
 const name=args[3]
 const f=await p.evaluate(a=>window.frame(...a),args.slice(0,3));report[name]=f
 await p.screenshot({path:'../review/'+name+'.jpg',quality:94})
 if(f.horseTriangles!==80000)throw new Error('Unexpected mesh at '+name)
 console.log(name,f.triangles,f.detail,f.horseTriangles)
}
const lite=await p.evaluate(()=>window.frame('school',0,6,true))
if(lite.horseTriangles!==18000)throw new Error('Expected compact model in Performance')
report['bridle-performance']=lite
await p.screenshot({path:'../review/bridle-performance.jpg',quality:94})
writeFileSync(process.argv.includes('--portraits')?'../review/portraits.json':'../review/data.json',JSON.stringify(report,null,2))
if(process.argv.includes('--perf')){
 await p.setViewportSize({width:960,height:540})
 let perf=await p.evaluate(()=>window.perf())
 writeFileSync('../review/perf.json',JSON.stringify(perf,null,2))
 console.log('done',perf.times.length)
}
}finally{await b.close()}
