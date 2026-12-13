// Raised side view from the seats. Keep the same side of the horse
// throughout the effort, including lead changes and reverse seeks.
export const stand={ahead:1.55,up:3.65,side:6.4,focus:.19}
export function standLens(aspect:number,inset:number){
 // Scale for the usable frame above the transport. On a narrow
 // display keep enough horizontal space for the nose and tail.
 const tangent=Math.max(Math.tan(30.5*Math.PI/360)/(1-inset),.355/aspect)
 return 2*Math.atan(tangent)*180/Math.PI
}
export function cycleCamera(current:number,replay:boolean){
 // Footwork is specific to replays. Both modes end on Grandstand.
 return current===7?0:current===5&&!replay?7:current+1
}
