import {version as buildVersion} from '../package.json'
import {challenge,paceSections,Pace,goldTime} from '../content/pace'
import {builds,mounts,stops,coursesAt,visit} from '../content/circuit'
import {saluteAt} from './grip'
import './style.css'
import {FrameBudget} from './budget'
import {firstView} from './present'
import {cycleCamera} from './grandstand'
import {cameras,gameView} from './scene'
import {Course,intro,schooling,dressage,ring,label,len,P,suggested,progressAt} from '../content/courses'
import {test,Mark} from '../content/tests'
import {gait,empty,hash,angle,nearest,RideEvent,currentRevision} from './sim'
import {clip} from './mesh'
import {Run} from './run'
import {PoseBuffer} from './pose'
import {reduceSheet} from './judging'
import {Session,advance,convert,placeOf,order,programs,pairs,practice,disciplines,create} from './competition'
import {Input,keys,defaults,defaultKeys,keyname,Settings} from './controls'
import {ui,el,announce,home,panel,choice,only,btn,row,tabs,icon,filesLink} from './ui'
import {Disk,fresh,Ride,openVault,save,checked} from './vault'
import {ArenaAudio} from './audio'
import {map} from './map'
import {planner} from './planner'
import {phrase} from './score'
import {linked,singles,sectors,segment} from '../content/field'
import {Ghost,keepBest,personal,splitSheet} from './field'
let region=0,withGhost=false,ghost:Ghost|undefined,ghostPose:Float32Array|undefined
let view:Awaited<ReturnType<typeof gameView>>,wasm:WebAssembly.Module,idle:Float32Array
let screen='boot',disk:Disk=fresh(),storeOK=true,course:Course=intro,horse=0,disc=0,rehearsal=false,round:Session|undefined
let run:Run,cam=0,hud=true,briefFrom='home',settingFrom='home',replayFrom='',lastResult:Ride,backPage='home'
let lastReady=0,wide=false,planned:P[]|undefined
let cfg:Settings={...defaults},audio=new ArenaAudio(),settingTab=0,rideStart=0
let archiveIndex=0,menuDirty=true,guideFrom='brief',rideFault='',noticeUntil=0,seekSpeed=1,play=true,prevClock=0,carry=0,lastView=0,padTime=0,startWait=false,modeHint='',tickTime=0
const motion=new PoseBuffer()
const canvas=el('arena') as HTMLCanvasElement
const assists=['Guided','Club','Expert'],qualities=['Auto','Performance','Balanced','Cinematic']
const endings=['Riding','Complete','Disobedience limit','Wrong fence or direction','Time limit','Unsafe contact','Retired','Withdrawn']
const time=(secs:number)=>{let ticks=Math.round(secs*100);return Math.floor(ticks/6000)+':'+String(Math.floor(ticks%6000/100)).padStart(2,'0')+'.'+String(ticks%100).padStart(2,'0')}
const primary=(action:string,text:string)=>btn(action,text,'primary','right')
const key=(k:string)=>keyname(cfg.bindings[k])
const hint=(k:string)=>'<kbd>'+key(k)+'</kbd>'
const stat=(k:string,v:string)=>`<div class="stat"><span class="tiny">${k}</span><strong>${v}</strong></div>`
const flag=(on:boolean)=>on?'checked':''
const input=new Input(cfg,action,(x,y)=>{if((x||y)&&view)view.rotate(x,y*(cfg.invert?-1:1))})
const title=(c:Course)=>c.mode===2?'Cross-country':c.mode===1?'Dressage':'Show jumping'
const detail=(c:Course)=>c.mode===1?test(c.id).length+' movements · 20 × 60 m':c.g.filter(g=>g.k&&!g.alt).length+(c.id==='intro'?' effort · ':' efforts · ')+Math.round(c.len).toLocaleString('en-US')+' m · '+time(c.limit).slice(0,-3)
const guideCanvas='<canvas class="minimap" id="course" width="486" height="570" aria-label="Plan of the course"></canvas>'
const rules=`<span class="tag">Game rules · 04</span><p>The centre of the horse’s trunk triggers each line. Cross the start once in the direction shown. The clock stays live if you circle back. Take each number in order with red triangles on your right. A fallen top pole or foot in open water costs four. The first refusal costs four, the second ends the round. Re-enter a refused combination at A. The clock continues. Each started four seconds over time adds one, or each started second in the jump-off. Twice the allowance ends your ride.</p>
<span class="tag">Dressage</span><p>Marks out of ten are weighted by coefficient. The judge uses line (30%), rhythm (25%), execution (20%), balance (15%) and transitions (10%). A missed movement earns zero. In Freestyle, phrasing contributes 14% of the mark. Hold the requested position before saluting.</p>
<span class="tag">Eventing</span><p>Dressage penalties are 1.5 times the difference from 100%, rounded to tenths. Cross-country adds 0.4 per started second past 9:46. Refusals cost 20, then 40. A third ends the test. Take either flagged route at a split. The best three finishers of five count. The team result closes after stadium jumping. The first 25 ride again for individual places.</p>
<span class="tag">Championship</span><p>Jumping qualifiers admit the top 45 with a maximum of three per nation. Scores reset for Final A. The best 20 and ties continue to B. Combined penalties decide places, then last-round time to hundredths. Exact ties share a place. Team jumping counts the best three cumulative records of four. Dressage ranks by the mean of three percentages, then the final percentage. These are adapted rules and original courses.</p>`
function toast(txt:string){
 document.querySelector('.notice')?.remove()
 let d=document.createElement('div');d.className='notice';d.textContent=txt;document.body.append(d)
 setTimeout(()=>d.remove(),4000);announce(txt)
}
function persist(){save(disk).catch(()=>{storeOK=false;toast('Storage unavailable. This ride remains in this tab. Export it from Settings.')})}
function settings(){
 input.cfg=cfg;audio.set(cfg)
 document.body.classList.toggle('hc',cfg.contrast)
 document.documentElement.style.fontSize=cfg.text===1?'':(cfg.text*16)+'px'
 try{localStorage.setItem('athens-04',JSON.stringify(cfg))}catch{}
}
const budget=new FrameBudget()
function prepareRide(c:Course,h:number){
 const cinematic=cfg.quality===3
 view.prepare(c,h,low(),cinematic,cinematic&&view.software)
}
function low(){return cfg.quality===1||cfg.quality===0&&view.software}
function quality(menu=false){
 if(!view)return
 const s=cfg.quality===0?Math.min(1.25,devicePixelRatio,1740/innerWidth):[1,.67,.96,Math.min(1.6,Math.max(1.17,devicePixelRatio))][cfg.quality]
 budget.reset(!menu&&(low()||cfg.quality===3&&view.software)?Math.min(.72,680/innerWidth):Math.max(.5,s),view.software)
 view.resize(budget.scale)
 view.land?.load(0)
}
async function init(){
 try{
  try{cfg={...defaults,...JSON.parse(localStorage.getItem('athens-04')||'{}')};disk=await openVault()}catch{storeOK=false}
  settings()
  el('stage').textContent='Loading Thalia and the riding simulation…'
  const res=await fetch('./ride.wasm')
  if(!res.ok)throw Error('Missing ride.wasm')
  wasm=await WebAssembly.compile(await res.arrayBuffer())
  view=await gameView(canvas)
  quality();el('stage').textContent='Lighting the grass arena…'
  idle=new Run(wasm,schooling,0,1).s.slice()
  idle[1]=-12;idle[2]=-7;idle[3]=-.12
  goHome();drawIdle(1);el('load').remove()
  requestAnimationFrame(loop)
 }catch(error){
  el('stage').textContent='Unable to load the arena. Use a browser with WebGL 2 on a static HTTP host. '+(error as Error).message
  el('load').insertAdjacentHTML('beforeend',btn('reload','Retry')+filesLink());console.error(error)
 }
}
function drawIdle(clock:number){
 idle[16]=cfg.reduced?0:Math.sin(clock*2.15)*.004
 view.draw(idle,.02,cfg.reduced?1.72:clock,-1,cfg.reduced);menuDirty=false
}
let presentation:ReturnType<typeof firstView>|undefined
function finishPresentation(){
 presentation?.dispose()
 presentation=undefined
 document.getElementById('preparing')?.remove()
 document.getElementById('hud')?.removeAttribute('aria-busy')
}
// On the software renderer, build the stadium while the player is
// reading the briefing. Never create an active ride, touch its clock or
// inject controls. The real first frame still uses the presentation gate.
let settleBrief=0
let pendingMenu:ReturnType<typeof firstView>|undefined
let primed:{course:Course,horse:number}|undefined
function cancelPreview(){
 clearTimeout(settleBrief)
 pendingMenu?.dispose()
 pendingMenu=undefined
}
function previewArena(){
 if(!view.software||view.backend!=='WebGL 2'||!low()||course.mode!==0)return
 if(primed?.course===course&&primed.horse===horse)return
 const active=()=>!document.hidden&&screen==='brief'&&low()
 // Resizing a canvas before the menu draw retires can block the UI.
 // Poll the GPU without waiting on the main thread. A failed or cancelled
 // preview leaves the normal first-frame path in charge.
 const prepare=()=>{
  if(!pendingMenu)return
  const status=pendingMenu.poll()
  if(status==='pending'&&active()){
   settleBrief=window.setTimeout(prepare,86)
   return
  }
  cancelPreview()
  if(status!=='ready'||!active())return
  view.prepare(course,horse,true)
  // Yield between building the venue and uploading the geometry.
  settleBrief=window.setTimeout(()=>{
   if(!active())return
   const pose=new Run(wasm,course,horse,cfg.help,round?.fatigue||0)
   quality()
   view.reset()
   view.land.board('0:00.00','0',pairs[horse].team+'   '+pairs[horse].bib+'   '+pairs[horse].name,'NEXT   1')
   if(cfg.cues&&pose.follow)view.land.guide?.(planned||pose.path,0)
   view.draw(pose.s,1/120,0,0,cfg.reduced,cfg.dist,cfg.fov)
   primed={course,horse}
  },64)
 }
 settleBrief=window.setTimeout(()=>{
  if(!active())return
  pendingMenu=firstView(view.r)
  prepare()
 },1050)
}
let calibrating=0
function page(name:string,back='home'){
 discardDraw()
 stopPulse()
 cancelPreview()
 if(name!=='brief')primed=undefined
 if(screen==='riding'&&['results','bow'].includes(name))audio.endRide()
 if(calibrating||name==='riding'||name==='replay'||screen==='replay'||screen==='salute'||screen==='results'||(screen==='riding'&&!['results','bow'].includes(name)))audio.clear()
 calibrating=0
 finishPresentation();screen=name;backPage=back;input.clear();input.capture='';noticeUntil=0;modeHint='';canvas.style.cursor='';document.querySelector('.notice')?.remove()}
