(() => {
  const C = window.LBS_CORE;
  const { K, Ct, Te, bt, Fe, Qn } = C;
  const THREE = C.THREE;

  const PLATFORMS = ["美团外卖", "饿了么", "京东外卖", "淘宝闪购"];

  window.SCENE_P10_DELIVERY = {
    id: "delivery",
    title: "外卖开店即上线",
    enterWith: "wash",
    hud: { color: "#fbf6ec", font: "monoMed", alpha: 0.85 },
    beats: [
      { dur: 3.4, hold: 3.8, page: "10" },
      { dur: 3.6, hold: 4.5, page: "10" },
    ],
    notes: [
      "真 3D 精密发光 18 分钟计时表盘：外卖开店即上线，总部有专人在做。",
      "新店同步开通美团、饿了么、京东、淘宝闪购四平台，出餐按 18 分钟盯。",
    ],
    create(ctx) {
      const { gfx } = ctx;
      const rt3d = gfx.target({ samples: 2, depth: !0 });

      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 80);

      // 3D sculptural glowing concentric precision dial rings on right stage
      const dialGroup = new THREE.Group();
      dialGroup.position.set(1.9, -0.05, 0);
      scene.add(dialGroup);

      const outerRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.15, 0.045, 16, 96),
        new THREE.MeshBasicMaterial({ color: 0x3b3530 }),
      );
      dialGroup.add(outerRing);

      // 60 luminous minute tick marks around 3D ring
      const tickGeo = new THREE.BoxGeometry(0.032, 0.16, 0.04);
      const tickMat = new THREE.MeshBasicMaterial({ color: 0xe6844c });
      const tickInst = new THREE.InstancedMesh(tickGeo, tickMat, 60);
      const dm = new THREE.Matrix4(),
        dq = new THREE.Quaternion(),
        dp = new THREE.Vector3(),
        ds = new THREE.Vector3(1, 1, 1);
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2;
        const major = i % 5 === 0 ? 1.45 : 0.72;
        dp.set(Math.sin(a) * 1.92, Math.cos(a) * 1.92, 0.02);
        dq.setFromAxisAngle(new THREE.Vector3(0, 0, 1), -a);
        ds.set(major > 1 ? 1.5 : 0.9, major, 1);
        dm.compose(dp, dq, ds);
        tickInst.setMatrixAt(i, dm);
      }
      tickInst.instanceMatrix.needsUpdate = !0;
      dialGroup.add(tickInst);

      // Animated glowing terracotta 18-minute sweep arc (shader torus!)
      const arcMat = new THREE.RawShaderMaterial({
        vertexShader: `precision highp float; in vec3 position; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec3 vL;
          void main(){ vL = position; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }`,
        fragmentShader: `precision highp float; in vec3 vL; out vec4 o; uniform float uSweep, uT;
          void main(){
            float a = atan(vL.x, vL.y);
            if(a < 0.0) a += 6.2831853;
            float u = a / 6.2831853;
            if(u > uSweep) discard;
            float tip = smoothstep(uSweep - 0.08, uSweep, u);
            vec3 c = mix(vec3(0.88, 0.34, 0.14), vec3(1.0, 0.78, 0.48), tip);
            c += vec3(0.25, 0.12, 0.04) * (0.5 + 0.5 * sin(uT * 3.0));
            o = vec4(c * 1.2, 1.0);
          }`,
        glslVersion: THREE.GLSL3,
        uniforms: { uSweep: { value: 0 }, uT: { value: 0 } },
      });
      const arcMesh = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.075, 16, 120), arcMat);
      arcMesh.position.z = 0.04;
      dialGroup.add(arcMesh);

      // Inner orbital cobalt accent ring
      const innerRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.48, 0.02, 12, 80),
        new THREE.MeshBasicMaterial({ color: 0x3b72ff }),
      );
      innerRing.position.z = -0.18;
      dialGroup.add(innerRing);

      // Subtle architectural perspective grid far behind dial
      const gridGeo = new THREE.PlaneGeometry(36, 22, 1, 1);
      const gridMat = new THREE.RawShaderMaterial({
        vertexShader: `precision highp float; in vec3 position; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec3 vW;
          void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
        fragmentShader: `precision highp float; in vec3 vW; out vec4 o;
          void main(){
            vec2 g = abs(fract(vW.xy * 0.65 - 0.5) - 0.5) / max(fwidth(vW.xy * 0.65), vec2(0.001));
            float line = 1.0 - min(min(g.x, g.y), 1.0);
            float d = length((vW.xy - vec2(1.9, 0.0)) * vec2(0.6, 0.8));
            vec3 bg = vec3(0.048, 0.045, 0.043) + vec3(0.16, 0.068, 0.032) * exp(-d * d * 0.16);
            bg += vec3(0.16, 0.12, 0.09) * line * 0.18 * exp(-d * 0.18);
            o = vec4(bg, 1.0);
          }`,
        glslVersion: THREE.GLSL3,
      });
      const gridMesh = new THREE.Mesh(gridGeo, gridMat);
      gridMesh.position.z = -3.8;
      scene.add(gridMesh);

      // Clean LBS Typography Overlay (zero cards!)
      const ov = ctx.overlay();
      const eye = ctx.text("线上外卖体系  ·  堂食外卖同频运转", {
        x: 112,
        y: 108,
        size: 24,
        font: "monoMed",
        color: "#ff9b6a",
        valign: "middle",
      });
      const title = ctx.text("外卖开店即上线，\n总部有专人在做。", {
        x: 112,
        y: 254,
        size: 82,
        font: "display",
        color: "#fbf6ec",
        valign: "middle",
        leading: 1.18,
        tracking: -0.02,
      });
      const sub = ctx.text("新店同步开通四大线上平台，标准动线控峰期，出餐按 18 分钟盯。", {
        x: 114,
        y: 412,
        size: 27,
        font: "text",
        color: "#cfc6b8",
        valign: "middle",
        maxWidth: 740,
        leading: 1.45,
      });

      // Center of the 3D dial on right: giant rolling "18" + "分钟出餐节拍"
      const dialNum = ctx.text("18", {
        x: 1326,
        y: 520,
        size: 164,
        font: "display",
        color: "#fbf6ec",
        align: "center",
        valign: "middle",
        tracking: -0.03,
      });
      const dialUnit = ctx.text("分钟 · 峰期盯餐标准", {
        x: 1326,
        y: 632,
        size: 24,
        font: "monoMed",
        color: "#ffbe7b",
        align: "center",
        valign: "middle",
      });

      // 4 crisp platform indicators on lower-left rail
      const platItems = PLATFORMS.map((name, idx) => {
        const x = 112 + (idx % 2) * 340;
        const y = 620 + Math.floor(idx / 2) * 116;
        const dot = new Qn({ x, y: y - 7, w: 14, h: 14, color: idx % 2 === 0 ? "#ef532a" : "#3b72ff", order: 2, radius: 7 });
        const lbl = ctx.text(name, {
          x: x + 30,
          y,
          size: 38,
          font: "display",
          color: "#fbf6ec",
          valign: "middle",
        });
        ov.add(dot, lbl);
        return { dot, lbl, x, y };
      });
      const sel = new ctx.SelectBox({ handle: 9, line: 2.5 });
      ov.add(eye, title, sub, dialNum, dialUnit, sel);

      let lastMin = -1;
      let fired = {};
      const cue = (k, cond, fn, s) => {
        if (cond && !fired[k] && s.dt > 0 && s.dir > 0) fn();
        fired[k] = cond;
      };

      return {
        enter() {
          lastMin = -1;
          fired = {};
        },
        update(s) {
          arcMat.uniforms.uT.value = s.t;
          const sweepP = s.k(0, 0.25, 2.5, bt.out3);
          arcMat.uniforms.uSweep.value = sweepP * 0.72 + s.k(1, 0, 1.5, bt.io3) * 0.28;

          const minVal = Math.max(1, Math.round(sweepP * 18));
          if (minVal !== lastMin) {
            lastMin = minVal;
            dialNum.set(String(minVal).padStart(2, "0"));
          }

          cam.aspect = gfx.aspect;
          let effFov = 34;
          if (gfx.aspect < 16 / 9) {
            effFov = (2 * Math.atan(Math.tan((effFov * Math.PI) / 360) * ((16 / 9) / gfx.aspect)) * 180) / Math.PI;
          }
          cam.fov = effFov;
          cam.position.set(s.mouse.x * 0.55, -s.mouse.y * 0.35, 7.6);
          cam.lookAt(0, 0, 0);
          cam.updateProjectionMatrix();

          dialGroup.rotation.y = -0.22 + s.mouse.x * 0.16 + Math.sin(s.t * 0.5) * 0.06;
          dialGroup.rotation.x = 0.12 - s.mouse.y * 0.12;
          innerRing.rotation.z = s.t * 0.35;

          eye.show(s.k(0, 0, 0.7, bt.lin), { style: "blur" });
          title.show(s.k(0, 0.1, 1.2, bt.lin), { style: "rise", by: "glyph", stagger: 0.36 });
          sub.show(s.k(0, 0.7, 1.5, bt.lin), { style: "blur" });
          dialNum.show(s.k(0, 0.2, 1.1, bt.lin), { style: "rise" });
          dialUnit.show(s.k(0, 0.85, 1.5, bt.lin), { style: "fade" });

          platItems.forEach((pi, idx) => {
            const p = s.k(1, 0.15 + idx * 0.3, 0.95 + idx * 0.3, bt.lin);
            pi.dot.alpha(bt.outBack(p, 1.5));
            pi.lbl.show(p, { style: "rise", by: "glyph", stagger: 0.3 });
            cue("pl" + idx, p > 0.1, () => ctx.sfx("tick", { gain: 0.36, pitch: 0.96 + idx * 0.08 }), s);
          });

          sel.alpha(0);
        },
        render(out, s) {
          gfx.draw(scene, cam, rt3d, { color: 0x0b0a09, alpha: 1 });
          gfx.post(rt3d, out, {
            tone: "aces",
            exposure: 1.08,
            bloom: 0.26,
            threshold: 0.85,
            contrast: 1.08,
            saturation: 1.06,
            vignette: 0.18,
            grain: 0.018,
            time: s.t,
          });
          ov.render(out);
        },
      };
    },
  };
})();
