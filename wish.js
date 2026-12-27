// The draw animation, drawn live on the graphics card: a flight over the clouds, a burning comet, a flower of light that unfolds,
// and heroes who take shape out of light and then keep moving. Every frame is new; the paintings are only the raw material.
const WGL = (() => {
  const LIB = `precision highp float;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float sq(float x){return x*x;}
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 lit(vec3 T,float x){return T*min(x,1.25)+mix(T,vec3(1.),.75)*smoothstep(.95,2.3,x)*1.1;}
vec3 over(vec3 c,vec3 a){float l=clamp(max(a.r,max(a.g,a.b))*.9,0.,.94);return c*(1.-l)+a;}
`;
  // ---- the flight: t runs from 0 to END. I: the comet takes its colour. M: it lands
  const I = 1.95, M = 3.35, END = 4.75;
  const FLY = LIB + `uniform vec2 R;uniform float t,idle;uniform vec3 C;uniform vec4 K[4];uniform vec3 KC[4];uniform sampler2D sky,com,blo;
const float I=${I.toFixed(2)},M=${M.toFixed(2)};
// a comet seen in its own frame: u runs along the tail, v across it. Everything in the tail streams backwards
float comet(vec2 d,float L,float seed,float rich){d/=L;float u=d.x,v=d.y;if(u<-.35||u>1.15||abs(v)>.5)return 0.;float e=clamp(u,0.,1.),tt=t+seed;
float w=(sin(u*8.-tt*11.)*.024+sin(u*17.-tt*18.)*.011)*smoothstep(.02,.55,u)+(ns(vec2(u*5.-tt*7.,seed+3.))-.5)*.07*e;float vv=v-w;
float s=0.;vec2 q=vec2((150.+u*1180.)/1330.,.5-vv*2.565);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 c=texture2D(com,q);s+=c.a*(.75+1.25*ns(vec2(u*15.-tt*19.,vv*34.)));}
if(rich>0.){for(int i=0;i<4;i++){float f=float(i),vi=w*(.5+.3*f)+sin(u*(7.+f)-tt*(8.+f*1.7)+f*2.1)*.075*pow(e,.6);s+=exp(-sq((v-vi)/(.006+.016*e)))*(1.-e)*smoothstep(0.,.1,u)*(.10+.62*ns(vec2(u*9.-tt*15.,f*5.)));}
float fl=ns(vec2(u*11.-tt*13.,v*16.+tt*2.))*ns(vec2(u*23.-tt*21.,v*30.));s+=smoothstep(.10,.46,fl)*exp(-sq(vv/(.035+.075*e)))*(1.-e*.9)*1.15*smoothstep(-.02,.10,u);}
s+=exp(-abs(vv)/(.020+.045*e))*pow(1.-e,1.3)*.42*smoothstep(-.03,.05,u);float r=length(d);s+=exp(-r*34.)*(1.9+.3*sin(tt*37.))+exp(-r*11.)*.30;
float an=atan(v,-u);s+=smoothstep(.45,.95,ns(vec2(an*2.6+seed,r*24.+tt*9.)))*exp(-r*19.)*.8;return s;}
void main(){float a=R.x/R.y;vec2 uv=gl_FragCoord.xy/R,p=(uv-.5)*vec2(a,1.);float e=max(0.,t-M)*(1.-idle),land=step(M,t)*(1.-idle),dv=smoothstep(I+.4,M,t)*(1.-idle),k=max(a/1.777,1.),mn=min(a,1.);
vec2 G=vec2(0.,-.05);p+=land*exp(-e*4.5)*.014*vec2(sin(t*71.),cos(t*83.));vec2 q=rt(.05*sin(t*.55)-.09*dv*(1.-land))*p;
// where the comet is: it dives in from far away, hangs in front of us, then falls to the clouds
float x1=clamp((t-.45)/1.35,0.,1.),e1=1.-pow(1.-x1,3.),x2=clamp((t-2.55)/(M-2.55),0.,1.),e2=x2*x2*x2;
vec2 H=mix(vec2(a*.5+.35,.72),vec2(-.13*mn,.03),e1)+vec2(-.035*mn,-.02)*max(0.,t-1.8)+.007*vec2(sin(t*7.1),cos(t*8.3))*x1;H=mix(H,G,e2);
float S=mix(.35,1.,e1)*(1.+.16*sin(clamp((t-1.8)/.75,0.,1.)*3.1416))*(1.-.93*e2),ang=mix(.52,.98,smoothstep(1.1,.5,a));
vec3 T=mix(vec3(.62,.80,1.),C,smoothstep(I-.06,I+.16,t));float glow=exp(-length(p-H)*2.3)*S*(1.-land)*x1;
// the landing pushes the sky outward like a wave
vec2 dG=p-G;float rG=length(dG),wv=exp(-sq((rG-e*1.5)*7.))*exp(-e*1.6)*land;q-=dG/max(rG,.001)*wv*.10;
float Z=mix(1.5,1.18,smoothstep(0.,2.6,t))+.35*dv*(1.-idle);vec2 iu=vec2(q.x/(1.777*k*Z),q.y/(k*Z))+vec2(.5+.02*sin(t*.3),mix(.63,.42,smoothstep(0.,2.9,t)));
float low=smoothstep(.42,.16,iu.y);iu+=low*.016*(vec2(fb(iu*vec2(7.,9.)+vec2(t*.4,0.)),fb(iu*vec2(7.,9.)+vec2(9.,-t*.35)))-.47)*2.;iu.y=clamp(iu.y,.004,.996);iu.x=abs(iu.x);iu.x=1.-abs(1.-iu.x);
vec3 c=texture2D(sky,vec2(iu.x,1.-iu.y)).rgb;float lum=dot(c,vec3(.33));
float st=hs(floor(iu*vec2(190.,107.)));st=step(.9935,st)*smoothstep(.45,.75,iu.y);vec2 sf=fract(iu*vec2(190.,107.))-.5;c+=st*exp(-dot(sf,sf)*38.)*(.4+.6*sin(t*3.+iu.x*400.))*.8;
c+=T*glow*(.10+low*lum*.75);c=over(c,C*land*exp(-rG*(4.2-1.2*min(e,1.)))*(.35+low*lum*.5)*min(1.,e*7.));
// clouds we fly through, streaming past the camera
vec2 V=vec2(-.06,-.08);float f=t*.30+dv*.9*(1.-idle)+e*.22,r0=length(p-V);
for(int i=0;i<4;i++){float fi=float(i),z=f+fi*.25,dp=fract(z),id=floor(z)*7.+fi*13.;vec2 g=(p-V)*mix(3.1,.32,dp)*1.5+vec2(id*1.7,id*.9);float b=fb(g+vec2(t*.10,0.)),al=smoothstep(.47,.80,b)*smoothstep(0.,.30,dp)*smoothstep(1.,.72,dp)*smoothstep(.10,.62,r0+.12*dp)*mix(.62,.32,idle);
vec3 cl=mix(vec3(.33,.31,.74),vec3(.86,.80,1.),smoothstep(.35,.85,fb(g*1.6+vec2(.35,.5)+3.)));cl=mix(cl,T+.12,clamp(glow*.9+land*exp(-rG*2.2)*.7,0.,.8));c=mix(c,cl,al);}
vec3 add=vec3(0.);
// speed lines while it falls
vec2 dv2=(p-V)/max(r0,.001);float sl=pow(ns(dv2*34.+floor(t*14.)*3.7),9.)*(.55+.9*ns(vec2(r0*5.-t*16.,dv2.x*9.)))*smoothstep(.18,.7,r0)*dv*(1.-land)*(1.-idle);add+=mix(T,vec3(1.),.35)*sl*1.1;
if(idle<.5){for(int i=0;i<4;i++){if(K[i].w>0.){float s=t-K[i].x;if(s>0.&&s<1.5){vec2 h=vec2(K[i].y*a,K[i].z)+vec2(-cos(ang),-sin(ang))*(s*s*.25+s*.62);float x=comet(rt(-ang)*(p-h),.34*K[i].w*mix(.75,1.,mn),float(i)*4.7+1.,0.);add+=lit(KC[i],x*min(1.,s*5.)*smoothstep(1.5,.95,s));}}}
if(t<M&&x1>0.){float x=comet(rt(-ang)*(p-H),S*mix(.80,1.02,mn),0.,1.);add+=lit(T,x*min(1.,x1*4.));}
// it catches fire in the colour of the best result
float g=t-I;if(g>0.&&g<1.2){float r=length(p-H);vec2 dh=(p-H)/max(r,.001);float jag=ns(dh*6.+g*3.);add+=C*(exp(-sq((r-g*(1.05+.35*jag))*26.))*exp(-g*5.)*(.5+1.3*jag)+exp(-r*5.)*exp(-g*5.)*1.1)+mix(C,vec3(1.),.6)*exp(-r*13.)*exp(-g*6.);add+=C*pow(ns(dh*7.+g*1.5),4.)*exp(-r*2.6)*exp(-g*3.2)*2.2;}
if(e>0.){float gr=1.-exp(-e*2.7),t0=atan(dG.y,dG.x);for(int i=0;i<3;i++){float n=float(i),Rf=(.62-.13*n)*gr*(1.+.45*e)*mix(.8,1.,mn),rr=rG/max(Rf,.001),dir=i==1?-1.:1.,ta=t0+n*.39+dir*(e*.42)+(1.-gr)*2.6*rr;
rr/=.42+.58*smoothstep(0.,1.,gr*1.45-.12-.06*sin(ta*2.+n*2.));if(rr<1.08){vec4 b=texture2D(blo,.5+.455*rr*vec2(cos(ta),-sin(ta)));float w=smoothstep(.2,.95,min(b.r,min(b.g,b.b))/max(max(b.r,max(b.g,b.b)),.01));
float flw=.40+1.15*ns(vec2(cos(ta),sin(ta))*(4.+rr*3.)-vec2(0.,0.)+rr*4.-e*7.);add+=mix(C,mix(C,vec3(1.),.8),w)*b.a*flw*(i==0?.95:.30);}}
vec2 dr=dG/max(rG,.001);float ray=pow(ns(rt(e*.30)*dr*6.)*ns(rt(-e*.22)*dr*13.+7.),1.5)*2.6;add+=mix(C,vec3(1.),.2)*ray*exp(-rG*1.5)*gr;add+=mix(C,vec3(1.),.8)*exp(-rG*(24.-8.*gr))*1.2+C*exp(-rG*6.)*exp(-e*3.)*.8;add+=mix(C,vec3(1.),.35)*wv*.55;}}
c=over(c,add);c=mix(c,vec3(1.,.992,.965),smoothstep(.72,1.3,e)*(1.-idle));c*=1.-.32*smoothstep(.35,.95,length((uv-.5)*vec2(1.05,1.)))*(1.-smoothstep(.6,1.2,e));
c*=mix(1.,.5,idle);gl_FragColor=vec4(c*smoothstep(0.,.35,t+idle),1.);}`;
  // ---- behind each result: the ribbon sky, alive
  const BG = LIB + `uniform vec2 R;uniform float t,hero;uniform vec3 C,E;uniform sampler2D bg,blo;uniform vec2 ct;
void main(){float a=R.x/R.y;vec2 uv=gl_FragCoord.xy/R,p=(uv-.5)*vec2(a,1.);float k=max(a/1.777,1.),hit=exp(-t*2.4);vec2 d=p-ct;float r=length(d),th=atan(d.y,d.x);
float wv=exp(-sq((r-t*1.5)*6.))*exp(-t*2.2);vec2 q=p-d/max(r,.001)*wv*.09;float Z=1.10+.16*exp(-t*1.6)+.02*sin(t*.4);
vec2 u=vec2(q.x/(1.777*k*Z),q.y/(k*Z))+vec2(mix(.80,.5,smoothstep(.6,1.4,a))+.012*sin(t*.23),.5+.010*sin(t*.31));
float am=1.+3.*hit;u+=am*vec2(sin(u.y*8.+t*1.25)+.5*sin(u.y*19.-t*2.1+u.x*6.),sin(u.x*7.-t*1.35)+.5*sin(u.x*17.+t*1.8+u.y*5.))*.0072;u=clamp(u,.003,.997);
vec3 c=texture2D(bg,vec2(u.x,1.-u.y)).rgb;float l=dot(c,vec3(.33));
c+=mix(C,vec3(1.),.35)*pow(ns(vec2(dot(u,vec2(5.,8.))-t*1.7,dot(u,vec2(-9.,6.))+ns(u*6.+t*.4)*1.2)),3.)*smoothstep(.22,.85,l)*.42*(1.-c*.5);c*=.93;
for(int i=0;i<2;i++){float f=float(i);vec2 g=vec2(p.x*(1.5+f)+t*(.16+.10*f)+hit*1.6*(1.+f),p.y*(3.+f)+f*9.);float al=smoothstep(.48,.82,fb(g))*smoothstep(.16,-.42,p.y+.10*f)*(.30-.08*f);c=mix(c,mix(c*1.25+.08,mix(vec3(.55,.52,.9),C,.35)+.12,.6),al);}
vec2 dr=d/max(r,.001);float ray=pow(ns(rt(t*.09)*dr*5.)*ns(rt(-t*.07)*dr*12.+9.),1.4)*2.4;c+=mix(C,vec3(1.),.2)*ray*exp(-r*1.6)*(.15+.9*hit)*(1.-c*.5);
if(hero>.5){float g=1.-exp(-t*2.2);for(int i=0;i<2;i++){float n=float(i),rr=r/((.52-.12*n)*g),ta=th+(i==0?1.:-1.)*t*.16+n*.4+(1.-g)*2.*rr;if(rr<1.08){vec4 b=texture2D(blo,.5+.455*rr*vec2(cos(ta),-sin(ta)));c+=mix(C,vec3(1.),.3)*b.a*(.35+1.1*ns(vec2(cos(ta),sin(ta))*(4.+rr*3.)+rr*4.-t*2.4))*(.20+.6*hit)*(1.-.4*n)*(1.-c*.45);}}}
float sl=pow(ns(vec2((p.y*.8-p.x*.35)*60.,floor(t*16.)+p.x*1.1)),10.)*exp(-t*3.6)*2.6;c+=mix(E,vec3(1.),.4)*sl;
c+=mix(C,vec3(1.),.5)*wv*.7+E*exp(-r*2.6)*(.05+.03*sin(t*1.6));c=mix(c,vec3(1.,.992,.965),exp(-t*5.5));gl_FragColor=vec4(c,1.);}`;
  // ---- the hero or item: a shape of light that fills with colour, then hair, cloth and breath keep moving
  const VS2 = 'attribute vec2 p;varying vec2 v;uniform vec4 B;uniform vec2 R,Y;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);vec2 q=vec2(p.x*B.z*.5*Y.x,p.y*B.w*.5);float c=cos(Y.y),s=sin(Y.y);q=vec2(c*q.x-s*q.y,s*q.x+c*q.y)+B.xy;gl_Position=vec4(q/R*2.-1.,0.,1.);}';
  const FIG = LIB + `varying vec2 v;uniform sampler2D art,map;uniform float t,item;uniform vec3 C,E;
void main(){vec2 u=v,m=texture2D(map,u).rg*smoothstep(0.,.05,v.x)*smoothstep(1.,.95,v.x);float w=1.+3.2*exp(-t*1.25);
u.x+=m.r*w*(sin(t*1.7+u.y*11.)*.0125+sin(t*2.9+u.y*23.+1.)*.0055);u.y+=m.r*w*sin(t*1.5+u.x*18.)*.0045;
u.x+=m.g*w*(sin(t*1.45-u.y*8.+u.x*9.)*.0150+sin(t*2.6-u.y*17.+u.x*5.)*.0060);u.y+=m.g*w*(sin(t*1.2+u.x*11.)*.0075);
if(item<.5){float b=sin(t*1.5);u.y+=smoothstep(.62,.25,u.y)*.0036*b;u.x-=(u.x-.5)*exp(-sq((u.y-.30)*7.))*.010*b;}
vec4 c=texture2D(art,u);float th=mix(-.30,1.40,clamp((t-.38)/.72,0.,1.)),x=(1.-v.y)+(fb(v*vec2(7.,9.)+vec2(0.,-t*1.5))-.47)*.42,on=smoothstep(th+.01,th-.03,x),ed=exp(-sq((x-th)*13.));
vec2 o=vec2(.006,.004);float rim=clamp(c.a-min(texture2D(art,u+vec2(o.x,-o.y)).a,texture2D(art,u-vec2(o.x,o.y)).a),0.,1.);
float fw=fb(vec2(v.x*9.+fb(v*7.+t)*1.4,v.y*6.+t*2.6));vec3 sil=c.a*mix(vec3(.07,.07,.30),C,.10+.62*smoothstep(.42,.80,fw)*smoothstep(.0,.9,v.y+.25))+rim*mix(C,vec3(1.),.5)*1.4;
vec3 r=c.rgb;float q=v.x*.7+v.y*1.3,sw=fract((t-1.3)/4.6)*4.4-.8;if(t>1.3)r+=c.a*(.05+r)*exp(-sq((q-sw)*5.5))*.24;r+=rim*E*.30*(.75+.25*sin(t*1.8));
r=mix(sil,r,on)+c.a*mix(C,vec3(1.),.45)*ed*1.5*step(.3,t);r=min(r,vec3(c.a));gl_FragColor=vec4(r,c.a)*smoothstep(0.,.10,t);}`;
  // what sways on each hero: [x, y, width, height, how much], as fractions of the painting
  const SWAY = {
    ardan: [[[.28, .17, .11, .08, .9], [.22, .2, .07, .06, 1]], [[.09, .55, .16, .2, 1], [.14, .83, .16, .14, 1], [.84, .86, .1, .11, .9]]],
    lioren: [[[.62, .17, .10, .12, .7], [.67, .28, .09, .1, 1]], [[.86, .56, .18, .24, 1], [.70, .80, .14, .14, .8], [.15, .76, .09, .14, .6]]],
    seravine: [[[.90, .35, .13, .17, 1], [.66, .17, .07, .08, .4]], [[.05, .62, .10, .20, 1], [.95, .58, .10, .25, 1], [.76, .90, .24, .09, .8]]],
    vessa: [[[.20, .15, .12, .12, .8], [.08, .33, .09, .12, 1]], [[.10, .65, .17, .22, 1], [.18, .88, .12, .1, .9]]],
    wren: [[[.42, .15, .04, .05, .5], [.285, .035, .045, .05, 1]], [[.34, .62, .05, .09, .6], [.73, .62, .12, .11, 1]]],
    corin: [[[.60, .10, .06, .05, .6]], [[.26, .71, .12, .14, 1], [.83, .71, .13, .14, 1]]]
  };
  const DEEP = { '#ffcf6a': '#ffa52b', '#b98cff': '#9552ff', '#7fc4ff': '#3f9bff', '#9fb8e8': '#5f93ee' };
  const HEX0 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const HEX = h => HEX0(DEEP[h] || h);
  let cv, gl, P = {}, T = {}, mode = null, t0 = 0, raf = 0, res = 1, full = 1, fbo = null, ftex = null, fw = 0, fh = 0, slow = [], cur = null, keep = 0, clock = null, art = null, map = null, dead = 0;
  const sheet = (img, pre) => { const o = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, o); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!pre); if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); for (const [a, b] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + a], gl[b]); return o; };
  function prog(vs, fs, names) {
    const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error('wish shader: ' + gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('wish shader: ' + gl.getProgramInfoLog(p)); const L = { p }; for (const n of names) L[n] = gl.getUniformLocation(p, n); return L;
  }
  function init() {
    if (gl || dead) return !!gl; cv = document.createElement('canvas'); cv.className = 'wgl'; cv.setAttribute('aria-hidden', 'true');
    try {
      gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) throw Error('no webgl');
      const V = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'; P.fly = prog(V, FLY, ['R', 't', 'idle', 'C', 'K', 'KC', 'sky', 'com', 'blo']); P.bg = prog(V, BG, ['R', 't', 'hero', 'C', 'E', 'bg', 'blo', 'ct']); P.copy = prog(V, 'precision mediump float;uniform vec2 R;uniform sampler2D s;void main(){gl_FragColor=texture2D(s,gl_FragCoord.xy/R);}', ['R', 's']); P.fig = prog(VS2, FIG, ['B', 'R', 'Y', 'art', 'map', 't', 'item', 'C', 'E']);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); T = { none: sheet() }; ftex = sheet(); fbo = gl.createFramebuffer(); fw = fh = 0;
    } catch (e) { console.warn(e.message); gl = null; dead = 1; return false; }
    cv.addEventListener('webglcontextlost', () => { gl = null; mode = null; T = {}; P = {}; }, { once: true }); return true;
  }
  const img = k => WISH[k], tx = k => T[k] || (img(k)?.complete && img(k).naturalWidth ? T[k] = sheet(img(k)) : T.none); // a painting joins the scene the moment it arrives; until then the light is drawn without it
  const bind = (n, o, l) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, o); gl.uniform1i(l, n); };
  function weights(h) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), W = 128, H = 192; c.width = W; c.height = H; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
    (SWAY[h] || [[], []]).forEach((L, k) => L.forEach(([a, b, rx, ry, s]) => { x.save(); x.translate(a * W, b * H); x.scale(rx * W, ry * H); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); for (let i = 0; i <= 8; i++) { const q = i / 8; g.addColorStop(q, `rgba(${k ? '0,255,0' : '255,0,0'},${s * (1 - q * q) ** 1.4})`); } x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); })); return c;
  }
  function draw(t) {
    const W = Math.max(2, Math.round(innerWidth * full)), H = Math.max(2, Math.round(innerHeight * full)), w = Math.max(2, Math.round(innerWidth * res)), h = Math.max(2, Math.round(innerHeight * res)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    // the light and the sky are drawn on a smaller sheet when the device needs it; heroes are always drawn at full sharpness on top
    gl.disable(gl.BLEND); if (fw !== w || fh !== h) { fw = w; fh = h; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ftex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ftex, 0); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, w, h); const out = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(P.copy.p); gl.uniform2f(P.copy.R, W, H); bind(0, ftex, P.copy.s); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    if (mode === 'fly' || mode === 'idle') {
      const L = P.fly; gl.useProgram(L.p); gl.uniform2f(L.R, w, h); gl.uniform1f(L.t, mode === 'idle' ? 40 + t : t); gl.uniform1f(L.idle, mode === 'idle' ? 1 : 0); gl.uniform3fv(L.C, cur.c); gl.uniform4fv(L.K, cur.k); gl.uniform3fv(L.KC, cur.kc); bind(0, tx('sky'), L.sky); bind(1, tx('comet5'), L.com); bind(2, tx('bloom5'), L.blo); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); out(); return;
    }
    const A = W / H, pc = A > .85, ah = cur.item ? Math.min(H * .52, W * .66) : pc ? H * 1.5 : Math.min(H * .84, W * 1.5 * 1.03), aw = cur.item ? ah * cur.r : ah * cur.r, go1 = 1 - Math.pow(1 - Math.min(1, t / 1.15), 4), zoom = 1 + (cur.item ? .5 : .30) * (1 - go1) + .018 * Math.min(1, t / 9), bx = W * (pc ? .555 : .5);
    let by = cur.item ? H * .53 : pc ? H * .94 - ah / 2 : H * .845 - ah / 2; if (!cur.item) by += ah * (pc ? .30 : .12) * (1 - go1); else by += Math.sin(t * 1.7) * H * .012;
    const ct = [(bx / W - .5) * A, cur.item ? .03 : pc ? .13 : .14], L = P.bg; gl.useProgram(L.p); gl.uniform2f(L.R, w, h); gl.uniform1f(L.t, t); gl.uniform1f(L.hero, cur.star > 3 ? 1 : 0); gl.uniform3fv(L.C, cur.c); gl.uniform3fv(L.E, cur.e); gl.uniform2fv(L.ct, ct); bind(0, tx('bg' + cur.tone), L.bg); bind(1, tx('bloom5'), L.blo); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); out();
    if (!art) return; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const F = P.fig; gl.useProgram(F.p); gl.uniform2f(F.R, W, H); gl.uniform4f(F.B, bx + (cur.item ? 0 : W * .10 * (1 - go1)), by, aw * zoom, ah * zoom);
    gl.uniform2f(F.Y, cur.item ? Math.cos((1 - go1) * 6.283 + Math.sin(t * .9) * .42) : 1, cur.item ? Math.sin(t * 1.1) * .05 : Math.sin(t * .75) * .004); gl.uniform1f(F.t, t); gl.uniform1f(F.item, cur.item ? 1 : 0); gl.uniform3fv(F.C, cur.c); gl.uniform3fv(F.E, cur.e); bind(0, art, F.art); bind(1, map, F.map); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  let prev = 0;
  function loop(now) {
    raf = 0; if (!gl || !mode || !cv.isConnected) { mode = null; return; }
    if (prev && now - prev < 1500) { slow.push(now - prev); if (slow.length >= 14) { const m = slow.slice().sort((a, b) => a - b)[7]; slow = []; if (m > 26 && res > .34) keep = res = Math.max(.34, res * .74); } } prev = now; // a slower phone gets a softer picture, never a stuttering one
    draw(clock ?? (now - t0) / 1000); raf = requestAnimationFrame(loop);
  }
  const play = m => { mode = m; t0 = performance.now(); prev = 0; slow = []; if (!raf) raf = requestAnimationFrame(loop); };
  const none = [new Float32Array(16), new Float32Array(12)];
  return {
    I, M, END, get ok() { return !!gl; }, get mode() { return mode; }, set clock(v) { clock = v; }, get res() { return res; },
    open(sc) { if (!init()) return false; full = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 2 : 1.5); res = keep || Math.min(full, innerWidth < 700 ? 1.3 : 1280 / Math.max(innerWidth, 1)); const s = $('.wsky', sc); s ? s.replaceWith(cv) : sc.prepend(cv); return true; },
    fly(col, side) { const k = new Float32Array(16), kc = new Float32Array(12); side.slice(0, 4).forEach((c, i) => { k.set([[.15, .34, .66, 1], [.55, .62, .50, .8], [.95, .12, .70, .9], [1.25, .66, .30, .65]][i], i * 4); kc.set(HEX(c), i * 3); }); cur = { c: HEX(col), k, kc }; play('fly'); },
    show(o, im, col, el) { if (art) gl.deleteTexture(art); if (map) gl.deleteTexture(map); art = im?.complete && im.naturalWidth ? sheet(im, 1) : null; map = sheet(weights(o.k === 'char' ? o.id : '')); cur = { c: HEX(col), e: HEX(el), star: o.star, tone: Math.max(3, o.star), item: o.k !== 'char', r: im?.naturalWidth ? im.naturalWidth / im.naturalHeight : 1 }; play('show'); return !!art; },
    idle(sc) { if (!gl) return false; cur = { c: [1, .8, .5], k: none[0], kc: none[1] }; const s = $('.wsky', sc); if (s) s.replaceWith(cv); play('idle'); return true; }
  };
})();
// flames on the 4 and 5 star cards: the painted fire, licking upward
function burn(sc) {
  const L = [...sc.querySelectorAll('canvas.wglow')].map((c, i) => ({ c, x: c.getContext('2d'), k: +c.dataset.g, s: i * 1.7 })); if (!L.length) return; for (const f of L) { f.c.width = 160; f.c.height = 336; }
  const run = now => {
    if (!L[0].c.isConnected) return; const t = now / 1000;
    for (const { c, x, k, s } of L) {
      const im = WISH['glow' + k]; if (!im?.complete || !im.naturalWidth) continue; const W = c.width, H = c.height, kx = im.naturalWidth / W, ky = im.naturalHeight / H; x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
      for (let pass = 0; pass < 2; pass++) for (let y = 0; y < H; y += 4) {
        const u = y / H, q = t * (pass ? 1.5 : 1) + s + pass * 3, off = Math.sin(u * 15 + q * 6.2) * 3.4 + Math.sin(u * 33 + q * 10.5) * 1.7, up = Math.sin(u * 9 + q * 3.1) * 7 + Math.sin(u * 21 + q * 6.7) * 3.5, wd = 1 + .045 * Math.sin(u * 12 + q * 5), sy = Math.max(0, Math.min(H - 4, y + up));
        x.globalAlpha = Math.max(0, Math.min(1, (pass ? .42 : .8) * (.72 + .5 * Math.sin(u * 11 + q * 7.3 + Math.sin(q * 2.3) * 2)))); x.drawImage(im, 0, sy * ky, im.naturalWidth, 4 * ky, W / 2 - W * wd / 2 + off, y, W * wd, 4);
      }
    }
    requestAnimationFrame(run);
  }; requestAnimationFrame(run);
}
