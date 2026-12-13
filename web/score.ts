// Original 4/4 score at 96 bpm. Bars follow the reference freestyle ride.
// Root motion, melody and ornaments are authored independently of rider position.
type Section={bar:number,roots:number[],line:number[],minor:boolean,energy:number,title:string}
const parts:Section[]=[
 {bar:0,roots:[50,46,48,45],line:[0,-1,7,12,10,-1,7,3],minor:true,energy:.38,title:'Entry'},
 {bar:12,roots:[53,48,50,46],line:[4,7,12,11,7,4,2,0],minor:false,energy:.56,title:'Across the diagonal'},
 {bar:27,roots:[43,46,50,45],line:[12,7,3,7,10,7,5,2],minor:true,energy:.92,title:'Canter'},
 {bar:43,roots:[50,48,46,45],line:[3,-1,5,7,12,-1,10,7],minor:true,energy:.51,title:'Passage'},
 {bar:57,roots:[53,48,46,50],line:[12,9,7,4,2,4,7,9],minor:false,energy:.91,title:'Changes'},
 {bar:72,roots:[46,53,48,45],line:[0,-1,4,-1,7,-1,2,0],minor:false,energy:.32,title:'Walk'},
 {bar:92,roots:[50,43,46,45],line:[0,3,7,5,10,7,12,10],minor:true,energy:.59,title:'Centre line'},
 {bar:106,roots:[50,53,48,45],line:[12,10,7,10,12,14,15,14],minor:true,energy:.95,title:'Return'},
 {bar:122,roots:[46,48,53,50],line:[7,9,12,7,4,7,2,0],minor:false,energy:.66,title:'Final diagonal'},
 {bar:132,roots:[43,45,50,50],line:[12,-1,7,5,3,-1,2,0],minor:true,energy:.4,title:'Salute'}
]
const hz=(n:number)=>440*2**((n-69)/12)
export function phrase(beat:number){
 const bar=Math.floor(beat/4)
 let part=parts[0]
 for(const section of parts)if(section.bar<=bar)part=section
 const root=part.roots[(bar-part.bar)%4],pulse=beat%4,third=part.minor?3:4
 return {part,root,pulse,third,note:part.line[beat%8]}
}
type Play=(freq:number,gain:number,duration:number,delay:number,noise:boolean,pan:number,music:boolean)=>void
export function measure(beat:number,play:Play,wait:number){
 const {part,root,pulse,third,note}=phrase(beat),a=part.energy
 const voice=(n:number,v:number,t:number,pan:number,delay=0)=>play(hz(n),v*(.45+.55*a),t,wait+delay,false,pan,true)
 if(pulse===0){
  voice(root-12,.074,2.44,-.12);voice(root+third,.041,2.64,.29);voice(root+7,.034,2.47,-.35)
 }
 if(note>=0)voice(root+12+note,.063,pulse===3?1.2:.93,.16)
 if(a>.5){
  voice(root+[0,third,7,12][pulse],.046,.57,-.38,.03)
  voice(root+[7,12,7,third][pulse],.032,.43,-.24,.313)
 }
 if(a>.72){
  voice(root-12,.043,.52,.16)
  play(2900,.016,.096,wait+.312,true,.32,true)
 }
}
