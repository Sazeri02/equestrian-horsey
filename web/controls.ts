import {Controls,empty} from './sim'
import {clip} from './mesh'
export const keys={
 up:['KeyW','Gait up / hold for pace'],down:['KeyS','Gait down / ease pace'],left:['KeyA','Bend left'],right:['KeyD','Bend right'],short:['KeyQ','Shorten stride'],long:['KeyE','Lengthen stride'],collect:['ShiftLeft','Half-halt / collect'],jump:['Space','Effort / salute / prepare'],lead:['KeyX','Change lead'],halt:['KeyH','Halt'],back:['KeyB','Back from halt'],latL:['KeyZ','Left lateral aid'],latR:['KeyV','Right lateral aid'],cam:['KeyC','Change camera'],pause:['Escape','Pause'],retry:['KeyR','Retry'],hud:['KeyU','Toggle HUD'],line:['KeyL','Line assistance'],map:['KeyM','Course guide']
}
export type Settings={bindings:Record<string,string>,help:number,quality:number,contrast:boolean,text:number,reduced:boolean,hold:boolean,fx:number,horseMix:number,groundMix:number,spaceMix:number,bellMix:number,cueMix:number,quiet:boolean,haptic:boolean,beeps:boolean,offsetMs:number,music:number,mute:boolean,map:boolean,cues:boolean,dist:number,fov:number,sensitivity:number,deadzone:number,invert:boolean,cap:boolean}
export const defaultKeys=()=>Object.fromEntries(Object.entries(keys).map(([a,v])=>[a,v[0]]))
export const defaults:Settings={bindings:defaultKeys(),help:1,quality:0,contrast:false,text:1,reduced:false,hold:false,fx:.8,horseMix:1,groundMix:1,spaceMix:1,bellMix:1,cueMix:1,quiet:false,haptic:false,beeps:true,offsetMs:0,music:.32,mute:false,map:true,cues:true,dist:6.1,fov:47,sensitivity:1,deadzone:.15,invert:false,cap:false}
export const keyname=(code:string)=>code.replace('Key','').replace('Digit','').replace('ShiftLeft','Shift').replace('Arrow','').replace('Escape','Esc')
export class Input{
 held=new Map<string,number>();steps:number[]=[];queue=0;analog=0;pressure=0;triggers=0;pad='';prev:boolean[]=[];capture='';index=-1
 constructor(public cfg:Settings,public action:(a:string)=>void,public steerCam:(x:number,y:number)=>void){}
 clear(){this.steps.length=0;this.queue=0;this.held.clear();this.analog=this.pressure=this.triggers=0}
 find(key:string){return Object.keys(this.cfg.bindings).find(k=>this.cfg.bindings[k]===key)}
 press(k:string,on:boolean,force=false){
  const toggle=this.cfg.hold&&['short','long','collect','latL','latR','back'].includes(k)&&!force
  if(!on){if(!toggle)this.held.delete(k);return}
  if(toggle&&this.held.has(k)){this.held.delete(k);return}
  this.held.set(k,performance.now())
  const code=({up:1,down:2,halt:4,jump:8,lead:16,collect:32} as Record<string,number>)[k]||0
  if(code===1||code===2||code===4)this.steps.push(code)
  else if(code)this.queue|=code
  if(['cam','pause','retry','hud','line','map'].includes(k))this.action(k)
 }
 read(spec:number):Controls{
  let c=empty(),h=(k:string)=>this.held.has(k)?1:0,long=(k:string)=>h(k)&&performance.now()-this.held.get(k)!>320?1:0
  c[0]=clip((h('right')-h('left')+this.analog)*this.cfg.sensitivity,-1,1)
  c[1]=.68*(long('up')-long('down'))+this.triggers;c[2]=h('long')-h('short')
  c[3]=Math.max(h('collect'),this.pressure);c[4]=h('latR')-h('latL')
  c[5]=(this.steps.shift()||0)|this.queue|(h('back')?64:0);this.queue=0
  c[6]=this.cfg.help;c[7]=(spec===4||Math.abs(spec)===5)?spec:h('jump')&&spec>0&&spec<=3?spec:0
  return c
 }
 poll(ride:boolean,dt:number){
  const pad=navigator.getGamepads?.()?.find(g=>g?.connected)
  if(!pad){if(this.pad){this.pad='';this.clear();this.prev=[];if(ride)this.action('lost')}return}
  this.pad=pad.id;this.index=pad.index
  const axis=(x:number)=>Math.sign(x)*clip((Math.abs(x)-this.cfg.deadzone)/(1-this.cfg.deadzone))
  const v=pad.buttons.map(b=>b.pressed)
  if(ride){
   this.analog=axis(pad.axes[0]||0);this.triggers=(pad.buttons[7]?.value||0)-(pad.buttons[6]?.value||0)
   this.pressure=pad.buttons[2]?.value||0
   this.steerCam(axis(pad.axes[2]||0)*dt*2.3,axis(pad.axes[3]||0)*dt*3)
   for(let [i,k] of Object.entries({0:'jump',1:'lead',2:'collect',3:'cam',4:'short',5:'long',9:'pause',12:'up',13:'down',14:'latL',15:'latR'})){
    if(!!v[+i]!==!!this.prev[+i])this.press(k,!!v[+i],true)
   }
  }else for(let j of [0,1,9,12,13,14,15])if(v[j]&&!this.prev[j])this.action(['enter','back'][j]||(j===9?'padstart':j===12||j===14?'upnav':'downnav'))
  this.prev=v
 }
}