function goHome(){
 page('home');round=undefined;rehearsal=false;cam=0;hud=true
 quality(true);view.prepare(schooling,0,false,cfg.quality===3,view.software);view.land.board('0:00.00','0','ATHENS   2004','MARKOPOULO');menuDirty=true
 home(!!disk.session&&!disk.session.ended,cfg.mute,!storeOK)
}
function selectProgram(){
 page('comp');let d=disciplines[disc]
 panel('Competition','Markopoulo · August 2004',tabs(disciplines.map(d=>d.title),disc,'disc')+
 `<div class="grid"><div><span class="tag">Championships</span>${d.programs.map(i=>choice('program'+i,programs[i].name,programs[i].desc)).join('')}${disk.session&&!disk.session.ended?choice('resume','Resume','Continue your saved championship'):disk.session?.ended?choice('standings','Final standings',programs.find(p=>p.id===disk.session!.id)!.name):''}</div><div><span class="tag">Single rounds</span>${d.courses.map((c,i)=>row('quick'+i,c.name,detail(c))).join('')}</div></div>`,'',true)
}
function training(){
 page('train')
 panel('Training','Open practice',`<p>Ride a single line or study a full course. Use ${hint('retry')} to reset instantly in practice.</p>`+choice('field','Cross-country school','Pick any of 35 fences or connect a sector. Ride with your best recorded line.')+[intro,...practice].map((c,i)=>choice('school'+i,c.name,detail(c))).join(''))
}
function fieldSchool(){
 page('field','train')
 const section=sectors[region],part=linked[region]
 const card=singleCard(part,'chain'+region)
 const all=sectors.map((d,i)=>choice('region'+i,d.name,'Fences '+d.a+'–'+d.b+' · '+Math.round(linked[i].len)+' m',region===i)).join('')
 const list=singles.slice(section.a-1,section.b).map((c,k)=>singleCard(c,'single'+(section.a-1+k))).join('')
 panel('Cross-country school','Practice · Attica',`<div class="fieldschool"><div><span class="tag">Choose a sector</span><select id="regionpick" aria-label="Practice sector">${sectors.map((q,i)=>'<option value="'+i+'" '+(i===region?'selected':'')+'>'+q.a+'–'+q.b+' · '+q.name+'</option>').join('')}</select><div class="sectorlist">${all}</div></div><div><span class="tag">Ride the sector</span>${card}<p>${section.cue}</p><span class="tag">Isolate one effort</span>${list}</div></div>`,btn('school5','Ride all 35'),true)
 const b=ui.querySelector<HTMLElement>('[data-act="region'+region+'"]')!
 if(b.offsetHeight){b.scrollIntoView({block:'nearest',inline:'center'});b.focus({preventScroll:true})}
 else el('regionpick').focus({preventScroll:true})
 function singleCard(c:Course,id:string){
  const best=personal(disk,c)
  return row(id,c.name,Math.round(c.len)+' m'+(c.g.some(g=>g.alt)?' · two lines':'')+(best?' · Best '+time(best.result.time)+' · '+best.result.score+' pen.':''))
 }
}
function ghostControl(){
 if(!rehearsal||course.mode!==2)return ''
 const best=personal(disk,course)
 if(!best)return '<p>Finish this route to save your own ghost for practice.</p>'
 return '<span class="tag">Personal ghost</span>'+tabs(['Off','Show ghost'],Number(withGhost),'ghost')+'<p>'+pairs[best.horse].horse+' · '+time(best.result.time)+' · '+best.result.score+' penalties · '+assists[best.help]+'. Cyan marks the recorded position after the start. The ghost fades near your horse.</p>'
}
function pairing(){
 page('pair','brief')
 panel('Choose a pair','Competition stable',pairs.map((p,i)=>choice('horse'+i,p.name+' & '+p.horse,p.team+' · '+p.desc,i===horse)).join(''))
}
function pick(c:Course,from:string,training=false,session?:Session){
 round=session;course=c;briefFrom=from;rehearsal=training;if(round)horse=round.horse
 rideStart=0;wide=false;planned=undefined;withGhost=false;brief()
}
let site=0,mount=0,track=3,sand=false,athensNight=false
// The vault already stores a best per assist and line setting. Keep
// each mount separate and show its quickest clear on either surface.
function challengeBest(c:Course,mount:number){
 const prefix=c.id+'m'+mount+'-'
 return Math.min(...Object.entries(disk.best).filter(([k,v])=>k.startsWith(prefix)&&v>0&&v<10000).map(([,v])=>v))
}
const entryName=(c:Course,h:number)=>c.circuit?mounts[c.circuit.mount][0]:pairs[h].horse
function circuit(){
 page('circuit')
 const stop=stops[site],tracks=coursesAt(site)
 const options=(a:string[],value:number)=>a.map((s,i)=>`<option value="${i}" ${i===value?'selected':''}>${s}</option>`).join('')
 panel('Grand Prix','International jumping · 10 venues',`<div class="tour">
 <div class="cities">${stops.map((q,i)=>`<button data-act="city${i}" aria-pressed="${i===site}" style="--trim:#${q.trim.toString(16).padStart(6,'0')};--accent:#${q.gold.toString(16)}"><b>${q.city}<em></em></b><small>${q.name}</small></button>`).join('')}</div>
 <section>${site===0?`<label class="session-light">Lighting<select id="athensLight">${options(['Attica sun','Floodlights'],+athensNight)}</select></label>`:`<span class="tiny">${stop.light}</span>`}<h3>${stop.name}</h3><p>${stop.description}</p>
 <div class="round-settings"><label>Course<select id="track">${options(tracks.map((t,i)=>i===0?'Masters · '+t.name:i===1?'Jump-off · '+t.name:i===2?'Classic · '+t.name:i===3?'Challenge · '+t.name:t.name),track)}</select></label>
 <label>Footing<select id="surface">${options(['Grass','Sand'],+sand)}</select></label></div>
 <div class="tiny" id="courseInfo" aria-live="polite">${detail(tracks[track])}</div>
 <label for="mount">Horse</label>
 <div class="stable" role="group" aria-label="Choose a horse">${mounts.map(([name,coat],i)=>`<button data-mount="${i}" aria-pressed="${i===mount}" aria-label="${name} · ${coat}" title="${name} · ${coat}"><img alt="" width="512" height="368" src="./stable/head-${i}.webp"><span>${name}</span></button>`).join('')}</div>
 <select id="mount" aria-describedby="build">${options(mounts.map(([n,c],i)=>n+' · '+c+' · '+['Balanced','Long stride','Agile'][i%3]),mount)}</select>
 <p id="build" aria-live="polite">${builds[mount]}</p></section></div>`,primary('enterGP','Review round'),true)
 const showProgress=()=>{
  const c=tracks[track],best=challengeBest(c,mount)
  let wins=0
  ui.querySelectorAll<HTMLElement>('.cities em').forEach((e,i)=>{
   const t=coursesAt(i)[3],won=challengeBest(t,mount)<=goldTime(t,mount%3)
   if(won)wins++
   e.textContent=challenge(c)&&won?'Gold':''
  })
  el('courseInfo').textContent=detail(c)+(challenge(c)?' · '+wins+'/10 gold'+(isFinite(best)?' · Best '+time(best):''):'')
 }
 showProgress()
 el('track').onchange=e=>{
  track=+(e.target as HTMLSelectElement).value
  showProgress()
 }
 const select=el('mount') as HTMLSelectElement
 const portraits=Array.from(ui.querySelectorAll<HTMLButtonElement>('[data-mount]'))
 const choose=(i:number)=>{
  mount=i;select.value=String(i);showProgress()
  portraits.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  el('build').textContent=builds[i]
 }
 select.onchange=()=>choose(+select.value)
 portraits.forEach((button,i)=>button.onclick=()=>choose(i))
 if(site===0)el('athensLight').onchange=e=>athensNight=!!+(e.target as HTMLSelectElement).value
 el('surface').onchange=e=>sand=!!+(e.target as HTMLSelectElement).value
}
function brief(){
 page('brief',briefFrom)
 const p=pairs[horse],d=course.mode===1,xc=course.mode===2
 let stage=course.circuit?stops[course.circuit.site].name+' · '+(course.circuit.sand?'Sand':'Grass')+(course.circuit.floodlights?' · Floodlights':''):round?programs.find(a=>a.id===round!.id)!.name+' · Round '+(round.stage+1):title(course)+' · '+(rehearsal?'Training':course.night?'Night session':'Day session')
 let help=d?`Trot in with two taps of ${hint('up')}. Follow the test sheet. Use ${hint('halt')} just before X, wait three seconds and salute with ${hint('jump')}. ${hint('line')} assists your line.`:`Tap ${hint('up')} ${xc?'four times for gallop':'three times for canter'}. Steer with ${hint('left')} ${hint('right')}. ${cfg.help===0?(xc?'Follow the gold route. ':'Follow the paired white marks on the ground or the gold line on the map. ')+'Your horse takes off automatically on a balanced approach.':'Tap '+hint('jump')+' from '+(xc?'6–10':challenge(course)?'4–5.5':'3–7')+' metres before the fence.'} ${hint('pause')} pauses.`
 if(course.circuit&&course.mode===3)help+=' Lengthen with '+hint('long')+' on the straights. Release before each bend. Every started second over time costs one fault.'
 const timed=challenge(course)
 if(timed)help+=(cfg.hold?' Tap ':' Hold ')+hint('long')+' on green. '+(cfg.hold?'Tap again':'Release')+' on orange before turning or jumping.'+(cfg.help?' Ask once at A. The horse links B and C.':'')
 const route=d?test(course.id).flatMap(m=>m.path):planned||suggested(course,wide)
 panel(course.name,stage,`<div class="grid"><section><h3>${detail(course)}</h3>${timed?'<div class="goldgoal">Gold · Clear in '+time(goldTime(course,horse)).slice(0,-3)+' or less on '+entryName(course,horse)+'</div>':''}<p style="margin-top:.8em">${course.question}</p>
 <div class="pairrow"><div><div class="tiny">${p.team} &nbsp; № ${p.bib}</div><h3>${p.name} &amp; ${entryName(course,horse)}</h3></div>${course.circuit?btn('circuit','Customize','link push'):round&&round.stage?'':btn('pair','Change pair','link push')}</div>
 <span class="tag">Riding aids</span>${tabs(assists,cfg.help,'help')}<p>${['Suggested line and automatic effort on safe approaches.','Timing cues and buffered effort requests.','No approach prediction. Set the pace by feel.'][cfg.help]}</p>
 ${xc&&course.g.some(g=>g.alt)?'<span class="tag">Suggested line at splits</span>'+tabs(['Direct','Wide'],Number(wide),'route')+'<p>Both sets of flags earn the same number. The wider approach adds distance.</p>':''}
 ${ghostControl()}<div class="coach">${help}${planned?'<br>Your adjusted line is shown in gold.':''}</div>${round?.id==='event'&&round.stage>=2?'<p>Stadium penalties add to your total. Each fallen rail costs four, plus one per started four seconds over time. '+(round.stage===3?'Team results are already final.':'The top 25 reach the individual final.')+'</p>':''}${round?btn('draw','Start list & standings','link','cup'):''}${round&&round.stage?`<p>Carried result · ${round.field.find(q=>q.player)!.total.toFixed(2)}${round.id==='dress'?'%':' penalties'}</p>`:''}</section><section class="card">${timed?`<div class="maptabs" role="group" aria-label="Show course section">${['Whole','Start','Middle','Finish'].map((name,i)=>`<button data-stage="${i}" aria-pressed="${!i}">${name}</button>`).join('')}</div>`:''}${guideCanvas}${timed?'<div class="keyline"><span>Lengthen</span><span>Settle</span></div>':''}</section></div>`,
 primary('start',course===intro?'Start riding':'Enter arena')+(!d&&!xc?btn('warm','Walk in'):'')+(course===intro?btn('quick0','Quick round'):'')+btn('guide','Course guide')+btn('controls','Controls'),true)
 const plan=el('course') as HTMLCanvasElement
 map(plan,course,undefined,route,true,true)
 const parts=ui.querySelectorAll<HTMLButtonElement>('[data-stage]')
 parts.forEach((b,i)=>b.onclick=()=>{
  parts.forEach(item=>item.setAttribute('aria-pressed',String(item===b)))
  map(plan,course,undefined,route,true,true,undefined,i)
 })
 previewArena()
}
function guide(){
 page('guide',guideFrom)
 const d=course.mode===1,moves=d?test(course.id):[]
 let entries=d?moves.map((m,i)=>`<div class="setting"><span>${i+1}. ${m.name}<br><small>${m.aid}</small></span><b>×${m.coef}</b></div>`).join(''):course.g.map((g,i)=>{
 let prev=i-1
 while(prev>0&&(course.g[prev].num===g.num&&g.alt||course.g[prev].alt&&!wide))prev--
 const last=course.g[prev],distance=i?len(last.p,g.p):0
 const straight=i&&last.k&&g.k&&last.d[0]*g.d[0]+last.d[1]*g.d[1]>.96&&course.mode!==2
 const step=3.6*[1,1.074,.943][horse]
 const count=straight?Math.max(0,(distance-last.l-3.6)/step):0
 return `<div class="setting"><strong>${label(g)}</strong><span>${['Timing gate',g.l?'Oxer':'Vertical','Open water','Timber','Bank','Brush','Ditch'][g.k]} ${g.h&&g.k!==2?g.h.toFixed(2)+' m':''}</span><span>${distance?distance.toFixed(1)+' m':''}${count?'<br><small>≈ '+count.toFixed(1)+' strides</small>':''}</span></div>`}).join('')
 panel('Course guide',course.name,`<div class="grid"><div><div class="card">${guideCanvas}</div><span class="tag">Read the line</span><p>${d?'Enter at A, ride towards C. Interior X is marked on the plan only.':course.mode===2?'The preferred line is marked in gold. At a split both sets of flags count. Compare your elapsed time with the pace shown over the clock.':('Distances are straight lines. For '+entryName(course,horse)+', allow a '+(3.6*[1,1.074,.943][horse]).toFixed(2)+' m canter stride with 1.8 m each for landing and takeoff. The estimates start after the back rail and exclude bends.')}</p></div><div>${entries}</div></div>`+rules,btn('back','Return')+(!d?btn('walk','Inspect line'):'')+(!d&&course.mode!==2&&guideFrom==='brief'?btn('design','Plan turns'):'')+btn('controls','Controls'),true)
 map(el('course') as HTMLCanvasElement,course,guideFrom==='pause'?run.s:undefined,d?moves.flatMap(m=>m.path):planned||suggested(course,wide),true,true)
}
function design(){
 page('design','guide')
 const path=(planned||course.route).slice()
 panel('Plan turns',course.name,`<div class="grid"><div class="card">${guideCanvas}</div><section><span class="tag">Your line</span><p>Drag the gold line sideways to shape a turn. The last metres at every element stay fixed. Line assistance follows your adjustments on this ride.</p><label for="designpace">Check a speed</label><input id="designpace" type="range" min="4" max="9" step=".1" value="${(6*[1,1.074,.943][horse]).toFixed(1)}" style="width:100%"><p id="radius" class="coach"></p><p>The dashed circle shows the tightest turn at this speed. Orange sections need more room or a slower approach. The shaded strip is 1.25 m wide. Check clearance around the wings yourself.</p></section></div>`,primary('back','Use line')+btn('redraw','Reset line')+btn('walk','Inspect line'),true)
 planner(course,path,horse,()=>planned=path)
}
function option(key:keyof Settings,label:string,items?:string[],min=0,max=1,step=.05){
 const v=cfg[key]
 const ctrl=items?`<select data-pref="${key}">${items.map((o,i)=>`<option value="${i}" ${i===v?'selected':''}>${o}</option>`).join('')}</select>`:typeof v==='boolean'?`<input type="checkbox" data-pref="${key}" ${flag(v)}>`:`<div class="inline"><output>${v}</output><input type="range" data-pref="${key}" min="${min}" max="${max}" step="${step}" value="${v}"></div>`
 return `<label class="setting"><span>${label}</span>${ctrl}</label>`
}
function preferences(){
 page('settings',settingFrom)
 const sub=[
 option('help','Riding aids',assists)+option('cues','Timing and line cues')+option('map','Course map')+option('hold','Tap to latch stride, collection, lateral and backing aids')+option('sensitivity','Steering sensitivity',undefined,.55,1.5)+option('deadzone','Stick dead zone',undefined,.05,.4)+option('invert','Invert camera tilt')+`<p id="pad">${input.pad?'Controller connected':'No controller detected'}</p>`,
 '<p>Select an action, then press a new key. Conflicts swap the two bindings.</p>'+Object.entries(keys).map(([id,k])=>`<div class="setting">${k[1]}${btn('bind-'+id,hint(id),'inline')}</div>`).join('')+`<span class="tag">Standard controller</span><p>Left stick steers. D-pad up and down step gaits, left and right apply lateral aids. Triggers adjust pace. Bumpers change stride. South requests an effort, west collects, east changes lead, north changes view. Right stick looks around. Menu pauses.</p>`,
 option('quality','Graphics',qualities)+'<p>Cinematic adds a denser coat, ambient occlusion, nearby colour bounce and ray-traced stadium reflections in the windows. Passing scenery softens in side views. Reduced camera motion keeps the background sharp and steadies the view from the saddle. Software rendering simplifies the scenery during Cinematic rides. Choose Performance if motion slows.</p>'+option('cap','Cap at 30 fps')+option('dist','Camera distance',undefined,4.8,8,.1)+option('fov','Field of view',undefined,39,61,1)+option('reduced','Reduced camera motion')+option('contrast','High contrast')+option('text','Text size',undefined,.95,1.35)+option('fx','Arena effects')+option('music','Music')+option('mute','Mute all audio')+btn('tab4','Mix and timing'),
 `<h3>${storeOK?'Local storage ready':'Session only'}</h3><p>Settings, completed rounds and the current championship stay in this browser. Your eight most recent rides are kept for replay.</p><div class="pairrow">${btn('export','Export save')}${btn('import','Import save')}<input id="file" hidden type="file" accept=".json"></div>
 ${import.meta.env.PROD?btn('offline','Install or check offline copy','secondary')+'<p id="pack" role="status">Checking the size of the game…</p>':''}
 ${filesLink()}<span class="tag">About this build</span><p>The Last Stride · ${buildVersion} · ${view.backend} · WebAssembly<br>Original horses, courses and fictional competitors. Grass, sand and stadium light by Charlotte Baglioni, Dimitrios Savva, Greg Zaal and Sergej Majboroda via Poly Haven (CC0). Menu music and location sounds made with Suno. Hooves and breaths combine simulation with CC0 recordings by craigsmith, gbnelso, Garuda1982 and mrrap4food on Freesound. Grand Prix arenas are artistic interpretations of real venues. This independent game has no official affiliation. Type set in Barlow Condensed and Manrope.</p>`+rules,
 option('horseMix','Breathing and tack')+option('groundMix','Footfalls and obstacles')+option('spaceMix','Air and crowd')+option('bellMix','Clock bell')+option('cueMix','Riding cues')+
 option('beeps','Audible timing cue')+option('quiet','Reduced dynamic range')+option('haptic','Controller vibration')+
 '<span class="tag">Freestyle timing</span><p>Compare four clicks with the beat indicator. If you hear a click late, increase the advance. This only changes music playback. The judge and clock stay fixed.</p>'+
 option('offsetMs','Extra advance (ms)',undefined,-100,100,5)+
 '<div class="pairrow">'+btn('calibrate','Test four beats')+'<strong id="pulse" role="status">Ready</strong></div>']
 panel('Settings','The Last Stride',tabs(['Riding','Controls','Picture & sound','Saves & guide','Audio'],settingTab,'tab')+sub[settingTab],primary('back','Done')+(settingTab===1?btn('reset','Reset keys'):''))
 if(settingTab===3&&import.meta.env.PROD){
  const pack=el('pack')
  if(offlineText)pack.textContent=offlineText
  else fetch('./manifest.json').then(r=>r.json()).then((items:{bytes:number}[])=>{
   if(!offlineText)pack.textContent='Game files · '+(items.reduce((n,f)=>n+f.bytes,0)/1e6).toFixed(2)+' MB before browser storage overhead.'
  }).catch(()=>{if(!offlineText)pack.textContent='Connect to the host to install game files.'})
 }
}
function archive(){
 page('archive')
 const studies='<span class="tag">Recorded practice lines</span>'+choice('demo0','Clear schooling round','Eight efforts · Guided · 46.10 seconds')+choice('demo1','Fence 2 · Back rail','A hind hoof dislodges the back pole. Watch at quarter speed.')
 panel('Replays','Local archive',studies+choice('riderclose','Elena · Under the visor','Study the rider’s gaze over the first vertical. Starts paused. Switch between Close-up and Trackside with the camera button.')+choice('extension','Orion · Into gallop','Open the canter eight metres out. Follow the left hind through takeoff at Olive grove.')+choice('stance','Thalia · Last stride','Watch the left hind land before the first vertical. Compare takeoffs at the same instant.')+choice('rise','Rider · First vertical','Compare the rider’s fold and rein release on the same jump. Starts paused.')+choice('push','Thalia · Push off','Compare the same jump at fence 5. Watch the left hind find the ground and lift.')+choice('orion','Orion · Heel lift','Step through the last stride on the wide line to fence 5. Starts paused.')+choice('compare','The last stride','Pause and compare three approaches to the first vertical. Switch rides at the same instant.')+choice('salutestudy','Dressage · Halt at X','Watch the reins change hands, the salute and the return to contact at half speed.')+choice('recovery','Country · Re-approach','A refusal at fence 2, a turn back and the second attempt. A practice excerpt at double speed.')+'<span class="tag">Your rides</span>'+(disk.rides.length?disk.rides.map((r,i)=>choice('watch'+i,r.c.name,entryName(r.c,r.horse)+' · '+endings[r.result.status]+' · '+time(r.result.time)+' · '+assists[r.help])).join(''):'<p>Your completed rounds and retired attempts will appear here. Ride the schooling line to record your first replay.</p>'),btn('train','Training'))
}
let walkPos=0,inspectionPose:Float32Array
function walk(){
 page('walk','guide');walkPos=0;inspectionPose=new Run(wasm,course,horse,0).s.slice();quality();prepareRide(course,horse);view.reset()
 ui.innerHTML=`<div class="ride-ui"><div class="inline">${btn('back','End inspection','secondary','back')}<h3>${course.name}</h3><strong class="push" id="metres"></strong></div><input aria-label="Position on course" id="walk" type="range" min="0" max="${course.route.length-2}" value="0" step="1"></div>`
 walkFrame()
}
function walkFrame(){
 const path=planned||suggested(course,wide),[x,y]=path[walkPos],b=path[walkPos+1],s=inspectionPose
 s[1]=x;s[2]=y;s[3]=Math.atan2(b[0]-x,b[1]-y)
 s[33]=course.mode===2?2.7*Math.sin(x*.016)*Math.cos(y*.011)+1.9*Math.sin(y*.022)+.43*Math.sin((x+y)*.045):0
 el('metres').textContent=Math.round(walkPos/(path.length-1)*course.len)+' m'
 view.actor.root.visible=false;view.draw(s,0,0,2,true);view.actor.root.visible=true
}
// Reframe only the trackside replay when controls change height. Keep
// layout measurement out of animation and scoring.
let bottomInset=0,visorStudy=false
const replaySize=new ResizeObserver(([entry])=>{
 if(screen==='replay'&&entry.target.isConnected){
  bottomInset=clip(1-entry.target.getBoundingClientRect().top/innerHeight,0,.52)
  lastView=0
 }
})
const touch=[['left','◀'],['right','▶'],['down','−'],['up','+'],['jump','Effort']]
function hudView(replay=false){
 const buttons=challenge(course)?[...touch.slice(0,4),['long','Extend'],touch[4]]:touch
 const info=`<div class="hud" id="hud"><div class="topbar"><div class="block"><div><span class="tiny" id="clocktag">Time</span><strong id="clock"></strong></div><div><span class="tiny" id="faulttag">${run.judge?'Score':'Faults'}</span><strong id="fault"></strong></div></div><div class="block push"><div><span class="tiny" id="nextlabel"></span><strong id="next"></strong></div></div>${replay?'':only('pause','pause','Pause')}</div>
 <div id="note"></div><div class="under"><div class="block"><span class="tiny" id="speed"></span><strong id="pace"></strong><div id="pulse"><i id="beat"></i></div></div><div id="mini" class="mapbox push"><canvas id="radar" width="258" height="323" aria-label="Course map"></canvas></div></div><div id="cue"></div></div>`
 ui.innerHTML=(replay?`<div class="ride-ui"><div class="inline">${btn('back','Exit replay','link','back')}<span class="tiny">Replay &nbsp; / &nbsp; ${course.name}</span><span id="moment"></span><span class="push" id="replayclock"></span></div>
 <input id="seek" aria-label="Replay position" type="range" min="0" max="${run.rec.ticks}" value="0">
 <div class="inline">${only('prev','prev','Previous tick')}${only('play','pause','Play or pause')}${only('next','next','Next tick')}
 <select id="speedplay" aria-label="Playback speed">${[.05,.25,.5,1,2].map(v=>'<option '+(v===1?'selected':'')+' value="'+v+'">'+v+'×</option>').join('')}</select>${btn('cam',icon('camera')+'<span id="camname">'+cameras[cam]+'</span>','inline')}${btn('hud','HUD','link')}
 <select class="push" aria-label="Jump to moment" id="bookmark"><option value="-1">Moments</option>${run.rec.id==='salute'?['Gather reins','Hand over','Salute','Retake'].map((m,i)=>'<option value="'+(run.rec.marks[1].tick+[0,34,86,161][i])+'">'+m+'</option>').join(''):''}${run.rec.events.filter(e=>[2,3,5,6,7,8,9,12,15].includes(e.type)).map(e=>'<option value="'+Math.max(0,e.tick-(e.type===12?4:45))+'">'+eventLabel(e)+'</option>').join('')}${run.rec.marks.map(m=>'<option value="'+Math.max(0,m.tick-300)+'">'+m.name+'</option>').join('')}</select></div></div>`:'')+info+(replay?'':`<div class="touch">${buttons.map(([id,name])=>'<button data-held="'+id+'" class="'+(id==='down'?'push':'')+'">'+(id==='jump'&&run.judge?'Prepare':name)+'</button>').join('')}</div>`)
 replaySize.disconnect();bottomInset=0
 if(replay)replaySize.observe(ui.querySelector('.ride-ui')!)
 canvas.style.cursor='grab'
 updateHud()
}
function eventLabel(e:RideEvent){
 const name=e.index>=0&&course.g[e.index]?label(course.g[e.index]):''
 return ({2:'Clock started',3:'Takeoff · '+name,4:'Cleared '+name,5:['Left hind','Left fore','Right hind','Right fore'][e.limb]+' contact · '+name+(e.plane?' back rail':''),6:'Rail down · '+name,7:'Refusal · '+name,8:'Water or ditch · '+name,9:'Finish',10:'Time penalties',11:'Elimination',12:'Landing · '+name,13:'Lead changed',14:'Fixed obstacle',15:'Wrong approach · '+name,16:'Finish crossed early'} as Record<number,string>)[e.type]||'Ride'
}
function notify(txt:string,seconds=2.2){
 modeHint=txt;noticeUntil=performance.now()+seconds*1000;announce(txt)
}
function updateHud(){
 if(!el('hud'))return
 const s=run.s,j=run.judge,courseTime=s[26],expert=cfg.help===2||!cfg.cues
 const split=s[25]>=0&&course.g[s[24]+1]?.alt
 const g=course.g[s[25]<0?0:s[24]+(split&&(run.rec.wide||s[20]===s[24]+1)?1:0)]
 el('hud').hidden=!hud
 let fault=j?run.score.toFixed(1)+'%':String(+s[27].toFixed(1)),clock=time(courseTime)
 view.land.board(clock,fault,pairs[horse].team+'   '+pairs[horse].bib+'   '+pairs[horse].name,j?'MOVEMENT  '+Math.min(j.index+1,j.moves.length):s[29]===1?'FINISH':'NEXT   '+(g?label(g):'FINISH'))
 if(screen==='replay'){
  let at:RideEvent|undefined
  for(let i=run.rec.events.length-1;i>=0;i--){const e=run.rec.events[i];if(e.tick<=s[0]&&[3,4,5,6,7,8,9,12,14,15,16].includes(e.type)){at=e;break}}
  el('moment').textContent=at&&s[0]-at.tick<165?eventLabel(at):gait[s[6]]+' · '+s[4].toFixed(1)+' m/s'
  if((run.rec.id==='push'||run.rec.id==='stance'||run.rec.id==='extension')&&el('insight')){
   const t=s[0],mask=s[15]&5
   const support=mask===5?'Both hind feet':mask===1?'Left hind':mask===4?'Right hind':'Hind feet clear'
   el('insight').textContent=mask?support+' grounded':support
   if(run.rec.id==='extension'){
    const step=t<355?gait[s[6]]:t<368?'Extend':t<420?'Gallop':t<425?'Last stride':t===425?'Takeoff':t<429?'Push off':t<476?'Rise':t<527?'Over fence 1':'Landing'
    el('moment').textContent=t+' · '+step
   }else if(run.rec.id==='stance'){
    const step=t<721?'Canter':t<781?'Approach':t===781?'Takeoff':t<790?'Push off':t<828?'Rise':t<875?'Over the vertical':'Landing'
    el('moment').textContent=t+' · '+step
   }else if(t>=990&&t<1160){
    const step=t<1018?'Approach':t===1018?'Jump aid':t<1050?'Final stride':t===1050?'Takeoff':t<1056?'Push off':t<1096?'Rising':t<1138?'Over fence 5':'Landing'
    el('moment').textContent=t+' · '+step
   }
  }
  if(run.rec.id==='orion'){
   const t=s[0]
   const step=t<1014?'Approach':t<1023?'Right fore down':t<1029?'Heel rising':t===1029?'Toe support':t<1044?'Release':t<1073?'Gather':'Takeoff'
   if(t>=985&&t<1083)el('moment').textContent=t+' · '+step
  }
  if(j&&j.saluteTick>=0){
   const age=s[0]-j.saluteTick
   if(age<192)el('moment').textContent=j.done?'Final salute':age<39?'Gather reins':age<67?'Release right hand':age<129?'Salute':'Retake contact'
  }
  ;(el('seek') as HTMLInputElement).value=String(s[0]);el('replayclock').textContent=time(s[0]/120)+' / '+time(run.rec.ticks/120)}
 if(!hud)return
 el('clocktag').textContent=s[25]<0?'Before start':j?'Elapsed':(s[26]>s[31]?'Over ':'Time / ')+time(s[31]).slice(0,-3)
 el('clock').textContent=clock;el('fault').textContent=fault
 if(course.mode===2&&!run.replaying&&s[25]>=0&&!expert){
  const delta=Math.round(s[26]-progressAt(course,run.j)*s[31])
  el('clocktag').textContent=time(s[31]).slice(0,-3)+' · '+(delta===0?'On pace':Math.abs(delta)+' s '+(delta>0?'behind':'ahead'))
 }
 el('nextlabel').textContent=j?'Movement '+Math.min(j.index+1,j.moves.length)+' / '+j.moves.length:'Next'
 const timed=challenge(course)
 if(timed&&!expert&&!run.replaying&&s[25]>=0&&!s[27]){
  const target=goldTime(course,horse)
  el('nextlabel').textContent='Next · Gold '+time(target).slice(0,-3)
 }
 let cue='',ready=false,nxt='',dir=0
 if(j){
  if(course.id==='music'&&s[25]>=0)el('clocktag').textContent=phrase(Math.floor(s[26]/.625)).part.title+' · 96 BPM'
  nxt=j.m?.name||'Salute'
  if(!j.done){
   cue=j.still?(j.hold>=j.holdGoal?key('jump')+' · Salute':j.m.special===1?'Hold Space · Piaffe':s[4]>.01?'Halt at X · '+key('halt'):'Hold still · '+(3-j.hold/120).toFixed(1)+' s'):j.m.aid
   if(j.m.special===1)cue='Piaffe · Hold '+key('jump')+' · '+Math.max(0,(j.holdGoal-j.hold)/120).toFixed(1)+' s'
   else if(j.m.special>1&&j.m.special<=3)cue=key('jump')+' · '+j.m.aid
   if(s[6]!==j.m.gait&&!j.still)cue=gait[j.m.gait]+'  /  '+cue
   if(!j.still&&j.moves[j.index+1]?.gait===0&&j.progress>.72&&len([s[1],s[2]],j.m.path.at(-1)!)<Math.max(1.75,s[4]*s[4]/9.4+.92))cue=key('halt')+' · Halt at X'
   ready=j.hold>=j.holdGoal
  }
 }else if(g){
  const distance=len([s[1],s[2]],g.p)
  dir=angle(Math.atan2(g.p[0]-s[1],g.p[1]-s[2])-s[3])
  nxt=(g.k?'Fence ':'')+label(g)+(expert?'':'  ·  '+Math.round(distance)+' m')
  if(!expert&&s[19]<0&&(s[2]>-61||course.mode===2)){
   let xc=course.mode===2
   const zone=timed&&s[25]>=0?paceSections(course,run.path)[run.j]:Pace.Cruise
   if(s[5]<3)cue='Tap '+key('up')+' '+['three times','twice','once'][s[5]]+' for canter'
   else if(xc&&s[5]===3&&s[21]>18)cue=key('up')+' · Gallop'
   else if(timed&&s[20]>0&&s[20]!==s[24]&&s[21]<7)cue='Turn towards '+label(g)
   else if(timed&&g.part>1)cue='Linked · Hold the line'
   else if(s[20]>=0&&s[21]<=(xc?10.2:timed?5.8:7.13)){
    if(Math.abs(s[22])>course.g[s[20]].w*.5-.17)cue='Straighten the approach'
    else if(s[4]<4)cue='Build pace'
    else if(s[23]>0){cue='Effort set';ready=true}
    else{cue=cfg.help===0?'Guided · Hold the line':key('jump')+' · Ask for the jump';ready=true}
   }else if(zone===Pace.Extend)cue=key('long')+' · Lengthen'
   else if(zone===Pace.Settle)cue=(cfg.hold?'Toggle off ':'Release ')+key('long')+' · Settle'
   else if(g.k&&s[20]===s[24]&&s[21]<20&&s[11]<.8)cue=key('collect')+' · Rebalance'
   else if(timed&&g.part===1&&s[20]===s[24]&&s[21]<21){
    const b=course.g[s[24]+1],c=course.g[s[24]+2],gap=Math.round(len(g.p,b.p))+' m'
    cue=c?.part===3?'Treble · '+gap+' then '+Math.round(len(b.p,c.p))+' m':'Double · '+gap
   }
   else if(g.k&&s[20]===s[24]&&s[21]<21)cue=Math.max(1,Math.round((s[21]-2.2)/Math.max(s[9],1)))+' strides to takeoff'
   else if(!run.follow&&Math.abs(dir)>.5&&distance>8)cue=key('line')+' · Assist the turn'
  }
 }
 if(run.replaying||expert&&!j)cue=''
 el('next').innerHTML=(j||expert?'':'<span id="direction">↑</span>')+nxt
 if(el('direction'))el('direction').style.transform='rotate('+dir+'rad)'
 el('note').textContent=performance.now()<noticeUntil?modeHint:''
 el('speed').textContent=(s[39]?'Lateral':gait[s[6]])+(s[6]>=3?(s[8]>0?' · Right':' · Left'):'')+(run.follow?' · Line on':'')
 el('pace').textContent=s[4].toFixed(1)+' m/s'+(s[6]!==s[5]?' → '+gait[s[5]]:'')
 el('beat').style.width=(j&&course.id==='music'?(s[26]/.625)%1:s[7])*100+'%'
 if(ready&&!lastReady&&cfg.cues&&cfg.beeps&&!expert&&!run.replaying)audio.note(793,.036,.131);lastReady=Number(ready)
 el('cue').textContent=cue;el('cue').className=cue?'on'+(ready?' ready':''):''
 el('mini').hidden=!cfg.map||expert
 if(cfg.map&&!expert)map(el('radar') as HTMLCanvasElement,course,s,run.path,true,false,run.replaying?undefined:ghostPose)
}
function begin(){
 page('riding');pausedSteps=[];run=new Run(wasm,course,horse,cfg.help,round?.fatigue||0,rideStart)
 if(wide)run.rec.wide=true
 if(planned)run.line=planned
 modeHint='';rideFault='';quality();prepareRide(course,horse);cam=0;hud=true;view.reset();hudView()
 const best=rehearsal&&withGhost?personal(disk,course):undefined
 ghost=best?new Ghost(wasm,best):undefined;ghostPose=undefined
 if(ghost)view.prepareGhost()
 if(rideStart)notify('Collecting area · Ride through the gate',3)
 if(course.mode===1)notify('Enter at A in trot · '+key('line')+' for line help',3.4)
 carry=0;startWait=true;lastView=0;tickTime=0
}
let previousCore:WebAssembly.Module|undefined
async function watchArchive(r:Ride){
 if(r.version===4&&!previousCore){
  try{
   previousCore=await WebAssembly.compile(await (await fetch('./ride-v4.wasm')).arrayBuffer())
  }catch{toast('The earlier replay module could not be loaded.');return}
 }
 if(screen==='archive')replay(r)
}
const lessons=['Balanced','Deep','Late']
const insights=['Ask at 5.4 m. Takeoff at 2.345 m.','A late aid brings takeoff 15 cm closer.','The request follows the refusal. Four faults.']
let lesson:Ride[]|undefined
function lessonToolbar(names=lessons){
 if(!lesson)return
 const bar=document.createElement('div')
 bar.id='lesson'
 bar.innerHTML='<div role="group" aria-label="Compare the last stride">'+names.map((name,i)=>btn('attempt'+i,name,'tab')).join('')+'</div><span id="insight" aria-live="polite"></span>'
 ui.prepend(bar)
}
function selectAttempt(i:number,tick:number){
 if(!lesson||!lesson[i]||screen!=='replay')return
 const clip=lesson[i]
 run=new Run(wasm,clip.c,clip.horse,clip.help,clip.fatigue,clip.start,clip)
 actionStop()
 document.querySelectorAll('#lesson button').forEach((b,j)=>{
  b.classList.toggle('active',j===i)
  b.setAttribute('aria-pressed',String(i===j))
 })
 if(clip.id==='extension'||clip.id==='stance'||clip.id==='push'||clip.id==='rise'||clip.id==='rise-old'){
  seek(tick)
  return
 }
 el('insight').textContent=insights[i]
 const marks=el('bookmark') as HTMLSelectElement
 const landing=clip.events.find(e=>e.type===12)
 marks.innerHTML='<option value="-1">Moments</option><option value="593">Shorten stride</option><option value="698">Approach</option><option value="777">Before lift</option><option value="784">Decision</option><option value="820">After the decision</option>'
 if(landing){
  marks.add(new Option('Before landing',String(landing.tick-4)))
  marks.add(new Option('Landing',String(landing.tick)))
 }
 marks.add(new Option('Recovery',String(landing?landing.tick+24:871)))
 seek(tick)
}
function replay(r:Ride,tick=0,comparison?:Ride[]){
 visorStudy=false
 lesson=comparison
 replayFrom=screen==='results'?'results':'archive'
 page('replay',replayFrom);course=r.c;horse=r.horse;cam=3;hud=false;seekSpeed=1;play=true
 run=new Run(r.version===4?previousCore!:wasm,course,horse,r.help,r.fatigue,r.start,r)
 quality();prepareRide(course,horse);view.reset();hudView(true);seek(tick);startWait=true
}
function groundEvent(e:RideEvent){
 const s=run.s
 if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)
 else if(e.type===8)view.land.crossed(s,e.index,e.limb,e.plane)
}
function seek(t:number){
 audio.clear()
 motion.reset()
 view.reset();view.land.clear()
 // Replay recent hoof contacts to restore marks and deterministic particle ages
 // after a reverse seek, without replaying sounds or committing new results.
 run.seek(Math.max(0,t-360))
 if(view.land.footing)run.restoreFooting(view.land.footing.stepAt)
 while(run.s[0]<t&&!run.finished&&run.s[0]<run.rec.ticks){
  run.step(empty(),groundEvent)
 }
 carry=0;tickTime=performance.now();updateHud();lastView=0
}
let pausedSteps:number[]=[]
function pause(reason=''){
 if(screen==='riding')pausedSteps=input.steps.slice()

 page('pause','riding')
 const d=run.judge
 panel('Paused',course.name,`<div class="stats">${stat('Elapsed',time(run.s[26]))}${stat(d?'Score':'Faults',d?run.score.toFixed(2)+'%':String(+run.s[27].toFixed(1)))}${stat('Camera',cameras[cam])}</div>
 ${reason?'<p>'+reason+'</p>':''}${d&&!d.done?'<div class="coach">'+d.m.name+' · '+d.m.aid+'</div>':''}
 ${row('guide','Course guide','Route, distances and judging')}${row('settings','Settings','Riding aids, controls, display and sound')}${row('line',run.follow?'Disable line assistance':'Enable line assistance','Manual steering always overrides the suggested line.')}
 ${d?row('omit','Omit this movement','Continue with a mark of zero.'):''}
 ${row('retry','Restart round','Begin again at the collecting area.')}${row('retire','Retire','Keep the attempt in your replay archive.')}`,primary('continue','Continue')+btn('leave','Main menu'),false,'')
}
function resume(){
 page('riding');input.steps=pausedSteps.slice();pausedSteps=[];hudView();startWait=true;carry=0;lastView=0
}
function record(e:RideEvent){
 const s=run.s
 groundEvent(e)
 if(!run.replaying){
  if([6,7,8].includes(e.type)){rideFault=eventLabel(e);notify(rideFault+'  +'+e.value+(e.type===7?'  ·  Back up with '+key('back')+', then re-approach':''),3)}
  if(e.type===4&&course.mode===2&&course.id==='xc'&&segment(course.g[e.index].num).b===course.g[e.index].num){
   const name=segment(course.g[e.index].num).name
   const split=splitSheet(run.rec).at(-1)
   if(split)notify(name+' · '+time(split.duration)+' · '+Math.round(split.pace)+' m/min',3)
  }
  if(e.type===4&&course.mode===2&&(course.g[e.index].alt||course.g[e.index+1]?.alt))notify('Fence '+course.g[e.index].num+' · '+(e.value?'Wide':'Direct')+' · '+time(s[26]))
  if([2,13,16].includes(e.type))notify(eventLabel(e),1.3)
 }
 if(!run.replaying||seekSpeed===1)audio.play(e,course,s,horse)
 if(!run.replaying&&cfg.haptic&&input.pad&&(e.type===12||e.type===6)){
  const dislodged=e.type===6
  try{
   const motor=navigator.getGamepads?.()[input.index]?.vibrationActuator
   motor?.playEffect('dual-rumble',{duration:dislodged?105:64,strongMagnitude:dislodged?.075:.18,weakMagnitude:dislodged?.28:.045}).catch(()=>{})
  }catch{} // Unsupported motors cannot affect the ride.
 }
}
let bowStart=0
function endRide(retired=false){
 lastResult=run.finish(retired?6:0)
 const r=lastResult.result
 if(lastResult.steps.length){
  disk.rides.unshift(lastResult);disk.rides.length=Math.min(8,disk.rides.length)
  if(r.status===1){
   const key=course.id+(challenge(course)?'m'+course.circuit!.mount:'')+'-'+lastResult.help+'-'+Number(lastResult.follow)
   const v=course.mode===1?-r.score:r.score*10000+r.time
   disk.best[key]=Math.min(disk.best[key]??Infinity,v)
  }
 }
 if(course.mode===2&&r.status===1)keepBest(disk,lastResult)
 if(round){advance(round,r,run.s[12]);disk.session=round}
 persist()
 if(!retired&&!cfg.reduced&&run.judge?.saluteTick===run.s[0]){
  // Results and championship state are committed before the presentation.
  page('bow','results')
  ui.innerHTML='<div class="bow">'+btn('sheet','View marks')+'</div>'
  bowStart=performance.now();lastView=0
 }else results()
}
function table(headers:string[],rows:string[],name='Results'){
 return `<div class="scroll" tabindex="0" role="region" aria-label="${name}"><table><thead><tr>${headers.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
}
function standings(q:Session){
 const ranked=order(q),p=ranked.find(a=>a.player)!,place=placeOf(q,ranked,p)
 return `<div><span class="tag">Individual · ${p.out?'Not advancing':place+' of '+ranked.filter(a=>!a.out).length}</span><p>${q.reason}</p>${p.results.length?'<div class="stages">'+p.results.map((value,i)=>'<div><span class="tiny">'+programs.find(a=>a.id===q.id)!.stages[i].name+'</span><strong>'+(value.status===1?value.score.toFixed(2)+(q.id==='dress'?'%':''):endings[value.status])+'</strong></div>').join('')+'</div>':''}`+
 table(['Place','Rider','Team','Total'],ranked.map((a,i)=>`<tr class="${a.player?'me':''}"><td>${a.out?'—':placeOf(q,ranked,a)}</td><td>${a.name}</td><td>${a.team}</td><td>${a.total.toFixed(2)}${q.id==='dress'?'%':''}</td></tr>`),'Individual standings')+
 (q.teams.length?`<span class="tag">Teams · ${q.id==='event'&&q.stage>=3||q.ended?'Final':'Provisional'}</span><p>Three counting scores per nation. Your team’s omitted scores are from ${q.teams.find(t=>t.team===p.team)?.drop.join(', ')||'no riders'}.</p>`+
 table(['Place','Team','Total','Counting riders'],q.teams.map((t,i)=>`<tr class="${t.team===p.team?'me':''}"><td>${t.total>=99999?'—':1+q.teams.findIndex(a=>Math.abs(a.total-t.total)<.001)}</td><td>${t.team}</td><td>${t.total>=99999?'Incomplete':t.total.toFixed(2)}</td><td>${t.names.join(' · ')}</td></tr>`),'Team standings'):'')+'</div>'
}
function drawList(){
 const q=round!
 page('draw','brief')
 const riders=q.field.filter(row=>!row.out)
 const current=riders.findIndex(row=>row.player)+1
 panel('Start list',programs.find(p=>p.id===q.id)!.name,
  `<div class="grid"><section><h3>Drawn ${current} of ${riders.length}</h3><p>Order for ${course.name}. Completed rounds stay on your record.</p>`+
  table(['Order','Rider','Team','No.'],riders.map((r,i)=>`<tr class="${r.player?'me':''}"><td>${i+1}</td><td>${r.name}</td><td>${r.team}</td><td>${r.bib}</td></tr>`),'Starting order')+'</section>'+
  (q.stage?standings(q):'<section><h3>Riding for '+pairs[q.horse].team+'</h3><p>'+riders.filter(r=>r.team===pairs[q.horse].team).map(r=>'№ '+r.bib+' &nbsp; '+r.name).join('<br>')+'</p><p>Fictional field. Other riders’ scores are simulated from course difficulty, pace and individual tendencies.</p></section>')+'</div>',
  primary('back','Return to briefing')+btn('withdraw','Withdraw'),true)
}
function classification(){
 const q=disk.session!
 page('standings','comp')
 panel('Final standings',programs.find(p=>p.id===q.id)!.name,standings(q),
  (q.reason==='Championship complete'?primary('salute','Closing salute'):'')+btn('comp','Competition')+btn('home','Main menu'),true)
}
let ceremony:Float32Array,ceremonyStart=0
function salute(){
 const q=disk.session!,p=pairs[q.horse],program=programs.find(k=>k.id===q.id)!
 const rows=order(q),individual=placeOf(q,rows,rows.find(r=>r.player)!)
 const team=q.teams.find(t=>t.team===p.team)
 const rank=team&&q.id==='team'?1+q.teams.findIndex(t=>Math.abs(t.total-team.total)<.001):individual
 const name=team&&q.id==='team'&&team.total>=99999?'Incomplete':(['','Gold','Silver','Bronze'][rank]||'Place '+rank)
 page('salute','standings')
 const venue=program.stages.at(-1)!
 const still=new Run(wasm,venue,q.horse,1)
 ceremony=still.s.slice()
 ceremony[1]=venue.mode===1?0:5;ceremony[2]=venue.mode===1?30:-21;ceremony[3]=-.23
 quality();prepareRide(venue,q.horse);view.reset()
 view.land.board('FINAL',String(rank),p.team+'   '+p.name,'CHAMPIONSHIP')
 ui.innerHTML=`<div class="ceremony"><div><span class="tiny">${program.name} · ${p.team}</span><h3>${name} &nbsp; / &nbsp; ${p.name} &amp; ${entryName(course,horse)}</h3></div>${btn('back','Standings','primary','right')}</div>`
 announce(name+' · '+p.name+' and '+p.horse)
 ceremonyStart=performance.now();lastView=0
 audio.closing(rank)
}
function fieldReport(ride:Ride){
 const rows=splitSheet(ride)
 if(!rows.length)return ''
 const lines=rows.map(v=>{
  const path=v.wide.map(i=>'Wide '+i).concat(v.stops.map(i=>'Refusal '+i)).join(' · ')
  return '<tr><td>'+btn('moment'+Math.max(0,v.tick-210),v.first===v.last?'Fence '+v.first:v.name,'link')+'</td><td>'+time(v.duration)+'</td><td>'+Math.round(v.pace)+'</td><td>'+(v.load===undefined?'—':Math.round(v.load*100)+'%')+'</td><td>'+v.penalty+'</td><td>'+(path||'Direct')+'</td></tr>'
 })
 const header='<span class="tag">Sector performance</span><p>Speed uses the reference distance, including time spent circling. Load shows accumulated effort at the last fence in each sector. Select a sector to review its final effort.</p>'
 return header+table(['Sector','Split','m/min','Load','Faults','Line'],lines,'Cross-country sector splits')+'<span class="tag">Question by question</span>'
}
function results(){
 page('results')
 const r=lastResult,d=course.mode===1,res=r.result,q=round
 const sheet=reduceSheet(r.events,r.marks,d)
 const list=sheet.events.filter(e=>[4,5,6,7,8,10,14,15,16].includes(e.type))
 const miss=list.find(e=>[6,7,8,14,15].includes(e.type))
 const jumpOff=course.circuit&&[0,2,3].some(i=>course.id===coursesAt(course.circuit!.site)[i].id)&&res.status===1&&res.score===0
 const breakdown=!d&&res.status===1?'<p>'+sheet.efforts+' effort'+(sheet.efforts===1?'':'s')+' · '+sheet.obstacle+' obstacle faults · '+sheet.timeFaults+' time faults</p>':'' 
 const analysis=d?table(['Movement','×','Mark','Notes'],r.marks.map(m=>`<tr><td>${btn('moment'+Math.max(0,m.tick-450),m.name,'link')}</td><td>${m.coef}</td><td>${m.mark.toFixed(2)}</td><td>${m.reason}</td></tr>`),'Test marks'):
 table(['Time','Decision','Faults'],list.map(e=>`<tr><td>${time((e.tick-(r.events.find(a=>a.type===2)?.value||0))/120)}</td><td>${btn('moment'+Math.max(0,e.tick-160),eventLabel(e),'link')}</td><td>${[6,7,8,10].includes(e.type)?'+'+(+e.value.toFixed(1)):'—'}</td></tr>`),'Fence decisions')
 const takeoff=miss&&r.events.find(e=>e.type===3&&e.attempt===miss.attempt)
 const approach=takeoff?.approach||miss?.approach
 const reason=!miss?'':miss.type===7?({pace:'Build a steady canter before the approach.',line:'Move towards the centre of the flags earlier.',angle:'Allow more room to straighten out of the turn.',request:'Ask once as the approach cue appears. Aim for '+(course.mode===2?'6–10':challenge(course)?'4–5.5':'3–7')+' metres from the front.'} as Record<string,string>)[miss.decision||'request']:
 miss.type===6?(approach&&approach[1]<.72?'Use a half-halt before the turn to recover balance.':'Let the canter settle. Ask closer to the centre of the effort window.'):
 miss.type===8?'Maintain momentum through the far edge.':'Follow the numbers in sequence with the red flags on your right.'
 const musical=d&&course.id==='music'&&r.marks.length?'<p>Phrasing · '+(100*r.marks.reduce((total,m)=>total+m.metrics[5]*m.coef,0)/r.marks.reduce((total,m)=>total+m.coef,0)).toFixed(1)+'% timing accuracy</p>':''
 const coaching=miss?`<div class="coach"><b>${eventLabel(miss)}</b><br>${reason}${approach?'<p>'+approach[0].toFixed(1)+' m/s · '+Math.abs(approach[3]).toFixed(2)+' m from centre · '+Math.round(approach[1]*100)+'% balance</p>':''}${btn('inspect'+Math.max(0,(takeoff?.tick||miss.tick)-125),'Review in slow motion','link','replay')}</div>`:'' 
 const gold=challenge(course)&&res.status===1?goldTime(course,horse):0
 const reward=!gold?'':res.score===0&&res.time<=gold?'Gold · '+(gold-res.time).toFixed(2)+' s inside target':res.score?'Gold requires a clear round in '+time(gold).slice(0,-3):'Gold was '+(res.time-gold).toFixed(2)+' s away'
 panel(res.status===1?d?'Judges’ sheet':res.score===0?'Clear round':'Round complete':endings[res.status],course.name+' · '+entryName(course,horse),`<div class="${q?'grid':''}"><div><div class="stats">${stat(d?'Percentage':'Penalties',d?res.score.toFixed(2)+'%':String(+res.score.toFixed(2)))}${stat('Time',time(res.time))}${stat('Aids',assists[r.help]+(r.follow?' + line':''))}</div>${course.id==='event'?'<p>'+convert(res.score)+' eventing penalties</p>':''}${reward?'<div class="goldgoal">'+reward+'</div>':''}${musical}${breakdown}${coaching}${course.mode===2?fieldReport(r):""}${analysis}</div>${q?standings(q):''}</div>`,
 (jumpOff?primary('jumpOff','Ride the jump-off'):q?.reason==='Championship complete'?primary('salute','Closing salute'):q&&!q.ended?primary('resume','Next round'):course===intro&&res.status===1?primary('school1','Schooling round'):!q?primary('start','Ride again'):primary('comp','Competition'))+(rehearsal&&course.mode===2?btn('practicebrief','Practice options'):'')+(r.steps.length?btn('last','Replay','secondary','replay'):'')+btn('home','Main menu'),true,'')
}
function confirmation(name:string,title:string,desc:string,act:string,back='pause'){
 page(name,back);panel(title,course.name,'<p>'+desc+'</p>',primary(act,'Confirm')+btn('back','Cancel'),false,'')
}
function go(name:string){
 if(name==='home')goHome()
 else if(name==='riding')resume()
 else if(name==='results')results()
 else if(name==='brief')brief()
 else if(name==='circuit')circuit()
 else if(name==='comp')selectProgram()
 else if(name==='train')training()
 else if(name==='field')fieldSchool()
 else if(name==='archive')archive()
 else if(name==='pause')pause()
 else if(name==='guide')guide()
 else if(name==='draw')drawList()
 else if(name==='standings')classification()
 else if(name==='settings')preferences()
 else goHome()
}
function nav(step:number){
 let focusables=Array.from(ui.querySelectorAll<HTMLElement>('button,input:not([hidden]),select,a.kit')).filter(el=>el.offsetHeight)
 if(!focusables.length)return
 const i=focusables.indexOf(document.activeElement as HTMLElement)
 focusables[(i<0?(step>0?0:focusables.length-1):(i+step+focusables.length)%focusables.length)].focus()
}
async function calibrate(){
 await unlock()
 if(screen!=='settings'||!el('pulse'))return
 const a=audio.a,pulse=el('pulse')
 if(!a||a.state!=='running'||cfg.mute||cfg.music===0){pulse.textContent='Turn on music first';return}
 audio.clear()
 const id=calibrating=performance.now()
 const base=a.currentTime+.42,latency=audio.advance()
 for(let j=0;j<4;j++)audio.note(j?840:1110,.21,.105,base+.625*j-latency-a.currentTime,false,0,true)
 function meter(){
  if(calibrating!==id||!pulse.isConnected||!a)return
  const phase=(a.currentTime-base)/.625
  if(phase>=4){calibrating=0;pulse.textContent='Done';pulse.style.color='';return}
  pulse.textContent=phase<0?'Ready':('Beat '+(1+Math.floor(phase)))
  pulse.style.color=phase>=0&&phase%1<.33?'#ffcf70':''
  requestAnimationFrame(meter)
 }
 meter()
}
function action(a:string){
 if(a==='calibrate'){calibrate();return}
 if(!a)return
 if(screen==='bow'){
  if(['back','sheet','enter','padstart','pause'].includes(a))results()
  return
 }
 let id=parseInt(a.match(/\d+$/)?.[0]||'0')
 if(a==='enter'){
  let b=document.activeElement as HTMLElement
  if(ui.contains(b)&&b.matches('button,input,select,a.kit'))b.click()
  else (ui.querySelector('.primary') as HTMLButtonElement||ui.querySelector('button:not(.crumb)') as HTMLButtonElement)?.click()
 }
 else if(a==='upnav'||a==='downnav')nav(a==='upnav'?-1:1)
 else if(a==='padstart')action(screen==='pause'?'continue':'enter')
 else if(a==='back'){
  if(screen==='home')return
  if(screen==='walk'&&guideFrom==='pause'){view.draw(run.s,0,run.s[0]/120,cam,true,cfg.dist,cfg.fov,0,0,run.sinceTouchdown(),false,false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.travelAt(),run.shoesAt(),run.rails)}
  if(screen==='replay'&&backPage==='results'){seek(run.rec.ticks);view.draw(run.s,0,run.s[0]/120,3,true,cfg.dist,cfg.fov,0,0,run.sinceTouchdown(),false,false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.travelAt(),run.shoesAt(),run.rails)}
  go(backPage)
 }
 else if(a==='reload')location.reload()
 else if(a==='gl'){let url=new URL(location.href);url.searchParams.set('graphics','gl');location.replace(url.href)}
 else if(a==='full'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>toast('Full screen unavailable in this view.'))}
 else if(a==='mute'){cfg.mute=!cfg.mute;settings();home(!!disk.session&&!disk.session.ended,cfg.mute,!storeOK)}
 else if(a==='circuit')circuit()
 else if(a.startsWith('city')){
  site=id;sand=stops[id].sand;circuit()
  ui.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus()
 }
 else if(a==='jumpOff'&&course.circuit){
  ;({site,mount,sand}=course.circuit)
  if(!site)athensNight=!!course.circuit.floodlights
  track=1;horse=mount%3
  pick(visit(coursesAt(site)[track],site,mount,sand,!site&&athensNight),'circuit')
 }
 else if(a==='enterGP'){horse=mount%3;pick(visit(coursesAt(site)[track],site,mount,sand,!site&&athensNight),'circuit')}
 else if(a==='ride')pick(intro,'home',true)
 else if(a==='home')goHome()
 else if(a==='draw')drawList()
 else if(a==='standings')classification()
 else if(a==='salute')salute()
 else if(a==='withdraw')confirmation('withdraw','Withdraw from the competition','Close the championship before starting this round? Your earlier scores will remain on the sheet.','withdrawn','draw')
 else if(a==='withdrawn'&&round){
  advance(round,{score:0,time:0,status:7},round.fatigue)
  disk.session=round;persist();classification()
 }
 else if(a==='comp')selectProgram()
 else if(a==='train')training()
 else if(a==='field')fieldSchool()
 else if(a.startsWith('region')){region=id;fieldSchool()}
 else if(a.startsWith('chain'))pick(linked[id],'field',true)
 else if(a.startsWith('single'))pick(singles[id],'field',true)
 else if(a.startsWith('ghost')){withGhost=!!id;brief()}
 else if(a==='archive')archive()
 else if(a==='settings'||a==='controls'){settingFrom=screen;settingTab=a==='controls'?1:0;preferences()}
 else if(a.startsWith('tab')){settingTab=id;preferences()}
 else if(a.startsWith('bind-')){input.capture=a.slice(5);const target=ui.querySelector('[data-act="'+a+'"]')!;target.textContent='Press a key…'}
 else if(a==='reset'){cfg.bindings=defaultKeys();settings();preferences()}
 else if(a.startsWith('disc')){disc=id;selectProgram()}
 else if(a.startsWith('quick'))pick(disciplines[screen==='brief'?0:disc].courses[id],screen==='brief'?'home':'comp')
 else if(a.startsWith('school'))pick([intro,...practice][id],'train',true)
 else if(a.startsWith('program')){
  if(disk.session&&!disk.session.ended)confirmation('replace','New championship','Completing a round in the new championship will replace the saved campaign. Your replay archive stays intact.','new'+id,'comp')
  else action('new'+id)
 }
 else if(a.startsWith('new'))pick(programs[id].stages[0],'comp',false,create(programs[id].id,horse))
 else if(a==='resume'&&disk.session){
  let q=structuredClone(disk.session)
  if(!q.ended)pick(programs.find(p=>p.id===q.id)!.stages[q.stage],'home',false,q)
 }
 else if(a==='pair')pairing()
 else if(a.startsWith('horse')){horse=id;if(round)round=create(round.id,horse);brief()}
 else if(a.startsWith('route')){wide=!!id;brief()}
 else if(a.startsWith('help')){cfg.help=id;settings();brief()}
 else if(a==='guide'||a==='map'){if(screen==='riding')pause();guideFrom=screen;guide()}
 else if(a==='walk')walk()
 else if(a==='design')design()
 else if(a==='redraw'){planned=undefined;design()}
 else if(a==='practicebrief')brief()
 else if(a==='start'||a==='warm'){rideStart=a==='warm'?1:0;begin()}
 else if(a==='continue')resume()
 else if(a==='pause'||a==='lost')pause(a==='lost'?'Controller disconnected. Continue on the keyboard or reconnect.':'')
 else if(a==='retry'){
  if(rehearsal)begin()
  else{if(screen==='riding')pause();confirmation('restart','Restart round','The current attempt will be discarded. Earlier championship scores remain.','start')}
 }
 else if(a==='leave')confirmation('leave','Leave the arena','Discard this attempt and return to the main menu. Your last completed round remains saved.','home')
 else if(a==='retire')confirmation('retire','Retire from this round','Retirement ends the current attempt and any active championship.','retired')
 else if(a==='retired')endRide(true)
 else if(a==='cam'){cam=screen==='replay'&&visorStudy?(cam===8?3:8):cycleCamera(cam,screen==='replay');view.reset();lastView=0;if(screen==='replay')el('camname').textContent=cameras[cam];else notify(cameras[cam])}
 else if(a==='hud'){hud=!hud;updateHud();if(el('lesson'))el('lesson').classList.toggle('below',hud)}
 else if(a==='line'){run.follow=!run.follow;if(screen==='pause')resume();notify('Line assistance '+(run.follow?'on':'off'))}
 else if(a==='omit'){resume();input.queue|=128}
 else if(a==='compare'){
  fetch('./rounds.json').then(q=>q.json()).then((d:Ride[])=>{
   if(screen!=='archive')return
   const clips=d.slice(2,5).map(r=>({...r,c:schooling}))
   if(clips.length!==3||clips.some(r=>r.ticks!==950||r.version!==8))throw Error('Unavailable practice lines')
   for(const clip of clips)clip.version=14
   replay(clips[0],0,clips)
   lessonToolbar();selectAttempt(0,698)
   seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'
   announce('The last stride. Select an approach or play from the final strides.')
  }).catch(()=>toast('Comparison unavailable. Check the offline copy in Settings.'))
 }
 else if(a.startsWith('attempt'))selectAttempt(id,run.s[0])
 else if(a==='salutestudy'){
  fetch('./rounds.json').then(q=>q.json()).then(d=>{
   if(screen!=='archive')return
   const r=d.find((r:Ride)=>r.id==='salute')
   if(!r)throw Error('Missing salute')
   r.c=dressage('test','Halt at X')
   replay(r,r.marks[1].tick-96)
   cam=5;view.reset();el('camname').textContent=cameras[cam]
   seekSpeed=.5;(el('speedplay') as HTMLSelectElement).value='0.5'
   if(cfg.reduced)actionStop()
  }).catch(()=>toast('This dressage recording could not be loaded.'))
 }
 else if(a==='extension'){
  fetch('./extension.json').then(q=>q.json()).then(d=>{
   if(screen!=='archive')return
   if(d.hash!==hash(ring[0])||d.version!==currentRevision||d.ticks!==585)throw Error('Missing gallop replay')
   const clips:Ride[]=[currentRevision,14].map(version=>({...d,id:'extension',version,c:ring[0],horse:1,help:0,
    fatigue:0,start:0,follow:true,time:0,marks:[],result:{time:0,score:0,status:0}}))
   replay(clips[0],425,clips)
   lessonToolbar(['Current','Earlier'])
   el('insight').setAttribute('aria-live','off')
   seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'
   const marks=el('bookmark') as HTMLSelectElement
   const moments:[number,string][]=[[355,'Extend'],[368,'Gallop'],[399,'Left fore'],[420,'Final hind contact'],[425,'Takeoff'],[429,'Release'],[476,'Fence 1'],[527,'Landing']]
   marks.options[0].after(...moments.map(([tick,name])=>new Option(name,String(tick))))
   selectAttempt(0,425)
   announce('Orion at Olive grove. Compare the last hind contact as the stride opens.')
  }).catch(()=>toast('The gallop replay could not be loaded.'))
 }
 else if(a==='rise'||a==='stance'){
  fetch('./rounds.json').then(q=>q.json()).then((d:Ride[])=>{
   if(screen!=='archive')return
   const r=d.find(row=>row.id==='balanced')
   if(!r||r.version!==8||r.ticks!==950)throw Error('Missing first vertical')
   const stance=a==='stance'
   const clips=stance?[14,13].map(version=>({...r,c:schooling,id:'stance',version})):
    ['rise','rise-old'].map(id=>({...r,c:schooling,id,version:14}))
   replay(clips[0],stance?781:796,clips)
   lessonToolbar(['Current','Earlier'])
   el('insight').setAttribute('aria-live','off')
   cam=stance?3:5;el('camname').textContent=cameras[cam]
   seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'
   const marks=el('bookmark') as HTMLSelectElement
   marks.options[0].after(...[[721,'Jump aid'],[747,'Approach'],[781,'Takeoff'],[796,'Fold'],[800,'Rein release'],[828,'Crest'],[875,'Landing']].map(([tick,name])=>new Option(String(name),String(tick))))
   selectAttempt(0,stance?781:796)
   announce(stance?'First vertical. Watch the hind foot support the last stride.':'First vertical. Watch the shoulders and hands. Switch rider timing at the same moment.')
  }).catch(()=>toast('The first vertical could not be loaded.'))
 }
 else if(a==='push'){
  fetch('./thalia.json').then(q=>q.json()).then(d=>{
   if(screen!=='archive')return
   const c=linked.find(row=>row.id==='sector4')!
   if(d.hash!==hash(c)||d.version!==13||d.ticks!==4365)throw Error('Incompatible approach')
   const clips=[13,12].map(version=>({...d,version,id:'push',c,horse:0,help:2,wide:true,start:0,fatigue:0,time:0,follow:false,marks:[]}))
   replay(clips[0],1050,clips)
   lessonToolbar(['Current','Earlier'])
   cam=6;el('camname').textContent=cameras[cam]
   seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'
   const marks=el('bookmark') as HTMLSelectElement
   marks.options[0].after(...[[990,'Approach'],[1018,'Jump aid'],[1049,'Hind contact'],[1050,'Takeoff'],[1056,'Release'],[1096,'Fence 5'],[1138,'Landing']].map(([tick,name])=>new Option(String(name),String(tick))))
   selectAttempt(0,1050)
   announce('Thalia. Compare hind support at takeoff with the earlier ride. Use Moments to step through the jump.')
  }).catch(()=>toast('The practice line could not be loaded.'))
 }
 else if(a==='orion'){
  fetch('./orion.json').then(q=>q.json()).then(d=>{
   if(screen!=='archive')return
   const c=linked.find(row=>row.id==='sector4')!
   if(d.hash!==hash(c)||d.version!==12||d.ticks!==4207)throw Error('Incompatible line')
   replay({...d,id:'orion',c,horse:1,help:2,wide:true,start:0,fatigue:0,time:0,follow:false,marks:[]},1029)
   actionStop()
   cam=6;view.reset();el('camname').textContent=cameras[cam]
   seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'
   const marks=el('bookmark') as HTMLSelectElement
   marks.options[0].after(...[[985,'Approach'],[1014,'Right fore down'],[1024,'Heel rising'],[1029,'Last toe support'],[1030,'Release'],[1073,'Jump at 5']].map(([tick,name])=>new Option(String(name),String(tick))))
   announce('Orion. Last toe support. Use Previous and Next to step or choose Moments.')
  }).catch(()=>toast('The field recording could not be loaded.'))
 }
 else if(a==='recovery'){
  fetch('./recovery.json').then(q=>q.json()).then(r=>{
   r.c=practice[4]
   if(screen!=='archive')return
   replay(r,3680);seekSpeed=2;(el('speedplay') as HTMLSelectElement).value='2'
  }).catch(()=>toast('This practice excerpt could not be loaded.'))
 }
 else if(a==='riderclose'){
  fetch('./rounds.json').then(q=>q.json()).then((d:Ride[])=>{
   if(screen!=='archive')return
   const r=d.find(r=>r.id==='balanced')
   if(!r)throw Error('Missing practice line')
   replay({...r,c:schooling,version:14},803)
   visorStudy=true;cam=8;view.reset();el('camname').textContent=cameras[cam]
   seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'
   const marks=el('bookmark') as HTMLSelectElement
   marks.innerHTML='<option value="-1">Moments</option>'
   for(const [tick,name] of [[0,'Halt'],[441,'Blink'],[746,'Canter'],[803,'Lift'],[833,'Fold'],[875,'Contact'],[910,'Recovery']] as const)marks.add(new Option(name,String(tick)))
   actionStop()
   announce('Elena. Under the visor. Paused at the first vertical.')
  }).catch(()=>toast('The rider close-up is unavailable. Check your offline copy.'))
 }
 else if(a.startsWith('demo')){
  fetch('./rounds.json').then(q=>q.json()).then(d=>{
   const r=d[id];r.c=schooling
   if(screen!=='archive')return
   replay(r,id?1194:0)
   if(id){seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'}
  }).catch(()=>toast('The demonstration file is unavailable. Your personal replays are unaffected.'))
 }
 else if(a.startsWith('watch'))watchArchive(disk.rides[id])
 else if(a==='last'||a.startsWith('moment')||a.startsWith('inspect')){
  replay(lastResult,id)
  if(a.startsWith('inspect')){seekSpeed=.5;(el('speedplay') as HTMLSelectElement).value='0.5'}
 }
 else if(a==='prev'||a==='next'){play=false;seek(run.s[0]+(a==='next'?1:-1));ui.querySelector<HTMLElement>('[data-act="play"]')!.innerHTML=icon('ride')}
 else if(a==='play'){audio.clear();motion.reset();if(run.s[0]>=run.rec.ticks)seek(0);play=!play;ui.querySelector<HTMLElement>('[data-act="play"]')!.innerHTML=icon(play?'pause':'ride');tickTime=performance.now()}
 else if(a==='export'){
  let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(disk)],{type:'application/json'}));link.download='Athens-04-save.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),500)
 }
 else if(a==='import')el('file').click()
 else if(a==='offline')installOffline()
 else if(a==='commit'&&pending){disk=pending;pending=undefined;persist();preferences();toast('Progress imported.')}
}
let pending:Disk|undefined
let offlineText='',installing=false
async function installOffline(){
 if(installing)return
 installing=true
 const report=(message:string)=>{
  offlineText=message
  const item=document.getElementById('pack')
  if(item)item.textContent=message
 }
 try{
  if(!('serviceWorker' in navigator))throw Error()
  report('Checking game files for offline play…')
  const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
  const worker=reg.installing||reg.waiting||reg.active
  if(!worker)throw Error()
  if(worker.state==='installing')await new Promise<void>((resolve,reject)=>{
   const timer=setTimeout(()=>reject(),90000)
   const check=()=>{
    if(worker.state==='installing')return
    clearTimeout(timer);worker.removeEventListener('statechange',check)
    if(worker.state==='redundant')reject()
    else resolve()
   }
   worker.addEventListener('statechange',check);check()
  })
  if(worker===reg.waiting&&reg.active){report('Update ready. Close all game tabs to activate it.');return}
  const active=(await navigator.serviceWorker.ready).active
  if(!active)throw Error()
  await new Promise<void>((resolve,reject)=>{
   const pipe=new MessageChannel(),timer=setTimeout(()=>{pipe.port1.close();reject()},35000)
   pipe.port1.onmessage=e=>{clearTimeout(timer);pipe.port1.close();if(e.data)resolve();else reject()}
   active.postMessage('verify',[pipe.port2])
  })
  report('Offline game files verified. Reopen this address to play.')
 }catch{report('Offline check failed. Reconnect and try again on HTTPS or localhost with free storage.')}
 finally{installing=false}
}
async function unlock(){await audio.unlock();audio.set(cfg)}
document.addEventListener('click',e=>{
 let b=(e.target as HTMLElement).closest<HTMLElement>('[data-act]')
 if(b){unlock();action(b.dataset.act!)}
})
ui.addEventListener('input',e=>{
 let b=e.target as HTMLInputElement
 if(b.dataset.pref){
  let v=b.type==='checkbox'?b.checked:Number(b.value)
  Object.assign(cfg,{[b.dataset.pref]:v});settings()
  if(b.type==='range')b.previousElementSibling!.textContent=b.value
  if(b.dataset.pref==='quality'){quality();menuDirty=true;if(settingFrom==='pause'){prepareRide(course,horse);if(view.land.footing)run.restoreFooting(view.land.footing.stepAt)}}
 }
 if(b.id==='seek'){play=false;seek(+b.value);ui.querySelector<HTMLElement>('[data-act="play"]')!.innerHTML=icon('ride')}
 if(b.id==='walk'){walkPos=+b.value;walkFrame()}
 if(b.id==='speedplay'){audio.clear();seekSpeed=+b.value}
 if(b.id==='bookmark'&&+b.value>=0){if(['orion','push','extension','stance','rise','rise-old'].includes(run.rec.id))actionStop();seek(+b.value);b.value='-1'}
})
ui.addEventListener('change',async e=>{
 let b=e.target as HTMLInputElement
 if(b.id==='regionpick'){region=+b.value;fieldSchool()}
 if(b.id==='file'&&b.files?.length){
  pending=undefined
  try{pending=checked(JSON.parse(await b.files[0].text()));confirmation('import','Import progress','Replace this browser’s archive with '+pending.rides.length+' saved rides?','commit','settings')}
  catch{toast('This archive is damaged or belongs to another game version.')}
 }
})
function keyDown(e:KeyboardEvent){
 if(e.metaKey||e.ctrlKey||e.altKey||screen==='boot')return
 if(!audio.a)unlock()
 if(input.capture){
  e.preventDefault()
  const other=input.find(e.code)
  if(other)cfg.bindings[other]=cfg.bindings[input.capture]
  cfg.bindings[input.capture]=e.code
  input.capture='';const top=ui.querySelector('.body')!.scrollTop;settings();preferences();ui.querySelector('.body')!.scrollTop=top;return
 }
 if(screen==='riding'){
  const k=input.find(e.code)
  if(k){e.preventDefault();if(!e.repeat)input.press(k,true)}
  return
 }
 if(e.key==='Escape'){e.preventDefault();if(!e.repeat)action('back');return}
 if((document.activeElement as HTMLElement)?.matches('select,input'))return
 if(screen==='replay'){
  const cmd=({Space:'play',ArrowLeft:'prev',ArrowRight:'next',KeyC:'cam',KeyU:'hud'} as Record<string,string>)[e.code]
  if(cmd){e.preventDefault();action(cmd);return}
 }
 if(['ArrowDown','ArrowUp','ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();nav(['ArrowDown','ArrowRight'].includes(e.key)?1:-1)}
 if(e.code==='Enter'&&!(document.activeElement as HTMLElement)?.matches('button,a.kit')){e.preventDefault();action('enter')}
}
window.addEventListener('keydown',keyDown)
window.addEventListener('keyup',e=>{const k=input.find(e.code);if(k)input.press(k,false)})
let pointer=-1
canvas.onpointerdown=e=>{if(screen==='riding'||screen==='replay'){pointer=e.pointerId;canvas.setPointerCapture(pointer);canvas.style.cursor='grabbing'}}
canvas.onpointermove=e=>{if(e.pointerId===pointer){view.rotate(e.movementX*-.005,e.movementY*.009*(cfg.invert?-1:1));lastView=0}}
canvas.onlostpointercapture=()=>{pointer=-1;canvas.style.cursor='grab'}
canvas.ondblclick=()=>view?.reset()
ui.onpointerdown=e=>{let b=(e.target as HTMLElement).closest<HTMLElement>('[data-held]');if(b){b.setPointerCapture(e.pointerId);input.press(b.dataset.held!,true)}}
ui.addEventListener('lostpointercapture',e=>{let a=(e.target as HTMLElement).dataset.held;if(a)input.press(a,false)})
function suspend(){
 input.clear()
 if(screen==='riding')pause('The arena lost focus. Your time is held.')
 if(screen==='replay'&&play)action('play')
 if(document.hidden)audio.a?.suspend().catch(()=>{})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else if(audio.a)unlock()});window.addEventListener('blur',suspend)
window.addEventListener('resize',()=>{menuDirty=true;lastView=0;if(screen==='riding'||screen==='replay')quality();if(screen==='replay')bottomInset=clip(1-ui.querySelector('.ride-ui')!.getBoundingClientRect().top/innerHeight,0,.52)})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();suspend();page('lost');panel('Display interrupted','Graphics recovery','<p>Reload to recover your last saved round.</p>',primary('gl','Restart in WebGL 2'),false,'')})
// Advance the authoritative 120 Hz simulation between slow presents.
// The display and the timer consume one elapsed-time accumulator on the
// same thread. Neither predicts hoof events or advances a paused ride.
function advanceRide(live:boolean){
  const rep=!live
  const s=run.s
  const now=performance.now(),delta=(now-tickTime)*.001;tickTime=now
  if(live&&!startWait&&(delta>3||now-lastDisplay>3000)){pause('Display interrupted. The competition clock is held.');return}
  if(live||play)carry+=delta*120*(live?1:seekSpeed)
  const audible=live||play&&seekSpeed===1
  if(audible)audio.impacts.listen(view.listener())
  while(carry>=1&&!run.finished&&(!rep||s[0]<run.rec.ticks)){
   if(carry<2)motion.previous.set(s)
   const prev=run.judge?.index
   run.step(rep?empty():input.read(run.judge?.m?.special||0),record)
   if(audible)audio.impacts.step(course,s,run.rails)
   if(live&&run.judge&&run.judge.index!==prev){let a=run.judge.marks.at(-1)!;notify(a.name+'  ·  '+a.mark.toFixed(1),1.54)}
   carry--
  }
  if(audible)audio.flush(s[0],course)
}
// Avoid submitting a second software GL frame while the first is busy.
// Leave the main thread free for the clock, audio and rider controls.
let pendingDraw:ReturnType<typeof firstView>|undefined
function discardDraw(){
 pendingDraw?.dispose()
 pendingDraw=undefined
}
function canDraw(){
 return pendingDraw?.poll()!=='pending'
}
let lastDisplay=0
let rideTimer:number|undefined
function stopPulse(){
 if(rideTimer!==undefined){clearInterval(rideTimer);rideTimer=undefined}
}
function startPulse(){
 stopPulse()
 rideTimer=window.setInterval(()=>{
  if(document.hidden||presentation||startWait||run.finished)return
  const live=screen==='riding'
  if(!live&&!(screen==='replay'&&play))return
  advanceRide(live)
 },1000/120)
}
function loop(now:number){
 let dt=Math.max(.001,(now-prevClock)/1000);prevClock=now
 input.poll(screen==='riding',Math.min(dt,.09));let live=screen==='riding',rep=screen==='replay'
 if(screen==='settings'&&el('pad'))el('pad').textContent=input.pad?input.pad+' · dead zone '+cfg.deadzone:'No controller detected'
 if(live||rep){
  const s=run.s
  if(presentation){
   const status=presentation.poll()
   if(status==='pending'){requestAnimationFrame(loop);return}
   finishPresentation()
   if(status==='failed'){
    pause('The renderer could not finish the first frame. Check your display or lower the graphics preset and choose Continue.')
    requestAnimationFrame(loop);return
   }
   // Preserve buffered aids, ignore all wall time spent preparing the view.
   lastDisplay=tickTime=performance.now();carry=0
   startPulse()
  }
  if(startWait){budget.skip();motion.reset();tickTime=performance.now();carry=0}
  const audible=live||play&&seekSpeed===1
  advanceRide(live)
  if(screen!=='riding'&&screen!=='replay'){requestAnimationFrame(loop);return}
  if(rep&&(s[0]>=run.rec.ticks||run.finished)&&play)actionStop()
  if(live&&run.finished){updateHud();view.draw(s,dt,s[0]/120,cam,cfg.reduced,cfg.dist,cfg.fov,0,0,run.sinceTouchdown(),false,false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.travelAt(),run.shoesAt(),run.rails);endRide();requestAnimationFrame(loop);return}
  if(startWait||!lastView||((!rep||play)&&now-lastView>=(cfg.cap?32:0)&&canDraw())){
   discardDraw()
   if(live&&ghost){
    ghostPose=ghost.at(s[25]<0?-1:s[26])
    view.showGhost(ghostPose,s,ghost.run.leanAt())
   }
   if(live&&!startWait&&cfg.quality===0){
    const next=budget.frame(now,cfg.cap,s[19]>=0||run.landingAt()<.38)
    if(next){
     view.land.load(next.level)
     if(Math.abs(view.scale-next.scale)>.001)view.resize(next.scale)
    }
   }
   updateHud()
   const pose=rep&&!play?s:motion.sample(s,carry)
   const salute=run.judge?saluteAt(pose[0],run.judge.saluteTick,run.judge.done):0
   const guide=live&&hud&&cfg.cues&&cfg.help===0&&run.follow&&(course.mode===0||course.mode===3)
   view.land.guide?.(guide?run.path:undefined,run.j)
   view.draw(pose,dt,pose[0]/120,cam,cfg.reduced,cfg.dist,cfg.fov,salute,rep?bottomInset:0,run.sinceTouchdown(pose),rep&&(run.rec.id==='push'||run.rec.id==='stance'||run.rec.id==='extension'),rep&&run.rec.id==='rise-old',run.prepared,run.leanAt(pose),run.lookAt(pose),run.rec.version,run.travelAt(pose),run.shoesAt(pose),run.rails)
   if(rep&&(run.rec.id==='rise'||run.rec.id==='rise-old')){
    const t=s[0],step=t<721?'Canter':t<781?'Approach':t===781?'Takeoff':t<800?'Fold':t<828?'Rein release':t<849?'Crest':t<875?'Descent':'Landing'
    el('moment').textContent=t+' · '+step
    const msg='Forward lean · '+(-view.actor.torso.rotation.z*180/Math.PI).toFixed(1)+'°'
    const badge=el('insight')
    if(badge&&badge.textContent!==msg)badge.textContent=msg
   }
   lastView=now
   if(!startWait){
    lastDisplay=performance.now()
    if(view.software&&(live||play))pendingDraw=firstView(view.r)
   }
   if(startWait){
    startWait=false;tickTime=performance.now()
    if(rep)startPulse()
    if(live){
     presentation=firstView(view.r)
     const pending=document.createElement('div')
     pending.setAttribute('role','status')
     pending.id='preparing'
     pending.textContent='Preparing the first view…'
     el('hud').setAttribute('aria-busy','true')
     ui.appendChild(pending)
    }
   }
  }
  if(audible)audio.loop(false,s,course.id==='music'&&s[25]>=0,course)
 }else if(screen==='bow'){
  const elapsed=(now-bowStart)*.001
  if(elapsed>=1.65)results()
  else if(!lastView||now-lastView>(view.software?110:16)){
   const t=run.s[0]
   view.draw(run.s,dt,t/120+elapsed,cam,true,cfg.dist,cfg.fov,saluteAt(t+elapsed*120,t),0,run.sinceTouchdown(),false,false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.travelAt(),run.shoesAt(),run.rails)
   lastView=now
  }
 }else if(screen==='salute'){
  const t=(now-ceremonyStart)*.001
  if(!lastView||now-lastView>(view.software?145:32)){
   const bow=clip((t-.5)*1.4)*clip((3.75-t)*1.45)
   ceremony[16]=cfg.reduced?0:Math.sin(t*2.1)*.006
   view.draw(ceremony,dt,t,5,true,6.1,47,cfg.reduced?0:bow)
   lastView=now
  }
 }else if(screen==='home'||['settings','brief','comp','train','archive','pair'].includes(screen)&&backPage!=='pause'){
  if(screen==='home'&&(menuDirty||!cfg.reduced&&now-lastView>(view.software?650:50))){drawIdle(now*.001);lastView=now}
  if(!calibrating)audio.loop(true,undefined)
 }
 requestAnimationFrame(loop)
}
function actionStop(){audio.clear();play=false;lastView=0;ui.querySelector<HTMLElement>('[data-act="play"]')!.innerHTML=icon('ride');carry=0}
init()
