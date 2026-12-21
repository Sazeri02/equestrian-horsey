// Tree sprays seen from the side. Build a skeleton and populate it with
// leaf rosettes. Rays through a density grid estimate transmitted light
// and the area of open sky at each leaf. Four silhouettes per species.
#include "atmosphere.h"
extern "C" size_t WebPEncodeRGBA(const uint8_t*,int,int,int,float,uint8_t**);
constexpr int ss=3,n=256*ss,m=64;
static uint8_t atlas[1024][1024][4];
static float density[m][m][m],depth[n][n];
static V image[n][n];
static unsigned seed;
static float pick(){return float(hash32(++seed)>>8)/16777216.f;}
static float wobble(){return 2*pick()-1;}
static int cell(float x){return int((x+128)*.25f);}
static float trace(V p,V d){
 float sum=0;
 for(int i=0;i<42;i++){
  p=p+d*4;
  int a=cell(p.x),b=cell(p.y),c=cell(p.z);
  if(min({a,b,c})<0||max({a,b,c})>=m)break;
  sum+=min(1.25f,density[a][b][c]);
  if(sum>5)return .007f;
 }
 return exp(-sum);
}
static V light(V p,V pigment,float pitch){
 V sun=V{.31f,.83f,.43f}.unit();
 float direct=trace(p,sun);
 float sky=0;
 for(int j=0;j<9;j++){
  float t=j*2.39996f,v=(j+.7f)/9,r=sqrt(1-v*v);
  sky+=trace(p,V{r*cos(t),v,r*sin(t)})/9;
 }
 float a=.082f+sky*.42f,b=(.29f+.85f*pitch)*direct;
 return {pigment.x*(a*.8f+b*1.23f),pigment.y*(a+b*1.04f),pigment.z*(a*1.31f+b*.71f)};
}
// A pointed leaf with a shallow fold along its midrib.
static void mark(V p,float h,float w,float angle,V color){
 float c=cos(angle),s=sin(angle),u=(128+p.x)*ss,v=(128-p.y)*ss;
 float dx=(abs(c)*h+abs(s)*w)*ss+1,dy=(abs(s)*h+abs(c)*w)*ss+1;
 for(int j=max(0,int(v-dy));j<min(n,int(v+dy+1));j++)
 for(int i=max(0,int(u-dx));i<min(n,int(u+dx+1));i++){
  float a=((i-u)*c-(j-v)*s)/(h*ss);
  float b=((i-u)*s+(j-v)*c)/(w*ss);
  if(a*a+abs(b)>.999f)continue;
  float z=p.z+h*a*.26f+w*(1-abs(b));
  if(depth[j][i]<z){
   image[j][i]=color*(b<0?.81f:1.18f);
   depth[j][i]=z;
  }
 }
}
struct Limb{V a,b;float radius;};
struct Leaf{V p;float h,w,theta;V pigment;float pitch;};
// Cut sprays for stuffed cross-country fences. The tips grow in pairs
// on woody shoots. A few of last year's leaves remain close to the stem.
static void cut(int variant,vector<Limb>& limbs,vector<Leaf>& leaves){
 seed=42957u*(variant+5);
 const V spring=rgb(array<int,4>{0x9ca34c,0xabb564,0x9b934b,0x94a34e}[variant]);
 const V base=rgb(array<int,4>{0x51572e,0x395233,0x755a37,0x3d4723}[variant]);
 for(int j=0;j<11;j++){
  float offset=j*.2f-1,top=86+25*pick()-abs(offset)*35;
  V foot={19*offset,-113,18*wobble()};
  V end={86*offset+8*wobble(),top,29*wobble()};
  V prev=foot;
  const float bend=13*wobble();
  for(int i=1;i<=9;i++){
   float step=i/9.f;
   V fork=mix(foot,end,step)+V{bend*sin(step*pi)+wobble()*3,0,wobble()*4};
   limbs.push_back({prev,fork,2.21f-step*1.47f});
   prev=fork;
   if(i<2)continue;
   for(int k=-1;k<=1;k+=2){
    V shoot=fork+V{k*(8+pick()*14),9+(1-step)*23,18*wobble()};
    limbs.push_back({fork,shoot,.83f});
    V tone=mix(base,spring,.14f+.71f*step+.15f*wobble());
    if(pick()<.175f)tone=rgb(0xa48149);
    float angle=atan2(shoot.y-fork.y,shoot.x-fork.x);
    for(int leaf=0;leaf<13;leaf++){
     float a=angle+(leaf%2?1:-1)*(.44f+.81f*pick());
     V anchor=mix(fork,shoot,leaf/12.f);
     float l=4.3f+pick()*5;
     V p=anchor+V{l*cos(a),l*sin(a),wobble()*4};
     leaves.push_back({p,l,1.6f+1.2f*pick(),a,tone*(1+.24f*wobble()),.38f+.61f*pick()});
    }
   }
  }
 }
}

