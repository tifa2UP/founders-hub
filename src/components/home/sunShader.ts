// A live, slowly rotating sun drawn with a WebGL fragment shader.
// One instance per canvas; returns null when WebGL is unavailable so callers can fall back.

const FRAG = `precision highp float;
uniform vec2 uRes; uniform vec2 uC; uniform float uR; uniform float uT; uniform float uK;
float h(vec3 p){ p=fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*n(p); p*=2.03; a*=.5; } return s; }
vec3 h3(vec3 p){ return vec3(h(p), h(p+19.19), h(p+47.77)); }
// Cellular noise: x = distance to the nearest cell centre, y = distance to the cell border.
vec2 cell(vec3 x){ vec3 i=floor(x), f=fract(x); float d1=8., d2=8.;
  for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++) for(int c=-1;c<=1;c++){
    vec3 g=vec3(float(a),float(b),float(c)); vec3 r=g+h3(i+g)-f; float d=dot(r,r);
    if(d<d1){ d2=d1; d1=d; } else if(d<d2){ d2=d; } }
  d1=sqrt(d1); return vec2(d1, sqrt(d2)-d1); }
void main(){
  vec2 uv=(gl_FragCoord.xy-uC)/uR; float r=length(uv);
  vec3 deep=vec3(.78,.15,.05), core=vec3(.976,.263,.102), mid=vec3(.98,.41,.09), gold=vec3(1.,.659,.204), hot=vec3(1.,.88,.6), white=vec3(1.,.97,.84);
  float detail=smoothstep(40.,220.,uR);

  // Corona: broad streamers, fine rays, prominences and a thin bright rim at the limb.
  float d=max(r-1.,0.);
  vec2 dir=uv/max(r,1e-4);
  float fade=smoothstep(1.4,1.1,r);
  // Heat shimmer: the air above the surface bends, so the corona never sits still.
  dir+=(vec2(n(vec3(uv*7.,uT*.5)),n(vec3(uv*7.+31.,uT*.5)))-.5)*.05*detail;
  float st=fbm(vec3(dir*2.2,uT*.05));
  float fine=n(vec3(dir*11.,uT*.09-d*1.5));
  float ray=n(vec3(dir*34.,uT*.22-d*5.));
  float breath=1.+.07*sin(uT*.55)+.04*sin(uT*1.3+st*6.);
  float glow=(exp(-d*6.)*(.25+.75*st)*(.6+.4*fine)*(.75+.5*ray*detail)*.8+exp(-d*2.2)*.2*(.5+st))*breath;
  float tong=max(fbm(vec3(dir*6.+d*4.,uT*.12))-.5,0.)*.95;
  float fil=n(vec3(uv*26.+dir*d*30.,uT*.3));
  float fil2=n(vec3(uv*61.-dir*d*44.,uT*.45));
  float prom=tong>.002 ? (1.-smoothstep(tong*.12,tong,d))*(.25+.75*fil*fil)*(.6+.8*fil2) : 0.;
  prom*=detail;
  // Spicules: a ragged fringe of fine jets right at the limb.
  float spic=exp(-d*(34.+60.*ray))*(.4+.6*ray)*.5*detail;
  // Realistic look: next to the disc the corona is faint, so the halo and the bright outline are turned well down.
  float rim=exp(-d*(24.+20.*fine))*.42*(1.-.82*uK);
  glow*=1.-.5*uK;
  vec3 ccol=mix(hot,core,clamp(d*2.6,0.,1.))*glow+mix(gold,core,clamp(d*7.,0.,1.))*prom*.75+hot*(rim+spic);
  vec4 cor=vec4(ccol,clamp(glow+prom*.75+rim+spic,0.,1.))*fade;
  if(uK>.5){
    // Realistic corona, after eclipse photographs: straight rays that follow the angle around the disc, long
    // in some directions and short in others, with fine striation, and slow waves of heat moving outward.
    // The prominences are red and thread-like, and a thin red fringe sits right at the limb.
    float a1=fbm(vec3(dir*1.6,uT*.03));
    float a2=n(vec3(dir*9.,uT*.05+3.));
    float a3=n(vec3(dir*38.,uT*.08+7.));
    float reach=smoothstep(.35,.75,a1);
    float wave=n(vec3(dir*6.,d*9.-uT*.3));
    float kc=exp(-d*(12.-9.*reach))*(.3+.7*a2)*(.55+.45*a3*detail)*(.8+.4*wave)*.5+exp(-d*16.)*.22;
    vec3 kcol=mix(vec3(1.,.84,.6),vec3(.95,.38,.12),clamp(d*3.,0.,1.));
    vec3 pcol=mix(vec3(1.,.5,.22),vec3(.85,.14,.05),clamp(d*8.,0.,1.));
    float pr=prom*(.3+.7*fil2)*.95;
    float sp=spic*1.2;
    cor=vec4(kcol*kc+pcol*pr+vec3(1.,.42,.16)*sp+vec3(1.,.8,.55)*rim,clamp(kc+pr+sp+rim,0.,1.))*fade;
  }

  if(r<1.){
    float z=sqrt(1.-r*r); vec3 p0=vec3(uv,z); float ra=uT*.045, cr=cos(ra), sr=sin(ra);
    vec3 p=vec3(p0.x*cr+p0.z*sr, p0.y, -p0.x*sr+p0.z*cr);
    vec3 q=p*3.2; float t=uT*.06;
    // Slow plasma flow, then granulation: bright convection cells with dark lanes between them.
    float w=fbm(q+vec3(t,t*.7,-t));
    float g=fbm(q*2.1+w*1.8+vec3(0.,0.,t*1.6));
    vec2 ce=cell(p*34.+w*2.5+vec3(0.,0.,uT*.1));
    float gran=(1.-smoothstep(0.,.95,ce.x))*.65+smoothstep(0.,.3,ce.y)*.35;
    // Up close: a second, finer boil inside each cell, and bright threads of plasma running between them.
    float near=smoothstep(170.,420.,uR);
    if(near>0.){
      vec2 c2=cell(p*83.+w*5.+vec3(0.,0.,uT*.17));
      gran=mix(gran, gran*.72+((1.-smoothstep(0.,.9,c2.x))*.6+smoothstep(0.,.3,c2.y)*.4)*.34, near);
    }
    float th=1.-abs(2.*n(p*8.5+w*3.2+vec3(t*1.4,0.,-t))-1.);
    float th2=1.-abs(2.*n(p*19.+g*3.-vec3(0.,t*2.2,t))-1.);
    float thread=pow(th,5.)*.75+pow(th*th2,4.)*.9;
    // Slow swells of heat: whole regions run hotter, then cool.
    float swell=smoothstep(.42,.8,fbm(q*.55+vec3(-t*.9,t*.5,t*.7)));
    float tex=mix(g, g*.7+gran*.3+thread*.2*(.4+swell)+swell*.1, detail);
    // Sunspots in two mid-latitude belts, each with a dark umbra and a softer penumbra.
    float lat=abs(p.y);
    float belt=smoothstep(.08,.2,lat)*smoothstep(.62,.42,lat);
    float act=smoothstep(.6,.72,n(p*1.7+7.3))*belt*detail;
    float sd=cell(p*4.2+3.1).x+(g-.5)*.12;
    float pen=(1.-smoothstep(.1,.17,sd))*act, umb=(1.-smoothstep(.05,.09,sd))*act;
    float fac=(1.-smoothstep(.15,.42,sd))*act*(1.-pen);
    // Limb darkening: the edge is cooler and deeper red than the centre.
    vec3 base=mix(deep,mid,smoothstep(0.,.5,z));
    base=mix(base,gold,smoothstep(.45,1.,z)*.5);
    vec3 col=mix(base*vec3(.74,.46,.36),base*1.42,tex);
    col=mix(col,hot,smoothstep(.66,1.,tex)*.42);
    // White heat where the plasma wells up, strongest facing the viewer.
    float heat=thread*(.35+.65*swell)*detail;
    col+=white*heat*.34*(.35+.65*z);
    col+=gold*swell*.1*detail;
    col*=1.-.32*(1.-z);
    col+=hot*fac*.3*(1.-z*.5);
    col=mix(col,col*vec3(.6,.45,.42),pen*.75);
    col=mix(col,vec3(.17,.04,.02),umb*.85);
    col+=hot*pow(1.-z,7.)*.3;
    if(uK>.5){
      // Realistic look, after photographs of the sun in red light: a fine grain over the whole disc, a soft
      // mottled network, bright patches around the active regions, a few dark filaments, and a limb that
      // falls off to deep red.
      vec2 g1=cell(p*52.+w*2.+vec3(0.,0.,uT*.12));
      float gr=smoothstep(0.,.32,g1.y)*(1.-.5*smoothstep(.2,.9,g1.x));
      float fineMix=smoothstep(150.,420.,uR);
      if(fineMix>0.){
        vec2 g2=cell(p*118.+w*4.+vec3(0.,0.,uT*.2));
        gr=mix(gr,gr*.6+smoothstep(0.,.3,g2.y)*.4,fineMix);
      }
      float mott=fbm(q*2.6+w*1.2+vec3(t,0.,-t))*.6+fbm(q*7.+vec3(0.,t*1.5,0.))*.4;
      float ar=smoothstep(.5,.75,n(p*1.7+7.3))*belt;
      float pl=smoothstep(.5,.8,fbm(p*14.+w*3.+vec3(t*2.,0.,0.)))*ar;
      float dk=pow(1.-abs(2.*n(p*4.6+w*2.4)-1.),22.)*smoothstep(.56,.7,fbm(q*.8+5.))*smoothstep(.42,.62,n(p*7.+11.));
      float T=.48+.2*(gr-.5)*detail+.56*(mott-.5)+.5*pl*detail-.28*dk*detail;
      vec3 k0=vec3(.36,.05,.01), k1=vec3(.86,.26,.04), k2=vec3(1.,.56,.12), k3=vec3(1.,.86,.52), k4=vec3(1.,.97,.86);
      vec3 rc=mix(k0,k1,smoothstep(0.,.35,T));
      rc=mix(rc,k2,smoothstep(.3,.6,T));
      rc=mix(rc,k3,smoothstep(.6,.85,T));
      rc=mix(rc,k4,smoothstep(.85,1.1,T));
      rc*=.22+.78*pow(z,.62);
      rc=mix(rc,rc*vec3(1.,.72,.55),(1.-z)*.6);
      rc=mix(rc,rc*vec3(.55,.4,.36),pen*.8);
      col=mix(rc,vec3(.08,.02,.01),umb*.92);
    }
    float aa=smoothstep(1.,1.-1.5/uR,r);
    gl_FragColor=vec4(col,1.)*aa+cor*(1.-aa);
  } else {
    gl_FragColor=cor;
  }
}`;

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

