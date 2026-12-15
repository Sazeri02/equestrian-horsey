// Small departures from Thalia's stride, in radians. A positive delay
// places the crest high point later in the same hind-to-fore cycle.
// None of the coefficients are fed back into the simulation.
const styles=[
 {height:0,range:0,delay:0,flex:0,bend:0},
 {height:-.039,range:.029,delay:.119,flex:.016,bend:-.023},
 {height:.052,range:-.016,delay:-.125,flex:-.022,bend:.032},
 {height:.016,range:-.041,delay:.056,flex:-.009,bend:-.014},
 {height:-.057,range:.049,delay:-.074,flex:.024,bend:.016},
 {height:.038,range:.018,delay:.093,flex:-.018,bend:.046}
]
function smooth(t:number){
 const x=Math.max(0,Math.min(1,t))
 return x*x*(3-2*x)
}
export function carriageOffset(mount:number,phase:number,active:number,walk:number,canter:number,bend:number,arc:number,landing:number){
 const style=styles[mount]??styles[0]
 // Takeoff holds the stride phase. Let every horse reach the same
 // bascule, then resume the individual rhythm after the phase reset.
 const weight=active*(arc>=0?1-smooth(arc/.232):smooth(landing/.42))
 if(!weight||!mount)return {nod:0,jaw:0,yaw:0}
 const {height,range,delay,flex}=style
 const beat=phase-1.15
 const stride=(.19+range)*Math.cos(beat-delay)-.19*Math.cos(beat)
 const other=range*(.52*walk*Math.cos(2*phase-delay)+.31*(1-walk)*Math.sin(phase-delay))
 const nod=weight*(height+(stride-other)*canter+other)
 // Allow the nose to follow the poll, with a smaller change in angle.
 const jaw=-.76*nod+weight*flex
 return {nod,jaw,yaw:-weight*style.bend*bend}
}
