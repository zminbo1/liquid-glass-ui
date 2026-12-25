/* 液态玻璃渲染引擎 glass.js（无依赖，浏览器直接引用）
   DOM 负责布局、语义和交互；一张覆盖全屏、不接收指针事件的 WebGL2 画布负责显示。
   元素按玻璃嵌套深度分层绘制，每一层玻璃都折射它下面已经画好的全部内容。

   标记（写在普通 HTML 元素上）
   data-g="panel|bar|btn|clear|lens|knob|drop|mini|loupe"  把元素变成玻璃，材质见 LG.materials
   data-tint                       玻璃改用元素自己的 background-color 着色（主按钮）
   data-group="材质" data-k="34"    子元素 [data-s] 融合成一块玻璃，k 是融合距离
   data-f                          纯色填充，读取 background-color、圆角、边框
   data-art="名称" data-seed="n"    程序化画面，名称见 LG.arts
   data-scene                      与 data-art 合用：满屏场景，画面固定在视口，上沿是液面
   data-ring="0..1" data-w="10"    圆环进度，颜色取 color，data-from 起始角度（度）
   data-clip                       裁切内部内容（滚动容器必须写）
   data-base="n"                   浮层起始层级，越大越靠上
   data-turn="度"                  旋转该元素及内部全部内容，data-pivot="x,y" 为支点（0 到 1）
   data-halo                       给直接写在画面上的小字加一圈柔和暗影，保证看得清
   data-fade                       让该元素的 opacity 对内部生效
   <img> <video> <canvas> <svg> <input> <textarea> 和普通文字会自动绘制，不用标记
   实现细节见 docs/引擎原理.md                                                          */
