// Printing coordinates run from the staff to the fly and top to bottom.
// Use one design on the small hand-held cloths and the promenade flags.
const white=0xfffbf5,red=0xdb1c32,navy=0x102b62
// Right half of the Canadian maple leaf including the stem.
const maple=[
 [0,.041],[.057,.161],[.095,.14],[.075,.374],[.137,.261],[.154,.312],
 [.222,.292],[.202,.41],[.239,.425],[.13,.639],[.146,.713],
 [.007,.678],[.011,.929],[0,.929]
]
function leaf(x:number,y:number){
 let inside=false
 for(let i=1;i<maple.length;i++){
  const [a,b]=maple[i-1],[c,d]=maple[i]
  if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))inside=!inside
 }
 return inside
}
export function printInk(scene:string,u:number,v:number){
 const x=Math.abs(u-.5),y=Math.abs(v-.5)
 switch(scene){
  case 'cable':return v<1/3?0x1b1c20:v<2/3?0xd31824:0xffca17
  case 'alpine':return x>.25||leaf(x,v)?0xe51d32:white
  case 'iron':return u<1/3?0x008756:u<2/3?white:0xff802d
  case 'villa':return u<1/3?0x008c54:u<2/3?white:red
  case 'glass':return u<1/3?navy:u<2/3?white:red
  case 'harbour':return v<.5?0xce142e:white
  case 'crescent':return u<.363-.093*Math.abs(2*((9*v)%1)-1)?white:0x841b41
  case 'hall':return Math.max(x,y)<10/32&&Math.min(x,y)<3/32?white:0xe51b2a
  case 'royal':{
   // The diagonal red cross changes sides at the middle of the flag.
   if(x<.05||y<.1)return red
   if(x<1/12||y<1/6)return white
   const offset=(v<.5?y-x:x-y)*Math.sign(u-.5)
   return Math.abs(offset)>.112?navy:offset>0&&offset<.074?red:white
  }
  default:throw Error('No home flag for '+scene)
 }
}
export function printFlag(scene:string,pixels:Uint8Array|Uint8ClampedArray,width:number,height:number){
 for(let y=0,k=0;y<height;y++)for(let x=0;x<width;x++){
  const color=printInk(scene,(x+.5)/width,(y+.5)/height)
  pixels[k++]=color>>16;pixels[k++]=(color>>8)&255;pixels[k++]=color&255;pixels[k++]=255
 }
}
// Cell 12 is reserved for the host on tour. Keep adjacent poles
// different even where the original atlas already has the same design.
const original:Record<string,number>={cable:3,iron:9,villa:1,glass:0}
export function parade(scene:string,site:number,side:number,i:number){
 if(!site)return (i+side*3+8)%16
 const offset=site*7+side*3
 if((i+offset)%5===0)return 12
 const foreign=[0,1,2,3,4,5,6,7,8,9,10,11,13,14,15].filter(n=>n!==original[scene])
 return foreign[(i+offset)%foreign.length]
}
