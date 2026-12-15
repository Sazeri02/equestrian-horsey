import {masters,type Plan} from './masters'

// Each row of fence stations lies on a separate tangent in riding order.
// Keep IDs independent of Masters so saved replays retain their old gates.
const tracks:[string,string,...Plan][]=[
 ['Attica Marathon','Jump five efforts before turning left. Use the open centre to make time, then settle for two trebles on the last line.',
  [[20,37,9,1],[-4,-39,11,-1],[-26,12,9,-1],[-1,-32,9,-1],[-18,38,10,1],[-25,-20,9,1],[13,21,10,1],[-26,-28,10,-1],[27,34,13,-1]],
  [[17,27,38,55,72],[14,23,48],[24],[40],[55],[11],[30],[18],[22],[12,21,30,48,58,68]]],
 ['Kaiserpark Run','Start with two short gaps of 9 m. Make time between the doubles, then come back for another short treble on the last line.',
  [[26,32,11,1],[-16,-39,10,-1],[-6,13,9,-1],[17,-36,12,1],[8,38,11,1],[-21,-25,10,-1],[26,38,11,-1],[4,-7,13,-1],[-25,36,11,1]],
  [[16,25,34,51,63],[11,21,64],[12],[],[11,22,52,61],[11],[55],[17],[],[11,20,29,45,67]]],
 ['Foothills Cup','Ride five left turns before changing rein. The middle treble opens from 9 m to 12 m. Save room for six efforts on the last line.',
  [[21,40,11,1],[-17,-24,10,1],[25,11,11,1],[-24,29,11,1],[-9,-40,12,1],[-11,38,9,-1],[5,-18,13,1],[28,40,13,-1]],
  [[19,31,74],[55],[20,44],[21,41],[12,21,33],[54,64],[],[16,28],[12,22,40,49,58,73]]],
 ['Liffey Chase','Use the opening singles to build speed. After two left turns, keep the horse balanced through seven right turns and three trebles.',
  [[26,37,10,1],[-26,-27,13,1],[-9,32,13,-1],[15,-26,9,-1],[-9,33,13,-1],[28,-9,11,-1],[-12,39,10,-1],[28,10,12,-1],[-27,-30,11,-1]],
  [[16],[30,63],[13],[17,26,35],[18,29],[21,31,41],[15,25,47],[30],[12,29,49],[20,32,42,57]]],
 ['Seven Hills','Two trebles open the round. Look for the 50 m run between the next two fences. Finish over an even treble and a single.',
  [[-24,38,12,-1],[15,-22,10,-1],[19,37,12,1],[-12,-24,13,-1],[-13,39,13,1],[17,-39,10,-1],[-18,-5,9,-1],[27,15,13,-1]],
  [[16,25,35,53,63,72],[11,61],[29,39],[12],[12,43],[11,34,61],[11,29,38],[],[12,23,34,49]]],
 ['Seine Crossing','Hold the left bend through the opening doubles. After the only right turn, clear the last double and accelerate along the 50 m run.',
  [[22,32,9,1],[11,-39,10,1],[-20,23,10,1],[10,-35,11,1],[-24,4,9,1],[28,8,13,1],[-25,15,10,1],[-22,-40,11,-1]],
  [[19,30,52,61],[19,30,59],[43,54],[14,34,44,54],[40],[38],[11,28],[26,38],[12,23,73]]],
 ['Harbour Circuit','Open with an even treble. The next treble stretches from 9 m to 12 m. The final one shortens from 10 m to 9 m.',
  [[-25,37,9,-1],[-3,-8,9,-1],[-23,40,10,-1],[28,22,10,-1],[-27,28,13,1],[3,-38,11,1],[24,17,10,-1],[-8,-23,13,-1],[20,33,12,-1]],
  [[18,29,40],[21,39],[16,25,37],[11,21,39],[17],[25,34],[12,36],[14],[24],[35,45,54]]],
 ['Falcon Trophy','Ride forward through the first treble. Recover after the long middle run and finish over two trebles with decreasing gaps.',
  [[-26,30,11,-1],[-18,-27,10,1],[-27,31,10,-1],[7,-34,11,-1],[14,36,11,-1],[-5,-11,13,-1],[11,39,10,-1],[27,-38,10,1]],
  [[17,27,39,57],[14,39],[36],[],[17,49,58],[36],[13,35],[41,53],[13,24,33,49,61,72]]],
 ['Lac Léman','Use the open middle of the course to gain time. The two closing trebles each finish with a short 9 m gap.',
  [[23,31,12,1],[14,-38,12,-1],[-16,4,9,-1],[20,38,9,-1],[-11,-14,10,1],[28,33,12,-1],[-2,-37,13,1],[-17,13,10,1],[-27,-38,11,-1]],
  [[18,28,39,56],[18,36,48],[11,33],[22,33],[46],[23],[16,41],[12],[],[14,25,34,51,63,72]]],
 ['Hyde Park Chase','Ride the first five turns to the left. Change rein for the even treble and use the 36 m run to the last fence.',
  [[23,33,12,1],[-5,-37,10,1],[-13,36,9,1],[-19,-33,12,1],[8,16,12,1],[-27,-17,10,-1],[17,36,10,-1],[-28,16,10,1]],
  [[16,28,38,54,65],[20,48,58],[],[20,52],[11,34,45],[11,21,31],[25,36],[33],[11,47]]],
]

export const challenges=tracks.map(([name,question,turns,rows],i)=>masters([turns,rows],i,name,question,true))