(() => {
const VS = `#version 300 es
in vec2 a; uniform vec4 uRect; uniform vec2 uRes; uniform vec3 uView; uniform vec4 uRot; out vec2 vP; out vec2 vQ; out vec2 vUv;
void main(){ vUv=a; vP=uRect.xy+a*uRect.zw; vec2 c=vP-uRot.xy; vQ=uRot.xy+vec2(c.x*uRot.z-c.y*uRot.w,c.x*uRot.w+c.y*uRot.z); vec2 q=vQ*uView.z+uView.xy; gl_Position=vec4(q.x/uRes.x*2.-1.,1.-q.y/uRes.y*2.,0.,1.); }`;

const HEAD = `#version 300 es
precision highp float; precision highp int; in vec2 vP; in vec2 vQ; in vec2 vUv; out vec4 o;
float box(vec2 p, vec4 s, float r){
  r=min(r,min(s.z,s.w)); vec2 q=abs(p-s.xy)-s.zw+r; vec2 m=max(q,0.);
  float n=r<.9*min(s.z,s.w)?2.5:2.;
  float l=n==2.?length(m):pow(pow(m.x+1e-5,n)+pow(m.y+1e-5,n),1./n);
  return min(max(q.x,q.y),0.)+l-r; }
uniform vec4 uClip; uniform vec3 uClipR; uniform float uPx;
float clipA(vec2 p){ if(uClip.z<=0.) return 1.;
  float d=box(p,vec4(uClip.xy+uClip.zw*.5,uClip.zw*.5),uClipR.x); return clamp(.5-d/uPx,0.,1.); }
`;

const FS_ITEM = HEAD + `
uniform int uMode; uniform sampler2D uTex; uniform vec4 uCol; uniform vec4 uBox; uniform float uRad; uniform float uArc,uFrom; uniform vec2 uUv;
void main(){ float a=clipA(vQ); vec4 c;
  if(uMode==0){ c=uCol*texture(uTex,vUv).a; }
  else if(uMode==1){ float d=box(vP,uBox,uRad); float m=clamp(.5-d/uPx,0.,1.); if(uArc>0.) m*=1.-clamp(.5-(d+uArc)/uPx,0.,1.); c=uCol*m; }
  else if(uMode==3){ c=texture(uTex,.5+(vUv-.5)*uUv)*uCol.a*clamp(.5-box(vP,uBox,uRad)/uPx,0.,1.); }
  else { vec2 q=vP-uBox.xy; float R=uBox.z-uRad*.5; float cf=cos(uFrom), sf=sin(uFrom); q=vec2(q.x*cf+q.y*sf,-q.x*sf+q.y*cf); float ang=atan(q.x,-q.y); if(ang<0.) ang+=6.28318;
    float lim=uArc*6.28318; float d=abs(length(q)-R)-uRad*.5; 
    vec2 e0=vec2(0.,-R), e1=vec2(sin(lim),-cos(lim))*R;
    if(ang>lim) d=min(length(q-e0),length(q-e1))-uRad*.5;
    c=uCol*clamp(.5-d/uPx,0.,1.)*step(.0005,uArc); }
  o=c*a; }`;

const FS_ART = HEAD + `
uniform int uArt; uniform float uSeed,uT,uDim,uAlpha,uRad; uniform vec4 uBox,uEdge; uniform vec3 uPaper; uniform float uVig; float E;
const vec3 INK=vec3(.035,.045,.13), COB=vec3(.075,.19,.80), SKY=vec3(.50,.70,.97), VER=vec3(.97,.30,.13), PEA=vec3(1.,.70,.52), CRE=vec3(.985,.945,.89);
float hs(float n){ return fract(sin(n*127.1)*43758.545); }
vec3 ramp(float x){ x=clamp(x,0.,1.)*5.;
  vec3 c=mix(INK,COB,smoothstep(0.,1.,x)); c=mix(c,SKY,smoothstep(1.,2.1,x)); c=mix(c,CRE,smoothstep(2.1,2.9,x));
  c=mix(c,PEA,smoothstep(2.9,3.6,x)); return mix(c,VER,smoothstep(3.6,4.7,x)); }
vec3 rampS(float x){ x=clamp(x,0.,1.)*5.; vec3 M=vec3(.80,.80,.93);
  vec3 c=mix(INK,COB*.9,smoothstep(0.,1.2,x)); c=mix(c,SKY*.94,smoothstep(1.2,2.4,x)); c=mix(c,M,smoothstep(2.4,3.,x));
  c=mix(c,PEA*vec3(1.,.93,.95),smoothstep(3.,3.6,x)); return mix(c,VER,smoothstep(3.6,4.6,x)); }
/* 折扇：弯曲的纸褶，边缘锐利，最能显出折射 */
float fold(vec2 q,float s){ return 10.5*(q.x+.30*sin(q.y*1.7+uT*.10+s)+.10*sin(q.x*2.6+q.y*3.1-uT*.07)); }
vec3 pleats(vec2 p,float s){
  float a=-.42+s*.9; vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
  float n=fold(q,s), w=length(vec2(fold(q+vec2(E,0.),s),fold(q+vec2(0.,E),s))-n); float k=fract(n), id=floor(n);
  float tone=.43+.45*sin(id*.135+q.y*.75+s*2.+.25+uT*.03);
  vec3 lit=rampS(tone), dk=rampS(tone-.05); dk=dk*dk*vec3(.74,.62,.80)+vec3(.0,.0,.03);
  vec3 c=mix(dk,lit,smoothstep(0.,.95,k)); c+=pow(k,14.)*.16;
  vec3 e=dk; float aa=smoothstep(1.-w*1.2,1.,k); return mix(c,e,aa); }
/* 沙丘 */
vec3 dunes(vec2 p,float s){
  vec3 c=mix(PEA,COB*.82+SKY*.10,smoothstep(.02,.50,p.y)); c=mix(c,CRE,.30*exp(-9.*abs(p.y-.08)));
  float d=length(p-vec2(.42-s*.8,.27))-.15; float px=E;
  c=mix(c,mix(VER,PEA,smoothstep(-.15,.15,p.y-.27)),smoothstep(px,-px,d));
  for(int i=0;i<6;i++){ float g=float(i); float y=.20-g*.135+.10*sin(p.x*(1.5+g*.28)+g*1.9+s*5.+uT*.02*(g+1.))+.035*sin(p.x*4.1+g*3.1);
    float m=smoothstep(px,-px,p.y-y); float sl=cos(p.x*(1.5+g*.28)+g*1.9+s*5.);
    vec3 b=rampS((g<1.5?.97-g*.05:g<2.5?.40:.34-(g-3.)*.085)+sl*.045); b=mix(b,b*.70,smoothstep(.0,.42,y-p.y)); c=mix(c,b,m); }
  return c; }
/* 圆弧拼格 */
vec3 arcs(vec2 p,float s){
  p=p*2.1+vec2(s*3.+.3,s*1.7); vec2 id=floor(p), f=fract(p); float r=hs(id.x*3.7+id.y*17.3+floor(s*40.));
  if(r<.25) f.x=1.-f.x; else if(r<.5) f=1.-f; else if(r<.75) f.y=1.-f.y;
  float d=length(f)*6.; float px=uPx/uBox.w*6.3*1.4; float k=floor(d);
  vec3 A=r<.4?COB:r<.72?VER:INK, B=r<.3?SKY:r<.6?CRE:PEA;
  float e=smoothstep(0.,px,fract(d)); float a=mod(k,2.); vec3 c1=mix(A,B,a), c0=mix(A,B,1.-a);
  vec3 c=mix(k==0.?c1:c0,c1,e); return d>6.?mix(B,CRE,.5):c; }
/* 水面 */
vec3 water(vec2 p,float s){
  vec2 q=p*2.4+s*9.; float t=uT*.12; for(int i=1;i<5;i++){ float g=float(i); q+=vec2(sin(q.y*1.25*g*.6+t+g),cos(q.x*1.1*g*.6-t*1.1+g*2.))/(g*.85); }
  float v=.5+.5*sin(q.x+q.y); float l=pow(1.-abs(sin(q.x*1.2)*cos(q.y*1.1)),7.);
  vec3 c=ramp(.06+v*.36); return c+l*vec3(.75,.80,.85)*.75; }
/* 球体 */
vec3 balls(vec2 p,float s){
  vec3 c=mix(INK,COB,smoothstep(-.7,.75,p.y+p.x*.3)); float px=E;
  for(int i=0;i<9;i++){ float g=float(i)+floor(s*50.); float r=.10+.22*pow(hs(g+3.),1.5); vec2 q=vec2(hs(g*1.7)*2.3-1.15,hs(g*2.9+1.)*1.15-.55);
    q.y+=.03*sin(uT*.25+g); vec2 v=p-q; float d=length(v)-r;
    c*=1.-.42*smoothstep(r*.7,-r*.1,length(v-vec2(r*.22,-r*.30))-r)*step(0.,d);
    if(d<px){ vec3 n=vec3(v/r,sqrt(max(0.,1.-dot(v,v)/(r*r)))); float L=clamp(dot(n,normalize(vec3(-.5,.65,.6))),0.,1.);
      vec3 b=hs(g*5.1)<.45?VER:hs(g*5.1)<.7?CRE*.93:SKY*vec3(.62,.70,.92); vec3 k=mix(b*b*vec3(.30,.22,.42),b,smoothstep(0.,.85,L)); k+=pow(L,50.)*.35; k+=COB*.35*pow(1.-n.z,3.);
      c=mix(c,k,smoothstep(px,-px,d)); } }
  return c; }
/* 光栅百叶 */
vec3 blinds(vec2 p,float s){
  float n=p.x*5.5+s*7.; float id=floor(n),k=fract(n),w=5.5*E;
  float y=.40-p.y*.50+.22*sin(id*.85+uT*.12+s*4.); vec3 c=ramp(y); c*=mix(.74,1.06,smoothstep(0.,.8,k));
  return mix(c,ramp(y)*.70,smoothstep(1.-w*1.2,1.,k)); }
/* 绸缎 */
float sheet(vec2 p,float s){ vec2 v=p*1.5+s*7.; for(int i=0;i<4;i++){ float g=float(i); v+=.42*vec2(sin(v.y*1.5+g*1.7+uT*.06),cos(v.x*1.25-g*1.3-uT*.05)); } return sin(v.x*2.1+v.y*1.5); }
vec3 silk(vec2 p,float s){ float e=.012, h=sheet(p,s); vec2 g=vec2(sheet(p+vec2(e,0.),s)-h,sheet(p+vec2(0.,e),s)-h)/e;
  vec3 n=normalize(vec3(-g*.42,1.)); float L=clamp(dot(n,normalize(vec3(-.5,.6,.55))),0.,1.);
  vec3 b=rampS(.36+.34*h+p.x*.16); return b*mix(.34,1.12,L)+pow(L,26.)*.26; }
vec3 hue(float x){ vec3 k=abs(fract(x+vec3(0.,2./3.,1./3.))*6.-3.)-1.; vec3 c=clamp(k,0.,1.); return mix(vec3(.42),c,.80)*.92; }
/* 纸：读取元素的 background-color，只留一组极淡的同心弧 */
vec3 paper(vec2 p,float s){ float d=length(p-vec2(1.0,-.9))*5.; float k=smoothstep(0.,.06,fract(d))*smoothstep(1.,.94,fract(d)); return uPaper*(1.-.035*mod(floor(d),2.)*k); }
vec3 art(vec2 v){ vec2 p=(v-uBox.xy)/uBox.w*.5; p.y=-p.y; if(uBox.z<uBox.w) p*=1.2;
  if(uArt==0) return pleats(p,uSeed); if(uArt==1) return dunes(p,uSeed); if(uArt==2) return arcs(p,uSeed); if(uArt==3) return water(p,uSeed);
  if(uArt==4) return balls(p,uSeed); if(uArt==5) return blinds(p,uSeed); if(uArt==6) return silk(p,uSeed); if(uArt==8) return hue((v.x-uBox.x)/uBox.z*.5+.5); return paper(p,uSeed); }
void main(){ E=uPx/uBox.w*.5; vec3 c; float a;
  if(uEdge.z<.5){ c=art(vP); a=clamp(.5-box(vP,uBox,uRad)/uPx,0.,1.)*clipA(vQ)*uAlpha; if(uArt!=7)c*=uDim; }
  else { /* 场景上沿：一道起伏的液面，按同样的凸面轮廓折射自己的画面 */
    float x=vP.x*.0052, A=uEdge.y; float wv=A*(sin(x+uT*.55)+.55*sin(x*2.3-uT*.8)), dw=A*.0052*(cos(x+uT*.55)+1.265*cos(x*2.3-uT*.8));
    float d=vP.y-uEdge.x-wv; float on=uEdge.w; if(d<0.&&on>.5){ float sh=.42*exp(d/24.); a=clamp(.5+d/uPx,0.,1.); if(a<=0.){ o=vec4(0.,0.,0.,sh); return; } }
    float t=on>.5?clamp(d/84.,0.,1.):1.; c=vec3(0.);
    if(t<1.){ float u=1.-t, w=max(1.-u*u*u*u,3e-4), h=sqrt(sqrt(w)), t1=atan(u*u*u/pow(w,.75)); vec2 g=normalize(vec2(dw,-1.));
      for(int i=0;i<3;i++){ float t2=asin(sin(t1)/(1.44+.06*float(i))); float ds=min(tan(t1-t2),1.35)*(h*84.+74.); c[i]=art(vP-g*ds)[i]; }
      c*=1.+.10*u; } else c=art(vP);
    float q=1.-uVig*.42*smoothstep(.42,.0,vP.y/(uBox.w*2.)); if(uArt!=7) c*=q*uDim;
    if(on>.5) c+=vec3(1.)*(smoothstep(2.2,0.,abs(d-1.2))*(.55+.35*sin(x*1.7+1.))+smoothstep(22.,0.,d)*.10)*(uArt==7?.5:1.);
    a=on>.5?clamp(.5+d/uPx,0.,1.):1.; o=vec4(clamp(c,0.,1.)*a,1.); if(d<0.&&on>.5) o.a=mix(.42,1.,a); return; }
  o=vec4(clamp(c,0.,1.),1.)*a; }`;

const FS_BLUR = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uTex; uniform vec2 uDir; uniform float uSig;
void main(){ vec2 uv=vec2(vUv.x,1.-vUv.y); vec3 c=vec3(0.); float w=0.;
  for(int i=-9;i<=9;i++){ float x=float(i); float g=exp(-x*x/(2.*uSig*uSig)); c+=texture(uTex,uv+uDir*x).rgb*g; w+=g; } o=vec4(c/w,1.); }`;

const FS_COPY = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uTex; void main(){ o=vec4(texture(uTex,vec2(vUv.x,1.-vUv.y)).rgb,1.); }`;

const FS_GLASS = HEAD + `
uniform sampler2D uS0,uS1,uS2,uS3; uniform vec2 uRes; uniform int uN; uniform vec4 uS[8]; uniform float uR[8]; uniform float uK;
uniform float uBevel,uThick,uDepth,uCa,uFrost,uSat,uRim,uAlpha,uMat,uGloss; uniform vec4 uTint,uRot; uniform float uAd; uniform vec3 uSh; uniform vec2 uL; uniform vec3 uPtr;
float map(vec2 p){ float d=box(p,uS[0],uR[0]);
  for(int i=1;i<uN;i++){ float e=box(p,uS[i],uR[i]); float h=max(uK-abs(d-e),0.)/max(uK,.001); d=min(d,e)-h*h*h*uK/6.; } return d; }
vec3 samp(vec2 p,float f){ vec2 uv=vec2(p.x/uRes.x,1.-p.y/uRes.y); uv=clamp(uv,.001,.999);
  if(f<1.) return mix(texture(uS0,uv).rgb,texture(uS1,uv).rgb,f);
  if(f<2.) return mix(texture(uS1,uv).rgb,texture(uS2,uv).rgb,f-1.);
  return mix(texture(uS2,uv).rgb,texture(uS3,uv).rgb,min(f-2.,1.)); }
void main(){
  float ca=clipA(vQ); float d=map(vP);
  float sh=uSh.z*(1.-smoothstep(-uSh.y*.6,uSh.y,map(vP-vec2(0.,uSh.x)))); sh+=uSh.z*.55*(1.-smoothstep(0.,uSh.y*.22,d));
  sh=min(sh,.6);
  float cov=clamp(.5-d/uPx,0.,1.);
  if(cov<=0.){ o=vec4(0.,0.,0.,sh)*ca*uAlpha; return; }
  vec2 g=vec2(map(vP+vec2(.75,0.))-map(vP-vec2(.75,0.)),map(vP+vec2(0.,.75))-map(vP-vec2(0.,.75))); g/=max(length(g),1e-4);
  vec2 G=vec2(g.x*uRot.z-g.y*uRot.w,g.x*uRot.w+g.y*uRot.z);
  /* 凸面轮廓 h(t)=(1-(1-t)^4)^(1/4)，斜率给出入射角 */
  float t=clamp(-d/uBevel,0.,1.), u=1.-t, w=max(1.-u*u*u*u,3e-4);
  float h=sqrt(sqrt(w)), slope=u*u*u/pow(w,.75)*uThick; float t1=atan(slope), s1=sin(t1);
  float path=(h*uBevel*uThick+uDepth)*uMat;
  vec3 col=vec3(0.), ws=vec3(0.); 
  for(int i=0;i<9;i++){ float x=float(i)/8.; float ior=1.5+(x-.5)*uCa; float t2=asin(s1/ior);   /* 斯涅尔定律 */
    float disp=min(tan(t1-t2),1.35)*path; vec3 wt=max(vec3(1.-x*2.2,1.-abs(x-.5)*2.4,1.-(1.-x)*2.2),0.);
    col+=samp(vQ-G*disp,uFrost)*wt; ws+=wt; }
  col/=ws;
  float lum=dot(col,vec3(.2126,.7152,.0722)); col=max(mix(vec3(lum),col,uSat),0.);
  /* 背景与文字明度接近时自动加重着色 */
  float bl=dot(samp(vQ,3.),vec3(.2126,.7152,.0722)); float need=uTint.r>.5?1.-smoothstep(.05,.62,bl):smoothstep(.22,.85,bl); col=mix(col,uTint.rgb,min(uTint.a+need*uAd,.92));
  float al=dot(G,uL), edge=pow(u,5.);
  vec3 env=samp(vQ+G*46.,3.); col=mix(col,env*1.08,edge*.30*uMat);
  col*=1.-.20*edge*smoothstep(.3,-1.,al)*uMat;
  /* 光泽 */
  vec3 nrm=normalize(vec3(G*s1,cos(t1)+.0001)); vec3 hv=normalize(vec3(uL*.95,.72)); 
  float gl=pow(max(dot(nrm,hv),0.),70.)+.45*pow(max(dot(nrm,normalize(vec3(-uL*.95,.72))),0.),90.);
  col+=gl*uGloss*uMat;
  float px=max(uPx,.5); float line=smoothstep(max(px*1.5,1.05),0.,abs(-d-max(px*.9,.55))); float pd=length(vQ-uPtr.xy); float near=exp(-pd*pd/9000.)*uPtr.z;
  float sp=(al>0.?pow(al,2.2):pow(-al,2.6)*.55)*.92+.10+near*.7;
  col+=line*sp*uRim; col+=smoothstep(9.,0.,-d)*sp*uRim*.10; col+=near*.05*uMat;
  float a=mix(sh,1.,cov); o=vec4(min(col,1.)*cov,a)*ca*uAlpha; }`;

const cv = document.createElement('canvas'); cv.id = 'lg'; cv.setAttribute('aria-hidden', 'true');
const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
const LG = window.LG = { ok: !!gl, tune: { refract: 1, thick: 1, ca: 1, frost: 1, light: -118 }, hooks: [], dirty() { rescan = true; } };
let rescan = true;
const tick = new Set(); LG.onTick = f => (tick.add(f), f); LG.offTick = f => tick.delete(f);
LG.arts = { pleats: 0, dunes: 1, arcs: 2, water: 3, balls: 4, blinds: 5, silk: 6, paper: 7, hue: 8 };
const artId = v => LG.arts[v] ?? (+v || 0);
for (const e of ['input', 'keydown', 'pointerdown', 'focusin']) document.addEventListener(e, ev => { ev.target._k = performance.now(); }, true);
/* 弹簧 */
LG.springs = window.LGTokens?.spring || { follow: { k: 420, c: 34 }, snappy: { k: 330, c: 26 }, standard: { k: 260, c: 24 }, gentle: { k: 190, c: 20 }, bouncy: { k: 170, c: 12 }, liquid: { k: 60, c: 11 } };
LG.speed = 1; /* 全局动画速度，1 为正常 */
LG.spring = (x, k = 'standard', c = 24) => { const p = LG.springs[k]; if (p) { k = p.k; c = p.c; } return { x, v: 0, t: x, k, c, step(dt) { const n = 4, h = dt * LG.speed / n; for (let i = 0; i < n; i++) { this.v += ((this.t - this.x) * this.k - this.v * this.c) * h; this.x += this.v * h; } return this.x; }, set(v) { this.x = this.t = v; this.v = 0; }, get rest() { return Math.abs(this.t - this.x) < .002 * Math.max(1, Math.abs(this.t)) && Math.abs(this.v) < .02; } }; };
const calm = matchMedia('(prefers-reduced-motion:reduce)'); LG.calm = () => calm.matches;
const ptr = { x: -999, y: -999, a: 0, on: 0 }; LG.ptr = ptr;
addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = 1; }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => ptr.on = 0);

