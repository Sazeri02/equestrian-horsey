import {chromium} from 'playwright'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const page=await b.newPage()
 await page.route("**/favicon.ico",r=>r.fulfill({status:204}))
 page.on('console',m=>console.log(m.text()))
 await page.goto((process.env.BASE||'http://localhost:5330/')+'tests/traces/intro.json')
 console.log(await page.evaluate(async()=>(await import('/tests/gallery-bounds.ts')).measurements))
}finally{await b.close()}
