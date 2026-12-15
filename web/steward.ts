import * as T from 'three'
import {V,loft,rod,oval,curve,box,group,bake,clip} from './mesh'
import {ramp} from './grip'

// The entrance is behind the rider at the start of the timed courses.
// Work in gate space, facing +Z before turning towards the ring.
export function stewardPose(tick:number,x:number,z:number){
 const t=tick/120
 const distance=Math.hypot(x,z)
 const watching=1-ramp(distance,14,33)
 const turn=clip(Math.atan2(-x,Math.max(.7,-z)),-1.18,1.18)
 const release=ramp(t,.16,.84),settle=ramp(t,.96,2.06)
 const breath=Math.sin(2.41*t)
 return {
  torso:.37+.23*watching*(turn-.37)+.016*breath,
  heading:.58+watching*(turn-.58)+.044*Math.sin(t*2.21),
  chin:-.013-.132*watching+.105*ramp(t,.27,.49)*(1-ramp(t,.49,.81)),
  shoulder:.24+.29*release-1.81*settle+.021*breath,
  elbow:.41-.34*release+.12*settle,
  sweep:-.12-.56*release+.39*settle,
  wrist:.09+.24*release-.21*settle
 }
}

export function gateSteward(parent:T.Group){
 const base=group(parent,2.37,0,1.42)
 base.name='Gate steward'
 const legs=group(base),chest=group(base,0,.962,0)
 const head=group(chest,0,.569,.018),upper=group(chest,.188,.454,0)
 const fore=group(upper,.302,0,0),hand=group(fore,.249,0,0)
 const cloth=group(chest),cap=group(head),sleeve=group(upper),cuff=group(fore)
 const blue=0x215581,indigo=0x142c46,sky=0x5c95b7,ink=0x202127,white=0xf2f0dc
 const skin=0xb97550,shadow=0x854832
 legs.rotation.y=-Math.PI+.41
 for(const d of [-1,1]){
  const leg=group(legs,d*.103,0,d*.056)
  loft(leg,indigo,[[.069,.079,.089,.041*d],[.107,.084,.093,.04*d],[.136,.073,.083,.04*d],
   [.173,.077,.084,.039*d],[.414,.084,.082,.026*d,.026],[.476,.087,.092,.021*d,.033],
   [.513,.08,.091,.019*d,.025],[.67,.093,.108,.01*d],[.835,.101,.123],[.956,.102,.101,0,-d*.056]],14)
  const foot=group(leg,d*.041,0,.028)
  foot.rotation.y=.17*d
  oval(foot,ink,0,.031,.015,.077,.029,.151)
  oval(foot,0x37373a,0,.071,.014,.075,.061,.145)
  rod(foot,0x777775,V(-.044,.116,.058),V(.044,.116,.058),.006)
 }
 loft(legs,indigo,[[.812,.177,.123],[.88,.19,.136],[.979,.179,.127]],18)
 loft(legs,ink,[[.935,.186,.134],[.977,.186,.132]],20)
 box(legs,0x93908b,0,.957,.133,.064,.032,.009)
 loft(cloth,blue,[[-.005,.17,.126],[.037,.19,.14],[.068,.179,.134],
  [.129,.17,.131],[.297,.184,.127],[.397,.203,.133],[.469,.211,.11],[.499,.167,.088],[.534,.071,.071]],20)
 rod(cloth,skin,V(0,.492,0),V(0,.606,.026),.075,.065)
 for(const d of [-1,1]){
  rod(cloth,sky,V(d*.075,.523,.041),V(d*.044,.45,.119),.033,.016)
  curve(cloth,white,[[d*.069,.523,.042],[d*.084,.421,.12],[d*.059,.338,.132],[0,.22,.145]],.005,9,5)
 }
 box(cloth,white,0,.173,.145,.078,.103,.007)
 box(cloth,0x3286a2,0,.2,.15,.071,.023,.003)
 box(cloth,indigo,0,.153,.15,.048,.008,.004)
 // Radio clipped at the belt with the free thumb tucked just behind it.
 oval(cloth,blue,-.165,.437,.004,.091,.067,.089)
 rod(cloth,blue,V(-.167,.461,0),V(-.24,.24,.021),.092,.073)
 rod(cloth,sky,V(-.229,.272,.017),V(-.235,.252,.019),.077)
 rod(cloth,skin,V(-.24,.246,.021),V(-.259,.139,.047),.06,.056)
 rod(cloth,skin,V(-.259,.139,.047),V(-.234,-.012,.121),.056,.037)
 oval(cloth,skin,-.214,-.046,.129,.046,.073,.035)
 box(cloth,ink,-.173,-.036,.107,.074,.138,.058)
 rod(cloth,ink,V(-.16,.02,.12),V(-.174,.13,.113),.006)
 // Jaw, brow, ears and a shaded wraparound lens below a curved visor.
 loft(cap,skin,[[.012,.031,.035,0,.058],[.029,.056,.065,0,.036],[.065,.074,.078,0,.024],
  [.106,.085,.092,0,.009],[.159,.083,.098],[.208,.081,.086],[.234,.045,.044]],18)
 oval(cap,0x31251f,0,.133,-.054,.085,.097,.061)
 for(const d of [-1,1]){
  oval(cap,skin,d*.084,.114,.001,.016,.032,.019)
  oval(cap,shadow,d*.089,.116,.009,.01,.018,.012)
  oval(cap,0x182330,d*.038,.127,.096,.04,.024,.012).rotation.y=d*.42
  rod(cap,ink,V(d*.069,.134,.082),V(d*.087,.134,-.02),.005)
 }
 oval(cap,skin,0,.098,.106,.016,.029,.021)
 rod(cap,ink,V(-.011,.13,.105),V(.011,.13,.105),.006)
 curve(cap,0x743b31,[[-.024,.07,.096],[0,.067,.104],[.024,.07,.096]],.003,6,5)
 loft(cap,white,[[.154,.094,.11],[.196,.094,.107],[.227,.079,.087],[.245,.046,.047],[.25,.001,.001]],20)
 oval(cap,indigo,0,.158,.107,.095,.01,.083).rotation.x=.12
 oval(cap,white,0,.164,.104,.095,.01,.083).rotation.x=.12
 oval(cap,blue,0,.202,.106,.018,.016,.005)
 oval(sleeve,blue,.018,0,0,.09,.084,.087)
 rod(sleeve,blue,V(.022,0,0),V(.209,0,0),.088,.073)
 rod(sleeve,sky,V(.186,0,0),V(.206,0,0),.076,.075)
 rod(sleeve,skin,V(.205,0,0),V(.302,0,0),.058,.052)
 oval(cuff,skin,0,0,0,.051,.052,.052)
 rod(cuff,skin,V(),V(.067,0,0),.052,.057)
 rod(cuff,skin,V(.067,0,0),V(.261,0,0),.057,.032)
 rod(cuff,ink,V(.202,0,0),V(.227,0,0),.042,.039)
 oval(hand,skin,.043,0,0,.066,.043,.026)
 rod(hand,skin,V(.025,.03,0),V(.082,.066,.011),.017,.011)
 for(let i=0;i<4;i++)rod(hand,skin,V(.079,.03-.019*i,0),V([.164,.177,.17,.15][i],.039-.025*i,.014),.012,.008,7)
 for(const part of [legs,cloth,cap,sleeve,cuff,hand])bake(part,true)
 hand.name='Signal hand'
 return (s:Float32Array,x:number)=>{
  const a=stewardPose(s[0],s[1]-x-base.position.x,-s[2]-60-base.position.z)
  chest.rotation.y=-Math.PI+a.torso
  head.rotation.set(a.chin,a.heading-a.torso,0,'YXZ')
  upper.rotation.set(0,a.sweep,a.shoulder,'YZX')
  fore.rotation.z=a.elbow
  hand.rotation.set(.16,0,a.wrist)
 }
}