LG.on = false; LG.setMode = () => {};
/* DOM 模式下标记哪些场景在屏幕附近，屏幕外的组件不执行动画 */
const markScenes = () => { for (const s of document.querySelectorAll('[data-scene]')) { const q = s.getBoundingClientRect(); s._on = q.bottom > -140 && q.top < innerHeight + 140; } };
if (!gl) { document.documentElement.classList.add('lg-dom', 'lg-nogl'); document.documentElement.classList.remove('lg-gl'); let l = performance.now(); (function f(n) { const dt = Math.min(.04, (n - l) / 1000 || .016); l = n; markScenes(); tick.forEach(h => h(dt, n / 1000)); requestAnimationFrame(f); })(l); return; }
document.body.append(cv);

const compile = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); return h; };
const prog = fs => { const p = gl.createProgram(); gl.attachShader(p, compile(gl.VERTEX_SHADER, VS)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, k); } return { p, u }; };
let P, vb, buf = {}, W = 0, H = 0, D = 1;
const texNew = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
const fbo = (w, h) => { w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h)); const t = texNew(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
const boot = () => { P = { item: prog(FS_ITEM), art: prog(FS_ART), blur: prog(FS_BLUR), copy: prog(FS_COPY), glass: prog(FS_GLASS) };
  vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); W = 0; rescan = true; items.forEach(i => i.tex = null); };
