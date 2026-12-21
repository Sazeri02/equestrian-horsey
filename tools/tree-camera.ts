// Bake the same branching geometry used at ground level into distant
// crowns. A dark understorey softens the transition from bark to grass.
import * as T from 'three'
import {treeShape,type Species} from '../web/groves'
import {loadLeaves,leafAtlas} from '../web/leaf-atlas'

export async function fieldCanopy(){
 await loadLeaves()
 const map=leafAtlas()
 if(!map)throw Error('Missing foliage sheet')
 const size=512
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.setSize(4*size,4*size,false)
 renderer.setClearColor(0,0)
 renderer.autoClear=false
 renderer.clear()
 const mat=new T.MeshBasicMaterial({map,alphaTest:.34,side:T.DoubleSide,vertexColors:true})
 const sc=new T.Scene()
 const species:Species[]=['olive','pine','cypress','scrub']
 for(let row=0;row<4;row++)for(let col=0;col<4;col++){
  const kind=species[row]
  // Store the ground line at 1/8 and the 1.0 m datum at 3/4.
  const lens=new T.OrthographicCamera(-2,2,1.4,-.2,.05,12)
  lens.position.z=6
  const {geo}=treeShape(kind,false,col,false,true)
  const tree=new T.Mesh(geo,mat)
  tree.rotation.y=2.4*col+.06
  sc.add(tree)
  renderer.setViewport(col*size,(3-row)*size,size,size)
  renderer.render(sc,lens)
  geo.dispose()
  sc.remove(tree)
 }
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const ctx=canvas.getContext('2d')!
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(renderer.domElement,0,0,1024,1024)
 const layer=ctx.getImageData(0,0,1024,1024)
 // Preserve coverage through the first mip levels. The small branches
 // in an isolated crown contribute more than a binary coverage test.
 for(let k=3;k<layer.data.length;k+=4)
  layer.data[k]=255*Math.pow(layer.data[k]/255,.72)
 ctx.putImageData(layer,0,0)
 renderer.dispose()
 return canvas.toDataURL('image/webp',.93).split(',')[1]
}
