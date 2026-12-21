import {Course,len,P} from '../content/courses'
export type Controls=[number,number,number,number,number,number,number,number]
export type RideEvent={impression?:import('./footing').Impression,tick:number,type:number,index:number,value:number,limb:number,plane:number,u:number,v:number,id?:string,attempt?:number,elapsed?:number,status?:number,approach?:number[],decision?:string,workload?:number}
export type Step={tick:number,input:Controls}
export const empty=():Controls=>[0,0,0,0,0,0,1,0]
export const gait=['Halt','Walk','Trot','Canter','Gallop']
export function hash(c:Course){let h=7;for(let a of JSON.stringify([c.id,c.g,c.limit]))h=Math.imul(h,31)+a.charCodeAt(0)|0;return h&0xffffff}
export const currentRevision=21
export const supportedRevision=(v:number)=>Number.isInteger(v)&&v>=5&&v<=currentRevision
export class Sim{
 a:any;mem:ArrayBuffer;state:Float32Array;input:Float32Array;buttons:Uint32Array;events:Float32Array;source:Course
 constructor(wasm:WebAssembly.Module,c:Course,horse=0,start=0,fatigue=0,revision=currentRevision){
  const a:any=this.a=new WebAssembly.Instance(wasm,{}).exports;a._initialize();this.mem=a.memory.buffer
  if(a.sim_create()!=4)throw Error('Incompatible riding module')
  this.source=c
  new Float32Array(this.mem,a.sim_config(),16).set([...c.spawn,c.yaw,start,c.mode,c.limit,horse,fatigue,hash(c),revision])
  new Float32Array(this.mem,a.sim_course(),c.g.length*12).set(c.g.flatMap(g=>[...g.p,...g.d,g.w,g.h,g.l,g.k,g.num,g.part,g.alt,g.style]))
  if(!a.sim_load_course(c.g.length,4))throw Error('Invalid course data')
  this.state=new Float32Array(this.mem,a.sim_get_state(),128)
  this.input=new Float32Array(this.mem,a.sim_input(),9)
  this.buttons=new Uint32Array(this.mem,a.sim_input(),9)
  this.events=new Float32Array(this.mem,a.sim_read_events(),24*8)
 }
 step(c:Controls,cb:(e:RideEvent)=>void){
  this.input[0]=this.state[0]+1;this.input.set(c,1);this.buttons[6]=c[5];this.buttons[7]=c[6]
  const n=this.a.sim_step(),e=this.events
  if(n<0)throw Error('Invalid input sequence')
  for(let j=0;j<n*8;j+=8)cb({tick:e[j],type:e[j+1],index:e[j+2],value:e[j+3],limb:e[j+4],plane:e[j+5],u:e[j+6],v:e[j+7]})
 }
 snapshot(){const n=this.a.sim_snapshot();return new Uint8Array(this.mem,this.a.sim_buffer(),n).slice()}
 restore(buf:Uint8Array){if(buf.length!==this.a.sim_snapshot())throw Error('Incompatible ride (Snapshot length)');new Uint8Array(this.mem,this.a.sim_buffer(),buf.length).set(buf);if(!this.a.sim_restore(buf.length))throw Error('Incompatible ride')}
}
export function nearest(p:P[],u:number,v:number,index:number,span=54){
 let j=index,d=Infinity
 for(let i=Math.max(0,index-span);i<Math.min(index+span+1,p.length);i++){const a=p[i][0]-u,b=p[i][1]-v,r=a*a+b*b;if(r<d){d=r;j=i}}
 return j
}
export function ahead(p:P[],i:number,dist:number){while(i<p.length-1&&dist>0){dist-=len(p[i],p[i+1]);i++}return p[i]}
export function angle(x:number){return Math.atan2(Math.sin(x),Math.cos(x))}
export function followLine(s:Float32Array,path:P[],j:number){
 const d=Math.max(2,s[4]*(s[4]>8?1.12:.9)),p=ahead(path,j,d)
 const yaw=angle(Math.atan2(p[0]-s[1],p[1]-s[2])-s[3])
 const k=2*Math.sin(yaw)/d
 return Math.max(-1,Math.min(1,k*s[4]/Math.min(1.21,5.95/Math.max(1,s[4]))))
}