let items = [], maxL = 0, lost = false;
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; }); cv.addEventListener('webglcontextrestored', () => { lost = false; buf = {}; boot(); });

const size = () => { const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(LG.dpr || devicePixelRatio || 1, 2); if (w === W && h === H && d === D) return; W = w; H = h; D = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
  for (const b of Object.values(buf)) { gl.deleteTexture(b.t); gl.deleteFramebuffer(b.f); }
  const f = (s) => fbo(w * s, h * s); buf = { A: f(d), B: f(d), Z: f(d), a1: f(1), b1: f(1), a2: f(.5), b2: f(.5), a3: f(.25), b3: f(.25) }; items.forEach(i => i.key = null); };

/* ---------- 收集元素 ---------- */
const TXT = /^(text|search|email|password|number|tel|url)$/; const mirror = document.createElement('div'); mirror.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;z-index:-1'; mirror.setAttribute('aria-hidden', 'true'); document.documentElement.append(mirror);
const old = new WeakMap();
const scan = () => { rescan = false; const next = []; maxL = 0; let ord = 0;
  const seen = new Set(); const walk = (el, lvl, clip, fades, scene, turn) => {
    if (el === cv || el === mirror || /^(SCRIPT|STYLE|OPTION|TEMPLATE|NOSCRIPT)$/.test(el.tagName)) return; const d = el.dataset;
    if (d.base) lvl = +d.base; if ('scene' in d) scene = el; if ('turn' in d) turn = el; if ('fade' in d) fades = fades.concat(el);
    const add = type => { let r = old.get(el)?.[type]; if (!r) { r = { el, type }; old.set(el, { ...old.get(el), [type]: r }); } r.lvl = lvl; r.clip = clip; r.fades = fades; r.scene = scene; r.turn = turn; r.ord = ord++; next.push(r); seen.add(r); maxL = Math.max(maxL, lvl); };
    if (d.g || 'group' in d) { lvl++; add('glass'); }
    if ('f' in d) add('fill'); if (d.art) add('art'); if (d.ring) add('ring');
    if (el.tagName === 'svg') { add('icon'); return; }
    if (el.tagName === 'INPUT') { if (TXT.test(el.type)) add('input'); return; } if (el.tagName === 'TEXTAREA') { add('area'); return; }
    if (/^(IMG|VIDEO|CANVAS)$/.test(el.tagName)) { add('media'); return; }
    for (const n of el.childNodes) if (n.nodeType === 3 && n.data.trim()) { add('text'); break; }
    if ('clip' in d) { el._pc = clip; clip = el; } for (const c of el.children) walk(c, lvl, clip, fades, scene, turn); };
  walk(document.body, 0, null, [], null); for (const i of items) if (!seen.has(i)) { if (i.tex) gl.deleteTexture(i.tex); i.tex = i.key = null; } items = next; };
const onlyText = l => [...l].every(n => n.nodeType === 3);
new MutationObserver(m => { for (const r of m) { if (r.type === 'attributes') { if (r.attributeName !== 'data-turn' || r.oldValue === null) rescan = true; } else if (r.target.tagName !== 'svg' && !(onlyText(r.addedNodes) && onlyText(r.removedNodes) && old.get(r.target)?.text)) rescan = true; } }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['data-g', 'data-f', 'data-base', 'data-group', 'data-scene', 'data-turn'] });
document.fonts?.addEventListener?.('loadingdone', () => items.forEach(i => i.key = null));

/* ---------- 光栅化文字与图标（只存遮罩，颜色在着色器里给） ---------- */
const c2 = document.createElement('canvas'), cx = c2.getContext('2d', { willReadFrequently: false }), PAD = 6;
const upload = it => { it.tex ||= texNew(); gl.bindTexture(gl.TEXTURE_2D, it.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c2); };
const begin = (w, h, s) => { c2.width = Math.max(1, Math.ceil((w + PAD * 2) * s)); c2.height = Math.max(1, Math.ceil((h + PAD * 2) * s)); cx.setTransform(s, 0, 0, s, PAD * s, PAD * s); cx.fillStyle = cx.strokeStyle = '#fff'; };
const setFont = cs => { cx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; cx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing; cx.textBaseline = 'alphabetic'; };
const rng = document.createRange();
const rasterText = (it, w, h, r) => { const cs = getComputedStyle(it.el), s = it.ss; begin(w, h, s); setFont(cs); const sx = r.width / w || 1, sy = r.height / h || 1; const asc = cx.measureText('国A').fontBoundingBoxAscent;
  for (const n of it.el.childNodes) { if (n.nodeType !== 3 || !n.data.trim()) continue; const s0 = n.data; let line = '', lx = 0, ly = null;
    const flush = () => { if (line.trim()) cx.fillText(line, lx, ly + asc); line = ''; };
    for (let i = 0; i < s0.length;) { const cl = s0.codePointAt(i) > 65535 ? 2 : 1; rng.setStart(n, i); rng.setEnd(n, i + cl); const q = rng.getClientRects(); const b = q[q.length - 1]; const ch = s0.slice(i, i + cl); i += cl; if (!b || (!b.width && !ch.trim())) continue;
      const x = (b.left - r.left) / sx, y = (b.top - r.top) / sy; if (ly === null || Math.abs(y - ly) > 3) { flush(); lx = x; ly = y; } line += /\s/.test(ch) ? ' ' : ch; } flush(); }
  upload(it); };
