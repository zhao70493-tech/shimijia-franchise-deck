/* Page 4 (scale + calendar):
   Part A (Beats 0..2): Original LBS tower Z-folded 47 paper sheets + 1->40 store count + dense 3D volumetric cloud sea + Earth curvature
   Part B (Beats 3..4): Bright sunlit physical red-backed wall calendar with paper fiber, window gobo shadows, spiral coils & 8 handbook milestones */
(() => {
  const C = window.LBS_CORE;
  const { K, Ct, Te, kt, Fn, bt, ze, Ys, Bn, Fe, Sn, Do, Ln, Qn, CONSTS } = C;
  const {
    Qt, $t, ae, In, ce, Zt, ge, Nt, F, ie, ne, Hn, Tn, Ci, Ye, Ke, Oe, Ue, Be, Kn,
    re, Ie, pe, je, oe, He, Je, Pn, an, Mn, Nn, An, $e, hi, Un, Qi, ts, WebGL3DRenderTarget,
  } = CONSTS;

  const srgbToLin = (hex) => Do(hex).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));

  // =========================================================================
  // PART A: TOWER (47 Z-folded paper sheets, 1 store per sheet -> 40 -> Earth)
  // =========================================================================
  const SHEET_H = 30;
  const SHEET_W = 53.33333;
  const SHEETS_N = 47;
  const BASE_Y = 0.0645;
  const PER_SHEET = 1.0; // Each folded sheet corresponds to 1 store!

  // Curve data along y in [0..46.5] in normalized [0..1] paper X coordinates (matches a.x - 0.5 in shaders)
  function storeCurveX(y) {
    const u = Ct(y / 44.0);
    return 0.36 + 0.44 * Math.pow(u, 1.32) + 0.022 * Math.sin(y * 0.42);
  }
  const XI = (() => {
    const arr = [];
    let s = 0, px = 0, py = 0;
    const N = 2400;
    for (let i = 0; i <= N; i++) {
      const y = (i / N) * 46.5;
      const x = storeCurveX(y);
      const val = 1 + y;
      if (i > 0) s += Math.hypot((x - px) * SHEET_W, (y - py) * SHEET_H);
      px = x;
      py = y;
      arr.push({ x, y, s, val });
    }
    return arr;
  })();

  const uvLookup = (key, v) => {
    let lo = 0, hi2 = XI.length - 1;
    while (hi2 - lo > 1) {
      const m = (lo + hi2) >> 1;
      XI[m][key] < v ? (lo = m) : (hi2 = m);
    }
    const a = XI[lo], b = XI[hi2];
    const t = Ct((v - a[key]) / Math.max(1e-8, b[key] - a[key]));
    return [a, b, t];
  };
  const curveAtS = (sVal, out = {}) => {
    const [a, b, t] = uvLookup("s", sVal);
    out.x = K(a.x, b.x, t);
    out.y = K(a.y, b.y, t);
    out.val = K(a.val, b.val, t);
    return out;
  };
  const sOfY = (y) => {
    const [a, b, t] = uvLookup("y", y);
    return K(a.s, b.s, t);
  };
  const S_40 = sOfY(39.4);
  const S_END = XI[XI.length - 1].s;

  // Store progression spline hv(gt) over Beat 0..2 time gt in [0..18]:
  // gt 0..4.8   (Beat 0): holds sheet 0 base chart slide (0.08 -> 0.8), then starts first fold at gt 2.8..4.8 (0.8 -> 2.8)
  // gt 4.8..11.2 (Beat 1): accordion Z-folds climb through 2.8 -> 10.6 (~318m), breaking just above clouds (150..272m) for heroic wide shot
  // gt 11.2..18.0 (Beat 2): punches across cloud tops (y=11..18) up to 40 stores (y=39.4 -> ~1180m) & orbit (y=46.5 -> ~1400m) above curved Earth
  function evalHeadS(gt) {
    if (gt < 2.2) {
      const u = bt.out2(Ct(gt / 2.2));
      return K(0.08, sOfY(0.36), u);
    }
    if (gt < 4.8) {
      const u = bt.io3(Ct((gt - 2.2) / 2.6));
      return K(sOfY(0.36), sOfY(3.1), u);
    }
    if (gt < 11.2) {
      const u = bt.io3(Ct((gt - 4.8) / 6.4));
      return K(sOfY(3.1), sOfY(14.5), u);
    }
    const u = bt.io3(Ct((gt - 11.2) / 6.8));
    return K(sOfY(14.5), S_END, u);
  }

  // Exact original Z-fold sheet stack function r0 adapted for 47 sheets (uS[48])
  const foldCurve = (i) => {
    if (i <= 0) return 0;
    if (i < 0.8) return Fn(i / 0.8) * 0.55 + bt.in2(i / 0.8) * 0.45;
    const t = (i - 0.8) * 5;
    return 1 + 0.085 * Math.sin(t * 2.3) * Math.exp(-t * 0.9);
  };
  function updateSheets(headY, t, buf) {
    let ny = SHEET_H, nz = 0;
    buf[0] = 0; buf[1] = 0; buf[2] = 0; buf[3] = 0.02;
    let topY = SHEET_H;
    let count = 1;
    for (let l = 0; l < 23; l++) {
      const c = 1 + 2 * l;
      let u, f;
      if (l === 0) { u = 0.55; f = 0.62; }
      else if (l === 1) { u = 2.12; f = 0.95; }
      else {
        const y = Ct((l - 2) / 6);
        u = K(3, 4.6, y);
        f = K(2.5, 3.6, y);
      }
      const h = (headY - c + u) / f;
      let d = foldCurve(h);
      const p = h > 0 && h < 0.8 ? Math.sin((Math.PI * h) / 0.8) : 0;
      d += p * 0.018 * Math.sin(t * 1.15 + l * 1.3);
      const x = (Math.PI / 2) * 0.985 * (1 - d);
      const v = h > 0.002;
      const m = Math.cos(x), g = Math.sin(x);
      const b = v ? 0.07 + 0.62 * kt(h) * Math.exp(-Math.max(0, h - 0.75) * 2.1) + 0.05 * Ys(l + 3) : 0;
      for (let y = 0; y < 2; y++) {
        const S = (c + y) * 4;
        const M = y ? 1 : -1;
        buf[S] = v ? ny : -900;
        buf[S + 1] = nz;
        buf[S + 2] = x * M;
        buf[S + 3] = b;
        if (v) { ny += m * SHEET_H; nz += g * M * SHEET_H; }
      }
      if (v) { topY = ny; count = c + 2; }
    }
    const pulseR = count + 4 - (t / 8 - Math.floor(t / 8)) * (count + 12);
    for (let l = 0; l < count; l++) {
      const c = (l - pulseR) / 1.6;
      buf[l * 4 + 3] += (l ? 0.34 : 0.1) * Math.exp(-c * c);
    }
    updateSheets.count = Math.min(SHEETS_N, count);
    return topY;
  }

  // Hermite spline camera modeled directly on source-lbs/scenes/scene_office.pretty.js (_a / oy)
  // T=0..4.8: flat chart slide -> sweeps left-low as first sheets lift;
  // T=4.8..11.2: Z-fold accordion climb -> wide pullback above 150-272m clouds at T=11.2;
  // T=11.2..18.0: skims bright 3D cloud tops -> orbital look-down at curved Earth + stack plunging through clouds
  const CAM_KNOTS = [
    { T: 0.0,  x: 0,   y: 15,  z: 56, lx: 0,   ly: 15, lz: 0,  fov: 30, r: 0,      f: 0, stop: 1 },
    { T: 2.4,  x: -24, y: 6.2, z: 64, lx: -6,  ly: 16, lz: 0,  fov: 40, r: 0,      f: 0 },
    { T: 4.8,  x: -44, y: 7.5, z: 56, lx: -18, ly: 42, lz: 0,  fov: 60, r: -0.012, f: 0, stop: 1 },
    { T: 6.8,  x: -46, y: 22,  z: 48, lx: -10, ly: 56, lz: -2, fov: 60, r: -0.016, f: 0.45 },
    { T: 9.2,  x: -42, y: -4,  z: 54, lx: -14, ly: 16, lz: 0,  fov: 56, r: -0.013, f: 1 },
    { T: 11.2, x: -48, y: 2,   z: 62, lx: -18, ly: 12, lz: 0,  fov: 54, r: -0.009, f: 1 },
    { T: 13.8, x: -44, y: 8,   z: 66, lx: -20, ly: 6,  lz: 0,  fov: 58, r: -0.006, f: 1 },
    { T: 16.0, x: -40, y: 16,  z: 68, lx: -22, ly: -10, lz: 2, fov: 64, r: -0.003, f: 1 },
    { T: 18.0, x: -38, y: 26,  z: 72, lx: -24, ly: -26, lz: 4, fov: 68, r: 0,      f: 1, stop: 1 },
  ];
  const CAM_FIELDS = ["x", "y", "z", "lx", "ly", "lz", "fov", "r", "f"];
  const CAM_TANGENTS = CAM_FIELDS.map((k) =>
    CAM_KNOTS.map((kn, idx) => {
      if (kn.stop || idx === 0 || idx === CAM_KNOTS.length - 1) return 0;
      const a = CAM_KNOTS[idx - 1], b = CAM_KNOTS[idx + 1];
      return (b[k] - a[k]) / (b.T - a.T);
    }),
  );
  function evalCamSpline(t, out) {
    t = Ct(t, 0, 18.0);
    let e = 0;
    while (e < CAM_KNOTS.length - 2 && t > CAM_KNOTS[e + 1].T) e++;
    const n = CAM_KNOTS[e], o = CAM_KNOTS[e + 1];
    const s = o.T - n.T;
    const a = Ct((t - n.T) / s);
    const r = a * a, l = r * a;
    for (let c = 0; c < CAM_FIELDS.length; c++) {
      const k = CAM_FIELDS[c];
      out[k] = (2 * l - 3 * r + 1) * n[k] + (l - 2 * r + a) * s * CAM_TANGENTS[c][e] + (-2 * l + 3 * r) * o[k] + (l - r) * s * CAM_TANGENTS[c][e + 1];
    }
    out.f = Ct(out.f);
    return out;
  }

  // User-specified first 9 stores placed in order on sheets 1..9, plus scale milestones up to 40 stores
  const TOWER_STORES = [
    { v: 1,  label: "食米家拌饭万家丽店",   y: 0.34, s: sOfY(0.34), align: "l" },
    { v: 2,  label: "食米家拌饭梅溪湖店",   y: 1.48, s: sOfY(1.48), align: "l" },
    { v: 3,  label: "食米家拌饭中贸城店",   y: 2.48, s: sOfY(2.48), align: "l" },
    { v: 4,  label: "食米家拌饭朗秀城店",   y: 3.48, s: sOfY(3.48), align: "l" },
    { v: 5,  label: "食米家拌饭常德吾悦广场店", y: 4.48, s: sOfY(4.48), align: "l" },
    { v: 6,  label: "食米家拌饭荆州万达店", y: 5.48, s: sOfY(5.48), align: "l" },
    { v: 7,  label: "食米家拌饭襄阳大汉茂店", y: 6.48, s: sOfY(6.48), align: "l" },
    { v: 8,  label: "食米家拌饭宁波印象汇店", y: 7.48, s: sOfY(7.48), align: "l" },
    { v: 9,  label: "食米家拌饭武汉华威店", y: 8.48, s: sOfY(8.48), align: "l" },
  ];
  const TOWER_MILESTONES = [
    ...TOWER_STORES,
    { v: 10, label: "10 家 · 走出长沙", y: 9.46,  s: sOfY(9.46),  align: "r" },
    { v: 20, label: "20 家 · 布局襄阳", y: 19.46, s: sOfY(19.46), align: "r" },
    { v: 30, label: "30 家 · 进入武汉", y: 29.46, s: sOfY(29.46), align: "r" },
    { v: 40, label: "40 家 · 品牌门店", y: 39.46, s: sOfY(39.46), align: "r" },
  ];

  // Shared volumetric sky/cloud/Earth GLSL matching scene_office.pretty.js ($s, dv)
  const TOWER_SHARED =
    Bn +
    `
uniform vec3 uSun,uCam,uF,uX,uY; uniform float uAlt,uSp,uDay,uR,uDip,uT,uPx; uniform sampler3D tN3; uniform sampler2D tN2; uniform vec2 uTop; uniform vec4 uCl;
const float HW=26.6667;
vec3 rayDir(vec2 uv){ vec2 q=uv*2.-1.; return normalize(uF+uX*q.x+uY*q.y); }
vec3 sky(vec3 d){
  float el=max(asin(clamp(d.y,-1.,1.))+uDip,0.); float az=dot(normalize(d.xz+vec2(1e-5)),normalize(uSun.xz))*.5+.5, w=az*az*az;
  vec3 hA=mix(vec3(.80,.50,.42),vec3(3.1,1.28,.34),w), mA=mix(vec3(.30,.40,.48),vec3(.98,.72,.46),w), zA=vec3(.022,.085,.20);
  vec3 c=zA+(mA-zA)*exp(-el*3.1)+(hA-mA)*exp(-el*9.);
  if(uDay>0.){ vec3 hB=mix(vec3(.80,.84,.86),vec3(1.7,1.25,.78),w), mB=mix(vec3(.20,.42,.70),vec3(.42,.60,.78),w), zB=vec3(.014,.075,.25); c=mix(c,zB+(mB-zB)*exp(-el*3.6)+(hB-mB)*exp(-el*17.),uDay); }
  if(uSp>0.){ vec3 hC=mix(vec3(.42,.72,1.05),vec3(1.8,1.2,.8),w*w)*1.15, mC=mix(vec3(.02,.11,.36),vec3(.05,.17,.42),w), zC=vec3(.0015,.004,.013); float nt=mix(1.,.10+.90*smoothstep(.12,.62,az),uSp); c=mix(c,zC+nt*((mC-zC)*exp(-el*mix(5.,11.,uSp))+(hC-mC)*exp(-el*mix(20.,75.,uSp))),uSp); }
  float m=max(dot(d,uSun),0.); vec3 sc=mix(vec3(1.,.55,.22),vec3(1.,.9,.75),max(uDay,uSp));
  c+=sc*(.5*pow(m,24.)*(1.-.7*uSp)+1.4*pow(m,180.)+9.*pow(m,2200.));
  return c; }
vec3 hazeCol(vec3 d){ vec3 h=normalize(vec3(d.x,0.,d.z)+1e-5); h.y=.012-sin(uDip); return sky(normalize(h)); }
float fogAmt(vec3 o,vec3 d,float t){ float b=1./15.; float y=d.y*b; float e0=exp(-max(o.y,0.)*b), e1=exp(-clamp((o.y+d.y*t)*b,0.,60.)); float k=abs(y)<1e-5?t*e0:max((e0-e1)/y,0.); return 1.-exp(-.0011*k-t*.000055); }
float sunAt(float y){ float a=smoothstep(uCl.x-30.,uCl.x+12.,y), b=smoothstep(uCl.y-26.,uCl.y+6.,y); return mix(mix(1.,.12,a*uCl.z),1.,b); }
vec3 sunCol(float y){ float b=smoothstep(uCl.y-30.,uCl.y+160.,y); return mix(vec3(2.75,1.62,.92),vec3(3.9,3.3,2.7),b); }
vec3 ambCol(vec3 n,float y){ float b=smoothstep(uCl.y-40.,uCl.y+60.,y), sp=smoothstep(500.,1300.,y); vec3 up=mix(mix(vec3(.44,.56,.72),vec3(.36,.54,.86),b),vec3(.20,.32,.58),sp), dn=mix(vec3(.52,.50,.52),mix(vec3(.74,.76,.80),vec3(.42,.52,.68),sp),b); float ins=smoothstep(uCl.x-20.,uCl.x+20.,y)*(1.-smoothstep(uCl.y-40.,uCl.y,y))*uCl.z; return mix(mix(dn,up,n.y*.5+.5),vec3(.74,.76,.80),ins); }
vec2 hitAlt(vec3 o,vec3 d,float h){ float a=dot(d.xz,d.xz)/(2.*uR), b=d.y+dot(o.xz,d.xz)/uR, c=o.y+dot(o.xz,o.xz)/(2.*uR)-h; float D=b*b-4.*a*c; if(D<0.) return vec2(-1.); float q=-.5*(b+(b<0.?-1.:1.)*sqrt(D)); float t0=abs(a)<1e-12?1e9:q/a, t1=abs(q)<1e-12?1e9:c/q; return vec2(min(t0,t1),max(t0,t1)); }
float altOf(vec3 p){ return p.y+dot(p.xz,p.xz)/(2.*uR); }
`;

  const SHEET_FN = `
uniform vec4 uS[48]; uniform float uTime2,uMir,uPxS; const float H=30., W=53.33333;
float wob(float k,vec2 q,float amp){ float t=uTime2; float e=sin(3.14159*clamp(q.y,0.,1.)); return e*(amp*(.55*sin(q.x*5.1+t*1.9+k*1.7)+.3*sin(q.x*11.3-t*3.1+k*2.3+q.y*3.)+.22*sin(q.x*3.-t*1.1+q.y*5.+k))+.42*sin(k*12.9+.5)+.50*sin(k*7.7+q.x*2.6+1.)+.22*sin(q.x*6.+k*4.1)); }
vec3 onSheet(float k,vec2 q,float lift,out vec3 n){ vec4 s=uS[int(k)]; float ca=cos(s.z), sa=sin(s.z); float w=wob(k,q,s.w); const float e=.012; float dx=(wob(k,q+vec2(e,0),s.w)-w)/(e*W), dy=(wob(k,q+vec2(0,e),s.w)-w)/(e*H);
  vec3 T=vec3(0.,ca,sa), N=vec3(0.,-sa,ca); n=normalize(N-vec3(1.,0.,0.)*dx-T*dy); vec3 p=vec3(q.x*W,s.x,s.y)+T*(q.y*H)+N*w+n*lift; return p; }
`;

  const AA = "precision highp float; uniform mat4 projectionMatrix,viewMatrix; uniform vec3 uCamV;";
  // Exact original LBS 420 velocity-aligned speed sparkles (scene_office.pretty.js:723 / scene_tower lt)
  const SPARKLE_VS =
    AA +
    `in vec2 position; in vec4 iM; uniform vec3 uVel,uBox; uniform float uMoA,uPxS; out float vA; out vec2 vQ;
void main(){ vec3 p=uCamV+mod(iM.xyz*uBox-uCamV,uBox)-uBox*.5; float d=length(p-uCamV); vec4 c=viewMatrix*vec4(p,1.); vec3 ve=(viewMatrix*vec4(uVel,0.)).xyz; vec4 a=projectionMatrix*(c+vec4(ve*.5,0.)), b=projectionMatrix*(c-vec4(ve*.5,0.)); vec4 o=position.y>0.?a:b; vec2 dir=a.xy/max(a.w,.01)-b.xy/max(b.w,.01); float asp=projectionMatrix[1][1]/projectionMatrix[0][0]; vec2 dd=vec2(dir.x*asp,dir.y); float l=length(dd); vec2 nn=l>1e-5?vec2(-dd.y,dd.x)/l:vec2(1.,0.); float w=mix(.0013,.0026,iM.w); o.xy+=nn*position.x*w*vec2(1./asp,1.)*o.w; float ok=step(.2,p.z)*step(1.,a.w)*step(1.,b.w); vA=uMoA*smoothstep(30.,11.,d)*smoothstep(1.,5.5,d)*ok*(.45+.55*iM.w); vQ=position; gl_Position=ok>0.5?o:vec4(2.,2.,2.,1.); }`;
  const SPARKLE_FS =
    `precision highp float; in float vA; in vec2 vQ; out vec4 o;
void main(){ float a=vA*(1.-vQ.x*vQ.x)*(1.-vQ.y*vQ.y); o=vec4(vec3(1.45,1.42,1.34)*a,a); }`;
  const SY_VS =
    AA +
    SHEET_FN +
    `in vec3 position; in float iK; out vec2 vQ; out vec3 vP,vN; flat out float vK;
void main(){ vec2 q=position.xy; q.y=mix(.0013,.9987,q.y); vec3 n; vec3 p=onSheet(iK,q,0.,n); vQ=q; vK=iK; vP=p; vN=n; p.y*=uMir; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;

  const AY_FS =
    "precision highp float; precision highp sampler3D; in vec2 vQ; in vec3 vP,vN; flat in float vK; out vec4 o; uniform sampler2D tFace; uniform float uBase,uHps,uMir,uHead,uPass2; uniform sampler2D tCv; uniform vec3 uRed;" +
    TOWER_SHARED +
    Sn +
    `
