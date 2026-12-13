import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await browser.newPage({viewport:{width:1210,height:810}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://localhost:3000/kit/#footing')
 const choice=p.locator('#footChoice')
 await choice.waitFor()
 const count=await choice.locator('option').count()
 assert.equal(count,15)
 const sources=new Set()
 const test=async()=>{
  const result=await p.locator('#footPair img').evaluateAll(async imgs=>{
   await Promise.all(imgs.map(i=>i.decode()))
   return imgs.map(i=>[i.naturalWidth,i.naturalHeight,i.currentSrc])
  })
  assert.equal(result.length,2)
  assert.notEqual(result[0][2],result[1][2])
  for(const [w,h,s] of result){
   assert.equal(w,960);assert.equal(h,540);sources.add(s)
  }
 }
 await test()
 for(let j=0;j<count;j++){
  await choice.selectOption({index:j});await test()
  if(j===7)await p.locator('#footing').screenshot({path:'../sand-page98.jpg'})
 }
 await p.locator('#footNext').click()
 assert.equal(await choice.evaluate(e=>e.selectedIndex),0)
 await p.locator('#footPrev').click()
 assert.equal(await choice.evaluate(e=>e.selectedIndex),count-1)
 await p.locator('#footWipe').press('End')
 assert.equal(await p.locator('#footWipe').inputValue(),'100')
 await p.setViewportSize({width:375,height:810})
 await choice.selectOption({index:0});await test()
 await p.locator('#footPair').scrollIntoViewIfNeeded()
 const r=await p.locator('#footPair').boundingBox()
 await p.mouse.move(r.x+.75*r.width,r.y+.5*r.height)
 await p.mouse.down()
 await p.mouse.move(r.x+.31*r.width,r.y+.5*r.height,{steps:6})
 await p.mouse.up()
 assert.ok(Math.abs(Number(await p.locator('#footWipe').inputValue())-31)<2)
 assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 await p.locator('#footing').screenshot({path:'../grass-page98.jpg'})
 assert.deepEqual(errors,[])
 console.log('15 surface comparisons,',sources.size,'individual frames. Wrap, keyboard, drag and 375px width passed.')
}finally{await browser.close()}
