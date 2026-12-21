import type * as T from 'three'

// Correction fitted to the change in area of moving foreleg triangles,
// with separate fits for the two underlying meshes. Samples run along
// X, up Y, then out across Z, mirrored about the horse's midline.
const full=[
 0.14934,0.26,0.12991,0.06688,0.12351,0.04236,-0.04601,-0.08886,-0.07625,-0.12598,-0.23736,-0.12141,
 -0.02451,-0.26,0.09343,-0.2199,-0.26,-0.14177,0.05044,-0.21964,-0.02573,0.26,0.26,0.20484,
 -0.13751,-0.00596,-0.13251,0.10155,0.03429,0.06327,0.04543,-0.0868,-0.00621,0.26,-0.05754,0.26,
 -0.09182,-0.04411,-0.04188,0.12046,0.14052,0.18326,0.01066,0.21293,-0.00447,-0.26,-0.26,-0.26,
 0.23284,-0.01955,0.22828,0.21851,-0.0036,0.17969,0.26,0.14817,0.24037,0.20692,-0.02143,0.22802,
 0.26,0.26,0.26,0.08365,0.18175,0.079,0.03805,0.04988,-0.00073,-0.16069,-0.26,-0.21564,
 -0.13913,-0.26,-0.16939,0.07319,-0.04459,0.06228,0.06943,-0.26,0.05631,0.251,-0.0735,0.15338,
]
const compact=[
 0.02551,0.06043,0.04429,0.0273,0.04387,0.01444,0.00869,0.00666,-0.00574,-0.0952,-0.09903,-0.05147,
 -0.26,-0.26,-0.13034,-0.15498,-0.26,-0.09637,-0.08278,-0.18009,-0.06025,0.06787,0.18811,0.13313,
 0.00621,-0.00264,-0.04518,0.06172,0.05034,0.04032,-0.04224,-0.02891,0.02145,-0.22861,-0.26,-0.01716,
 -0.07495,-0.09077,0.04731,0.078,0.05326,0.10092,0.02982,0.15568,0.13585,-0.10211,-0.20355,-0.07027,
 0.10466,0.00248,0.05402,0.03595,-0.00067,0.08144,0.07757,0.05152,0.12641,0.04696,0.06319,0.11605,
 0.04145,0.0642,0.17192,0.00068,0.06308,0.10139,-0.06962,-0.17649,-0.03469,0.00032,-0.17023,-0.12666,
 -0.08892,-0.2066,-0.09286,0.01088,-0.0237,0.0201,-0.01761,0.00839,0.05725,-0.07597,-0.02426,0.06858,
]

function ease(t:number){
 const u=Math.min(1,Math.max(0,t))
 return u*u*(3-2*u)
}

export function fitCarpus(g:T.BufferGeometry){
 const {position:p,skinIndex:j,skinWeight:w}=g.attributes
 const fit=p.count<15000?compact:full
 const kernel=new Float64Array(14)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(x<=.372||x>=.8||y<=.321||y>=.722)continue
  const knee=z>0?20:19,shaft=(z>0?16:8)+Number(y<.544)
  let a=-1,b=-1
  for(let k=4*i;k<4*i+4;k++){
   if(j.array[k]===knee)a=k
   if(j.array[k]===shaft)b=k
  }
  if(a<0||b<0)continue
  const u=w.array[a],v=w.array[b]
  if(!u||!v)continue
  for(let k=0;k<4;k++)kernel[k]=Math.exp(-(((x-.508-.062*k)/.066)**2))
  for(let k=0;k<7;k++)kernel[4+k]=Math.exp(-(((y-.365-.051*k)/.057)**2))
  for(let k=0;k<3;k++)kernel[11+k]=Math.exp(-(((Math.abs(z)-.118-.049*k)/.058)**2))
  let s=0,n=0
  for(let h=0;h<4;h++)for(let k=4;k<11;k++){
   const value=kernel[11]*fit[n++]+kernel[12]*fit[n++]+kernel[13]*fit[n++]
   s+=kernel[h]*kernel[k]*value
  }
  const mask=ease((y-.321)/.069)*ease((.722-y)/.076)*ease((x-.372)/.107)*ease((.8-x)/.107)
  // Transfer only between existing influences. Preserve their sum,
  // positivity and the rigid ends even where the knee folds tightly.
  const shift=u*v/(u+v)*Math.min(.95,Math.max(-.95,s*mask))
  w.array[a]=u+shift
  w.array[b]=v-shift
 }
}
