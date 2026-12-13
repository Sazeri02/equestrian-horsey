import {chromium,firefox} from 'playwright'
import assert from 'node:assert/strict'
const fox=process.argv.includes('--firefox')
const b=fox?await firefox.launch({headless:!process.env.TEST_DISPLAY,env:{...process.env,LIBGL_ALWAYS_SOFTWARE:'1',MOZ_X11_EGL:'1'},firefoxUserPrefs:{
 'webgl.force-enabled':true,'webgl.disabled':false,'webgl.enable-webgl2':true,'webgl.allow-software':true,'gfx.webrender.software':true,'media.autoplay.default':0
}}):await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:1200,height:720}})
const fail=[]
p.on('pageerror',e=>{console.error(e.message);fail.push(e.message)})
p.setDefaultTimeout(45000)
const click=id=>p.locator('[data-act="'+id+'"]').first().click({force:true})
const capture=name=>p.screenshot({path:'../review/'+(fox?'firefox-':'')+name+'.jpg',quality:92})
const content=()=>p.locator('main').innerText()
try{
 await p.goto(process.env.BASE||'http://localhost:4173/')
 await p.locator('.home').waitFor()
 console.log(fox?'Firefox':'Chromium',b.version())
 console.log('Renderer',await p.locator('#arena').evaluate(el=>{const gl=el.getContext('webgl2');if(!gl)return 'WebGPU';const ext=gl.getExtension('WEBGL_debug_renderer_info');return gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL||gl.RENDERER)}))
 await click('train');await click('field')
 for(const [region,number] of [[3,11],[7,26]]){
  await click('region'+region);await click('single'+(number-1))
  await click('help0')
  assert.match(await content(),/Water entry/i)
  await click('start');await p.locator('#hud').waitFor()
  for(let i=0;i<4;i++)await p.keyboard.press('w')
  await p.waitForFunction(()=>document.getElementById('clock')?.textContent>='0:04.60')
  await capture('crossing-'+number)
  await p.locator('[data-act="practicebrief"]').waitFor()
  const result=await content()
  assert.match(result,/CLEAR ROUND/i)
  console.log('Keyboard ride at fence',number,'passed',result.slice(0,170).replaceAll('\n',' '))
  await capture('crossing-'+number+'-sheet')
  if(number===11){
   await click('practicebrief');await click('back')
   await p.locator('[data-act="region7"]').waitFor()
  }
 }
 assert.deepEqual(fail,[])
} catch(error){console.error(error.message,(await content()).slice(0,330));await capture('crossing-error');process.exitCode=1}
finally{await b.close()}
