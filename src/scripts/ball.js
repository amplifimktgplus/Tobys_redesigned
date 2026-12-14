/* ball.js: the ball. Raw WebGL, one fragment shader: a lit sphere with procedural skins (basketball, volleyball, tennis,
   pickleball, padel, Toby's dots). Drag to spin, the light follows the pointer, it only draws while it is on screen. */
(function (W, d) {
  'use strict';
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform mat3 R;uniform vec3 L;uniform float A,B,M,T;
  float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
  float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float ln(float x,float w){return smoothstep(w,w*.45,abs(x));}
  /* c = colour, returns bump height */
  float basket(vec3 q,out vec3 c,out float g){float s=ln(q.x,.02);s=max(s,ln(q.y,.02));float r=length(q.yz);s=max(s,ln(abs(q.x)-.64-.0*r,.02));vec3 k=q*46.;float pb=n3(k)*.6+n3(k*1.9)*.4;c=mix(vec3(.80,.31,.10),vec3(.93,.42,.15),n3(q*3.));c*=.9+.16*pb;c=mix(c,vec3(.055,.035,.03),s);g=.28*(1.-s);return pb*.55*(1.-s)-s*1.6;}
  float volley(vec3 q,out vec3 c,out float g){vec3 a=abs(q);float u,w;float f;if(a.x>a.y&&a.x>a.z){u=q.y/a.x;w=q.z/a.x;f=0.;}else if(a.y>a.z){u=q.z/a.y;w=q.x/a.y;f=1.;}else{u=q.x/a.z;w=q.y/a.z;f=2.;}float m=u*1.5;float t=abs(m)<.5?1.:(m>0.?2.:0.);float e=max(ln(abs(m)-.5,.045),max(smoothstep(.955,.985,abs(u)),smoothstep(.955,.985,abs(w))));vec3 Y=vec3(.99,.76,.08),Bl=vec3(.07,.21,.62),Wh=vec3(.96,.95,.92);c=t==1.?Y:(mod(t+f,3.)<1.?Bl:(mod(t+f,3.)<2.?Wh:Bl));c*=.94+.08*n3(q*60.);c=mix(c,c*.28,e);g=.42;return n3(q*70.)*.16-e*1.3;}
  float tennis(vec3 q,out vec3 c,out float g){float f=q.z-1.28*q.x*q.y*1.9;float s=ln(f/(1.+1.2*abs(q.x*q.y)),.07);float z=n3(q*38.)*.5+n3(q*90.)*.5;c=mix(vec3(.74,.88,.12),vec3(.86,.98,.26),z);c=mix(c,vec3(.95,.96,.9),s);g=.04;return z*.95*(1.-s)-s*.7;}
  float holes(vec3 q,float N,float r){float b=0.;for(int i=0;i<40;i++){float k=float(i);if(k>=N)break;float y=1.-2.*(k+.5)/N;float a=k*2.39996323;float s=sqrt(1.-y*y);b=max(b,dot(q,vec3(cos(a)*s,y,sin(a)*s)));}return smoothstep(r-.006,r+.006,b);}
  float pickle(vec3 q,out vec3 c,out float g){float o=holes(q,40.,.986);c=vec3(.84,.98,.12);float i=holes(-q*.98+vec3(.02),40.,.984);c=mix(c,mix(vec3(.30,.38,.02),vec3(.62,.74,.06),i),o);g=.5*(1.-o);return -o*2.4;}
  float dots(vec3 q,out vec3 c,out float g){float z=abs(q.z);vec2 p=vec2(q.x*(q.z>0.?1.:-1.),q.y)/max(z,.001);p.x-=p.y*.2;vec2 k=p/.46;vec2 id=floor(k+.5);vec2 f=(k-id);float on=step(abs(id.x),1.)*step(abs(id.y),1.)*step(.2,z);float D=smoothstep(.44,.41,length(f))*on;float T1=(id.y>.5||abs(id.x)<.5)?1.:0.;c=mix(vec3(.048,.247,.737),mix(vec3(.58),vec3(1.),T1),D);c*=.96+.06*n3(q*50.);g=.55;return D*.3;}
  float padel(vec3 q,out vec3 c,out float g){float b=tennis(q.yzx,c,g);c=mix(c,vec3(.80,.95,.16),.35);return b;}
  float skin(float k,vec3 q,out vec3 c,out float g){if(k<.5)return basket(q,c,g);if(k<1.5)return volley(q,c,g);if(k<2.5)return tennis(q,c,g);if(k<3.5)return pickle(q,c,g);if(k<4.5)return dots(q,c,g);return padel(q,c,g);}
  float S(vec3 q,out vec3 c,out float g){if(M<.002)return skin(A,q,c,g);if(M>.998)return skin(B,q,c,g);float t=q.y*.5+.5+.08*sin(q.x*9.+q.z*7.);return t<M*1.2-.1?skin(B,q,c,g):skin(A,q,c,g);}
  void main(){vec2 p=v*1.06;float r=dot(p,p);if(r>1.02){gl_FragColor=vec4(0.);return;}float z=sqrt(max(0.,1.-r));vec3 N=vec3(p,z),q=R*N,c,c2;float g,g2;float b=S(q,c,g);float e=.006;vec3 tx=normalize(vec3(z+.001,0.,-p.x)),ty=normalize(cross(N,tx));float bx=S(normalize(R*(N+tx*e)),c2,g2),by=S(normalize(R*(N+ty*e)),c2,g2);vec3 n=normalize(N-(tx*(bx-b)+ty*(by-b))*.16);vec3 l=normalize(L);float df=max(dot(n,l),0.),wr=max(dot(n,l)*.5+.5,0.);vec3 H=normalize(l+vec3(0.,0.,1.));float sp=pow(max(dot(n,H),0.),26.)*g*1.15;float rim=pow(1.-z,3.2);vec3 col=c*(.16+.22*wr*wr+.98*df)+vec3(sp)*vec3(1.,.96,.88)+rim*vec3(.20,.36,.86)*.55;col+=c*max(dot(n,vec3(-.2,-1.,.1)),0.)*.10;col=col/(1.+col*.16);col=pow(clamp(col,0.,1.),vec3(.94));float a=smoothstep(1.0,.972,r);gl_FragColor=vec4(col*a,a);}`;
  const IDS = { basketball: 0, volleyball: 1, tennis: 2, pickleball: 3, dots: 4, padel: 5 };
  const RM = d.documentElement.classList.contains('rm');
  const mul = (a, b) => { const o = new Float32Array(9); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]; return o; };
  const rot = (x, y) => { const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y); return mul(new Float32Array([1, 0, 0, 0, cx, sx, 0, -sx, cx]), new Float32Array([cy, 0, -sy, 0, 1, 0, sy, 0, cy])); };
  function Ball(cv) {
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }); if (!gl) { cv.classList.add('no-gl'); return null; }
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['R', 'L', 'A', 'B', 'M', 'T'].forEach((k) => { U[k] = gl.getUniformLocation(pr, k); });
    const me = { R: rot(.42, -.5), vx: .1, vy: RM ? 0 : .5, lx: .45, ly: .6, tx: .45, ty: .6, a: IDS[cv.dataset.ball] || 0, b: IDS[cv.dataset.ball] || 0, m: 1, on: false, hop: 0 };
    let last = 0, raf = 0, drag = null;
    const size = () => { const k = Math.min(W.devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * k), h = Math.round(cv.clientHeight * k); if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } };
    function draw(t) {
      raf = 0; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
      if (!drag) { me.R = mul(rot(me.vx * dt, me.vy * dt), me.R); me.vy += ((RM ? 0 : .5) - me.vy) * dt * .9; me.vx += ((RM ? 0 : .06) - me.vx) * dt * .9; }
      me.lx += (me.tx - me.lx) * .08; me.ly += (me.ty - me.ly) * .08; if (me.m < 1) me.m = Math.min(1, me.m + dt * 2.2);
      size(); gl.uniformMatrix3fv(U.R, false, inv(me.R)); gl.uniform3f(U.L, me.lx, me.ly, .72); gl.uniform1f(U.A, me.a); gl.uniform1f(U.B, me.b); gl.uniform1f(U.M, me.m); gl.uniform1f(U.T, t / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (me.on && (!RM || drag || me.m < 1 || Math.abs(me.vx) + Math.abs(me.vy) > .01)) raf = requestAnimationFrame(draw);
    }
    const inv = (m) => new Float32Array([m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]);
    const kick = () => { if (me.on && !raf) { last = performance.now(); raf = requestAnimationFrame(draw); } };
    new IntersectionObserver((e) => { me.on = e[0].isIntersecting; kick(); }, { rootMargin: '80px' }).observe(cv); W.addEventListener('resize', kick, { passive: true });
    W.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); if (!me.on) return; me.tx = Math.max(-1.2, Math.min(1.2, (e.clientX - r.left - r.width / 2) / (r.width * 1.1))); me.ty = Math.max(-1.1, Math.min(1.1, -(e.clientY - r.top - r.height / 2) / (r.height * 1.1))); if (RM) kick(); }, { passive: true });
    cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, t: performance.now() }; cv.setPointerCapture(e.pointerId); kick(); });
    cv.addEventListener('pointermove', (e) => { if (!drag) return; const k = 2.6 / cv.clientWidth, dx = (e.clientX - drag.x) * k, dy = (e.clientY - drag.y) * k, n = performance.now(), dt = Math.max(.008, (n - drag.t) / 1000); me.R = mul(rot(dy, dx), me.R); me.vy = me.vy * .6 + (dx / dt) * .4; me.vx = me.vx * .6 + (dy / dt) * .4; drag = { x: e.clientX, y: e.clientY, t: n }; kick(); });
    const up = () => { if (!drag) return; drag = null; me.vx = Math.max(-9, Math.min(9, me.vx)); me.vy = Math.max(-9, Math.min(9, me.vy)); kick(); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    me.skin = (k) => { const n = IDS[k]; if (n == null || n === me.b) return; me.a = me.b; me.b = n; me.m = RM ? 1 : 0; me.vy += RM ? 0 : 5; cv.dataset.ball = k; kick(); }; me.spin = (v) => { me.vy += v; kick(); };
    return me;
  }
  W.TBall = { all: new Map() }; d.querySelectorAll('canvas[data-ball]').forEach((c) => { const b = Ball(c); if (b) W.TBall.all.set(c, b); });
})(window, document);
