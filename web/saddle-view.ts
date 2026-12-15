import type {Vector3} from 'three'

// The body turns and the eyes settle on the jumping line while the
// horizon stays level. Sample the solved head in horse-local metres.
// Retain the old jump tracking as the stabilised frame of reference.
export function saddleView(eye:Vector3,h:number,turn:number,gaze:number,comfort:boolean){
 if(comfort)return {forward:.26,side:0,up:2.29+.85*h,look:0}
 const forward=.26+.106*Math.tanh((eye.x-.083)/.264)
 const side=.111*Math.tanh(eye.z/.194)
 const rise=.071*Math.tanh((eye.y-h-2.316)/.215)
 // Look a few degrees into the curve, not all the way to a fence
 // behind the horse on a rollback. No roll, pitch swing or FOV pulse.
 const look=1.08*Math.tanh(.65*turn+1.09*gaze)
 return {forward,side,up:2.29+.85*h+rise,look}
}
