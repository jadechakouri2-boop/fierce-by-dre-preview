(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,81705,e=>{"use strict";var a=e.i(43476),t=e.i(71645),l=e.i(75056),o=e.i(98903),r=e.i(38408),i=e.i(90072);let u=`
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0 - 2.0*f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}`,n=`
uniform float uTime;
uniform vec2 uSize;
uniform vec2 uPointer;
uniform float uPress;
uniform float uRoll;
uniform vec2 uTilt;
uniform float uAmp;
uniform float uFreq;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vP;
varying float vRolled;
${u}

float drape(vec2 p){
  float t = uTime*0.22;
  vec2 anchor = vec2(uTilt.x*0.8, uSize.y*1.25);
  vec2 r = p - anchor;
  float dist = length(r);
  float ang = atan(r.x, -r.y);
  float warp = (noise(p*0.55 + vec2(t*0.7, -t*0.4)) - 0.5)*1.6;
  float x = ang*uFreq + warp + dist*0.9 + sin(t*1.1 + p.y*0.6)*0.45;
  float big = sin(x);
  float med = sin(x*2.1 + 1.7 + warp*1.2)*0.3;
  float h = big*0.85 + med - 0.2*big*abs(big);
  h *= 0.45 + 0.55*smoothstep(0.0, uSize.y*1.8, dist);
  h += sin(p.x*0.8 + t*2.0)*sin(p.y*0.6 - t*1.5)*0.35;
  h *= uAmp;
  vec2 dp = p - uPointer;
  float d2 = dot(dp, dp);
  h -= uPress*exp(-d2*3.0)*0.42;
  float d = sqrt(d2);
  h += uPress*sin(d*9.0 - uTime*6.0)*exp(-d*1.6)*0.035;
  return h;
}

vec3 shape(vec2 p, out float rolled){
  float h = drape(p);
  float R = uSize.y*0.075;
  float e = uRoll*uRoll*(3.0 - 2.0*uRoll);
  float rollY = mix(-uSize.y*0.5 - 0.05, uSize.y*0.5 + R*2.6 + 0.5, e);
  float s = rollY - p.y;
  rolled = 0.0;
  if (s > 0.0) {
    float th = s/R;
    float r = R/(1.0 + th*0.045);
    float fade = clamp(1.0 - th*0.6, 0.0, 1.0);
    rolled = clamp(th/3.14159, 0.0, 1.0);
    return vec3(p.x, rollY - r*sin(th), r - r*cos(th) + h*fade);
  }
  return vec3(p, h);
}

void main(){
  vec2 p = position.xy;
  float rl, a, b;
  vec3 P = shape(p, rl);
  float e = 0.012;
  vec3 Px = shape(p + vec2(e, 0.0), a);
  vec3 Py = shape(p + vec2(0.0, e), b);
  vec3 N = normalize(cross(Px - P, Py - P));
  vUv = uv;
  vN = normalize(normalMatrix*N);
  vRolled = rl;
  vec4 mv = modelViewMatrix*vec4(P, 1.0);
  vP = mv.xyz;
  gl_Position = projectionMatrix*mv;
}`,v=`
uniform vec3 uColor;
uniform vec3 uBack;
uniform sampler2D uMap;
uniform float uHasMap;
uniform vec2 uMapScale;
uniform vec2 uTilt;
uniform float uWeave;
uniform float uFade;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vP;
varying float vRolled;

vec3 aces(vec3 x){ return clamp((x*(2.51*x + 0.03))/(x*(2.43*x + 0.59) + 0.14), 0.0, 1.0); }

void main(){
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(-vP);
  vec3 L = normalize(vec3(-0.55 + uTilt.x*0.5, 0.7 + uTilt.y*0.4, 0.75));
  vec3 F = normalize(vec3(0.7, -0.2, 0.8));

  vec2 w = vUv*vec2(uWeave, uWeave*0.62);
  float aa = clamp(1.0 - max(fwidth(w.x), fwidth(w.y))*2.5, 0.0, 1.0);
  float tw = sin((w.x + w.y*0.5)*6.2831853);

  vec3 alb = gl_FrontFacing ? uColor : uBack;
  if (uHasMap > 0.5 && gl_FrontFacing) {
    vec2 m = (vUv - 0.5)*uMapScale + 0.5;
    alb = pow(texture2D(uMap, m).rgb, vec3(2.2));
  }
  alb *= 1.0 + tw*0.035*aa;

  float wrap = max((dot(N, L) + 0.35)/1.35, 0.0);
  float fill = max((dot(N, F) + 0.6)/1.6, 0.0);
  vec3 col = alb*(wrap*1.08 + fill*0.28);

  vec3 T = normalize(vec3(0.0, 1.0, 0.0) - N*N.y);
  vec3 H = normalize(L + V);
  float th = dot(T, H);
  float an = pow(sqrt(max(1.0 - th*th, 0.0)), 70.0);
  col += vec3(1.0, 0.98, 0.95)*an*0.2;
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  col += alb*rim*0.16;
  col *= 1.0 - vRolled*0.22;

  col = aces(col*1.02);
  col = pow(col, vec3(1.0/2.2));
  gl_FragColor = vec4(col, uFade);
}`,c=e=>new i.Es(e).convertSRGBToLinear();function s({progress:e,tilt:l,onReady:u,mapUrl:p}){let{viewport:f,size:m,gl:h}=(0,r.f)(),d=(0,t.useRef)(null),x=(0,t.useRef)(0),w=(0,t.useRef)({x:0,y:-10,tx:0,ty:-10,press:0,target:0,last:0}),g=1.16*f.width,y=1.16*f.height,M=g/y,P=m.width<768?120:110,R=Math.round(P*Math.min(2.2,Math.max(.55,M))),T=(0,t.useMemo)(()=>new i.CQ(g,y,R,P),[g,y,R,P]),b=(0,t.useMemo)(()=>({uTime:{value:0},uSize:{value:new i.wq(g,y)},uPointer:{value:new i.wq(0,-10)},uPress:{value:0},uRoll:{value:0},uTilt:{value:new i.wq},uAmp:{value:.17},uFreq:{value:9.5},uColor:{value:c("#ECE6DC")},uBack:{value:c("#D9D1C4")},uMap:{value:null},uHasMap:{value:0},uMapScale:{value:new i.wq(1,1)},uWeave:{value:220},uFade:{value:1}}),[]);b.uSize.value.set(g,y);let z=(0,t.useMemo)(()=>new i.Zg({vertexShader:n,fragmentShader:v,uniforms:b,side:i.Vs,transparent:!0}),[b]);return(0,t.useEffect)(()=>()=>z.dispose(),[z]),(0,t.useEffect)(()=>()=>T.dispose(),[T]),(0,t.useEffect)(()=>{if(!p)return;let e=new i.H5().load(p,e=>{let a=e.image,t=a.width/a.height;b.uMapScale.value.set(t>M?M/t:1,t>M?1:t/M),b.uHasMap.value=1});return e.colorSpace=i.nj,b.uMap.value=e,()=>e.dispose()},[p,M,b]),(0,t.useEffect)(()=>{let e=h.domElement,a=a=>{let t=e.getBoundingClientRect(),l=(a.clientX-t.left)/t.width*2-1,o=-((a.clientY-t.top)/t.height*2-1),r=w.current,i=Math.max(-1,Math.min(1,l))*f.width*.5,u=Math.max(-1,Math.min(1,o))*f.height*.5,n=Math.hypot(i-r.tx,u-r.ty);r.tx=i,r.ty=u,r.target=l>-1&&l<1&&o>-1&&o<1?Math.min(1,.45+2.2*n):0,r.last=performance.now()},t=()=>w.current.target=0;return window.addEventListener("pointermove",a,{passive:!0}),window.addEventListener("pointerdown",a,{passive:!0}),document.documentElement.addEventListener("pointerleave",t),()=>{window.removeEventListener("pointermove",a),window.removeEventListener("pointerdown",a),document.documentElement.removeEventListener("pointerleave",t)}},[h,f.width,f.height]),(0,o.f)((a,t)=>{let o=Math.min(t,1/30),r=w.current;performance.now()-r.last>900&&(r.target=Math.min(r.target,.3)),r.x+=(r.tx-r.x)*(1-Math.exp(-(7*o))),r.y+=(r.ty-r.y)*(1-Math.exp(-(7*o))),r.press+=(r.target-r.press)*(1-Math.exp(-(4*o))),b.uTime.value+=o,b.uPointer.value.set(r.x,r.y),b.uPress.value=r.press,b.uRoll.value+=(e.current-b.uRoll.value)*(1-Math.exp(-(10*o))),d.current&&(d.current.rotation.x=-(.32*Math.sin(Math.min(1,b.uRoll.value)*Math.PI)));let i=l.current;b.uTilt.value.x+=(i.x-b.uTilt.value.x)*(1-Math.exp(-(3*o))),b.uTilt.value.y+=(i.y-b.uTilt.value.y)*(1-Math.exp(-(3*o))),x.current<3&&3==++x.current&&u(),a.invalidate()}),(0,a.jsx)("mesh",{ref:d,geometry:T,material:z})}e.s(["default",0,function({active:e,...t}){return(0,a.jsx)(l.f,{className:"!absolute inset-0",dpr:[1,1.75],frameloop:e?"always":"never",gl:{antialias:!0,alpha:!0,powerPreference:"high-performance"},camera:{fov:35,position:[0,0,10],near:.1,far:50},"aria-hidden":"true",children:(0,a.jsx)(s,{...t})})}])},87443,function(e){e.n(e.i(81705))}]);