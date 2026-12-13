#include "../sim/ride.cpp"
#include <cassert>
#include <cstdio>
#define VERIFY(expr) do { if(!(expr)){fprintf(stderr,"Failed at %s:%d — %s\n",__FILE__,__LINE__,#expr);return 1;} } while(0)
int main(){
 VERIFY(sim_create()==4&&sizeof(Input)==36&&sizeof(State)==512);
 Gate line={0,0,0,1,4};
 VERIFY(cross(line,0,-1,0,1)==.5f);
 VERIFY(cross(line,0,-2,0,0)==1);
 VERIFY(cross(line,3,-1,3,1)==-1);
 VERIFY(cross(line,0,1,0,-1)==-1);
 VERIFY(overtime(55,55,0)==0&&overtime(55.01f,55,0)==1);
 VERIFY(overtime(59,55,0)==1&&overtime(59.01f,55,0)==2);
 VERIFY(overtime(601,586,2)==6&&overtime(600,586,2)>5.59f);
 VERIFY(overtime(59.01,55,3)==5);
 settings[1]=-.025f;settings[3]=3;settings[5]=55;
 loadbuf[0]=line;loadbuf[1]={0,22,0,1,4,.9,0,1,1};loadbuf[2]={0,38,0,1,8,0,0,0,2};
 VERIFY(!sim_load_course(65,4));VERIFY(!sim_load_course(3,1));VERIFY(sim_load_course(3,4));
 input.tick=1;VERIFY(sim_step()>0);float start=s.start;VERIFY(fabsf(start-.5f)<.001f);
 s.v=-.025f;input.tick=2;sim_step();VERIFY(s.start==start);
 auto nBytes=sim_snapshot();input.tick=3;sim_step();VERIFY(!sim_restore(nBytes-1));VERIFY(sim_restore(nBytes));VERIFY(s.tick==2);
 // Evaluate the contact schedule in isolation, without carrying a prior gait.
 s.tick=0;
 for(int g=1;g<=4;g++){
  s.gait=g;s.rate=1.55;s.speed=g*1.72;s.air=-1;
  for(int lead:{-1,1}){
   s.lead=lead;
   int changes=0,prev=0;bool airborne=false;
   for(int t=0;t<240;t++){
    s.phase=t/240.f;count=0;feet();int m=s.mask;
    if(g==1)VERIFY(m);
    if(g==2)VERIFY(m==0||m==9||m==6);
    if(m==0)airborne=true;
    if(t>0&&m!=prev)changes++;
    if(g==3&&t==0)VERIFY((lead==1?m&1:m&4));
    prev=m;
   }
   VERIFY(changes>2);if(g>1)VERIFY(airborne);
  }
 }
 VERIFY(sim_load_course(3,4));s.start=0;
 Gate rail=loadbuf[1];Foot a={0,.932f,0,0};
 judgeFoot(1,rail,a,a,0,0,21.99,0,1); // no sweep beyond rail yet
 VERIFY(world.hit==0);
 s.v=22.01f;judgeFoot(1,rail,a,a,0,0,21.99,0,1);VERIFY(!world.hit&&count==1&&events[0].type==5);
 world.planeMask=0;a.y=.88f;judgeFoot(1,rail,a,a,0,0,21.99,0,1);judgeFoot(1,rail,a,a,1,0,21.99,0,1);
 VERIFY(world.hit==1);VERIFY(s.penalty==0&&world.release==35);
 for(int j=1;j<=36;j++){input.tick=j;sim_step();}
 VERIFY(s.penalty==4);
 VERIFY(sim_load_course(3,4));s.start=0;rail.kind=2;rail.depth=2.7f;
 s.v=24.73f;a.y=.6f;judgeFoot(1,rail,a,a,2,0,24.68,0,1);VERIFY(!s.penalty);
 a.y=.0f;judgeFoot(1,rail,a,a,2,0,24.68,0,1);VERIFY(s.penalty==4);
 VERIFY(sim_load_course(3,4));s.start=0;s.v=37.99f;input.tick=1;sim_step();VERIFY(!s.status);
 s.v=23;s.yaw=pi;input.tick=2;sim_step();VERIFY(s.status==3);
 loadbuf[1].part=1;loadbuf[2].part=2;loadbuf[3]={0,58,0,1,5,0,0,0,3};
 VERIFY(sim_load_course(4,4));s.next=2;refuse(2);VERIFY(s.next==1&&s.penalty==4);
 world.wait=0;refuse(1);VERIFY(s.status==2);
 // Ask to change lead immediately before wrap, on a steady circuit.
 // Count actual support edges in each gait rather than counting ticks at rest.
 for(int lead:{1,-1})for(int g:{1,2,3,4}){
  settings[3]=g;settings[4]=2;
  VERIFY(sim_load_course(3,4));s.tick=0;s.lead=lead;
  int onsets[5]={},idx=0;
  for(int t=0;t<=1000;t++){
   s.phase=t==1000?0:t*.001f;int old=s.mask;count=0;feet();
   int edge=int(s.mask)&~old;
   if(t&&edge){VERIFY(idx<4);onsets[idx++]=edge;}
   if(g==1)VERIFY(s.mask);
  }
  if(g==1)VERIFY(idx==4&&onsets[0]==2&&onsets[1]==4&&onsets[2]==8&&onsets[3]==1);
  if(g==2)VERIFY(idx==2&&onsets[0]==(lead>0?6:9)&&onsets[1]==(lead>0?9:6));
  if(g==3)VERIFY(idx==3&&onsets[0]==(lead>0?6:9)&&onsets[1]==(lead>0?8:2)&&onsets[2]==(lead>0?1:4));
  if(g==4)VERIFY(idx==4&&onsets[0]==(lead>0?4:1)&&onsets[1]==(lead>0?2:8)&&onsets[2]==(lead>0?8:2)&&onsets[3]==(lead>0?1:4));
 }
 settings[3]=3;settings[4]=0;
 VERIFY(sim_load_course(3,4));s.phase=.999f;count=0;feet();
 int steps[4]={},changes=0;
 for(int j=1;j<68;j++){
  input.tick=j;input.actions=j==1?16:0;
  sim_step();
  for(int i=0;i<count;i++){
   if(events[i].type==1)steps[int(events[i].limb)]++;
   if(events[i].type==13)changes++;
  }
 }
 VERIFY(changes==1&&s.lead==-1);
 for(int step:steps)VERIFY(step==1);
 // Behind a fence and travelling parallel, with a jump request. No crossing,
 // no refusal, no effort. Then cross the finish before completing the course.
 VERIFY(sim_load_course(3,4));s.start=0;s.yaw=pi/2;s.u=-3;s.v=22.5;
 for(int j=1;j<=120;j++){input.tick=j;input.actions=j==1?8:0;sim_step();}
 VERIFY(s.next==1&&s.refusals==0&&s.efforts==0&&!s.status&&s.air<0);
 s.yaw=0;s.u=0;s.v=37.99f;input.tick=121;sim_step();
 VERIFY(!s.status&&events[count-1].type==16);
 // Jumping number 2 instead of number 1. Reuse that exact physical line
 // for an omitted A at a combination and a correct re-presentation at A.
 loadbuf[1]={-12,8,0,1,4,.85f,0,1,1};
 loadbuf[2]={0,16,0,1,4,.85f,0,1,2};
 loadbuf[3]={0,30,0,1,5,0,0,0,3};
 for(int combo=0;combo<2;combo++){
  if(combo){loadbuf[1].part=1;loadbuf[2].number=1;loadbuf[2].part=2;}
  VERIFY(sim_load_course(4,4));
  int wrong=0;
  for(int j=1;j<=360&&!s.status;j++){
    input.tick=j;sim_step();
    for(int i=0;i<count;i++)if(events[i].type==15&&events[i].index==2)wrong++;
  }
  VERIFY(wrong==1&&s.status==3&&s.next==1);
 }
 loadbuf[1].u=0;loadbuf[2].v=18.7f;
 VERIFY(sim_load_course(4,4));s.next=2;s.start=0;refuse(2);
 VERIFY(s.next==1&&s.penalty==4);
 // Fixture resumes at the start of the new approach after the turn.
 world.wait=0;s.target=3;
 for(int j=1;j<=700&&!s.status;j++){input.tick=j;sim_step();}
 VERIFY(s.status==1&&s.efforts==2&&s.refusals==1&&s.penalty==4);
 puts("Both lead sequences, phase wrap, behind rail, early finish, wrong fence, omitted A and re-presentation passed");
 puts("Native C++ — gates, clock, support patterns, rattles, knockdown, water, combination and elimination passed");
}
