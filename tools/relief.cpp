// Offline mountain light maps, with azimuth and elevation as coordinates.
// Each of the three terrain bands occupies a separate third of the atlas.
#include "atmosphere.h"
constexpr int width=6144,rows=320;
static const float arc=2*pi/width;
static float grid[rows][width],scree[rows][width],brush[rows][width],summit[width];
static uint8_t pixels[3*rows][width][3];
static int site,layer;
static bool alpine,coast;
static float grade,spacing;

static float sample(float x,float h){
 int u=floor(x),v=min(rows-2,max(0,int(floor(h))));
 float t=x-u,j=sat(h-v);
 return blend(blend(grid[v][(u+width)%width],grid[v][(u+1+width)%width],t),
              blend(grid[v+1][(u+width)%width],grid[v+1][(u+1+width)%width],t),j);
}
static float ridgeNoise(float x,float z,float h,float f){
 return 1-abs(noise(f*x,f*z,h*f)*2-1);
}
// The elevation of a rock bed depends on the local fold. Vary the dip
// and offset the fragments on either side of each vertical fault.
static void divide(int i,int j){
 float a=arc*i,h=j*spacing-.06f;
 float base=summit[i],t=sat(h/base);
 float x=sin(a),z=cos(a);
 float valley=pattern(x*7,z*7,17+h*6);
 float drainage=noise(x*26,z*26,h*16);
 float bend=(.019f*valley+.012f*drainage-.014f)*(1-.58f*t);
 float fault=noise(14*x,14*z,h*2)-.5f;
 bend+=(1-t)*.096f*fault;
 float u=sin(a+bend),v=cos(a+bend);
 float h1=h*(.78f+.47f*valley);
 float outcrop=pattern(u*18,v*18,h*10);
 float cover=pattern(u*46,v*46,h*37);
 float steep=smooth(.24f,.88f,.27f*t+.45f*outcrop+.56f*cover-.25f*valley);
 float trees=1-smooth(.24f,.64f,.31f*t+.47f*outcrop+.31f*cover-.26f*drainage+.13f*(2-layer));
 if(alpine)trees*=1-smooth(.079f,.16f,h);
 float faults=noise(115*u,115*v,h*23);
 float y=h+.017f*drainage+.006f*floor(2.7f*faults)+.011f*valley+.024f*noise(20*u,20*v,.1f*h);
 float bed=smooth(.21f,.67f,noise(x*33,z*33,y*380));
 float seam=.35f*noise(x*156,z*156,(y+.00042f*bed)*830)+.65f*bed;
 float coal=pattern(118*u,118*v,h*116);
 float cover2=sat((trees-.48f)*1.8f+.43f+1.97f*(coal-.5f));
 float needles=noise(634*x,634*z,365*h);
 float crowns=cover2*(.25f+.75f*needles);
 float rake=.023f*(noise(x*6,z*6,h*11)-.5f)+.12f*h*(1-2*fault);
 float crease=0,amp=.026f;
 for(int k=0;k<6;k++){
  float scale=23.f*(1<<k);
  float cut=ridgeNoise(u+z*rake,v-x*rake,h1,scale);
  crease+=amp*(cut-.55f)*(1+.37f*fault);
  amp*=.52f;
 }
 float body=.11f*(valley-.5f)+.091f*(outcrop-.5f)+crease*(.6f+.83f*steep);
 // The radial distance to the ground increases towards the crest.
 // Carry valleys down from the same angular profile as the visible mesh.
 float foot=base*.57f+.44f*summit[(i+width-23)%width]+.46f*summit[(i+23)%width];
 float face=.14f+.06f*(2-layer);
 grid[j][i]=grade*h-face*foot+body*(1-.15f*layer)-.0032f*steep*seam-.0032f*crowns;
 scree[j][i]=sat(.34f*steep+.43f*seam+.23f*coal);
 brush[j][i]=sat(cover2+.16f*layer-.075f);
}
// Step towards the sun in the local radial frame. A ridge stops
// blocking the beam above its actual summit. Units are relative to
// the nominal radius of each mountain strip.
static float lightRay(int i,int j,float dx,float dy,float dz){
 float r=grid[j][i]-.00077f;
 float shade=0;
 for(float f=arc*1.37f;f<.244f;f=f*1.41f+.001f){
  float x=i+dx*f/arc,y=j+dy*f/spacing;
  if(y>=rows-1)break;
  int col=(int(floor(x+.5f))+width)%width;
  if(y*spacing-.06f>summit[col])continue;
  float step=(r+dz*f-sample(x,y))/f;
  shade=max(shade,smooth(-.025f,.23f,step));
  if(shade>.997f)break;
 }
 return 1-shade;
}
static void shade(int i,int j,V sun){
 int l=(i+width-1)%width,r=(i+1)%width,u=min(rows-1,j+1),d=max(0,j-1);
 float a=i*arc,x=sin(a),z=cos(a),h=j*spacing-.06f;
 float vx=(grid[j][r]-grid[j][l])/(2*arc),vy=(grid[u][i]-grid[d][i])/(2*spacing);
 V n=V{vx,vy,-1}.unit();
 V lamp={sun.x*z-sun.z*x,sun.y,sun.x*x+sun.z*z};
 float facing=max(0.f,n.dot(lamp)),lit=facing*lightRay(i,j,lamp.x,lamp.y,lamp.z);
 float occlusion=0;
 for(int step:{4,12,32}){
  float mean=.25f*(grid[j][(i+step)%width]+grid[j][(i+width-step)%width]+grid[min(rows-1,j+step)][i]+grid[max(0,j-step)][i]);
  occlusion+=sat((grid[j][i]-mean)/(.43f*step*arc));
 }
 float ao=1-.189f*occlusion;
 float rough=scree[j][i];
 float bush=brush[j][i];
 float grain=(hash32(i+j*width+783)&65535)/65535.f;
 const V rock=alpine?rgb(0x9b908a):coast?rgb(0xbaa58f):rgb(0xc1a885);
 const V wood=alpine?rgb(0x263a32):coast?rgb(0x465738):rgb(0x575d35);
 const V turf=alpine?rgb(0x6b7441):rgb(0x9a874c);
 float face=smooth(.32f,.92f,1-n.y+.78f*rough+.42f*h-.41f*bush);
 V surface=mix(mix(turf,rock,face),wood,bush*(1-.53f*face));
 surface=surface*(.54f+.71f*rough+.32f*grain);
 if(alpine&&layer<2){
  float pack=h-(.159f+.04f*layer)+.049f*(rough-.53f);
  float snow=smooth(-.022f,.038f,pack)*smooth(.12f,.65f,n.y-.12f*lit+.1f*grain);
  surface=mix(surface,rgb(0xd2deed),snow);
 }
 float sky=.3f+.67f*sat(n.y*.53f+.5f);
 V ambient={.34f*sky,.47f*sky,.62f*sky};
 V key=alpine?V{1.78f,1.12f,.78f}:V{1.54f,1.42f,1.22f};
 V light=ambient+key*lit;
 V c={surface.x*light.x*ao,surface.y*light.y*ao,surface.z*light.z*ao};
 float flare=pow(max(0.f,lamp.z),5.f);
 float fog=(layer==0?.48f:layer==1?.235f:.038f)+.23f*flare+.114f*(1-sat(h*7))*(1-.32f*layer);
 V air=alpine?mix(rgb(0xada4c2),rgb(0xffbc94),.12f+.58f*flare):mix(rgb(0x94aed9),rgb(0xffedd4),.45f*flare);
 float diffuse=layer==0?.91f:layer==1?.69f:.59f;
 c=c*diffuse;
 if(layer==2)c=mix(c,wood,.28f);
 c=mix(c,air,fog);
 int k=0;
 for(float v:{c.x,c.y,c.z}){
  v=sat(v);
  float srgb=v<.0031308f?12.92f*v:1.055f*pow(v,1/2.4f)-.055f;
  pixels[(3-layer)*rows-j-1][i][k++]=uint8_t(min(255.f,max(0.f,255*srgb+.5f)));
 }
}
int main(int argc,char**argv){
 if(argc!=4)return 1;
 site=atoi(argv[1]);coast=site==6;alpine=site==2;
 if(site!=0&&!coast&&!alpine)return 1;
 float altitudeSpan=(alpine||coast)?.48f:.326f;
 spacing=altitudeSpan/rows;
 grade=alpine?.91f:coast?1.06f:1.68f;
 FILE *src=fopen(argv[2],"rb");
 if(!src)return 1;
 V sun;
 if(fread(&sun,sizeof(float),3,src)!=3)return 1;
 for(layer=0;layer<3;layer++){
  if(fread(summit,sizeof(float),width,src)!=width)return 1;
  for(int i=0;i<128*128*128;i++)lattice[i>>14][i>>7&127][i&127]=(hash32(i+site*876548u+layer*21833)&65535)/65535.f;
  #pragma omp parallel for
  for(int j=0;j<rows;j++)for(int i=0;i<width;i++)divide(i,j);
  #pragma omp parallel for
  for(int j=0;j<rows;j++)for(int i=0;i<width;i++)shade(i,j,sun);
 }
 fclose(src);
 uint8_t* bytes=nullptr;
 auto n=WebPEncodeRGB(&pixels[0][0][0],width,rows*3,width*3,70,&bytes);
 if(!n)return 1;
 auto out=fopen(argv[3],"wb");
 if(!out)return 1;
 bool ok=fwrite(bytes,1,n,out)==n;
 WebPFree(bytes);
 return fclose(out)||!ok;
}