const rasterIcon = (it, w, h) => { begin(w, h, it.ss); const cs = getComputedStyle(it.el), vb = it.el.viewBox.baseVal, k = w / (vb.width || 24); cx.scale(k, k); const lw = parseFloat(cs.strokeWidth) || 1.7; cx.lineCap = cx.lineJoin = 'round';
  for (const p of it.el.querySelectorAll('path')) { const q = new Path2D(p.getAttribute('d')); cx.globalAlpha = +(p.dataset.a || 1); cx.lineWidth = +(p.dataset.w || lw); if ('solid' in p.dataset) cx.fill(q); else { const dr = p.dataset.draw; if (dr !== undefined) { const n = p.getTotalLength(); cx.setLineDash([n * dr, n * 2]); if (+dr < .002) continue; } cx.stroke(q); cx.setLineDash([]); } } upload(it); };
const rasterInput = (it, w, h) => { const el = it.el, cs = getComputedStyle(el); begin(w, h, it.ss); setFont(cs); const pl = parseFloat(cs.paddingLeft), v = el.type === 'password' ? '•'.repeat(el.value.length) : el.value, m = cx.measureText('国A'), ctr = cs.textAlign === 'center', base = h / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2; cx.beginPath(); cx.rect(pl - 1, 0, w - pl - parseFloat(cs.paddingRight) + 2, h); cx.clip();
  const tw = cx.measureText(v || el.placeholder).width, X = ctr ? w / 2 - (v ? tw : tw) / 2 : pl - el.scrollLeft; if (v) cx.fillText(v, X, base); else { cx.globalAlpha = .5; cx.fillText(el.placeholder, X, base); cx.globalAlpha = 1; }
  if (document.activeElement === el) { const a = X + cx.measureText(v.slice(0, el.selectionStart)).width, b = X + cx.measureText(v.slice(0, el.selectionEnd)).width; if (b > a) { cx.globalAlpha = .28; cx.fillRect(a, h / 2 - 11, b - a, 22); cx.globalAlpha = 1; } else if (it.blink) cx.fillRect(a, h / 2 - 10, 1.8, 20); } upload(it); };

/* 多行输入：用一个同样式的隐藏镜像取得每个字的位置 */
const rasterArea = (it, w, h) => { const el = it.el, cs = getComputedStyle(el); for (const k of ['font', 'letterSpacing', 'padding', 'borderWidth', 'boxSizing', 'lineHeight', 'wordBreak', 'overflowWrap']) mirror.style[k] = cs[k]; mirror.style.whiteSpace = 'pre-wrap'; mirror.style.width = w + 'px'; const v = el.value; mirror.textContent = (v || el.placeholder) + '\u200b';
  begin(w, h, it.ss); setFont(cs); cx.beginPath(); cx.rect(0, 0, w, h); cx.clip(); const n = mirror.firstChild, asc = cx.measureText('国A').fontBoundingBoxAscent, sy = el.scrollTop, focus = document.activeElement === el, a = el.selectionStart, b = el.selectionEnd; if (!v) cx.globalAlpha = .5;
  for (let i = 0; i < n.data.length; i++) { rng.setStart(n, i); rng.setEnd(n, i + 1); const q = rng.getClientRects(), c = q[q.length - 1]; if (!c) continue; if (v && focus && i >= a && i < b) { cx.globalAlpha = .28; cx.fillRect(c.left, c.top - sy, c.width, c.height); cx.globalAlpha = 1; } if (/\S/.test(n.data[i]) && i < n.data.length - 1) cx.fillText(n.data[i], c.left, c.top - sy + asc); if (focus && it.blink && a === b && i === (v ? a : 0)) { cx.globalAlpha = 1; cx.fillRect(c.left, c.top - sy - 1, 1.8, c.height + 2); cx.globalAlpha = v ? 1 : .5; } }
  cx.globalAlpha = 1; upload(it); };
/* 图片、视频、画布：按 object-fit: cover 铺满 */
let warned = false; const media = it => { const { el, r } = it, img = el.tagName === 'IMG', vid = el.tagName === 'VIDEO'; const iw = img ? el.naturalWidth : vid ? el.videoWidth : el.width, ih = img ? el.naturalHeight : vid ? el.videoHeight : el.height; if (!iw || !ih || (vid && el.readyState < 2)) return;
  const key = img ? el.currentSrc || el.src : vid ? el.currentTime : 'live' in el.dataset ? time : iw + ',' + ih + (el._v || 0); if (key !== it.key) { it.key = key; it.tex ||= texNew(); gl.bindTexture(gl.TEXTURE_2D, it.tex); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el); it.bad = false; if (img) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } } catch (e) { it.bad = true; if (!warned) { warned = true; console.warn('[glass.js] 这张图片因浏览器跨域限制不能绘制：' + key + '。请用本地服务器打开页面，或换成 data: 图片。'); } } }
  const u = use(P.item); if (!setClip(u, it)) return; gl.uniform1f(u.uArc, 0); gl.uniform4f(u.uBox, r.left + r.width / 2, r.top + r.height / 2, r.width / 2, r.height / 2); gl.uniform1f(u.uRad, radius(getComputedStyle(el), r)); if (it.bad) { gl.uniform1i(u.uMode, 1); gl.uniform4f(u.uCol, .5 * it.a, .5 * it.a, .55 * it.a, it.a); } else { const s = Math.max(r.width / iw, r.height / ih); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, it.tex); gl.uniform1i(u.uTex, 0); gl.uniform1i(u.uMode, 3); gl.uniform2f(u.uUv, r.width / (iw * s), r.height / (ih * s)); gl.uniform4f(u.uCol, 1, 1, 1, it.a); } quad(u, r.left, r.top, r.width, r.height); };

