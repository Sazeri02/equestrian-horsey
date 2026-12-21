// Longitudinal fibres and sawn ends of the Attica jumps.
// 2048 x 768 side grain, four square end cuts and a neutral swatch
// for the hardware, planting, cloth and earth sharing the same draw.
#include "atmosphere.h"
constexpr int width=2048,height=1024;
static uint8_t pixels[height][width][3];
static float randomAt(int x,int y){
 return (hash32(uint32_t(x)*3779u+uint32_t(y)*14717u)>>8)/16777216.f;
}
static float grain(float x,float y){
 const int i=floor(x),j=floor(y);
 return blend(blend(randomAt(i,j),randomAt(i+1,j),x-i),
  blend(randomAt(i,j+1),randomAt(i+1,j+1),x-i),y-j)-.5f;
}
static float square(float a){return a*a;}
static float ring(float phase){
 float t=phase-floor(phase);
 return .25f-t*.72f-.9f*smooth(.71f,.94f,t)+.61f*smooth(.95f,1.f,t);
}
static void paint(int i,int j,float light,float sap){
 auto &pixel=pixels[j][i];
 pixel[0]=255*sat(light+.054f*sap);
 pixel[1]=255*sat(light-.051f*sap);
 pixel[2]=255*sat(light-.144f*sap);
}
static void bark(int i,int j){
 const float x=i,y=j;
 const float seam=grain(x/355,y/163),wash=grain(x/93,y/36);
 float z=y+38*seam+4.2f*wash+1.8f*grain(x/43,y/13);
 // Bend the longitudinal fibres around side branches. The taper
 // follows an elongated eye in the side cut, with narrow dark pith.
 float eye=0;
 int col=i/254,row=j/130;
 for(int a=col-1;a<=col+1;a++)for(int b=row-1;b<=row+1;b++){
  if(randomAt(a,b)<.24f)continue;
  const float cx=(a+.17f+.66f*randomAt(b+17,a))*254;
  const float cy=(b+.16f+.68f*randomAt(a,b+93))*130;
  const float dx=x-cx,dy=y-cy;
  const float radius=4.5f+10.f*randomAt(a+7,b+1);
  const float d=hypotf(.57f*dx,dy+.06f*dx)/radius;
  if(d>3.8f)continue;
  z-=dy*.85f*expf(-square(d*.6f));
  const float t=d+.056f*grain(x/4,y/3);
  eye+=(1-smooth(.27f,.98f,t))*.44f+(1-smooth(.49f,1.39f,t))*(.12f-.11f*sinf(t*29.f));
  eye+=.24f*(1-smooth(.015f,.084f,abs(t-.97f)));
 }
 const float w=z+.61f*grain(x/22,z/2)+.16f*grain(x/6,z/2);
 const float phase=w/7+1.3f*grain(x/310,w/31)+.37f*grain(x/86,w/24);
 const float fibre=grain(x/41,w/.95f),slash=grain(x/172,w/1.67f);
 const float dark=smooth(.29f,.43f,slash-.17f*fibre);
 const float pits=smooth(.38f,.48f,grain(x/4,y/1.8f));
 const float sap=grain(x/175,z/13)+wash-.96f*seam+.13f;
 float l=.802f+.23f*seam+.157f*wash+.19f*fibre+.16f*slash;
 l+=.092f*ring(phase)+.09f*grain(x/11,w/1.96f)+.102f*(randomAt(i,j)-.5f);
 l-=dark*.39f+eye+.21f*pits;
 paint(i,j,l,sap+eye+.48f*dark);
}
static void end(int i,int j){
 const int id=i/256;
 const float x=(i%256)-128+42*grain(id*34,217),y=j-896+77*grain(id,25);
 const float r=hypotf(x,y),t=atan2f(y,x);
 const float bend=grain(i/32.f,j/35.f)+.23f*grain(i/9.f,j/10.f);
 const float phase=(r+6*bend)/5.7f+.81f*grain(r/25,id*5);
 float crack=0;
 for(int a=0;a<8;a++){
  const float theta=(a+randomAt(a,id))*.785398f;
  const float s=cosf(theta),c=sinf(theta);
  const float d=abs(x*c-y*s+2*bend+.92f*sinf(r*.18f));
  if(x*s+y*c>r*(.62f+.3f*randomAt(a,id))){
   float extent=smooth(28+58*randomAt(a+41,id),113,r);
   crack+=extent*(1-smooth(.33f,2.f*extent+.52f,d));
  }
 }
 const float sun=grain(i*.112f,j*.106f);
 const float l=.82f+.146f*ring(phase)+.12f*sun+.12f*bend+.11f*(randomAt(i,j)-.5f)-.66f*crack;
 paint(i,j,l-.02f*cosf(2*t),.27f+bend);
}
int main(int argc,char**argv){
 if(argc!=2)return 1;
 for(int j=0;j<height;j++)for(int i=0;i<width;i++){
  if(j<768)bark(i,j);
  else if(i<1024)end(i,j);
  else paint(i,j,1,0);
 }
 uint8_t* bytes=nullptr;
 auto n=WebPEncodeRGB(&pixels[0][0][0],width,height,width*3,88,&bytes);
 if(!n)return 1;
 auto out=fopen(argv[1],"wb");
 if(!out||fwrite(bytes,1,n,out)!=n)return 1;
 fclose(out);WebPFree(bytes);
}
