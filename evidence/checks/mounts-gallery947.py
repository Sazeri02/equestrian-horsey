from pathlib import Path as P
import json,shutil
# Build a standalone, local comparison after running mounts947.mjs.
root=P('../review/mounts947')
out=root/'gallery'
out.mkdir(exist_ok=True)
before,after=json.loads((root/'mounts947.json').read_text())
assert len(after)==36
s="""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Three horses over one fence · The Last Stride</title>
<style>
*{box-sizing:border-box}body{background:#081629;color:#faf6ea;margin:auto;padding:25px 4%;font:16px/1.5 system-ui,sans-serif}
a{color:#ffcf80}h1{font:500 clamp(2rem,4vw,3.8rem) Georgia,serif;letter-spacing:-.03em;margin:.6em 0 .15em}p{max-width:75ch;color:#cfdaea}
figure{margin:0}img{display:block;width:100%;height:auto;background:#213147}figcaption{margin:.45em 0;font-size:1.05rem}
</style></head>"""
s+='''<body>
<style>
body{max-width:1060px} h1{margin-top:.56em} h2{font:1.8rem Georgia,serif}
nav{display:flex;gap:1rem;flex-wrap:wrap;justify-content:space-between}
fieldset{border:0;margin:0 0 .9rem;padding:0;display:flex;gap:7px;flex-wrap:wrap}
legend{color:#ffcf80;font-size:.9rem;margin-bottom:.25rem}
button{min-height:44px;background:#112a45;color:white;border-radius:4px;border:1px solid #48647e;font:inherit;padding:8px 15px;cursor:pointer}
button[aria-pressed=true]{color:#091726;background:#ffcf80;border-color:#ffcf80}
button:focus-visible,a:focus-visible{outline:3px solid #63faff;outline-offset:2px}
header{display:flex;gap:1.5rem;flex-wrap:wrap;align-items:flex-start} img{aspect-ratio:16/9}
figcaption{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px} output{color:#ffcf80}
@media(max-width:650px){header{display:block}button{padding:7px 11px}fieldset{gap:5px}}
</style>
<nav><a href="./mounts.html">Three horses</a></nav>
<h1>Three horses over one fence</h1>
<p>Compare the same effort on three mounts. Each horse starts with the same three gait cues. The camera follows its own takeoff and landing times. Switch detail levels to inspect the outline of the neck, the tack and the shadows.</p>
<header></header>
<figure><a id="file" href=""><img alt="" width="960" height="540"></a>
<figcaption><output aria-live="polite"></output><span id="counts"></span></figcaption></figure>
<p>Each view comes from the browser at 960 × 540. The triangle count includes the venue. Full and Performance also differ in lighting, shadows and scenery. Open the frame to see the original PNG.</p>
<p><a href="./mounts947.json">Frame records for both builds</a></p>
<script>
const data=DATA
const choices=[['Mount','Thalia','Orion','Sienna'],['Detail','Performance','Full'],['Moment','Approach','Lift','Flight','Landing','Away']]
const current=[0,1,2],header=document.querySelector('header'),img=document.querySelector('img')
for(const [j,labels] of choices.entries()){
 const section=document.createElement('fieldset')
 const title=document.createElement('legend');title.textContent=labels[0];section.append(title)
 labels.slice(1).forEach((label,i)=>{
  const button=document.createElement('button');button.textContent=label
  button.onclick=()=>{current[j]=i;show()}
  section.append(button)
 })
 header.append(section)
}
function show(){
 const [h,d,m]=current
 document.querySelectorAll('fieldset').forEach((set,j)=>set.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(current[j]===i))))
 const n=d*18+h*6+m,r=data[n]
 const desc=r.name+' · '+choices[2][m+1]+' · '+choices[1][d+1]+' · Tick '+r.tick
 img.alt=desc
 const url='./mount-'+n+'.png'
 document.getElementById('file').href=img.src=url
 document.querySelector('output').textContent=desc
 document.getElementById('counts').textContent=r.calls+' draws · '+r.triangles.toLocaleString()+' triangles'
}
show()
</script></body></html>'''.replace('DATA',json.dumps([{k:r[k]for k in ('tick','name','calls','triangles')}for r in after]))
for i in range(36):
 if i%6<5:shutil.copyfile(root/f'now-{i}.png',out/f'mount-{i}.png')
shutil.copyfile(root/'mounts947.json',out/'mounts947.json')
(out/'mounts.html').write_text(s)
