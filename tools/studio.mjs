import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const read=(p,mode='utf8')=>readFileSync(p,mode)
const b64=p=>read(p,'base64')
const result=await build({
 entryPoints:['tools/studio/view.ts'],platform:'browser',format:'iife',bundle:true,
 write:false,minify:true,target:'es2022',legalComments:'none',
 define:{ASSETS:JSON.stringify(['thalia.glb','thalia-lite.glb','ride.wasm'].map(f=>b64('public/'+f)))}
})
const credits=['three','@fontsource/barlow-condensed','@fontsource-variable/manrope'].map(n=>read('node_modules/'+n+'/LICENSE')).join('\n')
const html=read('tools/studio/index.html')
 .replace('@@VERSION@@',JSON.parse(read('package.json')).version)
 .replace('@@DISPLAY@@',b64('node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2'))
 .replace('@@TEXT@@',b64('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2'))
 .replace('@@CODE@@',()=>result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
 .replace('</body>',()=>'<template id="licenses">'+credits.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template></body>')
mkdirSync('../review',{recursive:true})
writeFileSync('../review/studio.html',html)
console.log('Built offline study',Buffer.byteLength(html),'bytes')
