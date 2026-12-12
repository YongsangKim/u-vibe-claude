(() => {
  const hero = document.querySelector('.hero'), bg = hero && hero.querySelector('.hero-bg');
  if (!bg) return;
  const cv = document.createElement('canvas');
  cv.className = 'hero-liquid';
  const gl = cv.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  bg.appendChild(cv);

  const fs = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uR; uniform float uT; uniform vec2 uM; uniform float uMI; uniform vec3 uP[24];
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);
 for(int i=0;i<4;i++){v+=a*n2(p);p=m*p;a*=.5;}return v;}
float field(vec2 p){
 vec2 q=vec2(fbm(p+vec2(0.,uT*.05)),fbm(p+vec2(5.2,1.3)-uT*.04));
 return fbm(p+2.6*q+vec2(1.7,9.2)+uT*.03);}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*uR)/uR.y;
 vec2 off=vec2(0.); float glow=0.;
 for(int i=0;i<24;i++){
  vec3 P=uP[i]; float age=uT-P.z;
  if(age<0.||age>2.6) continue;
  vec2 d=uv-P.xy; float L=length(d)+1e-4;
  float fr=L-age*.32;
  float w=sin(fr*42.)*exp(-fr*fr*30.)*exp(-age*1.4);
  off+=d/L*w*.05;
  glow+=exp(-L*L*60.)*exp(-age*2.5)+max(w,0.)*.9;
 }
 vec2 dm=uv-uM; off+=dm*.35*exp(-dot(dm,dm)*14.)*uMI;
 vec2 p=(uv+off)*1.7;
 float e=.006;
 float f=field(p), fx=field(p+vec2(e,0.)), fy=field(p+vec2(0.,e));
 vec3 nr=normalize(vec3((f-fx)/e*.18,(f-fy)/e*.18,1.));
 float s=.5+.5*sin(6.2831*(f*1.8+nr.x*.35));
 float m=smoothstep(.1,.9,.5+uv.x*.7+(fbm(p*.35+vec2(.25*sin(uT*.06),.2*sin(uT*.045+1.)))-.5)*.7);
 vec3 c=mix(mix(vec3(1.,.84,.94),vec3(.74,.86,1.),m),vec3(.86,.82,1.),clamp(4.*m*(1.-m),0.,1.)*.85);
 c=mix(c*.9,min(c*1.06,vec3(1.)),s);
 vec3 Ld=normalize(vec3(-.4,.6,.7));
 float sp=pow(max(dot(reflect(-Ld,nr),vec3(0.,0.,1.)),0.),36.);
 c*=.9+.16*dot(nr,Ld); c+=sp*.55;
 c+=glow*vec3(.18,.14,.25);
 gl_FragColor=vec4(c,1.);
}`;
  function sh(t, s) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.remove(); return; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n);
  const uR = U('uR'), uT = U('uT'), uM = U('uM'), uMI = U('uMI'), uP = U('uP');

  const N = 24, pts = new Float32Array(N * 3); for (let i = 0; i < N; i++) pts[i * 3 + 2] = -99;
  let pi = 0, mx = 0, my = 0, tx = 0, ty = 0, mi = 0, lastMove = -9, last = { x: 9, y: 9, t: -9 };
  const t0 = performance.now(), now = () => (performance.now() - t0) / 1000;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    const s = Math.min(devicePixelRatio || 1, 1) * (innerWidth < 720 ? 0.4 : 0.5);
    cv.width = Math.max(1, Math.round(hero.clientWidth * s)); cv.height = Math.max(1, Math.round(hero.clientHeight * s));
    gl.viewport(0, 0, cv.width, cv.height);
    if (still) draw(8);
  }
  function toUV(e) { const r = hero.getBoundingClientRect();
    return [(e.clientX - r.left - r.width / 2) / r.height, (r.height / 2 - (e.clientY - r.top)) / r.height]; }
  function addPt(x, y, t) { pts[pi * 3] = x; pts[pi * 3 + 1] = y; pts[pi * 3 + 2] = t; pi = (pi + 1) % N; last = { x, y, t }; }
  if (!still) {
    hero.addEventListener('pointermove', e => { const [x, y] = toUV(e), t = now(); tx = x; ty = y; lastMove = t;
      if (Math.hypot(x - last.x, y - last.y) > 0.06 || t - last.t > 0.25) addPt(x, y, t); });
    hero.addEventListener('pointerdown', e => { const [x, y] = toUV(e), t = now(); tx = mx = x; ty = my = y; lastMove = t;
      addPt(x, y, t); addPt(x, y, t - 0.25); });
  }

  function draw(t) {
    gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, t);
    gl.uniform2f(uM, mx, my); gl.uniform1f(uMI, mi); gl.uniform3fv(uP, pts);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  let vis = true, raf = 0;
  function loop() {
    raf = 0; if (!vis || document.hidden) return;
    const t = now();
    mx += (tx - mx) * 0.12; my += (ty - my) * 0.12;
    mi += ((t - lastMove < 1.2 ? 1 : 0) - mi) * 0.05;
    draw(t);
    raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!still && vis && !document.hidden && !raf) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(es => { vis = es[0].isIntersecting; kick(); }).observe(hero);
  document.addEventListener('visibilitychange', kick);
  addEventListener('resize', resize);
  resize(); kick();
})();
