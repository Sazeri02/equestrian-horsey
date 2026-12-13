import {P,line,arc,len,length} from './courses'
export type Movement={name:string,path:P[],gait:number,coef:number,aid:string,special:number,lead:number}
const pi=Math.PI
export function test(id:string,revision=2){
 const m:Movement[]=[],advanced=['gp','special','music'].includes(id)
 let path:P[]=[[0,0]]
 function go(x:number,y:number){line(path,[x,y])}
 function turn(x:number,y:number,r:number,a:number,b:number){arc(path,x,y,r,a*pi,b*pi)}
 function mark(name:string,gait:number,aid='',coef=1,special=0,lead=0){
  m.push({name,path,gait,coef,aid,special,lead});path=[path.at(-1)!]
 }
 go(0,30);mark('A to X · Centre line',2,'Straight working trot')
 mark('X · Halt and salute',0,'Hold still for 3 s, then press Space')
 go(0,55);turn(5,55,5,1,.5);turn(5,55,5,.5,0);go(10,54)
 mark('C · Track right to M',2,'Return to trot and bend right')
 if(advanced){
  go(10,32);mark('M to B · Shoulder-in',2,'Hold V for the inside shoulder',2,4)
  go(0,16);go(-10,6);mark('B to K · Half-pass',2,'Hold V and cross the diagonal',2,5)
 }else{
  go(-9.6,6);mark('M to K · Lengthen',2,'Lengthen with E, return to working trot before K',2,6)
 }
 go(-10,5);turn(-5,5,5,1,1.5);go(5,0);turn(5,5,5,-.5,0);go(10,6)
 mark('K to F · Across A',2,'Find two even corners')
 go(10,30);mark('F to B · Working trot',2,'Prepare a left bend')
 if(id!=='event'){
  turn(0,30,10,0,2);mark('B · 20 m circle left',2,'Touch E, return to B on the same tangent',2)
 }else{
  go(10,49);mark('B to M · Right canter',3,'Strike off on the right lead',2,0,1)
 }
 if(advanced){
  go(10,55);turn(5,55,5,0,.5);go(-5,60);turn(-5,55,5,.5,1);go(-10,54)
  mark('B to H · Collected canter',3,'Left lead and sustained collection',2,7,-1)
  go(10,6);mark('H to F · Flying changes',3,'Ask for four lead changes with X',2,8)
  go(10,5);turn(5,5,5,0,-.5);go(0,0);turn(0,5,5,-.5,-1);go(-5,28);mark('A to X · Collect',3,'Prepare for the pirouette',1,7)
  turn(-6,28,1,0,2);mark('Left pirouette',3,'Hold Space, collect and circle left',2,3,-1)
  go(-5,41);mark('Passage',2,'Hold Space for elevated diagonal steps',2,2)
  mark('Piaffe',2,'Hold Space and keep the diagonal beats in place',2,1)
  go(0,52);go(8,54);mark('Passage to M',2,'Re-establish the forward rhythm with Space',1,2)
  if(id==='special'){
   go(10,55);turn(5,55,5,0,.5);go(-5,60);turn(-5,55,5,.5,1);go(-10,31)
   mark('H to E · Extended trot',2,'Lengthen the stride with E',2,6)
   go(9,16);mark('E to P · Half-pass',2,'Use Z for left lateral intent',2,-5)
   go(10,54);mark('P to M · Changes',3,'Four changes, alternate every few strides',2,8)
  }
  if(id==='music'){
   go(10,55);turn(5,55,5,0,.5);go(-5,60);turn(-5,55,5,.5,1);go(-10,54);mark('H · Musical transition',2,'Find the downbeat',1,7)
   go(10,30);mark('H to B · Across the beat',3,'Count four changes on the phrase',2,8)
   turn(0,30,10,0,2);go(10,52);mark('B to M · Reprise',3,'Stay in the rhythm of the score',2,7,-1)
  }
  if(revision>=2){
   // Change rein at the walk, then build to the second piaffe on the centre line.
   go(10,55);turn(5,55,5,0,.5);go(-5,60);turn(-5,55,5,.5,1);go(-10,42)
   mark('M through C to S · Collected trot',2,'Steady the tempo with Shift',1,7)
   go(10,6);mark('S to F · Extended walk',1,'Open the frame with E and keep four clear beats',2,6)
   go(10,5);turn(5,5,5,0,-.5);go(-5,0);turn(-5,5,5,-.5,-1);go(-10,6)
   mark('F through A to K · Medium walk',1,'Return to a working stride and make two even corners')
   go(-10,18);mark('K to V · Trot transition',2,'Trot at K, then prepare the diagonal')
   go(0,38);mark('V to the centre line · Half-pass',2,'Right bend with V, finish straight',2,5)
   go(0,54);mark('Towards G · Passage',2,'Hold Space and sustain regular elevated steps',2,2)
   mark('G · Piaffe',2,'Hold Space for six seconds, keeping the centre line',2,1)
   go(0,55);turn(5,55,5,1,.5);turn(5,55,5,.5,0);go(10,54)
   mark('G to M · Passage',2,'Stay in passage with Space through the right turn',2,2)
   // A counterbalancing right pirouette and a second change of rein.
   go(5,36);go(5,30);mark('M to the quarter line · Canter',3,'Right lead, then collect with Shift',2,7,1)
   turn(4,30,1,0,-2);mark('Right pirouette',3,'Hold Space through the right turn',2,3,1)
   go(5,6);turn(0,6,5,0,-.5);go(-5,1);turn(-5,6,5,-.5,-1)
   mark('Quarter line through A · Canter',3,'Ride out on the right lead',1,0,1)
   go(10,54);mark('K to M · Tempi changes',3,'Four changes along the diagonal with X',2,8)
   if(id!=='music'){
    go(10,55);turn(5,55,5,0,.5);go(-5,60);turn(-5,55,5,.5,1);go(-10,54)
    mark('C to H · Collected trot',2,'Trot before the corner and rebalance',1,7)
    go(-10,6);go(-10,5);turn(-5,5,5,1,1.5);go(5,0);turn(5,5,5,-.5,0);go(10,6)
    mark('H through A to F · Working canter',3,'Ask for the left lead along the track',1,0,-1)
    go(10,54);mark('F to M · Extended trot',2,'Lengthen with E and shorten just before M',2,6)
   }
   if(id==='special'){
    go(10,55);turn(5,55,5,0,.5);go(-5,60);turn(-5,55,5,.5,1);go(-10,54)
    mark('C · Collected trot',2,'Rebalance before the passage',2,7)
    go(-10,30);mark('H to E · Passage',2,'Maintain the cadence with Space',2,2)
    mark('E · Piaffe',2,'Hold Space, stay straight for six seconds',2,1)
    go(-10,18);mark('E to V · Passage',2,'Ease forward without losing the diagonal beat',1,2)
    go(-10,5);turn(-5,5,5,1,1.5);go(5,0);turn(5,5,5,-.5,0);go(10,18)
    mark('V through A to P · Collected canter',3,'Prepare for the left turn with Shift',2,7,-1)
    go(10,54);mark('P to M · Uphill canter',3,'Come forward with E before settling at M',1,6)
   }
  }
 }
 go(10,55);mark(advanced?'M · Free walk':'B to M · Walk',1,'Show clear four-beat footfalls')
 turn(5,55,5,0,.5);go(-5,60);turn(-5,55,5,.5,1);go(-10,34)
 mark('C to E · Trot',2,'Make the upward transition on the short side')
 turn(-6,34,4,1,1.5);go(6,30);turn(6,26,4,.5,0);go(10,6)
 mark('E to B · Across X',2,'Turn left, then right towards F')
 go(10,5);turn(5,5,5,0,-.5);turn(5,5,5,-.5,-1);go(0,30)
 mark('A to X · Finish line',2,'Prepare to halt at X')
 mark('X · Final salute',0,'Halt for 3 s, then press Space',2)
 return m
}
export type Mark={name:string,mark:number,coef:number,reason:string,tick:number,metrics:number[]}
export const pct=(scores:Mark[])=>scores.reduce((p,m)=>p+m.mark*m.coef,0)*10/Math.max(1,scores.reduce((p,m)=>p+m.coef,0))
export function scoreMark(m:Movement,values:number[],tick:number,miss=false,music=false){
 let weights=music?[.24,.22,.19,.13,.08,.14]:[.30,.25,.20,.15,.10]
 const diagnostics=['Straighten the line','Restore the rhythm','Prepare the requested aid','Rebalance earlier','Time the transition','Listen for the phrase']
 const result=weights.reduce((sum,w,i)=>sum+w*values[i],0)
 let worst=0;weights.forEach((w,i)=>{if(w*(1-values[i])>weights[worst]*(1-values[worst]))worst=i})
 return {name:m.name,coef:m.coef,tick,metrics:values,mark:miss?0:Math.min(result*10,values[1]<.44?4:values[2]<.22?5:10),
 reason:miss?'Omitted':result>.93?'Even and accurate':diagnostics[worst]}
}
export const stationary=(m:Movement)=>m.path.length===1
export const works=(m:Movement)=>m.path.length>1?length(m.path):0
