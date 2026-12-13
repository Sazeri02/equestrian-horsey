// Run after pace.mjs for both the archived and current build.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const [older='912',newer='913']=process.argv.slice(2)
const dir=id=>'../review/stadium-'+id+'/'
const read=(id,f)=>JSON.parse(readFileSync(dir(id)+f+'.json','utf8'))
const before=read(older,'movie'),after=read(newer,'movie')
assert.equal(before.length,144)
assert.equal(after.length,144)
const fields=(a,b,keys)=>{for(const k of keys)assert.ok(a[k]!=null&&a[k]===b[k],a.name+' '+k)}
const shared=['name','id','cam','tick','status','horseTriangles']
for(let i=0;i<144;i++){
 const a=before[i],b=after[i]
 assert.equal(b.horseTriangles,80000)
 if(i<96)assert.equal(b.next,4)
 fields(a,b,[...shared,'hash','next','u','v','yaw','backend'])
 assert.equal(b.tick,i<96?1660+5*i:514+5*(i-96))
 assert.equal(b.cam,i<96?0:3)
}
for(const [rev,data] of [[older,before],[newer,after]])assert.equal(data.at(-1).tick,749)
const sum=(rows,key)=>rows.reduce((sum,r)=>sum+r[key],0)
console.log('Matched all 144 state, pose and camera hashes. Follow heading change (deg)',(after[95].yaw-after[0].yaw)*180/Math.PI)
for(const key of ['calls','triangles'])console.log('mean '+key,sum(before,key)/144,sum(after,key)/144)
const photos=[read(older,'photos'),read(newer,'photos')]
assert.deepEqual(photos.map(set=>set.length),[10,10])
console.log('View / tick / draws before and after / triangles before and after')
for(let i=0;i<10;i++){
 const a=photos[0][i],b=photos[1][i]
 fields(a,b,[...shared,'lh','rh','revision','detail'])
 console.log(b.name,b.tick,a.calls,b.calls,a.triangles,b.triangles)
}
if(process.argv.includes('--join'))execFileSync('ffmpeg',['-y','-loglevel','error',...[older,newer].flatMap(id=>['-framerate','24','-i',dir(id)+'%04d.png']),'-filter_complex','hstack=inputs=2','-frames:v','144','-c:v','libx264','-crf','15','-threads','2','-movflags','+faststart','-pix_fmt','yuv420p',dir(newer)+'comparison.mp4'])