static void illuminate(int species,int variant,const vector<Limb>& limbs,vector<Leaf>& leaves){
 // Align sprays to common bounds with at least eight pixels of air for
 // texture filtering. Never shear off a twig at an adjacent atlas entry.
 float extent=1;
 for(auto& f:leaves)extent=max(extent,max(abs(f.p.x),abs(f.p.y))+f.h);
 for(const auto& l:limbs)extent=max(extent,max(abs(l.a.x),abs(l.a.y))+l.radius);
 float scale=116/extent;
 fill_n(&density[0][0][0],m*m*m,0.f);
 fill_n(&depth[0][0],n*n,-1e5f);
 for(auto& f:leaves){
  f.p=f.p*scale;
  density[cell(f.p.x)][cell(f.p.y)][cell(f.p.z)]+=.036f*f.h*f.w;
 }
 for(const auto& l:limbs){
  V d=l.b-l.a;
  float h=sqrt(d.dot(d));
  int steps=1+int(h/2);
  V col=light(mix(l.a,l.b,.5f)*scale,rgb(0x65523f),.51f);
  for(int j=0;j<=steps;j++)mark(mix(l.a,l.b,j/float(steps))*scale,2.1f,l.radius,atan2(d.y,d.x),col);
 }
 for(const auto& f:leaves)mark(f.p,f.h*scale,f.w*scale,f.theta,light(f.p,f.pigment,f.pitch));
 auto encode=[](float x){return uint8_t(255*sat(1.055f*pow(max(0.f,x),1/2.4f)-.055f)+.5f);};
 for(int y=0;y<256;y++)for(int x=0;x<256;x++){
  V sum={0,0,0};int count=0;
  for(int j=y*ss;j<(y+1)*ss;j++)for(int i=x*ss;i<(x+1)*ss;i++)if(depth[j][i]>-1e4f){sum=sum+image[j][i];count++;}
  if(!count)continue;
  auto pixel=atlas[256*species+y][256*variant+x];
  V col=sum*(1.f/count);
  pixel[0]=encode(col.x);pixel[1]=encode(col.y);pixel[2]=encode(col.z);
  pixel[3]=uint8_t(255*sat(1.15f*count/(ss*ss))+.5f);
 }
}
static void grow(int species,int variant){
 seed=700343u*(species*4+variant+1);
 bool pine=species==1,spire=species==2;
 const V base=rgb(array<int,4>{0x95a37b,0x75864d,0x54694b,0x8b924e}[species]);
 const V shade=rgb(array<int,4>{0x485c4a,0x3d512e,0x314134,0x575731}[species]);
 vector<Limb> limbs;
 vector<Leaf> leaves;
 const V root={0,-78,0},fork={wobble()*11,-51,wobble()*7};
 limbs.push_back({root,fork,2});
 int count=spire?15:13;
 float turn=6.28f*pick();
 for(int i=0;i<count;i++){
  float theta=turn+2.39996f*i+.36f*wobble(),k=i/(count-1.f);
  float rad=52+27*pick();
  V target=spire?V{cos(theta)*(73-51*k),-56+k*134,sin(theta)*34}:
                 V{cos(theta)*rad,sin(theta)*rad*.81f+9,42*wobble()};
  V middle=mix(fork,target,.58f)+V{wobble()*10,11*wobble(),15*wobble()};
  limbs.push_back({fork,middle,1.38f});
  limbs.push_back({middle,target,.87f});
  for(int j=0;j<8;j++){
   float a=j*2.39996f+theta+.36f*wobble(),length=12+15*pick();
   V elbow=mix(middle,target,.5f+.5f*pick());
   V shoot=elbow+V{cos(a)*length,sin(a)*length*(spire?.57f:1)+9,17*wobble()};
   limbs.push_back({elbow,shoot,.51f});
   V pigment=mix(shade,base,.34f+.45f*pick()+shoot.y*.002f);
   for(int k=0;k<(pine?81:61);k++){
    float b=6.283f*pick(),d=sqrt(pick()),l=14*d;
    V p=shoot+V{l*cos(b),l*sin(b)+4*d,11*wobble()};
    float h=(pine?3.2f:2.3f)+1.7f*pick(),w=(pine?.72f:1.f)+.83f*pick();
    float t=spire?1.55f+.63f*wobble():b+1.07f*wobble();
    leaves.push_back({p,h,w,t,pigment*(1+.27f*wobble()),.37f+.68f*pick()});
   }
  }
 }
 illuminate(species,variant,limbs,leaves);
}
static bool write(const char* path,int height){
 uint8_t* data=nullptr;
 size_t size=WebPEncodeRGBA(&atlas[0][0][0],1024,height,4096,92,&data);
 if(!size)return false;
 FILE* file=fopen(path,"wb");
 bool ok=file&&fwrite(data,1,size,file)==size&&fclose(file)==0;
 WebPFree(data);
 return ok;
}
int main(int argc,char** argv){
 if(argc!=3)return 1;
 for(int i=0;i<4;i++)for(int j=0;j<4;j++)grow(i,j);
 for(int i=0;i<9;i++)for(int j=0;j<9;j++)fill_n(atlas[i][j],4,255);
 if(!write(argv[1],1024))return 1;
 fill_n(&atlas[0][0][0],1024*256*4,0);
 for(int j=0;j<4;j++){
  vector<Limb> limbs;
  vector<Leaf> leaves;
  cut(j,limbs,leaves);
  illuminate(0,j,limbs,leaves);
 }
 return write(argv[2],256)?0:1;
}
