(() => {
  const C = window.LBS_CORE;
  const { K, Ct, bt, Fe, Qn } = C;

  const STATIONS = [
    { day: "DAY 01–02", title: "01 前厅点单", desc: "迎宾、点单收银与翻台节奏", x: 120, col: "#ee723a" },
    { day: "DAY 03–05", title: "02 后厨动线", desc: "石锅预热、动线分工与安全规范", x: 570, col: "#ee723a" },
    { day: "DAY 06–08", title: "03 备餐投量", desc: "每道菜 SOP 克重与成本卡实操", x: 1020, col: "#ee723a" },
    { day: "DAY 09–10", title: "04 过关换岗", desc: "全岗实操考核，过关方可上岗", x: 1470, col: "#5e98ff" },
  ];

  const TOOLS = [
    { num: "01", title: "每道菜完整 SOP", desc: "操作步骤完全标准化，降低对个人厨艺的依赖，出品始终如一。" },
    { num: "02", title: "精确投量表与成本卡", desc: "每份主料、配菜与酱汁克重清晰写明，稳住门店出品与毛利底盘。" },
    { num: "03", title: "成熟门店跟岗 + 开业驻店", desc: "新店长先到成熟门店实战跟岗，开业期总部督导驻店带顺出品。" },
  ];

  window.SCENE_P08_TRAINING = {
    id: "training",
    title: "先带会，再上岗",
    enterWith: "line",
    hud: { color: "#e9e1d2", font: "monoMed", alpha: 0.85 },
    beats: [
      { dur: 3.8, hold: 3.4, page: "8" },
      { dur: 3.8, hold: 4.5, page: "8" },
    ],
    notes: [
      "第 1 拍：致敬原版 LBS《aim》精密光学刻度时间轴——告别塑料柱子，以毫米刻度光束推进 DAY 01→10 四个带训节点。",
      "第 2 拍：无框高定三列杂志排版呈现完整 SOP、投量表成本卡与成熟门店跟岗驻店支持（零蓝框）。",
    ],
    create(ctx) {
      const { gfx, view } = ctx;

      // Authentic LBS `aim`-inspired obsidian architectural optical precision stage (100% Retina crisp on 16:9 AND 1.1:1!)
      const bgPass = gfx.pass(
        Fe +
          `uniform vec2 uM;
           uniform float uBeam, uRulerY, uRulerA, uX0, uX1;
           void main(){
             vec2 uv = vUv;
             float asp = uRes.x / uRes.y;
             vec2 p = vec2((uv.x - 0.5) * asp, uv.y - 0.5);

             // Deep obsidian-slate studio backdrop
             vec3 col = mix(vec3(0.052, 0.056, 0.068), vec3(0.068, 0.066, 0.072), smoothstep(-0.6, 0.8, p.y));

             // Fine architectural vertical drafting grid
             float gx = abs(fract((p.x + 0.5 * asp) * 4.5) - 0.5) / max(fwidth(p.x * 4.5), 0.001);
             col += vec3(0.95, 0.90, 0.84) * (1.0 - min(gx, 1.0)) * 0.025;

             // Soft dual amber + cobalt optical atmosphere
             col += vec3(0.24, 0.10, 0.045) * exp(-length((p - vec2(0.24 * asp, 0.16) - uM * 0.03) * vec2(1.0, 1.35)) * 2.2);
             col += vec3(0.05, 0.11, 0.24) * exp(-length((p - vec2(0.36 * asp, -0.10) + uM * 0.02) * vec2(1.2, 1.4)) * 2.6);

             // Precision optical millimeter graduation ticks rendered directly at native Retina resolution!
             if(uRulerA > 0.002 && uv.x >= uX0 - 0.005 && uv.x <= uX1 + 0.005){
               float u = clamp((uv.x - uX0) / max(uX1 - uX0, 0.001), 0.0, 1.0);
               float dy = abs(uv.y - uRulerY);
               float px = 1.2 / uRes.y;

               // Main horizontal optical axis + glowing active scan beam
               float baseAxis = 1.0 - smoothstep(0.0, px * 1.1, dy);
               float isAct = step(u, uBeam);
               float tipGlow = exp(-pow((u - uBeam) * 18.0, 2.0) - pow(dy * 42.0, 2.0));
               vec3 beamCol = mix(vec3(0.92, 0.44, 0.21), vec3(0.38, 0.62, 1.0), smoothstep(0.68, 0.96, u));
               col += vec3(0.95, 0.91, 0.86) * baseAxis * 0.18 * uRulerA;
               col += beamCol * (1.0 - smoothstep(0.0, px * 2.2, dy)) * isAct * 0.95 * uRulerA;
               col += vec3(1.0, 0.85, 0.68) * tipGlow * 0.65 * uRulerA;

               // 40 crisp millimeter graduation ticks along the optical rail
               float tIdx = u * 40.0;
               float fTick = abs(fract(tIdx + 0.5) - 0.5);
               float tickX = 1.0 - smoothstep(0.0, 0.055, fTick);
               float nearest = floor(tIdx + 0.5);
               float isMajor = step(abs(mod(nearest, 10.0)), 0.1);
               float isMid = step(abs(mod(nearest, 5.0)), 0.1);
               float halfH = mix(0.008, mix(0.015, 0.026, isMajor), isMid);
               float inTick = tickX * (1.0 - smoothstep(halfH, halfH + px, dy));
               vec3 tc = isAct > 0.5 ? mix(vec3(1.0, 0.82, 0.64), vec3(0.62, 0.80, 1.0), smoothstep(0.7, 0.95, u)) : vec3(0.62, 0.64, 0.68);
               col += tc * inTick * (isAct > 0.5 ? 0.68 : 0.24) * uRulerA;
             }

             col *= 1.0 - 0.22 * smoothstep(0.45, 1.32, length(p));
             o = vec4(clamp(col, 0.0, 1.0), 1.0);
           }`,
        { uM: new C.CONSTS.Nt(), uBeam: 0, uRulerY: 0.43, uRulerA: 1, uX0: 0.0625, uX1: 0.9375 },
      );

      const ov = ctx.overlay();
      const cream = "#fbf6ec";
      const subInk = "#bab5ad";

      const eye = ctx.text("标准化带训体系", { x: 120, y: 112, size: 25, font: "textMed", color: "#e66e3c", valign: "middle", raster: 2.0 });
      const title = ctx.text("先带会，再上岗。", {
        x: 120,
        y: 214,
        size: 88,
        font: "display",
        color: cream,
        valign: "middle",
        tracking: -0.02,
        raster: 2.0,
      });
      const bigDays = ctx.text("10 天", {
        x: 1796,
        y: 198,
        size: 124,
        font: "display",
        color: "#ffc488",
        align: "right",
        valign: "middle",
        tracking: -0.02,
        raster: 2.2,
      });
      const bigSub = ctx.text("新员工标准按岗带训 · 过关换岗", {
        x: 1796,
        y: 294,
        size: 25,
        font: "text",
        color: subInk,
        align: "right",
        valign: "middle",
        raster: 2.0,
      });
      ov.add(eye, title, bigDays, bigSub);

      // Beat 0: 4 Precision Optical Timeline Stations aligned right on the ruler (y = 618 in 1920x1080)
      const RULER_Y_PX = 618;
      const stObjs = STATIONS.map((st, idx) => {
        const dot = new Qn({ x: st.x - 10, y: RULER_Y_PX - 10, w: 20, h: 20, color: st.col, radius: 10, order: 3 });
        const day = ctx.text(st.day, { x: st.x, y: RULER_Y_PX - 76, size: 21, font: "monoMed", color: st.col, valign: "middle", raster: 2.0 });
        const t = ctx.text(st.title, { x: st.x, y: RULER_Y_PX + 68, size: 36, font: "display", color: cream, valign: "middle", raster: 2.0 });
        const d = ctx.text(st.desc, {
          x: st.x,
          y: RULER_Y_PX + 126,
          size: 23,
          font: "text",
          color: subInk,
          valign: "middle",
          maxWidth: 380,
          leading: 1.45,
          raster: 2.0,
        });
        ov.add(dot, day, t, d);
        return { dot, day, t, d, idx };
      });

      // Beat 1: Clean frameless 3-column luxury SOP / Cost-Card / On-Site Support readout (ZERO boxes, ZERO blue SelectBox!)
      const toolCols = TOOLS.map((tl, idx) => {
        const x = 120 + idx * 580;
        const y = 486;
        const accent = idx === 2 ? "#5e98ff" : "#ee723a";
        const bar = new Qn({ x, y: y - 34, w: 0, h: 3, color: accent, order: 2 });
        const num = ctx.text(tl.num, { x, y: y + 8, size: 24, font: "monoMed", color: accent, valign: "middle", raster: 2.0 });
        const t = ctx.text(tl.title, {
          x,
          y: y + 72,
          size: 40,
          font: "display",
          color: cream,
          valign: "middle",
          maxWidth: 510,
          leading: 1.25,
          raster: 2.0,
        });
        const d = ctx.text(tl.desc, {
          x,
          y: y + 178,
          size: 26,
          font: "text",
          color: subInk,
          valign: "middle",
          maxWidth: 510,
          leading: 1.56,
          raster: 2.0,
        });
        ov.add(bar, num, t, d);
        return { bar, num, t, d, x, y };
      });

      let lastDay = -1;
      let fired = {};
      const cue = (k, cond, fn, s) => {
        if (cond && !fired[k] && s.dt > 0 && s.dir > 0) fn();
        fired[k] = cond;
      };

      return {
        enter() {
          lastDay = -1;
          fired = {};
        },
        update(s) {
          bgPass.u.uTime.value = s.t;
          bgPass.u.uM.value.set(s.mouse.x, s.mouse.y);

          // Exact viewport mapping so the GLSL millimeter optical ruler aligns pixel-for-pixel with the 4 overlay dots on 16:9 AND 1.1:1!
          const x0Uv = (120 - view.x0) / Math.max(1, view.w);
          const x1Uv = (1800 - view.x0) / Math.max(1, view.w);
          const rY = 1 - (RULER_Y_PX - view.y0) / Math.max(1, view.h);
          const q0 = s.k(1, 0, 0.55, bt.lin);
          bgPass.u.uX0.value = x0Uv;
          bgPass.u.uX1.value = x1Uv;
          bgPass.u.uRulerY.value = rY;
          bgPass.u.uRulerA.value = bt.out3(s.k(0, 0.12, 0.9, bt.lin)) * (1 - bt.in3(q0));
          bgPass.u.uBeam.value = bt.io3(s.k(0, 0.25, 2.85, bt.lin)) * 0.94;

          // Rolling odometer 1 -> 10 天
          const dP = s.k(0, 0.25, 2.25, bt.out3);
          const dayNum = Math.max(1, Math.round(dP * 10));
          if (dayNum !== lastDay) {
            lastDay = dayNum;
            bigDays.set(dayNum + " 天");
          }

          eye.show(s.k(0, 0, 0.7, bt.lin), { style: "blur" });
          title.show(s.k(0, 0.08, 1.15, bt.lin), { style: "rise", by: "glyph", stagger: 0.36 });
          bigDays.show(s.k(0, 0.2, 1.1, bt.lin), { style: "rise" });
          bigSub.show(s.k(0, 0.55, 1.35, bt.lin), { style: "blur" });

          stObjs.forEach((st, idx) => {
            const p = s.k(0, 0.35 + idx * 0.55, 1.05 + idx * 0.55, bt.lin);
            st.dot.alpha(bt.outBack(p, 1.5) * (1 - bt.in3(q0)));
            st.day.show(p, { style: "fade", q: q0 });
            st.t.show(p, { style: "rise", q: q0 });
            st.d.show(Ct(p * 1.15 - 0.12), { style: "blur", q: q0 });
            cue("st" + idx, p > 0.15, () => ctx.sfx("tick", { gain: 0.32, pitch: 0.94 + idx * 0.08 }), s);
          });

          toolCols.forEach((tc, idx) => {
            const p = s.k(1, 0.25 + idx * 0.32, 1.15 + idx * 0.32, bt.lin);
            tc.bar.set(tc.x, tc.y - 34, 500 * bt.out3(p), 3).alpha(bt.out3(p));
            tc.num.show(p, { style: "fade" });
            tc.t.show(p, { style: "rise", by: "glyph", stagger: 0.28 });
            tc.d.show(Ct(p * 1.15 - 0.12), { style: "blur" });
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
