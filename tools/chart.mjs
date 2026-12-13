// Build an offline reader from the simulation export and browser captures.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const base=process.argv[2]||'../review'
const read=name=>JSON.parse(readFileSync(join(base,name+'.json')))
const timeline=read('contact-timeline'),{spec,rows}=read('contact-frames')
const poses=rows.map(r=>r.tick)
const {start,clip}=timeline[0]
assert.equal(timeline.length,7)
assert.equal(poses.length,76)
assert.equal(spec.horse,80000)
assert.equal(new Set(poses).size,poses.length)
for(const {mask,tick} of rows){
 assert.ok(existsSync(join(base,'steps',tick+'.jpg')),'Missing image '+tick)
 assert.equal(mask,clip[tick-start][0],'Support mismatch at '+tick)
}
for(const [k,r] of clip.entries()){
 if(k%5===0||r[0]!==clip[k-1][0])assert.ok(poses.includes(k+start),'Missing stride or support change at '+(k+start))
}
const inline=data=>JSON.stringify(data).replaceAll('<','\\u003c')
const chart=readFileSync('tests/contact-chart.template','utf8').replace('__SAMPLES__',inline(timeline)).replace('__FRAMES__',inline(poses))
const file=join(base,'hoofbeats.html')
writeFileSync(file,`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Thalia · Hoofbeats · The Last Stride</title>
<style>
:root{color-scheme:dark;background:#071727;color:#dbe5ed;font:16px/1.55 system-ui,sans-serif}
main{margin:3vh auto 10vh;width:min(94%,800px)}header{color:#efc27a;text-transform:uppercase;letter-spacing:.12em;font-size:.78em;font-weight:bold}
h2{font:normal clamp(1.75rem,5vw,3rem)/1.1 Georgia,serif;color:white;margin:.4em 0}
.scrub{display:flex;align-items:center;gap:8px;margin:14px 0}
button,select{background:#122f4e;border:1px solid #6685a2;border-radius:4px;font:inherit;color:white;padding:6px;min-height:44px}
button{min-width:44px;font-size:1.5rem;line-height:1}button:hover{color:#f9d293}
button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #f9d293}
</style>
<main><header>The Last Stride · Motion study</header>${chart}</main></html>`)
console.log(file,timeline.length,'windows. Verified all',poses.length,'support and interval images.')
