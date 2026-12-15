// A struck brass shell. The paired modes beat slowly as the sound
// decays. Higher partials lose energy first and the clapper dies away
// within the first few milliseconds.
export function competitionBell(rate:number,finish:boolean){
 const samples=new Float32Array(Math.ceil(1.65*rate))
 const strike=finish?.89:1
 const modes=[
  // frequency, relative amplitude, e-folding time, splitting
  [482,.35,.252,2.1],[921,1,.213,3.7],[1126,.43,.146,4.3],
  [1378,.18,.175,4.9],[1916,.45,.137,6],[2474,.18,.086,7.4],
  [3066,.121,.067,8],[3830,.083,.046,8.5],[4632,.047,.028,9.6]
 ]
 for(const [hz,amplitude,tau,split] of modes){
  const f=2*Math.PI*hz,g=2*Math.PI*(hz+split)
  const fall=Math.exp(-1/(rate*tau)),tone=hz>1800&&finish?.79:1
  let level=.055*strike*tone*amplitude
  for(let i=0;i<samples.length;i++){
   const t=i/rate
   samples[i]+=level*(.68*Math.sin(f*t)+.32*Math.sin(g*t))
   level*=fall
  }
 }
 let state=finish?819:473,wood=0
 for(let i=0;i<samples.length;i++){
  const age=i/rate
  if(age<.042){
   state=(Math.imul(1664525,state)+1013904223)>>>0
   wood+=.32*(state/2147483648-1-wood)
   samples[i]+=.036*wood*Math.exp(-age/.005)
  }
  samples[i]*=Math.min(1,age/.0016,(samples.length-1-i)/(.025*rate))
 }
 return samples
}
