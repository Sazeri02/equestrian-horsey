// Carry the hamstrings into the upper gaskin as the hind foot takes
// weight. Use the tibia relative to the trunk so the correction eases
// out on collection and leaves the folded jump shape alone.
import * as T from 'three'
import {ramp} from './grip'
import {pairedShape} from './thigh-roll'

export function openLeg(spine:T.Matrix4,femur:T.Matrix4,tibia:T.Matrix4,speed=0,arc=-1){
 const a=spine.elements
 const pitch=(b:number[])=>Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1])
 const thigh=pitch(femur.elements),leg=pitch(tibia.elements)
 // Treat extension and folding as one continuous change in the
 // muscle. Three independent thresholds made the contour pulse
 // twice in rapid succession as the hoof rolled into the swing.
 const bend=Math.hypot(.81*thigh,Math.min(0,leg),.60*Math.max(0,thigh-leg))
 // Retain less of the standing shape in fast work. Hand the skin
 // over to the jump fold progressively as the hind feet leave.
 const load=1-.25*ramp(speed,1.2,4.25)
 const contact=1-ramp(arc,0,.16)+ramp(arc,.76,1)
 return (1-ramp(bend,.15,.64))*load*contact
}

// Millimetres on a 6 × 7 × 3 grid in the rest frame. Fitted to an
// uninterrupted contour from the buttock to the hock, penalising
// stretched and crushed edges over the stride. Each triplet is XYZ.
const shifts=[
 0.363,14.795,-2.69,-17.184,-1.138,0.768,8.905,6.922,-4.89,
 21.177,-13.76,1.909,25.197,7.527,1.314,-16.669,-13.299,2.546,
 -24.425,19.491,-4.584,-64.423,-51.19,1.578,103.849,59.037,-0.848,
 -6.022,-3.407,29.926,80.803,46.702,-23.271,-155.235,-71.126,10.428,
 -28.061,-26.486,-20.158,-31.846,-24.598,2.222,99.242,51.456,15.418,
 39.857,38.452,-6.017,17.979,5.073,10.687,-44.012,-15.684,-2.622,
 -25.46,-19.548,0.608,6.813,1.564,-1.163,13.596,2.605,-1.3,
 3.624,-23.255,9.302,-1.312,-30.918,-1.754,36.807,18.218,5.669,
 -39.833,28.458,-10.759,8.943,32.19,-1.847,-61.945,-23.252,1.945,
 59.337,-26.745,17.521,40.299,28.421,-5.445,-39.125,-21.958,-4.334,
 -1.908,-8.664,-61.819,-88.422,-30.423,45.833,184.067,83.228,-16.508,
 60.637,40.185,15.613,70.868,46.768,10.634,-115.235,-77.927,-20.851,
 -46.437,-41.063,21.249,-46.166,-12.036,-24.006,82.916,47.916,-2.539,
 41.055,16.823,0.477,0.548,6.167,-1.418,-18.879,-19.742,6.29,
 -8.728,9.844,-3.867,27.766,70.566,-11.804,-72.853,-47.189,5.878,
 64.985,-7.773,2.645,-103.591,-109.595,27.06,169.396,87.555,-26.367,
 -131.675,-37.026,-7.119,174.067,153.171,-25.644,-169.585,-121.344,31.951,
 107.41,112.371,60.878,-60.511,-107.334,-29.735,-1.299,47.399,3.324,
 -78.688,-62.917,23.636,-24.911,-6.542,-45.065,62.349,47.161,16.707,
 70.359,64.81,-42.267,33.02,-12.561,33.454,-57.268,-28.763,20.046,
 -38.524,-8.253,-6.214,-7.507,-13.094,13.279,17.166,27.737,-18.471,
 -37.613,-20.121,-11.946,29.833,-42.485,30.722,36.97,32.628,-18.819,
 30.61,32.835,18.902,5.13,52.087,-52.073,-121.679,-68.812,40.53,
 70.963,36.829,-15.168,-209.392,-178.432,49.354,235.822,169.252,-38.272,
 -99.951,-108.745,-37.483,134.172,117.784,20.325,-119.379,-93.962,-14.915,
 88.63,14.174,-75.195,-40.354,61.816,42.995,40.339,-41.976,40.607,
 -49.719,-5.487,58.233,-16.959,-54.747,-26.116,12.763,49.174,-39.711,
 22.435,-7.559,-8.926,14.384,31.487,-3.136,-0.702,-20.789,16.27,
 32.751,18.566,3.825,-48.853,1.29,-6.465,0.145,-7.767,4.348,
 -59.91,-40.588,-11.867,68.873,13.76,19.402,22.471,18.567,-12.037,
 11.533,7.185,-6.672,35.013,78.22,-10.853,-101.268,-95.262,10.84,
 15.109,23.239,45.317,-31.574,-34.819,-43.231,67.977,49.658,23.211,
 -4.62,25.707,27.961,-37.563,-76.905,-2.948,-7.492,36.092,-35.743,
 -10.575,-14.52,-25.887,51.691,52.207,11.846,-7.553,-28.436,13.571,
 8.638,12.641,4.939,-31.551,-27.859,-4.769,7.688,16.471,4.766,
 -14.781,-12.575,2.511,19.147,8.228,-1.595,-3.447,-1.84,-1.345,
 18.585,24.505,-9.744,-36.441,-20.226,2.22,-2.787,0.976,4.177,
 -8.257,-18.611,39.87,2.967,-25.49,-14.825,25.164,30.799,-10.404,
 -4.745,13.409,-40.885,-0.822,0.725,37.124,-21.532,-12.471,-16.23,
 -10.671,-28.645,2.546,27.486,43.227,-12.16,-0.213,-20.754,13.021,
 16.296,10.628,0.966,-27.672,-19.766,2.75,5.529,10.932,-3.414,
 -8.08,-3.474,5.079,14.63,6.036,-7.55,-1.934,-1.756,4.585,
]
const columns=[-.997,-.935,-.873,-.811,-.749,-.687]
const rows=[.73,.796,.862,.928,.994,1.06,1.126]
const weight=(x:number)=>Math.exp(-x*x)
function shape(x:number,y:number,z:number,d:T.Vector3){
 const side=Math.abs(z)
 // A very short return in the lateral crease needs to stay seated.
 const fold=Math.hypot(x+.804,y-.887,side-.207)
 const mask=ramp(fold,.01196,.03276)*ramp(x,-1.15,-1.03)*(1-ramp(x,-.667,-.53))
  *ramp(y,.612,.731)*(1-ramp(y,1.186,1.312))*ramp(side,.014,.1)*(1-ramp(side,.269,.352))
 // The lower muscle wraps across the outer gaskin. A broad, flat
 // crest carries the two close skin layers together over the fold.
 const line=y-.878-.645*(x+.806)
 const ridge=weight(Math.max(0,Math.abs(x+.812)-.037)/.101)*weight(Math.max(0,Math.abs(line)-.031)/.052)
 const upper=weight((x+.831)/.12)*weight((y-1.015)/.098)*ramp(y,.903,.994)
 const volume=ramp(side,.064,.162)*(1-ramp(side,.288,.348))*ramp(x,-1.056,-.959)
  *(1-ramp(x,-.645,-.53))*ramp(y,.642,.779)*(1-ramp(y,1.149,1.274))
 const flank=volume*(.016*ridge-.013*upper)
 if(!mask)return d.set(0,0,Math.sign(z)*flank)
 const inner=weight((side-.096)/.101),centre=weight((side-.168)/.101),outer=weight((side-.24)/.101)
 let dx=0,dy=0,dz=0,k=0
 for(const cx of columns){
  const wx=weight((x-cx)/.087)
  for(const cy of rows){
   const w=wx*weight((y-cy)/.083)
   dx+=w*(inner*shifts[k]+centre*shifts[k+3]+outer*shifts[k+6])
   dy+=w*(inner*shifts[k+1]+centre*shifts[k+4]+outer*shifts[k+7])
   dz+=w*(inner*shifts[k+2]+centre*shifts[k+5]+outer*shifts[k+8])
   k+=9
  }
 }
 return d.set(.001*mask*dx,.001*mask*dy,Math.sign(z)*(.001*mask*dz+flank))
}
export function taper(mesh:T.SkinnedMesh){
 // The skin crosses the lower fold almost edge-on. Blend the
 // normals towards the rounded section of the muscle to avoid
 // turning the whole fold into a dark line at grazing incidence.
 const target=new T.Vector3()
 function sheet(x:number,y:number,z:number,n:T.Vector3){
  const a=Math.abs(z)
  const fade=ramp(y,.725,.85)*(1-ramp(y,1.023,1.165))*ramp(a,.081,.156)
   *ramp(x,-1.026,-.913)*(1-ramp(x,-.809,-.645))
  if(!fade)return
  const u=Math.min(-.08,(x+.749)/.139),w=(a-.155)/.085
  const slope=.46-.99*ramp(y,.767,.959)
  target.set(u,-u*slope-.22*w*w,Math.sign(z)*w).normalize()
  n.lerp(target,.813*fade).normalize()
 }
 return pairedShape(mesh,'thigh contour',shape,(x,y,z)=>x>-1.15&&x<-.53&&y>.612&&y<1.312&&Math.abs(z)>.014,sheet)
}
