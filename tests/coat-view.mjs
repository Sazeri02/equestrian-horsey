import assert from 'node:assert/strict'
export async function inspectCoat(page){
 await page.waitForSelector('#actionChoose')
 const set=new Set()
 for(let i=0;i<15;i++){
  const [value]=await page.selectOption('#actionChoose',{index:i})
  const [group,name]=value.split('-')
  await page.waitForFunction(({group,name})=>Array.from(document.querySelectorAll('#actionPair img')).filter((im,k)=>im.complete&&im.naturalWidth===960&&im.src.endsWith(group+'-'+(k?'096':'095')+'-'+name+'.jpg')).length===2,{group,name})
  set.add(await page.innerText('#actionNote'))
 }
 assert.equal(set.size,15)
 await page.click('#actionNext')
 assert.equal(await page.inputValue('#actionChoose'),'hand-bow')
 await page.click('#actionPrev')
 assert.equal(await page.inputValue('#actionChoose'),'tier-sand')
 console.log('Thirty photographs of hands and seating, captions and wraparound controls verified')
 await page.waitForSelector('#groomSelect')
 const manifest=new Set()
 const notes=new Set()
 assert.equal(await page.locator('#groomSelect option').count(),13)
 assert.equal(await page.locator('a.shot[href="./studio.html"]').count(),1)
 for(let i=0;i<13;i++){
  const [key]=await page.selectOption('#groomSelect',{index:i})
  const wait=async arrow=>{
   const expected=['groom-095-'+key+(arrow?'-flow':'')+'.jpg','groom-094-'+key+'.jpg']
   const urls=await page.locator('#groomView img').evaluateAll(async nodes=>{
    await Promise.all(nodes.map(node=>node.decode()))
    return nodes.map(n=>[n.src.split('/').pop(),n.naturalWidth,n.naturalHeight])
   })
   assert.deepEqual(urls,expected.map(k=>[k,960,540]))
   assert.equal(await page.getAttribute('#groomNew','href'),'./'+expected[0])
   assert.equal(await page.getAttribute('#groomOld','href'),'./'+expected[1])
   expected.forEach(k=>manifest.add(k))
  }
  await wait(false)
  notes.add(await page.innerText('#groomNote'))
  assert.equal(await page.locator('#groomFlow').isVisible(),i>=8)
  if(i>=8){
   await page.click('#groomFlow')
   await wait(true)
   assert.equal(await page.inputValue('#groomSlider'),'0')
   await page.click('#groomFlow')
   await wait(false)
  }
 }
 await page.click('#groomNext')
 assert.equal(await page.inputValue('#groomSelect'),'blaze')
 await page.click('#groomBack')
 assert.equal(await page.inputValue('#groomSelect'),'side')
 await page.locator('#groomSlider').press('End')
 assert.equal(await page.locator('#groomView').evaluate(v=>v.style.getPropertyValue('--fraction')),'100%')
 assert.equal(manifest.size,31)
 assert.equal(notes.size,13)
 console.log('Thirteen matched views, five hair fields, captions and split control verified')
 const ticks=[1088,1192,1240,1268,1272,1284,1296,1304,1308,1328,1348,1372]
 for(const [i,t] of ticks.entries()){
  await page.locator('#railSeek').evaluate((el,i)=>{el.value=i;el.dispatchEvent(new Event('input'))},i)
  await page.waitForFunction(t=>Array.from(document.querySelectorAll('#railPair img')).filter(n=>n.complete&&n.naturalWidth===960&&n.src.endsWith('-'+t+'.jpg')).length===2,t)
  assert.ok((await page.innerText('#railEarly')).endsWith((t<1306?'0':'4')+' faults'))
  assert.ok((await page.innerText('#railClear')).endsWith('0 faults'))
 }
 assert.ok(await page.isDisabled('#railNext'))
 await page.click('#railBack')
 assert.equal(await page.inputValue('#railSeek'),'10')
 await page.click('#railNext')
 assert.equal(await page.inputValue('#railSeek'),'11')
 console.log('Verified 24 Trackside frames, rail score and jump sample controls')
}