void main(){ vec3 V=normalize(uCam-vP); vec3 N=normalize(vN); bool back=dot(N,V)<0.; if(uMir<0.) back=dot(N,vec3(V.x,-V.y,V.z))<0.; float px=max(fwidth(vQ.y)*30.,1e-4);
  float dist=length(uCam-vP);
  vec3 alb=vec3(.93); vec3 ink=vec3(1.);
  if(vK<.5) ink=toLin(texture(tFace,vec2(vQ.x+.5,vQ.y)).rgb);
  else {
    // 1 subtle horizontal ruled rule near top of each store sheet (matches orig_tower_fold / stack)
    float dTop=abs(vQ.y-.84)*30.; float w=.028;
    float L=(1.-smoothstep(w,w+px,dTop))*min(1.,w*2./px+.1)*step(abs(vQ.x),.5-.055)*smoothstep(10.,1.,px);
    ink=vec3(1.)-vec3(.28,.26,.24)*1.1*L;
  }
  float fb=texture(tN2,vP.xy*.21).r*.5+texture(tN2,vP.xy*.031+.3).g*.5; alb*=1.+(fb-.5)*.10*smoothstep(160.,10.,dist); if(vK>.5) alb*=1.-.045*hash11(vK*3.7+1.);
  float ed=min(vQ.y,1.-vQ.y)*30., sw=max(.10,px*1.1); float seam=(1.-smoothstep(0.,sw,ed))*min(1.,.45/px)*smoothstep(12.,1.5,px); float soft=exp(-ed*1.3)*.10*smoothstep(6.,.5,px); if(vK<.5&&vQ.y<.5){ seam=0.; soft*=1.5; }
  float sx=(.5-abs(vQ.x))*53.33; soft+=exp(-sx*2.)*.03;
  float und=vK<.5?.45:1.; N=normalize(N+und*vec3(.085*sin(vP.x*.115+vK*2.1+sin(vP.y*.07+vK)+uT*.22)+.05*sin(vP.x*.27-vP.y*.15+vK*4.)-.02,0.,0.)+vec3(0.,.10*(smoothstep(3.5,0.,vQ.y*30.)-smoothstep(3.5,0.,(1.-vQ.y)*30.)),0.)); vec3 Nf=back?-N:N; float nl=dot(Nf,uSun); float lit=max(nl,0.), thru=max(-nl,0.); float sh=sunAt(vP.y);
  vec3 E=sunCol(vP.y)*sh*(lit*1.12+thru*.40+.035)+ambCol(Nf,vP.y)*mix(.92,.62,smoothstep(120.,320.,vP.y))*(1.-.45*uSp);
  E*=1.+.07*sin(vP.x*.055+vP.y*.02-uT*.21)+.04*sin(vP.x*.11-vP.y*.05+uT*.13);
  E*=1.-.16*exp(-vP.y*.28);
  vec4 cv=texture(tCv,vec2((vK+vQ.y)/47.,.5)); float lw=(.125+.35*smoothstep(1.,5.,vK+vQ.y)); float dx=(vQ.x+.5-cv.r)*53.3333; float on=step(cv.g,uHead)*cv.b*(back?0.:1.); if(cv.g>uPass2){ float f=abs(mod(cv.g-uPass2+11.,22.)-11.); on*=smoothstep(7.2,6.2,f); }
  float sl=lw*.36*min(uSun.x/max(uSun.z,.05),7.)*.55; float shd=smoothstep(-lw-sl-.25,-lw-sl*.45,dx)*smoothstep(0.,-lw*.5,dx)*on; E-=sunCol(vP.y)*sh*lit*shd*.85; E*=1.-.12*on*exp(-abs(dx)/(lw*2.)); E+=uRed*sunCol(vP.y)*sh*on*.10*exp(-max(dx-lw,0.)/1.3)*step(0.,dx);
  vec3 c=alb*mix(ink,vec3(1.),back?.82:0.)*E; c*=1.-seam*.5; c*=1.-soft;
  vec3 rim=sunCol(vP.y)*sh*pow(max(dot(-V,uSun),0.),6.)*.10; c+=rim*alb;
  vec3 rd=-V; float t=dist; if(uMir<0.) rd.y=-rd.y; float fg=fogAmt(uCam,normalize(vP-uCam),t); c=mix(c,hazeCol(rd),fg*.9);
  o=vec4(c,1.); }`;

  const RY_VS =
    AA +
    SHEET_FN +
    `in vec4 aP; in vec3 aT; out vec3 vN,vP; out float vSs; uniform float uW;
