import {strict as assert} from 'node:assert'
import * as T from 'three'
import {galleryBounce} from '../web/gallery-bounce'
import {box,bake} from '../web/mesh'
import {nx,ny,nz} from '../web/riding-light'

const light={low:false,site:0,late:false,night:false,sand:true,soft:false,sun:new T.Vector3(1,0,0),cover:()=>0}
const full=()=>1
function samples(x:number,y:number,z:number,face:number){
 return 4*(x+nx*(y+ny*(face+6*z)))
}
function build(panel:number|null,footing=full){
 const root=new T.Group()
 if(panel!==null){
  box(root,panel,-32,7,0,.3,14,35)
  bake(root,true)
 }
 const before=performance.now()
 const {indirect:map}=galleryBounce([root],light,footing)
 assert.ok(map)
 const a=map.image.data as unknown as Uint8Array
 assert.equal(a.length,4*nx*ny*nz*6)
 console.log(Math.round(performance.now()-before),'ms',a.length,'bytes')
 return a
}
assert.equal(galleryBounce([],light).indirect,undefined)
const clear=build(null)
for(let j=0;j<clear.length;j++)assert.equal(clear[j],j%4===3?255:160)
const roof=build(null,()=>.43),red=build(0xff0000),blue=build(0x0000ff)
for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
 const up=samples(x,y,z,2),down=samples(x,y,z,3)
 assert.equal(roof[up],160)
 assert.ok(roof[down]<120&&roof[down+2]>roof[down])
 if(x>21)for(let k=0;k<6;k++){
  const p=samples(x,y,z,k)
  for(let j=0;j<3;j++)assert.equal(red[p+j],160)
 }
}
for(const y of [0,1,2]){
 const toward=samples(9,y,31,1),away=samples(9,y,31,0),far=samples(16,y,31,1)
 console.log(y,red.slice(toward,toward+3),red.slice(away,away+3),red.slice(far,far+3))
 assert.equal(red[away],160)
 assert.ok(red[toward]>red[far]&&red[toward]>165)
 assert.ok(red[toward+1]<red[far+1]&&red[toward+1]<120)
 // The warm key is stronger in red than in blue. Both carry a lit face.
 assert.ok(blue[toward+2]>165&&red[toward]>blue[toward+2])
 assert.equal(blue[toward],red[toward+2])
}
