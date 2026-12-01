(() => {
  const C = window.LBS_CORE;
  const { K, Ct, Te, bt, Fe, Qn } = C;

  const DISHES = [
    { file: "dish-bibimbap.jpg", tag: "主食核心 · 拌饭", title: "招牌石锅拌饭" },
    { file: "dish-budae-pot.jpg", tag: "多人分享 · 热锅", title: "经典部队年糕火锅" },
    { file: "dish-cheese-kimchi.jpg", tag: "人气爆款 · 拌饭", title: "芝士泡菜拌饭" },
    { file: "dish-tomato-fries.jpg", tag: "加购拉客单 · 小食", title: "番茄肉酱薯条" },
  ];

  window.SCENE_P03_BRAND = {
    id: "brand",
    title: "以拌饭为核心的休闲快餐品牌",
    enterWith: "daybreak",
    hud: { color: "#e9e0d4", font: "monoMed", alpha: 0.85 },
    beats: [
      { dur: 3.4, hold: 3.2, page: "3" },
      { dur: 4.8, hold: 4.5, page: "3" },
    ],
    notes: [
      "第 1 拍：高定暗底美食画报——左栏品牌定位，右幅正视高清原色招牌石锅拌饭特写（零发白、零斜板、零蓝框）。",
      "第 2 拍：四道招牌菜高清正视矩阵画廊（拌饭 · 部队锅 · 芝士泡菜拌饭 · 番茄薯条），柔和聚光聚焦，可点击切换。",
    ],
    create(ctx) {
      const { gfx, loadPhoto } = ctx;

      // Pure warm-obsidian studio backdrop (NO gfx.post double-gamma washout!)
      const bgPass = gfx.pass(
        Fe +
          `uniform vec2 uM;
           void main(){
             vec2 uv = vUv;
             float asp = uRes.x / uRes.y;
             vec2 p = vec2((uv.x - 0.5) * asp, uv.y - 0.5);
             vec3 col = mix(vec3(0.068, 0.056, 0.050), vec3(0.098, 0.078, 0.068), smoothstep(-0.6, 0.8, p.x * 0.7 + 0.2));
             float glow = exp(-length((p - vec2(0.32 * asp, 0.0) - uM * 0.04) * vec2(0.9, 1.15)) * 2.1);
             col += vec3(0.18, 0.078, 0.036) * glow;
             col *= 1.0 - 0.22 * smoothstep(0.45, 1.3, length(p));
             o = vec4(clamp(col, 0.0, 1.0), 1.0);
           }`,
        { uM: new C.CONSTS.Nt() },
      );

      const ov = ctx.overlay();
      const cream = "#fbf6ec";
      const subInk = "#c6bdb0";
      const accent = "#e6723e";

      // Left 36% Editorial Column (strictly anchored in 1920x1080 view coordinates -> zero overlap on 16:9 AND 1.1:1!)
      const eye = ctx.text("品牌与产品矩阵", {
        x: 112,
        y: 132,
        size: 25,
        font: "textMed",
        color: accent,
        valign: "middle",
        raster: 2.0,
      });
      const head = ctx.text("以拌饭为核心的\n休闲快餐品牌", {
        x: 112,
        y: 266,
        size: 72,
        font: "display",
        color: cream,
        valign: "middle",
        leading: 1.2,
        tracking: -0.02,
        raster: 2.0,
      });
      const rule = new Qn({ x: 112, y: 404, w: 0, h: 3, color: accent, order: 2 });
      const sub = ctx.text("拌饭 · 热锅 · 小食\n一人吃得满足，同行也有选择。", {
        x: 112,
        y: 486,
        size: 30,
        font: "text",
        color: subInk,
        valign: "middle",
        leading: 1.56,
        raster: 2.0,
      });
      const pillars = ctx.text("高复购主食底盘\n+ 分享型热锅拉客单\n+ 轻小食提毛利", {
        x: 112,
        y: 816,
        size: 27,
        font: "text",
        color: "#9f968b",
        valign: "middle",
        leading: 1.62,
        raster: 2.0,
      });
      ov.add(eye, head, rule, sub, pillars);

      // === Beat 0: Large True-sRGB Rectilinear Hero Bibimbap Showcase (x: 712..1808, y: 108..972) ===
      const heroBorder = new Qn({ x: 710, y: 106, w: 1100, h: 868, color: "#3d332c", order: 1 });
      const heroPhoto = new Qn({ x: 712, y: 108, w: 1096, h: 756, cover: !0, order: 2 });
      const heroBar = new Qn({ x: 712, y: 864, w: 1096, h: 108, color: "#191411", order: 3 });
      const heroTag = ctx.text("主食核心 · 拌饭  ·  高频复购基本盘", {
        x: 744,
        y: 896,
        size: 21,
        font: "monoMed",
        color: "#ffbe7b",
        valign: "middle",
        raster: 2.0,
      });
      const heroTitle = ctx.text("招牌石锅拌饭", {
        x: 744,
        y: 938,
        size: 36,
        font: "display",
        color: cream,
        valign: "middle",
        raster: 2.0,
      });
      ov.add(heroBorder, heroPhoto, heroBar, heroTag, heroTitle);

      // === Beat 1: 4-Dish Crisp Rectilinear HD Culinary Gallery (2x2 grid in x: 712..1808, y: 92..986) ===
      const GX0 = 712,
        GY0 = 92,
        GW = 536,
        GH = 434,
        GAP = 24,
        CAP_H = 92;
      const cards = DISHES.map((d, idx) => {
        const row = Math.floor(idx / 2),
          col = idx % 2;
        const x = GX0 + col * (GW + GAP);
        const y = GY0 + row * (GH + GAP);
        const frame = new Qn({ x: x - 2, y: y - 2, w: GW + 4, h: GH + 4, color: "#3a312b", order: 1 });
        const photo = new Qn({ x, y, w: GW, h: GH - CAP_H, cover: !0, order: 2 });
        const capBg = new Qn({ x, y: y + GH - CAP_H, w: GW, h: CAP_H, color: "#191411", order: 3 });
        const tag = ctx.text(d.tag, {
          x: x + 22,
          y: y + GH - CAP_H + 28,
          size: 19,
          font: "monoMed",
          color: "#ffbe7b",
          valign: "middle",
          order: 4,
          raster: 2.0,
        });
        const title = ctx.text(d.title, {
          x: x + 22,
          y: y + GH - CAP_H + 64,
          size: 30,
          font: "display",
          color: cream,
          valign: "middle",
          order: 4,
          raster: 2.0,
        });
        ov.add(frame, photo, capBg, tag, title);
        return { d, x, y, frame, photo, capBg, tag, title };
      });

      let manualIdx = -1;
      let lastAuto = -1;

      return {
        async init() {
          const imgs = await Promise.all(DISHES.map((d) => loadPhoto(d.file)));
          if (imgs[0]) heroPhoto.tex(imgs[0].tex, imgs[0].aspect);
          imgs.forEach((im, idx) => {
            if (im) cards[idx].photo.tex(im.tex, im.aspect);
          });
        },
        enter() {
          manualIdx = -1;
          lastAuto = -1;
        },
        pointer(ev, px, py) {
          if (ev === "down" && px >= GX0 && px <= GX0 + GW * 2 + GAP && py >= GY0 && py <= GY0 + GH * 2 + GAP) {
            const col = px > GX0 + GW + GAP * 0.5 ? 1 : 0;
            const row = py > GY0 + GH + GAP * 0.5 ? 1 : 0;
            manualIdx = row * 2 + col;
            ctx.sfx("tick", { gain: 0.35, pitch: 0.96 + manualIdx * 0.05 });
            return !0;
          }
        },
        update(s) {
          bgPass.u.uTime.value = s.t;
          bgPass.u.uM.value.set(s.mouse.x, s.mouse.y);

          eye.show(s.k(0, 0, 0.7, bt.lin), { style: "blur" });
          head.show(s.k(0, 0.08, 1.15, bt.lin), { style: "rise", by: "glyph", stagger: 0.36 });
          const pRule = bt.out3(s.k(0, 0.35, 1.05, bt.lin));
          rule.set(112, 404, 108 * pRule, 3).alpha(pRule);
          sub.show(s.k(0, 0.45, 1.25, bt.lin), { style: "blur" });
          pillars.show(s.k(0, 0.85, 1.65, bt.lin), { style: "fade" });

          // Crossfade from Beat 0 Single Hero -> Beat 1 4-Dish Culinary Gallery (100% crisp, ZERO blue box!)
          const b0In = bt.out3(s.k(0, 0.15, 1.15, bt.lin));
          const b1On = s.k(1, 0, 0.75, bt.io3);
          const heroA = b0In * (1 - b1On);
          heroBorder.alpha(heroA);
          heroPhoto.alpha(heroA).zoom(1.01 + 0.035 * s.k(0, 0, 3.2, bt.out2), s.mouse.x * 0.008, -s.mouse.y * 0.006);
          heroBar.alpha(heroA);
          heroTag.show(b0In, { style: "fade", q: b1On });
          heroTitle.show(b0In, { style: "rise", q: b1On });

          const t1 = s.at(1);
          const autoIdx = Math.min(3, Math.floor(Math.max(0, t1 - 0.35) / 1.05));
          const actIdx = manualIdx >= 0 ? manualIdx : autoIdx;
          if (s.beat === 1 && manualIdx < 0 && autoIdx !== lastAuto) {
            lastAuto = autoIdx;
            if (s.dt > 0 && s.dir > 0) ctx.sfx("tick", { gain: 0.28, pitch: 0.94 + autoIdx * 0.05 });
          }

          cards.forEach((c, idx) => {
            const p = bt.out3(s.k(1, 0.18 + idx * 0.14, 0.95 + idx * 0.14, bt.lin));
            const isAct = s.beat === 1 && idx === actIdx;
            const lift = isAct ? -6 : 0;
            const cy = c.y + K(36, 0, p) + lift;
            c.frame
              .set(c.x - 2, cy - 2, GW + 4, GH + 4)
              .color(isAct ? "#e6723e" : "#382f29")
              .alpha(p * (isAct ? 0.95 : 0.65));
            c.photo
              .set(c.x, cy, GW, GH - CAP_H)
              .alpha(p * (isAct ? 1 : 0.84))
              .zoom(isAct ? 1.045 : 1.0, s.mouse.x * 0.005, -s.mouse.y * 0.004);
            c.capBg.set(c.x, cy + GH - CAP_H, GW, CAP_H).alpha(p);
            c.tag.y = cy + GH - CAP_H + 28;
            c.title.y = cy + GH - CAP_H + 64;
            c.tag.alpha = isAct ? 1 : 0.72;
            c.title.alpha = isAct ? 1 : 0.82;
            c.tag.show(p, { style: "fade" });
            c.title.show(p, { style: "fade" });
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