export type Sun = {
  draw: (time: number, radiusPx: number, maxDpr?: number) => void;
};

export function makeSun(canvas: HTMLCanvasElement, opts: { real?: boolean } = {}): Sun | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
  } catch {
    gl = null;
  }
  if (!gl) {
    canvas.classList.add("sun");
    return null;
  }
  const ctx = gl;
  const compile = (type: number, source: string) => {
    const shader = ctx.createShader(type)!;
    ctx.shaderSource(shader, source);
    ctx.compileShader(shader);
    return shader;
  };
  const program = ctx.createProgram()!;
  ctx.attachShader(program, compile(ctx.VERTEX_SHADER, VERT));
  ctx.attachShader(program, compile(ctx.FRAGMENT_SHADER, FRAG));
  ctx.linkProgram(program);
  if (!ctx.getProgramParameter(program, ctx.LINK_STATUS)) {
    canvas.classList.add("sun");
    return null;
  }
  ctx.useProgram(program);
  const buffer = ctx.createBuffer();
  ctx.bindBuffer(ctx.ARRAY_BUFFER, buffer);
  ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
  const loc = ctx.getAttribLocation(program, "p");
  ctx.enableVertexAttribArray(loc);
  ctx.vertexAttribPointer(loc, 2, ctx.FLOAT, false, 0, 0);
  const uRes = ctx.getUniformLocation(program, "uRes");
  const uC = ctx.getUniformLocation(program, "uC");
  const uR = ctx.getUniformLocation(program, "uR");
  const uT = ctx.getUniformLocation(program, "uT");
  // 1 = the more realistic look: the sun as it looks in a photograph, with a fine grain, a dark limb and a faint corona.
  ctx.uniform1f(ctx.getUniformLocation(program, "uK"), opts.real ? 1 : 0);
  ctx.enable(ctx.BLEND);
  ctx.blendFunc(ctx.ONE, ctx.ONE_MINUS_SRC_ALPHA);

  return {
    draw(time, radiusPx, maxDpr = 1.5) {
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.viewport(0, 0, w, h);
      ctx.clearColor(0, 0, 0, 0);
      ctx.clear(ctx.COLOR_BUFFER_BIT);
      ctx.uniform2f(uRes, w, h);
      ctx.uniform2f(uC, (canvas.clientWidth / 2) * dpr, (canvas.clientHeight / 2) * dpr);
      ctx.uniform1f(uR, radiusPx * dpr);
      ctx.uniform1f(uT, time);
      ctx.drawArrays(ctx.TRIANGLES, 0, 3);
    },
  };
}
