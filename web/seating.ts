import {rand} from './mesh'

// Each bay keeps its original session attendance. Rows share a few centres
// of attraction and gaps. Small groups sit next to one another, with some
// gaps between individuals. Choose positions independently of clothing.
export function reservation(rows:number,cols:number,count:number,seed:number){
 if(count<0||count>rows*cols)throw new RangeError('Invalid number of occupied seats')
 const next=rand(75829+seed*3623),places=[] as {row:number,col:number,score:number}[]
 const pockets=Array.from({length:5},(_,i)=>({
  x:1+next()*(cols-3),y:next()*(rows-1),
  w:2.2+next()*3,h:1.65+next()*2.6,weight:i<2?1:-1
 }))
 for(let row=0;row<rows;row++){
  let shared=0,left=0
  for(let col=0;col<cols;col++){
   if(left--<=0){shared=next()-.5;left=Math.floor(next()*3.45)}
   let score=.46*shared+.21*(next()-.5)
   for(const p of pockets){
    const fx=(col-p.x)/p.w,fy=(row-p.y)/p.h
    score+=p.weight*.39*Math.exp(-fx*fx-fy*fy)
   }
   places.push({row,col,score})
  }
 }
 return places.sort((a,b)=>b.score-a.score).slice(0,count)
  .sort((a,b)=>a.row-b.row||a.col-b.col)
}

// Leave four places free at the centre for stairs up to the booth.
export function tierSeat(x:number,col:number,booth:boolean){
 if(booth)return x+(col<6?col-7.5:col-3.5)*.614
 return x-4.6+col*.614
}
