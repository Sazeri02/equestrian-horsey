// Linear swatches and a hot reflection beside a corner, read before JPEG encoding.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 const results=await page.evaluate(async()=>{
  const T=await import('/node_modules/three/build/three.module.js')
  const {edgePass}=await import('/web/resolve.ts')
  const r=new T.WebGLRenderer(),scene=new T.Scene(),eye=new T.PerspectiveCamera(43,4,.1,100)
  const w=192,h=48,gl=r.getContext()
  r.setSize(w,h)
  const mat=new T.ShaderMaterial({
   vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`
    void main(){
     int x=int(gl_FragCoord.x),y=int(gl_FragCoord.y);
     float values[10]=float[10](.0,.18,.58,.8,1.,1.3,2.,4.,50.,.04);
     vec3 v=vec3(values[min(9,x/16)]);
     if(x>=144&&x<160)v=vec3(1.4,.6,.23);
     if(x==176&&y==24)v=vec3(6000.);
     if(x==175&&y==25)v=vec3(.24);
     gl_FragColor=vec4(v,1.);
     #include <colorspace_fragment>
    }`
  })
  const screen=new T.Mesh(new T.PlaneGeometry(2,2),mat)
  screen.frustumCulled=false
  scene.add(screen)
  const rows=[],ext=gl.getExtension.bind(gl),formats=gl.getInternalformatParameter.bind(gl)
  for(const compact of [true,false]){
   for(const mode of ['cinematic','standard','noFloat',...compact?[]:['noMSAA']]){
    gl.getExtension=name=>mode==='noFloat'&&name.startsWith('EXT_color_buffer_')?null:ext(name)
    gl.getInternalformatParameter=(kind,fmt,prop)=>mode==='noMSAA'&&fmt===gl.RGBA16F?new Int32Array([1]):formats(kind,fmt,prop)
    const pass=edgePass(r,mode!=='standard',compact)
    gl.getExtension=ext
    gl.getInternalformatParameter=formats
    pass(scene,eye)
    const line=new Uint8Array(w*4)
    gl.readPixels(0,24,w,1,gl.RGBA,gl.UNSIGNED_BYTE,line)
    if(gl.getError()!==gl.NO_ERROR)throw Error('Readback failed')
    rows.push({compact,mode,steps:Array.from({length:9},(_,i)=>line[4*(8+16*i)]),
     tint:Array.from(line.slice(152*4,152*4+3)),neighbour:line[175*4],hot:line[176*4]})
    pass.dispose()
   }
  }
  screen.geometry.dispose();mat.dispose();r.dispose()
  return rows
 })
 assert.deepEqual(errors,[])
 for(const {compact,mode,steps,tint,neighbour,hot} of results){
  console.log({compact,mode,steps,tint,neighbour,hot})
  assert(steps[0]===0&&Math.abs(steps[1]-118)<=1&&Math.abs(steps[2]-200)<=1)
  // At this corner the compact kernel mixes 61% of a four-tap average.
  const expected=compact?.39*.04+.61*(1+.24+.04+.04)/4:.04
  assert(Math.abs(neighbour-255*(1.055*expected**(1/2.4)-.055))<=2&&hot>150)
  if(mode==='cinematic'){
   for(let i=1;i<=7;i++)assert(steps[i]>steps[i-1])
   assert(steps[8]===255&&tint[0]<255&&tint[0]>tint[1]&&tint[1]>tint[2])
  }else assert(steps.slice(4).every(n=>n===255))
 }
}finally{await browser.close()}
