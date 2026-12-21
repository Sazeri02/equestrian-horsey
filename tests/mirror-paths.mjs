import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const page=await browser.newPage()
 await page.route('**/paths.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,">'}))
 for(const i of (process.env.SITES||'0,1,2,3,4,5,6,7,8,9').split(',').map(Number)){
  await page.goto((process.env.BASE||'http://localhost:5173/')+'paths.html')
  const report=await page.evaluate(async i=>(await import('/tests/mirror-paths.ts')).paths(i),i)
  console.log(JSON.stringify(report))
  assert.equal(report.truncated,0)
  assert.equal(report.errors,0)
  assert.ok(report.rays>0&&report.hits>0&&report.checks>0&&report.kib<4096)
 }
}finally{await browser.close()}
