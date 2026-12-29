// Hot loops for the software fallback. Float XYZ, normals, sRGB, indexed triangles.
// Compile with Zig 0.13 or clang for wasm32. See README for the complete command.
typedef unsigned int u32;
typedef struct {float x,y,z,r,g,b,d;unsigned mask;} V;
static V buf[64000];
static int width,height;
static u32 *color;
static float *depth;
static float min(float a,float b){return __builtin_fminf(a,b);}
static float max(float a,float b){return __builtin_fmaxf(a,b);}
static int limit(int n,float x){return x<=0?0:x>=n?n:(int)__builtin_ceilf(x);}
void setup(int w,int h,u32 *rgba,float *z){
 width=w;height=h;color=rgba;depth=z;
}
static void triangle(const V *a,const V *b,const V *c){

 if((b->x-a->x)*(c->y-a->y)-(c->x-a->x)*(b->y-a->y)>-.2f)return;
 const V *k;
 if(b->y<a->y){k=a;a=b;b=k;}
 if(c->y<b->y){k=b;b=c;c=k;}
 if(b->y<a->y){k=a;a=b;b=k;}
 int first=limit(height,a->y),end=limit(height,c->y);
 if(first>=end)return;
 float dy=c->y-a->y,mid=b->y-a->y,dx=(c->x-a->x)/dy;
 float inv=1/(b->x-a->x-mid*dx);
 float top=mid>0?(b->x-a->x)/mid:0,bot=dy>mid?(c->x-b->x)/(dy-mid):0;
 #define SLOPE(f) float f##y=(c->f-a->f)/dy, f##x=(b->f-a->f-mid*f##y)*inv
 SLOPE(r); SLOPE(g); SLOPE(b); SLOPE(z);
 for(int j=first;j<end;j++){
  float t=j-a->y,l=a->x+t*dx,h=t<mid?a->x+t*top:b->x+(t-mid)*bot;
  int lo=limit(width,min(l,h)),hi=limit(width,max(l,h));
  if(hi<=lo)continue;
  float u=lo-l;
  float red=a->r+t*ry+u*rx,green=a->g+t*gy+u*gx,blue=a->b+t*by+u*bx,z=a->z+t*zy+u*zx;
  for(int p=j*width+lo,stop=j*width+hi;p<stop;p++,z+=zx,red+=rx,green+=gx,blue+=bx){
   if(z<=depth[p])continue;
   depth[p]=z;color[p]=0xff000000u|((u32)red)|((u32)green<<8)|((u32)blue<<16);
  }
 }
}
static void clip(V *a,V *b,V *c){
 V *points[]={a,b,c,a},poly[5];int count=0;
 for(int i=0;i<3;i++){
  V p=*points[i],q=*points[i+1];
  if(p.d>=.08f)poly[count++]=p;
  if((p.d>=.08f)!=(q.d>=.08f)){
   float t=(.08f-p.d)/(q.d-p.d),u=(1-t)/p.z,v=t/q.z;
   float x=width*.5f,y=height*.5f;
   poly[count++]=(V){x+((p.x-x)*u+(q.x-x)*v)*12.5f,y+((p.y-y)*u+(q.y-y)*v)*12.5f,12.5f,
   p.r+t*(q.r-p.r),p.g+t*(q.g-p.g),p.b+t*(q.b-p.b),.08f};
  }
 }
 for(int i=2;i<count;i++)triangle(poly,poly+i-1,poly+i);
}
void render(float *v,int count,u32 *indices,int size,float *m,int flags,float fog,float night){
 float *n=m+16,*col=m+25;
 int colored=flags&1,coin=flags&2,portrait=flags&4,lit=flags&8,env=flags&16;
 float lx=.77f*n[0]+.58f*n[1]-.24f*n[2],ly=.77f*n[3]+.58f*n[4]-.24f*n[5],lz=.77f*n[6]+.58f*n[7]-.24f*n[8];
 float fr=(253-208*night)*fog,fg=(217-158*night)*fog,fb=(199-87*night)*fog;
 float sr=(1-fog)*(env?col[0]:1),sg=(1-fog)*(env?col[1]:1),sb=(1-fog)*(env?col[2]:1);
 for(int i=0;i<count;i++,v+=9){
  V *p=buf+i;
  float x=v[0],y=v[1],z=v[2],d=m[3]*x+m[7]*y+m[11]*z+m[15],iz=1/max(.08f,d);
  p->x=width*.5f*(1+(m[0]*x+m[4]*y+m[8]*z+m[12])*iz);
  p->y=height*.5f*(1-(m[1]*x+m[5]*y+m[9]*z+m[13])*iz);
  p->d=d;p->z=iz;
  p->mask=(p->x<0)|((p->x>=width)<<1)|((p->y<0)<<2)|((p->y>=height)<<3)|((d<.08f)<<4);
  if(lit){p->r=v[6]*night;p->g=v[7]*night;p->b=v[8]*night;continue;}
  float a=v[3],b=v[4],c=v[5],up=n[1]*a+n[4]*b+n[7]*c;
  float sun=max(0,a*lx+b*ly+c*lz);
  if(!colored){
   float nx=n[0]*a+n[3]*b+n[6]*c,nz=n[2]*a+n[5]*b+n[8]*c;
   float scale=1/__builtin_sqrtf(nx*nx+up*up+nz*nz);sun*=scale;up*=scale;
  }
  float l=coin?.925f:portrait?.91f+.04f*up+.16f*sun:.725f+.164f*up+.45f*sun;
  float shine=coin?13:max(0,sun-.48f)*55;
  float r=colored?v[6]:col[0]*255,g=colored?v[7]:col[1]*255,blue=colored?v[8]:col[2]*255;
  p->r=min(255,(r*l+shine)*sr+fr);
  p->g=min(255,(g*(l+(coin?-.048f:.056f-.098f*sun))+shine*.84f)*sg+fg);
  p->b=min(255,(blue*(l+(coin?-.117f:.17f-.285f*sun))+shine*.53f+5)*sb+fb);
 }
 for(int i=0;i<size;i+=3){
  V *a=buf+indices[i],*b=buf+indices[i+1],*c=buf+indices[i+2];
  if((a->mask&b->mask&c->mask)!=0)continue;
  if((a->mask|b->mask|c->mask)&16)clip(a,b,c);
  else triangle(a,b,c);
 }
}

