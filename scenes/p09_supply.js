(() => {
  const C = window.LBS_CORE;
  const { K, Ct, kt, bt, ze, Fe, Ln, Qn, CONSTS } = C;
  const {
    Qt,
    $t,
    In,
    ce,
    Zt,
    ge,
    Nt,
    F,
    ie,
    ne,
    Hn,
    Tn,
    Ye,
    Ke,
    Oe,
    re,
    Fo,
    Ie,
    pe,
    wo,
    oe,
    He,
    Je,
    Pn,
    ei,
    an,
    Mn,
    Nn,
    An,
    Un,
  } = CONSTS;

  const STEPS = [
    { n: "01", t: "门店系统下单", d: "按门店动销在总部系统直接下单", col: "#f48a48" },
    { n: "02", t: "15:00 总部审批", d: "订货审核截止 15:00，精准排单", col: "#70b2ff" },
    { n: "03", t: "双仓分拣出货", d: "长沙仓 + 武汉蔡甸仓就近调拨", col: "#f48a48" },
    { n: "04", t: "绝配送到店", d: "取消日常自提 · 外埠固定订货日 T+2 到店", col: "#70b2ff" },
  ];

  /* === 1:1 Port of Original LBS `swarm` ("30,000 at once") Dual-Warehouse Light-Matrix Engine === */
  const HA = 2.3,
    BA = 3.2,
    OA = 12e3,
    i5 = 12288;
  const g0 = Math.sin;
  const o5 = (x, z) => [
    14 * g0(z * 0.0113 + 0.6) + 22 * g0(z * 0.0041 + x * 0.0017 + 2),
    10 * g0(x * 0.0127 + 1.3) + 18 * g0(x * 0.0047 - z * 0.0023),
  ];
  const oh = o5(0, 0);
  const Ev = (x, z) => {
    const e = o5(x, z);
    return [x + e[0] - oh[0], z + e[1] - oh[1]];
  };
  const sh = (() => {
    const [x, z] = Ev(0, -150);
    return new F(x, 12.5, z);
  })();

  const Ei = `
#define PX ${HA.toFixed(3)}
#define PZ ${BA.toFixed(3)}
#define PLANET ${OA.toFixed(1)}
#define MAPS ${i5.toFixed(1)}
uniform sampler2D uMap, uNoise; uniform vec3 uCam; uniform float uT, uOn, uOnBand, uDawn; uniform vec4 uFog; uniform vec4 uLamp, uCore; uniform float uHigh;
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec4 h42(vec2 p){vec4 p4=fract(vec4(p.xyxy)*vec4(.1031,.1030,.0973,.1099));p4+=dot(p4,p4.wzxy+33.33);return fract((p4.xxyz+p4.yzzw)*p4.zywx);}
vec2 warpD(vec2 p){ return vec2(14.*sin(p.y*.0113+.6)+22.*sin(p.y*.0041+p.x*.0017+2.)-(${oh[0].toFixed(6)}), 10.*sin(p.x*.0127+1.3)+18.*sin(p.x*.0047-p.y*.0023)-(${oh[1].toFixed(6)})); }
vec2 unwarp(vec2 w){ vec2 l=w-warpD(w); l=w-warpD(l); l=w-warpD(l); return w-warpD(l); }
vec4 mapAt(vec2 p,float lod){ return textureLod(uMap,p/MAPS+.5,lod); }
float drop(vec2 p){ vec2 d=p-uCam.xz; return dot(d,d)/(2.*PLANET); }
float attention(vec2 p){
  float n=textureLod(uNoise,p*.00021+.13,0.).r, m=textureLod(uNoise,p*.0011+vec2(.5,.2),0.).g, q=textureLod(uNoise,p*.0052,0.).b;
  float a=fract(uT*.085-dot(p,vec2(.00032,-.00051))-n*1.5), b=fract(uT*.16+dot(p,vec2(.0023,.0031))+m*1.7), c=fract(uT*.34-dot(p,vec2(-.011,.017))+q*1.3);
  return smoothstep(0.,.035,a)*exp(-a*4.6)*(1.+2.0*uHigh)+smoothstep(0.,.05,b)*exp(-b*4.8)*.95+smoothstep(0.,.12,c)*exp(-c*3.4)*.30;
}
float onAt(vec2 w,float jit){ float d=length(w*vec2(1.,w.y<0.?.64:1.)); float n=textureLod(uNoise,w*.0013+.7,1.).r; d*=.72+.56*n; d+=jit*(3.+d*.13); return smoothstep(0.,1.,(uOn-d)/(2.5+d*uOnBand)); }
float glowAt(vec2 p,float lod){ vec4 m=mapAt(p,lod); return m.g*onAt(p,0.)*(.5+.75*attention(p)); }
float glow0(vec2 p,float lod){ vec4 m=mapAt(p,lod); if(m.g<.003) return 0.; return m.g*smoothstep(0.,1.,(uOn-length(p*vec2(1.,p.y<0.?.64:1.)))/(2.5+uOn*.12)); }
const vec3 PAPERLIGHT=vec3(1.,.91,.78);
float tauOf(vec3 a,vec3 b){ float H=uFog.y, d=length(b-a), dy=b.y-a.y; float ea=exp(-max(a.y,0.)/H), eb=exp(-max(b.y,0.)/H); float m=abs(dy)<.8?.5*(ea+eb):H*(ea-eb)/dy; return uFog.x*d*m; }
float pointScatter(vec3 ro,vec3 rd,float tmax,vec3 lp,float ext,out vec3 cp){ vec3 q=ro-lp; float b=dot(rd,q), c=dot(q,q); float h=sqrt(max(c-b*b,1e-3)); cp=ro-rd*min(b,0.); return (atan((tmax+b)/h)-atan(b/h))/h*exp(-h*ext); }
float wisps(vec3 p){ return textureLod(uNoise,p.xy*vec2(.05,.09)+vec2(uT*.006,-uT*.004),0.).r*textureLod(uNoise,p.zy*vec2(.06,.11)-vec2(uT*.007,uT*.003)+.4,0.).g; }
vec4 fogX(vec3 b,float sky){
  vec3 a=uCam; float d=length(b-a); vec3 rd=(b-a)/d; float mist=.72+.56*textureLod(uNoise,mix(a.xz,b.xz,.6)*.0034+vec2(uT*.0035,0.),sky>.5?5.5:3.).r;
  float tau=tauOf(a,b)*mist; float T=exp(-tau);
  float g=.42*(sky>.5?glow0(b.xz,6.):glowAt(b.xz,4.5))+.36*glow0(mix(a.xz,b.xz,.55),5.)+.22*glow0(mix(a.xz,b.xz,.22),5.);
  vec3 c=vec3(.0055,.0084,.0100)*uFog.w+PAPERLIGHT*vec3(1.,.95,.9)*g*uFog.z; vec3 add=c*(1.-T);
  vec3 cp; if(uLamp.w>0.){ float ps=pointScatter(a,rd,d,uLamp.xyz,.30,cp); add+=vec3(1.,.90,.74)*ps*uLamp.w*(.25+3.2*wisps(cp)); }
  if(uCore.w>0.){ float ps=pointScatter(a,rd,d,uCore.xyz,.035,cp); add+=vec3(1.,.87,.68)*ps*uCore.w*(.5+2.2*wisps(cp*.12)); }
  return vec4(add,T);
}
vec4 fogTo(vec3 b){ return fogX(b,0.); }
vec3 tintAt(vec2 p,vec4 r){ float z=textureLod(uNoise,p*.0041+.21,0.).b, y=textureLod(uNoise,p*.00043+.6,0.).r; float k=smoothstep(.36,.64,z*.45+y*.4+.15*r.x+(r.y-.5)*.16); vec3 t=mix(vec3(1.,.86,.66),vec3(.86,.955,1.),k); t=mix(t,vec3(1.,.95,.86),.30*(1.-abs(k-.5)*2.)); return fract(r.z*17.3)<.026?vec3(1.,.52,.16):t; }
struct Sheet{ vec3 p; float on,yaw,lean,lum,sun,sc; vec4 r; vec2 lat,blk; };
uniform vec3 uProb; uniform float uSun, uSunR;
bool sheetAt(ivec2 ci,out Sheet S){
  vec2 c=vec2(ci), B=vec2(14.,6.), b=floor(c/B), l=c-b*B; S.blk=b;
  // Central dark logistics avenue splitting Left (长沙仓) and Right (武汉蔡甸仓) glowing building matrices!
  if(l.x<.5||l.y<.5||abs(c.x)<3.5) return false;
  vec2 D=mod(c+vec2(42.,24.),vec2(84.,48.)); if(D.x<3.||D.y<2.) return false;
  vec4 r=h42(c+.37), rb=h42(b*1.7+19.1); S.r=r;
  vec2 lat=c*vec2(PX,PZ); float y=0., lean=.11; float yaw=rb.y<.66?0.:rb.y<.82?3.14159:(rb.z<.5?1.5708:-1.5708);
  if(rb.x<.2){ lat.y=(b.y*6.+3.)*PZ; y=(l.y-1.)*1.04; lean=0.; yaw=rb.y<.66?0.:3.14159; }
  else if(rb.x<.36){ float k=yaw>1.6?l.y-1.:5.-l.y; y=k*.75; lean=.2; if(abs(yaw-1.57)<.1||yaw<-1.) yaw=0.; }
  S.lat=lat; vec2 w=lat+warpD(lat); w+=(r.xy-.5)*vec2(.18,.3)*(rb.x<.2?0.:1.);
  vec4 m=mapAt(w,0.); if(r.z>m.g*1.12-.02) return false;
  S.on=onAt(w,r.y-.5); S.yaw=yaw+(r.x-.5)*.22; S.lean=lean+(r.w-.5)*.07;
  S.lum=(.48+.76*fract(r.w*7.31))*(.42+1.05*rb.w*rb.w)*(.62+.72*m.a); if(fract(r.x*13.7)<.035) S.lum*=.07; S.sc=1.; if(rb.x>.36&&rb.x<.44){ if(mod(l.x,4.)!=2.||mod(l.y,3.)!=1.) return false; S.sc=3.2; S.lum*=1.35; }
  S.p=vec3(w.x,max(m.r,0.)+.16+y+.05*sin(uT*.9+r.x*40.),w.y);
  S.sun=0.;
  return true;
}
`;

  const XC = `precision highp float; precision highp int; precision highp sampler2D;\n`;
  const GA = `
void frame(Sheet S,out vec3 r,out vec3 u,out vec3 n){
  float lean=mix(1.5,S.lean,S.on); vec3 n0=vec3(sin(S.yaw),0.,cos(S.yaw)); n=n0*cos(lean)+vec3(0,1,0)*sin(lean);
  r=normalize(cross(vec3(0,1,0),n+vec3(1e-4,0.,0.))); u=cross(n,r); }
`;

  function bakeMap(gfx) {
    const t = gfx.target({ w: 1024, h: 1024, mips: !0, filter: He });
    const e = gfx.pass(
      Fe +
        `
  #define MAPS ${i5.toFixed(1)}
  float f3(vec2 p){float a=.5,s=0.;mat2 m=mat2(.8,.6,-.6,.8);for(int i=0;i<3;i++){s+=a*vnoise(p);p=m*p*2.03;a*=.42;}return s;}
  float ax(float z){ return 14.*sin(z*.0113+.6)+22.*sin(z*.0041+2.)-(${oh[0].toFixed(5)}); }
  void main(){ vec2 wp=(vUv-.5)*MAPS; float r=length(wp);
    vec2 q=wp+260.*(vec2(fbm(wp*.0011+7.),fbm(wp*.0011+31.))-.5)*2.;
    float rn=f3(q*.00062+3.3), rg=1.-abs(rn*2.-.88); float ridge=smoothstep(.84,1.,rg); ridge*=ridge;
    float rn2=f3(q*.0015+13.3), rg2=smoothstep(.86,1.,1.-abs(rn2*2.-.88));
    float far=smoothstep(360.,1000.,r);
    float vx=abs(wp.x-ax(wp.y))+60.*(f3(wp*.005)-.45); float valley=smoothstep(120.,420.,vx)*exp(-pow(abs(wp.y+120.)/640.,4.));
    float H=(78.*ridge+26.*rg2*rg2)*far*(.55+.9*f3(q*.003+2.))+74.*valley*valley*(.5+1.1*f3(wp*.005+5.));
    float L=clamp((980.-wp.y)/900.,-2.,.62)+1.9*(fbm(wp*.00085+11.)-.5)+.42*(fbm(wp*.0043+4.)-.5)+1.5*exp(-r*r/(620.*620.))-1.35*exp(-pow((wp.x+1250.)/760.,2.)-pow((wp.y-640.)/520.,2.))+.55*exp(-pow((wp.x-1500.)/900.,2.)-pow((wp.y-1150.)/500.,2.));
    float land=smoothstep(-.015,.02,L); H*=smoothstep(0.,.22,L); H=max(H,0.);
    vec2 v=(q+110.*(vec2(fbm(wp*.004),fbm(wp*.004+9.))-.5))/640.; vec2 iv=floor(v), fv=v-iv; float f1=9.,f2=9.; vec2 best;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec2 o2=hash22(iv+g+3.)*.8+.1; float d=length(g+o2-fv); if(d<f1){f2=f1;f1=d;best=iv+g;}else if(d<f2)f2=d; }
    float seam=(f2-f1)*640.*.5; float river=mix(1.,smoothstep(10.,20.,seam),smoothstep(380.,560.,r));
    float hub=exp(-f1*f1*5.5)*(.4+.6*hash12(best+.5));
    float lanes=exp(-pow((seam-34.)/16.,2.))*far;
    float blot=fbm(wp*.012+20.); float D=(.30+.75*hub+.65*lanes)+.5*smoothstep(.42,.75,blot)*.6; D=mix(D,.93,1.-smoothstep(300.,620.,r));
    D*=land*river*(1.-smoothstep(56.,95.,H)*.95)*(1.-smoothstep(.10,.5,ridge)*.97)*(1.-.75*smoothstep(.25,.8,rg2*rg2)*far)*smoothstep(.0,.05,L); float edge=1.-smoothstep(5200.,6050.,max(abs(wp.x),abs(wp.y)));
    o=vec4(H*edge,clamp(D,0.,1.)*edge,land,clamp(hub+lanes*.6+(1.-smoothstep(250.,560.,r))*.35,0.,1.2)); }`,
    );
    e.render(t);
    e.dispose();
    t.texture.wrapS = t.texture.wrapT = ei;
    return t;
  }

  function bakeNoise(gfx) {
    const t = gfx.target({ w: 256, h: 256, mips: !0, wrap: an, type: Nn });
    const e = gfx.pass(`float h(vec2 p,float s){p=mod(p,s);vec3 a=fract(vec3(p.xyx)*.1031+s*.013);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float vn(vec2 p,float s){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i,s),h(i+vec2(1,0),s),f.x),mix(h(i+vec2(0,1),s),h(i+vec2(1,1),s),f.x),f.y);}
  float fb(vec2 u,float s){float a=.5,r=0.,n=0.;for(int i=0;i<5;i++){r+=a*vn(u*s+float(i)*s*.5,s);n+=a;s*=2.;a*=.52;}return r/n;}
  void main(){ o=vec4(fb(vUv,8.),fb(vUv.yx,11.),fb(vUv,13.),fb(vUv.yx,17.)); o=clamp((o-.5)*1.6+.5,0.,1.); }`);
    e.render(t);
    e.dispose();
    return t;
  }

  // Sleek illuminated warehouse bay grid texture (architectural cargo shelves, rack bays & logistics strips!)
  function bakeWarehouseTex() {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 288;
    const g = cv.getContext("2d");
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 512, 288);
    // Crisp dark architectural rack lines & illuminated logistics bay windows
    g.fillStyle = "#1a1e26";
    for (let r = 0; r < 5; r++) g.fillRect(24, 34 + r * 48, 464, 4);
    for (let c = 0; c < 8; c++) g.fillRect(24 + c * 62, 34, 3, 212);
    g.fillStyle = "#c85328";
    g.fillRect(24, 18, 128, 7);
    const tex = new Hn(cv);
    tex.colorSpace = Mn;
    tex.generateMipmaps = !0;
    tex.minFilter = Pn;
    tex.anisotropy = 8;
    return tex;
  }

  function makeWarehouseMatrix(uShared, bayTex, W = 260, H = 240) {
    const s = new Oe();
    s.setAttribute("position", new $t(new Float32Array([-0.8, 0, 0, 0.8, 0, 0, 0.8, 0.9, 0, -0.8, 0.9, 0]), 3));
    s.setIndex([0, 1, 2, 0, 2, 3]);
    s.instanceCount = W * H;

    const build = (isMirror) => {
      const u = { ...uShared, uBay: { value: bayTex }, uFocus: { value: new Nt(0, -46) }, uProj: { value: 1500 } };
      const m = new ce({
        glslVersion: re,
        side: oe,
        uniforms: u,
        vertexShader:
          XC +
          Ei +
          GA +
          `in vec3 position; uniform mat4 projectionMatrix,viewMatrix; uniform vec2 uFocus; uniform float uProj;
      out vec2 vUv; out vec3 vTint; out vec4 vFog; out vec3 vW; out float vLum; flat out vec3 vN;
      void main(){ ivec2 c=ivec2(gl_InstanceID%${W},gl_InstanceID/${W})-ivec2(${W / 2},${H / 2})+ivec2(uFocus); Sheet S; gl_Position=vec4(2.,2.,2.,1.);
        if(!sheetAt(c,S)) return; if(S.on<=.002) return; vec3 d3=S.p-uCam; float dist=length(d3); float px=1.6*S.sc*uProj/dist; if(px<1.1) return;
        vec4 ch=projectionMatrix*viewMatrix*vec4(S.p.x,(${isMirror ? "-" : ""}S.p.y)-drop(S.p.xz),S.p.z,1.); float mg=3.*ch.w/dist*2.+3.; if(ch.w<-3.||abs(ch.x)>ch.w*1.04+mg*2.||abs(ch.y)>ch.w*1.04+mg*2.5) return;
        vec3 r,u,n; frame(S,r,u,n); float sc=S.sc*mix(.9,1.,S.on)*smoothstep(1.1,2.2,px); vec2 q=position.xy*sc; vec3 w=S.p+r*q.x+u*q.y;
        vW=w; vN=n; w.y=${isMirror ? "-w.y" : "w.y"}; w.y-=drop(w.xz); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
        vUv=position.xy/vec2(1.6,.9)+vec2(.5,0.);
        float at=attention(S.p.xz); vLum=S.lum*S.on*S.on*(.58+1.25*at);
        vTint=tintAt(S.p.xz,S.r); vLum*=1.+.52*smoothstep(60.,320.,dist)+.30*smoothstep(80.,16.,dist);
        vFog=${isMirror ? "vec4(0.,0.,0.,1.)" : "fogTo(vW)"}; }`,
        fragmentShader:
          XC +
          Ei +
          `in vec2 vUv; in vec3 vTint; in vec4 vFog; in vec3 vW; in float vLum; flat in vec3 vN; uniform sampler2D uBay; out vec4 o;
      void main(){ vec2 uv=vUv; bool front=dot(uCam-vW,vN)>0.;
        vec3 c=${isMirror ? "vec3(1.)" : "mix(vec3(1.), texture(uBay, uv).rgb, 0.38)"};
        vec2 e=abs(vUv-.5)*2.; float edge=.90+.14*(1.-max(e.x*e.x,e.y*e.y)); float fr=front?1.:.42;
        c=front?c:mix(c,vec3(1.,.86,.66),.52);
        vec3 col=c*vTint*vLum*edge*fr*2.25; o=vec4(col*vFog.a+vFog.rgb,1.); }`,
      });
      const mesh = new Zt(s, m);
      mesh.frustumCulled = !1;
      return { mesh, u };
    };
    return { main: build(!1), mirror: build(!0) };
  }

  function bakePool(gfx, uShared, W = 260, H = 240) {
    const o = gfx.target({ w: 1024, h: 1024, mips: !0 });
    const s = new Oe();
    s.setAttribute("position", new $t(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    s.setIndex([0, 1, 2, 0, 2, 3]);
    s.instanceCount = W * H;
    const a = new ce({
      glslVersion: re,
      side: oe,
      uniforms: { ...uShared, uOn: { value: 1e6 } },
      depthTest: !1,
      depthWrite: !1,
      transparent: !0,
      blending: Ie,
      blendSrc: pe,
      blendDst: pe,
      vertexShader:
        XC +
        Ei +
        `in vec3 position; out vec2 vQ; flat out vec4 vS; flat out vec3 vT; void main(){ ivec2 c=ivec2(gl_InstanceID%${W},gl_InstanceID/${W})-ivec2(${W / 2},${H / 2})+ivec2(0,-46); Sheet S; gl_Position=vec4(2.,2.,2.,1.); if(!sheetAt(c,S)) return; vQ=position.xy*7.*S.sc; vS=vec4(S.yaw,S.p.y-max(mapAt(S.p.xz,0.).r,0.)+.4*S.sc,S.lum,S.sc); vT=tintAt(S.p.xz,S.r); vT*=vT; vec2 w=S.p.xz+vQ; vec2 u=(w-vec2(0.,-147.2))/vec2(704.,896.); gl_Position=vec4(u*2.,0.,1.); }`,
      fragmentShader:
        XC +
        `in vec2 vQ; flat in vec4 vS; flat in vec3 vT; out vec4 o; void main(){ vec2 q=vQ; float r2=dot(q,q); vec2 n=vec2(sin(vS.x),cos(vS.x)); float f=dot(q/sqrt(r2+.2),n); float e=(.30+.70*smoothstep(-.35,.75,f))/(r2*.55+vS.y*vS.y+.35)*smoothstep(1.,.2,r2/(49.*vS.w*vS.w))*vS.w; o=vec4(vT*e*vS.z,0.); }`,
    });
    const r = new Zt(s, a);
    r.frustumCulled = !1;
    const l = new ge();
    l.add(r);
    gfx.draw(l, new In(), o, { color: 0, alpha: 0 });
    o.texture.anisotropy = 8;
    a.dispose();
    return o;
  }

  function makeWetFloor(uShared) {
    const s = new Float32Array(230 * 460 * 3);
    const a = new Uint32Array(229 * 460 * 6);
    let r = 0;
    for (let h = 0; h < 230; h++)
      for (let d = 0; d < 460; d++) {
        s[r++] = (d / 460) * Math.PI * 2;
        s[r++] = h / 229;
        s[r++] = 0;
      }
    r = 0;
    for (let h = 0; h < 229; h++)
      for (let d = 0; d < 460; d++) {
        const p = h * 460 + d,
          x = h * 460 + ((d + 1) % 460),
          v = p + 460,
          m = x + 460;
        a[r++] = p;
        a[r++] = x;
        a[r++] = v;
        a[r++] = x;
        a[r++] = m;
        a[r++] = v;
      }
    const l = new Qt();
    l.setAttribute("position", new $t(s, 3));
    l.setIndex(new $t(a, 1));
    const u = { ...uShared, uRefl: { value: null }, uRes: { value: new Nt(1, 1) }, uR0: { value: 0.3 }, uPoolT: { value: null } };
    const mat = new ce({
      glslVersion: re,
      side: oe,
      uniforms: u,
      vertexShader:
        XC +
        Ei +
        `in vec3 position; uniform mat4 projectionMatrix,viewMatrix; uniform float uR0; out vec3 vW;
         void main(){ float r=uR0*pow(15000./uR0,position.y); if(position.y<.0001) r=0.; vec2 p=uCam.xz+r*vec2(cos(position.x),sin(position.x)); float h=max(mapAt(p,0.).r,0.); vec3 w=vec3(p.x,h,p.y); vW=w; w.y-=drop(p); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader:
        XC +
        Ei +
        `in vec3 vW; uniform sampler2D uRefl,uPoolT; uniform vec2 uRes; out vec4 o;
      void main(){ vec3 p=vW; vec3 V=uCam-p; float d=length(V); V/=d; vec2 suv=gl_FragCoord.xy/uRes; vec4 mp=mapAt(p.xz,0.);
        vec2 n1=textureLod(uNoise,p.xz*vec2(.075,.12)+vec2(uT*.013,uT*.02),max(0.,log2(d*.06))).rg-.5, n2=textureLod(uNoise,p.xz*.47-vec2(uT*.031,-uT*.022),max(0.,log2(d*.25))).ba-.5, n3=textureLod(uNoise,p.xz*.021+vec2(uT*.006,0.),0.).rg-.5;
        vec2 rp=n1*.8+n2*.22+n3*.6; float wet=smoothstep(2.5,.0,mp.r); vec3 N=normalize(vec3(rp.x*.22,1.,rp.y*.22)); float nv=max(dot(N,V),.0); float F=.035+.965*pow(1.-nv,4.2);
        float sp=mix(.35,1.5,smoothstep(0.,.5,1.-nv)); vec2 off=vec2(rp.x*.014,rp.y*.026+abs(rp.y)*.004); vec3 R=vec3(0.); float wsum=0.; float jit=h12(gl_FragCoord.xy)-.5;
        if(uCam.y<262.) for(int i=0;i<9;i++){ float t=(float(i)+jit*.9)/8.-.5; float w=1.-abs(t)*1.3; vec2 q=suv+off+vec2(rp.y*.004*t,t*.034*sp); R+=texture(uRefl,q).rgb*w; wsum+=w; } R/=max(wsum,1e-3);
        float refl=mix(.10,.34+.66*F,wet)*mix(.8,1.,F); vec3 col=R*refl*mix(.55,.92,wet);
        float g=glowAt(p.xz,2.6); vec3 alb=vec3(.020,.0205,.021)*(.6+.8*n3.x+.5); col+=alb*PAPERLIGHT*g*mix(2.6,1.,wet);
        vec2 pu=(p.xz-vec2(0.,-147.2))/vec2(704.,896.)+.5; if(all(greaterThan(pu,vec2(0.)))&&all(lessThan(pu,vec2(1.)))){ vec4 pl=texture(uPoolT,pu); float o2=onAt(p.xz,0.); col+=alb*pl.rgb*o2*o2*(.45+1.1*attention(p.xz))*3.4*mix(1.4,1.,wet); }
        vec4 f=fogTo(p); o=vec4(col*f.a+f.rgb,1.); }`,
    });
    const mesh = new Zt(l, mat);
    mesh.frustumCulled = !1;
    return { mesh, u };
  }

  function makeNightSky(uShared) {
    const e = new Qt();
    e.setAttribute("position", new $t(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const mat = new ce({
      glslVersion: re,
      uniforms: uShared,
      depthWrite: !1,
      vertexShader: XC + `in vec3 position; out vec2 vQ; void main(){ vQ=position.xy; gl_Position=vec4(position.xy,.999999,1.); }`,
      fragmentShader:
        XC +
        Ei +
        `in vec2 vQ; out vec4 o; uniform mat4 uInv;
      void main(){ vec4 h=uInv*vec4(vQ,1.,1.); vec3 rd=normalize(h.xyz/h.w-uCam); float dip=sqrt(2.*max(uCam.y,0.)/PLANET); float el=rd.y+dip/sqrt(1.+dip*dip); float a=max(el,0.);
        vec3 c=mix(vec3(.0105,.0135,.0155),vec3(.0016,.0021,.0027),smoothstep(0.,.55,a))*uFog.w;
        float g=0.; vec2 az=normalize(rd.xz+1e-4); for(int i=0;i<4;i++){ float q=float(i); vec2 gp=uCam.xz+az*(120.+q*q*260.+q*140.); g+=mapAt(gp,6.6).g*smoothstep(0.,1.,(uOn*1.2-length(gp))/(40.+uOn*.5))*(1.-q*.2); } g*=.31;
        float m=.8+.4*textureLod(uNoise,vec2(atan(rd.x,-rd.z)*.22+uT*.0015,a*.35-uT*.001),2.).r;
        c+=PAPERLIGHT*g*uFog.z*(.80*exp(-a*9.)+.14*exp(-a*3.6))*m*1.15; { vec4 f=fogX(uCam+rd*(420.+uCam.y*3.),1.); c=c*f.a+f.rgb; }
        vec2 sp=vec2(atan(rd.x,-rd.z),rd.y)*260.; vec2 id=floor(sp); float st=h12(id); if(st>.987){ vec2 fp=fract(sp)-.5-(h42(id).xy-.5)*.6; c+=vec3(.8,.9,1.)*exp(-dot(fp,fp)*90.)*(st-.987)*9.*smoothstep(.06,.4,a)*(.7+.3*sin(uT*.8+st*900.)); }
        o=vec4(c,1.); }`,
    });
    const mesh = new Zt(e, mat);
    mesh.frustumCulled = !1;
    mesh.renderOrder = 5;
    return mesh;
  }

  // Exact original LBS `_v` parabolic luminous dispatch arcs streaking across the dual warehouse complexes!
  function makeDispatchArcs(uShared, n = 480, seg = 22) {
    const s = new Float32Array((seg + 1) * 2 * 3);
    const a = [];
    for (let h = 0; h <= seg; h++) {
      s.set([h / seg, -1, 0], h * 6);
      s.set([h / seg, 1, 0], h * 6 + 3);
      if (h < seg) {
        const d = h * 2;
        a.push(d, d + 1, d + 2, d + 1, d + 3, d + 2);
      }
    }
    const r = new Oe();
    r.setAttribute("position", new $t(s, 3));
    r.setIndex(a);
    r.instanceCount = n;
    const u = {
      ...uShared,
      uC: { value: new Nt(0, -110) },
      uR: { value: 260 },
      uL: { value: 64 },
      uA: { value: 1.4 },
      uPx: { value: 0.0014 },
      uPer: { value: 2.4 },
      uWmin: { value: 0.024 },
    };
    const mat = new ce({
      glslVersion: re,
      uniforms: u,
      side: oe,
      transparent: !0,
      depthWrite: !1,
      blending: Ie,
      blendSrc: pe,
      blendDst: pe,
      blendSrcAlpha: wo,
      blendDstAlpha: pe,
      vertexShader:
        XC +
        Ei +
        `in vec3 position; uniform mat4 projectionMatrix,viewMatrix; uniform vec2 uC; uniform float uR,uL,uA,uPx,uPer,uWmin; out vec3 vC; out float vY;
      vec3 curve(vec3 a,vec3 b,float h,float t){ vec3 p=mix(a,b,t); p.y+=h*4.*t*(1.-t); return p; }
      void main(){ gl_Position=vec4(2.,2.,2.,1.); float id=float(gl_InstanceID); vec4 r0=h42(vec2(id,3.7)); if(uA<=.001) return;
        float tt=uT/uPer/(.7+.6*r0.w)+r0.z; float cyc=floor(tt); vec4 r=h42(vec2(id*1.31,cyc*.71+5.));
        vec2 lat=uC/vec2(PX,PZ)+(sqrt(r.x)*vec2(cos(r.y*6.283),sin(r.y*6.283)))*uR/vec2(PX,PZ);
        ivec2 c=ivec2(floor(lat)); Sheet A,B; if(!sheetAt(c,A)||A.on<.6) return;
        float L=uL*(.42+1.2*r.z*r.z); float an=r.w*6.283; ivec2 c2=c+ivec2(floor(vec2(cos(an),sin(an))*L/vec2(PX,PZ)+.5));
        if(!sheetAt(c2,B)||B.on<.6) return;
        vec3 a=A.p+vec3(0.,.8,0.), b=B.p+vec3(0.,.8,0.); float ln=length(b-a), hh=ln*(.18+.14*r.x);
        float t=position.x; vec3 p=curve(a,b,hh,t), q=curve(a,b,hh,t+.01); vec3 tg=normalize(q-p); float d=length(uCam-p); vec3 sd=normalize(cross(tg,uCam-p));
        float wd=max(uWmin,d*uPx); vec3 w=p+sd*wd*position.y; w.y-=drop(w.xz); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); gl_Position.z-=.0004*gl_Position.w;
        vec4 f=fogTo(p); float k=min(1.,uWmin/(d*uPx)+.38); float fr=fract(tt), hd=fr*1.45;
        vec3 colArc = r0.x > 0.55 ? vec3(0.55, 0.78, 1.0) : mix(vec3(1.,.95,.86), vec3(1.,.64,.30), step(.35,r0.y));
        vC=colArc*f.a*uA*k*smoothstep(hd-.46,hd,t)*smoothstep(hd+.014,hd,t)*(1.+3.2*smoothstep(hd-.055,hd,t));
        vY=position.y; }`,
      fragmentShader: XC + `in vec3 vC; in float vY; out vec4 o; void main(){ float e=1.-vY*vY; o=vec4(vC*e,0.); }`,
    });
    const mesh = new Zt(r, mat);
    mesh.frustumCulled = !1;
    const sc = new ge();
    sc.add(mesh);
    return { mesh, u, scene: sc };
  }

  window.SCENE_P09_SUPPLY = {
    id: "supply",
    title: "两个仓，绝配送到店",
    enterWith: "portal-in",
    hud: { color: "#e8e2d6", font: "monoMed", alpha: 0.85 },
    beats: [
      { dur: 4.2, hold: 3.4, page: "9" },
      { dur: 4.6, hold: 4.8, page: "9" },
    ],
    notes: [
      "第 1 拍：1:1 移植原版 LBS《swarm》发光建筑群光海——中央走廊分隔左侧「长沙中心仓矩阵」与右侧「武汉蔡甸仓矩阵」，带实时镜面水波倒影。",
      "第 2 拍：高空广角拉镜 + 480 条原版流光抛物配送弧线腾空发射，完整呈现 15:00 审批与外埠 T+2 绝配送到店（零柱子、零蓝框）。",
    ],
    create(ctx) {
      const { gfx, view } = ctx;
      const rtMain = gfx.target({ samples: 2, depth: !0 });
      const rtMir = gfx.target({ scale: 0.5, depth: !0 });
      const cam = new Ye(37, 16 / 9, 0.5, 16e3);
      const invMat = new ne();

      const uShared = {
        uMap: { value: null },
        uNoise: { value: null },
        uCam: { value: new F() },
        uT: { value: 0 },
        uOn: { value: 0 },
        uOnBand: { value: 0.12 },
        uDawn: { value: 0 },
        uFog: { value: new ie(0.0038, 32, 0.16, 1) },
        uLamp: { value: new ie(0, 0.66, 0, 0) },
        uCore: { value: new ie(sh.x, sh.y, sh.z, 0) },
        uHigh: { value: 0 },
        uProb: { value: sh },
        uSun: { value: 0 },
        uSunR: { value: 187 },
      };

      const mainScene = new ge();
      const mirScene = new ge();
      let matrixObj, floorObj, arcsObj;

      // Top sky & bottom editorial scrim pass synced to `view` so Chinese typography stays 100% legible on 16:9 AND 1.1:1!
      const scrimPass = gfx.pass(
        `uniform float uTopY, uBotY;
         void main(){
           vec2 uv = vUv;
           float topA = smoothstep(uTopY - 0.09, uTopY + 0.14, uv.y) * 0.92;
           float botA = smoothstep(uBotY + 0.10, uBotY - 0.08, uv.y) * 0.92;
           o = vec4(0.032, 0.036, 0.044, clamp(max(topA, botA), 0.0, 0.94));
         }`,
        { uTopY: 0.72, uBotY: 0.22 },
        { transparent: !0, blending: Fo },
      );

      const ov = ctx.overlay();
      const cream = "#fbf6ec";
      const eye = ctx.text("双仓供应链体系  ·  13 家品牌供应商合作", {
        x: 112,
        y: 86,
        size: 24,
        font: "textMed",
        color: "#f69a60",
        valign: "middle",
        raster: 2.0,
      });
      const title = ctx.text("两个仓，绝配送到店。", {
        x: 112,
        y: 168,
        size: 82,
        font: "display",
        color: cream,
        valign: "middle",
        tracking: -0.02,
        raster: 2.0,
      });
      const sub = ctx.text("长沙仓 · 武汉蔡甸仓  |  中粮、金龙鱼、李锦记等 13 家品牌合作，核心原料总部直配、蔬菜按清单自采。", {
        x: 114,
        y: 252,
        size: 25,
        font: "text",
        color: "#d4cec4",
        valign: "middle",
        raster: 2.0,
      });
      ov.add(eye, title, sub);

      // Architectural twin-hub callout badges hovering over Left (长沙中心仓) & Right (武汉蔡甸仓) glowing matrices!
      const makeHubTag = (cx, cy, titleTxt, subTxt, hex) => {
        const bg = new Qn({ x: cx - 165, y: cy - 42, w: 330, h: 84, color: "#0e1218", radius: 8, order: 2 });
        const bar = new Qn({ x: cx - 165, y: cy - 42, w: 330, h: 3, color: hex, order: 3 });
        const stem = new Qn({ x: cx - 1, y: cy + 42, w: 2, h: 52, color: hex, order: 2 });
        const dot = new Qn({ x: cx - 6, y: cy + 90, w: 12, h: 12, color: hex, radius: 6, order: 3 });
        const t = ctx.text(titleTxt, { x: cx, y: cy - 12, size: 25, font: "textMed", color: cream, align: "center", valign: "middle", order: 4, raster: 2.0 });
        const sb = ctx.text(subTxt, { x: cx, y: cy + 20, size: 17, font: "text", color: hex, align: "center", valign: "middle", order: 4, raster: 2.0 });
        ov.add(bg, bar, stem, dot, t, sb);
        return { bg, bar, stem, dot, t, sb };
      };
      const hubL = makeHubTag(430, 466, "长沙中心仓矩阵", "湘域直配 · 常德 / 株洲 / 娄底", "#f48a48");
      const hubR = makeHubTag(1460, 466, "武汉蔡甸仓矩阵", "鄂域统配 · 襄阳 / 荆州 / 黄石 / 荆门", "#70b2ff");

      // Clean frameless bottom 4-step strip (ZERO blue box!)
      const stepCols = STEPS.map((st, idx) => {
        const x = 112 + idx * 432;
        const y = 892;
        const rule = new Qn({ x, y: y - 22, w: 0, h: 3, color: st.col, order: 2 });
        const n = ctx.text(st.n, { x, y: y + 10, size: 23, font: "monoMed", color: st.col, valign: "middle", raster: 2.0 });
        const t = ctx.text(st.t, { x: x + 46, y: y + 10, size: 30, font: "display", color: cream, valign: "middle", raster: 2.0 });
        const d = ctx.text(st.d, { x, y: y + 66, size: 22, font: "text", color: "#cbc6be", valign: "middle", maxWidth: 390, leading: 1.4, raster: 2.0 });
        ov.add(rule, n, t, d);
        return { rule, n, t, d, x, y };
      });

      return {
        init() {
          uShared.uMap.value = bakeMap(gfx).texture;
          uShared.uNoise.value = bakeNoise(gfx).texture;
          const bayTex = bakeWarehouseTex();
          matrixObj = makeWarehouseMatrix(uShared, bayTex, 240, 220);
          floorObj = makeWetFloor(uShared);
          floorObj.u.uPoolT.value = bakePool(gfx, uShared, 240, 220).texture;
          const skyMesh = makeNightSky({ ...uShared, uInv: { value: invMat } });
          arcsObj = makeDispatchArcs(uShared, 520, 22);

          mainScene.add(skyMesh, matrixObj.main.mesh, floorObj.mesh);
          mirScene.add(matrixObj.mirror.mesh);
          matrixObj.main.mesh.renderOrder = 1;
          floorObj.mesh.renderOrder = 2;
        },
        update(s) {
          const p0 = s.k(0, 0, 4.0, bt.io3);
          const p1 = s.k(1, 0, 4.4, bt.io3);

          // Sweeping iconic original LBS `swarm` vantage point over the twin glowing matrices!
          // Starts at majestic mid-height aerial glide -> pulls slightly wider & higher revealing full luminous corridor & dispatch arcs
          const camX = K(14, 28, p0) + K(0, -10, p1) + s.mouse.x * 9.0 + Math.sin(s.t * 0.18) * 3.5;
          const camY = K(46, 94, p0) + K(0, 32, p1) - s.mouse.y * 4.5;
          const camZ = K(168, 266, p0) + K(0, 48, p1);
          const lookX = K(0, 0, p0);
          const lookY = K(2, 0, p0);
          const lookZ = K(-54, -84, p0) - p1 * 28;

          let fov = K(39, 37, p0);
          // Original LBS narrow-screen safe horizontal FOV guard (zero clipping on 1.1:1 windows!)
          if (gfx.aspect < 1.7) {
            fov = (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * K(1, 1.78 / gfx.aspect, 0.78)) * 180) / Math.PI;
          }
          cam.fov = fov;
          cam.aspect = gfx.aspect;
          cam.position.set(camX, camY, camZ);
          cam.lookAt(lookX, lookY, lookZ);
          cam.updateProjectionMatrix();
          cam.updateMatrixWorld();

          // Ignite the entire twin-warehouse glowing city smoothly across Beat 0 -> full radiance in Beat 1
          const onRadius = K(42, 340, bt.out3(s.k(0, 0.0, 3.2, bt.lin))) + p1 * 180;
          uShared.uOn.value = onRadius;
          uShared.uT.value = s.t + 40;
          uShared.uCam.value.copy(cam.position);
          uShared.uFog.value.set(K(0.0046, 0.0033, p0), K(24, 36, p0), K(0.14, 0.18, p0), 1);

          const proj = (gfx.H * 0.5) / Math.tan((cam.fov * Math.PI) / 360);
          matrixObj.main.u.uProj.value = matrixObj.mirror.u.uProj.value = proj;
          floorObj.u.uR0.value = Math.max(0.3, camY * 0.45);

          // Launch 520 original LBS luminous parabolic dispatch arcs across both warehouse complexes!
          const pxArc = (1.25 / gfx.H) * Math.tan((cam.fov * Math.PI) / 360);
          arcsObj.u.uPx.value = pxArc * 1.35;
          arcsObj.u.uA.value = K(0.65, 1.55, s.k(0, 1.2, 3.6, bt.io3)) + p1 * 0.45;
          arcsObj.u.uL.value = K(42, 74, p1);
          arcsObj.mesh.visible = arcsObj.u.uA.value > 0.01;

          eye.show(s.k(0, 0, 0.7, bt.lin), { style: "blur" });
          title.show(s.k(0, 0.1, 1.15, bt.lin), { style: "rise", by: "glyph", stagger: 0.35 });
          sub.show(s.k(0, 0.55, 1.35, bt.lin), { style: "blur" });

          // Sync dark gradient scrim bands to view coordinates (top header y=290, bottom 4-step strip y=845)
          scrimPass.u.uTopY.value = Ct(1 - (290 - view.y0) / Math.max(1, view.h), 0.55, 0.90);
          scrimPass.u.uBotY.value = Ct(1 - (845 - view.y0) / Math.max(1, view.h), 0.10, 0.42);

          const showHub = (hub, p) => {
            const a = bt.out3(p);
            hub.bg.alpha(a * 0.86);
            hub.bar.alpha(a);
            hub.stem.alpha(a * 0.85);
            hub.dot.alpha(bt.outBack(p, 1.5));
            hub.t.show(p, { style: "fade" });
            hub.sb.show(p, { style: "fade" });
          };
          showHub(hubL, s.k(0, 1.1, 1.9, bt.lin));
          showHub(hubR, s.k(0, 1.5, 2.3, bt.lin));

          stepCols.forEach((sc, idx) => {
            const p =
              idx < 2
                ? s.k(0, 0.85 + idx * 0.45, 1.65 + idx * 0.45, bt.lin)
                : s.k(1, (idx - 2) * 0.45 + 0.15, 0.95 + (idx - 2) * 0.45, bt.lin);
            sc.rule.set(sc.x, sc.y - 22, 386 * bt.out3(p), 3).alpha(bt.out3(p));
            sc.n.show(p, { style: "fade" });
            sc.t.show(p, { style: "rise" });
            sc.d.show(Ct(p * 1.15 - 0.12), { style: "blur" });
          });
        },
        render(out, s) {
          cam.updateMatrixWorld();
          invMat.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert();
          gfx.draw(mirScene, cam, rtMir, { color: 0 });
          floorObj.u.uRefl.value = rtMir.texture;
          floorObj.u.uRes.value.set(rtMain.width, rtMain.height);
          gfx.draw(mainScene, cam, rtMain, { color: 0 });
          if (arcsObj.mesh.visible) gfx.draw(arcsObj.scene, cam, rtMain, { clear: !1 });

          gfx.post(rtMain, out, {
            exposure: 1.0,
            bloom: 0.78,
            threshold: 0.62,
            radius: 0.9,
            tone: "aces",
            contrast: 1.06,
            saturation: 1.08,
            vignette: 0.28,
            grain: 0.02,
            halation: 0.38,
            lift: [-0.002, 0.002, 0.01],
            time: s.t,
          });
          scrimPass.render(out);
          ov.render(out);
        },
      };
    },
  };
})();
