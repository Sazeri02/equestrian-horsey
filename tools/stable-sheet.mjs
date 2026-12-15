// Capture a labelled comparison using the renders from tools/stable.mjs.
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
const source=process.env.OUT||'../stable-shots'
const read=path=>readFileSync(path).toString('base64')
const photo=(view,i)=>'data:image/webp;base64,'+read(source+'/'+view+'-'+i+'.webp')
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const page=await b.newPage({viewport:{width:1512,height:1250}})
 await page.route('**/horses.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
 await page.goto((process.env.BASE||'http://localhost:5330/')+'horses.html')
 const {mounts,builds}=await page.evaluate(async()=>{
  const {mounts,builds}=await import('/content/circuit.ts')
  return {mounts,builds}
 })
 const font=read('node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2')
 await page.setContent(`<!doctype html><meta charset="utf-8"><style>
 @font-face{font-family:Barlow;src:url(data:font/woff2;base64,${font})}
 *{box-sizing:border-box}body{margin:0;background:#0d2036;font:19px Arial;color:#f5f4f0;padding:42px}
 header{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:32px}
 h1{font:55px Barlow;text-transform:uppercase;margin:0}
 small{color:#edc474;letter-spacing:3px;font:bold 16px Arial;letter-spacing:3px}
 main{display:grid;grid-template-columns:1fr 1fr;gap:24px}
 article{border:1px solid #4a6178;overflow:hidden;background:#162e46}
 .view{display:grid;grid-template-columns:2fr 1fr;align-items:end;background:linear-gradient(#8c9dab,#deebed 86%,#bfd2d7 86%,#aec4c9)}
 img{width:100%;display:block}.rear{padding:0 5px 20px}
 h2{font:35px Barlow;text-transform:uppercase;margin:0}h2 span{font:19px Arial;text-transform:none;color:#e5bc75;padding-left:15px}
 div.copy{padding:12px 20px 20px}p{margin:6px 0 0;color:#e0ebf2}
 footer{font-size:16px;color:#b5c5d5;margin-top:24px}
 </style><header><h1>Grand Prix horses</h1><small>THE LAST STRIDE &nbsp; / &nbsp; CINEMATIC</small></header><main>${mounts.map(([name,coat],i)=>`
 <article><div class="view"><img src="${photo('side',i)}"><img class="rear" src="${photo('rear',i)}"></div>
 <div class="copy"><h2>${name}<span>${coat}</span></h2><p>${builds[i]}</p></div></article>`).join('')}</main>
 <footer>All six horses use the same standing pose. Each column of views uses a fixed camera and lighting setup.</footer>`)
 await page.evaluate(()=>document.fonts.ready)
 await page.screenshot({path:'evidence/circuit/builds.jpg',quality:92,fullPage:true})
}finally{await b.close()}
