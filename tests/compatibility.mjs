import {firefox} from 'playwright'
import {strict as assert} from 'node:assert'
const browser=await firefox.launch({headless:!process.env.TEST_DISPLAY,env:{...process.env,LIBGL_ALWAYS_SOFTWARE:'1',MOZ_X11_EGL:'1'},firefoxUserPrefs:{
 'webgl.force-enabled':true,'webgl.disabled':false,'webgl.enable-webgl2':true,'webgl.allow-software':true,'gfx.webrender.software':true,'media.autoplay.default':0
}})
try{
 const page=await browser.newPage({viewport:{width:1152,height:720}})
 const errors=[]
 page.on('pageerror',e=>{console.log('ERROR',e.message);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,220))})
 page.setDefaultTimeout(42000)
 console.log('Firefox',browser.version())
 await page.goto(process.env.BASE||'http://localhost:4173/')
 await page.waitForFunction(()=>document.querySelector('.home')||document.querySelector('[data-act=reload]'))
 if(!await page.locator('.home').count())throw Error(await page.locator('#stage').innerText())
 const click=k=>page.locator('[data-act="'+k+'"]').first().click({force:true})
 console.log('Renderer',await page.locator('#arena').evaluate(el=>{const gl=el.getContext('webgl2');if(!gl)return 'WebGPU';const ext=gl.getExtension('WEBGL_debug_renderer_info');return gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL||gl.RENDERER)}))
 await page.screenshot({path:'../firefox-home.png'})
 await click('ride');await click('help0');await click('start');await page.waitForSelector('#hud')
 for(let i=0;i<3;i++)await page.keyboard.press('w')
 await page.waitForTimeout(640)
 await page.keyboard.press('Escape');await click('continue')
 await page.locator('[data-act=last]').waitFor()
 assert.match(await page.locator('main').innerText(),/clear round/i)
 await page.screenshot({path:'../firefox-finish.png'})
 console.log('Keyboard canter, pause, resume and clear result', (await page.locator('main').innerText()).match(/0:0[0-9]\.[0-9]+/)?.[0])
 await click('last');await page.waitForSelector('#seek')
 await page.keyboard.press('Space')
 await page.locator('#seek').evaluate(el=>{el.value='673';el.dispatchEvent(new Event('input',{bubbles:true}))})
 await page.waitForTimeout(700)
 await page.screenshot({path:'../firefox-replay.png'})
 assert.equal(await page.locator('#seek').inputValue(),'673')
 console.log('Trackside replay and seek passed')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
