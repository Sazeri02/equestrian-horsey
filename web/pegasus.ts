import * as T from 'three'
import {box,group,mesh} from './mesh'

// A cut-metal wing on a stepped plinth. The horse's weight rests on the
// near hind foot. Layered flight feathers point back toward the standard.
export function pegasus(wing:T.Group,height:number,low:boolean){
 const bronze=0x34281f,edge=0xca8b36,light=0xffda80,patina=0x1e383d,deep=0x101f29
 box(wing,deep,.67,.073,0,.968,.146,.606)
 box(wing,edge,.67,.16,0,.946,.041,.556)
 box(wing,patina,.67,.211,0,.906,.072,.489)
 const art=group(wing,.228,.233,0)
 art.scale.set(.929,(height-.26)/1.45,1)
 function plate(path:T.Shape,color:number,z:number,depth:number,bevel=0){
  const geo=new T.ExtrudeGeometry(path,{steps:1,depth,curveSegments:low?3:6,bevelEnabled:!!bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1})
  mesh(art,geo,color,0,0,z-depth/2)
 }
 // Separate far limbs leave open air between knees and hocks.
 const hind=new T.Shape()
 hind.moveTo(.43,.64)
 hind.bezierCurveTo(.25,.61,.24,.45,.24,.37)
 hind.lineTo(.08,.312);hind.lineTo(.055,.267);hind.lineTo(.14,.254)
 hind.lineTo(.165,.289);hind.lineTo(.319,.311)
 hind.bezierCurveTo(.327,.417,.506,.422,.536,.586)
 hind.closePath()
 plate(hind,bronze,0,.052)
 const fore=new T.Shape()
 fore.moveTo(.62,.87)
 fore.bezierCurveTo(.71,.83,.86,.854,.895,.807)
 fore.lineTo(.948,.623);fore.lineTo(.992,.597);fore.lineTo(.977,.533)
 fore.lineTo(.91,.573);fore.lineTo(.896,.625);fore.lineTo(.84,.744)
 fore.bezierCurveTo(.74,.729,.647,.663,.585,.738)
 fore.closePath()
 plate(fore,bronze,0,.052)
 const outline=new T.Shape()
 outline.moveTo(.285,0)
 outline.lineTo(.31,.064);outline.lineTo(.343,.088);outline.lineTo(.382,.292)
 outline.bezierCurveTo(.286,.435,.205,.528,.299,.677)
 outline.bezierCurveTo(.201,.691,.158,.627,.161,.533)
 outline.quadraticCurveTo(.167,.414,.054,.374)
 outline.quadraticCurveTo(.098,.44,.081,.523)
 outline.quadraticCurveTo(.045,.47,.009,.469)
 outline.bezierCurveTo(.112,.59,.037,.861,.351,.756)
 outline.bezierCurveTo(.466,.834,.459,.981,.54,1.137)
 outline.quadraticCurveTo(.49,1.111,.407,1.124)
 outline.quadraticCurveTo(.539,1.167,.615,1.28)
 outline.lineTo(.521,1.258)
 outline.quadraticCurveTo(.662,1.39,.769,1.341)
 outline.lineTo(.805,1.429);outline.lineTo(.829,1.344)
 outline.lineTo(.882,1.394);outline.lineTo(.87,1.29)
 outline.quadraticCurveTo(.896,1.24,.908,1.178)
 outline.lineTo(.989,1.062);outline.lineTo(.98,1.012)
 outline.lineTo(.918,.987);outline.lineTo(.874,1.034)
 outline.quadraticCurveTo(.791,1.053,.767,1.113)
 outline.bezierCurveTo(.717,1.09,.79,.987,.738,.875)
 outline.bezierCurveTo(.711,.812,.66,.799,.625,.779)
 outline.quadraticCurveTo(.769,.772,.809,.683)
 outline.lineTo(.77,.515);outline.lineTo(.782,.472);outline.lineTo(.729,.422)
 outline.lineTo(.703,.494);outline.lineTo(.721,.526);outline.lineTo(.74,.641)
 outline.quadraticCurveTo(.666,.638,.606,.675)
 outline.bezierCurveTo(.6,.562,.536,.552,.506,.496)
 outline.quadraticCurveTo(.513,.375,.444,.292)
 outline.lineTo(.396,.091);outline.lineTo(.421,.055);outline.lineTo(.444,0)
 outline.closePath()
 plate(outline,deep,0,.083,low?0:.006)
 // Mirror the inlay through the plate. Both course directions show a
 // finished face, even where a return line passes behind the fence.
 for(const face of [-1,1]){
  const eye=new T.Shape()
  eye.absellipse(.839,1.236,.019,.013,0,2*Math.PI,false,.27)
  plate(eye,light,.057*face,.021)
  const flank=new T.Shape()
  flank.moveTo(.319,.451)
  flank.bezierCurveTo(.22,.609,.374,.787,.494,.671)
  flank.quadraticCurveTo(.308,.719,.319,.451)
  plate(flank,edge,.052*face,.013)
  const crest=new T.Shape()
  crest.moveTo(.545,1.066)
  crest.bezierCurveTo(.601,1.27,.719,1.38,.798,1.271)
  crest.quadraticCurveTo(.685,1.327,.545,1.066)
  plate(crest,light,.052*face,.013)
  for(let i=0;i<5;i++){
   const feather=new T.Shape()
   const u=.025+i*.05,v=1.336-.12*i
   feather.moveTo(.648-.016*i,.85-.027*i)
   feather.bezierCurveTo(.523,.96-.056*i,.305,1.01-.075*i,u,v)
   feather.bezierCurveTo(u+.059,v-.22,.32,.896-.068*i,.536,.796-.028*i)
   feather.closePath()
   plate(feather,[light,edge,0xeab966,edge,light][i],(.068+.019*i)*face,.016)
  }
 }
}
