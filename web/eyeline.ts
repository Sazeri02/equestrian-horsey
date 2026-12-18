import {ramp} from './grip'
import {clip} from './mesh'

// Random access to the same events on a rewind. Keep a blink in each
// cell, well away from the boundary, even after varying its timing.
function noise(cell:number,seed:number){
 let v=Math.imul(cell+77,0x9e3779b1)^Math.imul(seed+23,0x85ebca6b)
 v=Math.imul(v^(v>>>16),0x7feb352d)
 v=Math.imul(v^(v>>>15),0x846ca68b)
 return ((v^(v>>>16))>>>0)/4294967296
}
function blink(t:number,who:number){
 const time=t-(2*Math.PI-1.41-who)/1.327
 const interval=4.61+.17*who
 const index=Math.round(time/interval)
 const age=time-index*interval-(index?(noise(index,who)-.5)*2.24:0)
 const drop=.063+.022*noise(index,who+3)
 const rise=.117+.048*noise(index,who+6)
 return ramp(age,-drop,-.005)*(1-ramp(age,.013,rise))
}

// Brief shifts of fixation interrupt the longer steady look. Share the
// target between eyes and keep their position still during each hold.
function fixation(t:number,seed:number){
 const cell=Math.floor(t/.59),elapsed=t-cell*.59
 const shift=.09+.29*noise(cell,seed+12)
 const move=ramp(elapsed,shift,shift+.051)
 const point=(k:number)=>noise(k,seed)-.5
 return point(cell-1)*(1-move)+point(cell)*move
}

export function eyeline(t:number,who:number,turn:number,effort:number,contact:number,pace:number,prepared:number){
 const committed=Math.max(ramp(prepared,.12,.72),ramp(effort,.025,.32),
  1-ramp(contact,.16,.46))
 const riding=ramp(pace,.6,4.5)
 const free=(1-committed)*(1-.55*riding)
 const closed=blink(t,who)*(1-committed)
 const horizontal=clip(turn+free*.49*fixation(t,who),-1,1)
 // The chin rises in the fold. Keep the sightline down the course
 // and bring it up again as the rider opens above the landing.
 const vertical=.001*(free*1.29*fixation(t,who+6)-1.04*effort
  -.36*committed+.58*ramp(contact,-.25,-.015)*(1-ramp(contact,.03,.31)))
 // The lower lid lifts in the wind. Keep the cheek engaged briefly
 // while the brow relaxes after a landing. Independent of the blink.
 const hold=ramp(contact,-.20,-.055)*(1-ramp(contact,.19,.52))
 const narrow=ramp(pace,1.7,7.2)*(.58+.42*hold)
 return {closed,horizontal,vertical,narrow}
}
