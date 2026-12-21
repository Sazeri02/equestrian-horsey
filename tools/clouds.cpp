// Offline upper hemisphere for the arena dome. Distances in kilometres.
// g++ -std=c++17 -O3 -fopenmp tools/clouds.cpp -l:libwebp.so.7 -o /tmp/clouds
// OMP_NUM_THREADS=2 /tmp/clouds 2 3584 public/sky/2.webp
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <vector>
extern "C" size_t WebPEncodeRGB(const uint8_t*,int,int,int,float,uint8_t**);
extern "C" void WebPFree(void*);
using namespace std;
static constexpr float pi=3.14159265359f;
static float sat(float x){return min(1.f,max(x,0.f));}
static float smooth(float a,float b,float x){float u=sat((x-a)/(b-a));return u*u*(3-2*u);}
static float blend(float a,float b,float f){return a+f*(b-a);}
struct V{
 float x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(float k)const{return {x*k,y*k,z*k};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V unit()const{return *this*(1.f/sqrt(dot(*this)));}
};
static V mix(V a,V b,float t){return a+(b-a)*t;}
// Values are scene linear. The atmospheric scatter is interpolated in
// radiance before the lens maps the image to sRGB.
static V rgb(int hex){
 auto ch=[](int v){float x=(v&255)/255.f;return x<=.04045f?x/12.92f:pow((x+.055f)/1.055f,2.4f);};
 return {ch(hex>>16),ch(hex>>8),ch(hex)};
}
struct Climate{
 V sun;
 int horizon,middle,top,dark,bright,ice;
 float base,depth,frequency,threshold,wind,veil,glare;
};
static const Climate regions[]={
 // Light direction in arena coordinates, from web/mast.ts
 {{19,31,-16},0xffead1,0x639cec,0x1d4385,0xa6bed5,0xfffcf6,0xe4ecfa,2.20,.62,1.08,.685,.33,.076,.13}, // Attica
 {{-14,39,12},0xfff1d9,0x659fd2,0x154d91,0x7c91a8,0xfffefa,0xf1f6fe,1.54,1.07,.74,.521,.42,.065,.12}, // Aachen
 {{26,16,9},0xffba82,0x9faacb,0x304878,0x696488,0xffddac,0xffd4af,2.71,1.52,.53,.516,-.57,.098,.37}, // Calgary
 {{-8,24,19},0xe3e3de,0x92afc4,0x446589,0x78849a,0xf2f5fa,0xf0f2f2,1.34,.64,.62,.419,.83,.22,.113}, // Dublin
 {{-27,11,-9},0xffb66f,0xe0b599,0x547caa,0x8e6477,0xffdfb4,0xffdcbb,2.27,.98,.67,.59,.83,.22,.54}, // Rome
 {{12,32,-14},0xf5e9d9,0xb0cfdf,0x466996,0x8f9cb4,0xfffbf1,0xf9f8f0,1.41,.81,.63,.492,.39,.1,.20}, // Paris
 {{21,28,19},0xfff2d9,0x509fd8,0x144386,0x8ca3c2,0xfffdf3,0xeff8ff,1.74,.71,.97,.603,-.15,.049,.21}, // Monaco
 {{-18,.44f,8},0xda8d77,0x454675,0x0d1d3b,0x343145,0xb9787c,0xcd8789,2.26,.59,.62,.58,1.3,.038,.12}, // Doha
 {{0,1,0},0x363a53,0x141e2c,0x060a16,0x15172a,0x535068,0x506073,1.8,.9,.45,.55,.3,.1,0}, // closed hall
 {{-24,14,14},0xffb775,0xb1b1bf,0x36527d,0x655f77,0xffdaa3,0xffd5ab,1.82,.92,.52,.46,.61,.098,.49}, // London
 {{19,21,-16},0xffedd4,0x68a1eb,0x204381,0x91a8c4,0xfffef6,0xf2f7ff,2.26,.72,.85,.635,-.75,.08,.16}, // dressage
 {{-4,2,5},0x3b475b,0x132035,0x040913,0x171b29,0x536280,0x45415e,2.18,.6,.54,.63,.97,.045,.007} // Athens floodlights
};
static float lattice[128][128][128];
static uint32_t hash32(uint32_t x){
 x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;return x^(x>>16);
}
static float noise(float x,float y,float z){
 const int i=floor(x),j=floor(y),k=floor(z);
 x-=i;y-=j;z-=k;
 x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
 const int a=i&127,b=(i+1)&127;
 auto plane=[&](int n){
  const float *lo=lattice[n&127][j&127],*hi=lattice[n&127][(j+1)&127];
  return blend(blend(lo[a],lo[b],x),blend(hi[a],hi[b],x),y);
 };
 return blend(plane(k),plane(k+1),z);
}
static float pattern(float x,float y,float z){
 return noise(x,y,z)*.52f+noise(1.83f*x+.88f*z,2.12f*y,.88f*x-1.83f*z)*.27f+
        noise(4.2f*z,4.41f*y,-4.2f*x)*.14f+noise(8.41f*x,8.52f*y,8.41f*z)*.07f;
}
struct Sky{
 Climate c;
 V axis,ground,middle,top,dark,bright,ice,solar;
 int site;
 Sky(int s):c(regions[s]),axis(c.sun.unit()),ground(rgb(c.horizon)),middle(rgb(c.middle)),top(rgb(c.top)),dark(rgb(c.dark)),bright(rgb(c.bright)),ice(rgb(c.ice)),solar(rgb(s==7?0xff9673:s==11?0x7594c3:axis.y<.55?0xffc880:0xfff6d5)),site(s){}
 float density(V p,bool shadow)const{
  float h=(p.y-c.base)/c.depth;
  if(h<=0||h>=1)return 0;
  // The base is flattened by the condensation level. Larger updrafts
  // reach higher, with billows displaced downwind as they rise.
  float x=p.x*c.frequency+h*c.wind*.41f,z=p.z*c.frequency-h*.157f;
  float humidity=noise(.228f*x,16,.228f*z);
  float shear=noise(.75f*x,1.08f,.69f*z)-.5f;
  x+=.47f*shear;
  z+=.285f*(noise(x,1.76f*h,z)-.5f);
  float shape=noise(x*.54f,2.4f,z*.54f)*.355f+noise(x*1.17f,7.f+.71f*h,z*1.17f)*.225f+.122f*humidity;
  float cut=c.threshold+.225f*h*h+.184f*(1-smooth(.026f,.27f,h))-.036f-.093f*(humidity-.5f);
  if(shape+.298f<cut-.059f)return 0;
  float y=h*c.depth*c.frequency;
  shape+=.16f*noise(x*2.31f,y*3.32f,z*2.31f)+.138f*noise(z*4.72f,y*5.1f,x*4.72f);
  if(shape<cut-.071f)return 0;
  float d=shape-cut;
  if(!shadow){
   float edge=pattern(x*8.7f,y*9.f,z*8.7f);
   d+=.196f*(edge-.5f);
   if(d>-.033f&&d<.087f)d+=.046f*(noise(x*78,y*83,z*78)-.5f);
  }
  return smooth(-.029f,.161f,d)*smooth(0,.23f,h)*(1-smooth(.76f,1,h));
 }
 V pixel(V ray,float jitter)const{
  float y=ray.y,mu=max(0.f,ray.dot(axis));
  bool twilight=site==7||site==11;
  float horizon=1-exp(-(twilight?10.5f:8.8f)*y);
  V clear=mix(mix(ground,middle,horizon),top,1-exp(-3.45f*y*y));
  // Forward scattering, plus a narrow aureole below the solar disc.
  float haze=c.glare*(.48f*pow(mu,6.f)+.32f*pow(mu,31.f)+.79f*pow(mu,163.f));
  clear=mix(clear,solar,sat(haze));
  float angle=.63f*site;
  float a=(ray.x*cos(angle)-ray.z*sin(angle))/(y+.045f);
  float b=(ray.z*cos(angle)+ray.x*sin(angle))/(y+.045f);
  float along=.7f*a+.44f*b,across=b-.51f*a;
  float shear=across+.67f*pattern(.89f*along,1,across*1.25f)+.17f*pattern(2.13f*along,2.73f,across*3.62f);
  along+=.33f*noise(1.2f*a,3.4f,b);
  float wisps=.62f*pattern(along*2.2f,4.3f,shear*6.27f)+.38f*pattern(along*4.71f,1.24f,shear*14.21f);
  wisps+=.115f*(noise(9*a,7,15*b)-.5f);
  float veil=smooth(.34f,.78f,wisps)*smooth(.22f,.71f,pattern(.71f*a,2.7f,.94f*b));
  clear=mix(clear,ice,veil*c.veil*smooth(.014f,.17f,y));
  // Limit slant paths near the horizon. Integrate front to back with
  // Beer-Lambert extinction, using a separate optical path to the sun.
  if(y<.031f)return clear;
  // Align the break in the cumulus with the direct key. The diffuse
  // venues and the two night skies have no visible solar disc.
  float opening=twilight||site==3||site==5?0:smooth(.967f,.998f,mu);
  float span=c.depth/y,step=min(.037f,span/37);
  int steps=min(216,int(ceil(span/step)));
  step=span/steps;
  float trans=1,light=0;
  float forward=pow(mu,19.f);
  for(int i=0;i<steps&&trans>.005f;i++){
   V p=ray*(c.base/y+step*(i+jitter));
   float d=density(p,false)*(1-opening);
   if(d<=0)continue;
   float h=(p.y-c.base)/c.depth;
   float t=.031f,delta=.071f,tau=0;
   for(int k=0;k<7;k++){
    V q=p+axis*t;
    if(q.y>c.base+c.depth||tau>1.8f)break;
    tau+=delta*density(q,true);
    t+=delta;delta*=1.6f;
   }
   float sun=exp(-5.03f*tau)*(.743f+.74f*forward);
   float ambient=.06f+.442f*h+.19f*exp(-1.83f*tau);
   ambient*=.81f+.19f*noise(p.x*3.41f,p.y*3.41f,p.z*3.41f);
   float w=1-exp(-d*step*9.87f);
   light+=trans*w*(sun+ambient);
   trans*=1-w;
  }
  float cover=1-trans;
  if(cover==0)return clear;
  float energy=light/cover;
  float silver=smooth(.85f,1.7f,energy);
  V cloud=mix(dark,bright,sat(energy))*(1+.16f*silver);
  if(site==7)cloud=mix(dark,cloud,.084f+.37f*pow(mu,3.f)+.21f*(1-y)*(1-y));
  if(site==11)cloud=mix(dark,cloud,.23f+.15f*(1-y));
  float air=exp(-.057f*c.base/y);
  return mix(clear,cloud,cover*air*smooth(.03f,.121f,y));
 }
};
int main(int argc,char** argv){
 if(argc!=4)return 1;
 int site=atoi(argv[1]),w=atoi(argv[2]),h=w/4;
 if(site<0||site>11||w<128||w>8192||w%4)return 1;
 for(int i=0;i<128*128*128;i++)lattice[i>>14][i>>7&127][i&127]=(hash32(i+site*876548u)&65535)/65535.f;
 Sky sky(site);
 vector<uint8_t> data(3*w*h);
 #pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<h;j++){
  float theta=(j+.5f)*pi/(2*h),r=cos(theta);
  for(int i=0;i<w;i++){
   float phi=(i+.5f)*(2*pi/w);
   V ray={-r*cos(phi),sin(theta),r*sin(phi)};
   float u=(hash32(i+j*w)&65535)/65535.f;
   V c=sky.pixel(ray,.39f+.22f*u);
   int k=((h-1-j)*w+i)*3;
   for(float v:{c.x,c.y,c.z}){
    float srgb=v<=.0031308f?12.92f*v:1.055f*pow(v,1/2.4f)-.055f;
    data[k++]=uint8_t(min(255.f,max(0.f,255*srgb+.22f+.56f*u)));
   }
  }
 }
 uint8_t *encoded=nullptr;
 size_t n=WebPEncodeRGB(data.data(),w,h,3*w,94,&encoded);
 if(!n)return 1;
 auto out=fopen(argv[3],"wb");
 if(!out)return 1;
 bool ok=fwrite(encoded,1,n,out)==n;
 WebPFree(encoded);
 return fclose(out)||!ok;
}