/* ---------- 绘制 ---------- */
const odd = {}; const col = s => { if (!/^(rgb|color\(srgb)/.test(s)) { if (!odd[s]) { const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); c.fillStyle = s; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; odd[s] = [d[0] / 255, d[1] / 255, d[2] / 255, d[3] / 255]; } return odd[s]; } const m = s.match(/[\d.]+/g); if (!m) return [0, 0, 0, 0]; const k = s.startsWith('color(') ? 1 : 255, o = s.startsWith('color(') && isNaN(+m[0]) ? 1 : 0; return [m[o] / k, m[o + 1] / k, m[o + 2] / k, m[o + 3] === undefined ? 1 : +m[o + 3]]; };
let view = [0, 0, 1], rot = [0, 0, 1, 0], cur = null, time = 0, dark = 0;
const use = p => { if (cur !== p) { gl.useProgram(p.p); cur = p; } gl.uniform2f(p.u.uRes, W, H); gl.uniform3f(p.u.uView, ...view); gl.uniform4f(p.u.uRot, ...rot); return p.u; };
const quad = (u, x, y, w, h) => { gl.uniform4f(u.uRect, x, y, w, h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
const setClip = (u, it) => { gl.uniform1f(u.uPx, 1 / D / view[2]); if (!it.clip) { gl.uniform4f(u.uClip, 0, 0, 0, 0); return true; } const r = it.clip._r, b = it.r; if (b.right < r.left || b.left > r.right || b.bottom < r.top || b.top > r.bottom) return false; gl.uniform4f(u.uClip, r.left, r.top, r.width, r.height); gl.uniform3f(u.uClipR, parseFloat(it.clip._rad ??= getComputedStyle(it.clip).borderTopLeftRadius) || 0, 0, 0); return true; };
const radius = (cs, r) => { const v = cs.borderTopLeftRadius; return v.includes('%') ? parseFloat(v) / 100 * Math.min(r.width, r.height) : Math.min(parseFloat(v) || 0, Math.min(r.width, r.height) / 2); };
let sv = 0, sy0 = 0; /* 场景：画面以视口为画框，元素滚动时只轻微视差；滚得越快液面起伏越大 */
const scene = (it, u, id) => { const { el, r } = it, first = el.dataset.scene === 'first', top = Math.max(r.top, 0), pad = first ? 0 : 130; gl.uniform1f(u.uPx, 1 / D / view[2]); gl.uniform4f(u.uClip, 0, 0, 0, 0); gl.uniform4f(u.uEdge, r.top, (10 + Math.min(34, Math.abs(sv) * .9)) * (LG.calm() ? .6 : 1), 1, first || r.top < -140 ? 0 : 1); gl.uniform1i(u.uArt, id); gl.uniform1f(u.uSeed, +(el.dataset.seed || 0)); gl.uniform1f(u.uT, time); gl.uniform1f(u.uDim, dark ? .74 : 1); gl.uniform1f(u.uVig, first || id === 7 ? 0 : 1); gl.uniform1f(u.uAlpha, 1); const pg = Math.max(-1, Math.min(1, r.top / Math.max(r.height, H))); gl.uniform4f(u.uBox, W / 2, H / 2 + pg * H * .22, W / 2, H / 2); const y = Math.max(-2, r.top - pad); quad(u, 0, y, W, Math.min(H, r.bottom + 100) - y + 1); };
const drawItem = it => { const { el, r, type } = it, a = it.a; if (type === 'media') return media(it); if (type === 'art') { const u = use(P.art), ds = el.dataset, id = artId(ds.art); if (id === 7) gl.uniform3f(u.uPaper, ...col(getComputedStyle(el).backgroundColor)); if ('scene' in ds) return scene(it, u, id); if (!setClip(u, it)) return; gl.uniform4f(u.uEdge, 0, 0, 0, 0); gl.uniform1i(u.uArt, id); gl.uniform1f(u.uSeed, +(el.dataset.seed || 0)); gl.uniform1f(u.uT, time); gl.uniform1f(u.uDim, dark ? .80 : 1); gl.uniform1f(u.uAlpha, a); gl.uniform1f(u.uRad, radius(getComputedStyle(el), r)); gl.uniform4f(u.uBox, r.left + r.width / 2, r.top + r.height / 2, r.width / 2, r.height / 2); quad(u, r.left - 1, r.top - 1, r.width + 2, r.height + 2); return; }
  const cs = getComputedStyle(el); if (type === 'fill') { const bw = parseFloat(cs.borderTopWidth); if (bw > 0) { const c = col(cs.borderTopColor), k = c[3] * a, u = use(P.item); if (k && setClip(u, it)) { gl.uniform1i(u.uMode, 1); gl.uniform1f(u.uArc, bw); gl.uniform4f(u.uCol, c[0] * k, c[1] * k, c[2] * k, k); gl.uniform4f(u.uBox, r.left + r.width / 2, r.top + r.height / 2, r.width / 2, r.height / 2); gl.uniform1f(u.uRad, radius(cs, r)); quad(u, r.left - 1, r.top - 1, r.width + 2, r.height + 2); } } const c = col(cs.backgroundColor); if (!c[3]) return; const u = use(P.item); if (!setClip(u, it)) return; const k = c[3] * a; gl.uniform1f(u.uArc, 0); gl.uniform1i(u.uMode, 1); gl.uniform4f(u.uCol, c[0] * k, c[1] * k, c[2] * k, k); gl.uniform4f(u.uBox, r.left + r.width / 2, r.top + r.height / 2, r.width / 2, r.height / 2); gl.uniform1f(u.uRad, radius(cs, r)); quad(u, r.left - 1, r.top - 1, r.width + 2, r.height + 2); return; }
  const c = col(cs.color), k = c[3] * a; if (type === 'ring') { const u = use(P.item); if (!setClip(u, it)) return; gl.uniform1i(u.uMode, 2); gl.uniform4f(u.uCol, c[0] * k, c[1] * k, c[2] * k, k); gl.uniform4f(u.uBox, r.left + r.width / 2, r.top + r.height / 2, r.width / 2, r.height / 2); gl.uniform1f(u.uRad, +(el.dataset.w || 10)); gl.uniform1f(u.uArc, +el.dataset.ring); gl.uniform1f(u.uFrom, +(el.dataset.from || 0) * Math.PI / 180); quad(u, r.left, r.top, r.width, r.height); return; }
  const w = el.offsetWidth || r.width, h = el.offsetHeight || r.height; it.ss = D * +(el.dataset.ss || el.closest('[data-ss]')?.dataset.ss || 1);
  const key = type === 'input' || type === 'area' ? [el.value, w, it.blink = document.activeElement === el && (performance.now() - (el._k || 0)) % 1060 < 560, el.selectionStart, el.selectionEnd, el.scrollLeft + el.scrollTop, document.activeElement === el, dark].join() : w + ',' + h + ',' + (type === 'text' ? [...el.childNodes].map(n => n.nodeType === 3 ? n.data : '').join('|') + cs.fontWeight + cs.fontSize : el.innerHTML);
  if (key !== it.key) { it.key = key; (type === 'text' ? rasterText : type === 'icon' ? rasterIcon : type === 'area' ? rasterArea : rasterInput)(it, w, h, r); it.tw = c2.width / it.ss; it.th = c2.height / it.ss; }
  const u = use(P.item); if (!setClip(u, it)) return; const sx = r.width / w || 1, sy = r.height / h || 1; let x = r.left, y = r.top; if (Math.abs(sx - 1) < .002) { x = Math.round(x * D) / D; y = Math.round(y * D) / D; }
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, it.tex); gl.uniform1i(u.uTex, 0); gl.uniform1i(u.uMode, 0);
  if ('halo' in el.dataset) { gl.uniform4f(u.uCol, 0, .004, .02, .075 * a); for (let i = 0; i < 16; i++) { const q = i * 2.4, R = 1 + i * .5; quad(u, x - PAD * sx + Math.cos(q) * R, y - PAD * sy + Math.sin(q) * R + 1, it.tw * sx, it.th * sy); } } gl.uniform4f(u.uCol, c[0] * k, c[1] * k, c[2] * k, k); quad(u, x - PAD * sx, y - PAD * sy, it.tw * sx, it.th * sy); };

/* 材质预设：bevel 斜面宽 / th 曲率 / depth 厚度 / frost 模糊 0-3 / tint 着色 / rim 亮边 / sh 阴影[y,扩散,浓度] */
const M = LG.materials = {
  panel: { ad: .26, bevel: 26, th: .85, depth: 34, frost: 2.55, sat: 1.4, tint: [.52, .50], rim: .75, gloss: .10, ca: .10, sh: [14, 44, .20] },
  bar:   { ad: .30, bevel: 20, th: .95, depth: 26, frost: 1.75, sat: 1.35, tint: [.42, .42], rim: .85, gloss: .14, ca: .12, sh: [8, 28, .18] },
  btn:   { ad: .36, bevel: 18, th: 1.0, depth: 20, frost: 1.1,  sat: 1.3,  tint: [.30, .28], rim: .95, gloss: .20, ca: .14, sh: [6, 20, .17] },
  clear: { bevel: 22, th: 1.05, depth: 30, frost: .35, sat: 1.1,  tint: [.06, .08], rim: 1.0, gloss: .28, ca: .16, sh: [10, 30, .18] },
  lens:  { bevel: 16, th: 1.0, depth: 13, frost: 0,    sat: 1.05, tint: [.13, .10], rim: .95, gloss: .16, ca: .22, sh: [3, 11, .17] },
  knob:  { bevel: 14, th: 1.0, depth: 14, frost: 0,    sat: 1.1,  tint: [.92, .90], rim: .5, gloss: .12, ca: .20, sh: [3, 9, .22] },
  drop:  { bevel: 74, th: .92, depth: 62, frost: 0,    sat: 1.06, tint: [.02, .02], rim: 1.05, gloss: .50, ca: .17, sh: [26, 60, .26] },
  mini:  { ad: .34, bevel: 24, th: 1.0, depth: 22, frost: .7,   sat: 1.25, tint: [.24, .22], rim: 1.0, gloss: .24, ca: .16, sh: [8, 24, .20] },
  loupe: { bevel: 40, th: .85, depth: 44, frost: 0,    sat: 1.02, tint: [0, 0], rim: 1.1, gloss: .34, ca: .20, sh: [18, 46, .30] } };
const Sarr = new Float32Array(32), Rarr = new Float32Array(8);
const drawGlass = it => { const { el, r } = it, T = LG.tune, m = M[el.dataset.g || el.dataset.group || 'btn'], p = el._p ?? 0; let n = 0, minR = 999;
  const put = (b, cs) => { if (n > 7 || b.width < 1) return; Sarr.set([b.left + b.width / 2, b.top + b.height / 2, b.width / 2, b.height / 2], n * 4); Rarr[n] = radius(cs, b); minR = n ? Math.max(minR, Rarr[n]) : Rarr[n]; n++; };
  if ('group' in el.dataset) for (const c of el.querySelectorAll('[data-s]')) put(c.getBoundingClientRect(), getComputedStyle(c)); else put(r, getComputedStyle(el)); if (!n) return;
  const u = use(P.glass); if (!setClip(u, it)) return; const kn = el.dataset.g === 'knob' || el.dataset.g === 'lens'; 
  gl.uniform1i(u.uN, n); gl.uniform4fv(u.uS, Sarr); gl.uniform1fv(u.uR, Rarr); gl.uniform1f(u.uK, +(el.dataset.k || 0));
  gl.uniform1f(u.uBevel, Math.max(3, Math.min(m.bevel * (.6 + .4 * T.thick), minR || 6))); gl.uniform1f(u.uThick, m.th * T.thick); gl.uniform1f(u.uDepth, m.depth * T.refract * (1 + p * .5)); gl.uniform1f(u.uCa, m.ca * T.ca);
  gl.uniform1f(u.uFrost, Math.min(3, m.frost * T.frost)); gl.uniform1f(u.uSat, m.sat); gl.uniform1f(u.uRim, m.rim * (dark ? .62 : 1)); gl.uniform1f(u.uGloss, m.gloss * (dark ? .7 : 1)); gl.uniform1f(u.uAlpha, it.a); gl.uniform1f(u.uMat, T.refract * (kn ? .5 + p * .5 : 1));
  const c = 'tint' in el.dataset ? col(getComputedStyle(el).backgroundColor) : null, ta = (m.tint[dark] ?? m.tint[0]) * (kn ? 1 - p * .93 : 1), v = kn ? (dark ? (el.dataset.g === 'knob' ? .96 : .75) : 1) : dark ? .07 : 1; c ? gl.uniform4f(u.uTint, c[0], c[1], c[2], c[3]) : gl.uniform4f(u.uTint, v, v, v + (dark && !kn ? .025 : 0), ta);
  gl.uniform1f(u.uAd, m.ad && !c ? m.ad : 0); gl.uniform3f(u.uSh, m.sh[0], m.sh[1], m.sh[2] * (dark ? 1.7 : 1)); const L = T.light * Math.PI / 180; gl.uniform2f(u.uL, Math.cos(L), Math.sin(L)); gl.uniform3f(u.uPtr, ptr.x, ptr.y, ptr.a);
  const src = el._zoom ? [buf.Z, buf.Z, buf.Z, buf.a3] : [buf.B, buf.a1, buf.a2, buf.a3]; src.forEach((b, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, b.t); gl.uniform1i(u['uS' + i], i); });
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < n; i++) { const [a, b, c, d] = Sarr.subarray(i * 4, i * 4 + 4); x0 = Math.min(x0, a - c); x1 = Math.max(x1, a + c); y0 = Math.min(y0, b - d); y1 = Math.max(y1, b + d); } const e = m.sh[1] + m.sh[0] + 6; quad(u, x0 - e, y0 - e, x1 - x0 + 2 * e, y1 - y0 + 2 * e); };

