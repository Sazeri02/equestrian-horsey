// Compare the delivered WebPs with the procedural offline recovery.
// Run against npm run dev. One corrupt surface must fall back as a pair.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 for(const broken of [false,true]){
  const page=await browser.newPage()
  await page.route('**/garden.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}))
  if(broken)await page.route('**/petals.webp',r=>r.fulfill({contentType:'image/webp',body:'truncated'}))
  await page.goto((process.env.BASE||'http://localhost:5173/')+'garden.html')
  const result=await page.evaluate(async()=>{
   const {garden,blooms,loadAnnuals}=await import('/web/annuals.ts')
   const t=performance.now()
   await Promise.all([loadAnnuals(),loadAnnuals()])
   const {map,normalMap}=blooms(false)
   const ms=performance.now()-t
   const {ink,normal}=garden()
   function read(texture){
    if(texture.flipY)throw Error('Texture would be inverted')
    if(texture.isDataTexture)return texture.image.data
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=512
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    ctx.drawImage(texture.image,0,0)
    return ctx.getImageData(0,0,512,512).data
   }
   const colour=read(map),surface=read(normalMap)
   let alpha=0,rgb=0,error=0,n=0
   for(let k=0;k<ink.length;k+=4){
    alpha+=Math.abs(ink[k+3]-colour[k+3])
    if(ink[k+3]<120)continue
    for(let c=k;c<k+3;c++){
     rgb+=Math.abs(ink[c]-colour[c])
     error+=Math.abs(normal[c]-surface[c])
     n++
    }
   }
   return {ms,fallback:!!map.isDataTexture&&!!normalMap.isDataTexture,alpha,rgb:rgb/n,error:error/n}
  })
  console.log({broken,...result})
  assert.equal(result.fallback,broken)
  assert.equal(result.alpha,0)
  assert.ok(result.rgb<8&&result.error<8)
  if(broken)assert.equal(result.rgb+result.error,0)
  await page.close()
 }
}finally{await browser.close()}
