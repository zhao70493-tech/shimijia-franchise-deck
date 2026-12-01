(() => {
  const C = window.LBS_CORE;
  const { K, Ct, Te, bt, Fe, Qn } = C;

  const PILLARS = [
    {
      num: "01",
      title: "毛利与成本底盘",
      short: "双仓统配 + 标准投量，稳住堂食与外卖毛利结构",
      x3d: -3.3,
      h3d: 1.35,
      color: "#c94f26",
    },
    {
      num: "02",
      title: "人工排班弹性",
      short: "标准化动线控制高峰班次，工资随城市与营收浮动",
      x3d: -1.1,
      h3d: 2.05,
      color: "#e27d42",
    },
    {
      num: "03",
      title: "房租能耗与折旧",
      short: "街边与商场门槛分算，先核实盈亏平衡线再签约",
      x3d: 1.1,
      h3d: 2.65,
      color: "#5f8dff",
    },
    {
      num: "04",
      title: "静态回本演算",
      short: "按日均营收、固定与变动比例条件推演，一铺一算",
      x3d: 3.3,
      h3d: 3.45,
      color: "#fbf6ec",
    },
  ];

  window.SCENE_P14_ECONOMICS = {
    id: "economics",
    title: "单店经营结余与回本演算条件",
    enterWith: "line",
    hud: { color: "#e9e1d2", font: "monoMed", alpha: 0.85 },
    beats: [
      { dur: 3.4, hold: 4.2, page: "14" },
      { dur: 3.8, hold: 5.5, page: "14" },
    ],
    notes: [
      "3D 透视坐标空间与动态曲线：拆解毛利底盘、人工弹性、房租能耗与静态回本四项条件演算。",
      "底部明示：人数、工资、能耗系数与利润区间均为条件演算，不做收益承诺。",
    ],
    create(ctx) {
      const { THREE, gfx, view } = ctx;
      const rt3d = gfx.target({ samples: 2, depth: !0 });

      // Real 3D WebGL stage: architectural dark perspective grid + growing glowing break-even curve + 4 translucent glass-edge monoliths
      const scene3d = new THREE.Scene();
      const cam3d = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 80);

      // Infinite-feeling perspective floor grid shader
      const floorGeo = new THREE.PlaneGeometry(36, 26, 1, 1);
      floorGeo.rotateX(-Math.PI / 2);
      const floorMat = new THREE.RawShaderMaterial({
        vertexShader: `precision highp float; in vec3 position; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec3 vW;
          void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
        fragmentShader: `precision highp float; in vec3 vW; out vec4 o; uniform float uT;
          void main(){
            vec2 g = abs(fract(vW.xz * 0.9 - 0.5) - 0.5) / max(fwidth(vW.xz * 0.9), vec2(0.001));
            float line = 1.0 - min(min(g.x, g.y), 1.0);
            vec2 g2 = abs(fract(vW.xz * 0.18 - 0.5) - 0.5) / max(fwidth(vW.xz * 0.18), vec2(0.001));
            float major = 1.0 - min(min(g2.x, g2.y), 1.0);
            float r = length(vW.xz * vec2(0.75, 1.0));
            float fade = exp(-r * r * 0.022);
            vec3 bg = mix(vec3(0.055, 0.050, 0.048), vec3(0.032, 0.030, 0.030), clamp(r / 12.0, 0.0, 1.0));
            vec3 col = bg + vec3(0.14, 0.11, 0.09) * line * 0.22 * fade + vec3(0.32, 0.17, 0.10) * major * 0.42 * fade;
            // Subtle breathing warm light under the curve axis
            float glow = exp(-abs(vW.z) * 0.7) * exp(-abs(vW.x) * 0.18);
            col += vec3(0.16, 0.06, 0.025) * glow * (0.85 + 0.15 * sin(uT * 1.4));
            o = vec4(col, 1.0);
          }`,
        glslVersion: THREE.GLSL3,
        uniforms: { uT: { value: 0 } },
      });
      const floorMesh = new THREE.Mesh(floorGeo, floorMat);
      floorMesh.position.y = -0.02;
      scene3d.add(floorMesh);

      // Smooth CatmullRom 3D curve rising across the 4 economic pillars
      const curvePts = [
        new THREE.Vector3(-5.8, 0.35, 0),
        ...PILLARS.map((p) => new THREE.Vector3(p.x3d, p.h3d, 0)),
        new THREE.Vector3(5.6, 4.15, 0),
      ];
      const spline = new THREE.CatmullRomCurve3(curvePts);
      const tubeGeo = new THREE.TubeGeometry(spline, 140, 0.042, 10, false);
      const tubeMat = new THREE.RawShaderMaterial({
        vertexShader: `precision highp float; in vec3 position; in vec2 uv; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec2 vUv;
          void main(){ vUv=uv; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }`,
        fragmentShader: `precision highp float; in vec2 vUv; out vec4 o; uniform float uProg, uT;
          void main(){
            if(vUv.x > uProg) discard;
            float tip = smoothstep(uProg - 0.08, uProg, vUv.x);
            vec3 c1 = vec3(0.84, 0.34, 0.16);
            vec3 c2 = vec3(0.38, 0.62, 1.00);
            vec3 col = mix(c1, c2, smoothstep(0.35, 0.92, vUv.x));
            col += vec3(0.95, 0.72, 0.45) * tip * 1.1;
            o = vec4(col * 1.15, 1.0);
          }`,
        glslVersion: THREE.GLSL3,
        uniforms: { uProg: { value: 0 }, uT: { value: 0 } },
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      scene3d.add(tubeMesh);

      // 4 minimalist architectural glass-like vertical monolith pillars + glowing top beacons
      const pillarMeshes = PILLARS.map((p, idx) => {
        const g = new THREE.BoxGeometry(0.46, 1, 0.46);
        g.translate(0, 0.5, 0);
        const colVec = new THREE.Vector3(...C.Do(p.color));
        const mat = new THREE.RawShaderMaterial({
          vertexShader: `precision highp float; in vec3 position, normal; in vec2 uv; uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
            out vec3 vN, vL; out vec2 vUv;
            void main(){ vN=normalize(mat3(modelMatrix)*normal); vL=position; vUv=uv; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }`,
          fragmentShader: `precision highp float; in vec3 vN, vL; in vec2 vUv; out vec4 o;
            uniform vec3 uCol; uniform float uAct;
            void main(){
              vec3 N = normalize(vN);
              float rim = pow(1.0 - abs(N.z), 2.2);
              float top = smoothstep(0.82, 1.0, vL.y);
              vec3 base = mix(vec3(0.11, 0.10, 0.095), uCol, 0.24 + 0.38 * uAct);
              base += uCol * (rim * 0.45 + top * (0.55 + 0.45 * uAct));
              float edge = smoothstep(0.42, 0.49, max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)));
              base += uCol * edge * 0.25;
              o = vec4(base, 0.88);
            }`,
          glslVersion: THREE.GLSL3,
          transparent: !0,
          uniforms: { uCol: { value: colVec }, uAct: { value: 0 } },
        });
        const m = new THREE.Mesh(g, mat);
        m.position.set(p.x3d, 0, 0);
        m.scale.set(1, 0.01, 1);
        scene3d.add(m);

        // Glowing node sphere at pillar top
        const sp = new THREE.Mesh(
          new THREE.SphereGeometry(0.09, 16, 12),
          new THREE.MeshBasicMaterial({ color: new THREE.Color(p.color) }),
        );
        sp.position.set(p.x3d, p.h3d, 0);
        sp.visible = !1;
        scene3d.add(sp);
        return { m, mat, sp, p, idx };
      });

      // Clean LBS Typography Overlay (ZERO PPT cards, ZERO black warning banner)
      const ov = ctx.overlay();
      const eyebrow = ctx.text("单店经营结余与回本演算", {
        x: 112,
        y: 102,
        size: 24,
        font: "monoMed",
        color: "#c94f26",
        valign: "middle",
      });
      const title = ctx.text("先算清四本账，\n再评估回本周期。", {
        x: 112,
        y: 222,
        size: 78,
        font: "display",
        color: "#fbf6ec",
        valign: "middle",
        leading: 1.16,
        tracking: -0.02,
      });

      // 4 minimalist frameless column labels along the lower-mid band synchronized with 3D pillars
      const labelCols = PILLARS.map((p, idx) => {
        const x = 112 + idx * 432;
        const y = 768;
        const rule = new Qn({ x, y: y - 24, w: 386, h: 2, color: p.color, order: 1 });
        const n = ctx.text(p.num, { x, y: y + 8, size: 22, font: "monoMed", color: p.color, valign: "middle" });
        const t = ctx.text(p.title, {
          x: x + 46,
          y: y + 8,
          size: 30,
          font: "display",
          color: "#fbf6ec",
          valign: "middle",
          tracking: -0.02,
        });
        const d = ctx.text(p.short, {
          x,
          y: y + 72,
          size: 23,
          font: "text",
          color: "#bfb7aa",
          valign: "middle",
          maxWidth: 386,
          leading: 1.42,
        });
        ov.add(rule, n, t, d);
        return { rule, n, t, d, x, y };
      });

      // Clean LBS compliance footnote bottom-left (no black bar, completely clear of page "14")
      const footPip = new Qn({ x: 112, y: 998, w: 6, h: 26, color: "#ef4129", order: 2 });
      const footTxt = ctx.text("人数、工资、能耗系数与利润区间均为条件演算，不做收益承诺。", {
        x: 134,
        y: 1011,
        size: 25,
        font: "textMed",
        color: "#ece4d6",
        valign: "middle",
      });
      ov.add(eyebrow, title, footPip, footTxt);

      const sel = new ctx.SelectBox({ handle: 9, line: 2.5 });
      ov.add(sel);

      let fired = {};
      const cue = (k, cond, fn, s) => {
        if (cond && !fired[k] && s.dt > 0 && s.dir > 0) fn();
        fired[k] = cond;
      };

      return {
        enter() {
          fired = {};
        },
        update(s) {
          floorMat.uniforms.uT.value = s.t;
          tubeMat.uniforms.uT.value = s.t;

          // Smooth 3D camera glide from Beat 0 (left pillars focus) → Beat 1 (wide sweep toward Pillar 4)
          const b1 = s.k(1, 0, 2.2, bt.io3);
          const camX = K(-1.25, 0.35, b1) + s.mouse.x * 0.55;
          const camY = K(3.4, 3.85, b1) - s.mouse.y * 0.32;
          const camZ = K(9.8, 10.6, b1);
          cam3d.aspect = gfx.aspect;
          const baseFov = 36;
          cam3d.fov =
            gfx.aspect < 16 / 9
              ? (2 * Math.atan(Math.tan((baseFov * Math.PI) / 360) * ((16 / 9) / gfx.aspect)) * 180) / Math.PI
              : baseFov;
          cam3d.position.set(camX, camY, camZ);
          cam3d.lookAt(K(-0.45, 0.15, b1), 1.32, 0);
          cam3d.updateProjectionMatrix();

          // Curve grows from 0 → 0.56 in Beat 0, then 0.56 → 1.0 in Beat 1
          const prog0 = s.k(0, 0.25, 2.5, bt.io3) * 0.56;
          const prog1 = s.k(1, 0.08, 2.3, bt.io3) * 0.44;
          const prog = Ct(prog0 + prog1);
          tubeMat.uniforms.uProg.value = prog;

          // Animate 3D pillars rising in sync with curve
          pillarMeshes.forEach((pm, idx) => {
            const p =
              idx < 2
                ? s.k(0, 0.45 + idx * 0.65, 1.45 + idx * 0.65, bt.out3)
                : s.k(1, 0.15 + (idx - 2) * 0.72, 1.2 + (idx - 2) * 0.72, bt.out3);
            pm.m.scale.set(1, Math.max(0.005, pm.p.h3d * p), 1);
            pm.sp.visible = p > 0.7;
            pm.sp.scale.setScalar(bt.outBack(Te(0.7, 1.0, p), 1.6));
            const isAct = (s.beat === 0 && idx === 1) || (s.beat === 1 && idx === 3) ? 1 : 0.25;
            pm.mat.uniforms.uAct.value = isAct;
          });

          // Typography
          eyebrow.show(s.k(0, 0, 0.75, bt.lin), { style: "blur" });
          title.show(s.k(0, 0.12, 1.35, bt.lin), { style: "rise", by: "glyph", stagger: 0.42 });

          labelCols.forEach((col, idx) => {
            const p =
              idx < 2
                ? s.k(0, 0.55 + idx * 0.65, 1.45 + idx * 0.65, bt.lin)
                : s.k(1, 0.25 + (idx - 2) * 0.72, 1.2 + (idx - 2) * 0.72, bt.lin);
            col.rule.set(col.x, col.y - 24, 386 * bt.out3(p), 2).alpha(bt.out3(p));
            col.n.show(p, { style: "fade" });
            col.t.show(p, { style: "rise", by: "glyph", stagger: 0.35 });
            col.d.show(Ct(p * 1.15 - 0.12), { style: "blur" });
            cue("ep" + idx, p > 0.08, () => ctx.sfx("pop", { gain: 0.38, pitch: 0.96 + idx * 0.09 }), s);
          });

          const pf = s.k(0, 1.0, 1.8, bt.lin);
          footPip.alpha(bt.out3(pf));
          footTxt.show(pf, { style: "blur" });

          // V4: Remove blue SelectBox completely for clean museum-grade data presentation
          sel.alpha(0);
        },
        render(out, s) {
          gfx.draw(scene3d, cam3d, rt3d, { color: 0x0c0b0a, alpha: 1 });
          gfx.post(rt3d, out, {
            tone: "aces",
            exposure: 1.08,
            bloom: 0.22,
            bloomThresh: 0.85,
            contrast: 1.08,
            saturation: 1.06,
            vignette: 0.18,
            grain: 0.02,
            time: s.t,
          });
          ov.render(out);
        },
      };
    },
  };
})();
