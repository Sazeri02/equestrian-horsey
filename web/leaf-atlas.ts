import * as T from 'three'

let leaves:HTMLImageElement|undefined,pending:Promise<void>|undefined
export function loadLeaves(){
 if(typeof Image==='undefined')return Promise.resolve()
 return pending??=new Promise<void>(resolve=>{
  const img=new Image()
  img.onload=()=>{
   if(img.naturalWidth===1024&&img.naturalHeight===1024)leaves=img
   resolve()
  }
  img.onerror=()=>resolve()
  img.src='./foliage.webp'
 })
}

export function leafAtlas(){
 if(!leaves)return
 const tex=new T.Texture(leaves)
 tex.name='Sun through foliage'
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=2
 tex.needsUpdate=true
 return tex
}

// A fallback canvas uses two rows and two columns. Only the precomputed
// image has four of each, regardless of the quality setting.
export function tracedLeaves(texture:T.Texture|null){
 return !!leaves&&texture?.image===leaves
}
