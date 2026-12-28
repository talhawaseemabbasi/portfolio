(() => {
  const $ = (s) => document.querySelector(s);
  const hero = $('.hero'), cv = $('#gl');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) { hero.classList.add('ready'); return; }

  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
  uniform sampler2D T;uniform vec2 R;uniform vec4 B;uniform vec2 M;uniform float t,D,I,W,H;
  float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
  vec4 S(vec2 u){if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);vec4 c=texture2D(T,u);return vec4(c.rgb*c.a,c.a);}
  void main(){
    vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
    vec2 u=(p-B.xy)/B.zw;
    float cell=max(4.,B.w/150.);
    vec2 id=floor(p/cell),cp=(id+.5)*cell,cu=(cp-B.xy)/B.zw;
    float h=h1(id);

    /* light that crosses the portrait: W is where it is, H how strong */
    float wave=H*smoothstep(.17,0.,abs(cu.x+(cu.y-.4)*.22-W));
    /* the cursor breaks the image into pixels */
    float near=smoothstep(B.w*.17,0.,distance(cp,M))*.95;
    float k=clamp(max(max(wave*.62,near),1.-I),0.,1.);

    vec2 big=(floor(p/(cell*3.))+.5)*cell*3.;
    vec2 pu=h1(floor(p/(cell*3.))+7.)<k*k*.75?(big-B.xy)/B.zw:cu;
    vec4 c=h<k*1.05?S(pu):S(u);

    /* arrival: rows of pixels switch on from the dark */
    c*=step(h1(id+3.),I*1.25-.12*(1.-I)*abs(cu.y-.35));

    /* pieces that have broken off the outline */
    vec3 sh=vec3(0.);
    vec2 dir=normalize(cu-vec2(.485,.42)+vec2(.0001));dir.y*=.55;
    float field=ns(id*.11+vec2(-t*.25,t*.08));
    float lift=.30+.55*wave+.7*near+.9*(1.-I);
    for(int i=1;i<8;i++){
      float f=float(i),d=f*.024;
      vec4 s=S(cu-dir*d+vec2(0.,(h1(id+f)-.5)*.02));
      float on=step(1.-lift*pow(1.-f/8.5,1.7)*smoothstep(.36,.8,field),h1(id+f*11.));
      sh=max(sh,s.rgb*s.a*on*(1.45-f*.12));
    }
    vec3 col=c.rgb+sh*(1.-c.a)*smoothstep(.93,.6,cu.y)*smoothstep(-.035,.05,cu.y);

    /* light on glass */
    float lum=dot(c.rgb,vec3(.3,.59,.11));
    col+=c.rgb*wave*.22;
    vec2 lid=vec2(floor(p.x/(cell*2.)),0.);
    float lh=h1(lid+floor(t*.5)*.0+5.);
    float ln=step(.86,lh)*step(abs(fract(p.x/(cell*2.))-.5),.5/(cell*2.)*D);
    float seg=smoothstep(.16+.2*h1(lid+1.),.2+.2*h1(lid+1.),cu.y)*smoothstep(.72,.5,cu.y+.2*h1(lid+2.));
    col+=vec3(.8,.88,1.)*ln*seg*H*smoothstep(.24,0.,abs(cu.x-W))*.75;

    /* a breath of cold light behind the shoulders, and film grain */
    float gd=length((u-vec2(.49,.55))*vec2(1.,1.25));
    col+=vec3(.035,.05,.085)*smoothstep(.72,.1,gd)*(1.-c.a)*I;
    col+=(h1(p+fract(t)*91.)-.5)*.028*step(.02,lum+gd*.0);
    gl_FragColor=vec4(col,1.);
  }`;
  const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(pr, n);
  const u = Object.fromEntries(['R', 'B', 'M', 't', 'D', 'I', 'W', 'H'].map((n) => [n, U(n)]));

  let w, h, d, box;
  const size = () => {
    d = Math.min(devicePixelRatio || 1, innerWidth < 768 ? 1.75 : 1.5);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    gl.viewport(0, 0, cv.width, cv.height);
    const small = w < 768, mid = w < 1024;
    const ph = h * (small ? .52 : mid ? .66 : .815), pw = ph * 1050 / 1200;
    box = [(w - pw) / 2 + (small ? 0 : w * .012), h * (small ? .15 : mid ? .27 : .25), pw, ph];
  };
  const target = [-9999, -9999], m = [-9999, -9999], lean = [0, 0];
  hero.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); target[0] = e.clientX - r.left; target[1] = e.clientY - r.top; if (m[0] < -999) { m[0] = target[0]; m[1] = target[1]; } });
  hero.addEventListener('pointerleave', () => { target[0] = m[0] = -9999; });

  const ease = (x) => 1 - Math.pow(1 - x, 3);
  const paint = (time) => {
    const away = Math.min(1, Math.max(0, scrollY / (h * .8)));
    const intro = calm.matches ? 1 : ease(Math.min(1, time / 1.7)) * (1 - .97 * away * away);
    const cyc = (time - 1.1) % 7.5, run = Math.min(1, Math.max(0, cyc / 3.4));
    const wavePos = -.15 + run * 1.3, strong = calm.matches || time < 1.1 ? 0 : Math.sin(Math.PI * run);
    if (m[0] > -999) { m[0] += (target[0] - m[0]) * .16; m[1] += (target[1] - m[1]) * .16; }
    const lx = m[0] > -999 ? (m[0] / w - .5) * -16 : 0, ly = m[0] > -999 ? (m[1] / h - .5) * -9 : 0;
    lean[0] += (lx - lean[0]) * .06; lean[1] += (ly - lean[1]) * .06;
    gl.uniform2f(u.R, cv.width, cv.height);
    gl.uniform4f(u.B, (box[0] + lean[0]) * d, (box[1] + lean[1]) * d, box[2] * d, box[3] * d);
    gl.uniform2f(u.M, m[0] * d, m[1] * d);
    gl.uniform1f(u.t, calm.matches ? 2 : time % 600); gl.uniform1f(u.D, d); gl.uniform1f(u.I, intro);
    gl.uniform1f(u.W, wavePos); gl.uniform1f(u.H, strong);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  let t0 = 0, raf = 0, seen = true;
  const loop = (now) => { if (!t0) t0 = now; paint((now - t0) / 1000); raf = seen && !document.hidden && !calm.matches ? requestAnimationFrame(loop) : 0; };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const img = new Image();
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    size(); hero.classList.add('gl', 'ready'); kick();
    new ResizeObserver(() => { if (cv.clientWidth !== w || cv.clientHeight !== h) { size(); kick(); } }).observe(cv);
    document.addEventListener('visibilitychange', kick);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) kick(); }).observe(hero);
  };
  img.onerror = () => hero.classList.add('ready');
  img.src = $('.still').currentSrc || $('.still').src;
  setTimeout(() => hero.classList.add('ready'), 1500);
})();