void main(){ float k=floor(aP.y), v=aP.y-k; vec3 n; vec3 p0=onSheet(k,vec2(aP.x-.5,v),0.,n); float d=length(uCamV-p0); float w=max(uW+.35*smoothstep(1.,5.,aP.y),d*uPxS*1.55); vec3 T=normalize(vec3(aT.xy,0.)); vec3 A=normalize(cross(n,T)); float c=cos(aT.z), s=sin(aT.z); vec3 p=p0+A*w*c+n*(w*.36*s+.015+d*.0005); vN=normalize(A*c*.55*(abs(c)*.6+.4)+n*(s*.9+.1)); vP=p; vSs=aP.z; p.y*=uMir; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;

  const LY_FS =
    "precision highp float; precision highp sampler3D; in vec3 vN,vP; in float vSs; out vec4 o; uniform float uHead,uMir,uDash0; uniform vec3 uRed; " +
    TOWER_SHARED +
    `
void main(){ float a=1.; float fw=fwidth(vSs); if(vSs>uHead) discard; if(vSs>uDash0){ float s=vSs-uDash0; float per=22.; float f=abs(mod(s+per*.5,per)-per*.5); float on=1.-smoothstep(6.8-fw,6.8+fw,f); on=mix(on,.62,smoothstep(per*.5,per*1.4,fw)); a=on; if(a<.02) discard; }
 vec3 V=normalize(uCam-vP), N=normalize(vN); float sh=sunAt(vP.y); float l=max(dot(N,uSun),0.); vec3 H2=normalize(V+uSun); float sp=pow(max(dot(N,H2),0.),60.)*1.1; float fr=pow(1.-max(dot(N,V),0.),4.);
 vec3 c=uRed*(sunCol(vP.y)*sh*(l*.85+.10)+ambCol(N,vP.y)*.62)+sunCol(vP.y)*sh*sp*.22+sky(reflect(-V,N))*(.02+.10*fr);
 float t=length(uCam-vP); vec3 rd=-V; if(uMir<0.) rd.y=-rd.y; c=mix(c,hazeCol(rd),fogAmt(uCam,-V,t)*.8); o=vec4(c*a,a); }`;

  const CY_VS =
    AA +
    SHEET_FN +
    `in vec2 position; in vec4 aU; out vec2 vU; out float vR,vD; out vec3 vP,vN;
void main(){ float k=floor(position.y), v=position.y-k; vec3 n; vec3 p0=onSheet(k,vec2(position.x-.5,v),0.,n); float d=length(uCamV-p0); vec3 p=p0+n*(.015+d*.0008); vU=aU.xy; vR=aU.z; vD=aU.w; vP=p; vN=n; p.y*=uMir; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;

  const UY_FS =
    "precision highp float; precision highp sampler3D; in vec2 vU; in float vR,vD; in vec3 vP,vN; out vec4 o; uniform sampler2D tW; uniform float uHead,uMir; " +
    TOWER_SHARED +
    `
void main(){ if(dot(normalize(vN),normalize(uCam-vP))<0.) discard; float a=texture(tW,vU).a; float r=vR<0.?1.:smoothstep(0.,1.,(uHead-vR)/4.-vD*1.6+.2); a*=r; if(a<.01) discard; float grey=vR>-1.5&&vR<0.?.18:.018; vec3 c=vec3(grey)*(sunCol(vP.y)*sunAt(vP.y)*.35+ambCol(vec3(0,0,1),vP.y)); vec3 rd=normalize(vP-uCam); float f=fogAmt(uCam,rd,length(vP-uCam)); c=mix(c,hazeCol(rd),f*.9); o=vec4(c*a,a); }`;

  const FY_VS =
    AA +
    SHEET_FN +
    `in vec3 position,normal; in vec4 iD; out vec3 vN,vP; uniform float uHead; float ob(float t){ t=clamp(t,0.,1.)-1.; return 1.+2.6*t*t*t+1.6*t*t; }
void main(){ float k=floor(iD.y), v=iD.y-k; vec3 n; vec3 p0=onSheet(k,vec2(iD.x-.5,v),0.,n); float d=length(uCamV-p0); float r=max(iD.z,min(d,260.)*uPxS*2.6)*ob((uHead-iD.w)/1.6+.02); vec3 A=normalize(cross(vec3(0,1,0),n)), B=cross(n,A); vec3 p=p0+A*position.x*r+B*position.y*r+n*(position.z*(iD.z*.34)+.02+d*.0007); vN=A*normal.x+B*normal.y+n*normal.z; vP=p; p.y*=uMir; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;

  const PV_FS =
    "precision highp float; precision highp sampler3D; in vec3 vN,vP; out vec4 o; uniform vec3 uCol; uniform float uMir,uGl; " +
    TOWER_SHARED +
    `
void main(){ vec3 V=normalize(uCam-vP), N=normalize(vN); float sh=sunAt(vP.y); float l=max(dot(N,uSun),0.); float sp=pow(max(dot(N,normalize(V+uSun)),0.),50.); float fr=pow(1.-max(dot(N,V),0.),4.); vec3 c=uCol*(sunCol(vP.y)*sh*(l*.9+.06)+ambCol(N,vP.y)*.7)+sunCol(vP.y)*sh*sp*.3+sky(reflect(-V,N))*(.025+.12*fr)*uGl; c=mix(c,hazeCol(-V),fogAmt(uCam,-V,length(uCam-vP))*.8); o=vec4(c,1.); }`;

  const HY_VS =
    AA +
    SHEET_FN +
    "in vec3 position,normal; uniform vec4 uHeadP; uniform float uHeadR; out vec3 vN,vP; void main(){ float k=floor(uHeadP.y), v=uHeadP.y-k; vec3 n; vec3 p0=onSheet(k,vec2(uHeadP.x-.5,v),0.,n); float d=length(uCamV-p0); float r=max(uHeadR,d*uPxS*4.); vec3 A=normalize(cross(vec3(0,1,0),n)),B=cross(n,A); vec3 q=position*vec3(1.,1.,.5); vec3 p=p0+(A*q.x+B*q.y+n*(q.z+.34))*r; vec3 m=normalize(normal*vec3(1.,1.,1.8)); vN=A*m.x+B*m.y+n*m.z; vP=p; p.y*=uMir; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }";

  // Volumetric 3D Perlin-Worley cloud noise & raymarched deck + Earth atmosphere from source-lbs/scenes/scene_office.pretty.js (gy, my, vy, xy)
  const CLOUD3D_BAKE_FS =
    "precision highp float; in vec2 vUv; out vec4 o; uniform float uZ; " +
    Bn +
    `
vec3 h3(vec3 p,float per){ return hash33(mod(p,per)+.5)*2.-1.; }
float gn(vec3 p,float per){ vec3 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.); float c[8]; for(int k=0;k<8;k++){ vec3 g=vec3(k&1,(k>>1)&1,(k>>2)&1); c[k]=dot(h3(i+g,per),f-g); } return mix(mix(mix(c[0],c[1],u.x),mix(c[2],c[3],u.x),u.y),mix(mix(c[4],c[5],u.x),mix(c[6],c[7],u.x),u.y),u.z); }
float wo(vec3 p,float per){ vec3 i=floor(p),f=fract(p); float d=9.; for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec3 g=vec3(x,y,z); vec3 r=g+hash33(mod(i+g,per)+7.5)-f; d=min(d,dot(r,r)); } return 1.-clamp(sqrt(d),0.,1.); }
void main(){ vec3 p=vec3(vUv,uZ); float P=0.,a=.5,f=4.; for(int i=0;i<4;i++){ P+=a*gn(p*f,f); f*=2.; a*=.55; } P=clamp(P*.95+.5,0.,1.); float w1=wo(p*4.,4.)*.625+wo(p*8.,8.)*.25+wo(p*16.,16.)*.125; float w2=wo(p*6.,6.)*.55+wo(p*12.,12.)*.3+wo(p*24.,24.)*.15; float pw=clamp(w1+(P-.5)*1.1*(1.-w1*.4)+.06,0.,1.); o=vec4(pw,w2,P,w1); }`;

  const NOISE2D_BAKE_FS =
    Bn +
    `
vec2 g2(vec2 p,float per,float s){ return hash22(mod(p,per)+s)*2.-1.; }
float gn(vec2 p,float per,float s){ vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(dot(g2(i,per,s),f),dot(g2(i+vec2(1,0),per,s),f-vec2(1,0)),u.x),mix(dot(g2(i+vec2(0,1),per,s),f-vec2(0,1)),dot(g2(i+vec2(1,1),per,s),f-vec2(1,1)),u.x),u.y); }
float fb(vec2 p,float per,float s){ float a=.5,r=0.; for(int i=0;i<6;i++){ r+=a*gn(p*per,per,s+float(i)*11.3); per*=2.; a*=.52; } return clamp(r*1.15+.5,0.,1.); }
void main(){ o=vec4(fb(vUv,4.,3.),fb(vUv,4.,41.),fb(vUv,5.,77.),fb(vUv,8.,19.)); }`;

  const CLOUD_RAYMARCH_FS =
    "precision highp sampler3D; " +
    TOWER_SHARED +
    `
uniform float uSeg,uSteps,uCov,uErode,uNear;
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float dens(vec3 p,float lod){ float al=altOf(p); float h=(al-uCl.x)/(uCl.y-uCl.x); if(h<0.||h>1.) return 0.; vec3 w=p+vec3(uT*7.,0.,uT*2.); vec2 big=texture(tN2,w.xz/3400.).rg; float top=mix(.34,1.,smoothstep(.30,.72,big.g)); top=mix(top,.86,uNear*2.*exp(-dot(p.xz,p.xz)/36000.)); float hh=h/top; if(hh>1.) return 0.; float prof=smoothstep(0.,.16,hh)*(1.-smoothstep(.35,1.,hh)); vec4 n=texture(tN3,w/vec3(980.,620.,980.)); float cov=uCov+(big.r-.5)*.55; float rr=length(p.xz); float hole=smoothstep(150.,20.,length(p.xz-vec2(8.,10.)))*uCl.w; cov+=uNear*exp(-rr*rr/36000.)-hole*.5; float b=n.r*.75+n.g*.25; float d=b*prof-(1.-cov); if(d<=0.) return 0.; d=min(d*3.2,1.); if(lod<1.5){ float e=texture(tN3,w/210.+vec3(0.,-uT*.012,0.)).g; float f=1.-e; if(lod<.5){ float e2=texture(tN3,w/64.+vec3(uT*.01,0.,0.)).g; f=f*.62+(1.-e2)*.38; } d-=f*.95*(1.-d*.62)*uErode; } return max(d,0.); }
float towerShade(vec3 p){ float t=-p.z/uSun.z; if(t<0.) return 1.; vec3 q=p+uSun*t; float sx=max(1.5,t*.006); return 1.-.8*smoothstep(HW+sx,HW-sx,abs(q.x))*step(0.,q.y)*smoothstep(uTop.x+sx,uTop.x-sx,q.y); }
void main(){ vec3 d=rayDir(vUv); float ta=0.,tb=1e6; float tz=abs(d.z)<1e-6?-1.:-uCam.z/d.z; if(uSeg<.5){ if(tz>0.) tb=tz; } else { if(tz<=0.){ o=vec4(0.,0.,0.,1.); return; } ta=tz; }
  vec2 g=hitAlt(uCam,d,0.); if(g.x>0.) tb=min(tb,g.x); else if(g.y>0.&&uAlt<0.) tb=min(tb,g.y);
  vec2 a=hitAlt(uCam,d,uCl.y), b=hitAlt(uCam,d,uCl.x); float al=uAlt; float e0,e1;
  if(al>uCl.y){ if(a.x<0.){ o=vec4(0.,0.,0.,1.); return; } e0=a.x; e1=b.x>0.?b.x:a.y; }
  else if(al>uCl.x){ e0=0.; e1=b.x>0.?b.x:a.y; }
  else { e0=b.y; e1=a.y; if(e0<0.){ o=vec4(0.,0.,0.,1.); return; } }
  ta=max(ta,e0); tb=min(tb,e1); float far=mix(5200.,16000.,uSp); tb=min(tb,ta+far*.8); if(tb<=ta||ta>far){ o=vec4(0.,0.,0.,1.); return; }
  int N=int(uSteps); float j=ign(gl_FragCoord.xy); float L=tb-ta; vec3 C=vec3(0.); float T=1.; float tc=ta; float mu=dot(d,uSun); float ph=.55+.75*pow(max(mu*.5+.5,0.),4.)+1.6*pow(max(mu,0.),14.); vec3 hz=hazeCol(d);
  for(int i=0;i<48;i++){ if(i>=N) break; float dt=min(clamp(.032*tc,max(L/90.,3.),max(L/14.,3.)),tb-tc); if(dt<=.01) break; float t=tc+dt*j; vec3 p=uCam+d*t; float r=dens(p,t>1800.?1.:0.); if(t<170.&&r>0.){ float wi=texture(tN3,p/vec3(96.,70.,96.)).g*.6+texture(tN3,p/vec3(37.,30.,37.)).g*.4; r*=mix(1.,.08+3.1*smoothstep(.40,.80,wi),smoothstep(170.,70.,t)); } if(r<=.003) dt*=1.7; tc+=dt; if(r>.003){ float s=0.; s+=dens(p+uSun*11.,1.)*16.; s+=dens(p+uSun*38.,1.)*34.; s+=dens(p+uSun*110.,2.)*80.; float hgt=clamp((altOf(p)-uCl.x)/(uCl.y-uCl.x),0.,1.); float bl=exp(-s*.048)*.85+exp(-s*.008)*.15; float pd=1.-.55*exp(-r*6.); float nd=dot(normalize(vec3(p.x/uR,1.,p.z/uR)),uSun); float term=mix(1.,smoothstep(-.03,.16,nd),uSp); vec3 sun=mix(vec3(2.9,1.55,.66),sunCol(uCl.y+60.*uDay),mix(1.,smoothstep(0.,.16,nd),uSp))*mix(.55,1.,uDay)*bl*pd*ph*towerShade(p)*term; vec3 am=mix(vec3(.26,.33,.44),vec3(.24,.36,.58),uDay)*mix(.45,1.15,hgt); am=mix(am,vec3(.17,.23,.31)*mix(.45,1.15,hgt)*(.25+.75*term),uSp); vec3 col=sun*mix(.80,.92,uDay)+am*mix(.80,.66,uDay)+sunCol(uCl.y+60.)*vec3(.17,.16,.16)*exp(-(1.-hgt)*2.2)*(1.-uSp)*mix(.35,1.,uDay); float fg=1.-exp(-t*mix(.00032,.00012,uSp)); col=mix(col,hz,fg); float e=exp(-r*dt*.045); C+=T*(1.-e)*col; T*=e; if(T<.012){ T=0.; break; } } }
  float ff=smoothstep(far,far*.45,ta); o=vec4(C*ff,mix(1.,T,ff)); }`;

  const SKY_WATER_EARTH_FS =
    "precision highp sampler3D; " +
    TOWER_SHARED +
    Sn +
    `
uniform sampler2D tRefl,tBack; uniform float uStar,uReflOn,uMist;
vec2 vor(vec2 x){ vec2 n=floor(x),f=fract(x); vec2 mg,mr; float md=8.; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j); vec2 oo=hash22(n+g)*.8+.1; vec2 r=g+oo-f; float d=dot(r,r); if(d<md){ md=d; mr=r; mg=g; } } md=8.; for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){ vec2 g=mg+vec2(i,j); vec2 oo=hash22(n+g)*.8+.1; vec2 r=g+oo-f; if(dot(mr-r,mr-r)>1e-4) md=min(md,dot(.5*(mr+r),normalize(r-mr))); } return vec2(md,hash12(n+mg)); }
vec3 stars(vec3 d){ vec3 c=vec3(0.); for(int l=0;l<2;l++){ float s=l==0?190.:90.; vec3 a=abs(d); vec2 uv; float f; if(a.x>a.y&&a.x>a.z){uv=d.yz/d.x;f=1.+step(0.,d.x);} else if(a.y>a.z){uv=d.xz/d.y;f=3.+step(0.,d.y);} else {uv=d.xy/d.z;f=5.+step(0.,d.z);} uv*=s; vec2 id=floor(uv); vec2 h=hash22(id+f*31.7+float(l)*71.); float b=hash12(id*1.7+f*9.1+float(l)*13.); b=pow(b,l==0?22.:15.); vec2 q=fract(uv)-.2-.6*h; float tw=.82+.18*sin(uT*(1.+h.x*2.)+h.y*30.); float r=mix(.10,.075,float(l)); c+=mix(vec3(.75,.86,1.),vec3(1.,.9,.75),h.y)*b*tw*smoothstep(r,0.,length(q))*(l==0?1.1:2.2); } return c; }
float ridge(float az,float s){ return texture(tN2,vec2(az*s,.37)).r*.6+texture(tN2,vec2(az*s*3.1,.71)).g*.28+texture(tN2,vec2(az*s*9.,.2)).b*.12; }
vec3 skyFull(vec3 d){ vec3 c=sky(d); if(uStar>.001){ float el=asin(clamp(d.y,-1.,1.))+uDip; c+=stars(d)*uStar*smoothstep(.02,.25,el); }
  float m=1.-smoothstep(30.,170.,uAlt); if(m>0.&&d.y<.09&&d.y>-.01){ float az=atan(d.x,-d.z); for(int i=0;i<2;i++){ float k=float(i); float r=.002+.060*pow(ridge(az+k*2.,.21+.09*k),2.6)*(1.-.35*k); float e=fwidth(d.y)+1e-4; vec3 mc=mix(hazeCol(d)*vec3(.80,.82,.88),vec3(.13,.17,.24),mix(.22,.42,k)); c=mix(c,mc,smoothstep(r+e,r-e,d.y)*m*mix(.75,.9,k)); } }
  return c; }
vec4 card(vec3 o,vec3 d,float z,float h,float sd){ if(d.z*(z-o.z)<=0.) return vec4(0.); float t=(z-o.z)/d.z; vec3 p=o+d*t; if(p.y<-.5) return vec4(0.); float n=texture(tN2,vec2(p.x*.0042+uT*.0022+sd,p.y*.016+sd*.7)).r*.6+texture(tN2,vec2(p.x*.013-uT*.004+sd*2.,p.y*.034+uT*.002)).g*.4; float a=smoothstep(.36,.80,n+.16*exp(-p.y/3.))*exp(-max(p.y,0.)/h)*smoothstep(2.,18.,abs(z-o.z)); return vec4(hazeCol(d)*1.04,a); }
void main(){ vec3 d=rayDir(vUv); vec3 c; vec2 g=hitAlt(uCam,d,0.); float t=g.x>0.?g.x:-1.;
  if(t<0.){ c=skyFull(d); }
  else { vec3 p=uCam+d*t; float near=1.-smoothstep(35.,170.,t);
    vec2 q=p.xz; float s1=texture(tN2,q*.045+uT*.012).r-.5, s2=texture(tN2,q*.045+vec2(.31,.17)-uT*.010).g-.5, s3=texture(tN2,q*.23+uT*.03).r-.5, s4=texture(tN2,q*.23+vec2(.4,.1)-uT*.027).g-.5; vec3 n=normalize(vec3((s1*.030+s3*.016)*(.35+near),1.,(s2*.030+s4*.016)*(.35+near)));
    vec3 r=reflect(d,n); r.y=abs(r.y); float fr=.20+.80*pow(1.-max(dot(-d,n),0.),2.6); vec3 rs=skyFull(normalize(r));
    vec3 deep=mix(vec3(.035,.085,.115),vec3(.13,.16,.17),smoothstep(.3,.7,texture(tN2,q*.0011).g));
    vec3 w=mix(deep*ambCol(vec3(0,1,0),0.),rs,fr);
    if(uReflOn>.001){ vec2 uv=gl_FragCoord.xy/uRes; vec2 off=n.xz*vec2(.22,1.)*min(1.,40./t+.25); vec4 m=vec4(0.); float bl=mix(.0022,.006,smoothstep(40.,160.,t)); for(int i=-2;i<=2;i++) m+=texture(tRefl,uv+off+vec2(0.,float(i)*bl)); m*=.2; w=mix(w,m.rgb/max(m.a,1e-3)*mix(.72,.96,fr),m.a*uReflOn); }
    if(t<260.&&uAlt<90.){ vec2 v=vor(q/4.6+.25*vec2(s1,s2)); float wd=.010+.034*v.y*v.y; float e=max(fwidth(v.x)*.8,.004); float ln=(1.-smoothstep(wd-e,wd+e,v.x+(s3+s4)*.05))*smoothstep(.35,.6,texture(tN2,q*.011+.2).b+.15); float k=ln*(1.-smoothstep(50.,240.,t))*.75; vec3 salt=vec3(.86)*(sunCol(0.)*(.16+.10*s3*4.)+ambCol(vec3(0,1,0),0.)*.75); w=mix(w,salt,k); float fl=smoothstep(.62,.78,texture(tN2,q*.0135+.5).g); w=mix(w,salt*.92,fl*.22*(1.-smoothstep(60.,260.,t))); }
    float hi=smoothstep(60.,420.,uAlt); if(hi>0.){ float a1=texture(tN2,q/5200.).r*.6+texture(tN2,q/1300.+.3).g*.4; vec3 gnd=mix(vec3(.05,.13,.20),vec3(.50,.49,.46),smoothstep(.42,.62,a1)); gnd*=mix(.75,1.1,texture(tN2,q/260.).b); float nd=dot(normalize(vec3(q.x/uR,1.,q.y/uR)),uSun); float term=mix(1.,smoothstep(-.03,.16,nd),uSp); w=mix(w,gnd*(sunCol(400.)*.16*term+vec3(.16,.23,.34)*mix(1.,.4,uSp)),hi); }
    float fg=fogAmt(uCam,d,t); vec3 hz=hazeCol(d); hz=mix(hz,vec3(.10,.22,.44),hi*.7); { float nd=dot(normalize(vec3(q.x/uR,1.,q.y/uR)),uSun); hz*=mix(1.,.12+.88*smoothstep(-.06,.2,nd),uSp); } fg=max(fg,hi*(1.-exp(-t*.00028))); c=mix(w,hz,fg); }
  if(uMist>.001){ for(int i=0;i<3;i++){ float fi=float(i); vec4 m=card(uCam,d,fi==0.?-420.:fi==1.?-150.:-34.,fi==0.?16.:fi==1.?9.:5.,fi*.37+.11); c=mix(c,m.rgb,m.a*uMist*(fi==2.?.55:.75)); } }
  vec4 b=vec4(0.); float bw=0.; vec2 bp=1./vec2(textureSize(tBack,0)); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ float k=(x==0?1.:.6)*(y==0?1.:.6); b+=texture(tBack,vUv+vec2(x,y)*bp)*k; bw+=k; } b/=bw; c=c*b.a+b.rgb;
  o=vec4(c,1.); }`;

  const FRONT_COMP_FS =
    "precision highp sampler3D; " +
    TOWER_SHARED +
    `
uniform sampler2D tA,tFront; uniform mat4 uPrev; uniform float uMB,uMist,uFrontOn;
vec4 card(vec3 o,vec3 d,float z,float h,float sd){ if(d.z*(z-o.z)<=0.) return vec4(0.); float t=(z-o.z)/d.z; vec3 p=o+d*t; if(p.y<-.5) return vec4(0.); float n=texture(tN2,vec2(p.x*.0052+uT*.003+sd,p.y*.02+sd*.7)).r*.6+texture(tN2,vec2(p.x*.017-uT*.005+sd*2.,p.y*.05+uT*.003)).g*.4; float a=smoothstep(.40,.85,n+.14*exp(-p.y/2.))*exp(-max(p.y,0.)/h)*smoothstep(4.,26.,abs(z-o.z)); return vec4(hazeCol(d)*1.03,a); }
void main(){ vec3 d=rayDir(vUv); vec3 c;
  if(uMB>.001){ float tz=-uCam.z/d.z; vec3 p; vec3 q=uCam+d*tz; if(tz>0.&&abs(q.x)<HW+.5&&q.y>0.&&q.y<uTop.y) p=q; else { vec2 g=hitAlt(uCam,d,uAlt>uCl.y+20.?uCl.y-20.:0.); p=uCam+d*(g.x>0.?min(g.x,3000.):3000.); }
    vec4 k=uPrev*vec4(p,1.); vec2 v=(vUv-(k.xy/k.w*.5+.5))*uMB; float L=length(v*uRes); v*=min(1.,uRes.y*.09/max(L,1e-3)); if(L<1.){ c=texture(tA,vUv).rgb; } else { float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5; c=vec3(0.); for(int i=0;i<11;i++){ c+=min(texture(tA,vUv+v*((float(i)+j)/10.-.5)).rgb,vec3(6.)); } c/=11.; } }
  else c=texture(tA,vUv).rgb;
  if(uMist>.001){ for(int i=0;i<2;i++){ float fi=float(i); vec4 m=card(uCam,d,fi==0.?11.:34.,fi==0.?3.4:2.4,fi*.53+.21); c=mix(c,m.rgb,m.a*uMist*.8); } }
  if(uFrontOn>.5){ vec4 b=vec4(0.); float bw=0.; vec2 bp=1./vec2(textureSize(tFront,0)); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ float k=(x==0?1.:.6)*(y==0?1.:.6); b+=texture(tFront,vUv+vec2(x,y)*bp)*k; bw+=k; } b/=bw; c=c*b.a+b.rgb; }
  o=vec4(c,1.); }`;

  // Rolling odometer 1 -> 40 sitting cleanly in left space/water
  function createCounter1to40(ctx, x, y) {
    let s = "";
    for (let k = 0; k < 2; k++) s += "0123456789";
    const digits = ctx.text(s, {
      x,
      y,
      size: 158,
      font: "numLight",
      color: "#fbf6ec",
      leading: 1.12,
    });
    const r = digits.glyphs;
    const cellW = Math.max(...r.slice(0, 10).map((g) => g.w)) * 0.96;
    const unit = ctx.text("家品牌门店", {
      x: x + 210,
      y: y + 86,
      size: 38,
      font: "display",
      color: "#ffb499",
    });
    const label = ctx.text("从长沙首店出发 · 布局湖南湖北", {
      x: x + 4,
      y: y - 48,
      size: 30,
      font: "textMed",
      color: "#f2eae0",
    });

    let smoothDigits = 0;
    return {
      blocks: [label, digits, unit],
      update(val, vis, exitQ, sObj) {
        label.show(vis, { style: "rise", by: "glyph", q: exitQ });
        const g = bt.out3(Ct(vis * 1.6 - 0.3)) * (1 - bt.in3(exitQ));
        digits.alpha = g;
        unit.alpha = g;
        if (vis <= 0 || exitQ >= 1) {
          digits.mesh.visible = unit.mesh.visible = !1;
          smoothDigits = 0;
          return;
        }
        const nDigits = val >= 10 ? 2 : 1;
        smoothDigits += (nDigits - smoothDigits) * (smoothDigits === 0 ? 1 : 1 - Math.exp(-8 * Math.max(sObj.dt, 1e-4)));
        const totW = smoothDigits * cellW;
        const fl = Math.floor(val);
        const fr = val - fl;
        const roll = kt((fr - 0.55) / 0.45);
        const places = [
          (fl % 10) + roll,
          Math.floor(fl / 10) % 10 + (fl % 10 === 9 ? roll : 0),
        ];

        digits.mesh.visible = !0;
        digits.animate((gl, out) => {
          out.clip = 1;
          const place = Math.floor(gl.n / 10);
          if (place > 0 && nDigits < 2) {
            out.alpha = 0;
            return;
          }
          const d = gl.n % 10;
          let diff = d - places[place];
          diff -= Math.round(diff / 10) * 10;
          if (Math.abs(diff) > 1.05) {
            out.alpha = 0;
            return;
          }
          const targetX = totW - (place + 1) * cellW;
          out.dx = targetX + (cellW - gl.w) / 2 - gl.x;
          out.dy = -diff * 158 * 1.12 + (1 - g) * 60;
          out.scale = 1;
          out.alpha = g * Ct(1 - Math.abs(diff) * 0.85);
        });

        unit.x = x + totW + 18;
        unit.y = y + 86;
        unit.animate();
      },
    };
  }

  // =========================================================================
  // PART B: PHYSICAL RED-BACKED WALL CALENDAR (1:1 exact R0/Js/Y5 spiral & lighting from source-lbs)
  // =========================================================================
  const zi = (n) => {
    const s = String(n);
    return /[.e]/.test(s) ? s : s + ".";
  };
  const LR_Y = 2.4800000000000004;
  const MH = { x0: -1.53, x1: 27.86, y0: -1.06, y1: 14.87 };
  const FA = 0.6533 / (14 * 0.53);
  const CR_K = (7 * 0.0352) / 0.6533;
  const CELL_NEWMENU = { x: 13, y: 3 }; // Hero cell (n=1, Month 6 -> "1  2026.9", exact position of "1 July" in original!)
  const CELL_WUHAN = { x: 7, y: 7 };    // Mid-spiral milestone (exact position of "12 April" in original!)

  const CAL_JS = [
    [-40, -0.45, 0.02],
    [0, Math.log(1.7), 0.0265],
    [45, Math.log(6), 0.0305],
    [101, Math.log(40), 0.037],
    [181, Math.log(1e3), 0.0415],
    [460, Math.log(1e3) + 279 * 0.0425, 0.0425],
  ];
  function evalCalLog(i) {
    if (i <= CAL_JS[0][0]) return CAL_JS[0][1] + (i - CAL_JS[0][0]) * CAL_JS[0][2];
    for (let e = 0; e < CAL_JS.length - 1; e++) {
      const n = CAL_JS[e], o = CAL_JS[e + 1];
      if (i <= o[0]) {
        const s = o[0] - n[0], a = (i - n[0]) / s, r = a * a, l = r * a;
        return n[1] * (2 * l - 3 * r + 1) + n[2] * s * (l - 2 * r + a) + o[1] * (-2 * l + 3 * r) + o[2] * s * (l - r);
      }
    }
    const t = CAL_JS[CAL_JS.length - 1];
    return t[1] + (i - t[0]) * t[2];
  }

  const OS_N = 512, WC = -40;
  const phCalArr = new Float64Array(OS_N);
  for (let i = 0; i < OS_N; i++) phCalArr[i] = evalCalLog(WC + i);
  const lrOutArr = new Float64Array(OS_N);

  class CalWarp {
    constructor() {
      this.lut = new Float32Array(OS_N * 2);
      this.A = { x: 9.5, y: 3.5 };
      this.lam = -1; this.om = 1; this.Ra = 1; this.Z = 1; this.SA = 1;
      this.M = [1, 0, 0, 1]; this.tr = [0, 0];
      this.fish = 0; this.H = [8, 4, 2, 1.5];
      this.fin = null;
      this._final();
    }
    _build(t) {
      const e = Math.max(t, 0.0025);
      const n = e * CR_K;
      const o = 0.6533 / 14;
      this.om = n;
      const s = phCalArr[14];
      let a = 0;
      lrOutArr[0] = 0;
      for (let h = 1; h < OS_N; h++) {
        const d = e * (phCalArr[h - 1] - s), p = e * (phCalArr[h] - s), x = p - d;
        a += o * (Math.abs(x) < 1e-6 ? Math.exp(d) : (Math.exp(p) - Math.exp(d)) / x);
        lrOutArr[h] = a;
      }
      const r = 14 * this.A.x + this.A.y - 4 - WC;
      const l = Math.floor(r), c = r - l;
      const u = lrOutArr[l] + (lrOutArr[l + 1] - lrOutArr[l]) * c;
      const f = Math.sqrt(1 + 2 * n * u);
      this.Ra = f / n;
      for (let h = 0; h < OS_N; h++) {
        const d = Math.sqrt(1 + 2 * n * lrOutArr[h]);
        this.lut[h * 2] = (2 * (lrOutArr[h] - u)) / (d + f);
        this.lut[h * 2 + 1] = (Math.exp(e * (phCalArr[h] - s)) / d) * o;
      }
      this.sA = Math.exp(e * (evalCalLog(r + WC) - s)) / f;
    }
    _r(t) {
      const e = Math.min(OS_N - 1.001, Math.max(0, t - WC)), n = Math.floor(e), o = e - n;
      const s = this.lut, a = s[n * 2], r = s[n * 2 + 2], l = s[n * 2 + 1], c = s[n * 2 + 3];
      const u = o * o, f = u * o;
      return a * (2 * f - 3 * u + 1) + l * (f - 2 * u + o) + r * (-2 * f + 3 * u) + c * (f - u);
    }
    q(t, e) {
      const n = this._r(14 * t + e - 4);
      const o = this.om * ((e - this.A.y) * 0.53 - FA * (t - this.A.x) * 0.6533);
      const s = n + this.Ra, a = Math.sin(o / 2);
      return [n - 2 * s * a * a, s * Math.sin(o)];
    }
    _final() {
      this._build(1);
      const t = [-8.5, 0.75];
      const e = this.q(CELL_NEWMENU.x + 0.5, CELL_NEWMENU.y + 0.5);
      const n = e[0] + this.Ra, o = e[1], s = Math.atan2(o, n);
      const r = 14.2 / Math.hypot(n, o);
      const c = -0.06 - s - Math.atan(FA);
      this.fin = { Z: r, rot: c, v: t, SA: r * this.sA };
      this._m(r, c);
      const u = this.M;
      this.fin.tr = [t[0] - u[0] * -this.Ra, t[1] - u[2] * -this.Ra];
    }
    _m(t, e) {
      const n = Math.cos(e) * t, o = Math.sin(e) * t, s = 1 / (1 + FA * FA);
      const a = [s, -FA * s, FA * s, s];
      this.M[0] = n * a[0] - o * a[2];
      this.M[1] = n * a[1] - o * a[3];
      this.M[2] = o * a[0] + n * a[2];
      this.M[3] = o * a[1] + n * a[3];
    }
    set(t, { tilt: e = 0, dx: n = 0, dy: o = 0, zoom: s = 1 } = {}) {
      this.lam = t;
      this._build(t);
      const a = this.fin, r = Math.exp(Math.log(a.SA) * t) * s, l = r / this.sA;
      this.Z = l;
      this._m(l, a.rot * t + e);
      const c = -8.6 + this.A.x * 0.6533, u = -LR_Y + this.A.y * 0.53;
      this.tr[0] = c + (a.tr[0] - c) * t + n;
      this.tr[1] = u + (a.tr[1] - u) * t + o;
    }
    at(t, e, n = [0, 0]) {
      const o = this.q(t, e), s = this.M;
      let a = s[0] * o[0] + s[1] * o[1] + this.tr[0];
      let r = -(s[2] * o[0] + s[3] * o[1] + this.tr[1]);
      if (this.fish > 0) {
        const l = t - CELL_NEWMENU.x - 0.5, c = e - CELL_NEWMENU.y - 0.5, u = this.H;
        const f = (h, d, p) => {
          const x = Math.sign(h), v = Math.abs(h);
          return v <= 0.5 ? h * 2 * d : x * (d + p * (1 - 1 / (1 + (v - 0.5) * 0.5)));
        };
        a += (f(l, u[0], u[2]) - a) * this.fish;
        r += (-f(c, u[1], u[3]) - r) * this.fish;
      }
      n[0] = a; n[1] = r;
      return n;
    }
  }

  function buildCalDaysData() {
    const i = new Uint8Array(1512);
    const t = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    let e = 4;
    for (let n = 0; n < 12; n++)
      for (let o = 1; o <= t[n]; o++, e++) {
        const s = Math.floor(e / 14), a = e % 14, r = (a * 27 + s) * 4;
        i[r] = o; i[r + 1] = n; i[r + 2] = a % 7; i[r + 3] = 255;
      }
    return i;
  }

  // Month labels mapped sequentially across the 12 calendar bands so index 6 (cell 13,3) prints "1  2026.9"!
  const CAL_MONTH_STAGES = [
    "24·首店", "24·扩店", "24·出湘", "25·襄阳",
    "25·10月", "26·常德", "2026.9", "新菜单",
    "门店扩张", "双仓直配", "区域深耕", "全国拓展",
  ];
  const CAL_COL_START = [0, 2, 4, 6, 8, 11, 13, 15, 17, 19, 22, 24];
  const MC = 2048, SC = 1344;

  function buildCalAtlas(gfx) {
    const c = document.createElement("canvas");
    c.width = MC; c.height = SC;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, MC, SC);
    ctx.fillStyle = "#fff"; ctx.textBaseline = "alphabetic";
    ctx.font = Ln("textMed", 150);
    for (let v = 0; v < 32; v++) ctx.fillText(String(v), (v % 8) * 256 + 24, Math.floor(v / 8) * 160 + 128);
    ctx.font = Ln("textMed", 84);
    const mw = [];
    CAL_MONTH_STAGES.forEach((lbl, m) => {
      const g = (m % 3) * 682, b = 640 + Math.floor(m / 3) * 128;
      ctx.fillText(lbl, g + 20, b + 94);
      mw.push(ctx.measureText(lbl).width + 40);
    });
    ctx.font = Ln("textMed", 150);
    ctx.textAlign = "center";
    ["一", "二", "三", "五", "日"].forEach((ch, m) => ctx.fillText(ch, m * 192 + 96, 1300));
    ctx.textAlign = "left";

    const rTex = new Hn(c);
    rTex.generateMipmaps = !1;
    rTex.minFilter = rTex.magFilter = Je;
    rTex.flipY = !1;
    rTex.colorSpace = Mn;

    // Exact GPU Jump Flood Algorithm (JFA) signed pixel SDF in [-16..+16] matching scene_dominoes Z5 & label() math
    const tA = gfx.target({ w: MC, h: SC, filter: Je });
    const tB = gfx.target({ w: MC, h: SC, filter: Je });
    const tOut = gfx.target({ w: MC, h: SC, filter: He, mips: !1 });

    const pInit = gfx.pass(
      "uniform sampler2D tA; void main(){ float v=texelFetch(tA,ivec2(gl_FragCoord.xy),0).r; o=v>.5?vec4(0,0,90,90):vec4(90,90,0,0); }",
      { tA: rTex },
    );
    pInit.render(tA);

    const pStep = gfx.pass(
      `uniform sampler2D tA; uniform int uS; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 b=vec4(90); float d0=1e5,d1=1e5; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ ivec2 q=p+ivec2(x,y)*uS; if(q.x<0||q.y<0||q.x>=${MC}||q.y>=${SC})continue; vec4 n=texelFetch(tA,q,0)+vec4(vec2(x,y)*float(uS),vec2(x,y)*float(uS)); float a=dot(n.xy,n.xy),c=dot(n.zw,n.zw); if(a<d0){d0=a;b.xy=n.xy;} if(c<d1){d1=c;b.zw=n.zw;} } o=b; }`,
      { tA: null, uS: 1 },
    );
    let src = tA, dst = tB;
    for (const step of [16, 8, 4, 2, 1, 1]) {
      pStep.u.tA.value = src.texture;
      pStep.u.uS.value = step;
      pStep.render(dst);
      [src, dst] = [dst, src];
    }

    const pFin = gfx.pass(
      "uniform sampler2D tA,tB; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 n=texelFetch(tA,p,0); float v=texelFetch(tB,p,0).r; float di=length(n.zw),dO=length(n.xy); float sd=di>0.?di-.5:-(dO-.5); if(abs(sd)<.9) sd=(v-.5)*1.1; o=vec4(clamp(sd,-16.,16.)); }",
      { tA: src.texture, tB: rTex },
    );
    pFin.render(tOut);
    gfx.r.setRenderTarget(null);
    pInit.dispose(); pStep.dispose(); pFin.dispose();
    gfx.free(tA); gfx.free(tB); rTex.dispose();
    return { tex: tOut.texture, mw, yw: 500 };
  }

  function buildPaperTex(gfx, sz = 1024) {
    // Physical cotton-fiber paper sheet texture + Sobel normal bump matching scene_dominoes J5
    const c = document.createElement("canvas");
    c.width = c.height = sz;
    const pCtx = c.getContext("2d");
    pCtx.fillStyle = "#808080";
    pCtx.fillRect(0, 0, sz, sz);
    const rnd = ze(27);
    pCtx.lineCap = "round";
    for (let l = 0; l < 5200; l++) {
      const cx = rnd() * sz, cy = rnd() * sz, ang = rnd() * 6.283;
      const len = 8 + rnd() * rnd() * 60, curve = (rnd() - 0.5) * 1.6, lw = 0.5 + rnd() * 1.3;
      const lum = rnd() > 0.5 ? 255 : 0;
      pCtx.strokeStyle = `rgba(${lum},${lum},${lum},${0.05 + rnd() * 0.13})`;
      pCtx.lineWidth = lw;
      const vx = Math.cos(ang) * len, vy = Math.sin(ang) * len;
      const gx = Math.cos(ang + curve) * len * 0.5, gy = Math.sin(ang + curve) * len * 0.5;
      for (let oy = -1; oy <= 1; oy++)
        for (let ox = -1; ox <= 1; ox++) {
          const px = cx + ox * sz, py = cy + oy * sz;
          if (px < -80 || py < -80 || px > sz + 80 || py > sz + 80) continue;
          pCtx.beginPath();
          pCtx.moveTo(px, py);
          pCtx.quadraticCurveTo(px + gx, py + gy, px + vx, py + vy);
          pCtx.stroke();
        }
    }
    const rawTex = new Hn(c);
    rawTex.wrapS = rawTex.wrapT = an;
    rawTex.colorSpace = Mn;
    const out = gfx.target({ w: sz, h: sz, mips: !0, wrap: an, type: $e });
    out.texture.anisotropy = 4;
    const pBump = gfx.pass(
      `uniform sampler2D tA;
       float hh(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
       float vn(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(mod(i,n)),hh(mod(i+vec2(1,0),n)),f.x),mix(hh(mod(i+vec2(0,1),n)),hh(mod(i+vec2(1,1),n)),f.x),f.y);}
       float H(vec2 u){ return texture(tA,u).r*.75+.16*vn(u*256.,256.)+.09*vn(u*512.+7.,512.); }
       void main(){ vec2 e=vec2(1./${sz}.,0.); float h=H(vUv); float dx=H(vUv+e)-H(vUv-e),dy=H(vUv+e.yx)-H(vUv-e.yx); float bl=.5*vn(vUv*8.,8.)+.3*vn(vUv*16.+3.,16.)+.2*vn(vUv*32.+9.,32.); o=vec4(h,.5+dx*1.6,.5+dy*1.6,bl); }`,
      { tA: rawTex },
    );
    pBump.render(out);
    gfx.r.setRenderTarget(null);
    pBump.dispose();
    rawTex.dispose();
    return out.texture;
  }

  const CAL_HEAD = `precision highp float; uniform sampler2D uLut; uniform float uOm,uRa,uZ,uFish,uLam,uTime,uShud,uPuff,uBreath,uQ,uClipY; uniform vec4 uM,uH; uniform vec2 uTr,uAn,uHead; `;
  const CAL_BASE = `
vec2 rl(float T){ float x=clamp(T-(${zi(WC)}),0.,${zi(OS_N)}-1.001); float i=floor(x),t=x-i; vec2 a=texelFetch(uLut,ivec2(int(i),0),0).rg,b=texelFetch(uLut,ivec2(int(i)+1,0),0).rg; float t2=t*t,t3=t2*t;
 return vec2(a.x*(2.*t3-3.*t2+1.)+a.y*(t3-2.*t2+t)+b.x*(-2.*t3+3.*t2)+b.y*(t3-t2), mix(a.y,b.y,t)); }
float fz(float a,float h,float m,out float e){ float v=abs(a); e=1.-1./(1.+max(v-.5,0.)*uQ); return v<=.5?a*2.*h:sign(a)*(h+m*e); }
vec3 base(vec2 p,out float S){
 float T=14.*p.x+p.y-${zi(4)}; vec2 r=rl(T); float ph=uOm*((p.y-uAn.y)*${zi(0.53)}-${zi(FA)}*(p.x-uAn.x)*${zi(0.6533)}); float R=r.x+uRa,s=sin(ph*.5);
 vec2 q=vec2(r.x-2.*R*s*s,R*sin(ph)); vec2 w=vec2(dot(uM.xy,q),dot(uM.zw,q))+uTr; w.y=-w.y; S=r.y*${zi(14 / 0.6533)}*uZ; float rw=R*uZ, l2=uLam*uLam;
 float cr=uLam*(1.-smoothstep(.12,.75,S)); float z=l2*(.22*exp(-rw/1.1)+.95*smoothstep(2.2,13.,rw))+cr*(.10*sin(p.y*2.1+p.x*.7+uTime*.35)+.07*sin(p.x*3.3-p.y*.9-uTime*.5)+.05);
 float hang=clamp((p.y+1.06)/15.9,0.,1.), flat1=1.-uLam*.8, cx=smoothstep(.3,1.,abs(p.x-13.2)/14.7);
 z+=flat1*(.06+.8*cx*cx*hang*hang*(p.x>13.2?1.:.55)+.1*sin(p.x*.21+.4)*hang + .05*hang*sin(p.x*.55-uTime*1.15+p.y*.18)+.03*hang*sin(p.x*1.1+uTime*1.7+p.y*.4));
 z+=uLam*(1.-uFish)*.07*min(S,3.)*sin(T*.055-uTime*1.5)*smoothstep(.1,.6,S);
 z+=uShud*hang*(.36+.24*sin(p.x*.75-uTime*31.)+.18*sin(p.y*.8+uTime*24.));
 vec3 P=vec3(w,z); P.z=mix(P.z,min(P.z,uHead.y),smoothstep(uHead.x-1.5,uHead.x+.1,P.y));
 if(uFish>0.){ float ea,eb; vec3 fp; fp.x=fz(p.x-${zi(CELL_NEWMENU.x)}-.5,uH.x,uH.z,ea); fp.y=-fz(p.y-${zi(CELL_NEWMENU.y)}-.5,uH.y,uH.w,eb); fp.x-=sign(p.x-13.5)*uH.z*ea*.62*eb*eb; fp.y+=sign(p.y-3.5)*uH.w*eb*.62*ea*ea; fp.z=-1.15*max(ea,eb)-.5*min(ea,eb)+.10*sin(p.x*2.4+p.y*.6-uTime*1.1)*ea+.10*sin(p.y*2.6-p.x*.5+uTime*.9)*eb; P=mix(P,fp,uFish); }
 return P; }
float pil(vec2 f){ vec2 a=2.*f-1.; float w=(1.-a.x*a.x)*(1.-a.y*a.y); w=max(w,0.); return mix((pow(w+.03,.6)-.12198)/(1.0179-.12198),w,uFish*.8); }
`;
  const CAL_VV =
    CAL_HEAD +
    CAL_BASE +
    `
in vec2 position; uniform mat4 projectionMatrix,modelViewMatrix; out vec2 vP; out vec3 vW,vN0,vT1,vT2; out float vA;
void main(){ vec2 p=position; float S,s1; float e=.02; vec3 P=base(p,S); vec3 a=(base(p+vec2(e,0.),s1)-P)/e, b=(base(p+vec2(0.,e),s1)-P)/e; vec3 n=normalize(cross(b,a)); if(n.z<0.) n=-n;
 float m=min(length(a),length(b)); float T=14.*p.x+p.y; float A=uPuff*mix(smoothstep(1.02,4.2,S),1.,uFish)*min(m,9.)*(1.+uBreath*sin(uTime*1.7-T*.07)); A=min(A,mix(1.3,2.9,uFish));
 vec2 f=fract(p); float hh=(p.x>=0.&&p.x<27.&&p.y>=0.&&p.y<14.)?pil(f)*A:0.; P+=n*hh*(1.-(1.-uFish)*smoothstep(uHead.x-1.2,uHead.x+.1,P.y)); vP=p; vW=P; vN0=n; vT1=a; vT2=b; vA=A; gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.); }`;
  const CAL_SHADOW_FS = "precision highp float; out vec4 o; void main(){ o=vec4(1.); }";

  // Bright luminous sunlight + Venetian window gobo + paper fiber (sampler2D for Three r149)
  const CAL_LIGHT = `
uniform sampler2D uSh; uniform mat4 uLVP; uniform vec3 uL; uniform sampler2D uPaper; uniform float uPx,uGobo,uSlide;
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float shadow(vec3 w,float soft){ vec4 c=uLVP*vec4(w,1.); vec3 s=c.xyz*.5+.5; if(any(lessThan(s.xy,vec2(0.)))||any(greaterThan(s.xy,vec2(1.)))) return 1.; float a=ign(gl_FragCoord.xy)*6.283,r=0.; for(int i=0;i<6;i++){ float f=(float(i)+.5)/6.; float t=a+float(i)*2.39996; vec2 d=vec2(cos(t),sin(t))*sqrt(f)*soft; float dSh=texture(uSh,s.xy+d*vec2(1.,1.4)).r; r+=step(s.z-.0020,dSh); } return r*.1666667; }
float gobo(vec3 w){ vec2 q=w.xy-uL.xy/uL.z*w.z; q=vec2(q.x*.96+q.y*.42,q.y*.9-q.x*.30); q+=vec2(.5*sin(uTime*.13),.35*sin(uTime*.17+1.))+uSlide*vec2(.26,.07)*uTime; float a=1.; float bx=abs(fract(q.x/8.4+.22)-.5)*8.4, by=abs(fract(q.y/6.2+.1)-.5)*6.2; a*=smoothstep(.13,.36,bx)*smoothstep(.13,.36,by); return mix(1.,mix(.42,1.,a),uGobo); }
vec4 fibre(vec2 uv,float lod){ float o0=floor(lod),k=lod-o0; float s=.2; return mix(texture(uPaper,uv*s*exp2(o0)),texture(uPaper,uv*s*exp2(o0+1.)),k); }
vec3 paperLight(vec3 alb,vec3 N,vec3 w,float ao,float sh){ float ndl=max(dot(N,uL),0.)/mix(uL.z,.63,uSlide); float nd=mix(ndl,ndl*.55+.45*max(dot(N,uL)*.6+.4,0.)/(uL.z*.6+.4),.8); vec3 key=mix(vec3(1.16,1.11,1.03)*1.02,vec3(1.22,1.12,.99)*1.02,uSlide),sky=mix(vec3(.92,.96,1.04)*.46,vec3(1.0,.97,.94)*.50,uSlide); vec3 c=alb*(key*nd*sh*gobo(w)+sky*ao*(1.+.25*N.y)+vec3(.13,.11,.09)*ao); return c/(1.+max(c-.88,0.)*.35); }
`;

  const CAL_SHEET_FS =
    CAL_HEAD +
    CAL_LIGHT +
    `
in vec2 vP; in vec3 vW,vN0,vT1,vT2; in float vA; out vec4 o;
uniform sampler2D uAtlas,uDays; uniform float uMw[12]; uniform float uYw,uDs,uNight,uRow,uInner,uEdge; uniform vec4 uClr; uniform float uClrA;
float hash12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y);}
vec4 day(ivec2 c){ if(c.x<0||c.y<0||c.x>26||c.y>13) return vec4(0.,0.,0.,0.); return floor(texelFetch(uDays,c,0)*255.+.5); }
float ln(float d,float g,float w){ float wp=w/g,lw=max(wp,1.); return clamp(lw*.5+.5-d/g,0.,1.)*min(1.,max(wp,.16)/lw); }
float label(vec2 q,vec2 a0,vec2 a1,vec2 cap0,float capPx,float capScreen,vec2 dqx,vec2 dqy,float fat){ vec2 l=cap0+q*capPx; if(any(lessThan(l,vec2(1.)))||any(greaterThan(l,a1-1.))) return 0.; vec2 sz=vec2(2048.,1344.); float sd=texture(uAtlas,(a0+l)/sz).r; float fade=smoothstep(.6,2.2,capScreen); return clamp((sd+fat)*capScreen/capPx+.5,0.,1.)*fade; }
float numl(int n,vec2 q,float cs,vec2 dqx,vec2 dqy,float fat){ return label(q,vec2(float(n%8)*256.,float(n/8)*160.),vec2(256.,160.),vec2(24.,15.),113.,cs,dqx,dqy,fat); }
void main(){
 if(vW.y>uClipY) discard;
 vec2 p=vP; vec2 dx=dFdx(p),dy=dFdy(p); float pxu=uPx*gl_FragCoord.w; float l1=length(vT1),l2=length(vT2); vec2 cpx=vec2(l1,l2)*pxu; vec2 g=1./max(cpx,vec2(.5)); float asp=l1/l2;
 bool ing=p.x>=0.&&p.x<27.&&p.y>=0.&&p.y<14.; ivec2 id=ivec2(floor(p)); vec2 f=p-floor(p); vec4 D=day(id); bool isDay=D.a>1.; bool jul=id==ivec2(${CELL_NEWMENU.x},${CELL_NEWMENU.y});
 float lod=log2(max(l2/${zi(0.53)},.06)); vec4 fb=fibre(p*vec2(${zi(0.6533)},${zi(0.53)})+3.7,lod);
 float fz=(fb.r-.5); float clr=1.; { vec2 d=max(uClr.xy-gl_FragCoord.xy,gl_FragCoord.xy-uClr.zw); clr-=uClrA*(1.-smoothstep(0.,uEdge,length(max(d,0.)))); }
 float K=0.,Rd=0.; float inner=jul?uInner:1.; float big=cpx.y, bd=big*uDs;
 if(ing){
  vec2 mm=min(vec2(1.23,1.),1.23*min(cpx.x,cpx.y)/cpx); float dk=0.,hv=0.,mw=mix(mix(.045,.032,smoothstep(80.,340.,bd)),.008,smoothstep(340.,900.,bd));
  { float k=floor(p.x+.5); ivec2 a=ivec2(int(k)-1,id.y); vec4 A=day(a),B=day(a+ivec2(1,0)); float d=abs(p.x-k); if(A.a+B.a>1.){ bool m=A.a<1.||B.a<1.||A.g!=B.g; float l=ln(d,g.x,m?mw*mm.x:.011); if(m) hv=max(hv,l); else dk=max(dk,l*.62); } }
  { float k=floor(p.y+.5); ivec2 a=ivec2(id.x,int(k)-1); vec4 A=day(a),B=day(a+ivec2(0,1)); float d=abs(p.y-k); if(A.a+B.a>1.){ bool m=A.a<1.||B.a<1.||A.g!=B.g; float l=ln(d,g.y,m?mw*mm.y:.0135); if(m) hv=max(hv,l); else dk=max(dk,l*.62); } }
  K=max(dk,hv);
  if(isDay){
   bool sun=D.b>5.5; int n=int(D.r); float t=smoothstep(40.,340.,bd); float t2=smoothstep(340.,820.,bd); float cap=min(asp*.44,mix(mix(mix(.56,.36,smoothstep(14.,44.,bd)),.25,t),.125,t2)); float pad=mix(mix(.14,.10,t),.045,t2);
   vec2 q=(f*vec2(asp,1.)-vec2(pad))/cap; vec2 s=vec2(asp,1.)/cap; float a=numl(n,q,cap*big,dx*s,dy*s,mix(2.,-.3,smoothstep(8.,40.,big)))*inner;
   if(sun) Rd=max(Rd,a); else K=max(K,a);
   if(n==1){ int m=int(D.g); float c2=mix(mix(min(.2,.80*asp*77./(uMw[m]-40.)),.085,t),.038,t2); vec2 ql=f*vec2(asp,1.); vec2 at=mix(vec2(pad,1.-pad-c2),vec2(pad+cap*.78,pad),t); vec2 s2=vec2(asp,1.)/c2; float w=label((ql-at)/c2,vec2(float(m%3)*682.,640.+float(m/3)*128.),vec2(uMw[m],128.),vec2(20.,19.),77.,c2*big,dx*s2,dy*s2,.5)*inner; if(sun) Rd=max(Rd,w); else K=max(K,w); }
   // Inner 6x4 hour grid printed finely inside zoomed days (matches calendar_b2_end & calendar_b3_end!)
   float hp=bd/4., hpx=big/4.; float hk=smoothstep(34.,78.,hp)*inner;
   if(hk>.001){
    vec2 hn=vec2(6.,4.); vec2 h=f*hn; vec2 hi=floor(h),hf=h-hi; vec2 gh=g*hn; float e=0.;
    float qr=(jul&&hi.y>1.5&&hi.y<2.5)?1.-uRow:1.;
    float lh=max(ln(abs(h.x-floor(h.x+.5)),gh.x,.010)*qr,ln(abs(h.y-floor(h.y+.5)),gh.y,.012));
    e=max(e,lh*.52);
    int hr=int(hi.y)*6+int(hi.x); float ha=asp*4./6.; float hc=mix(.16,.085,smoothstep(80.,230.,hp));
    vec2 sh=hn*vec2(ha,1.)/hc; vec2 hq=(hf*vec2(ha,1.)-vec2(.08,.08))/hc;
    float skip=qr*((hi.y<.5&&hi.x<1.5)?0.:1.)*((n==1&&hi.y<1.5&&hi.x<2.5)?t2:1.);
    e=max(e,skip*.72*numl(hr,hq,hc*hpx,dx*sh,dy*sh,.4)*smoothstep(50.,90.,hp));
    float mp=hp/6.; float mk=smoothstep(7.,16.,mp);
    if(mk>.001){
     vec2 mm2=hf*vec2(10.,6.); vec2 gm=gh*vec2(10.,6.);
     float lm=max(ln(abs(mm2.x-floor(mm2.x+.5)),gm.x,.02),ln(abs(mm2.y-floor(mm2.y+.5)),gm.y,.03));
     e=max(e,lm*.26*mk*qr);
    }
    K=max(K,e*hk*mix(1.,clr,.85));
   }
  }
 } else {
  float c=.30; float nt=0.; vec2 s=vec2(asp,1.)/c;
  if(p.y<0.&&p.x>-.2){ ${CAL_COL_START.map(
    (col, idx) =>
      `if(p.x>=${zi(col)}&&p.x<${zi(col)}+3.){ int m=${idx}; vec2 q=(vec2((p.x-${zi(col)}-.04)*asp,p.y+.46))/c; nt=max(nt,label(q,vec2(float(m%3)*682.,640.+float(m/3)*128.),vec2(uMw[m],128.),vec2(20.,19.),77.,c*big,dx*s,dy*s,.4)); }`,
  ).join("\n")} K=max(K,nt); }
  if(p.x<0.&&p.x>-.75&&p.y>=0.&&p.y<14.){ int r=id.y%7; int w=r==0?0:r==1?1:r==2?2:r==3?1:r==4?3:4; float cc=.27; vec2 sw=vec2(asp,1.)/cc; vec2 q=vec2((p.x+.42)*asp,f.y-.365)/cc; float a=label(q,vec2(float(w)*192.,1152.),vec2(192.,192.),vec2(96.,37.),113.,cc*big,dx*sw,dy*sw,.4); if(r==6) Rd=max(Rd,a); else K=max(K,a); }
  // Print registration crosshairs & halftone control strip (matches calendar_b0_end / p04_cal_vs_orig)
  for(int i=0;i<2;i++){ vec2 c0=vec2(i==0?-.98:27.4,i==0?14.45:7.); vec2 d=(p-c0)*vec2(asp,1.); float R=length(d); float gy=g.y; float x=max(max(ln(abs(R-.16),gy,.022),ln(abs(d.x),gy,.018)*step(abs(d.y),.3)),ln(abs(d.y),gy,.018)*step(abs(d.x),.3)); K=max(K,x); vec2 dr=d-vec2(.018,.012); Rd=max(Rd,ln(abs(length(dr)-.16),gy,.022)*.9); }
  if(p.y>14.36&&p.y<14.62&&p.x>9.&&p.x<18.){ float i=floor((p.x-9.)/.5); float fx=fract((p.x-9.)/.5); float v=i<9.?(i+1.)/9.:1.-(i-9.)/9.; float dot1=step(length((fract(p*vec2(14.*asp,14.)*mat2(.7,.7,-.7,.7))-.5)),sqrt(v)*.62); if(fx<.94){ if(i<9.) K=max(K,mix(dot1,v,.5)*.95); else Rd=max(Rd,mix(dot1,v,.5)*.95); } }
 }
 vec3 t1=vT1/l1,t2=vT2/l2; vec3 N=vN0; float ao=1.; vec2 ed=min(f,1.-f);
 float puffN=ing?clamp(vA/max(min(l1,l2),1e-3)*8.,0.,1.):0.;
 if(ing){ vec2 c=2.*f-1.; vec2 c1=1.-c*c; float w=max(c1.x*c1.y,0.); float dP=mix(.6*pow(w+.03,-.4)*1.1162,1.,uFish*.8); vec2 dh=dP*(-4.*c)*c1.yx;
  float px1=sin(f.x*46.+hash12(floor(p)+vec2(0.,floor(f.y+.5)))*40.+uTime*.35)*exp(-ed.y*13.), px2=sin(f.y*38.+hash12(floor(p)*1.7+vec2(floor(f.x+.5),0.))*40.-uTime*.3)*exp(-ed.x*13.); dh+=vec2(px1*smoothstep(0.,.12,ed.x),px2*smoothstep(0.,.12,ed.y))*1.25;
  N=normalize(N-t1*dh.x*vA/l1-t2*dh.y*vA/l2); float m=ed.x*asp*ed.y/(ed.x*asp+ed.y+1e-4)*1.25; ao=mix(1.,mix(mix(.42,.72,uFish),1.,smoothstep(0.,.2,m))*.86+.14,puffN); }
 N=normalize(N+(t1*(fb.g-.5)+t2*(fb.b-.5))*.42);
 // Perforation micro slits when stretched
 float gap=0.,lip=0.;
 if(ing&&isDay){ float st=smoothstep(130.,380.,bd)*(1.-.75*uFish); if(st>.001){ for(int i=0;i<2;i++){ float al=i==0?f.y:f.x; float dd=i==0?ed.x*asp:ed.y; float sd=i==0?step(.5,f.x):step(.5,f.y); vec2 key=floor(p)+(i==0?vec2(sd,0.):vec2(0.,sd)); float h=hash12(key*vec2(1.3,2.1)+float(i)*17.); float len=.25+.6*h; float c=.5+(hash12(key+5.)-.5)*.35; float s=clamp(1.-abs(al-c)/(len*.5),0.,1.); float wob=dd<.03?(vn(vec2(al*46.,h*90.))-.5)+.6*(vn(vec2(al*140.,h*40.))-.5):0.; float wd=st*h*.017*pow(s,.6); if(h>.35&&dd<.03){ float x=dd-wd-wob*.006*step(.001,s)*st; float aa=g.y; gap=max(gap,s>0.?smoothstep(aa,-aa,x):0.); lip=max(lip,s>0.?smoothstep(.016,.0,x)*st:0.); } } } }
 float sh=shadow(vW+vN0*.02,.0065);
 float inkN=.93+.14*fz; vec3 alb=vec3(.955,.945,.922)*(1.+.10*fz)*(.975+.05*fb.a);
 if(isDay&&mod(D.g,2.)>.5) alb*=mix(1.,.952,inner); if(isDay&&D.b>5.5) alb*=mix(vec3(1.),vec3(1.,.955,.935),inner);
 float kk=clamp(K*(1.+fz*.35),0.,1.)*inkN*mix(1.,clr,.97), rr=clamp(Rd*(1.+fz*.35),0.,1.)*inkN*mix(1.,clr,.97);
 alb*=mix(vec3(1.),vec3(.82,.045,.035),rr); alb*=mix(vec3(1.),vec3(.028,.028,.031),kk);
 alb=mix(alb,vec3(.96,.95,.93),lip*.6*(1.-gap));
 vec3 col=paperLight(alb,N,vW,ao,sh); col=mix(col,vec3(.012,.0105,.0095),gap*.96);
 if(uFish>0.){ vec2 a=abs(p-vec2(${zi(CELL_NEWMENU.x)},${zi(CELL_NEWMENU.y)})-.5); vec2 e=1.-1./(1.+max(a-.5,0.)*uQ); float q=max(e.x,e.y); col*=mix(vec3(1.),(jul?vec3(1.):mix(vec3(.94,.935,.925),vec3(.76,.75,.74),smoothstep(0.,.9,q))),uFish); }
 col*=mix(vec3(1.),jul?vec3(.08,.10,.14):vec3(.22,.23,.26),uNight);
 o=vec4(max(col,0.),1.); }`;

  const CAL_SPINE_VS = `
precision highp float; in vec3 position; uniform mat4 projectionMatrix,modelViewMatrix,modelMatrix; uniform float uTime,uShud,uLam; out vec2 vU; out vec3 vW; out vec3 vN0;
float zz(vec2 p){ float h=clamp((1.15-p.y)/2.5,0.,1.); return .02*sin(p.x*.5+uTime*.8)*h+.1*uShud*sin(p.x*1.1-uTime*28.)*h+.05*h*uLam*sin(p.x*.9+uTime*1.3); }
void main(){ vec3 p=position; float e=.02; float z=zz(p.xy); p.z+=z; vec3 n=normalize(vec3(-(zz(position.xy+vec2(e,0))-z)/e,-(zz(position.xy+vec2(0,e))-z)/e,1.)); vU=position.xy; vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vN0=normalize(mat3(modelMatrix)*n); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;

  // Exact bookcloth spine + 4 brushed wire binding spirals + registration marks from scene_dominoes.pretty.js (eb)
  const CAL_SPINE_FS =
    "precision highp float; uniform float uTime;" +
    CAL_LIGHT +
    `
in vec2 vU; in vec3 vW,vN0; out vec4 o;
float ln(float d,float g,float w){ float wp=w/g,lw=max(wp,1.); return clamp(lw*.5+.5-d/g,0.,1.)*min(1.,wp/lw); }
void main(){ vec4 fb=fibre(vU+11.3,0.); float fz=fb.r-.5; float g=length(dFdy(vU))+1e-5; vec3 N=normalize(vN0+vec3((fb.gb-.5)*.42,0.)); vec3 alb=vec3(.955,.945,.922)*(1.+.10*fz)*(.975+.05*fb.a); float ao=1.;
 float K=0.,R=0.; for(int i=0;i<2;i++){ vec2 d=vU-vec2(i==0?-9.24:9.24,.83); float r=length(d); K=max(K,max(max(ln(abs(r-.085),g,.012),ln(abs(d.x),g,.010)*step(abs(d.y),.16)),ln(abs(d.y),g,.010)*step(abs(d.x),.16))); R=max(R,ln(abs(length(d-vec2(.010,-.007))-.085),g,.012)); }
 alb*=mix(vec3(1.),vec3(.80,.045,.035),R*.9); alb*=mix(vec3(1.),vec3(.028,.028,.031),K*.92);
 float y=vU.y+1.06; float cl=smoothstep(-g,g,-y); if(cl>0.){ vec2 w=vU*vec2(46.,46.); float weave=.5+.5*sin(w.x*6.2832)*sin(w.y*6.2832); vec3 rc=vec3(.04,.038,.038)*(.72+.4*weave+.35*fz); alb=mix(alb,rc,cl); float c=(vU.y+1.17)/.11; N=normalize(N+cl*vec3((weave-.5)*.25,c*.5,0.)); }
 vec3 add=vec3(0.); for(int i=0;i<4;i++){ float x0=-6.9+4.6*float(i); vec2 d=vec2(vU.x-x0,vU.y+1.155); float q=length(vec2(max(abs(d.x)-.21,0.),d.y)); float m=smoothstep(.026+g,.026-g,q); vec2 ds=d-vec2(.02,-.03); float qs=length(vec2(max(abs(ds.x)-.21,0.),ds.y)); alb*=1.-.55*smoothstep(.06,.015,qs)*(1.-m); float ny=clamp(d.y/.026,-1.,1.); vec3 nm=normalize(vec3(d.x*.6,ny,sqrt(max(1.-ny*ny,.02)))); float sn=pow(max(dot(nm,normalize(uL+vec3(0,0,1))),0.),38.); alb=mix(alb,vec3(.36,.365,.37)*(.35+.65*nm.z),m); add+=m*sn*vec3(1.2,1.15,1.0); N=mix(N,vec3(0,0,1),m); }
 float sh=shadow(vW+vec3(0,0,.03),.005); vec3 col=paperLight(alb,N,vW,ao,sh)+add*sh; o=vec4(col,1.); }`;

  // Rich textured terracotta-crimson bookcloth cover wall behind calendar (never flat paint!)
  const CAL_WALL_FS =
    "precision highp float; uniform float uTime,uNight;" +
    CAL_LIGHT +
    `
in vec2 vU; in vec3 vW,vN0; out vec4 o; void main(){ vec4 a=texture(uPaper,vU*.31),b=texture(uPaper,vU*.093+.37); float f=(a.r-.5)*1.4+(b.r-.5); vec3 alb=vec3(.78,.062,.042)*(1.+f*.42)*(.86+.30*b.a); vec3 N=normalize(vec3((a.gb-.5)*.95+(b.gb-.5)*.7,1.)); float sh=shadow(vW,.010); o=vec4(paperLight(alb,N,vW,.92,sh)*mix(1.,.22,uNight),1.); }`;

  window.SCENE_P04_SCALE_CAL = {
    id: "scale",
    title: "从长沙一家店到 40 家",
    enterWith: "portal-in",
    hud: {
      font: "monoMed",
      color: (s) => (s.beat >= 3 ? "#121214" : s.beat >= 2 ? "#ffffff" : "#243039"),
      alpha: 0.85,
    },
    beats: [
      { dur: 4.8, hold: 3.4, delay: 0.8, page: "4" },
      { dur: 6.4, hold: 3.8, page: "4" },
      { dur: 6.8, hold: 4.5, page: "4" },
      { dur: 6.2, hold: 3.6, page: "4" },
      { dur: 5.6, hold: 4.8, page: "4" },
    ],
    notes: [
      "从长沙一家店，到现在 40 家：一页纸折出一层新高度，每页对应一家门店。",
      "折纸持续往上叠出，逐站走过长沙、襄阳、武汉到 40 家湘鄂门店。",
      "穿过浓密云海走到地球曲率边缘，40 家之上仍在继续往上生长。",
      "切至亮调阳光窗影纸质挂历：2024 长沙首店至 2025 年底开放加盟。",
      "2026 常德吾悦 → 2026.7 荆门银泰双菜单 → 2026.9 新菜单全面上线。",
    ],
    create(ctx) {
      const { gfx, view } = ctx;
      const r = gfx.r;

      // ---- Full-quality Tower Targets (4x MSAA, 3D Perlin-Worley clouds, Earth reflection) ----
      const rtTowerMs = gfx.target({ samples: 4, depth: !0 });
      const rtTowerRes = gfx.target({});
      const rtRefl = gfx.target({ scale: 0.5, depth: !0 });
      const rtCloudBack = gfx.target({ scale: 0.5 });
      const rtCloudFront = gfx.target({ scale: 0.5 });
      const rtCalMs = gfx.target({ samples: 4, depth: !0 });
      const rtCalOut = gfx.target({});
      const rtShadow = new C.CONSTS.Jn(1024, 724, { depthBuffer: !0, type: $e });
      rtShadow.depthTexture = new C.CONSTS.Bi(1024, 724, hi);
      rtShadow.depthTexture.minFilter = rtShadow.depthTexture.magFilter = He;

      const tN3 = new WebGL3DRenderTarget(96, 96, 96, { depthBuffer: !1, type: $e, format: Un, minFilter: He, magFilter: He });
      tN3.texture.wrapS = tN3.texture.wrapT = tN3.texture.wrapR = an;
      const tN2 = gfx.target({ w: 512, h: 512, type: $e, wrap: an, mips: !0 });
      tN2.texture.anisotropy = 8;

      // ---- TOWER SCENE ----
      const uCam = new Ye(35, 1, 0.4, 3e4);
      const h = (v) => ({ value: v });
      const td = {
        uSun: h(new F()), uCam: h(new F()), uCamV: null, uF: h(new F()), uX: h(new F()), uY: h(new F()),
        uAlt: h(0), uSp: h(0), uDay: h(0), uR: h(2e6), uDip: h(0), uT: h(0), uTime2: null,
        uPx: h(0), uPxS: h(0), tN3: h(tN3.texture), tN2: h(tN2.texture), uTop: h(new Nt(30, 30)),
        uCl: h(new ie(150, 272, 1, 0)), uS: h(Array.from({ length: 48 }, () => new ie())),
        uMir: h(1), uHead: h(0), uHeadP: h(new ie()), uHeadR: h(0.3),
        uBase: h(BASE_Y), uHps: h(PER_SHEET), uPrev: h(new ne()), uMB: h(0), uMist: h(1),
        uStar: h(0), uCov: h(0.45), uErode: h(1), uNear: h(0),
      };
      td.uCamV = td.uCam; td.uTime2 = td.uT;

      const towerScene = new ge();
      towerScene.matrixWorldAutoUpdate = !1;
      const tMat = (vs, fs, extra = {}, opts = {}) =>
        new ce({ vertexShader: vs, fragmentShader: fs, glslVersion: re, uniforms: { ...td, ...extra }, side: oe, ...opts });
      const tAdd = (geo, mat, order = 0) => {
        const m = new Zt(geo, mat);
        m.frustumCulled = !1; m.renderOrder = order; towerScene.add(m); return m;
      };
      const blendOpts = { transparent: !0, blending: Ie, blendSrc: pe, blendDst: je, blendSrcAlpha: pe, blendDstAlpha: je };

      // Curve texture over 47 sheets
      const tCv = (() => {
        const arr = new Float32Array(8192 * 4);
        let vt = 0;
        for (let i = 0; i < 8192; i++) {
          const y = ((i + 0.5) / 8192) * 47.0;
          while (vt < XI.length - 2 && XI[vt + 1].y < y) vt++;
          const a = XI[vt], b = XI[vt + 1], t = Ct((y - a.y) / Math.max(1e-8, b.y - a.y));
          arr[i * 4] = K(a.x, b.x, t);
          arr[i * 4 + 1] = K(a.s, b.s, t);
          arr[i * 4 + 2] = 1;
          arr[i * 4 + 3] = 1;
        }
        const tx = new Tn(arr, 8192, 1, Un, An);
        tx.minFilter = tx.magFilter = He; tx.needsUpdate = !0; return tx;
      })();

      // Base sheet 0 chart face canvas (only bottom 1-store face)
      const cFace = document.createElement("canvas");
      cFace.width = 2560; cFace.height = 1440;
      const tFace = new Hn(cFace);
      tFace.colorSpace = Mn; tFace.anisotropy = 8; tFace.generateMipmaps = !0; tFace.minFilter = Pn;
      {
        const ctxF = cFace.getContext("2d");
        ctxF.fillStyle = "#ffffff"; ctxF.fillRect(0, 0, 2560, 1440);
        ctxF.strokeStyle = "#cbc7be"; ctxF.lineWidth = 2;
        ctxF.beginPath(); ctxF.moveTo(140, 1340); ctxF.lineTo(2420, 1340); ctxF.stroke();
        ctxF.fillStyle = "#111111"; ctxF.font = Ln("display", 62);
        ctxF.fillText("食米家品牌门店规模", 110, 220);
        ctxF.fillStyle = "#7a736a"; ctxF.font = Ln("text", 28);
        ctxF.fillText("实跑品牌门店 · 每折叠一页向上叠加一店", 112, 274);
      }
      tFace.needsUpdate = !0;

      // 47-instance Z-foldable paper sheets
      const geoSheet = new Oe();
      {
        const pl = new Ke(1, 1, 44, 12);
        pl.translate(0, 0.5, 0);
        geoSheet.index = pl.index;
        geoSheet.setAttribute("position", pl.getAttribute("position"));
        geoSheet.setAttribute("iK", new Ue(Float32Array.from({ length: SHEETS_N }, (_, k) => k), 1));
        geoSheet.instanceCount = SHEETS_N;
      }
      const redCol = new F(...srgbToLin("#d83214"));
      tAdd(geoSheet, tMat(SY_VS, AY_FS, { tFace: h(tFace), tCv: h(tCv), uRed: h(redCol), uPass2: h(S_40 + 18) }), 0);

      // Red spine tube across all 47 sheets
      {
        const pos = new Float32Array(XI.length * 9 * 4);
        const tan = new Float32Array(XI.length * 9 * 3);
        const idx = [];
        XI.forEach((pt, i) => {
          for (let j = 0; j < 9; j++) {
            const k = i * 9 + j;
            pos.set([pt.x, pt.y, pt.s, 0], k * 4);
            tan.set([pt.x > 0 ? 0.04 : 0.02, 1, (Math.PI * j) / 8], k * 3);
            if (i && j) {
              const a = k, b = k - 1, c = k - 9, d = k - 9 - 1;
              idx.push(d, c, b, b, c, a);
            }
          }
        });
        const gCurve = new Qt();
        gCurve.setAttribute("aP", new $t(pos, 4));
        gCurve.setAttribute("aT", new $t(tan, 3));
        gCurve.setIndex(idx);
        gCurve.boundingSphere = new Be(new F(), 1e6);
        tAdd(gCurve, tMat(RY_VS, LY_FS, { uW: h(0.16), uDash0: h(S_40), uRed: h(redCol) }, blendOpts), 2);
      }

      // Milestone pins on sheets
      {
        const gPin = new Oe();
        const cyl = new C.THREE.CylinderGeometry(0.92, 1, 1, 24, 1);
        cyl.rotateX(Math.PI / 2); cyl.translate(0, 0, 0.5);
        gPin.index = cyl.index;
        gPin.setAttribute("position", cyl.getAttribute("position"));
        gPin.setAttribute("normal", cyl.getAttribute("normal"));
        const dArr = new Float32Array(TOWER_MILESTONES.flatMap((m) => [storeCurveX(m.y), m.y, m.v === 40 ? 0.85 : 0.45, m.s]));
        gPin.setAttribute("iD", new Ue(dArr, 4));
        gPin.instanceCount = TOWER_MILESTONES.length;
        tAdd(gPin, tMat(FY_VS, PV_FS, { uCol: h(new F(0.015, 0.017, 0.022)), uGl: h(1) }), 3);
      }
      tAdd(new C.THREE.SphereGeometry(1, 24, 18), tMat(HY_VS, PV_FS, { uCol: h(redCol), uGl: h(1.4) }), 4);

      // Exact original LBS 420 velocity-aligned speed sparkles (lt) for high-altitude warp sensation!
      const sparkleMesh = (() => {
        const rnd = ze(11);
        const gSp = new Oe();
        gSp.setAttribute("position", new $t(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2));
        gSp.setIndex([0, 1, 2, 0, 2, 3]);
        gSp.setAttribute("iM", new Ue(Float32Array.from({ length: 420 * 4 }, rnd), 4));
        gSp.instanceCount = 420;
        gSp.boundingSphere = new Be(new F(), 1e6);
        return tAdd(
          gSp,
          tMat(SPARKLE_VS, SPARKLE_FS, { uVel: h(new F()), uBox: h(new F(46, 40, 46)), uMoA: h(0) }, { ...blendOpts, depthWrite: !1 }),
          6,
        );
      })();
      const prevCamPos = new F();
      let hasPrevCam = !1;

      // Wall text labels: first 9 stores in exact order on sheets 1..9 + scale milestones, strictly single-sheet clamped
      const cLabels = document.createElement("canvas");
      cLabels.width = 2048; cLabels.height = 2048;
      const tLabels = new Hn(cLabels);
      tLabels.colorSpace = Mn; tLabels.anisotropy = 8; tLabels.generateMipmaps = !0; tLabels.minFilter = Pn;
      const gLabels = new Qt();
      {
        const ctxL = cLabels.getContext("2d");
        ctxL.clearRect(0, 0, 2048, 2048); ctxL.fillStyle = "#000"; ctxL.textBaseline = "alphabetic";
        const pos = [], uvs = [], idx = [];
        let cx = 12, cy = 12, rowH = 0;
        const addLbl = (str, pxSize, fontKey, worldH, vx, vy, align, revealS, segs) => {
          ctxL.font = Ln(fontKey, pxSize);
          const wPx = Math.ceil(ctxL.measureText(str).width) + 20;
          const hPx = Math.ceil(pxSize * 1.38);
          if (cx + wPx > 2036) { cx = 12; cy += rowH + 10; rowH = 0; }
          ctxL.fillText(str, cx + 10, cy + pxSize * 1.02);
          const u0 = cx / 2048, u1 = (cx + wPx) / 2048, v0 = 1 - (cy + hPx) / 2048, v1 = 1 - cy / 2048;
          cx += wPx + 10; rowH = Math.max(rowH, hPx);
          const sc = worldH / pxSize;
          const wW = (wPx * sc) / SHEET_W, wH = (hPx * sc) / SHEET_H;
          const x0 = align === "r" ? vx - wW : vx;
          const sheetK = Math.max(0, Math.floor(vy));
          const y0 = sheetK + Ct(vy - sheetK - wH * 0.5, 0.14, 0.86 - wH);
          const base = pos.length / 2;
          for (let a = 0; a < 2; a++)
            for (let b = 0; b <= segs; b++) {
              const f = b / segs;
              pos.push(x0 + wW * f, y0 + wH * a);
              uvs.push(K(u0, u1, f), a ? v1 : v0, revealS, f);
              if (a && b) {
                const p3 = base + (segs + 1) + b, p2 = p3 - 1, p1 = base + b, p0 = p1 - 1;
                idx.push(p0, p1, p2, p2, p1, p3);
              }
            }
        };
        TOWER_MILESTONES.forEach((m) => {
          const isLeft = m.align === "l";
          const wh = m.v === 40 ? 2.5 : m.v === 1 ? 2.0 : m.v <= 9 ? 1.85 : 2.1;
          addLbl(m.label, 84, "textMed", wh, storeCurveX(m.y) + (isLeft ? 0.026 : -0.026), m.y, m.align || "r", m.v === 1 ? -2 : m.s - 12, 12);
        });
        for (let st = 5; st <= 40; st += 5) {
          const y = st - 1 + 0.52;
          addLbl(`${st} 家`, 64, "text", 1.5, 0.08, y, "l", -1, 4);
        }
        gLabels.setAttribute("position", new $t(new Float32Array(pos), 2));
        gLabels.setAttribute("aU", new $t(new Float32Array(uvs), 4));
        gLabels.setIndex(idx);
        gLabels.boundingSphere = new Be(new F(), 1e6);
        tLabels.needsUpdate = !0;
      }
      tAdd(gLabels, tMat(CY_VS, UY_FS, { tW: h(tLabels) }, { ...blendOpts, depthWrite: !1 }), 1);

      const passCloudBack = gfx.pass(CLOUD_RAYMARCH_FS, { ...td, uSeg: h(0), uSteps: h(34) });
      const passCloudFront = gfx.pass(CLOUD_RAYMARCH_FS, { ...td, uSeg: h(1), uSteps: h(34) });
      const passSkyWater = gfx.pass(SKY_WATER_EARTH_FS, { ...td, tRefl: h(rtRefl.texture), tBack: h(rtCloudBack.texture), uReflOn: h(1) });
      const passFrontComp = gfx.pass(FRONT_COMP_FS, { ...td, tA: h(rtTowerMs.texture), tFront: h(rtCloudFront.texture), uFrontOn: h(0) });

      // Tower 2D Overlay anchored cleanly on left dark/open sky/space (zero wall/grid collision!)
      const ovTower = ctx.overlay();
      const tTower0 = ctx.text("从长沙一家店，\n到现在 40 家。", {
        x: 98,
        y: 260,
        size: 80,
        font: "display",
        color: "#fbf6ec",
        valign: "middle",
        leading: 1.15,
        tracking: -0.02,
      });
      const counter40 = createCounter1to40(ctx, 102, 540);
      const tTower1 = ctx.text("快速开店。", {
        x: 98,
        y: 440,
        size: 112,
        font: "display",
        color: "#ffffff",
        valign: "middle",
        tracking: -0.02,
      });
      const tTowerSub1 = ctx.text("每一页纸对应一家门店\n湖南（长沙 · 株洲 · 常德 · 娄底等）\n湖北（武汉 · 襄阳 · 荆州 · 黄石 · 荆门等）", {
        x: 102,
        y: 620,
        size: 28,
        font: "text",
        color: "#e6dfd2",
        valign: "middle",
        leading: 1.48,
      });
      ovTower.add(tTower0, tTower1, tTowerSub1, ...counter40.blocks);

      // ---- CALENDAR SCENE (Part B: Beats 3 & 4) ----
      const calWarp = new CalWarp();
      const calScene = new ge();
      const calShScene = new ge();
      const calCam = new Ye(26, 1, 1, 120);
      const calShCam = new Ci(-13, 13, 9, -9, 1, 60);
      const calLut = new Tn(calWarp.lut, OS_N, 1, Qi, An);
      calLut.minFilter = calLut.magFilter = Je;
      const calDays = new Tn(buildCalDaysData(), 27, 14, Un, $e);
      calDays.minFilter = calDays.magFilter = Je; calDays.needsUpdate = !0;

      const cp = {
        uLut: h(calLut), uOm: h(1), uRa: h(1), uZ: h(1), uFish: h(0), uLam: h(0), uTime: h(0),
        uShud: h(0), uPuff: h(0), uBreath: h(0.1), uM: h(new ie()), uH: h(new ie()),
        uTr: h(new Nt()), uAn: h(new Nt(calWarp.A.x, calWarp.A.y)),
        uSh: h(rtShadow.depthTexture), uLVP: h(new ne()), uL: h(new F()),
        uPaper: h(null), uPx: h(1), uAtlas: h(null), uDays: h(calDays),
        uMw: h(new Float32Array(12)), uYw: h(1), uInner: h(1), uEdge: h(24),
        uClr: h(new ie()), uClrA: h(0), uHead: h(new Nt(9, 9)), uQ: h(0.5),
        uGobo: h(0.54), uSlide: h(0), uRow: h(0), uNight: h(0), uDs: h(1), uRes: h(new Nt()),
        uClipY: h(99),
      };
      const cMat = (vs, fs, extra = {}) =>
        new ce({ vertexShader: vs, fragmentShader: fs, glslVersion: re, uniforms: cp, side: oe, ...extra });

      const makeAxis = (a, b, step, focus, fStep) => {
        const arr = [];
        for (let k = Math.floor(a); k < b; k++) {
          const n = k === focus ? fStep : step;
          for (let d = 0; d < n; d++) {
            const v = k + d / n;
            if (v >= a - 1e-6 && v < b) arr.push(v);
          }
        }
        if (arr[0] > a) arr.unshift(a);
        arr.push(b);
        return arr;
      };
      const gx = makeAxis(MH.x0, MH.x1, 8, CELL_NEWMENU.x, 48);
      const gy = makeAxis(MH.y0, MH.y1, 8, CELL_NEWMENU.y, 40);
      const cPos = new Float32Array(gx.length * gy.length * 2);
      const cIdx = new Uint32Array((gx.length - 1) * (gy.length - 1) * 6);
      let ptr = 0;
      for (const yv of gy) for (const xv of gx) { cPos[ptr++] = xv; cPos[ptr++] = yv; }
      ptr = 0;
      for (let y = 0; y < gy.length - 1; y++)
        for (let x = 0; x < gx.length - 1; x++) {
          const i0 = y * gx.length + x;
          cIdx.set([i0, i0 + gx.length, i0 + 1, i0 + 1, i0 + gx.length, i0 + gx.length + 1], ptr);
          ptr += 6;
        }
      const gCal = new Qt();
      gCal.setAttribute("position", new $t(cPos, 2));
      gCal.setIndex(new $t(cIdx, 1));
      gCal.boundingSphere = new Be(new F(), 1e6);

      const mCal = new Zt(gCal, cMat(CAL_VV, CAL_SHEET_FS));
      mCal.frustumCulled = !1; mCal.renderOrder = -2; calScene.add(mCal);
      const mCalSh = new Zt(gCal, cMat(CAL_VV, CAL_SHADOW_FS, { colorWrite: !1, polygonOffset: !0, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }));
      mCalSh.frustumCulled = !1; calShScene.add(mCalSh);

      const gSpine = new Ke(19.2, 2.44, 40, 4);
      const grpSpine = new Kn(), grpSpineSh = new Kn();
      calScene.add(grpSpine); calShScene.add(grpSpineSh);
      const mSpine = new Zt(gSpine, cMat(CAL_SPINE_VS, CAL_SPINE_FS));
      mSpine.frustumCulled = !1; mSpine.renderOrder = -3; grpSpine.add(mSpine);
      const mSpineSh = new Zt(gSpine, cMat(CAL_SPINE_VS, CAL_SHADOW_FS, { colorWrite: !1, polygonOffset: !0, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }));
      mSpineSh.frustumCulled = !1; grpSpineSh.add(mSpineSh);

      const mWall = new Zt(
        new Ke(80, 50, 1, 1),
        cMat(CAL_SPINE_VS.replace("float zz(vec2 p){", "float zz(vec2 p){ return 0.; } float zzz(vec2 p){"), CAL_WALL_FS),
      );
      mWall.frustumCulled = !1; mWall.position.z = -0.16; mWall.renderOrder = -1; calScene.add(mWall);

      const addSpineText = (txt, opts) => {
        const blk = ctx.text(txt, { color: "#121214", font: "display", ...opts });
        const g = blk.in3D(0.01, { depthTest: !1 });
        grpSpine.add(g); g.renderOrder = 5; blk.mesh.renderOrder = 20;
        return blk;
      };
      const tCalYear = addSpineText("2024–2026", { size: 106, valign: "middle", raster: 1.2, tracking: -0.02 });
      const tCalSubA = addSpineText("从长沙首店出发，每一步都有落点。", { size: 54, valign: "middle", raster: 1.2 });
      const tCalSubB = addSpineText("按门店大事记缩放时间轴：\n每一步都算在节奏里。", { size: 52, valign: "middle", leading: 1.18, raster: 1.2 });

      // ACES bright paper post pass for Calendar so white paper is warm bright white (no muddy grey!)
      const calPostPass = gfx.pass(
        Fe +
          `uniform sampler2D tA;
           vec3 acesC(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
           void main(){
             vec3 c=texture(tA,vUv).rgb;
             c=acesC(c*1.58);
             o=vec4(pow(max(c,0.),vec3(1./2.2)),1.);
           }`,
        { tA: null },
      );

      // Exact textured cotton-paper slip shader from source-lbs/scenes/scene_calendar.pretty.js (lt)
      const ovCal = ctx.overlay();
      const makePaperSlip = (rot) => {
        const m = new Zt(
          new Ke(1, 1),
          new ce({
            glslVersion: re,
            transparent: !0,
            depthTest: !1,
            depthWrite: !1,
            side: oe,
            blending: Ie,
            blendSrc: pe,
            blendDst: je,
            uniforms: { uR: { value: new ie() }, uRot: { value: rot }, uK: { value: 0 }, uPaper: cp.uPaper },
            vertexShader:
              "precision highp float; in vec3 position; uniform mat4 projectionMatrix; uniform vec4 uR; uniform float uRot; out vec2 vP; void main(){ vec2 h=uR.zw*.5+60.; vP=position.xy*2.*h; float s=sin(uRot),k=cos(uRot); gl_Position=projectionMatrix*vec4(uR.xy+uR.zw*.5+vec2(vP.x*k-vP.y*s,vP.x*s+vP.y*k),0.,1.); }",
            fragmentShader:
              "precision highp float; in vec2 vP; out vec4 o; uniform vec4 uR; uniform float uK; uniform sampler2D uPaper; float bx(vec2 p,vec2 b){ vec2 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,q.y),0.); } void main(){ vec2 h=uR.zw*.5; float w=uR.z*uK; vec2 c=vec2(-h.x+w*.5,0.); vec2 b=vec2(w*.5,h.y); float d=bx(vP-c,b); vec4 f=texture(uPaper,vP/520.); float a=clamp(.5-d*1.2,0.,1.)*step(.002,uK); float l=1.-exp(-max(uK,0.)*9.); float sh=.40*exp(-pow(max(bx(vP-c-vec2(7.,9.),b)+6.,0.)/13.,1.3))+.25*exp(-max(bx(vP-c-vec2(1.5,2.),b),0.)/2.5); vec3 col=vec3(.972,.965,.945)*(1.+(f.r-.5)*.07)-.05*smoothstep(-.2*h.x,h.x,vP.x-c.x)*.5; sh*=(1.-a)*step(.002,uK)*l; o=vec4(col*a,a+sh); }",
          }),
        );
        m.frustumCulled = !1;
        m.renderOrder = 1;
        return m;
      };
      const slipA = makePaperSlip(-0.006);
      const slipB = makePaperSlip(0.008);
      const slipC = makePaperSlip(0);
      const sb = new ctx.SelectBox({ handle: 9, line: 3 });

      const tMileA = ctx.text("2025.10 进入武汉 · 2025 年底开放加盟", {
        size: 36, font: "textMed", color: "#121214", valign: "middle", order: 2,
      });
      const tMileB = ctx.text("2026.9 新菜单全面上线", {
        size: 48, font: "displayBold", color: "#121214", align: "right", valign: "middle", order: 2,
      });
      const tMileC = ctx.text("2024 长沙首店开业 · 走出长沙 → 2025 布局襄阳片区\n2026 常德吾悦开业，进入湖南地级市 · 2026.7 荆门银泰，试点双菜单", {
        x: 92, y: 970, size: 25, font: "text", color: "#121214", valign: "middle", leading: 1.32, order: 2,
      });
      const tDayHero = ctx.text("每一步，都算在节奏里。", {
        x: 960, y: 632, size: 80, font: "display", color: "#121214", align: "center", valign: "middle", tracking: -0.02, order: 2,
      });
      const tDaySub = ctx.text("2024 长沙首店  →  2026.9 新菜单全面上线", {
        x: 960, y: 722, size: 28, font: "text", color: "#44403a", align: "center", valign: "middle", order: 2,
      });
      ovCal.add(slipA, slipB, slipC, tMileA, tMileB, tMileC, tDayHero, tDaySub, sb);

      const fitSlip = (mesh, blk, k, px, py) => {
        mesh.material.uniforms.uR.value.set(
          blk.x + blk.box.x - px,
          blk.y + blk.box.y + blk.box.h / 2 - py,
          blk.box.w + px * 2,
          py * 2,
        );
        mesh.material.uniforms.uK.value = k;
        mesh.visible = k > 0.002;
      };

      const tmpProj = new F();
      const tmpAt = [0, 0];
      const projPt = (wx, wy, wz = 0) => {
        tmpProj.set(wx, wy, wz).project(calCam);
        return [view.x0 + (tmpProj.x * 0.5 + 0.5) * view.w, view.y0 + (-tmpProj.y * 0.5 + 0.5) * view.h];
      };
      // Exact 3D rotated cell bounding box J() from source-lbs/scenes/scene_calendar.pretty.js
      const cellBox = (cell, zOff) => {
        const pts = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([dx, dy]) => {
          calWarp.at(cell.x + dx, cell.y + dy, tmpAt);
          return projPt(tmpAt[0], tmpAt[1], zOff);
        });
        const ang = Math.atan2(pts[1][1] + pts[2][1] - pts[0][1] - pts[3][1], pts[1][0] + pts[2][0] - pts[0][0] - pts[3][0]);
        const ca = Math.cos(-ang), sa = Math.sin(-ang);
        const cx = (pts[0][0] + pts[1][0] + pts[2][0] + pts[3][0]) / 4;
        const cy = (pts[0][1] + pts[1][1] + pts[2][1] + pts[3][1]) / 4;
        let hw = 0, hh = 0;
        for (const pt of pts) {
          const ox = pt[0] - cx, oy = pt[1] - cy;
          hw = Math.max(hw, Math.abs(ox * ca - oy * sa));
          hh = Math.max(hh, Math.abs(ox * sa + oy * ca));
        }
        return [cx, cy, hw * 2, hh * 2, ang];
      };

      const cutPass = gfx.pass(
        "uniform sampler2D tA,tB; uniform float p; void main(){ vec3 a=texture(tA,vUv).rgb, b=texture(tB,vUv).rgb; o=vec4(mix(a,b,smoothstep(0.,1.,p)),1.); }",
        { tA: null, tB: null, p: 0 },
      );

      let camPose = {}, camOut = {}, headPos = {}, headS = 0, lastY = -1;
      let fired = {}, prevProjMat = new ne(), hasPrev = !1;
      const cue = (k, cond, fn, s) => {
        if (cond && !fired[k] && s.dt > 0 && s.dir > 0) fn();
        fired[k] = cond;
      };

      return {
        async init() {
          // 1) Bake 3D Perlin-Worley volumetric cloud texture (96^3) once!
          const quadGeo = new Qt();
          quadGeo.setAttribute("position", new $t(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
          const bakeMat = new ce({
            vertexShader: "precision highp float; in vec3 position; out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }",
            fragmentShader: CLOUD3D_BAKE_FS,
            glslVersion: re,
            uniforms: { uZ: h(0) },
            depthTest: !1,
            depthWrite: !1,
          });
          const bakeMesh = new Zt(quadGeo, bakeMat);
          bakeMesh.frustumCulled = !1;
          const bakeScene = new ge();
          bakeScene.add(bakeMesh);
          const bakeCam = new In();
          for (let mz = 0; mz < 96; mz++) {
            bakeMat.uniforms.uZ.value = (mz + 0.5) / 96;
            r.setRenderTarget(tN3, mz);
            r.render(bakeScene, bakeCam);
          }
          bakeMat.dispose();
          quadGeo.dispose();

          // 2) Bake 2D macro coverage & salt-flat noise
          const pNoise = gfx.pass(NOISE2D_BAKE_FS);
          pNoise.render(tN2);
          r.setRenderTarget(null);
          pNoise.dispose();

          // 3) Calendar SDF atlas & paper fiber
          const atlas = buildCalAtlas(gfx);
          cp.uAtlas.value = atlas.tex;
          cp.uMw.value.set(atlas.mw);
          cp.uYw.value = atlas.yw;
          cp.uPaper.value = buildPaperTex(gfx);
        },
        enter() {
          fired = {};
          lastY = -1;
          hasPrev = !1;
        },
        exit() {
          if (!ctx.headless) {
            ctx.audio.param("wind", 0);
            ctx.audio.param("speed", 0);
          }
        },
        update(s) {
          const splitP = s.k(3, 0, 0.7, bt.lin); // 0 = Tower (Beats 0..2), 1 = Calendar (Beats 3..4)

          // ---- Update Part A: Tower (Beats 0..2) ----
          if (splitP < 1) {
            const gt = s.p[0] * 4.8 + s.p[1] * 6.4 + s.p[2] * 6.8;
            td.uT.value = s.t;

            // Curve head moves 1->40 stores (y=0..39.4) then continues upward past 40 (y=39.4..46.5)
            headS = evalHeadS(gt);
            curveAtS(headS, headPos);
            td.uHead.value = headS;
            td.uHeadP.value.set(headPos.x, headPos.y, headS, headPos.val);

            // Camera spline climbs along headPos.y * SHEET_H once f ramps 0->1 -> passes clouds (150-272m) -> orbit (~1380m)!
            evalCamSpline(gt, camPose);
            const ztVert = headPos.y * SHEET_H;
            Object.assign(camOut, camPose);
            camOut.y = camPose.y + camPose.f * ztVert + s.mouse.y * 1.4;
            camOut.ly = camPose.ly + camPose.f * ztVert;
            camOut.x = camPose.x + s.mouse.x * 2.0;

            // Smooth entry from flat stage to 3D slide
            const enterK = kt(s.enter);
            if (enterK < 1) {
              const zt = Math.tan((30 * Math.PI) / 360);
              const dist0 = Math.min(15 / zt, 26.66667 / (zt * gfx.aspect));
              camOut.z = K(dist0, camOut.z, enterK);
              camOut.x = K(0, camOut.x, enterK);
              camOut.y = K(15, camOut.y, enterK);
              camOut.lx = K(0, camOut.lx, enterK);
              camOut.ly = K(15, camOut.ly, enterK);
              camOut.fov = K(30, camOut.fov, enterK);
            }

            // Original LBS narrow-screen safe horizontal FOV guard (zero clipping on 1.1:1 square windows!)
            let effFov = camOut.fov;
            if (gfx.aspect < 16 / 9) {
              effFov = (2 * Math.atan(Math.tan((effFov * Math.PI) / 360) * K(1, (16 / 9) / gfx.aspect, enterK * 0.8)) * 180) / Math.PI;
            }
            uCam.fov = effFov;
            uCam.aspect = gfx.aspect;
            uCam.position.set(camOut.x, camOut.y, camOut.z);
            {
              const dx = camOut.lx - camOut.x, dy = camOut.ly - camOut.y, dz = camOut.lz - camOut.z;
              uCam.rotation.set(Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(-dx, -dz), -camOut.r, "YXZ");
            }
            uCam.updateMatrixWorld();
            uCam.updateProjectionMatrix();

            // Drive 420 velocity-aligned speed sparkles (lt) for authentic LBS high-speed ascent sensation!
            {
              const velU = sparkleMesh.material.uniforms.uVel.value;
              if (s.dt > 5e-4 && hasPrevCam) {
                velU.copy(uCam.position).sub(prevCamPos).multiplyScalar(0.85 * Math.min(1.5, 1 / 60 / s.dt));
                const vLen = velU.length();
                if (vLen > 32) velU.multiplyScalar(0);
                sparkleMesh.material.uniforms.uMoA.value = gt > 4.2 ? 0.56 * kt((vLen - 0.08) / 0.45) : 0;
              } else {
                velU.set(0, 0, 0);
                sparkleMesh.material.uniforms.uMoA.value = 0;
              }
              prevCamPos.copy(uCam.position);
              hasPrevCam = !0;
              sparkleMesh.visible = sparkleMesh.material.uniforms.uMoA.value > 0.01;
            }

            hasPrev && td.uPrev.value.copy(prevProjMat);
            prevProjMat.multiplyMatrices(uCam.projectionMatrix, uCam.matrixWorldInverse);
            hasPrev || td.uPrev.value.copy(prevProjMat);
            hasPrev = !0;
            td.uMB.value = s.dt > 5e-4 && ((gt > 4.6 && gt < 11.1) || (gt > 11.2 && gt < 17.6)) ? 0.32 * Math.min(1.5, 1 / 60 / s.dt) : 0;

            // Smooth original LBS atmospheric transition curves (ZERO abrupt jump between Beat 1 & Beat 2!)
            const alt = camOut.y;
            const sp = kt((alt - 420) / 820);
            const day = kt((alt - 110) / 190);
            td.uSp.value = sp;
            td.uDay.value = day;
            td.uAlt.value = alt;
            td.uR.value = Math.exp(K(Math.log(16e5), Math.log(28e3), kt((alt - 320) / 1020)));
            td.uDip.value = Math.acos(td.uR.value / (td.uR.value + Math.max(0, alt)));
            td.uStar.value = kt((alt - 580) / 560) * 1.35;

            const az = K(K(0.32, 0.29, day), 0.235, sp);
            const el = K(K(0.085, 0.15, kt((alt - 120) / 160)), 0.115, kt((alt - 500) / 800));
            td.uSun.value.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).normalize();
            td.uCov.value = K(0.42, 0.64, kt((gt - 4.4) / 3.4));
            td.uCl.value.z = kt((gt - 4.4) / 3.0);
            td.uCl.value.w = kt((alt - 600) / 600);
            td.uNear.value = 0.14 * kt((gt - 5) / 2) * (1 - kt((alt - 420) / 300));
            td.uMist.value = 1 - kt((alt - 14) / 60);
            td.uCam.value.copy(uCam.position);

            const tanH = Math.tan((uCam.fov * Math.PI) / 360);
            const mw = uCam.matrixWorld.elements;
            td.uX.value.set(mw[0], mw[1], mw[2]).multiplyScalar(tanH * gfx.aspect);
            td.uY.value.set(mw[4], mw[5], mw[6]).multiplyScalar(tanH);
            td.uF.value.set(-mw[8], -mw[9], -mw[10]);
            td.uPxS.value = (2 * tanH) / gfx.H;

            const sheetBuf = new Float32Array(48 * 4);
            const topY = updateSheets(headPos.y, s.t, sheetBuf);
            for (let k = 0; k < 48; k++) td.uS.value[k].fromArray(sheetBuf, k * 4);
            geoSheet.instanceCount = updateSheets.count;
            td.uTop.value.set(topY, topY);
            td.uHeadR.value = (K(0.24, 0.34, kt(gt / 4)) + 0.34 * kt((headPos.y - 1) / 4)) * (1 + 0.05 * Math.sin(s.t * 2.4));

            // Beats 0..2 copy (appears once camera sweeps left off the bright sheet into dark sky/water)
            const storeCount = 1 + 39 * Ct((headPos.y - 0.1) / 39.3);
            const qB0 = s.k(1, 0, 0.85, bt.lin);
            const qB2 = s.k(3, 0, 0.65, bt.lin);
            tTower0.show(s.k(0, 2.2, 3.6, bt.lin), { style: "rise", by: "glyph", q: qB0, stagger: 0.45 });
            counter40.update(storeCount, s.k(0, 2.35, 3.6, bt.lin), qB0, s);

            tTower1.show(s.k(2, 2.8, 4.4, bt.lin), { style: "rise", by: "glyph", q: qB2, stagger: 0.45 });
            tTowerSub1.show(s.k(2, 3.6, 5.0, bt.lin), { style: "blur", q: qB2 });

            if (s.dt > 0 && s.dir > 0 && !ctx.headless) {
              if (lastY >= 0 && headPos.y > lastY) {
                Math.floor(headPos.y) > Math.floor(lastY) && ctx.sfx("paper", { gain: 0.45 });
              }
              lastY = headPos.y;
              ctx.audio.param("wind", Ct(0.15 + kt(alt / 260) * 0.45));
            }
          }

          // ---- Update Part B: Calendar (Beats 3 & 4 — 1:1 original scene_calendar choreography + portrait spine clip!) ----
          if (splitP > 0) {
            const tt = s.t;
            const z = s.k(3, 1.0, 4.3, bt.lin);
            const lam = Ct(0.12 * kt(z * 1.6) + 0.88 * Math.pow(kt(z), 1.9));
            const ht = s.k(4, 0.0, 4.2, bt.lin);
            const fish = (Math.exp(2.2 * bt.io3(ht)) - 1) / (Math.exp(2.2) - 1);
            const W = gfx.aspect;
            const dtAsp = Math.max(1, 16 / 9 / W);
            const dist = (5.4 * K(1.065, 1.03, lam) * dtAsp) / Math.tan((26 * Math.PI) / 360);
            const Ut = 1 - fish;

            calCam.aspect = W;
            const ox = (-1.5 + 0.5 * Math.sin(tt * 0.23)) * Ut + s.mouse.x * 1.0;
            const oy = (-1.25 + 0.3 * Math.sin(tt * 0.19 + 1)) * Ut + s.mouse.y * 0.6;
            calCam.position.set(
              ox * (1 - 0.35 * lam),
              oy * (1 - 0.5 * lam),
              dist - 0.25 * Math.sin(tt * 0.31) * lam - 0.45 * kt(s.k(3, 3.6, 6.2, bt.lin)) * Ut,
            );
            calCam.lookAt(0, 0, 0);
            calCam.updateProjectionMatrix();
            calCam.updateMatrixWorld();

            const Mt = dist * Math.tan((26 * Math.PI) / 360);
            const Et = Mt * W;
            const pulse = 1 + 0.006 * Math.sin(tt * 0.8);
            const vt = Et * 0.84 * pulse;
            const zt = Mt * 0.80 * pulse;
            calWarp.fish = fish;
            calWarp.H[0] = vt;
            calWarp.H[1] = zt;
            calWarp.H[2] = (Et - Math.min(vt, Et)) * 1.2 + Et * 0.02;
            calWarp.H[3] = (Mt - Math.min(zt, Mt)) * 1.3 + Mt * 0.02;
            calWarp.set(lam + 0.012 * lam * Math.sin(tt * 0.7) * 1.4 + 0.006 * lam * Math.sin(tt * 1.63), {
              tilt: lam * 0.012 * Math.sin(tt * 0.37),
            });

            calLut.needsUpdate = !0;
            cp.uOm.value = calWarp.om;
            cp.uRa.value = calWarp.Ra;
            cp.uZ.value = calWarp.Z;
            cp.uM.value.fromArray(calWarp.M);
            cp.uTr.value.fromArray(calWarp.tr);
            cp.uFish.value = fish;
            cp.uH.value.fromArray(calWarp.H);
            cp.uLam.value = lam;
            cp.uTime.value = tt;
            cp.uPuff.value = K(0, 0.2, kt(lam * 1.3)) * K(1, 1.35, fish);
            cp.uBreath.value = K(0.3, 0.14, fish);
            cp.uL.value.set(-0.74 + 0.12 * Math.sin(tt * 0.27) + 0.1 * bt.io3(z), 0.56 + 0.07 * Math.sin(tt * 0.21), K(0.5, 0.37, fish)).normalize();

            calShCam.position.copy(cp.uL.value).multiplyScalar(26);
            calShCam.lookAt(0, 0, 0);
            calShCam.updateMatrixWorld();
            calShCam.updateProjectionMatrix();
            cp.uLVP.value.multiplyMatrices(calShCam.projectionMatrix, calShCam.matrixWorldInverse);
            cp.uDs.value = view.w / gfx.W;
            cp.uPx.value = gfx.H / (2 * Math.tan((26 * Math.PI) / 360));
            cp.uEdge.value = (26 * gfx.W) / view.w;

            // Top spine lifts cleanly off-screen during Beat 4 (fish -> 1) and uClipY prevents narrow/portrait leak above spine!
            const mt = 0.07 + lam * 0.55;
            const Dt = bt.in3(s.k(4, 0.2, 3.0, bt.lin));
            grpSpine.position.set(0, 5.4 - 1.22 + lam * 0.08 + Dt * (Mt + 4.2), mt + Dt * 1.2);
            grpSpine.rotation.x = -0.03 * lam - Dt * 0.5 + 0.012 * Math.sin(tt * 0.9) * (1 + 2 * lam);
            grpSpineSh.position.copy(grpSpine.position);
            grpSpineSh.rotation.copy(grpSpine.rotation);
            grpSpine.visible = Dt < 0.995;
            grpSpineSh.visible = grpSpine.visible;
            cp.uHead.value.set(2.95 + Dt * 6, mt - 0.12);
            cp.uClipY.value = grpSpine.position.y + 1.18 + Dt * 30.0;

            mWall.position.z = -0.16 - 1.75 * kt(fish * 2);
            cp.uSlide.value = fish;
            cp.uGobo.value = K(K(0.32, 0.25, lam), 0.48, fish);
            cp.uRow.value = kt(s.k(4, 2.8, 4.0, bt.lin));

            tCalYear.x = -890; tCalYear.y = 18; tCalYear.show(1);
            tCalSubA.x = tCalSubB.x = -240; tCalSubA.y = 26; tCalSubB.y = 8;
            const qSubA = s.k(3, 1.0, 1.8, bt.lin);
            tCalSubA.show(s.k(3, 0.1, 0.9, bt.lin), { style: "rise", by: "glyph", q: qSubA });
            tCalSubB.show(s.k(3, 1.4, 2.6, bt.lin), { style: "rise", by: "glyph" });

            // Beat 3 tilted 3D SelectBox & cotton-paper slips (calendar_b2_end), exiting cleanly on Beat 4 (calendar_b3_end)
            const zOff = K(0.75, 0, fish);
            const sbIn = s.k(3, 3.6, 4.1, bt.lin);
            const sbMorph = bt.outBack(s.k(3, 4.7, 5.25, bt.lin), 1.1);
            const b4Out = s.k(4, 0, 0.65, bt.lin);
            const bA = cellBox(CELL_WUHAN, zOff);
            const bB = cellBox(CELL_NEWMENU, zOff);
            const bM = bA.map((v, idx) => K(v, bB[idx], sbMorph));
            const padSb = K(14, 10, sbMorph) + 2 * Math.sin(tt * 2.2);
            if (sbIn > 0 && b4Out < 1) {
              sb.set(bM[0] - bM[2] / 2 - padSb, bM[1] - bM[3] / 2 - padSb, bM[2] + padSb * 2, bM[3] + padSb * 2, bM[4]).appear(sbIn);
              if (b4Out > 0) sb.alpha(1 - b4Out);
            } else {
              sb.alpha(0);
            }
            cp.uClrA.value = 0;

            const slipOut = 1 - bt.in3(b4Out);
            tMileA.x = Math.min(Math.max(bA[0] + bA[2] * 0.4 + 42, 340), 1120);
            tMileA.y = Math.min(Math.max(bA[1] + 18, 720), 860);
            tMileA.show(s.k(3, 4.0, 4.9, bt.lin), { style: "rise", by: "glyph", q: b4Out, stagger: 0.35 });

            tMileB.x = Math.min(Math.max(bB[0] + bB[2] * 0.5, 1180), 1836);
            tMileB.y = Math.min(Math.max(bB[1] + bB[3] * 0.5 + 54, 620), 790);
            tMileB.show(s.k(3, 5.0, 5.8, bt.lin), { style: "rise", by: "glyph", q: b4Out, stagger: 0.35 });

            tMileC.show(s.k(3, 5.2, 6.0, bt.lin), { style: "rise", by: "glyph", q: b4Out, stagger: 0.3 });

            fitSlip(slipA, tMileA, bt.out4(s.k(3, 3.85, 4.5, bt.lin)) * slipOut, 26, 36);
            fitSlip(slipB, tMileB, bt.out4(s.k(3, 4.85, 5.5, bt.lin)) * slipOut, 30, 46);
            fitSlip(slipC, tMileC, bt.out4(s.k(3, 5.05, 5.7, bt.lin)) * slipOut, 26, 46);

            // Beat 4 centered headline inside full-screen zoomed "1 2026.9" day sheet (matches calendar_b3_end!)
            tDayHero.show(s.k(4, 3.2, 4.6, bt.lin), { style: "rise", by: "glyph", stagger: 0.4 });
            tDaySub.show(s.k(4, 4.2, 5.2, bt.lin), { style: "rise" });

            cue("calSel", sbIn > 0.1, () => ctx.sfx("select", { gain: 0.7 }), s);
            cue("calMenu", sbMorph > 0.25, () => ctx.sfx("select", { gain: 0.8, pitch: 1.12 }), s);
          }

          cue("b1", s.p[1] > 0.05, () => ctx.sfx("whoosh", { gain: 0.55 }), s);
          cue("b2", s.p[2] > 0.05, () => ctx.sfx("whoosh", { gain: 0.65 }), s);
          cue("b3", s.p[3] > 0.05, () => ctx.sfx("tear", { gain: 0.55 }), s);
        },
        render(out, s) {
          const splitP = s.k(3, 0, 0.7, bt.lin);

          const renderTower = (target) => {
            // 1) Mirror reflection pass
            const needRefl = td.uAlt.value < 160 && td.uF.value.y < 0.9;
            if (needRefl) {
              td.uMir.value = -1;
              r.setRenderTarget(rtRefl);
              r.setClearColor(0, 0);
              r.clear(!0, !0, !1);
              r.render(towerScene, uCam);
              td.uMir.value = 1;
            }
            passSkyWater.u.uReflOn.value = needRefl ? 1 - kt((td.uAlt.value - 90) / 70) : 0;

            const steps = Math.round((td.uAlt.value < 110 ? 30 : 46) * (s.q || 1));
            passCloudBack.u.uSteps.value = steps;
            passCloudFront.u.uSteps.value = steps;

            // 2) Back volumetric 3D cloud deck pass
            passCloudBack.u.uSeg.value = 0;
            passCloudBack.render(rtCloudBack);

            // 3) Front volumetric clouds in front of tower when alt > 95
            const hasFront = camOut.z > 0 && td.uAlt.value > 95 && td.uAlt.value < 900;
            if (hasFront) {
              passCloudFront.u.uSeg.value = 1;
              passCloudFront.render(rtCloudFront);
            }
            passFrontComp.u.uFrontOn.value = hasFront ? 1 : 0;

            // 4) Sky + reflecting salt water + Earth curvature + back clouds + 47 folded sheets into MSAA target
            r.setRenderTarget(rtTowerMs);
            r.setClearColor(0, 0);
            r.clear(!0, !0, !1);
            passSkyWater.render(rtTowerMs);
            r.render(towerScene, uCam);

            // 5) Composite front clouds & motion blur
            passFrontComp.render(rtTowerRes);

            // 6) Filmic ACES post grade matching original tower atmosphere
            gfx.post(rtTowerRes, target, {
              tone: "aces",
              exposure: K(1.06, 1.12, td.uSp.value),
              contrast: 1.04,
              saturation: K(1.12, 1.06, td.uSp.value),
              vignette: 0.14,
              grain: 0.016,
              bloom: 0.14,
              bloomThreshold: 0.85,
              bloomKnee: 0.25,
              time: s.t,
            });
            ovTower.render(target);
          };

          const renderCal = (target) => {
            r.setRenderTarget(rtShadow);
            r.setClearColor(0, 0);
            r.clear(!0, !0, !1);
            r.render(calShScene, calShCam);

            cp.uRes.value.set(rtCalMs.width, rtCalMs.height);
            r.setRenderTarget(rtCalMs);
            r.setClearColor(0x98100a, 1);
            r.clear(!0, !0, !1);
            r.render(calScene, calCam);

            calPostPass.u.tA.value = rtCalMs.texture;
            calPostPass.render(target);
            ovCal.render(target);
          };

          if (splitP <= 0) {
            renderTower(out);
          } else if (splitP >= 1) {
            renderCal(out);
          } else {
            const tmpT = gfx.target({});
            const tmpC = gfx.target({});
            renderTower(tmpT);
            renderCal(tmpC);
            cutPass.u.tA.value = tmpT.texture;
            cutPass.u.tB.value = tmpC.texture;
            cutPass.u.p.value = splitP;
            cutPass.render(out);
            gfx.free(tmpT);
            gfx.free(tmpC);
          }
        },
      };
    },
  };
})();
