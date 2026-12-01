(() => {
  const C = window.LBS_CORE;
  const { K, Ct, Te, bt, Fe, Qn } = C;

  const PAINS = [
    { txt: "品类不对", x: 120, y: 400, vx: -520, vy: -220 },
    { txt: "没人带", x: 484, y: 400, vx: -160, vy: -340 },
    { txt: "拿货贵", x: 774, y: 400, vx: 210, vy: -310 },
    { txt: "费用说不清", x: 1068, y: 400, vx: 560, vy: -190 },
  ];

  const REASONS = [
    {
      num: "01",
      title: "刚需品类",
      big: "3 餐",
      bigUnit: "高频刚需 · 拌饭主食",
      desc: "以拌饭为核心，一日三餐复购稳；热锅加小食拉客单，一人食与多人同行都接得住。",
    },
    {
      num: "02",
      title: "规模在跑",
      big: "40",
      bigUnit: "家在跑品牌门店",
      desc: "40 家品牌门店，布局湖南、湖北多个城市。商场与街边两种成熟店型，按铺位条件精准匹配。",
    },
    {
      num: "03",
      title: "供应链稳",
      big: "2 仓",
      bigUnit: "13 家品牌直供合作",
      desc: "长沙仓 + 武汉蔡甸仓统配到店；中粮、金龙鱼、李锦记等 13 家品牌合作，取消日常自提。",
    },
    { num: "04", title: "全程陪跑" },
    { num: "05", title: "费用透明" },
  ];

  const NODES_04 = ["10 天带训", "总部驻店", "一店一群", "分片巡店"];

  window.SCENE_P02_REASONS = {
    id: "reasons",
    title: "选择食米家的五个理由",
    enterWith: "line",
    hud: { color: "#e8dfd2", font: "monoMed", alpha: 0.85 },
    beats: [
      { dur: 4.0, hold: 3.2, page: "2" },
      { dur: 5.2, hold: 3.4, page: "2" },
      { dur: 4.0, hold: 4.2, page: "2" },
    ],
    notes: [
      "第 1 拍：致敬原版 LBS《lamp》暗场聚光灯池——红线优雅划去四句开店顾虑，点亮核心回答。",
      "第 2 拍：暗场暖光池与光学圆环驱动 01→02→03 焦点切换，滚动数字 40 家 / 2 仓 13 品牌，零遮挡零木块。",
      "第 3 拍：极简无遮挡双栏呈现 04 全程陪跑时间轴与 05 费用透明「不临时加价」。",
    ],
    create(ctx) {
      const { gfx, view } = ctx;

      // Authentic LBS `lamp` volumetric spotlight dark architectural gallery (100% Retina sharp on any viewport ratio!)
      const bgPass = gfx.pass(
        Fe +
          `uniform vec2 uSpot, uM;
           uniform float uRingA, uMode;
           void main(){
             vec2 uv = vUv;
             float asp = uRes.x / uRes.y;
             vec2 p = vec2((uv.x - 0.5) * asp, uv.y - 0.5);
             vec2 sp = vec2((uSpot.x - 0.5) * asp, uSpot.y - 0.5) + uM * vec2(0.035, -0.025);

             // Deep obsidian warm gallery ground
             vec3 col = mix(vec3(0.052, 0.046, 0.043), vec3(0.072, 0.062, 0.056), smoothstep(-0.6, 0.8, p.y));

             // Ultra-fine architectural drafting grid
             vec2 gp = p * 5.2;
             vec2 g = abs(fract(gp - 0.5) - 0.5) / max(fwidth(gp), vec2(0.001));
             float grid = (1.0 - min(min(g.x, g.y), 1.0)) * 0.035;
             col += vec3(0.95, 0.86, 0.74) * grid;

             // Volumetric LBS 'lamp' warm amber spotlight pool
             float d = length((p - sp) * vec2(0.92, 1.05));
             float glow1 = exp(-d * d * 3.8);
             float glow2 = exp(-d * d * 12.5);
             vec3 warm = mix(vec3(0.86, 0.36, 0.14), vec3(0.24, 0.48, 0.92), uMode * 0.35);
             col += warm * glow1 * 0.32 + vec3(1.0, 0.80, 0.56) * glow2 * 0.16;

             // Crisp concentric optical focus rings around the spotlight (anti-aliased at native DPR!)
             if(uRingA > 0.002){
               float rd = length(p - sp);
               float px = 1.3 / uRes.y;
               float r1 = 1.0 - smoothstep(0.0, px, abs(rd - 0.315));
               float r2 = 1.0 - smoothstep(0.0, px, abs(rd - 0.232));
               float r3 = 1.0 - smoothstep(0.0, px, abs(rd - 0.158));
               float rot = atan(p.y - sp.y, p.x - sp.x) + uTime * 0.16;
               float dash = smoothstep(-0.1, 0.2, sin(rot * 18.0));
               vec3 rc = vec3(1.0, 0.78, 0.56);
               col += rc * (r1 * 0.16 + r2 * 0.28 + r3 * 0.14 * dash) * uRingA;
             }

             // Smooth soft-bokeh floating luminous dust motes in the warm lamp pool (zero boxy pixels!)
             vec2 dp = (p - sp) * 8.5 + vec2(uTime * 0.05, -uTime * 0.11);
             vec2 di = floor(dp), df = fract(dp) - 0.5;
             vec2 rnd = hash22(di + 17.3);
             vec2 ctr = (rnd - 0.5) * 0.65;
             float rad = length(df - ctr);
             float speck = smoothstep(0.085, 0.012, rad) * step(0.74, rnd.x) * (0.45 + 0.55 * sin(uTime * 1.4 + rnd.y * 6.283));
             col += vec3(1.0, 0.86, 0.68) * speck * glow1 * 0.42;

             // Gentle editorial vignette
             col *= 1.0 - 0.24 * smoothstep(0.42, 1.28, length(p));
             o = vec4(clamp(col, 0.0, 1.0), 1.0);
           }`,
        { uSpot: new C.CONSTS.Nt(0.68, 0.5), uM: new C.CONSTS.Nt(), uRingA: 0, uMode: 0 },
      );

      const ov = ctx.overlay();
      const cream = "#fbf6ec";
      const subInk = "#c6beb2";
      const accent = "#e06638";

      const eyebrow = ctx.text("选择食米家的五个理由", {
        x: 120,
        y: 108,
        size: 25,
        font: "textMed",
        color: accent,
        valign: "middle",
        raster: 2.0,
      });
      ov.add(eyebrow);

      // Beat 0: Pain points -> slender red laser strike -> graceful fade -> core promise
      const leadPre = ctx.text("开一家店，最怕", {
        x: 120,
        y: 288,
        size: 50,
        font: "display",
        color: subInk,
        valign: "middle",
        raster: 2.0,
      });
      const painObjs = PAINS.map((p) => {
        const t = ctx.text(p.txt, {
          x: p.x,
          y: p.y,
          size: 74,
          font: "display",
          color: cream,
          valign: "middle",
          tracking: -0.02,
          order: 2,
          raster: 2.0,
        });
        ov.add(t);
        return { ...p, t };
      });
      const strikeLine = new Qn({ x: 112, y: 400, w: 0, h: 4, color: "#ef482c", order: 4 });
      const ansLead = ctx.text("这几件事，\n我们先替你想好了。", {
        x: 120,
        y: 528,
        size: 92,
        font: "display",
        color: cream,
        valign: "middle",
        leading: 1.16,
        tracking: -0.02,
        raster: 2.0,
      });
      ov.add(leadPre, strikeLine, ansLead);

      // Beat 1: Left clean magazine editorial + Right glowing optical ring numeral (ZERO overlap!)
      const b1Num = ctx.text("01 / 05", { x: 120, y: 274, size: 30, font: "monoMed", color: accent, valign: "middle", raster: 2.0 });
      const b1Title = ctx.text("刚需品类", {
        x: 120,
        y: 378,
        size: 96,
        font: "display",
        color: cream,
        valign: "middle",
        tracking: -0.02,
        raster: 2.0,
      });
      const b1Rule = new Qn({ x: 120, y: 468, w: 120, h: 3, color: accent, order: 2 });
      const b1Desc = ctx.text(REASONS[0].desc, {
        x: 120,
        y: 556,
        size: 30,
        font: "text",
        color: subInk,
        valign: "middle",
        maxWidth: 740,
        leading: 1.56,
        raster: 2.0,
      });
      const b1Big = ctx.text("3 餐", {
        x: 1340,
        y: 500,
        size: 184,
        font: "display",
        color: cream,
        align: "center",
        valign: "middle",
        tracking: -0.03,
        raster: 2.2,
      });
      const b1BigUnit = ctx.text("高频刚需 · 拌饭主食", {
        x: 1340,
        y: 634,
        size: 32,
        font: "textMed",
        color: "#ffb680",
        align: "center",
        valign: "middle",
        raster: 2.0,
      });
      ov.add(b1Num, b1Title, b1Rule, b1Desc, b1Big, b1BigUnit);

      // Bottom minimal 5-step architectural progress bar (visible in Beat 1 & Beat 2)
      const bottomSteps = REASONS.map((r, idx) => {
        const sx = 120 + idx * 340;
        const bar = new Qn({ x: sx, y: 904, w: 286, h: 2, color: "#4a433d", order: 1 });
        const lbl = ctx.text(`${r.num}  ${r.title}`, {
          x: sx,
          y: 940,
          size: 23,
          font: "textMed",
          color: subInk,
          valign: "middle",
          raster: 2.0,
        });
        ov.add(bar, lbl);
        return { bar, lbl, sx };
      });

      // Beat 2: Clean dual-column architectural finish (Left: 04 全程陪跑 | Right: 05 费用透明) — ZERO blue box!
      const b2Num4 = ctx.text("04 / 05", { x: 120, y: 274, size: 28, font: "monoMed", color: accent, valign: "middle", raster: 2.0 });
      const b2Title4 = ctx.text("全程陪跑", {
        x: 120,
        y: 364,
        size: 76,
        font: "display",
        color: cream,
        valign: "middle",
        tracking: -0.02,
        raster: 2.0,
      });
      const b2Desc4 = ctx.text("新员工按岗带训约 10 天，开业总部驻店；一店一群，店长日报、运营分片巡店。", {
        x: 120,
        y: 472,
        size: 27,
        font: "text",
        color: subInk,
        valign: "middle",
        maxWidth: 740,
        leading: 1.52,
        raster: 2.0,
      });
      const tlTrack = new Qn({ x: 120, y: 586, w: 690, h: 2, color: "#554c45", order: 0 });
      const tlFill = new Qn({ x: 120, y: 585, w: 0, h: 4, color: accent, order: 1 });
      const tlNodes = NODES_04.map((label, i) => {
        const nx = 120 + i * 230;
        const dot = new Qn({ x: nx - 7, y: 579, w: 14, h: 14, color: accent, order: 2, radius: 7 });
        const lbl = ctx.text(label, {
          x: nx,
          y: 626,
          size: 22,
          font: "textMed",
          color: cream,
          align: i === 0 ? "left" : i === 3 ? "right" : "center",
          valign: "middle",
          raster: 2.0,
        });
        ov.add(dot, lbl);
        return { dot, lbl };
      });

      const b2VDiv = new Qn({ x: 960, y: 266, w: 1.5, h: 440, color: "#3d3631", order: 0 });
      const b2Num5 = ctx.text("05 / 05", { x: 1054, y: 274, size: 28, font: "monoMed", color: "#6ea4ff", valign: "middle", raster: 2.0 });
      const b2Title5 = ctx.text("费用透明", {
        x: 1054,
        y: 364,
        size: 76,
        font: "display",
        color: cream,
        valign: "middle",
        tracking: -0.02,
        raster: 2.0,
      });
      const b2Desc5 = ctx.text("三档加盟费已含设计费和培训费，保证金、管理费按城市档位公开写进合同执行。", {
        x: 1054,
        y: 472,
        size: 27,
        font: "text",
        color: subInk,
        valign: "middle",
        maxWidth: 740,
        leading: 1.52,
        raster: 2.0,
      });
      const b2Lock = ctx.text("不临时加价", {
        x: 1054,
        y: 616,
        size: 64,
        font: "display",
        color: "#ffbe80",
        valign: "middle",
        tracking: 0.02,
        raster: 2.2,
      });
      const b2LockRule = new Qn({ x: 1054, y: 668, w: 0, h: 3, color: "#e06638", order: 2 });
      ov.add(b2Num4, b2Title4, b2Desc4, tlTrack, tlFill, b2VDiv, b2Num5, b2Title5, b2Desc5, b2Lock, b2LockRule);

      let fired = {};
      let lastIdx = -1;
      let lastRoll = -1;
      let spotX = 0.5,
        spotY = 0.5;
      const cue = (k, cond, fn, s) => {
        if (cond && !fired[k] && s.dt > 0 && s.dir > 0) fn();
        fired[k] = cond;
      };

      return {
        enter() {
          fired = {};
          lastIdx = -1;
          lastRoll = -1;
          spotX = 0.45;
          spotY = 0.52;
        },
        update(s) {
          const t0 = s.at(0),
            t1 = s.at(1),
            t2 = s.at(2);
          const b1Idx = s.p[1] <= 0 ? 0 : t1 < 1.65 ? 0 : t1 < 3.4 ? 1 : 2;

          // Smooth volumetric spotlight coordinates synced to overlay coordinates (1340/1920 ≈ 0.698)
          const ringScreenX = (1340 - view.x0) / Math.max(1, view.w);
          const ringScreenY = 1 - (540 - view.y0) / Math.max(1, view.h);
          const targetSX = s.beat === 0 ? 0.44 : s.beat === 1 ? ringScreenX : 0.72;
          const targetSY = s.beat === 0 ? 0.50 : s.beat === 1 ? ringScreenY : 0.48;
          spotX += (targetSX - spotX) * C.Mr(5, s.dt);
          spotY += (targetSY - spotY) * C.Mr(5, s.dt);
          bgPass.u.uSpot.value.set(spotX, spotY);
          bgPass.u.uM.value.set(s.mouse.x, s.mouse.y);
          bgPass.u.uRingA.value = s.k(1, 0.1, 0.9, bt.out3) * (1 - s.k(2, 0, 0.65, bt.in2));
          bgPass.u.uMode.value = s.k(2, 0, 1.0, bt.io3);
          bgPass.u.uTime.value = s.t;

          eyebrow.show(s.k(0, 0, 0.7, bt.lin), { style: "blur" });

          // === Beat 0 ===
          const q0 = s.k(1, 0, 0.5, bt.lin);
          const strikeP = bt.out3(Te(1.15, 1.68, t0));
          const scatterP = bt.in3(Te(1.88, 2.55, t0));
          leadPre.show(s.k(0, 0.08, 0.65, bt.lin), { style: "rise", q: Math.max(q0, scatterP) });
          painObjs.forEach((p, idx) => {
            const pin = s.k(0, 0.18 + idx * 0.16, 0.72 + idx * 0.16, bt.lin);
            p.t.x = p.x + p.vx * scatterP;
            p.t.y = p.y + p.vy * scatterP;
            p.t.show(pin, { style: "rise", q: Math.max(q0, scatterP) });
          });
          strikeLine.set(112, 400, 1348 * strikeP, 4).alpha(strikeP * (1 - scatterP) * (1 - q0));
          cue("strike", strikeP > 0.08, () => ctx.sfx("delete", { gain: 0.55 }), s);
          const ansP = s.k(0, 2.25, 3.25, bt.lin);
          ansLead.show(ansP, { style: "rise", by: "glyph", stagger: 0.4, q: q0 });
          cue("ans", ansP > 0.05, () => ctx.sfx("rise", { gain: 0.45 }), s);

          // === Beat 1 ===
          const q1 = s.k(2, 0, 0.55, bt.lin);
          const b1On = s.p[1] > 0 && q1 < 1;
          if (b1On && b1Idx !== lastIdx) {
            lastIdx = b1Idx;
            lastRoll = -1;
            const r = REASONS[b1Idx];
            b1Num.set(`${r.num} / 05`);
            b1Title.set(r.title);
            b1Desc.set(r.desc);
            b1Big.set(r.big);
            b1BigUnit.set(r.bigUnit);
            if (s.dt > 0 && s.dir > 0) ctx.sfx("tick", { gain: 0.42, pitch: 0.94 + b1Idx * 0.08 });
          }
          if (b1On && b1Idx === 1) {
            const rp = bt.out3(Ct((t1 - 1.65) / 1.15));
            const val = Math.max(1, Math.round(rp * 40));
            if (val !== lastRoll) {
              lastRoll = val;
              b1Big.set(String(val));
            }
          }
          const pB1 = s.k(1, 0.15, 0.95, bt.lin);
          b1Num.show(pB1, { style: "fade", q: q1 });
          b1Title.show(pB1, { style: "rise", q: q1 });
          b1Rule.set(120, 468, 120 * bt.out3(pB1), 3).alpha(bt.out3(pB1) * (1 - bt.in3(q1)));
          b1Desc.show(Ct(pB1 * 1.15 - 0.12), { style: "blur", q: q1 });
          b1Big.show(pB1, { style: "rise", q: q1 });
          b1BigUnit.show(Ct(pB1 * 1.15 - 0.12), { style: "fade", q: q1 });

          // Bottom 5-step progress indicator
          const pBar = s.k(1, 0.25, 1.0, bt.out3);
          const activeBot = s.beat === 1 ? b1Idx : s.beat === 2 ? 4 : -1;
          bottomSteps.forEach((bs, idx) => {
            const isAct = s.beat === 1 ? idx === b1Idx : s.beat === 2 && idx >= 3;
            bs.bar.color(isAct ? (idx === 4 ? "#6ea4ff" : accent) : "#4a433d").alpha(pBar * (isAct ? 1 : 0.45));
            bs.lbl.alpha = isAct ? 1 : 0.45;
            bs.lbl.show(pBar, { style: "fade" });
          });

          // === Beat 2 ===
          const p2A = s.k(2, 0.2, 1.15, bt.lin);
          const p2B = s.k(2, 1.05, 2.05, bt.lin);
          const tlP = bt.out3(s.k(2, 0.55, 1.95, bt.lin));
          b2Num4.show(p2A, { style: "fade" });
          b2Title4.show(p2A, { style: "rise", by: "glyph", stagger: 0.35 });
          b2Desc4.show(Ct(p2A * 1.15 - 0.12), { style: "blur" });
          tlTrack.alpha(bt.out3(p2A) * 0.75);
          tlFill.set(120, 585, 690 * tlP, 4).alpha(tlP > 0 ? 1 : 0);
          tlNodes.forEach((nd, i) => {
            const np = Ct((tlP - i * 0.24) / 0.22);
            nd.dot.alpha(bt.outBack(np, 1.6));
            nd.lbl.show(np, { style: "fade" });
          });
          b2VDiv.alpha(bt.out3(p2A) * 0.7);
          b2Num5.show(p2B, { style: "fade" });
          b2Title5.show(p2B, { style: "rise", by: "glyph", stagger: 0.35 });
          b2Desc5.show(Ct(p2B * 1.15 - 0.12), { style: "blur" });
          const pLock = s.k(2, 1.75, 2.55, bt.lin);
          b2Lock.show(pLock, { style: "rise", by: "glyph", stagger: 0.32 });
          b2LockRule.set(1054, 668, 326 * bt.out3(pLock), 3).alpha(bt.out3(pLock));
          cue("lock", pLock > 0.1, () => ctx.sfx("select", { gain: 0.4 }), s);
        },
        render(out) {
          bgPass.render(out);
          ov.render(out);
        },
      };
    },
  };
})();
