(() => {
  const C = window.LBS_CORE;
  const { K, Ct, bt, Fe, Qn } = C;

  const PANELS = [
    {
      file: "store-design-front.jpg",
      num: "01",
      title: "陶土橙门头",
      sub: "TERRACOTTA · 高辨识度街头吸睛",
      swatch: "#c4522a",
      panY: -0.04,
    },
    {
      file: "store-design-interior.jpg",
      num: "02",
      title: "米白空间",
      sub: "WARM CREAM · 明亮洁净轻食堂感",
      swatch: "#ece3d4",
      panY: 0.0,
    },
    {
      file: "store-dining-life.jpg",
      num: "03",
      title: "木色桌椅",
      sub: "NATURAL OAK · 坐下来好好吃饭",
      swatch: "#b07e4e",
      panY: 0.06,
    },
  ];

  window.SCENE_P07_STORES = {
    id: "stores",
    title: "门店与三色空间",
    enterWith: "portal-out",
    hud: { color: "#fbf6ec", font: "monoMed", alpha: 0.85 },
    beats: [
      { dur: 3.6, hold: 3.4, page: "7" },
      { dur: 3.8, hold: 4.5, page: "7" },
    ],
    notes: [
      "第 1 拍：建筑杂志级三栏垂直高清光幕切片（陶土橙门头 / 米白空间 / 木色桌椅），严格像素对齐、sRGB 原色直出，彻底告别廉价悬空板。",
      "第 2 拍：三栏光幕优雅展开为 100% 全幅超高清真实营业门店实拍，兼顾街边烟火与商场质感。",
    ],
    create(ctx) {
      const { gfx, loadPhoto } = ctx;

      // Background pass: clean dark gallery for Beat 0 -> seamless crossfade to full-bleed 1841x1600 real store in Beat 1 (pure sRGB!)
      const bgPass = gfx.pass(
        Fe +
          `uniform sampler2D tReal;
           uniform float uHasReal, uRealAsp, uFull;
           uniform vec2 uM;
           vec2 fitCover(vec2 uv, float targetAsp, float imgAsp){
             vec2 s = vec2(1.0);
             if(imgAsp > targetAsp) s.x = targetAsp / imgAsp; else s.y = imgAsp / targetAsp;
             return (uv - 0.5) * s + 0.5;
           }
           void main(){
             vec2 uv = vUv;
             float asp = uRes.x / uRes.y;
             vec3 base = vec3(0.062, 0.055, 0.048);
             if(uFull > 0.002 && uHasReal > 0.5){
               vec2 p = (uv - 0.5) / (1.01 + 0.035 * uFull) + 0.5 + uM * vec2(0.010, -0.007);
               vec2 q = fitCover(vec2(p.x, 1.0 - p.y), asp, uRealAsp);
               vec3 ph = texture(tReal, clamp(q, 0.001, 0.999)).rgb;
               // Silky top header feather ONLY so headline stays crystal sharp while full dining crowd glows bright & untouched!
               float topScrim = smoothstep(0.60, 0.96, uv.y) * 0.86;
               float botScrim = smoothstep(0.14, 0.0, uv.y) * 0.52;
               ph = mix(ph, vec3(0.065, 0.054, 0.046), clamp(max(topScrim, botScrim), 0.0, 0.88));
               base = mix(base, ph, uFull);
             }
             o = vec4(clamp(base, 0.0, 1.0), 1.0);
           }`,
        { tReal: { value: gfx.whiteTex }, uHasReal: { value: 0 }, uRealAsp: { value: 1.15 }, uFull: { value: 0 }, uM: new C.CONSTS.Nt() },
      );

      const ov = ctx.overlay();
      const cream = "#fbf6ec";

      const head = ctx.text("陶土橙门头、米白空间、木色桌椅，坐下来，好好吃饭。", {
        x: 72,
        y: 108,
        size: 56,
        font: "display",
        color: cream,
        valign: "middle",
        tracking: -0.02,
        raster: 2.0,
      });
      const sub0 = ctx.text("空间视觉识别  ·  三色建筑空间全幅光幕切片（点击可聚焦材质细节）", {
        x: 74,
        y: 184,
        size: 25,
        font: "text",
        color: "#d6a880",
        valign: "middle",
        raster: 2.0,
      });
      const sub1 = ctx.text("真实营业门店实拍  ·  兼顾街边烟火与商场质感", {
        x: 74,
        y: 184,
        size: 25,
        font: "textMed",
        color: "#ffd0a6",
        valign: "middle",
        raster: 2.0,
      });
      ov.add(head, sub0, sub1);

      // 3 pixel-strict vertical architectural light-curtain panels (x: 72..1848, y: 266..970)
      const PAD = 72,
        GAP = 22,
        CW = Math.floor((1920 - PAD * 2 - GAP * 2) / 3), // 577
        CY = 264,
        CH = 716,
        CAP_H = 140;

      const panels = PANELS.map((p, idx) => {
        const x = PAD + idx * (CW + GAP);
        const frame = new Qn({ x: x - 2, y: CY - 2, w: CW + 4, h: CH + 4, color: "#3d342d", order: 1 });
        const photo = new Qn({ x, y: CY, w: CW, h: CH - CAP_H, cover: !0, order: 2 });
        const capBg = new Qn({ x, y: CY + CH - CAP_H, w: CW, h: CAP_H, color: "#171310", order: 3 });
        const swBar = new Qn({ x: x + 28, y: CY + CH - CAP_H + 24, w: 68, h: 7, color: p.swatch, order: 4 });
        const title = ctx.text(`${p.num}  ${p.title}`, {
          x: x + 28,
          y: CY + CH - CAP_H + 66,
          size: 34,
          font: "display",
          color: cream,
          valign: "middle",
          order: 4,
          raster: 2.0,
        });
        const sub = ctx.text(p.sub, {
          x: x + 28,
          y: CY + CH - CAP_H + 108,
          size: 20,
          font: "text",
          color: "#bfb6aa",
          valign: "middle",
          order: 4,
          raster: 2.0,
        });
        ov.add(frame, photo, capBg, swBar, title, sub);
        return { p, idx, x, frame, photo, capBg, swBar, title, sub };
      });

      let focusIdx = -1;

      return {
        async init() {
          const imgs = await Promise.all(PANELS.map((p) => loadPhoto(p.file)));
          imgs.forEach((im, idx) => {
            if (im) panels[idx].photo.tex(im.tex, im.aspect);
          });
          if (imgs[2]) {
            bgPass.u.tReal.value = imgs[2].tex;
            bgPass.u.uHasReal.value = 1;
            bgPass.u.uRealAsp.value = imgs[2].aspect;
          }
        },
        enter() {
          focusIdx = -1;
        },
        pointer(ev, px, py) {
          if (ev === "down" && py >= CY && py <= CY + CH) {
            const idx = Math.floor((px - PAD) / (CW + GAP));
            if (idx >= 0 && idx < 3) {
              focusIdx = focusIdx === idx ? -1 : idx;
              ctx.sfx("tick", { gain: 0.35, pitch: 0.96 + idx * 0.06 });
              return !0;
            }
          }
        },
        update(s) {
          bgPass.u.uTime.value = s.t;
          bgPass.u.uM.value.set(s.mouse.x, s.mouse.y);

          const b1 = s.k(1, 0, 1.15, bt.io3);
          bgPass.u.uFull.value = b1;

          head.show(s.k(0, 0.05, 1.1, bt.lin), { style: "rise", by: "glyph", stagger: 0.32 });
          sub0.show(s.k(0, 0.45, 1.2, bt.lin), { style: "blur", q: s.k(1, 0, 0.55, bt.lin) });
          sub1.show(s.k(1, 0.35, 1.15, bt.lin), { style: "blur" });

          const t0 = s.at(0);
          const autoAct = focusIdx >= 0 ? focusIdx : Math.min(2, Math.floor(Math.max(0, t0 - 0.5) / 1.05));

          panels.forEach((pn, idx) => {
            const pIn = bt.out3(s.k(0, 0.16 + idx * 0.18, 1.05 + idx * 0.18, bt.lin));
            const vis = pIn * (1 - b1);
            const isAct = s.beat === 0 && idx === autoAct;
            const cy = CY + K(46, 0, pIn) + K(0, -32, b1) + (isAct ? -8 : 0);

            pn.frame
              .set(pn.x - 2, cy - 2, CW + 4, CH + 4)
              .color(isAct ? pn.p.swatch : "#38302a")
              .alpha(vis * (isAct ? 0.95 : 0.55));
            pn.photo
              .set(pn.x, cy, CW, CH - CAP_H)
              .alpha(vis * (isAct ? 1.0 : 0.88))
              .zoom(isAct ? 1.045 : 1.0, s.mouse.x * 0.006, pn.p.panY - s.mouse.y * 0.004);
            pn.capBg.set(pn.x, cy + CH - CAP_H, CW, CAP_H).alpha(vis);
            pn.swBar.set(pn.x + 28, cy + CH - CAP_H + 24, 68 * pIn, 7).alpha(vis);
            pn.title.y = cy + CH - CAP_H + 66;
            pn.sub.y = cy + CH - CAP_H + 108;
            pn.title.show(vis > 0.02 ? pIn : 0, { style: "fade", q: b1 });
            pn.sub.show(vis > 0.02 ? pIn : 0, { style: "fade", q: b1 });
          });
        },
        render(out) {
          bgPass.render(out);
          ov.render(out);
        },
      };
    },
  };
})();
