// Scatter only radiance above display white. The roll-in avoids a visible
// transition on a moving glint. Limit the contribution of isolated shader
// spikes and conserve the original signal on a uniform screen.
export const floor=1.01,roll=.32,limit=12,spread=.043
// Gaussian blur, in four-pixel cells. Pair adjacent taps using the
// texture's linear filter. The weights on both sides sum to unity.
function kernel(){
 const w=Array.from({length:9},(_,i)=>Math.exp(-.5*(i/2.39)**2))
 const total=w[0]+2*w.slice(1).reduce((a,b)=>a+b)
 const taps=[[0,w[0]/total]]
 for(let i=1;i<w.length;i+=2){
  const weight=w[i]+w[i+1]
  const shift=i+w[i+1]/weight
  taps.push([-shift,weight/total],[shift,weight/total])
 }
 return taps
}
export const taps=kernel()