// Rasterize vertical facades in columns. The depth and fog are constant
// down a column even when the player jumps or the camera tilts.
void wall(u32 *texture,int tw,int th,float x,float top,float story,float near,float len,float u,float slice,
          float px,float py,float pz,float f,float co,float si,float night){
 float far=near+len;
 float r=(x-px)*f,from=width*.5f+r/((far+pz)*co+(py-top+story)*si);
 float to=width*.5f+r/max(.01f,(near+pz)*co+(py-top)*si);
 int lo=limit(width,__builtin_floorf(min(from,to))),hi=limit(width,max(from,to));
 float dx=tw*slice/len*(x<0?1:-1),u0=tw*u+(x<0?-near:-far)*dx;
 int kr=256-195*night,kg=256-169*night,kb=256-105*night;
 for(int i=lo;i<hi;i++){
  float iz=(i-width*.5f)/r;
  if(iz<=0)continue;
  float d=1/iz,dy=d*si/f,y0=height*.5f-f*((top-py)*iz+si)/co;
  float step=th*co*d/(f*story),z0=d*co+dy*height*.5f-pz;
  int start=limit(height,max(y0,(z0-far)/dy)),end=limit(height,min(y0+th/step,(z0-near)/dy));
  float v=(start-y0)*step,z=z0-start*dy;
  u32 mix=256-244*min(.94f,max(0,(d-9)/85));
  for(int j=start,idx=j*width+i;j<end;j++,idx+=width,v+=step,z-=dy){
   if(depth[idx]>=iz)continue;
   int a=u0+z*dx,b=v;
   if((u32)a>=(u32)tw||(u32)b>=(u32)th)continue;
   u32 p=texture[b*tw+a];
   p=((((p&0xff00ff)*mix+(256-mix)*0xb000ff)>>8)&0xff00ff)|((((p&0xff00)*mix+(256-mix)*0xdc00)>>8)&0xff00);
   color[idx]=0xff000000|(((p&255)*kr)>>8)|((((p>>8)&255)*kg)&0xff00)|((((p>>16)*kb)&0xff00)<<8);
   depth[idx]=iz;
  }
 }
}
void ground(u32 *texture,float px,float py,float pz,float f,float co,float si,float meters,float *shade,int count){
 for(int j=limit(height,__builtin_floorf(height*.5f-f*si/co));j<height;j++){
  float q=(j-height*.5f)/f,den=si+q*co;
  if(den<=0)continue;
  float d=py/den,z=(co-q*si)*d-pz;
  if(z>108)continue;
  float step=d/f,off=px-width*.5f*step;
  int base=(((int)__builtin_floorf((meters+z)*64))&1023)*512;
  int lo=limit(width,(-4.09f-off)/step),hi=limit(width,(4.09f-off)/step);
  float fog=max(0,min(1,(z-14)/73));
  u32 mix=256-145*fog;
  for(int i=lo;i<hi;i++){
   int u=(off+step*i)*62.5f+256;
   u32 p=texture[base+u];
   color[j*width+i]=fog>0?(0xff000000|((((p&0xff00ff)*mix+(256-mix)*0xa600f2)>>8)&0xff00ff)|((((p&0xff00)*mix+(256-mix)*0xcb00)>>8)&0xff00)):p;
   depth[j*width+i]=1/d;
  }
  for(int k=0;k<count;k++){
   float *s=shade+5*k,t=(z+s[1])*s[2],v=1-t*t;
   if(v<=0)continue;
   float x=s[0],r=s[3];
   int left=limit(width,(x-r-off)/step),right=limit(width,(x+r-off)/step);
   for(int i=left<lo?lo:left;i<hi&&i<right;i++){
    float u=(off+i*step-x)/r,a=v-u*u;
    if(a<=0)continue;
    int index=j*width+i;
    u32 p=color[index],light=256-s[4]*a*a;
    color[index]=0xff000000|((((p&0xff00ff)*light)>>8)&0xff00ff)|((((p&0xff00)*light)>>8)&0xff00);
   }
  }
 }
}
