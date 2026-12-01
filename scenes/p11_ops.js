(() => {
  const C = window.LBS_CORE;
  const { K, Ct, Te, bt, Fe, Qn } = C;

  const STAGES = [
    {
      num: "01",
      tag: "筹备期 · 建群点名",
      title: "开业建服务群，总部岗位点名对接",
      desc: "签约后即建立专属服务群，工程、设计、培训与供应链岗位责任到人，筹建节点逐项销项。",
    },
    {
      num: "02",
      tag: "开业期 · 驻店带跑",
      title: "开业期总部督导驻店带出品",
      desc: "总部督导进店协助门头物料落地、试营业动线校准、出餐节奏磨合与首批推广执行。",
    },
    {
      num: "03",
      tag: "日常期 · 巡店复盘",
      title: "店长每天报数据，运营分片巡店",
      desc: "日度经营数据实时跟进，运营督导按片区巡店复盘出餐时效、外卖评分与复购表现。",
    },
  ];

  window.SCENE_P11_OPS = {
    id: "ops",
    title: "开业有人推，日常有人管",
    enterWith: "daybreak",
    hud: { color: "#fbf6ec", font: "monoMed", alpha: 0.88 },
    beats: [
      { dur: 3.0, hold: 3.6, page: "11" },
      { dur: 4.4, hold: 4.8, page: "11" },
    ],
    notes: [
      "全屏高质感实景门店运营大片 + 三幕动态脉冲光轨：开业有人推，日常有人管。",
      "依次推进筹备期建服务群点名对接、开业期总部驻店、日常期店长日报与分片巡店。",
    ],
    create(ctx) {
      const { gfx, loadPhoto } = ctx;
      const rt = gfx.target({});

      // Full-bleed graded real operational photo with subtle 3D breathing zoom & spotlight ribbon
      const bgPass = gfx.pass(
        Fe +
          `uniform sampler2D tPhoto;
           uniform float uHas, uAsp, uZoom, uSpotX;
           uniform vec2 uM;
           vec2 fitCover(vec2 uv, float targetAsp, float imgAsp){
             vec2 s = vec2(1.0);
             if(imgAsp > targetAsp) s.x = targetAsp / imgAsp; else s.y = imgAsp / targetAsp;
             return (uv - 0.5) * s + 0.5;
           }
           void main(){
             vec2 uv = vUv;
             float asp = uRes.x / uRes.y;
             vec2 p = (uv - 0.5) / uZoom + 0.5 + uM * vec2(0.012, -0.008);
             vec3 ph = vec3(0.11, 0.09, 0.08);
             if(uHas > 0.5){
               vec2 q = fitCover(vec2(p.x, 1.0 - p.y), asp, uAsp);
               ph = texture(tPhoto, clamp(q, 0.002, 0.998)).rgb;
             }
             // True sRGB crisp interior: silky radial top-left corner shadow + smooth bottom rail matte (NO hard seams, NO washout!)
             float tlCorner = exp(-length((uv - vec2(0.08, 0.88)) * vec2(2.0, 2.6)) * 1.45) * 0.86;
             float topEdge = smoothstep(0.66, 0.98, uv.y) * 0.56;
             float botScrim = smoothstep(0.56, 0.06, uv.y) * 0.92;
             float scrim = clamp(max(max(tlCorner, topEdge), botScrim), 0.0, 0.93);
             vec3 col = mix(ph, vec3(0.055, 0.047, 0.041), scrim);
             // Subtle warm accent glow under the active timeline column
             float gx = uv.x - uSpotX;
             float gy = uv.y - 0.24;
             col += vec3(0.16, 0.07, 0.028) * exp(-(gx * gx * 12.0 + gy * gy * 18.0));
             o = vec4(clamp(col, 0.0, 1.0), 1.0);
           }`,
        { tPhoto: { value: gfx.whiteTex }, uHas: { value: 0 }, uAsp: { value: 1.48 }, uZoom: { value: 1.02 }, uSpotX: { value: 0.22 }, uM: new C.CONSTS.Nt() },
      );

      const ov = ctx.overlay();
      const eye = ctx.text("总部运营陪跑体系", { x: 112, y: 110, size: 24, font: "monoMed", color: "#ff9b6a", valign: "middle" });
      const title = ctx.text("开业有人推，\n日常有人管。", {
        x: 112,
        y: 266,
        size: 92,
        font: "display",
        color: "#fbf6ec",
        valign: "middle",
        leading: 1.15,
        tracking: -0.02,
      });

      // Full-width glowing 3-stage pulse rail along lower third (zero grey boxes!)
      const railBg = new Qn({ x: 112, y: 632, w: 1696, h: 2, color: "#4d453e", order: 0 });
      const railFill = new Qn({ x: 112, y: 631, w: 0, h: 4, color: "#ef532a", order: 1 });
      ov.add(eye, title, railBg, railFill);

      const cols = STAGES.map((st, idx) => {
        const x = 112 + idx * 580;
        const dot = new Qn({ x, y: 623, w: 20, h: 20, color: idx === 2 ? "#3b72ff" : "#ef532a", order: 2, radius: 10 });
        const tag = ctx.text(st.num + "  " + st.tag, { x, y: 592, size: 22, font: "monoMed", color: idx === 2 ? "#8eb8ff" : "#ffbe7b", valign: "middle", raster: 2.0 });
        const t = ctx.text(st.title, { x, y: 716, size: 34, font: "display", color: "#fbf6ec", valign: "middle", maxWidth: 530, leading: 1.25, raster: 2.0 });
        const d = ctx.text(st.desc, { x, y: 822, size: 24, font: "text", color: "#d1c9bc", valign: "middle", maxWidth: 530, leading: 1.48, raster: 2.0 });
        ov.add(dot, tag, t, d);
        return { dot, tag, t, d, x };
      });

      const sel = new ctx.SelectBox({ handle: 9, line: 2.5 });
      ov.add(sel);

      let spotX = 0.22;
      let fired = {};
      const cue = (k, cond, fn, s) => {
        if (cond && !fired[k] && s.dt > 0 && s.dir > 0) fn();
        fired[k] = cond;
      };

      return {
        async init() {
          // Use 1549x1000 high-resolution store interior instead of 1089px blurry photo!
          const im = await loadPhoto("store-design-interior.jpg");
          if (im) {
            bgPass.u.tPhoto.value = im.tex;
            bgPass.u.uHas.value = 1;
            bgPass.u.uAsp.value = im.aspect;
          }
        },
        enter() {
          fired = {};
          spotX = 0.22;
        },
        update(s) {
          bgPass.u.uM.value.set(s.mouse.x, s.mouse.y);
          bgPass.u.uTime.value = s.t;
          bgPass.u.uZoom.value = K(1.02, 1.09, s.k(0, 0, 3.0, bt.out2) * 0.4 + s.k(1, 0, 4.2, bt.io3) * 0.6);

          const t1 = s.at(1);
          const actIdx = s.beat === 0 ? 0 : t1 < 1.45 ? 0 : t1 < 2.9 ? 1 : 2;
          const targetSpotX = [0.22, 0.52, 0.82][actIdx];
          spotX += (targetSpotX - spotX) * C.Mr(6, s.dt);
          bgPass.u.uSpotX.value = spotX;

          eye.show(s.k(0, 0, 0.7, bt.lin), { style: "blur" });
          title.show(s.k(0, 0.1, 1.25, bt.lin), { style: "rise", by: "glyph", stagger: 0.36 });

          const railP = Ct(s.k(0, 0.6, 2.2, bt.out3) * 0.28 + s.k(1, 0, 3.4, bt.io3) * 0.72);
          railBg.alpha(s.k(0, 0.5, 1.2, bt.out3) * 0.85);
          railFill.set(112, 631, 1696 * railP, 4).alpha(railP > 0 ? 1 : 0);

          cols.forEach((c, idx) => {
            const p = idx === 0 ? s.k(0, 0.75, 1.65, bt.lin) : s.k(1, (idx - 1) * 1.15 + 0.2, (idx - 1) * 1.15 + 1.1, bt.lin);
            const dim = s.beat === 1 && idx !== actIdx ? 0.72 : 1.0;
            c.dot.alpha(bt.outBack(p, 1.5));
            c.tag.alpha = dim;
            c.t.alpha = dim;
            c.d.alpha = dim;
            c.tag.show(p, { style: "fade" });
            c.t.show(p, { style: "rise" });
            c.d.show(Ct(p * 1.15 - 0.12), { style: "blur" });
            cue("op" + idx, p > 0.1, () => ctx.sfx("pop", { gain: 0.36, pitch: 0.96 + idx * 0.08 }), s);
          });

          sel.alpha(0);
        },
        render(out) {
          // Render pure sRGB directly to out (ZERO double-gamma gfx.post washout!)
          bgPass.render(out);
          ov.render(out);
        },
      };
    },
  };
})();
