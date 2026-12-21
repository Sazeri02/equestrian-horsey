// Run node tools/bake-canopy.mjs with the development server running.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage()
 await page.route('**/canopy.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}))
 await page.goto((process.env.BASE||'http://localhost:5173/')+'canopy.html')
 const layer=await page.evaluate(async()=> (await import('/tools/tree-camera.ts')).fieldCanopy())
 const bytes=Buffer.from(layer,'base64')
 if(bytes.subarray(8,12).toString()!=='WEBP')throw Error('Missing WebP encoder')
 writeFileSync(process.env.OUT||'public/woodland.webp',bytes)
}finally{await browser.close()}
