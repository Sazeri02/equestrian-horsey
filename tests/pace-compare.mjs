// Run after pace.mjs for both the archived and current build.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const [older='911',newer='912']=process.argv.slice(2)
const dir=id=>'../review/pace-'+id+'/'
const read=(id,f)=>JSON.parse(readFileSync(dir(id)+f+'.json','utf8'))
const before=read(older,'movie'),after=read(newer,'movie')
assert.equal(before.length,120)
assert.equal(after.length,120)
const fields=(a,b,keys)=>{for(const k of keys)assert.ok(a[k]!=null&&a[k]===b[k],a.name+' '+k)}
const shared=['name','id','cam','tick','status','horseTriangles']
for(let i=0;i<120;i++){
 const a=before[i],b=after[i]
 fields(a,b,[...shared,'hash','yaw','backend'])
 assert.equal(b.tick,i<60?1660+5*i:466+5*(i-60))
 assert.equal(b.cam,i<60?0:3)
}
const sum=(rows,key)=>rows.reduce((sum,r)=>sum+r[key],0)
console.log('Matched all 120 state, pose and camera hashes. Follow heading change (deg)',(after[59].yaw-after[0].yaw)*180/Math.PI)
for(const key of ['calls','triangles'])console.log('mean '+key,sum(before,key)/120,sum(after,key)/120)
const photos=[read(older,'photos'),read(newer,'photos')]
assert.deepEqual(photos.map(set=>set.length),[9,9])
console.log('View / tick / draws before and after / triangles before and after')
for(let i=0;i<9;i++){
 const a=photos[0][i],b=photos[1][i]
 fields(a,b,[...shared,'lh','rh','revision','detail'])
 console.log(b.name,b.tick,a.calls,b.calls,a.triangles,b.triangles)
}
if(process.argv.includes('--join'))execFileSync('ffmpeg',['-y','-loglevel','error',...[older,newer].flatMap(id=>['-framerate','24','-i',dir(id)+'%04d.png']),'-filter_complex','hstack=inputs=2','-frames:v','120','-c:v','libx264','-crf','15','-threads','2','-movflags','+faststart','-pix_fmt','yuv420p',dir(newer)+'comparison.mp4'])
