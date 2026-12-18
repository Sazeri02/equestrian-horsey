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

// The leading forefoot takes the weight first. The poll comes up with
// the next hind push and the jaw opens a little later. A related element
// of a combination needs a short recovery to prepare for takeoff again.
export function rebalance(time:number,flight:number,launch:number,speed:number,collect:number,related:boolean,mount:number){
 if(time<=.112||time>=.94)return 0
 const beat=related?.58:1
 const t=time/beat
 const carry=.53+(.13*smooth((flight-.82)/.12))+.34*smooth((speed-launch+.09)/.63)
 const character=[1,.78,.91,.74,1.06,.87][mount]??1
 return character*carry*smooth(speed/5)*(1-.52*collect)*smooth((t-.198)/.406)*(1-smooth((t-.612)/.328))
}

export function carriageHeight(mount:number){
 return styles[mount]?.height??0
}

// Rotation at the poll, independent of the withers. The chin comes
// forward as the knees fold, then settles before the landing reach.
// A longer oxer draws the head out farther than a single upright.
const reach=[.19,.258,.119,.147,.286,.165]
export function flightJaw(arc:number,mount:number,spread:number){
 if(arc<=.145||arc>=.845)return 0
 const open=smooth((arc-.145)/.283)
 const settle=smooth((arc-.517)/.328)
 return ((reach[mount]??reach[0])+.045*smooth((spread-.32)/1.32))*open*(1-settle)
}

// On a tight turn the poll settles less deeply onto leading fore support.
// Ease the lift at the top of the nod and at speed. The caller supplies
// the canter and jump envelope already used for the stride.
export function turnLift(bend:number,beat:number,gallop:number,collection:number,carriage:number,mount:number){
 const support=.5-.5*beat
 const weight=smooth((Math.abs(bend)-.22)/.56)*carriage
 // A quiet canter has less nod to take up. Keep the average lift
 // while leaving room for the poll to follow the leading forefoot.
 const range=styles[mount]?.range??0
 const amplitude=Math.max(.016,.066+Math.min(0,1.2*range))
 return weight*(.074+amplitude*(support-.5))*(1-.63*gallop)*(1-.58*collection)
}
