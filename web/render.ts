import * as T from 'three'
import type {WebGPURenderer} from 'three/webgpu'
export type Renderer=T.WebGLRenderer|WebGPURenderer
export async function renderer(canvas:HTMLCanvasElement){
 let gpuFailed=false
 const mode=new URLSearchParams(location.search).get('graphics')
 // Check the adapter before committing the canvas. The classical GL renderer is the compatibility path.
 if(mode!=='gl'&&navigator.gpu){
  try{
   const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'})
   if(adapter&&(!adapter.info?.isFallbackAdapter||mode==='gpu')){
    const device=await adapter.requestDevice()
    // A software adapter may enumerate successfully and fail on its first surface.
    const probe=document.createElement('canvas');probe.width=probe.height=8
    const surface=probe.getContext('webgpu')
    if(!surface)throw Error('No WebGPU surface')
    surface.configure({device,format:navigator.gpu.getPreferredCanvasFormat(),alphaMode:'premultiplied'})
    const batch=device.createCommandEncoder()
    batch.beginRenderPass({colorAttachments:[{view:surface.getCurrentTexture().createView(),clearValue:[.1,.1,.1,1],loadOp:'clear',storeOp:'store'}]}).end()
    device.queue.submit([batch.finish()])
    await Promise.race([device.queue.onSubmittedWorkDone(),device.lost.then(info=>{throw Error(info.message)})])
    surface.unconfigure()
    const {WebGPURenderer}=await import('three/webgpu')
    let r=new WebGPURenderer({canvas,device,antialias:true,alpha:true})
    await r.init()
    if((r.backend as unknown as {isWebGPUBackend?:boolean}).isWebGPUBackend){
     r.onDeviceLost=info=>{console.warn('WebGPU device lost',info.reason,info.message);canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true}))}
     // Compose camera-relative transforms in double precision on the CPU.
     // This also keeps r180's shared material observer from reusing an
     // earlier transform when a replay seek changes the draw order.
     r.highPrecision=true
     r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
     return {r:r as Renderer,gpu:'WebGPU · '+(adapter.info?.description||adapter.info?.vendor||'adapter'),software:!!adapter.info?.isFallbackAdapter,backend:'WebGPU'}
    }
   }
  }catch(e){gpuFailed=true;console.info('Using WebGL 2 after adapter initialization failed.',e)}
 }
 // A first-present fault can briefly tear down the browser's entire GPU process.
 // Wait for a replacement context before giving Three ownership of the canvas.
 let context:WebGL2RenderingContext|undefined
 if(gpuFailed){
  for(let delay of [120,310,550,950,1500]){
   await new Promise(ok=>setTimeout(ok,delay))
   const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'})
   if(gl&&!gl.isContextLost()){context=gl;break}
  }
 }
 const r=new T.WebGLRenderer({canvas,context,antialias:true,powerPreference:'high-performance',alpha:true,preserveDrawingBuffer:false})
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
 const gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const gpu=String(ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER))
 const software=/swiftshader|llvmpipe|software/i.test(gpu)
 return {r:r as Renderer,gpu,software,backend:'WebGL 2'}
}
