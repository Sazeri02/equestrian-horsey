import {challenges} from './challenge'
import {finals} from './masters'
import {tour} from './tour'
import {Course,ring,schooling} from './courses'

// Stable order in stored replays. Every stop uses the same 90 × 120 m rideable footprint.
export const stops=[
 {city:'Athens',name:'Markopoulo',scene:'athens',seat:0x62b4ce,trim:0x0865ac,gold:0xffc044,light:'Attica sun',sand:false,description:'Blue terraces, a shaded west stand and a long flag line above the grassy banks.'},
 {city:'Aachen',name:'Hauptstadion',scene:'cable',seat:0x387055,trim:0x174c44,gold:0xd2b366,light:'Summer noon',sand:false,description:'Twin white suspension roofs sweep above emerald seating and a glazed members’ gallery.'},
 {city:'Calgary',name:'Spruce Meadows',scene:'alpine',seat:0x477458,trim:0x862e29,gold:0xe6bd7c,light:'Late sun',sand:false,description:'Timber gables, steep red roofs and a clock tower overlooking the international ring.'},
 {city:'Dublin',name:'RDS Main Arena',scene:'iron',seat:0x396651,trim:0x184d38,gold:0xefb958,light:'Pearl sky',sand:false,description:'Green ironwork, scalloped fascias and a brick clubhouse with tall sash windows.'},
 {city:'Rome',name:'Piazza di Siena',scene:'villa',seat:0xd3b499,trim:0x74313a,gold:0xe1af66,light:'Golden hour',sand:false,description:'Stone arcades and umbrella pines surround a warm ochre villa at sunset.'},
 {city:'Paris',name:'Grand Palais',scene:'glass',seat:0x486966,trim:0x225955,gold:0xd9ac5d,light:'Glass daylight',sand:true,description:'A barrel vault of glass and patinated steel over galleries of pale stone.'},
 {city:'Monaco',name:'Port Hercule',scene:'harbour',seat:0xe7d5cd,trim:0xaf2936,gold:0xf5cb91,light:'Riviera sun',sand:true,description:'White yachts, high masts and terraced hotels beyond the harbour grandstand.'},
 {city:'Doha',name:'Al Shaqab',scene:'crescent',seat:0x914a5c,trim:0x791537,gold:0xd9af64,light:'Blue hour',sand:true,description:'A pearl canopy curls around the ring, with gold ribs and patterned screens under lights.'},
 {city:'Geneva',name:'Palexpo',scene:'hall',seat:0x456491,trim:0x193265,gold:0xe54445,light:'Indoor final',sand:true,description:'An enclosed exhibition hall with overhead light bridges, red banners and stacked suites.'},
 {city:'London',name:'Royal Hospital',scene:'royal',seat:0x495976,trim:0x152853,gold:0xc2a56a,light:'Evening sun',sand:true,description:'Long red-brick wings meet a pedimented portico and a lantern dome at Chelsea.'}
]
export const mounts=[
 ['Thalia','Dark bay'],['Orion','Black'],['Sienna','Chestnut'],
 ['Selene','Dapple grey'],['Mistral','Buckskin'],['Vesper','Seal brown · white socks']
]
export const builds=[
 'Even build with a balanced rise and fall at canter.',
 'Full neck and long quarters. Reaches low late in the stride.',
 'Compact build. Lifts the head early and bends readily.',
 'Broad quarters and deep barrel. Keeps a steady head.',
 'Long, lean build with a sweeping neck at canter.',
 'Broad chest and high croup. Bends deeply into turns.'
]
export const tracks=[...ring,schooling]
export function coursesAt(site:number){
 if(!Number.isInteger(site)||!tour[site])throw Error('Invalid Grand Prix venue')
 return [finals[site],tour[site][1],tour[site][0],challenges[site],...tracks]
}
export function visit(c:Course,site:number,mount:number,sand:boolean,floodlights=false):Course{
 if(!coursesAt(site).includes(c)||!stops[site]||!Number.isInteger(mount)||!mounts[mount]||typeof sand!=='boolean')throw Error('Invalid Grand Prix entry')
 if(typeof floodlights!=='boolean'||(floodlights&&site!==0))throw Error('Invalid Athens lighting option')
 const place=stops[site]
 const circuit={site,mount,sand,...(floodlights?{floodlights:true as const}:{})}
 return {...c,question:floodlights?c.question:c.question.replace(" under floodlights",""),circuit,night:floodlights||['hall','crescent'].includes(place.scene),name:place.city+' · '+c.name}
}
