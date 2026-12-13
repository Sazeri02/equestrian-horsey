import type {Renderer} from './render'

// Keep the ride at its initial state until the first submitted view is
// ready. Poll on animation frames. Never spin or synchronously read pixels.
export function firstView(renderer:Renderer){
 const start=performance.now()
 let finished=false,failed=false
 let gl:WebGL2RenderingContext|undefined,sync:WebGLSync|null=null
 if(!('waitForGPU' in renderer)){
  gl=renderer.getContext() as WebGL2RenderingContext
  sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  gl.flush()
  if(!sync)failed=true
 }else{
  renderer.waitForGPU().then(()=>{finished=true},()=>{failed=true})
 }
 const dispose=()=>{if(gl&&sync)gl.deleteSync(sync);sync=null}
 return {dispose,poll(){
  if(gl&&sync){
   const status=gl.clientWaitSync(sync,0,0)
   finished=status===gl.CONDITION_SATISFIED||status===gl.ALREADY_SIGNALED
   failed=status===gl.WAIT_FAILED||gl.isContextLost()
  }
  if(finished)return 'ready'
  if(failed||performance.now()-start>20000)return 'failed'
  return 'pending'
 }}
}
