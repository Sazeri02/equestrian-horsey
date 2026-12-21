// Run with npx --no-install tsx tools/annuals.ts. ImageMagick converts
// the procedural RGBA layers to WebP, retaining the cutout coverage.
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {garden} from '../web/annuals'
const {ink,normal}=garden()
for(const [path,input] of [['annuals',ink],['petals',normal]] as const){
 const image=execFileSync('convert',['-size','512x512','-depth','8','rgba:-','-quality','94',
  '-define','webp:method=6','webp:-'],{input})
 writeFileSync('public/'+path+'.webp',image)
}
