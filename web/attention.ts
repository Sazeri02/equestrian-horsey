import {clip} from './mesh'

// Times are measured on the replay clock. Each mount has its own sequence
// of short ear movements, with the other ear remaining on the line.
const smooth=(t:number)=>{const u=clip(t);return u*u*(3-2*u)}
function pulse(t:number,up:number,wait:number,down:number){
 return smooth(t/up)*(1-smooth((t-up-wait)/down))
}
export function attention(mount:number,t:number,active:number,bend:number,bob:number,prep:number,air:number,landing:number){
 const shift=mount*.827
 const u=t*.251+shift
 const cycle=Math.floor(u)
 // Vary the interval between blinks. Close faster than the lid lifts.
 const when=1.03+.74*Math.sin(3.68*cycle+shift)
 const blink=pulse((u-cycle)*3.984-when,.072,.024,.139)
 // Hold the gaze through flight. The rider's preparation and the
 // landing clock bound the response without using future samples.
 const approach=air<0?prep:prep*(1-smooth(air/.17))+smooth(air/.17)
 const focus=air<0?Math.max(approach,1-smooth(landing/.46)):approach
 const close=blink*(1-.89*focus)
 const flickTime=t/3.38+shift
 const event=Math.floor(flickTime)
 const side=Math.sin(event*2.373+shift+.61)>0?1:-1
 const age=(flickTime-event)*3.38-.69-.51*Math.sin(event*4.98+shift)
 const flick=pulse(age,.169,.11,.38)
 const listen=flick*(1-focus)*(.91-.32*active)
 const steady=active*(1-focus)
 // Height already blends across the stride reset at gait changes.
 const bounce=steady*clip(bob/.075,-1,1)
 const nod=-.041*bounce
 // The cartilage flexes after the root has started to swing.
 // Reconstruct the earlier command for a short lag without storing
 // any state between frames or assuming a forward replay.
 const lag=(pulse(age-.057,.169,.11,.38)-flick)*(1-focus)*(.91-.32*active)
 return {side,listen,focus,close,nod,bend,shift,t,lag,bounce,landing}
}
export function pinna(a:ReturnType<typeof attention>,side:number){
 const orient=a.listen*(a.side===side?1:.09)
 const follow=side*a.bend
 const wave=Math.sin(a.t*.92+side*.72+a.shift)
 const quiet=1-a.focus
 const outward=.158+.064*quiet*wave+.16*orient+.058*follow
 const swivel=.12+quiet*(.22+.16*wave)+1.14*orient+.19*follow
 const pitch=-.15-.177*a.focus+.56*orient+.067*follow+a.nod+.055*quiet*Math.sin(a.t*1.49+side+a.shift)
 // With the ears trained on the fence, the ends yield forwards
 // under braking, spring back and settle on successive supports.
 const time=a.landing
 const contact=Number.isFinite(time)?pulse(time,.075,.011,.098)-.55*pulse(time-.15,.081,.01,.126):0
 const swing=a.lag*(a.side===side?1:.09)
 const beat=-a.bounce*(1-.09*side)
 const tip=clip(-1.64*swing+.23*beat+.12*quiet*wave+(.77+.075*side)*contact,-1,1)
 return {pitch,outward:outward*side,swivel:-side*swivel,tip}
}
