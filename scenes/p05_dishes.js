(() => {
  const C = window.LBS_CORE;
  const { K, Ct, bt, Fe, Qn } = C;

  const DISHES = [
    { file: "dish-bibimbap.jpg", num: "01", cat: "拌饭", name: "招牌石锅拌饭" },
    { file: "dish-squid-pot.jpg", num: "02", cat: "热锅", name: "招牌香辣脆鱿鱼锅" },
    { file: "dish-budae-pot.jpg", num: "03", cat: "热锅", name: "经典部队年糕火锅" },
    { file: "dish-spicy-chicken.jpg", num: "04", cat: "热锅", name: "马苏里芝士火辣鸡" },
    { file: "dish-energy-chicken.jpg", num: "05", cat: "拌饭", name: "元气烤鸡拌饭" },
    { file: "dish-tomato-fries.jpg", num: "06", cat: "小食", name: "番茄肉酱薯条" },
  ];

  window.SCENE_P05_DISHES = {
    id: "dishes",
    title: "一餐吃满足，好吃不止一面",
    enterWith: "wash",
    hud: { color: "#e9e1d2", font: "monoMed", alpha: 0.85 },
    beats: [
      { dur: 3.6, hold: 3.0, page: "5" },
      { dur: 5.4, hold: 4.5, page: "5" },
    ],
    notes: [
      "第 1 拍：六道主打菜品水平高清电影画卷（100% sRGB 原色直出，零发白、零斜板、零蓝框）。",
      "第 2 拍：镜头平滑平移扫过全部 6 道招牌，确保第 6 道番茄肉酱薯条正视完整展现，底部保留产品示意说明。",
    ],
    create(ctx) {
      const { gfx, loadPhoto } = ctx;

      // Warm dark culinary gallery ground (NO gfx.post double-gamma washout!)
      const bgPass = gfx.pass(
        Fe +
          `uniform vec2 uM;
           void main(){
             vec2 uv = vUv;
             float asp = uRes.x / uRes.y;
             vec2 p = vec2((uv.x - 0.5) * asp, uv.y - 0.5);
             vec3 col = vec3(0.062, 0.052, 0.046);
             float glow = exp(-length((p - vec2(0.0, -0.04) - uM * 0.04) * vec2(0.75, 1.35)) * 2.1);
             col += vec3(0.18, 0.075, 0.032) * glow;
             col *= 1.0 - 0.24 * smoothstep(0.45, 1.32, length(p));
             o = vec4(clamp(col, 0.0, 1.0), 1.0);
           }`,
        { uM: new C.CONSTS.Nt() },
      );

      const ov = ctx.overlay();
      const cream = "#fbf6ec";
      const subInk = "#c8bfb2";

      const title = ctx.text("一餐吃满足，好吃不止一面。", {
        x: 112,
        y: 108,
        size: 64,
        font: "display",
        color: cream,
        valign: "middle",
        tracking: -0.02,
        raster: 2.0,
      });
      const sub = ctx.text("拌饭是主角，热锅适合分享，小食添一份满足。  ·  6 道招牌正视高清巡游（点击可切换）", {
        x: 114,
        y: 184,
        size: 25,
        font: "text",
        color: subInk,
        valign: "middle",
        raster: 2.0,
      });
      const footnote = ctx.text("图片为产品示意，餐品供应及规格以门店当期菜单为准。", {
        x: 112,
        y: 1012,
        size: 22,
        font: "text",
        color: "#988f84",
        valign: "middle",
        raster: 2.0,
      });
      ov.add(title, sub, footnote);

      // Horizontal Cinema Filmstrip: 6 large true-sRGB rectilinear dish cards smoothly scrolling so #01..#06 all sit front-and-center!
      const CW = 556,
        CH = 562,
        PHOTO_H = 458,
        CAP_H = CH - PHOTO_H,
        GAP = 38,
        STEP = CW + GAP,
        BASE_Y = 266;

      const cards = DISHES.map((d, idx) => {
        const frame = new Qn({ x: 0, y: BASE_Y, w: CW + 4, h: CH + 4, color: "#3d332c", order: 1 });
        const photo = new Qn({ x: 0, y: BASE_Y, w: CW, h: PHOTO_H, cover: !0, order: 2 });
        const capBg = new Qn({ x: 0, y: BASE_Y + PHOTO_H, w: CW, h: CAP_H, color: "#191411", order: 3 });
        const cat = ctx.text(`${d.cat}  ·  ${d.num} / 06`, {
          x: 0,
          y: BASE_Y + PHOTO_H + 30,
          size: 20,
          font: "monoMed",
          color: "#f2a26c",
          valign: "middle",
          order: 4,
          raster: 2.0,
        });
        const name = ctx.text(`${d.num}  ${d.name}`, {
          x: 0,
          y: BASE_Y + PHOTO_H + 70,
          size: 32,
          font: "display",
          color: cream,
          valign: "middle",
          order: 4,
          raster: 2.0,
        });
        ov.add(frame, photo, capBg, cat, name);
        return { d, idx, frame, photo, capBg, cat, name };
      });

      // Sleek 6-dot progress bar below filmstrip (clickable!)
      const dots = DISHES.map((_, idx) => {
        const q = new Qn({ x: 840 + idx * 42, y: 906, w: 12, h: 10, color: "#686058", radius: 5, order: 4 });
        ov.add(q);
        return q;
      });

      let curScroll = 0; // 0..3.0 (at 0 cards 0,1,2 fill screen; at 3.0 cards 3,4,5 fill screen so #06 is 100% visible!)
      let manualIdx = -1;
      let lastTick = -1;

      return {
        async init() {
          const imgs = await Promise.all(DISHES.map((d) => loadPhoto(d.file)));
          imgs.forEach((im, idx) => {
            if (im) cards[idx].photo.tex(im.tex, im.aspect);
          });
        },
        enter() {
          curScroll = 0;
          manualIdx = -1;
          lastTick = -1;
        },
        pointer(ev, px, py) {
          if (ev === "down" && py >= 240 && py <= 940) {
            // Click progress dots or cards to focus any of the 6 dishes
            if (py >= 870) {
              const di = Math.floor((px - 825) / 42);
              if (di >= 0 && di < 6) {
                manualIdx = di;
                ctx.sfx("tick", { gain: 0.35, pitch: 0.94 + di * 0.04 });
                return !0;
              }
            } else {
              // Step to next dish on card click
              manualIdx = ((manualIdx < 0 ? Math.round(curScroll) : manualIdx) + 1) % 6;
              ctx.sfx("tick", { gain: 0.35, pitch: 0.94 + manualIdx * 0.04 });
              return !0;
            }
          }
        },
        update(s) {
          bgPass.u.uTime.value = s.t;
          bgPass.u.uM.value.set(s.mouse.x, s.mouse.y);

          title.show(s.k(0, 0.05, 1.05, bt.lin), { style: "rise", by: "glyph", stagger: 0.34 });
          sub.show(s.k(0, 0.45, 1.25, bt.lin), { style: "blur" });
          footnote.show(s.k(0, 0.85, 1.55, bt.lin), { style: "fade" });

          // Active dish 0..5 across Beat 0 (0..2) and Beat 1 (3..5 -> stops cleanly showing #04, #05, #06 completely!)
          const autoFocus =
            s.beat === 0
              ? Math.min(2, Math.floor(s.k(0, 0.2, 3.2, bt.lin) * 2.99))
              : 3 + Math.min(2, Math.floor(s.k(1, 0.1, 4.6, bt.lin) * 2.99));
          const focusIdx = manualIdx >= 0 ? manualIdx : autoFocus;
          if (manualIdx < 0 && focusIdx !== lastTick) {
            lastTick = focusIdx;
            if (s.dt > 0 && s.dir > 0) ctx.sfx("tick", { gain: 0.25, pitch: 0.92 + focusIdx * 0.04 });
          }

          // Track camera smoothly from window [0,1,2] (anchor = 1.0) to window [3,4,5] (anchor = 4.0) so NEVER clipped on left or right!
          const targetAnchor = Ct(focusIdx, 1.0, 4.0);
          curScroll += (targetAnchor - curScroll) * C.Mr(5.5, s.dt);

          const pIn = bt.out3(s.k(0, 0.15, 1.1, bt.lin));
          cards.forEach((c, idx) => {
            const cx = 960 + (idx - curScroll) * STEP - CW / 2;
            const isAct = idx === focusIdx;
            const lift = isAct ? -16 : 0;
            const cy = BASE_Y + K(42, 0, pIn) + lift;
            // Smooth edge fade only once a card scrolls completely past viewport margins
            const distFromCenter = Math.abs(cx + CW / 2 - 960);
            const vis = pIn * Ct(1 - (distFromCenter - 1050) / 300);

            c.frame
              .set(cx - 2, cy - 2, CW + 4, CH + 4)
              .color(isAct ? "#e6723e" : "#3a312b")
              .alpha(vis * (isAct ? 0.98 : 0.55));
            c.photo
              .set(cx, cy, CW, PHOTO_H)
              .alpha(vis * (isAct ? 1 : 0.84))
              .zoom(isAct ? 1.04 : 1.0, s.mouse.x * 0.005, -s.mouse.y * 0.004);
            c.capBg.set(cx, cy + PHOTO_H, CW, CAP_H).alpha(vis);
            c.cat.x = cx + 26;
            c.cat.y = cy + PHOTO_H + 30;
            c.name.x = cx + 26;
            c.name.y = cy + PHOTO_H + 70;
            c.cat.alpha = isAct ? 1 : 0.65;
            c.name.alpha = isAct ? 1 : 0.82;
            c.cat.show(vis > 0.02 ? vis : 0, { style: "fade" });
            c.name.show(vis > 0.02 ? vis : 0, { style: "fade" });
          });

          dots.forEach((dt, idx) => {
            const isAct = idx === focusIdx;
            const w = isAct ? 30 : 10;
            dt.set(828 + idx * 42 - (isAct ? 10 : 0), 906, w, 9)
              .color(isAct ? "#e6723e" : "#686058")
              .alpha(pIn);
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
