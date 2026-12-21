// Single competition instance. The caller owns the input and reads a bounded event batch each tick.
#include <array>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <cstddef>
#include <algorithm>
#ifdef __EMSCRIPTEN__
#define ABI extern "C" __attribute__((used,visibility("default")))
#else
#define ABI extern "C"
#endif
using std::max;using std::min;
constexpr float dt=1.f/120.f,pi=3.141592654f;
float clamp(float x,float a=0,float b=1){return min(b,max(a,x));}
float ease(float a,float b,float x){float t=clamp((x-a)/(b-a));return t*t*(3-2*t);}
float follow(float v,float target,float rate){return v+clamp(target-v,-rate*dt,rate*dt);}
float wave(float x){return sinf(x*pi);}
struct Gate{float u,v,dx,dv,width,h,depth,kind,number,part,alt,style;}; // 0 gate 1 pole 2 open water 3 timber 4 bank 5 brush 6 ditch
struct Event{float tick,type,index,value,limb,plane,u,v;};
struct Input{float tick,steer,pace,stride,collection,lateral;uint32_t actions,assist;float specialty;};
struct Foot{float x,y,z,flex;};
struct State{
 float tick,u,v,yaw,speed,target,gait,phase,lead,stride,rate,balance,fatigue,collect,steer,mask; //0
 float height,lift,pitch,air,focus,dist,offset,request,next,start,elapsed,penalty,refusals,status,efforts,limit; //16
 float turn,ground,roll,reach,prep,pace,tempo,lat,mode,change,launch,flight,danger,spec,effort,alt; //32
 Foot foot[4]; //48
 float rails[64]; // instant of unseating, signed by front or back
};
struct World {
 State s; float anchor[4][2], endTick,release,wait,touched,waiting,courseHash;
 int active,chosen,signal,hit,backing,refTarget,combo,wasGait;
 float planeMask,stopRate,tempoBias,landing;
 Foot launchFoot[4],arrivalFoot[4],splice[4];
 int bridge[4],span[4],early,wasLead,wasBacking;
 float oldU,oldV,oldYaw,oldGround;
 float residualHeight,residualPitch,residualStart;
 int wasAir,revision;
 float hindShift;
 float flightBase,flightRise;
};
static_assert(sizeof(State)==128*4&&sizeof(Input)==36&&sizeof(Gate)==48&&sizeof(Event)==32);
static World world,copybuf;static State& s=world.s;static Gate gates[64],loadbuf[64];static int n;
static Event events[24];static int count;static Input input;
static float settings[16]; // start u v yaw gait, mode, time, horse, starting fitness, hash, physics revision (0 defaults to current)
void emit(int type,int id=-1,float value=0,int foot=-1,int plane=-1,float u=0,float v=0){
 if(count<24)events[count++]={s.tick,(float)type,(float)id,value,(float)foot,(float)plane,u,v};
}
float terrain(float x,float y){return s.mode==2?2.7f*sinf(x*.016f)*cosf(y*.011f)+1.9f*sinf(y*.022f)+.43f*sinf((x+y)*.045f):0;}
float along(Gate g,float u,float v){return (u-g.u)*g.dx+(v-g.v)*g.dv;}
float across(Gate g,float u,float v){return (u-g.u)*g.dv-(v-g.v)*g.dx;}
float cross(Gate g,float u,float v,float a,float b){
 float d=along(g,u,v),e=along(g,a,b);
 if(d>=0||e<0||d==e)return -1;
 float t=d/(d-e);return fabsf(across(g,u+t*(a-u),v+t*(b-v)))<=g.width*.5f?t:-1;
}
float official(float seconds){return roundf(seconds*100)/100;}
float overtime(float t,float allowed,int mode){
 float excess=max(0.f,official(t)-allowed);
 return mode==2?.4f*ceilf(excess):ceilf(excess/(mode==3?1:4));
}
void end(int code,float when){
 s.status=code;world.endTick=when;
 s.elapsed=s.start<0?0:(when-s.start)*dt;
 float fault=overtime(s.elapsed,s.limit,(int)s.mode);
 if(fault){s.penalty+=fault;emit(10,-1,fault);}
 emit(code==1?9:11,s.next,s.penalty);
}
void fault(int i,int kind,float amount,int foot=-1,int plane=-1){
 s.penalty+=amount;emit(kind,i,amount,foot,plane);
}
void refuse(int i){
 if(world.wait>0)return;
 world.wait=1.1f;s.target=0;s.request=0;world.backing=0;world.combo=0;
 world.stopRate=clamp(s.speed*s.speed/(2.f*max(.46f,s.dist-1.36f)),4.8f,22.f);
 int nth=++s.refusals;
 fault(i,7,s.mode==2?(nth==1?20:40):4);
 if(gates[i].part>=2){
   while(s.next>1&&gates[int(s.next)].part>=2)s.next--;
   for(int j=s.next;j<=i;j++)s.rails[j]=0;
 }
 if(nth>=(s.mode==2?3:2))end(2,s.tick);
}
float beat(int gait,int leg,bool right){
 if(!right)leg=(leg+2)%4;
 static const float phases[][4]={{0,0,0,0},{0,.25,.5,.75},{0,.5,.5,0},{0,.235,.235,.48},{0,.38,.19,.575}};
 return phases[gait][leg];
}
// The outside hind starts recovering first. The same tangent is used
// on either side of the end of the flight clock, in metres per second.
float returnSpeed(float side){return side*s.lead<0?3.65f:1.35f;}
// A requested field effort can shorten the last hind swing or prolong
// support. The planted foot still uses the original anchor and reach limit.
// Taper on very late requests and fade out near the half-cycle boundary,
// where a change of stride count would otherwise reverse the correction.
bool extendedStride(){
 return world.revision>=15&&(s.mode==0||s.mode==3)&&s.gait>=3;
}
bool arenaGather(){
 return world.revision>=14&&(s.mode==0||s.mode==3)&&(s.gait==3||extendedStride());
}
// Carry the diagonal into two separate contacts as the stride opens.
// Keep the competition clock, cadence and obstacle decisions independent.
float separation(){
 return extendedStride()?ease(7.1f,7.86f,s.speed):0;
}
float hindGather(){
 const bool arena=arenaGather();
 if((!arena&&(world.revision<12||s.mode!=2||input.assist!=2||s.gait!=4))||
    s.air>=0||s.focus<=0||(world.revision<13&&s.request<=0)||s.speed<.1f)return 0;
 const Gate &g=gates[int(s.focus)];
 const float align=sinf(s.yaw)*g.dx+cosf(s.yaw)*g.dv;
 if(align<=.775f)return 0;
 const float duration=(g.kind==2||g.kind==6)?.87f+.03f*g.depth:.79f+.208f*(g.h-.8f)+.041f*g.depth;
 const float take=max(1.66f,s.speed*duration*.496f-g.depth*.5f/align);
 const float cycles=(s.dist-take)/max(.1f,s.stride);
 const float predicted=s.phase+cycles;
 if(arena){
  // Estimate the last stride at the requested pace. Integrate the distance
  // gained or lost during the speed ramp before predicting hind contact.
  const float mult=settings[6]==1?1.074f:settings[6]==2?.943f:1.f;
  const float pace=clamp(input.stride+input.pace,-1,1);
  const float collect=clamp(input.collection);
  const float cruise=6.f*mult*(1+.22f*pace-.215f*collect);
  const float delta=cruise-s.speed;
  const float gap=.5f*delta*fabsf(delta)*mult/(delta>0?3.75f:4.7f);
  const bool opening=world.revision>=15&&cruise>=7.7f;
  const float rate=(s.gait==4||opening?1.865f:1.667f)*(1+.066f*pace-.084f*collect)*(1+s.tempo);
  const float rest=(s.dist+gap+g.depth*.5f/align-cruise*duration*.496f)*rate/cruise;
  const float estimate=predicted+(rest-cycles)*ease(.23f,.86f,cycles);
  // Prefer the same support window while the hind pair is gathering.
  // At gallop the hind strikes are .19 cycles apart, with .22
  // cycles of support per foot. Allow more time for the shorter duty.
  const float blend=separation();
  const float middle=.235f-0.047f*blend;
  const float error=middle-estimate+floorf(estimate+(.265f+0.047f*blend)+world.hindShift);
  const float shift=error-clamp(error,-.166f+0.081f*blend,.162f-0.077f*blend);
  const float extra=extendedStride()?.24f*ease(6.8f,7.5f,s.speed):0;
  // Allow the advancing hind another fraction of a cycle on a late
  // acceleration. Keep the previous limit for collection and old rides.
  const float advance=opening?.485f:.47f;
  return clamp(shift,-.47f,advance)*ease(1.96f+extra,.18f,cycles);
 }
 const float error=.22f-predicted+floorf(predicted+.28f);
 if(world.revision>=13){
  // Shorten or lengthen the final swing while the horse can still
  // move the landing point. The rider alone decides whether to jump.
  const float weight=ease(.48f,.407f,fabsf(error));
  const float shift=error-clamp(error,-.112f,.154f);
  return clamp(shift,-.106f,.204f)*weight*ease(1.33f,.085f,cycles);
 }
 const float weight=ease(.095f,.19f,fabsf(error))*ease(.48f,.32f,fabsf(error));
 const float blend=ease(.55f,.035f,cycles)*ease(1.02f,.81f,s.request);
 return clamp(error,-.058f,.058f)*weight*blend;
}
void feet(){
 const bool stretch=extendedStride()&&s.air<0;
 const bool transfer=stretch&&world.wasGait>=3;
 const float openStride=separation();
 float gather=hindGather();
 if(world.revision>=13){
  // Limit phase velocity if the projected footfall moves across the
  // stride boundary. The snapshot includes this filter for reverse seeks.
  if(s.air>=0||(s.gait!=4&&!arenaGather()))world.hindShift=0;
  const float gain=extendedStride()?.27f*ease(6.8f,7.5f,s.speed):0;
  world.hindShift=follow(world.hindShift,gather,arenaGather()?.65f+gain:.36f);
  gather=world.hindShift;
 }
 float dx=sinf(s.yaw),dz=cosf(s.yaw);
 int prev=int(s.mask);s.mask=0;
 int gait=int(s.gait);
 float duty=std::array<float,5>{1,.63,.404,.295,.22}[gait];
 float amp=std::array<float,5>{0,.115,.204,.25,.314}[gait];
 if(s.spec==1||s.spec==2){amp=.31f;duty=.42;}
 if(stretch){
  duty=.295f-.075f*openStride;
  amp=.25f+.064f*openStride;
 }
 if(world.backing){amp=.1f;duty=.65f;}
 for(int i=0;i<4;i++){
  auto &f=s.foot[i];bool fore=i%2;float side=i<2?-1:1;
  float q=s.phase-beat(world.backing?2:gait,i,gait==1||s.lead>0);
  if(stretch){
   const float from=beat(3,i,s.lead>0);
   q=s.phase-(from+(beat(4,i,s.lead>0)-from)*openStride);
  }
  if(!fore)q+=gather;
  if(q<0)q+=1;
  if(q>=1)q-=1;
  float home=fore?.699f:-.71f, z=side*.167f;
  // Shift the hind support behind the pelvis. Use the same target for
  // swing, touchdown, the world anchor and footfall events. The flight
  // join starts from the actual departure and keeps its existing arc.
  if(!fore&&s.air<0){
   if(world.revision>=19)home-=.095f;
   else if(world.revision==18)home-=.05f;
  }
  float reach=clamp(s.speed/max(.4f,s.rate)*duty,.0,1.21f);
  if(world.backing)reach=-.545f;
  if(s.spec==3)reach*=fore?1.75f:.23f;
  float x=home+reach*(.5f-clamp(q/duty)),y=0,flex=0;
  bool stance=q<duty;
  float curve=clamp((s.turn*home+s.lat)*duty/(2*max(.7f,s.rate)),-.124f,.124f);
  z+=curve*(stance?1.f:2*ease(0,1,(q-duty)/(1-duty))-1);
  if(!stance){
   float t=(q-duty)/(1-duty);
   x=home+reach*(-.5f+ease(.05,.85,t)-.12f*wave(2*t));
   y=amp*wave(t)*(.95f+.15f*wave(2*t));
   flex=(fore?1.1f:.72f)*wave(t)*ease(.99,.35,t);
  }
  if(s.spec==4||fabsf(s.spec)==5){
   float sweep=s.lat*(fore?.067f:.044f);
   z+=sweep*wave(q*2+.35f);
   if(s.spec==4&&fore)z+=sweep*.53f;
  }
  if(s.air>=0){
   float p=s.air+side*s.lead*.014f;
   float k=fore?ease(0,.275,p)*ease(.9,.54,p):ease(.14,.535,p)*ease(.995,.71,p);
   float wide=gates[world.active].kind==2;
   float reachOut=fore?ease(.5,.88,p):ease(0,.35,p);
   float delta=fore?(.38f-.72f*k+.44f*reachOut):(-.595f*reachOut+.47f*ease(.57,.91,p));
   x=home+delta;
   float toe=fore?.77f:(.31f+.43f*ease(.41f,.65f,p));
   float height=clamp(gates[world.active].h-.92f,0,.75);
   float drop=fore?0:world.touched;
   y=(toe+.47f*height-drop-.25f*wide)*k;
   y=max(.0f,s.lift+y-(fore?(side*s.lead>0?.046f:.287f)*ease(.76,1,p):.39f*ease(.235,0,p)));
   flex=k*(fore?1.94f:.84f);
   // Preserve the actual approach pose at commitment. The first forefoot opens
   // before the second. A bank has a more deliberate forelimb extension.
   float join=ease(0.f,fore?.195f:.235f,s.air);
   Foot first=world.launchFoot[i];
   float departure=first.x-s.launch*s.air*s.flight;
   if(world.revision>=6&&!fore){
    // The trailing hind can already be behind the pelvis at commitment.
    // Release that anchor before running out of reach. Ease the hoof
    // backwards towards the common airborne trajectory after breakover.
    float lag=max(0.f,-departure-1.06f);
    // Hold this delay fixed for the entire jump. Recomputing it as
    // the hoof travelled back caused an abrupt second lift at gallop.
    // Measure stride phase relative to the standing leg. A change to
    // the neutral stance must not advance breakover on a loaded shoe.
    const float phaseX=first.x+(world.revision>=19?.045f:0.f);
    const float trailing=ease(-.31f,-1.f,phaseX);
    departure+=lag*lag/(.10f+lag);
    if(world.revision>=7){
     // Preserve any pre-existing excursion at release. Let only the
     // additional backward travel meet the limit on the first frame.
     const float excess=max(0.f,-first.x-1.06f);
     departure-=excess*excess/(.10f+excess)*ease(.125f,0.f,s.air);
    }
    join=ease(0.f,.235f-.072f*trailing,s.air);
    float opening=ease(.052f-.05f*trailing,.225f-.129f*trailing,s.air);
    y=max(y,s.lift*opening*ease(.385f,.195f,s.air));
   }
   // Keep the anchor and its original release for a loaded front foot.
   if(fore&&world.revision>=11&&s.air<.29f&&first.y>.001f){
    // Carry the forefoot forward from breakover. The old blend let the
    // shoulder run away from the hoof and eased the knee twice, first
    // into the airborne curve and again into the departure pose.
    float age=s.air*s.flight;
    float release=ease(0.f,.105f,s.air);
    float close=ease(.148f,.29f,s.air);
    float arc=ease(0.f,.257f,s.air);
    float advance=first.x-s.launch*age*.14f*(1-release);
    float folded=home-.34f;
    float scoop=advance+(folded-advance)*arc+.04f*wave(arc);
    float rise=first.y*(1-arc)+s.lift*(.93f+.07f*release)+(.77f+.47f*height-.25f*wide)*arc;
    float curl=first.flex+(1.94f-first.flex)*ease(0.f,.25f,s.air);
    departure=scoop;first.y=rise;first.flex=curl;
    join=close;
   }
   x=departure+(x-departure)*join;
   y=max(0.f,first.y*(1-join)+y*join);
   flex=first.flex+(flex-first.flex)*join;
   if(gates[world.active].kind==4&&fore)x+=.13f*ease(.56f,.83f,p);
   if(fore){
    // The trailing foreleg opens first. It takes support while the leading
    // forefoot is still reaching beyond it, then the second foot accepts load.
    const float leadSide=side*s.lead;
    float extend=ease(.56f,.86f,s.air);
    x+=extend*(-.136f+.121f*leadSide);
    z+=.023f*side*k;
    if(leadSide>0){
     // Start retracting the leading forefoot as the first limb loads.
     if(world.revision>=6)x-=.225f*ease(.795f,1.f,s.air);
     y+=extend*(.24f*ease(1.f,.82f,s.air)+.087f*ease(1.f,.984f,s.air));
     flex+=.26f*extend*ease(.97f,.75f,s.air);
    }else{
     y=max(0.f,y-.041f*extend);
    }
   }else{
    y+=.107f*ease(.78f,1.f,p);
    if(world.revision>=8&&gates[world.active].kind==1){
     // Keep the hind pair folded on descent. On a square approach the
     // cannon and pastern travel back as the forelegs open. A short,
     // unbalanced push loses this extension as well as toe clearance.
     // These are the actual foot coordinates tested against both rails.
     const float drive=ease(.275f,.022f,world.touched);
     const float tuck=ease(.555f,.862f,p)*drive;
     const float open=ease(.61f,.933f,p)*drive;
     const float rear=.08f*side*s.lead;
     x+=(-1.55f-.13f*height+rear-x)*open;
     y+=(s.lift+.93f+.23f*height-rear-y)*tuck;
     flex+=(1.23f-.32f*ease(.858f,1.015f,p)-flex)*tuck;
     z+=.037f*side*tuck;
     const float remaining=(1-s.air)*s.flight;
     if(world.revision>=17){
      // Two constant accelerations join at 1/sqrt(2). Their equal
      // magnitudes spread the reversal over the final 107 ms.
      // The shoe enters at rest relative to the open pose, then
      // meets the forward recovery velocity at fore contact.
      const float duration=.107f;
      const float u=clamp(remaining/duration),v=1-u;
      const float k=1.20710678f;
      const float turn=u<.70710678f?u-k*u*u:k*v*v;
      x-=duration*turn*drive*returnSpeed(side);
     }else x-=remaining*ease(.081f,0.f,remaining)*drive*returnSpeed(side);
     if(world.revision>=16){
      // Keep the hock behind the gaskin as the fetlock rises.
      // Trail the shoe while the forehand opens, then rejoin the
      // original descent before the first fore support.
      const float trail=ease(.282f,.666f,p)*ease(.913f,.654f,p)*ease(.181f,.043f,world.touched);
      x-=.356f*trail;
      flex-=.18f*trail;
      if(world.revision>=21){
       // A wider obstacle calls for a longer hind extension. Open
       // behind the pelvis as the withers crest, then lead the
       // recovery with the hock. The toes stay high until the
       // second rail has passed. Reduce both actions on a weak push.
       const float width=ease(0.f,1.25f,gates[world.active].depth);
       const float strength=ease(.203f,.051f,world.touched)*ease(.82f,1.32f,gates[world.active].h);
       const float reach=strength*(.68f+.55f*width);
       const float stretch=reach*ease(.226f,.531f,p)*ease(.912f,.635f,p);
       const float lift=reach*ease(.36f,.627f,p)*ease(.956f,.744f,p);
       x-=.224f*stretch;
       y+=.065f*lift;
       flex+=.155f*stretch;
      }
     }
    }
   }
   stance=y<=.0005f;
  } else if(gait==0&&!world.backing){
   x=home+side*(fore?.033f:-.035f);stance=true;
  }
  if(s.air<0&&world.landing>0&&!fore)stance=false;
  if(s.air<0&&world.landing>0&&!stance){
   Foot end=world.arrivalFoot[i];
   float f=ease(1,0,world.landing);
   x=end.x+(x-end.x)*f;
   // Settle earlier from the previous jump on linked lines.
   const float progress=stretch&&!fore?f+0.2f*ease(6.8f,7.55f,s.speed)*f*(1-f):f;
   y=end.y+(y-end.y)*progress;
   flex=end.flex+(flex-end.flex)*f;
   if(!fore&&world.revision>=8&&world.active>=0&&gates[world.active].kind==1){
    // Match the velocity of the descending foot when the clock moves
    // into recovery. Both the correction and its slope vanish at exit.
    const float left=world.landing,age=(1-left)/5.15f;
    const float drive=ease(.275f,.022f,world.touched);
    y-=4.905f*s.flight*age*left*left*drive;
    z+=(end.z-z)*(1-f);
    // The outside hind starts returning before the inside hind.
    x+=age*left*left*drive*returnSpeed(side);
   }
  }
  const int bit=1<<i;
  const bool planted=prev&bit;
  if(s.tick>0){
   // Transform the actual endpoint into this tick's local basis before
   // reconciling support changes. Record every residual in the replay snapshot.
   const float a=world.oldU+sinf(world.oldYaw)*f.x+cosf(world.oldYaw)*f.z-s.u;
   const float b=world.oldV+cosf(world.oldYaw)*f.x-sinf(world.oldYaw)*f.z-s.v;
   const float oldX=a*dx+b*dz,oldZ=a*dz-b*dx;
   const float oldY=f.y+world.oldGround-terrain(s.u+dx*oldX+dz*oldZ,s.v+dz*oldX-dx*oldZ);
   bool switchGait=(!transfer&&world.wasGait!=gait)||s.lead!=world.wasLead||world.wasBacking!=world.backing;
   if(!stance||switchGait||s.air>=0)world.early&=~bit;
   if(stance&&planted&&s.air<0&&gait&&(oldX<home-.704f||fabsf(oldZ-side*.167f)>.39f))world.early|=bit;
   if(world.early&bit)stance=false;
   if(s.air>=0&&s.air<.02f)world.bridge[i]=0;
   if((s.air<0&&switchGait&&(!planted||!stance))||(planted&&!stance)){
     world.span[i]=world.bridge[i]=s.air>=0?11:switchGait?16:12;
     world.splice[i]={oldX-x,max(0.f,float(oldY))-y,oldZ-z,f.flex-flex};
   }
   if(world.bridge[i]>0){
     int n=--world.bridge[i];
     float w=ease(0,world.span[i],n);
     Foot d=world.splice[i];
     x+=w*d.x;z+=w*d.z;
     y=max(0.f,y+w*d.y);flex=max(0.f,flex+w*d.flex);
     if(n&&s.air<0){
       stance=false;
       y=max(y,.064f*wave(w));
       flex=max(flex,.30f*wave(w));
     }
   }
  }
  if(stretch&&!fore&&!planted&&s.tick>0&&world.wasGait>=3&&s.speed>6.8f){
   // Bound a swing in the body frame before establishing its next anchor.
   const float maxSweep=.095f;
   x=f.x+clamp(x-f.x,-maxSweep,maxSweep);
  }
  if(stance){
   s.mask+=1<<i;
   if(!planted||!s.tick){
     world.anchor[i][0]=s.u+dx*x+dz*z;world.anchor[i][1]=s.v+dz*x-dx*z;
     if((gait||world.backing)&&!(prev&(1<<i)))emit(1,-1,s.speed,i,-1,world.anchor[i][0],world.anchor[i][1]);
   }else{
     float a=world.anchor[i][0]-s.u,b=world.anchor[i][1]-s.v;
     x=a*dx+b*dz;
     z=a*dz-b*dx;
   }
  }
  if(s.mode==2)y+=terrain(s.u+dx*x+dz*z,s.v+dz*x-dx*z)-s.ground;
  f={x,y,z,flex};
 }
 world.wasGait=gait;world.wasLead=s.lead;world.wasBacking=world.backing;
 world.oldU=s.u;world.oldV=s.v;world.oldGround=s.ground;world.oldYaw=s.yaw;
}
ABI int sim_create(){return 4;}
ABI void sim_destroy(){world={};n=0;}
ABI float* sim_config(){return settings;}
ABI Gate* sim_course(){return loadbuf;}
ABI Input* sim_input(){return &input;}
ABI State* sim_get_state(){return &s;}
ABI Event* sim_read_events(){return events;}
// Keep the original checkpoint layout for rides predating the two
// field heights. The public 128-float state is unchanged.
int snapshotBytes(){return world.revision>=20?sizeof(World):offsetof(World,flightBase);}
ABI int sim_snapshot(){copybuf=world;return snapshotBytes();}
ABI World* sim_buffer(){return &copybuf;}
ABI int sim_restore(int bytes){
 if(bytes!=snapshotBytes()||copybuf.revision!=world.revision||copybuf.courseHash!=settings[8]||copybuf.active>=n||copybuf.active< -1||copybuf.s.next>n||copybuf.s.next<1||copybuf.s.gait<0||copybuf.s.gait>4||copybuf.s.air>=0&&copybuf.active<0)return 0;
 for(int i=0;i<128;i++)if(!std::isfinite(((float*)&copybuf.s)[i]))return 0;
 if(world.revision>=20&&(!std::isfinite(copybuf.flightBase)||!std::isfinite(copybuf.flightRise)))return 0;
 world=copybuf;count=0;return 1;
}
ABI int sim_load_course(int len,int version){
 if(len<2||len>64||version!=4)return 0;
 for(int i=0;i<len;i++){
   Gate g=loadbuf[i];
   for(int j=0;j<12;j++)if(!std::isfinite(((float*)&g)[j]))return 0;
   if(fabsf(g.dx*g.dx+g.dv*g.dv-1)>.003||g.width<=0||g.h<0||g.h>2||g.kind<0||g.kind>6)return 0;
 }
 for(float val:settings)if(!std::isfinite(val))return 0;
 constexpr int latest=21;
 if(settings[9]!=0&&(settings[9]<5||settings[9]>latest||settings[9]!=int(settings[9])))return 0;
 if(settings[3]<0||settings[3]>4||settings[4]<0||settings[4]>3)return 0;
 n=len;memcpy(gates,loadbuf,len*sizeof(Gate));world={};input={};count=0;
 world.revision=settings[9]?int(settings[9]):latest;
 s.u=settings[0];s.v=settings[1];s.yaw=settings[2];s.gait=s.target=settings[3];s.mode=settings[4];s.limit=settings[5];s.fatigue=settings[7];world.courseHash=settings[8];
 if(settings[3]==1&&(s.mode==0||s.mode==3)){s.u=gates[0].u;s.v=-74;s.yaw=0;}
 s.speed=std::array<float,5>{0,1.5f,3.3f,6,9.5f}[int(s.gait)];
 s.air=s.focus=-1;s.lead=s.balance=1;s.next=1;s.start=-1;s.dist=999;world.active=-1;s.ground=terrain(s.u,s.v);s.rate=1.67f;
 feet();count=0;return 1;
}
void launch(int index,float distance,float offset,float align){
 Gate &g=gates[index];s.air=0;s.launch=s.speed;s.effort=0;
 s.flight=.79f+.208f*(g.h-.8f)+.041f*g.depth;
 if(g.kind==2||g.kind==6)s.flight=.87f+.03f*g.depth;
 if(s.mode==2)s.flight=max(.78f,s.flight);
 if(s.mode==2&&world.revision>=20){
  // The first step of the effort has already moved in XZ. Measure from
  // the preceding support position, not from one tick into the arc.
  // Speed and heading are locked while the horse is off the ground.
  const float travel=s.launch*s.flight;
  world.flightBase=world.oldGround;
  world.flightRise=terrain(world.oldU+travel*sinf(s.yaw),world.oldV+travel*cosf(s.yaw))-world.flightBase;
 }
 memcpy(world.launchFoot,s.foot,sizeof(s.foot));
 for(auto &f:world.launchFoot)f.y-=terrain(world.oldU+sinf(world.oldYaw)*f.x+cosf(world.oldYaw)*f.z,world.oldV+cosf(world.oldYaw)*f.x-sinf(world.oldYaw)*f.z)-world.oldGround;
 world.active=index;world.hit=0;world.planeMask=0;world.signal=0;
 // Diminished hind flexion with a late request, unbalanced turn, or oblique line.
 world.touched=clamp(1.46f*max(0.f,s.speed*s.flight*.496f-g.depth*.5f/align-distance-.09f)+.96f*max(0.f,.52f-s.request)+.66f*(1-s.balance)+
       .42f*fabsf(offset)/g.width+1.32f*(1-align)+.16f*max(0.f,5.6f-s.speed)+.12f*s.fatigue,0,.78f);
 s.danger=world.touched;
 s.request=0;s.prep=0;emit(3,index,distance);
}
void judgeFoot(int i,Gate g,Foot old,Foot f,int leg,float pu,float pv,float dx,float dz){
 float a=along(g,pu+old.x*dx+old.z*dz,pv+old.x*dz-old.z*dx);
 float b=along(g,s.u+f.x*dx+f.z*dz,s.v+f.x*dz-f.z*dx);
 int nr=g.depth>.01f?2:1;
 for(int j=0;j<nr;j++){
  float plane=j?g.depth:0;
  if(a>=plane||b<plane||a==b)continue;
  float t=(plane-a)/(b-a);float toe=old.y+t*(f.y-old.y);
  float rail=g.h-((!j&&nr>1)?.11f:0.f);
  if(g.kind==2||g.kind==6){
   if(toe<=.01f&&!world.hit){world.hit=1;fault(i,8,g.kind==2?4:20,leg,j);}
  }else if(toe<rail+.046f&&!(int(world.planeMask)&(1<<j))){
   world.planeMask+=(1<<j);emit(5,i,rail+.046f-toe,leg,j);
   if(toe<rail+.015f&&!world.hit){
    world.hit=1;world.backing=0;
    if(g.kind==1){s.rails[i]=s.tick*(j?1:-1);world.release=s.tick+35;world.refTarget=i;world.chosen=leg;world.waiting=j;}
    else if(g.kind!=5&&toe<rail-.18f){emit(14,i);end(5,s.tick);}
   }
  }
 }
}
ABI int sim_step(){
 count=0;
 if(s.status||n==0)return 0;
 if(input.tick!=s.tick+1||input.assist>2||input.actions>255||input.specialty< -5||input.specialty>8||!std::isfinite(input.steer+input.pace+input.stride+input.collection+input.lateral+input.specialty))return -1;
 s.tick++;
 unsigned buttons=input.actions;float dx=sinf(s.yaw),dz=cosf(s.yaw);
 bool xc=s.mode==2,dress=s.mode==1;float skill=settings[6];
 // Plan from the last completed tick without changing the active obstacle,
 // request timing, course judgement, focus, or displayed distance.
 const bool fieldPlan=xc&&world.revision>=9;
 const bool expertField=fieldPlan&&world.revision>=10&&input.assist==2;
 const bool responsive=expertField&&world.revision>=12;
 const float horizon=expertField?48.0f:33.f;
 int plan=int(s.focus);
 float runway=s.dist;
 if(fieldPlan&&s.air<0&&world.wait<=0&&s.speed>4&&s.dist>=10&&s.next<n-1){
  for(int i=int(s.next);i<n-1&&gates[i].number==gates[int(s.next)].number;i++){
   Gate g=gates[i];
   float near=along(g,s.u,s.v);
   if(near>=0||near< -horizon)continue;
   float speed=dx*g.dx+dz*g.dv;
   if(speed<.42f)continue;
   float d=-near/speed;
   if(d>=horizon||d>runway||fabsf(across(g,s.u+dx*d,s.v+dz*d))>g.width*.5f+.43f+(expertField?0.18f:.14f)*max(0.f,d-10))continue;
   plan=i;runway=d;
  }
 }
 s.spec=dress?input.specialty:0;
 if(buttons&1){s.target=min(xc?4.f:3.f,s.target+1);world.backing=0;}
 if(buttons&2)s.target=max(0.f,s.target-1);
 if(buttons&4)s.target=0;
 if(buttons&8)s.request=1.02f;
 if(buttons&16)s.change=1;
 if(buttons&32)s.collect=1;
 world.backing=(buttons&64)&&s.gait==0&&s.target==0;
 world.landing=max(0.f,world.landing-5.15f*dt);
 s.request=max(0.f,s.request-dt);world.wait=max(0.f,world.wait-dt);
 if(s.air<0&&world.wait<=0){
  float mult=skill==1?1.074f:skill==2?.943f:1;
  s.collect=follow(s.collect,clamp(input.collection),1.35f);
  s.pace=follow(s.pace,clamp(input.stride+input.pace,-1,1),1.65f);
  float speed=std::array<float,5>{0,1.5f,3.3f,6,9.5f}[int(s.target)];
  speed*=mult*(1+s.pace*.22f-s.collect*.215f);
  if(s.spec==1)speed=.085f;
  if(s.spec==2)speed=1.72f;
  if(s.spec==3)speed=1.15f;
  s.speed=follow(s.speed,speed,(s.speed>speed?4.7f:3.75f)/mult);
  s.gait=s.speed<.04f?0:s.speed<2.24f?1:s.speed<4.32f?2:s.speed<7.7f?3:4;
  if(s.spec==1||s.spec==2)s.gait=2;
  if(s.spec==3)s.gait=3;
  float wanted=clamp(input.steer,-1,1);
  s.steer=follow(s.steer,wanted,(skill==2?7:5.4f)*(1-.75f*world.landing));
  s.turn=s.steer*min(1.21f,(skill==1?5.2f:5.95f)/max(1.f,s.speed))*ease(.02,.72,s.speed);
  if(s.spec==3)s.turn=s.steer*1.3f;
  s.yaw+=dt*s.turn;
  s.lat=follow(s.lat,dress?clamp(input.lateral,-1,1)*min(1.68f,s.speed*.57f):0,3.4f);
  s.balance=clamp(s.balance+dt*(.2f+.37f*s.collect-.43f*fabsf(s.steer*s.speed/6)-.12f*max(.0f,s.pace)-.1f*s.fatigue),.22f,1);
 }else if(world.wait>0){s.speed=follow(s.speed,0,world.stopRate);s.gait=s.speed>.07?1:0;s.turn=0;}
 dx=sinf(s.yaw);dz=cosf(s.yaw);
 float u=s.u,v=s.v,velocity=world.backing?-.92f:s.speed;
 s.u+=dt*(velocity*dx+s.lat*dz);s.v+=dt*(velocity*dz-s.lat*dx);
 if(!xc){
  float half=dress?10:44;
  bool passage=!dress&&settings[3]==1&&s.start<0&&s.v< -59;
  if(passage)s.u=clamp(s.u,gates[0].u-2.21f,gates[0].u+2.21f);
  s.u=clamp(s.u,-half,half);s.v=clamp(s.v,dress?(fabsf(s.u)<1.4?-7.f:0.f):(passage?-78.f:-59.f),dress?60.f:59.f);
 }
 s.ground=terrain(s.u,s.v);
 s.fatigue=clamp(s.fatigue+dt*(s.speed>7?.0007f:s.speed<3?-.006f:.00023f));
 s.rate=std::array<float,5>{0,.946f,1.38f,1.667f,1.865f}[int(s.gait)]*(1+.066f*s.pace-.084f*s.collect);
 if(s.spec==1||s.spec==2)s.rate=1.05f;
 if(world.backing)s.rate=1.11f;
 // Revisions before 10 keep the old Expert cadence and phase target.
 // In revision 12 prefer the current rhythm more strongly, with room
 // to absorb pace changes on linked lines. Expert adjustment stays below
 // the field assist ceiling. It cannot change the request or takeoff gate.
 float adjust=0;
 if(s.air<0&&plan>0&&runway<(fieldPlan?horizon:18)&&s.gait>=3){
    Gate target=gates[plan];
    if(fieldPlan){
      // Fit a constant-curvature arc tangent to the current heading, ending
      // within the central 40% of the fence. Close to the flags use the
      // measured intersection again, so a late correction stays local.
      float side=clamp(across(target,u+dx*runway,v+dz*runway),-target.width*0.2f,target.width*0.2f);
      float x=target.u+side*target.dv-u,y=target.v-side*target.dx-v;
      float chord=sqrtf(x*x+y*y);
      float sine=clamp(fabsf(x*dz-y*dx)/max(.01f,chord),0,.85f);
      float arc=chord*(sine<.001f?1:asinf(sine)/sine);
      runway+=ease(6,16,runway)*(arc-runway);
    }
    float duration=(target.kind==2||target.kind==6)?.87f+.03f*target.depth:.79f+.208f*(target.h-.8f)+.041f*target.depth;
    float cycles=(runway+target.depth*.5f-s.speed*duration*.496f)*s.rate/max(1.f,s.speed);
    if(expertField&&s.target==4){
     // Integrate the triangular distance deficit while accelerating (or
     // surplus while braking). Fade out this prediction for the last cycle,
     // where present speed is a better guide than the new request.
     float pace=clamp(input.stride+input.pace,-1,1);
     float collect=clamp(input.collection);
     float mult=skill==1?1.074f:skill==2?.943f:1;
     float cruise=9.5f*mult*(1+pace*.22f-collect*.215f);
     float delta=cruise-s.speed;
     float gap=.5f*delta*fabsf(delta)*mult/(delta>0?3.75f:4.7f);
     float rate=1.865f*(1+.066f*pace-.084f*collect);
     float rest=(runway+target.depth*.5f+gap-cruise*duration*.496f)*rate/cruise;
     cycles+=(rest-cycles)*ease(1,3,cycles);
    }
    if(cycles>.19f){
     float budget=responsive?.088f:expertField?0.075f:input.assist==2?.032f:fieldPlan?0.09f:.075f;
     float best=100;
     for(int step=0;step<(expertField?24:fieldPlan?13:8);step++){
      float bias=(step+(responsive?.20f:expertField?0.23f:fieldPlan?0.22f:.18f)-s.phase)/cycles-1;
      float error=fabsf(bias)+(responsive?.20f:expertField?0.12f:.55f)*fabsf(bias-world.tempoBias);
      if(error<best){best=error;adjust=clamp(bias,-budget,budget);}
     }
    }
 }
 world.tempoBias=follow(world.tempoBias,adjust,responsive?.62f:fieldPlan?0.46f:.39f);
 s.tempo=world.tempoBias;s.rate*=1+s.tempo;
 s.stride=s.rate?s.speed/s.rate:0;
 // Preserve the loaded diagonal when moving to a faster gait. The
 // remaining limbs inherit a short swing bridge from their old endpoints.
 if(s.air<0&&world.wasGait!=int(s.gait)){
  const int load=int(s.mask);
  if(s.gait==3&&world.wasGait==2){
    const bool late=s.lead>0?(load&8):(load&2);
    if(load)s.phase=late?.485f:.24f;
  }
  if(s.gait==2&&world.wasGait==3&&load)s.phase=(load&9)?.02f:.52f;
 }
 s.phase+=dt*s.rate;
 if(s.phase>=1){s.phase-=1;if(s.change&&s.air<0){s.lead*=-1;s.change=0;emit(13);}}
 if(s.start<0){
  float t=cross(gates[0],u,v,s.u,s.v);
  if(t>=0){s.start=s.tick-1+t;emit(2,0,s.start);}
 }
 if(s.start>=0)s.elapsed=(s.tick-s.start)*dt;
 if(world.release&&s.tick>=world.release){fault(world.refTarget,6,4,world.chosen,world.waiting);world.release=0;}
 s.focus=-1;s.dist=999;s.offset=0;s.prep=0;
 if(s.air<0&&!dress&&world.wait<=0){
  float best=30,align=1;
  for(int i=1;i<n-1;i++){
   Gate g=gates[i];float near=along(g,s.u,s.v);
   if(fabsf(near)>27)continue;
   float speed=dx*g.dx+dz*g.dv;
   if(speed<-.28&&near>=g.depth&&near<g.depth+1.8f&&fabsf(across(g,s.u,s.v))<g.width*.5f+.28f&&s.speed>.7f){
    emit(15,i);if(s.start>=0)end(3,s.tick);else refuse(i);break;
   }
   if(speed<.42f||near>.05f)continue;
   float d=-near/speed,off=across(g,s.u+dx*d,s.v+dz*d);
   if(d>best||fabsf(off)>g.width*.5f+.43f)continue;
   best=d;s.dist=d;s.focus=i;s.offset=off;align=speed;
  }
  if(s.focus>=0&&!s.status){
   int i=s.focus;Gate g=gates[i];
   float T=(g.kind==2||g.kind==6)?.87f+.03f*g.depth:.79f+.208f*(g.h-.8f)+.041f*g.depth;
   float take=max(1.66f,s.speed*T*.496f-g.depth*.5f/align);
   bool ready=align>.775f&&fabsf(s.offset)<g.width*.5f-.17f&&s.speed>(g.kind==2?5.25f:4.03f);
   if(ready&&(input.assist==0||world.combo==i)&&best<take+3.3f)s.request=.86f;
   if(s.request>0)s.prep=ease(take+2,take,best);
   if(best<=take&&ready&&s.request>0&&best>take-.56f&&s.start>=0)launch(i,best,s.offset,align);
   else if(s.speed>.2f&&best<(s.request>0&&ready?max(1.08f,take-.55f):max(1.76f,take-.13f)))refuse(i);
  }
 }
 float previousHeight=s.height,previousPitch=s.pitch;
 Foot old[4];memcpy(old,s.foot,sizeof(old));
 if(s.air>=0){
  s.air=clamp(s.air+dt/s.flight);
  float t=s.air*s.flight;s.lift=4.905f*t*(s.flight-t);
  if(xc&&world.revision>=20&&s.air<1){
   // Gravity acts in world space. The chord sets the vertical launch
   // velocity to reach the receiving slope in the available time.
   // At the final partial tick, land at the actual ground sample.
   const float chord=world.flightBase+s.air*world.flightRise;
   s.lift=max(0.f,s.lift+(chord-s.ground));
  }
  s.pitch=.296f*wave(2*s.air);
 }else{s.lift=0;s.pitch=.03f*s.prep;}
 float a=s.phase*2*pi;
 s.height=s.lift+(s.air>=0?0:s.gait==0?.005f*sinf(s.tick*.02f):s.gait==1?.024f*sinf(a*2):s.gait==2?-.05f*cosf(a*2-1.8f):-.075f*cosf(a-1.85f))-.037f*s.prep;
 if(s.air<0&&world.landing>0)s.height=s.height*(1-world.landing)-.066f*wave(world.landing);
 // Preserve the pose across gait splices. Ballistic lift remains untouched.
 if(s.air<0&&s.gait>=3)s.pitch+=.044f*sinf(a-1.2f);
 if(s.gait!=world.wasGait||int(s.air>=0)!=world.wasAir){
  world.residualHeight=previousHeight-s.height;
  world.residualPitch=previousPitch-s.pitch;
  world.residualStart=s.tick;
 }
 world.wasAir=(s.air>=0);
 float residual=ease(16,0,s.tick-world.residualStart);
 s.height+=residual*world.residualHeight;
 s.pitch+=residual*world.residualPitch;
 s.roll=-.123f*s.steer*clamp(s.speed/6);s.reach=s.air<0?0:wave(s.air);
 feet();
 if(s.air>=0&&!s.status){
  int i=world.active;Gate g=gates[i];
  for(int j=0;j<4;j++)judgeFoot(i,g,old[j],s.foot[j],j,u,v,dx,dz);
  if(!world.signal&&cross(g,u,v,s.u,s.v)>=0){
   world.signal=1;s.efforts++;s.effort=i;
   if(g.number!=gates[int(s.next)].number||g.part!=gates[int(s.next)].part){emit(15,i);end(3,s.tick);}
   else{
    s.alt=g.alt;emit(4,i,g.alt);s.next++;
    while(s.next<n-1&&gates[int(s.next)].alt)s.next++;
    world.combo=gates[int(s.next)].part>=2?s.next:0;
   }
  }
  if(s.air>=1){
   memcpy(world.arrivalFoot,s.foot,sizeof(s.foot));world.landing=1;
   // Re-enter the leading foreleg contact window for this actual gait.
   // The canter phase falls in gallop suspension and caused a second strike.
   s.air=-1;s.phase=world.revision>=6&&s.gait==4?.575f:.48f;s.balance=clamp(s.balance-.09f);
   s.fatigue=clamp(s.fatigue+.005f);emit(12,i);
   if(!world.signal)refuse(i);
  }
 }
 if(s.start>=0&&!dress&&!s.status){
  float t=cross(gates[n-1],u,v,s.u,s.v);
  if(t>=0&&s.next==n-1)end(1,s.tick-1+t);
  else if(t>=0)emit(16,n-1);
  if(s.elapsed>2*s.limit&&!s.status)end(4,s.tick);
 }
 return count;
}