const target = b => { gl.bindFramebuffer(gl.FRAMEBUFFER, b ? b.f : null); gl.viewport(0, 0, b ? b.w : cv.width, b ? b.h : cv.height); };
const full = (p, src, dst, fn) => { target(dst); gl.disable(gl.BLEND); const s = view; view = [0, 0, 1]; const u = use(p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform1i(u.uTex, 0); fn?.(u); quad(u, 0, 0, W, H); view = s; };
const blur = (src, a, b, sig) => { full(P.blur, src, b, u => { gl.uniform2f(u.uDir, 1 / b.w, 0); gl.uniform1f(u.uSig, sig); }); full(P.blur, b, a, u => { gl.uniform2f(u.uDir, 0, 1 / a.h); gl.uniform1f(u.uSig, sig); }); };

const draw = () => { size(); if (rescan) scan(); cur = null; 
  dark = getComputedStyle(document.documentElement).getPropertyValue('--lg-dark').trim() === '1' ? 1 : 0; const bg = col(getComputedStyle(document.body).backgroundColor);
  sv += ((scrollY - sy0) - sv) * .18; sy0 = scrollY;
  const vis = [], clips = new Set(), scs = new Set(), fd = new Map(); const clipR = c => { if (clips.has(c)) return c._r; clips.add(c); let r = c.getBoundingClientRect(); if (c._pc) { const q = clipR(c._pc), l = Math.max(r.left, q.left), t = Math.max(r.top, q.top), x = Math.min(r.right, q.right), y = Math.min(r.bottom, q.bottom); r = { left: l, top: t, right: x, bottom: y, width: Math.max(.01, x - l), height: Math.max(.01, y - t) }; } return c._r = r; };
  for (const it of items) { const sc = it.scene; if (sc) { if (!scs.has(sc)) { scs.add(sc); const q = sc.getBoundingClientRect(); sc._on = q.bottom > -140 && q.top < H + 140; } if (!sc._on) continue; } if (it.clip) clipR(it.clip);
    const r = it.r = it.el.getBoundingClientRect(); if (r.width < .5 || r.height < .5) { if (it.type !== 'glass' || !('group' in it.el.dataset)) continue; } const m = it.type === 'glass' ? 90 : 10; if (r.bottom < -m || r.top > H + m || r.right < -m || r.left > W + m) continue; it.a = 1; for (const f of it.fades) { if (!fd.has(f)) fd.set(f, +getComputedStyle(f).opacity); it.a *= fd.get(f); } if (it.a > .004) vis.push(it); }
  const layers = []; for (const it of vis) { const L = layers[it.lvl] ||= { g: [], c: [] }; (it.type === 'glass' ? L.g : L.c).push(it); }
  const turn = it => { const t = it.turn, d = t ? +t.dataset.turn || 0 : 0; if (!d) { rot = [0, 0, 1, 0]; return; } const q = t.getBoundingClientRect(), a = d * Math.PI / 180, o = (t.dataset.pivot || '.5,.5').split(','); rot = [q.left + q.width * o[0], q.top + q.height * o[1], Math.cos(a), Math.sin(a)]; };
  const content = L => { gl.enable(gl.BLEND); L.c.forEach(i => { turn(i); drawItem(i); }); rot = [0, 0, 1, 0]; };
  const z = vis.find(i => i.type === 'glass' && i.el._zoom); if (z && layers[0]) { const s = z.el._zoom, x = z.r.left + z.r.width / 2, y = z.r.top + z.r.height / 2; target(buf.Z); gl.clearColor(...bg); gl.clear(gl.COLOR_BUFFER_BIT); view = [x - x * s, y - y * s, s]; content(layers[0]); view = [0, 0, 1]; }
  target(buf.A); gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT);
  layers.forEach(L => { if (L.g.length) { full(P.copy, buf.A, buf.B); blur(buf.B, buf.a1, buf.b1, 1.7); blur(buf.a1, buf.a2, buf.b2, 2.8); blur(buf.a2, buf.a3, buf.b3, 3.6); target(buf.A); gl.enable(gl.BLEND); L.g.forEach(i => { turn(i); drawGlass(i); }); rot = [0, 0, 1, 0]; } target(buf.A); content(L); });
  overlay(); full(P.copy, buf.A, null); };
