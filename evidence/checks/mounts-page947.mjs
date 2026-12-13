import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const url=process.env.PAGE||'http://127.0.0.1:4359/kit/sport947/mounts.html'
 for(const width of [375,1220]){
  const p=await b.newPage({viewport:{width,height:870}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url)
  const rows=(await (await p.request.get(new URL('mounts947.json',url).href)).json())[1]
  const click=(j,i)=>p.locator('fieldset').nth(j).locator('button').nth(i).click()
  for(let d=0;d<2;d++){
   await click(1,d)
   for(let h=0;h<3;h++){
    await click(0,h)
    for(let m=0;m<5;m++){
     await click(2,m)
     const n=d*18+h*6+m,row=rows[n]
     const [w,height,src]=await p.locator('img').evaluate(async i=>{await i.decode();return [i.naturalWidth,i.naturalHeight,i.src]})
     assert.deepEqual([w,height],[960,540])
     assert.equal(src,new URL('mount-'+n+'.png',url).href)
     if(width===375)assert.equal(createHash('sha256').update(await (await p.request.get(src)).body()).digest('hex'),row.imageHash)
     const label=await p.locator('output').innerText()
     assert.ok(label.startsWith(row.name)&&label.endsWith('Tick '+row.tick))
     assert.equal(await p.locator('[aria-pressed=true]').count(),3)
     assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
    }
   }
  }
  await click(2,2)
  await p.screenshot({path:'../track947/mounts-'+width+'.jpg'})
  await p.locator('nav a').first().click()
  await p.locator('a[href="./mounts.html"]').first().waitFor()
  assert.deepEqual(errors,[])
  console.log(width,'px. All 30 views, labels, controls and return to gallery passed.')
  await p.close()
 }
}finally{await b.close()}
