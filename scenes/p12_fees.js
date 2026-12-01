(() => {
  const C = window.LBS_CORE;
  const { K, Ct, Te, bt, Fe, Qn } = C;
  const THREE = C.THREE;

  const TIERS = [
    {
      code: "A 档 · 县级 / 高校",
      fee: 39800,
      feeStr: "39,800",
      dep: "5,000 元",
      mgmt: "2%",
      x3d: -3.2,
      h3d: 0.92,
      accent: "#b56a46",
    },
    {
      code: "B 档 · 地级市",
      fee: 45800,
      feeStr: "45,800",
      dep: "8,000 元",
      mgmt: "2.5%",
      x3d: 0.0,
      h3d: 1.24,
      accent: "#c94f26",
    },
    {
      code: "C 档 · 省会 / 重点商圈",
      fee: 59800,
      feeStr: "59,800",
      dep: "10,000 元",
      mgmt: "3%",
      x3d: 3.2,
      h3d: 1.56,
      accent: "#2b5cff",
    },
  ];

  window.SCENE_P12_FEES = {
    id: "fees",
    title: "三档加盟费用，清楚了解每一项",
    enterWith: "flaps",
    hud: { color: "#221b15", font: "monoMed", alpha: 0.85 },
    beats: [
      { dur: 3.2, hold: 3.8, page: "12" },
      { dur: 3.8, hold: 5.0, page: "12" },
    ],
    notes: [
      "flaps 翻牌入场 + 真 3D 三阶建筑立柱明码台：39,800 / 5,000 / 2%、45,800 / 8,000 / 2.5%、59,800 / 10,000 / 3%。",
      "无人物 IP 挡前景；完整明示：加盟费已包含设计费和培训费；以上加盟费不等于整店开业总投入；保证金另计，管理费为持续计收项目。",
    ],
    create(ctx) {
      const { gfx } = ctx;
      const rt3d = gfx.target({ samples: 2, depth: !0 });

      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 80);
      const sun = new THREE.Vector3(-0.48, 0.74, 0.46).normalize();

      // Sunlit warm travertine architectural floor with soft plinth shadows
      const floorGeo = new THREE.PlaneGeometry(36, 26, 1, 1);
      floorGeo.rotateX(-Math.PI / 2);
      const floorMat = new THREE.RawShaderMaterial({
        vertexShader: `precision highp float; in vec3 position; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec3 vW;
          void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
        fragmentShader:
          "precision highp float;\n" +
          Fe +
          `in vec3 vW; out vec4 o;
          void main(){
            float n = (vnoise(vW.xz * 8.0) - 0.5) * 0.025;
            vec2 g = abs(fract(vW.xz * 0.5 - 0.5) - 0.5) / max(fwidth(vW.xz * 0.5), vec2(0.001));
            float seam = 1.0 - min(min(g.x, g.y), 1.0);
            vec3 c = vec3(0.92, 0.89, 0.84) * (1.0 + n) * (1.0 - 0.045 * seam);
            // Soft cast shadows beneath the 3 plinth columns
            for(int i = 0; i < 3; i++){
              float px = (float(i) - 1.0) * 3.2;
              vec2 r = abs(vW.xz - vec2(px + 0.32, -0.55)) - vec2(1.05, 0.52);
              float sd = length(max(r, 0.0)) + min(max(r.x, r.y), 0.0);
              c *= mix(0.76, 1.0, smoothstep(-0.15, 0.55, sd));
            }
            float fade = smoothstep(7.0, 20.0, length(vW.xz));
            o = vec4(mix(c, vec3(0.955, 0.938, 0.908), fade), 1.0);
          }`,
        glslVersion: THREE.GLSL3,
      });
      const floorMesh = new THREE.Mesh(floorGeo, floorMat);
      floorMesh.position.y = -1.35;
      scene.add(floorMesh);

      // 3 sculpted architectural plaster plinths rising proportionally to the 3 tiers
      const plinths = TIERS.map((tr, idx) => {
        const g = new THREE.BoxGeometry(1.9, 1, 0.85);
        g.translate(0, 0.5, 0);
        const acc = new THREE.Vector3(...C.Do(tr.accent));
        const mat = new THREE.RawShaderMaterial({
          vertexShader: `precision highp float; in vec3 position, normal; in vec2 uv;
            uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
            out vec3 vN, vL; out vec2 vUv;
            void main(){ vN = normalize(mat3(modelMatrix) * normal); vL = position; vUv = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }`,
          fragmentShader: `precision highp float; in vec3 vN, vL; in vec2 vUv; out vec4 o;
            uniform vec3 uL, uAcc; uniform float uAct;
            void main(){
              vec3 N = normalize(vN);
              vec3 alb = vec3(0.96, 0.94, 0.90);
              if(N.y > 0.7) alb = mix(vec3(0.98, 0.96, 0.93), uAcc, 0.14 + 0.22 * uAct);
              // Crisp architectural top accent inlay on front face
              if(N.z > 0.7 && vL.y > 0.94) alb = uAcc;
              float nl = max(dot(N, uL), 0.0);
              vec3 c = alb * (0.56 + 0.52 * nl);
              c *= mix(0.86, 1.0, smoothstep(0.0, 0.25, vL.y));
              o = vec4(c, 1.0);
            }`,
          glslVersion: THREE.GLSL3,
          uniforms: { uL: { value: sun }, uAcc: { value: acc }, uAct: { value: 0 } },
        });
        const m = new THREE.Mesh(g, mat);
        m.position.set(tr.x3d, -1.35, -0.4);
        scene.add(m);
        return { m, mat, tr };
      });

      const ov = ctx.overlay();
      const ink = "#1c1713";
      const subInk = "#5f5449";
      const title = ctx.text("三档加盟费用，清楚了解每一项。", {
        x: 112,
        y: 118,
        size: 74,
        font: "display",
        color: ink,
        valign: "middle",
        tracking: -0.02,
      });
      const sub = ctx.text("按城市档位公开执行 · 全部费用写进合同，透明无隐性加价", {
        x: 114,
        y: 198,
        size: 26,
        font: "textMed",
        color: subInk,
        valign: "middle",
      });
      ov.add(title, sub);

      // 3 crisp high-fashion editorial columns aligned above the 3D architectural plinths (ZERO grey PPT boxes!)
      const cols = TIERS.map((tr, idx) => {
        const cx = 368 + idx * 592;
        const topRule = new Qn({ x: cx - 220, y: 294, w: 440, h: 3, color: tr.accent, order: 1 });
        const code = ctx.text(tr.code, { x: cx, y: 332, size: 24, font: "monoMed", color: tr.accent, align: "center", valign: "middle" });
        const fee = ctx.text(tr.feeStr, {
          x: cx,
          y: 432,
          size: 98,
          font: "display",
          color: ink,
          align: "center",
          valign: "middle",
          tracking: -0.02,
        });
        const feeUnit = ctx.text("元 · 加盟费（含设计费、培训费）", {
          x: cx,
          y: 506,
          size: 21,
          font: "textMed",
          color: subInk,
          align: "center",
          valign: "middle",
        });
        const detail = ctx.text(`履约保证金 ${tr.dep}   |   品牌管理费 ${tr.mgmt}`, {
          x: cx,
          y: 562,
          size: 23,
          font: "textMed",
          color: ink,
          align: "center",
          valign: "middle",
        });
        ov.add(topRule, code, fee, feeUnit, detail);
        return { topRule, code, fee, feeUnit, detail, cx, lastVal: -1 };
      });

      // Mandatory full compliance notice bottom-left, 100% unobstructed
      const footPip = new Qn({ x: 112, y: 988, w: 5, h: 28, color: "#c94f26", order: 2 });
      const foot = ctx.text("加盟费已包含设计费和培训费；以上加盟费不等于整店开业总投入；保证金另计，管理费为持续计收项目。", {
        x: 132,
        y: 1002,
        size: 23,
        font: "textMed",
        color: "#3d352d",
        valign: "middle",
      });
      const sel = new ctx.SelectBox({ handle: 9, line: 2.5 });
      ov.add(footPip, foot, sel);

      let manualTier = -1;

      return {
        enter() {
          manualTier = -1;
          cols.forEach((c) => (c.lastVal = -1));
        },
        pointer(ev, px, py) {
          if (ev === "down" && py >= 280 && py <= 640) {
            const idx = px < 660 ? 0 : px < 1260 ? 1 : 2;
            manualTier = idx;
            ctx.sfx("select", { gain: 0.42, pitch: 0.96 + idx * 0.08 });
            return !0;
          }
        },
        update(s) {
          const t1 = s.at(1);
          const actIdx = manualTier >= 0 ? manualTier : s.beat === 0 ? 1 : Math.min(2, Math.floor(t1 / 1.15));

          cam.aspect = gfx.aspect;
          let effFov = 32;
          if (gfx.aspect < 16 / 9) {
            effFov = (2 * Math.atan(Math.tan((effFov * Math.PI) / 360) * ((16 / 9) / gfx.aspect)) * 180) / Math.PI;
          }
          cam.fov = effFov;
          cam.position.set(s.mouse.x * 0.55, 2.75 - s.mouse.y * 0.25, 10.6);
          cam.lookAt(0, 1.35, -0.4);
          cam.updateProjectionMatrix();

          plinths.forEach((pl, idx) => {
            const p = bt.out3(s.k(0, 0.25 + idx * 0.25, 1.35 + idx * 0.25, bt.lin));
            pl.m.scale.set(1, Math.max(0.02, pl.tr.h3d * p), 1);
            pl.mat.uniforms.uAct.value = idx === actIdx ? 1 : 0.15;
          });

          title.show(s.k(0, 0.08, 1.15, bt.lin), { style: "rise", by: "glyph", stagger: 0.35 });
          sub.show(s.k(0, 0.55, 1.3, bt.lin), { style: "blur" });

          cols.forEach((c, idx) => {
            const p = s.k(0, 0.35 + idx * 0.28, 1.35 + idx * 0.28, bt.lin);
            c.topRule.set(c.cx - 220 * bt.out3(p), 294, 440 * bt.out3(p), 3).alpha(bt.out3(p));
            c.code.show(p, { style: "fade" });
            c.fee.show(p, { style: "rise" });
            c.feeUnit.show(Ct(p * 1.1 - 0.1), { style: "fade" });
            c.detail.show(s.k(1, 0.1 + idx * 0.2, 0.9 + idx * 0.2, bt.lin), { style: "rise" });
            if (p > 0) {
              const v = Math.round(bt.out3(p) * TIERS[idx].fee);
              if (v !== c.lastVal) {
                c.lastVal = v;
                c.fee.set(v.toLocaleString("en-US"));
              }
            }
          });

          const pf = s.k(0, 0.85, 1.6, bt.lin);
          footPip.alpha(bt.out3(pf));
          foot.show(pf, { style: "fade" });

          sel.alpha(0);
        },
        render(out, s) {
          gfx.draw(scene, cam, rt3d, { color: 0xf2ece1, alpha: 1 });
          gfx.post(rt3d, out, {
            tone: "none",
            contrast: 1.04,
            saturation: 1.04,
            vignette: 0.1,
            grain: 0.015,
            time: s.t,
          });
          ov.render(out);
        },
      };
    },
  };
})();