/* 键盘焦点环与文字选区 */
const flat = (x, y, w, h, r, c) => { const u = use(P.item); gl.uniform1f(u.uPx, 1 / D); gl.uniform1f(u.uArc, 0); gl.uniform4f(u.uClip, 0, 0, 0, 0); gl.uniform1i(u.uMode, 1); gl.uniform4f(u.uCol, c[0] * c[3], c[1] * c[3], c[2] * c[3], c[3]); gl.uniform4f(u.uBox, x + w / 2, y + h / 2, w / 2, h / 2); gl.uniform1f(u.uRad, r); quad(u, x - 1, y - 1, w + 2, h + 2); };
const overlay = () => { gl.enable(gl.BLEND); const s = getSelection(); if (s.rangeCount && !s.isCollapsed) for (const r of [...s.getRangeAt(0).getClientRects()].slice(0, 300)) if (r.bottom > 0 && r.top < H && r.width < W * .9) flat(r.left, r.top, r.width, r.height, 2, [.2, .45, 1, .26]);
  const f = document.activeElement; if (f && f !== document.body && f.matches(':focus-visible') && !(TXT.test(f.type) || f.tagName === 'TEXTAREA')) { const t = f.type === 'range' ? f.parentElement : f, r = t.getBoundingClientRect(), q = Math.min(r.height / 2, radius(getComputedStyle(t), r) || 8); flat(r.left - 3, r.top - 3, r.width + 6, r.height + 6, q + 3, [.2, .45, 1, .30]); } };

let last = performance.now(), run = true; const T0 = last;
LG.frame = (dt = 1 / 60, now = time) => { ptr.a += (ptr.on - ptr.a) * .12; time = LG.calm() ? 8 : now + 8; tick.forEach(f => f(dt, now)); if (LG.on) draw(); else { markScenes(); paintDom(); } };
/* 切换渲染方式：true 用画布绘制真折射；false 直接显示 DOM，由 CSS 皮肤决定外观 */
LG.setMode = on => { LG.on = !!on; cv.style.display = on ? '' : 'none'; const c = document.documentElement.classList; c.toggle('lg-dom', !on); c.toggle('lg-gl', !!on); if (on) { W = 0; rescan = true; document.querySelectorAll('[data-art]').forEach(e => { e.style.backgroundImage = ''; e._bk = null; }); } };
/* DOM 模式下，把程序画面渲染成静态图片作为背景，每帧最多一张 */
const shots = new Map(); let pf = null; const paintDom = () => { if (lost || LG.noArt) return; const dk = getComputedStyle(document.documentElement).getPropertyValue('--lg-dark').trim() === '1' ? 1 : 0, plain = getComputedStyle(document.documentElement).getPropertyValue('--lg-plain').trim() === '1';
  for (const el of document.querySelectorAll('[data-art]')) { const sc = 'scene' in el.dataset; if (sc && plain) continue; const r = el.getBoundingClientRect(); if (r.width < 2 || r.bottom < -200 || r.top > innerHeight + 200) continue; const id = artId(el.dataset.art); if (id === 7) continue; const w = Math.round(sc ? innerWidth : r.width), h = Math.round(sc ? innerHeight : r.height), k = [id, el.dataset.seed || 0, w, h, dk].join(); if (el._bk === k) continue;
    if (el._bk && el._bt && performance.now() - el._bt < 300) continue; el._bk = k; el._bt = performance.now(); const put = u => { if (el._bk === k) { el.style.backgroundImage = `url(${u})`; } }; if (shots.has(k)) { put(shots.get(k)); continue; }
    const d = Math.min(devicePixelRatio || 1, 1.5, 1800 / Math.max(w, h)), fw = Math.max(2, Math.round(w * d)), fh = Math.max(2, Math.round(h * d)); if (pf) { gl.deleteTexture(pf.t); gl.deleteFramebuffer(pf.f); } pf = fbo(fw, fh); gl.bindFramebuffer(gl.FRAMEBUFFER, pf.f); gl.viewport(0, 0, fw, fh); gl.disable(gl.BLEND); const sW = W, sH = H, sD = D; W = w; H = h; D = d; cur = null; view = [0, 0, 1]; const u = use(P.art); gl.uniform4f(u.uClip, 0, 0, 0, 0); gl.uniform1f(u.uPx, 1 / d); gl.uniform4f(u.uEdge, 0, 0, 0, 0); gl.uniform1i(u.uArt, id); gl.uniform1f(u.uSeed, +(el.dataset.seed || 0)); gl.uniform1f(u.uT, 8); gl.uniform1f(u.uDim, dk ? .78 : 1); gl.uniform1f(u.uAlpha, 1); gl.uniform1f(u.uRad, 0); gl.uniform4f(u.uBox, w / 2, h / 2, w / 2, h / 2); quad(u, 0, 0, w, h); W = sW; H = sH; D = sD;
    const px = new Uint8ClampedArray(fw * fh * 4); gl.readPixels(0, 0, fw, fh, gl.RGBA, gl.UNSIGNED_BYTE, px); const c = document.createElement('canvas'); c.width = fw; c.height = fh; const im = new ImageData(fw, fh); for (let y = 0; y < fh; y++) im.data.set(px.subarray((fh - 1 - y) * fw * 4, (fh - y) * fw * 4), y * fw * 4); c.getContext('2d').putImageData(im, 0, 0); c.toBlob(b => { const url = URL.createObjectURL(b); shots.set(k, url); put(url); }, 'image/jpeg', .9); return; } };
/* 连续掉帧时逐级降低内部分辨率 */
let slow = 0, warm = 0; const pace = dt => { if (warm++ < 60) return; slow = dt > .03 ? slow + 1 : Math.max(0, slow - 2); if (slow > 50) { slow = 0; warm = 0; const d = D * .8; if (d >= 1) LG.dpr = d; else if (LG.on && !LG.locked) dispatchEvent(new CustomEvent('lg:slow')); } };
const loop = n => { if (run && !lost && !document.hidden) { const dt = Math.min(.04, (n - last) / 1000); last = n; LG.frame(dt, (n - T0) / 1000); pace(dt); } else last = n; requestAnimationFrame(loop); };
LG.sim = (dt, now) => tick.forEach(f => f(dt, now)); LG.stop = () => run = false; LG.go = () => run = true;
try { boot(); if (matchMedia('(pointer:coarse)').matches) LG.dpr = Math.min(devicePixelRatio || 1, 1.6); LG.setMode(!window.LG_START_DOM); requestAnimationFrame(loop); } catch (e) { console.error(e); LG.ok = false; cv.remove(); document.documentElement.classList.add('lg-dom', 'lg-nogl'); const f = n => { markScenes(); tick.forEach(h => h(1 / 60, n / 1000)); requestAnimationFrame(f); }; requestAnimationFrame(f); }
})();
