(() => {
  const C = window.LBS_CORE;
  const { K, Ct, bt, Fe } = C;

  // Exact draggable #2b5cff divider shader from page-futures
  const SPLIT_SHADER = `precision highp float; in vec2 vP; out vec4 o; uniform vec3 uC; uniform float uA,uH,uPx,uHot; uniform vec3 uY;
    float disc(float y,float r){ return length(vec2(vP.x,vP.y-y))-r; }
    void main(){
      float px=uPx;
      float c=smoothstep(1.6+px,1.6-px*.3,abs(vP.x));
      vec4 k=vec4(uC,1.)*c;
      float sh=exp(-abs(vP.x)*.11)*.24;
      k=max(k,vec4(0.,0.,0.,sh));
      float r0=9.5, r1=15.+3.*uHot;
      float d=min(min(disc(uY.x,r0),disc(uY.z,r0)),disc(uY.y,r1));
      float w=mix(3.,3.6,step(disc(uY.y,r1),d+.01));
      float s2=exp(-max(d,0.)*.16)*.26;
      k.a=max(k.a,s2*step(0.,d));
      float D=smoothstep(px,-px,d), I=smoothstep(px,-px,d+w);
      k=mix(k,vec4(uC,1.),D);
      k=mix(k,vec4(1.),I);
      o=k*uA;
    }`;

  window.SCENE_P13_FUTURES = {
    id: "futures",
    title: "投资预算，按两种店型逐项核算",
    enterWith: "fade",
    hud: { color: "#fbf6ec", font: "monoMed", alpha: 0.9 },
    beats: [
      { dur: 3.0, hold: 4.5, page: "13" },
      { dur: 3.4, hold: 5.5, page: "13" },
    ],
    notes: [
      "双最高清门店大片对切：左半街边店（1841×1600 高清实拍满座 · 26.48–32.73 万元），右半商场店（2313×828 超宽高清商业体门头 · 31.48–40.23 万元）。",
      "画面主体 100% 高清通透不糊灰蒙版，仅顶部净空加摄影级 GND 渐变羽化确保大数字 100% 锐利清晰；支持左右拖动蓝色中线实时对比。",
    ],
    create(ctx) {
      const { THREE, gfx, view, loadPhoto } = ctx;
      const rtL = gfx.target({});
      const rtR = gfx.target({});
      const rtMix = gfx.target({});

      // Crisp HD full-bleed photography with GND top/bottom architectural matte (middle 68% crystal-clear, ZERO muddy grey overlay!)
      const makeBgPass = (matteColor, yShift) =>
        gfx.pass(
          Fe +
            `uniform sampler2D tPhoto;
             uniform float uHasPhoto, uImgAsp, uYShift, uTopCut;
             uniform vec2 uM;
             uniform vec3 uMatte;
             vec2 fitCover(vec2 uv, float targetAsp, float imgAsp){
               vec2 s = vec2(1.0);
               if(imgAsp > targetAsp) s.x = targetAsp / imgAsp;
               else s.y = imgAsp / targetAsp;
               return (uv - 0.5) * s + 0.5;
             }
             void main(){
               vec2 uv = vUv;
               vec2 pUv = (uv - 0.5) * 0.96 + 0.5 + uM * vec2(0.014, -0.009);
               vec3 ph = uMatte;
               if(uHasPhoto > 0.5){
                 vec2 cov = fitCover(vec2(pUv.x, 1.0 - pUv.y), uRes.x / uRes.y, uImgAsp);
                 cov.y = clamp(cov.y + uYShift, 0.002, 0.998);
                 ph = texture(tPhoto, clamp(cov, 0.002, 0.998)).rgb;
               }
               // Subtle cinematic contrast punch on the raw HD photo itself
               ph = clamp((ph - 0.5) * 1.08 + 0.5, 0.0, 1.0);
               // Clean GND top header feather synced to view.y0 so large price typography stays 100% crisp on 16:9 AND 1.1:1!
               float topMatte = smoothstep(uTopCut - 0.14, uTopCut + 0.12, uv.y) * 0.94;
               float botMatte = smoothstep(0.20, 0.0, uv.y) * 0.74;
               vec3 col = mix(ph, uMatte, clamp(max(topMatte, botMatte), 0.0, 0.94));
               o = vec4(col, 1.0);
             }`,
          {
            tPhoto: { value: gfx.whiteTex },
            uHasPhoto: { value: 0 },
            uImgAsp: { value: 1.5 },
            uYShift: { value: yShift },
            uTopCut: { value: 0.68 },
            uM: new C.CONSTS.Nt(),
            uMatte: { value: matteColor },
          },
        );

      const passL = makeBgPass(new THREE.Vector3(0.068, 0.056, 0.048), 0.06);
      const passR = makeBgPass(new THREE.Vector3(0.048, 0.062, 0.084), -0.02);

      const compPass = gfx.pass(
        Fe +
          `uniform sampler2D tL, tR;
           uniform float uSplit;
           void main(){
             vec3 col = vUv.x < uSplit ? texture(tL, vUv).rgb : texture(tR, vUv).rgb;
             o = vec4(col, 1.0);
           }`,
        { tL: { value: rtL.texture }, tR: { value: rtR.texture }, uSplit: { value: 0.5 } },
      );

      const divMat = new THREE.RawShaderMaterial({
        vertexShader:
          "precision highp float; in vec3 position; uniform mat4 projectionMatrix; uniform float uX,uH,uW; out vec2 vP; void main(){ vP=vec2(position.x*uW, (position.y+.5)*uH); gl_Position=projectionMatrix*vec4(uX+vP.x, vP.y, 0., 1.); }",
        fragmentShader: SPLIT_SHADER,
        glslVersion: THREE.GLSL3,
        side: THREE.DoubleSide,
        transparent: !0,
        depthTest: !1,
        depthWrite: !1,
        uniforms: {
          uC: { value: new THREE.Vector3(...C.Do("#2b5cff")) },
          uA: { value: 1 },
          uH: { value: 1080 },
          uW: { value: 96 },
          uX: { value: 960 },
          uPx: { value: 1 },
          uHot: { value: 0 },
          uY: { value: new THREE.Vector3(440, 540, 640) },
        },
      });
      const divScene = new THREE.Scene();
      const divMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), divMat);
      divMesh.frustumCulled = !1;
      divScene.add(divMesh);

      // Left world razor-sharp typography (街边店) — raster: 1.8 for crisp legibility
      const ovL = ctx.overlay();
      const tagL = ctx.text("街边店  ·  县级 / 高校档示例", {
        x: 96,
        y: 88,
        size: 24,
        font: "monoMed",
        color: "#ffd0a6",
        valign: "middle",
        raster: 1.8,
      });
      const numL = ctx.text("26.48–32.73 万元", {
        x: 96,
        y: 174,
        size: 80,
        font: "display",
        color: "#ffffff",
        valign: "middle",
        tracking: -0.02,
        raster: 1.8,
      });
      const subL = ctx.text("含基础装修、全套后厨设备与首批筹备物料", {
        x: 98,
        y: 252,
        size: 26,
        font: "textMed",
        color: "#f2eae0",
        valign: "middle",
        raster: 1.6,
      });
      const noteL = ctx.text("街边标准店型 · 投入门槛更轻，社区与写字楼高周转", {
        x: 96,
        y: 964,
        size: 25,
        font: "textMed",
        color: "#fbf6ec",
        valign: "middle",
        raster: 1.6,
      });
      ovL.add(tagL, numL, subL, noteL);

      // Right world razor-sharp typography (商场店)
      const ovR = ctx.overlay();
      const tagR = ctx.text("商场店  ·  县级 / 高校档示例", {
        x: 1824,
        y: 88,
        size: 24,
        font: "monoMed",
        color: "#a8caff",
        align: "right",
        valign: "middle",
        raster: 1.8,
      });
      const numR = ctx.text("31.48–40.23 万元", {
        x: 1824,
        y: 174,
        size: 80,
        font: "display",
        color: "#ffffff",
        align: "right",
        valign: "middle",
        tracking: -0.02,
        raster: 1.8,
      });
      const subR = ctx.text("含商场深装、机电排风规范与商业体进场筹备", {
        x: 1822,
        y: 252,
        size: 26,
        font: "textMed",
        color: "#e6eff9",
        align: "right",
        valign: "middle",
        raster: 1.6,
      });
      const noteR = ctx.text("商业体标准店型 · 契合综合体物业标准，品牌展示更强", {
        x: 1824,
        y: 964,
        size: 25,
        font: "textMed",
        color: "#fbf6ec",
        align: "right",
        valign: "middle",
        raster: 1.6,
      });
      ovR.add(tagR, numR, subR, noteR);

      const ovTop = ctx.overlay();
      const hintTxt = ctx.text("← 拖动蓝色中线对比两种店型 →", {
        x: 960,
        y: 1022,
        size: 20,
        font: "monoMed",
        color: "#ffffff",
        align: "center",
        valign: "middle",
        raster: 1.6,
      });
      ovTop.add(hintTxt);

      let split = 0.5;
      let targetSplit = 0.5;
      let dragging = !1;
      let hot = 0;
      let fired = {};
      const cue = (k, cond, fn, s) => {
        if (cond && !fired[k] && s.dt > 0 && s.dir > 0) fn();
        fired[k] = cond;
      };

      return {
        async init() {
          // Highest-resolution HD pair: 1841x1600 real bustling street dining + 1549x1000 modern mall store interior (clean ceiling!)
          const [imL, imR] = await Promise.all([loadPhoto("store-dining-life.jpg"), loadPhoto("store-design-interior.jpg")]);
          if (imL) {
            passL.u.tPhoto.value = imL.tex;
            passL.u.uHasPhoto.value = 1;
            passL.u.uImgAsp.value = imL.aspect;
          }
          if (imR) {
            passR.u.tPhoto.value = imR.tex;
            passR.u.uHasPhoto.value = 1;
            passR.u.uImgAsp.value = imR.aspect;
          }
        },
        enter() {
          fired = {};
          split = 0.5;
          targetSplit = 0.5;
          dragging = !1;
        },
        pointer(ev, px) {
          const lineX = view.x0 + split * view.w;
          const near = Math.abs(px - lineX) < 42;
          if (ev === "down" && near) {
            dragging = !0;
            return !0;
          }
          if (ev === "move") {
            hot = near || dragging ? 1 : 0;
            if (dragging) {
              targetSplit = Ct((px - view.x0) / view.w, 0.08, 0.92);
              return !0;
            }
          }
          if (ev === "up" && dragging) {
            dragging = !1;
            return !0;
          }
        },
        update(s) {
          passL.u.uM.value.set(s.mouse.x, s.mouse.y);
          passR.u.uM.value.set(s.mouse.x, s.mouse.y);
          const topCutUv = Ct(1 - (335 - view.y0) / Math.max(1, view.h), 0.52, 0.82);
          passL.u.uTopCut.value = topCutUv;
          passR.u.uTopCut.value = topCutUv;

          if (!dragging && s.beat === 1 && s.at(1) < 2.8) {
            targetSplit = 0.5 + Math.sin(s.k(1, 0, 2.8, bt.lin) * Math.PI * 2) * 0.18;
          } else if (!dragging && s.beat === 1) {
            targetSplit = 0.5;
          }
          split += (targetSplit - split) * C.Mr(9, s.dt);

          const p0 = s.k(0, 0.06, 1.15, bt.lin);
          const pSub = s.k(0, 0.48, 1.45, bt.lin);
          const pBot = s.k(1, 0.15, 1.15, bt.lin);

          tagL.show(p0, { style: "blur" });
          numL.show(p0, { style: "rise", by: "glyph", stagger: 0.32 });
          subL.show(pSub, { style: "blur" });
          noteL.show(pBot, { style: "rise" });

          tagR.show(p0, { style: "blur" });
          numR.show(p0, { style: "rise", by: "glyph", stagger: 0.32 });
          subR.show(pSub, { style: "blur" });
          noteR.show(pBot, { style: "rise" });

          hintTxt.alpha = 0.88;
          hintTxt.show(s.k(0, 0.8, 1.5, bt.lin), { style: "fade" });

          divMat.uniforms.uX.value = view.x0 + split * view.w;
          divMat.uniforms.uH.value = view.h;
          divMat.uniforms.uPx.value = 1 / Math.max(1, view.ppu);
          divMat.uniforms.uHot.value += (hot - divMat.uniforms.uHot.value) * C.Mr(12, s.dt);
          divMat.uniforms.uA.value = bt.out3(p0);
          compPass.u.uSplit.value = split;

          cue("fu0", s.beat === 0, () => ctx.sfx("select", { gain: 0.32 }), s);
          cue("fu1", s.beat === 1, () => ctx.sfx("snap", { gain: 0.25 }), s);
        },
        render(target) {
          passL.render(rtL);
          ovL.render(rtL);
          passR.render(rtR);
          ovR.render(rtR);
          // Render pure native sRGB directly to target (ZERO double-gamma gfx.post washout or grain softness!)
          compPass.render(target);
          const r = gfx.r;
          r.setRenderTarget(target);
          r.render(divScene, view.cam);
          ovTop.render(target);
        },
      };
    },
  };
})();
