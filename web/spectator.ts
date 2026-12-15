// Three compatible heads per seated body. Use the seat's existing phase,
// never the distance to the camera or the current animation frame.
const colours=[0x244674,0xede5d3,0xa53729,0x235855,0x56616a,0xead4aa,0xad5133,0x3e4566]
const hair=[0x39231a,0x301d16,0x572c17,0x221913,0xb59158,0x181313,0x766050,0x35251e]
export function headStyle(k:number,variant:number){
 const casual=[0,1,3,5,6].includes(k)
 const cap=variant===0?casual:variant===1?!casual:k===1||k===4||k===6
 const hat=variant===0?(k===5?0x335c94:0xf9f1da):colours[(k+variant*3)%8]
 const glasses=variant===0?[1,3,4,7].includes(k):variant===1?k===2||k===5:k===4||k===7
 const brim=cap&&(variant===0?k===3:variant===1?k===7:k===1)
 return {cap,hat,glasses,brim,hair:hair[(k+variant*5)%8],long:!cap&&(k===2||k===4||variant===2&&k===3),beard:variant===2&&(k===1||k===5||k===7)}
}
export function appearance(phase:number){
 return Math.floor((phase*17.37-Math.floor(phase*17.37))*3)
}
