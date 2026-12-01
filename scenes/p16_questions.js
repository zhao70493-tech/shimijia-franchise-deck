(() => {
  const C = window.LBS_CORE;
  const { K, Ct, Te, bt, Qn, Wf } = C;
  const THREE = C.THREE;

  const QA = [
    {
      short: "没做过餐饮，能开吗？",
      q: "没做过餐饮，能开吗？",
      a: "可以。每道菜都有 SOP 和投量表，店长先到成熟门店跟岗带训约 10 天，开业期总部驻店带出品。前提是你愿意亲自投入管店。",
    },
    {
      short: "一共要准备多少钱？",
      q: "一共要准备多少钱？",
      a: "以县级/高校档为例，街边店表内投入 26.48–32.73 万元，商场店 31.48–40.23 万元；利旧铺位可节省部分装修费用。",
    },
    {
      short: "加盟费包含什么？",
      q: "加盟费包含什么？",
      a: "三档加盟费已含品牌授权、门店设计与系统培训。保证金另计，退还条件写进合同；品牌管理费按城市档位 2%–3% 执行。",
    },
    {
      short: "货怎么拿？",
      q: "货怎么拿？",
      a: "门店在总部系统下单，长沙、武汉两个仓经绝配按订货日送到店；长沙可每日下单，外埠一般 T+2 到店，核心原料走总部仓。",
    },
    {
      short: "铺位谁来定？",
      q: "铺位谁来定？",
      a: "你找铺，总部按商场人气、周边连锁聚集度与水电排烟工程条件一起评估。不合适的铺位，我们会直接建议你别做。",
    },
    {
      short: "能赚多少、多久回本？",
      q: "能赚多少、多久回本？",
      a: "取决于铺位、租金和你投入的精力，我们不做收益承诺；测算口径见单店经营演算说明，欢迎到店按你的铺位逐项算清楚。",
      warn: !0,
    },
  ];

  window.SCENE_P16_QUESTIONS = {
    id: "questions",
    title: "加盟前，大家最常问的 6 个问题",
    enterWith: "slam",
    hud: { color: "#6f7782", font: "monoMed", alpha: 0.88 },
    beats: [
      { dur: 3.4, hold: 3.5, page: "16" },
      { dur: 6.2, hold: 5.5, page: "16" },
      { dur: 5.8, hold: 8.0, page: "16" },
    ],
    notes: [
      "原版 LBS 重纸板拍落转场（slam）：紧接 P15 第 6 块白色骨牌压向镜头，纸张压力波与纤维扬尘瞬间印出 P16 极简问答开场。",
      "极简交互式问答舞台（支持点击左侧 Q1–Q6 任意切换），2x 超清原生渲染零模糊。",
      "压轴真 3D 悬浮博物馆级艺术白玉画板 + 高定细几何轻字重 400-858-4678（零双伽马发灰、零蓝框、全屏超锐利）。",
    ],
    create(ctx) {
      const { gfx, view } = ctx;
      const ovSlide = ctx.overlay();
      const ovTop = ctx.overlay();

      // Supersampled 2.0x high-DPI offscreen target with mipmaps + 16x anisotropy so text on the 3D floating card stays 4K razor-sharp!
      const rtSlide = gfx.target({ scale: 2.0, mips: !0, filter: C.CONSTS.He });
      rtSlide.texture.anisotropy = 16;
      rtSlide.texture.minFilter = C.CONSTS.Pn;

      const bgSlide = new Qn({ color: "#fbfaf7", order: -10 });
      ovSlide.add(bgSlide);

      // ===== REAL 3D PERSPECTIVE STAGE for Beat 2 Floating White Architectural Card =====
      const rt3d = gfx.target({ samples: 4, depth: !0 });
      const scene3d = new THREE.Scene();
      const cam3d = new THREE.PerspectiveCamera(28, 16 / 9, 0.1, 60);

      // Deep architectural dark studio backdrop with subtle radial warm rim glow + floor shadow
      const wallGeo = new THREE.PlaneGeometry(40, 26, 1, 1);
      const wallMat = new THREE.RawShaderMaterial({
        vertexShader: `precision highp float; in vec3 position; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec2 vP;
          void main(){ vP = position.xy; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }`,
        fragmentShader: `precision highp float; in vec2 vP; out vec4 o; uniform float uPull;
          void main(){
            float r = length(vP * vec2(0.08, 0.12));
            vec3 c = mix(vec3(0.088, 0.092, 0.108), vec3(0.036, 0.038, 0.046), smoothstep(0.1, 1.15, r));
            // Soft cast shadow directly behind the floating 3D card
            vec2 d = abs(vP - vec2(0.16, -0.22)) - vec2(4.45, 2.50);
            float sd = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
            c *= mix(0.28, 1.0, smoothstep(-0.2, 0.95, sd));
            vec3 paper = vec3(0.984, 0.980, 0.969);
            o = vec4(mix(paper, c, smoothstep(0.0, 0.22, uPull)), 1.0);
          }`,
        glslVersion: THREE.GLSL3,
        uniforms: { uPull: { value: 0 } },
      });
      const wallMesh = new THREE.Mesh(wallGeo, wallMat);
      wallMesh.position.z = -1.6;
      scene3d.add(wallMesh);

      // Real 3D thick white architectural art-paper card (width 9.6, height 5.4, thickness 0.22)
      const cardW = 9.6,
        cardH = 5.4,
        cardD = 0.22;
      const cardGeo = new THREE.BoxGeometry(cardW, cardH, cardD);
      const cardMat = new THREE.RawShaderMaterial({
        vertexShader: `precision highp float; in vec3 position, normal; in vec2 uv;
          uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
          out vec3 vN; out vec2 vUv;
          void main(){ vN = normalize(mat3(modelMatrix) * normal); vUv = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }`,
        fragmentShader: `precision highp float; in vec3 vN; in vec2 vUv; out vec4 o;
          uniform sampler2D tSlide; uniform vec4 uSlideUv;
          void main(){
            vec3 N = normalize(vN);
            if(N.z > 0.7){
              vec2 suv = vec2(mix(uSlideUv.x, uSlideUv.z, vUv.x), mix(uSlideUv.y, uSlideUv.w, vUv.y));
              vec3 c = texture(tSlide, suv).rgb;
              // Micro-delicate sheen across white museum paper without blurring any text
              float sheen = smoothstep(0.5, 1.0, dot(N, normalize(vec3(-0.25, 0.35, 0.9))));
              c *= 0.985 + 0.025 * sheen;
              o = vec4(c, 1.0);
            } else {
              // Sculpted silver-ivory card edge thickness!
              float nl = max(dot(N, normalize(vec3(-0.4, 0.75, 0.5))), 0.0);
              vec3 edge = vec3(0.76, 0.78, 0.82) * (0.48 + 0.58 * nl);
              o = vec4(edge, 1.0);
            }
          }`,
        glslVersion: THREE.GLSL3,
        uniforms: { tSlide: { value: rtSlide.texture }, uSlideUv: { value: new THREE.Vector4(0, 0, 1, 1) } },
      });
      const cardMesh = new THREE.Mesh(cardGeo, cardMat);
      scene3d.add(cardMesh);

      // ===== BEAT 0: Ultra-crisp minimal opening + live typewriter (raster: 2.2) =====
      const b0Head = ctx.text("加盟前，还有问题？", {
        x: 960,
        y: 430,
        size: 92,
        font: "display",
        color: "#111318",
        align: "center",
        valign: "middle",
        tracking: -0.02,
        raster: 2.2,
      });
      const b0Type = ctx.text(" ", {
        x: 960,
        y: 572,
        size: 42,
        font: "text",
        color: "#434b57",
        align: "center",
        valign: "middle",
        raster: 2.0,
      });
      const b0Cursor = new Qn({ color: "#111318", order: 5 });
      ovSlide.add(b0Head, b0Type, b0Cursor);

      // ===== BEAT 1: Clean interactive Q1-Q6 focus stage (raster: 2.0) =====
      const b1Eye = ctx.text("常见 6 问  ·  可点击左侧逐条查看", {
        x: 112,
        y: 124,
        size: 22,
        font: "monoMed",
        color: "#3f6fb5",
        valign: "middle",
        raster: 1.8,
      });
      const b1Rule = new Qn({ x: 112, y: 164, w: 1696, h: 1.5, color: "#dce2eb", order: 0 });
      const b1VRule = new Qn({ x: 642, y: 214, w: 1.5, h: 660, color: "#dce2eb", order: 0 });
      ovSlide.add(b1Eye, b1Rule, b1VRule);

      const navItems = QA.map((item, idx) => {
        const y = 264 + idx * 108;
        const bar = new Qn({ x: 112, y: y - 22, w: 4, h: 44, color: item.warn ? "#c85b36" : "#2b5cff", order: 2 });
        const num = ctx.text("Q" + (idx + 1), {
          x: 134,
          y,
          size: 22,
          font: "monoMed",
          color: item.warn ? "#c85b36" : "#2b5cff",
          valign: "middle",
          raster: 1.8,
        });
        const label = ctx.text(item.short, {
          x: 196,
          y,
          size: 28,
          font: "textMed",
          color: "#1a1d24",
          valign: "middle",
          raster: 1.8,
        });
        ovSlide.add(bar, num, label);
        return { bar, num, label, y, idx };
      });

      const stageNum = ctx.text("Q1 / 06", {
        x: 716,
        y: 288,
        size: 24,
        font: "monoMed",
        color: "#2b5cff",
        valign: "middle",
        raster: 1.8,
      });
      const stageQ = ctx.text(QA[0].q, {
        x: 716,
        y: 382,
        size: 62,
        font: "display",
        color: "#111318",
        valign: "middle",
        tracking: -0.02,
        maxWidth: 1080,
        raster: 2.0,
      });
      const stageA = ctx.text(QA[0].a, {
        x: 716,
        y: 556,
        size: 33,
        font: "text",
        color: "#2c333e",
        valign: "middle",
        maxWidth: 1060,
        leading: 1.56,
        raster: 2.0,
      });
      const stageFoot = ctx.text("每个问题的完整口径，以签约前信息披露文件和合同为准。", {
        x: 716,
        y: 822,
        size: 22,
        font: "text",
        color: "#7a828f",
        valign: "middle",
        raster: 1.8,
      });
      ovSlide.add(stageNum, stageQ, stageA, stageFoot);

      // ===== BEAT 2: Luxury High-Definition Editorial Finale (Unbounded 300 geometric light + deep ink + 2.4x raster, ZERO double-gamma!) =====
      const b2Eyebrow = ctx.text("全 国 加 盟 咨 询 热 线", {
        x: 960,
        y: 266,
        size: 22,
        font: "monoMed",
        color: "#8f4e32",
        align: "center",
        valign: "middle",
        tracking: 0.22,
        raster: 2.2,
      });
      const b2Hair = new Qn({ x: 924, y: 306, w: 72, h: 2, color: "#c94f26", order: 2 });
      // Ultra-refined LBS Unbounded 300 LIGHT geometric numeral with airy Swiss tracking!
      const b2Phone = ctx.text("400-858-4678", {
        x: 960,
        y: 410,
        size: 108,
        font: "numLight",
        color: "#111318",
        align: "center",
        valign: "middle",
        tracking: 0.045,
        raster: 2.4,
      });
      const b2Type = ctx.text(" ", {
        x: 960,
        y: 556,
        size: 52,
        font: "display",
        color: "#161920",
        align: "center",
        valign: "middle",
        tracking: 0.04,
        raster: 2.2,
      });
      const b2Cursor = new Qn({ color: "#c94f26", order: 5 });
      const b2Corp = ctx.text("湖南省食米家餐饮管理有限公司  ·  从一份好拌饭，开始了解食米家", {
        x: 960,
        y: 696,
        size: 24,
        font: "textMed",
        color: "#434a56",
        align: "center",
        valign: "middle",
        tracking: 0.03,
        raster: 2.2,
      });
      const b2Legal = ctx.text("本手册为品牌及加盟合作介绍，不替代法定信息披露文件、合同及其附件。", {
        x: 960,
        y: 944,
        size: 20,
        font: "text",
        color: "#737b88",
        align: "center",
        valign: "middle",
        raster: 2.0,
      });
      ovSlide.add(b2Eyebrow, b2Hair, b2Phone, b2Type, b2Cursor, b2Corp, b2Legal);

      const sel = new ctx.SelectBox({ handle: 10, line: 2.6 });
      ovTop.add(sel);

      const B0_STR = "把大家最常问的 6 件事，直接摊开说。";
      const B2_STR = "先聊城市，再约到店。";
      let lastB0 = "",
        lastB2 = "",
        manualQ = -1,
        shownQ = 0;
      let fired = {};
      const cue = (k, cond, fn, s) => {
        if (cond && !fired[k] && s.dt > 0 && s.dir > 0) fn();
        fired[k] = cond;
      };
      const corners = Array.from({ length: 8 }, () => new THREE.Vector3());
      const vTmp = new THREE.Vector3();

      const applyQ = (idx) => {
        const item = QA[idx];
        shownQ = idx;
        stageNum.set("Q" + (idx + 1) + " / 06");
        stageQ.set(item.q);
        stageA.set(item.a);
        stageA.color = item.warn ? "#a83214" : "#2c333e";
      };

      return {
        enter() {
          fired = {};
          lastB0 = "";
          lastB2 = "";
          manualQ = -1;
          applyQ(0);
        },
        pointer(ev, px, py) {
          if (ev === "down" && px >= 100 && px <= 620 && py >= 210 && py <= 870) {
            const idx = Math.floor((py - 210) / 108);
            if (idx >= 0 && idx < QA.length) {
              manualQ = idx;
              applyQ(idx);
              ctx.sfx("select", { gain: 0.45, pitch: 0.96 + idx * 0.05 });
              return !0;
            }
          }
        },
        update(s) {
          bgSlide.set(view.x0, view.y0, view.w, view.h);

          // Beat 0
          const t0 = s.at(0);
          const qB0 = s.k(1, 0, 0.55, bt.lin);
          b0Head.show(s.k(0, 0.05, 0.9, bt.lin), { style: "rise", by: "glyph", q: qB0, stagger: 0.35 });
          const b0Count = s.beat === 0 ? Math.max(0, Math.floor((t0 - 0.85) * 11)) : s.p[1] > 0 ? B0_STR.length : 0;
          const b0Str = B0_STR.slice(0, b0Count) || " ";
          if (b0Str !== lastB0) {
            if (s.dt > 0 && s.dir > 0 && s.beat === 0 && b0Str.trim()) ctx.sfx("type", { gain: 0.65 });
            lastB0 = b0Str;
            b0Type.set(b0Str);
          }
          b0Type.show(s.p[0] > 0 && t0 > 0.8 ? 1 : 0, { style: "fade", q: qB0 });
          const b0W = b0Str.trim() ? b0Type.width : 0;
          b0Cursor.set(960 + b0W / 2 + 8, 550, 3.0, 44).alpha(s.beat === 0 && t0 > 0.55 && qB0 < 0.1 && Math.sin(s.t * 6.2) > -0.3 ? 1 : 0);

          // Beat 1
          const t1 = s.at(1);
          const qB1 = s.k(2, 0, 0.55, bt.lin);
          const pB1 = s.k(1, 0.25, 1.05, bt.lin);
          const b1On = s.p[1] > 0 && qB1 < 1;
          b1Eye.show(pB1, { style: "blur", q: qB1 });
          b1Rule.set(112, 164, 1696 * bt.out3(pB1), 1.5).alpha(bt.out3(pB1) * (1 - bt.in3(qB1)));
          b1VRule.set(642, 214, 1.5, 660 * bt.out3(pB1)).alpha(bt.out3(pB1) * (1 - bt.in3(qB1)));

          const autoQ = Math.min(5, Math.floor(Math.max(0, t1 - 0.35) / 0.92));
          const activeQ = manualQ >= 0 ? manualQ : autoQ;
          if (b1On && activeQ !== shownQ) {
            applyQ(activeQ);
            if (s.dt > 0 && s.dir > 0) ctx.sfx("tick", { gain: 0.32, pitch: 0.95 + activeQ * 0.05 });
          }
          navItems.forEach((ni, idx) => {
            const p = s.k(1, 0.32 + idx * 0.08, 0.85 + idx * 0.08, bt.lin);
            const isAct = idx === activeQ;
            ni.bar.alpha(bt.out3(p) * (1 - bt.in3(qB1)) * (isAct ? 1 : 0.12));
            ni.num.alpha = isAct ? 1 : 0.45;
            ni.label.alpha = isAct ? 1 : 0.48;
            ni.num.show(p, { style: "fade", q: qB1 });
            ni.label.show(p, { style: "rise", q: qB1 });
          });
          stageNum.show(pB1, { style: "fade", q: qB1 });
          stageQ.show(pB1, { style: "rise", q: qB1 });
          stageA.show(pB1, { style: "blur", q: qB1 });
          stageFoot.show(s.k(1, 0.7, 1.4, bt.lin), { style: "fade", q: qB1 });

          // Beat 2: Luxury Typography + True 3D Floating Card Pullback!
          const t2 = s.at(2);
          b2Eyebrow.show(s.k(2, 0.3, 0.95, bt.lin), { style: "blur" });
          b2Hair.set(960 - 36 * bt.out3(s.k(2, 0.35, 0.95, bt.lin)), 312, 72 * bt.out3(s.k(2, 0.35, 0.95, bt.lin)), 2).alpha(bt.out3(s.k(2, 0.35, 0.95, bt.lin)));
          b2Phone.show(s.k(2, 0.42, 1.35, bt.lin), { style: "rise", by: "glyph", stagger: 0.32 });
          b2Corp.show(s.k(2, 1.85, 2.6, bt.lin), { style: "fade" });
          b2Legal.show(s.k(2, 2.0, 2.75, bt.lin), { style: "fade" });

          const b2Count = s.p[2] > 0 ? Math.max(0, Math.floor((t2 - 1.15) * 9)) : 0;
          const b2Str = B2_STR.slice(0, b2Count) || " ";
          if (b2Str !== lastB2) {
            if (s.dt > 0 && s.dir > 0 && s.beat === 2 && b2Str.trim()) ctx.sfx("type", { gain: 0.72 });
            lastB2 = b2Str;
            b2Type.set(b2Str);
          }
          b2Type.show(s.p[2] > 0 && t2 > 1.1 ? 1 : 0, { style: "fade" });
          const b2W = b2Str.trim() ? b2Type.width : 0;
          const expandA = bt.io4(Te(2.65, 4.4, t2));
          b2Cursor.set(960 + b2W / 2 + 10, 528, 3.2, 52).alpha(s.beat === 2 && t2 > 0.95 && expandA < 0.08 && Math.sin(s.t * 6.2) > -0.3 ? 1 : 0);

          // Crop rtSlide UV strictly to the 1920x1080 inner slide rect so the 16:9 3D card has ZERO distortion on narrow/square or ultrawide windows!
          const u0 = (0 - view.x0) / view.w;
          const u1 = (1920 - view.x0) / view.w;
          const vBot = 1 - (1080 - view.y0) / view.h;
          const vTop = 1 - (0 - view.y0) / view.h;
          cardMat.uniforms.uSlideUv.value.set(u0, vBot, u1, vTop);

          // Real 3D camera pullback with narrow-screen safe horizontal FOV guard (ZERO clipping on 1.1:1 square windows!)
          const pullP = bt.io4(Te(3.0, 5.0, t2));
          this._pull = pullP;
          wallMat.uniforms.uPull.value = pullP;
          const baseFovDeg = 28;
          const effFovDeg =
            gfx.aspect < 16 / 9
              ? (2 * Math.atan(Math.tan((baseFovDeg * Math.PI) / 360) * ((16 / 9) / gfx.aspect)) * 180) / Math.PI
              : baseFovDeg;
          const fovRad = (effFovDeg * Math.PI) / 180;
          const zFit = Math.max(
            cardH / (2 * Math.tan(fovRad / 2)),
            cardW / (2 * Math.tan(fovRad / 2) * gfx.aspect),
          );
          cam3d.aspect = gfx.aspect;
          cam3d.fov = effFovDeg;
          const zCur = K(zFit, zFit * 1.22, pullP);
          cam3d.position.set(s.mouse.x * 0.45 * pullP, -s.mouse.y * 0.25 * pullP, zCur);
          cam3d.lookAt(0, 0, 0);
          cam3d.updateProjectionMatrix();

          // Subtle physical 3D tablet hover & sculptural resting angle (NO crooked Z-rotation — pure refined 3D X/Y perspective depth!)
          cardMesh.rotation.y = pullP * (-0.072 + 0.026 * Math.sin(s.t * 0.55) + s.mouse.x * 0.055);
          cardMesh.rotation.x = pullP * (0.028 + 0.015 * Math.cos(s.t * 0.45) - s.mouse.y * 0.038);
          cardMesh.rotation.z = 0;
          cardMesh.position.y = pullP * Math.sin(s.t * 0.7) * 0.03;
          cardMesh.updateMatrixWorld();

          // V4: Completely remove blue SelectBox on P16 for museum-grade quiet luxury!
          sel.alpha(0);
          cue("b2Sub", pullP > 0.2, () => ctx.sfx("sub", { gain: 0.42 }), s);
        },
        render(out) {
          if (this._pull <= 0.002) {
            ovSlide.render(out);
            return;
          }
          // Render 2.0x supersampled crisp white art-paper slide → draw on real 3D physical tablet in dark studio space!
          // CRITICAL V4 FIX: ZERO gfx.post()! Direct pure-sRGB copy preserves deep black ink (#111318) & 4K sharpness with ZERO double-gamma washout!
          ovSlide.render(rtSlide);
          gfx.draw(scene3d, cam3d, rt3d, { color: 0x0b0c10, alpha: 1 });
          gfx.copy(rt3d, out);
        },
      };
    },
  };
})();
