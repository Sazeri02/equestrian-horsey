#pragma once
// Shared vector, colour and periodic noise primitives for the offline bakers.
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
