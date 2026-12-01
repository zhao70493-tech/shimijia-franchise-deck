/* Page 1 (office) — adapted directly from franchise/page1-test.html & p01/scene_office.js
   All 7 revisions applied:
   1. English Agenda (Agenda + Five Reasons / Product & Menu / Stores & Support / Investment & Forecast / FAQ), consistent spacing
   2. Typewriter rewrite "诚邀品鉴，共探合作。" with cursor & blue SelectBox
   3. Store design version centered around full-stage visible store photo
   4. Hero landing overlaid on dimmed real store interior; separate larger hotline line "加盟热线 400-858-4678"
   5. Rice paper version uses full uncropped handbook_shiguo_bibimbap.jpg (pot + rice + wooden tray + both hands)
   6. 40-store version uses warm cream-stone China business distribution map wall (#F6EFE4/#C4BAAC/#C9A260/#C75229) with ONLY handbook-named Hunan & Hubei cities
   7. Smooth rice-to-map transition: paper stays, bibimbap terracotta condenses into Changsha light node then illuminates Hunan & Hubei cities */
(() => {
  const C = window.LBS_CORE;
  const { K, Ct, Te, bt, Fe, Bn, Do, Ln, Qn, Wf, loadPhoto, CONSTS } = C;
  const { Hn, ie, F, Nt, Mn, He } = CONSTS;

  const AGENDA_ITEMS = [
    "选择食米家的五个理由",
    "产品结构与菜单体系",
    "门店实景与全程陪跑",
    "投资费用与盈利测算",
    "常见加盟问题解答",
  ];

  // Exact timeline schedule matching page1-test.html
  const VER_START = 6.0;
  const VER_DURS = [1.85, 2.25, 1.75, 1.85];
  const VER_STARTS = VER_DURS.reduce((acc, d, i) => {
    acc.push(i === 0 ? VER_START : acc[i - 1] + VER_DURS[i - 1]);
    return acc;
  }, []);
  const FINAL_START = VER_STARTS[VER_STARTS.length - 1] + VER_DURS[VER_DURS.length - 1]; // 13.70s
  const TOTAL_B2_DUR = FINAL_START + 4.4;

  // Approximate crisp China mainland silhouette + Taiwan + Hainan in [lon, lat] for gallery wall map
  const CHINA_POLY = [
    [73.6, 39.5], [75.2, 41.2], [79.8, 42.2], [82.6, 44.8], [85.8, 47.2], [87.8, 49.1],
    [91.5, 47.6], [96.2, 44.5], [104.5, 41.8], [111.8, 43.6], [116.5, 45.2], [119.5, 49.8],
    [122.4, 53.3], [126.8, 51.4], [130.6, 48.2], [134.8, 48.3], [133.4, 44.8], [131.0, 42.7],
    [128.2, 41.4], [124.3, 40.0], [121.6, 38.8], [122.1, 40.2], [119.8, 40.4], [117.8, 38.9],
    [119.2, 37.6], [122.6, 37.4], [121.2, 36.2], [119.4, 35.0], [120.4, 33.4], [121.9, 31.2],
    [121.3, 29.8], [120.6, 27.6], [119.5, 25.4], [117.6, 23.8], [114.4, 22.4], [112.8, 21.8],
    [110.4, 20.2], [108.2, 21.5], [106.6, 22.8], [104.2, 22.6], [101.6, 21.3], [99.2, 22.2],
    [97.8, 24.4], [98.6, 28.0], [95.2, 28.8], [91.8, 27.8], [88.9, 27.4], [85.2, 28.4],
    [80.8, 30.8], [78.4, 33.6], [76.2, 35.8], [74.4, 37.2],
  ];
  const HAINAN_POLY = [
    [108.6, 19.3], [110.2, 20.0], [111.0, 19.6], [110.5, 18.6], [109.5, 18.2], [108.7, 18.7],
  ];
  const TAIWAN_POLY = [
    [121.5, 25.2], [121.9, 24.6], [121.5, 22.7], [120.8, 21.9], [120.2, 23.0], [120.6, 24.5],
  ];
  const SHANDONG_CURVE_FIX = null;

  // Handbook-verified Hunan & Hubei cities ONLY (never add Harbin or invented cities)
  const HANDBOOK_CITIES = [
    { name: "长沙", prov: "湖南", lon: 112.94, lat: 28.23, hub: !0, labelOff: [-78, 34] },
    { name: "株洲", prov: "湖南", lon: 113.13, lat: 27.83, labelOff: [44, 36] },
    { name: "常德", prov: "湖南", lon: 111.70, lat: 29.03, labelOff: [-92, -6] },
    { name: "娄底", prov: "湖南", lon: 112.00, lat: 27.73, labelOff: [-96, 28] },
    { name: "武汉", prov: "湖北", lon: 114.30, lat: 30.59, hub: !0, labelOff: [68, -26] },
    { name: "襄阳", prov: "湖北", lon: 112.12, lat: 32.01, labelOff: [-76, -34] },
    { name: "荆门", prov: "湖北", lon: 112.20, lat: 31.04, labelOff: [-94, -14] },
    { name: "荆州", prov: "湖北", lon: 112.24, lat: 30.33, labelOff: [-94, 8] },
    { name: "黄石", prov: "湖北", lon: 115.04, lat: 30.20, labelOff: [74, 4] },
    { name: "大冶", prov: "湖北", lon: 114.98, lat: 30.08, minor: !0, labelOff: [74, 24] },
    { name: "南漳", prov: "湖北", lon: 111.84, lat: 31.78, minor: !0, labelOff: [-110, -24] },
  ];

  // Boring chart (keeps Chinese chart header & years matching COPY-P01.txt)
  function createBoringChart() {
    const W = 760,
      H = 920,
      HEAD = 360;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const tex = new Hn(canvas);
    tex.colorSpace = Mn;
    tex.generateMipmaps = !1;
    tex.minFilter = tex.magFilter = He;
    tex.flipY = !1;

    const tip = [696, HEAD + 198];
    let lastBend = -1,
      lastFade = -1;

    function draw(bend = 0, fade = 0) {
      if (Math.abs(bend - lastBend) < 1e-4 && Math.abs(fade - lastFade) < 1e-4) return;
      lastBend = bend;
      lastFade = fade;
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.globalAlpha = 1 - fade;

      ctx.fillStyle = "#262626";
      ctx.font = Ln("arial", 28);
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillText("门店规模趋势（示意）", 405, HEAD + 58);

      const gx0 = 96,
        gx1 = 708,
        gy0 = HEAD + 108,
        gy1 = HEAD + 438;

      ctx.fillStyle = "#595959";
      ctx.font = Ln("arial", 19);
      ctx.textAlign = "right";
      const yTicks = [0, 10, 20, 30, 40, 50];
      for (let i = 0; i < yTicks.length; i++) {
        const y = K(gy1, gy0, i / (yTicks.length - 1));
        ctx.fillText(String(yTicks[i]), gx0 - 16, y + 6);
      }

      const xLabels = ["2024", "2024.06", "2025", "2025.10", "2026", "2026.09"];
      ctx.textAlign = "center";
      xLabels.forEach((lbl, idx) => {
        const x = K(gx0 + 16, gx1 - 12, idx / (xLabels.length - 1));
        ctx.fillText(lbl, x, gy1 + 32);
      });

      ctx.strokeStyle = "#3f6fb5";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      const steps = 48;
      let tx = gx1 - 12,
        ty = gy0 + 70;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = K(gx0 + 16, gx1 - 12, u);
        const yLin = K(gy1 - 16, gy0 + 74, u);
        const yExp = K(gy1 - 14, HEAD - 240, Math.pow(u, 2.8));
        const y = K(yLin, yExp, bend);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        if (i === steps) {
          tx = x;
          ty = y;
        }
      }
      ctx.stroke();
      tip[0] = tx;
      tip[1] = ty;

      ctx.strokeStyle = "#3f6fb5";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(352, gy1 + 74);
      ctx.lineTo(382, gy1 + 74);
      ctx.stroke();
      ctx.fillStyle = "#4a4a4a";
      ctx.font = Ln("arial", 20);
      ctx.textAlign = "left";
      ctx.fillText("系列 1", 392, gy1 + 81);

      ctx.restore();
      tex.needsUpdate = !0;
    }

    draw(0, 0);
    return { tex, draw, tip, W, H, HEAD };
  }

  // Architectural gallery wall map of China matching p01_map_style_reference.png & COLOR-SCHEME-P01.txt
  function createChinaMapCanvas() {
    const W = 1920,
      H = 1080;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const tex = new Hn(canvas);
    tex.colorSpace = Mn;
    tex.generateMipmaps = !0;
    tex.minFilter = He;
    tex.magFilter = He;
    tex.flipY = !1;

    const proj = (lon, lat) => [1220 + (lon - 104.5) * 18.0, 505 - (lat - 35.5) * 21.8];
    const [csX, csY] = proj(112.94, 28.23);

    function drawSmoothPoly(pts, ctxRef) {
      if (!pts.length) return;
      const p0 = proj(pts[0][0], pts[0][1]);
      ctxRef.moveTo(p0[0], p0[1]);
      for (let i = 1; i < pts.length; i++) {
        const a = proj(pts[i - 1][0], pts[i - 1][1]);
        const b = proj(pts[i][0], pts[i][1]);
        const mx = (a[0] + b[0]) * 0.5;
        const my = (a[1] + b[1]) * 0.5;
        ctxRef.quadraticCurveTo(a[0], a[1], mx, my);
      }
      ctxRef.closePath();
    }

    let lastQ = -1;
    function draw(prog) {
      const q = Math.round(prog * 120) / 120;
      if (Math.abs(q - lastQ) < 1e-4) return;
      lastQ = q;

      ctx.clearRect(0, 0, W, H);

      // Base warm ivory paper gallery wall (#F6EFE4) + delicate architectural wall-wash lighting
      const wallGrad = ctx.createLinearGradient(0, 0, W, H);
      wallGrad.addColorStop(0, "#F6EFE4");
      wallGrad.addColorStop(0.55, "#F2EAE0");
      wallGrad.addColorStop(1, "#EAE1D3");
      ctx.fillStyle = wallGrad;
      ctx.fillRect(0, 0, W, H);

      // Soft top recessed light gallery wash + golden ceiling halo
      const halo = ctx.createRadialGradient(1320, 420, 40, 1280, 480, 620);
      halo.addColorStop(0, "rgba(255, 250, 240, 0.92)");
      halo.addColorStop(0.55, "rgba(201, 162, 96, 0.14)");
      halo.addColorStop(1, "rgba(234, 225, 211, 0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, W, H);

      // Architectural bottom plinth / architectural grid rules matching p01_map_style_reference.png
      ctx.strokeStyle = "rgba(44, 36, 28, 0.08)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(96, 956);
      ctx.lineTo(1824, 956);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const bx = 96 + i * 440;
        ctx.beginPath();
        ctx.moveTo(bx, 748);
        ctx.lineTo(bx, 956);
        ctx.stroke();
      }

      // 1) Raised bevel shadow & warm gold halo under China map
      ctx.save();
      ctx.shadowColor = "rgba(201, 162, 96, 0.55)";
      ctx.shadowBlur = 42;
      ctx.shadowOffsetX = -6;
      ctx.shadowOffsetY = 12;

      ctx.beginPath();
      drawSmoothPoly(CHINA_POLY, ctx);
      drawSmoothPoly(HAINAN_POLY, ctx);
      drawSmoothPoly(TAIWAN_POLY, ctx);

      const mapGrad = ctx.createLinearGradient(680, 160, 1740, 860);
      mapGrad.addColorStop(0, "#CFC6B9");
      mapGrad.addColorStop(0.55, "#C4BAAC");
      mapGrad.addColorStop(1, "#B8AEA0");
      ctx.fillStyle = mapGrad;
      ctx.fill();
      ctx.restore();

      // Subtle warm gold rim edge around China silhouette
      ctx.save();
      ctx.beginPath();
      drawSmoothPoly(CHINA_POLY, ctx);
      drawSmoothPoly(HAINAN_POLY, ctx);
      drawSmoothPoly(TAIWAN_POLY, ctx);
      ctx.strokeStyle = "rgba(255, 248, 232, 0.72)";
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Delicate subtle grid inside China landmass
      ctx.clip();
      ctx.strokeStyle = "rgba(246, 239, 228, 0.22)";
      ctx.lineWidth = 1;
      for (let lon = 75; lon <= 135; lon += 5) {
        const a = proj(lon, 15);
        const b = proj(lon, 55);
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }
      for (let lat = 20; lat <= 55; lat += 5) {
        const a = proj(70, lat);
        const b = proj(138, lat);
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }

      // Warm central Hunan/Hubei regional glow inside map
      const hhGlow = ctx.createRadialGradient(csX + 6, csY - 26, 6, csX + 6, csY - 26, 130);
      hhGlow.addColorStop(0, "rgba(199, 82, 41, 0.32)");
      hhGlow.addColorStop(0.5, "rgba(201, 162, 96, 0.22)");
      hhGlow.addColorStop(1, "rgba(199, 82, 41, 0)");
      ctx.fillStyle = hhGlow;
      ctx.fillRect(600, 120, 1250, 820);
      ctx.restore();

      // South China Sea architectural frame indicator box (subtle matching reference wall)
      ctx.save();
      ctx.strokeStyle = "rgba(44, 36, 28, 0.16)";
      ctx.fillStyle = "rgba(246, 239, 228, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.fillRect(1672, 668, 108, 138);
      ctx.strokeRect(1672, 668, 108, 138);
      ctx.fillStyle = "rgba(140, 130, 118, 0.55)";
      [
        [1710, 712], [1728, 728], [1718, 754], [1738, 768], [1715, 784],
      ].forEach(([ix, iy]) => {
        ctx.beginPath();
        ctx.arc(ix, iy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // 2) Luminous gold/terracotta connecting lines radiating from Changsha first, then lighting up Hunan & Hubei
      const firstDrop = Ct(q / 0.35);
      const branchP = Ct((q - 0.18) / 0.72);

      // Connecting filaments from Changsha -> all handbook cities
      if (branchP > 0) {
        HANDBOOK_CITIES.forEach((city, idx) => {
          if (city.name === "长沙") return;
          const localP = bt.out3(Ct((branchP - idx * 0.04) / 0.45));
          if (localP <= 0) return;
          const [tx, ty] = proj(city.lon, city.lat);
          const ctrlX = (csX + tx) * 0.5 + (ty - csY) * 0.22;
          const ctrlY = (csY + ty) * 0.5 - (tx - csX) * 0.15;

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(csX, csY);
          const steps = 16;
          for (let s = 1; s <= steps; s++) {
            const t = (s / steps) * localP;
            const u = 1 - t;
            const px = u * u * csX + 2 * u * t * ctrlX + t * t * tx;
            const py = u * u * csY + 2 * u * t * ctrlY + t * t * ty;
            ctx.lineTo(px, py);
          }
          ctx.strokeStyle = city.hub ? "#C9A260" : "rgba(201, 162, 96, 0.78)";
          ctx.lineWidth = city.hub ? 2.4 : 1.5;
          ctx.stroke();
          ctx.restore();
        });
      }

      // 3) Glowing ember nodes & crisp callout labels on China map + clean Zoom Loupe Inset on bottom-right
      HANDBOOK_CITIES.forEach((city, idx) => {
        const nodeP =
          city.name === "长沙"
            ? bt.outBack(firstDrop, 1.4)
            : bt.out3(Ct((branchP - idx * 0.045) / 0.35));
        if (nodeP <= 0.01) return;
        const [cx, cy] = proj(city.lon, city.lat);

        const glowR = (city.hub ? 22 : 12) * nodeP;
        const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, glowR);
        g.addColorStop(0, "rgba(255, 240, 200, 0.98)");
        g.addColorStop(0.35, "rgba(199, 82, 41, 0.85)");
        g.addColorStop(1, "rgba(199, 82, 41, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = city.hub ? "#C75229" : "#D6683C";
        ctx.beginPath();
        ctx.arc(cx, cy, (city.hub ? 5.2 : 3.2) * Math.min(1, nodeP), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFF7E8";
        ctx.beginPath();
        ctx.arc(cx, cy, (city.hub ? 2.2 : 1.3) * Math.min(1, nodeP), 0, Math.PI * 2);
        ctx.fill();
      });

      // Architectural Hunan · Hubei magnified detail lens on lower-right corner so ALL 11 cities read clearly with zero overlap
      if (branchP > 0.08) {
        const lp = bt.out3(Ct((branchP - 0.08) / 0.5));
        ctx.save();
        ctx.globalAlpha = lp;
        const lx = 1480,
          ly = 755,
          lr = 165;
        // Thin tether connecting Wuhan/Changsha center to lens
        ctx.strokeStyle = "rgba(201, 162, 96, 0.72)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(csX + 18, csY - 12);
        ctx.lineTo(lx - lr * 0.72, ly - lr * 0.66);
        ctx.stroke();
        ctx.setLineDash([]);

        // Circular stone-cream lens disc
        ctx.shadowColor = "rgba(44, 36, 28, 0.14)";
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.arc(lx, ly, lr, 0, Math.PI * 2);
        ctx.fillStyle = "#F6EFE4";
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = lp;
        ctx.beginPath();
        ctx.arc(lx, ly, lr, 0, Math.PI * 2);
        ctx.strokeStyle = "#C9A260";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.clip();

        // Magnified local projection inside lens (center = lon 113.15, lat 29.95)
        const lpProj = (lon, lat) => [lx + (lon - 113.15) * 46, ly - (lat - 29.95) * 50];
        const [lcsX, lcsY] = lpProj(112.94, 28.23);

        // Dividing Yangtze river hint across Hubei/Hunan lens
        ctx.strokeStyle = "rgba(196, 186, 172, 0.5)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(lx - 170, ly - 15);
        ctx.quadraticCurveTo(lx, ly + 8, lx + 170, ly - 32);
        ctx.stroke();

        // Filaments from Changsha in lens
        HANDBOOK_CITIES.forEach((city) => {
          const [px, py] = lpProj(city.lon, city.lat);
          if (city.name !== "长沙") {
            ctx.strokeStyle = city.hub ? "rgba(199, 82, 41, 0.65)" : "rgba(201, 162, 96, 0.55)";
            ctx.lineWidth = city.hub ? 1.8 : 1.1;
            ctx.beginPath();
            ctx.moveTo(lcsX, lcsY);
            ctx.lineTo(px, py);
            ctx.stroke();
          }
        });

        // Clean labels inside lens
        ctx.font = Ln("textMed", 15);
        ctx.textBaseline = "middle";
        HANDBOOK_CITIES.forEach((city) => {
          const [px, py] = lpProj(city.lon, city.lat);
          ctx.fillStyle = city.hub ? "#C75229" : "#2C241C";
          ctx.beginPath();
          ctx.arc(px, py, city.hub ? 5 : 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#FFF7E8";
          ctx.beginPath();
          ctx.arc(px, py, city.hub ? 2 : 1.2, 0, Math.PI * 2);
          ctx.fill();

          const dx = city.name === "大冶" ? 8 : city.name === "黄石" ? 8 : city.name === "南漳" ? -38 : city.name === "荆门" ? 8 : city.name === "荆州" ? 8 : city.name === "武汉" ? 10 : city.name === "株洲" ? 8 : city.name === "娄底" ? -38 : 9;
          const dy = city.name === "大冶" ? 14 : city.name === "黄石" ? -4 : city.name === "南漳" ? 10 : city.name === "襄阳" ? -2 : city.name === "娄底" ? 4 : 0;
          ctx.fillStyle = city.hub ? "#C75229" : "#2C241C";
          ctx.fillText(city.name, px + dx, py + dy);
        });
        ctx.restore();
      }

      tex.needsUpdate = !0;
    }

    draw(0);
    return { tex, draw, proj };
  }

  function createRedesignVersions(ctx) {
    const { gfx, view } = ctx;
    const boxOf = (blk, px = 26, py = 18) => [
      blk.x + blk.box.x - px,
      blk.y + blk.box.y - py,
      blk.box.w + px * 2,
      blk.box.h + py * 2,
    ];

    /* --- Version 0: "一碗热饭，刚刚好。" (Full uncropped handbook_shiguo_bibimbap.jpg on rice paper #F6EFE4) --- */
    const v0BgPass = gfx.pass(
      Fe +
        `void main(){
        vec2 uv=vUv; float asp=uRes.x/uRes.y;
        vec2 q=vec2((uv.x-.5)*asp, uv.y-.5);
        float fiber=vnoise(uv*vec2(190.,120.))*.5+vnoise(uv*vec2(46.,34.))*.5;
        vec3 paper=vec3(.965,.937,.894)*(0.982+0.024*fiber); // #F6EFE4
        paper*=1.-0.055*smoothstep(.28,1.1,length(q));
        float aa=1.8/uRes.y;
        // Soft drop shadow behind right photo card (x:840..1800, y:233..847 -> uv x:0.4375..0.9375, y:0.2157..0.784)
        vec2 cCenter=vec2(0.6875, 0.5);
        vec2 cHalf=vec2(0.25, 0.284);
        vec2 dBox=abs(uv-cCenter)-cHalf;
        float shD=length(max(dBox,0.))+min(max(dBox.x,dBox.y),0.);
        float sh=exp(-max(shD,0.)*28.)*.13;
        vec3 col=paper-sh;
        vec2 cr=q-vec2(.44*asp, .42);
        float cross=max(
          (1.-smoothstep(0.,aa*1.2,abs(cr.x)))*step(abs(cr.y),.014),
          (1.-smoothstep(0.,aa*1.2,abs(cr.y)))*step(abs(cr.x),.014)
        );
        col=mix(col, vec3(.173,.141,.110), cross*.28);
        o=vec4(col,1.);
      }`,
      {},
    );
    const v0Ov = ctx.overlay();
    const v0Photo = new Qn({ x: 840, y: 233, w: 960, h: 614, color: "#C75229", order: 1, cover: !0, radius: 18 });
    const v0Title = ctx.text("一碗热饭，\n刚刚好。", {
      x: 120,
      y: 460,
      size: 118,
      font: "display",
      color: "#2C241C",
      valign: "middle",
      leading: 1.15,
      tracking: -0.02,
    });
    const v0Sub = ctx.text("拌饭 · 热锅 · 小食", {
      x: 126,
      y: 678,
      size: 32,
      font: "text",
      color: "#6b6154",
      valign: "middle",
    });
    v0Ov.add(v0Photo, v0Title, v0Sub);

    const ver0 = {
      hudColor: "#2C241C",
      selColor: ctx.SELECT,
      rect: () => boxOf(v0Title, 28, 18),
      setPhoto(info) {
        if (info) v0Photo.tex(info.tex, info.aspect);
      },
      update(u) {
        const pop = bt.out3(Ct(u / 0.55));
        const px = K(900, 840, pop);
        const py = K(260, 233, pop);
        const pw = K(840, 960, pop);
        const ph = K(540, 614, pop);
        v0Photo.set(px, py, pw, ph).alpha(pop);
        v0Title.show(Ct(u / 0.72), { style: "rise", by: "glyph", stagger: 0.45 });
        v0Sub.show(Ct((u - 0.16) / 0.55), { style: "blur", by: "word" });
      },
      render(rt) {
        v0BgPass.render(rt);
        v0Ov.render(rt);
      },
    };

    /* --- Version 1: "40家品牌门店" using User's 3D Golden Relief China Map (china-map-3d.jpg = 图11) --- */
    const v1BgPass = gfx.pass(
      Fe +
        `uniform sampler2D tMap; uniform float uHasMap,uImgAsp,uZoom,uPanX,uP;
      void main(){
        vec2 uv=vUv; float asp=uRes.x/uRes.y;
        vec3 base=vec3(.925,.886,.835);
        vec3 col=base;
        if(uHasMap>.5){
          vec2 puv=vec2(uv.x, 1.-uv.y);
          float r=asp/max(uImgAsp,1e-4);
          if(r>1.) puv.y=(puv.y-.5)/r+.5; else puv.x=(puv.x-.5)*r+.5;
          puv=(puv-.5)/max(uZoom,.01)+.5+vec2(uPanX,0.);
          vec3 ph=texture(tMap,clamp(puv,0.,1.)).rgb;
          col=ph;
        }
        // Soft warm champagne mist on far-left text zone only (keeps 100% of glowing cities unobstructed!)
        float leftFog=smoothstep(.46, .04, uv.x);
        col=mix(col, vec3(.953,.918,.871), leftFog*.78);
        // Subtle top-left glow pulse
        col+=vec3(.03,.02,.01)*uP*(1.-smoothstep(0.,.6,length(uv-vec2(.62,.42))));
        o=vec4(clamp(col,0.,1.),1.);
      }`,
      { tMap: null, uHasMap: 0, uImgAsp: 1.51, uZoom: 1.0, uPanX: -0.07, uP: 0 },
    );
    const v1Ov = ctx.overlay();
    const v1Bar = new Qn({ x: 98, y: 172, w: 72, h: 5, color: "#C75229", order: 2, radius: 2 });
    const v1Eyebrow = ctx.text("BRAND FOOTPRINT  ·  全国拓展布局", {
      x: 98,
      y: 138,
      size: 20,
      font: "monoMed",
      color: "#C75229",
      valign: "middle",
      order: 2,
    });
    const v1Title = ctx.text("40家品牌门店", {
      x: 96,
      y: 256,
      size: 98,
      font: "display",
      color: "#2C241C",
      valign: "middle",
      leading: 1.12,
      tracking: -0.02,
      order: 2,
    });
    const v1Sub = ctx.text("湖南 · 湖北多城在跑 · 持续拓展全国", {
      x: 100,
      y: 356,
      size: 30,
      font: "textMed",
      color: "#5a4b3c",
      valign: "middle",
      order: 2,
    });
    const v1Pill0 = ctx.text("40 家", { x: 100, y: 822, size: 54, font: "numBold", color: "#C75229", valign: "middle", order: 2 });
    const v1Pill0L = ctx.text("已开门店规模", { x: 100, y: 874, size: 22, font: "text", color: "#5f5347", valign: "middle", order: 2 });
    const v1Pill1 = ctx.text("2 省 · 2 大仓", { x: 320, y: 822, size: 42, font: "display", color: "#2C241C", valign: "middle", order: 2 });
    const v1Pill1L = ctx.text("长沙 · 武汉双仓直配", { x: 320, y: 874, size: 22, font: "text", color: "#5f5347", valign: "middle", order: 2 });
    v1Ov.add(v1Bar, v1Eyebrow, v1Title, v1Sub, v1Pill0, v1Pill0L, v1Pill1, v1Pill1L);

    const ver1 = {
      hudColor: "#2C241C",
      selColor: "#C75229",
      rect: () => boxOf(v1Title, 24, 16),
      setPhoto(info) {
        if (info) {
          v1BgPass.u.tMap.value = info.tex;
          v1BgPass.u.uHasMap.value = 1;
          v1BgPass.u.uImgAsp.value = info.aspect;
        }
      },
      update(u, dur) {
        const k = Ct(u / Math.max(0.2, dur));
        v1BgPass.u.uZoom.value = K(1.05, 1.0, bt.out2(k));
        v1BgPass.u.uPanX.value = K(-0.085, -0.065, bt.out2(k));
        v1BgPass.u.uP.value = Ct(u / 0.6);
        v1Bar.alpha(Ct(u / 0.35));
        v1Eyebrow.show(Ct(u / 0.4), { style: "fade" });
        v1Title.show(Ct(u / 0.65), { style: "rise", by: "glyph", stagger: 0.42 });
        v1Sub.show(Ct((u - 0.14) / 0.5), { style: "blur", by: "word" });
        const pk = Ct((u - 0.3) / 0.55);
        v1Pill0.show(pk, { style: "rise" });
        v1Pill0L.show(pk, { style: "fade" });
        v1Pill1.show(pk, { style: "rise" });
        v1Pill1L.show(pk, { style: "fade" });
      },
      render(rt) {
        v1BgPass.render(rt);
        v1Ov.render(rt);
      },
    };

    /* --- Custom ver0 -> ver1 Terracotta Ember-to-Map Transition Pass (item 7 recommended flow) ---
       Rice-paper remains steady; terracotta #C75229 condenses from bibimbap card into Changsha node, illuminating China map wall */
    const emberWipePass = gfx.pass(
      Fe +
        `uniform sampler2D tA,tB; uniform float p;
      void main(){
        vec2 uv=vUv;
        vec3 a=texture(tA,uv).rgb;
        vec3 b=texture(tB,uv).rgb;
        // Reveal map canvas cleanly across paper while trailing warm terracotta-gold shimmer toward Changsha (uv~0.71,0.39)
        vec2 cs=vec2(0.71, 0.38);
        vec2 src=vec2(0.68, 0.50);
        vec2 cur=mix(src, cs, smoothstep(0.,0.75,p));
        float rad=mix(0.32, 0.018, smoothstep(0.,0.8,p));
        float dist=length((uv-cur)*vec2(16./9.,1.));
        float spark=exp(-dist*dist/(rad*rad*0.45))*sin(p*3.14159)*0.85;
        float reveal=smoothstep(0.15, 0.85, p);
        vec3 mixC=mix(a, b, reveal);
        mixC+=vec3(0.78, 0.32, 0.16)*spark*0.55 + vec3(0.79, 0.64, 0.38)*spark*0.35;
        o=vec4(clamp(mixC,0.,1.),1.);
      }`,
      { tA: null, tB: null, p: 0 },
    );

    /* --- Version 2: Warm Editorial Split with Real Product Photo (dish-budae-pot.jpg, NO black background!) --- */
    const v2BgPass = gfx.pass(
      Fe +
        `void main(){
        vec2 uv=vUv; float asp=uRes.x/uRes.y;
        vec2 q=vec2((uv.x-.5)*asp, uv.y-.5);
        float fiber=vnoise(uv*vec2(170.,110.))*.5+vnoise(uv*vec2(42.,32.))*.5;
        vec3 col=mix(vec3(.953,.922,.875), vec3(.918,.871,.812), smoothstep(0.,1.,uv.x*.6+uv.y*.4))*(0.985+0.02*fiber);
        // Soft drop shadow behind right product photo card (x:820..1810, y:162..918)
        vec2 cCenter=vec2(0.6849, 0.5);
        vec2 cHalf=vec2(0.2578, 0.35);
        vec2 dBox=abs(uv-cCenter)-cHalf;
        float shD=length(max(dBox,0.))+min(max(dBox.x,dBox.y),0.);
        col-=exp(-max(shD,0.)*26.)*.14;
        col*=1.-0.05*smoothstep(.35,1.15,length(q));
        o=vec4(clamp(col,0.,1.),1.);
      }`,
      {},
    );
    const v2Ov = ctx.overlay();
    const v2Photo = new Qn({ x: 820, y: 162, w: 990, h: 756, color: "#D9C7B2", order: 1, cover: !0, radius: 16 });
    const v2Bar = new Qn({ x: 112, y: 318, w: 68, h: 5, color: "#C75229", order: 2, radius: 2 });
    const v2Title = ctx.text("以拌饭为核心的\n休闲快餐品牌", {
      x: 110,
      y: 472,
      size: 92,
      font: "display",
      color: "#2C241C",
      valign: "middle",
      leading: 1.15,
      tracking: -0.02,
      order: 2,
    });
    const v2Sub = ctx.text("拌饭 · 热锅 · 小食", {
      x: 114,
      y: 650,
      size: 32,
      font: "textMed",
      color: "#6b5d4e",
      valign: "middle",
      order: 2,
    });
    const v2Cap = ctx.text("招牌石锅拌饭 · 经典部队年糕火锅 · 人气小食", {
      x: 114,
      y: 706,
      size: 23,
      font: "text",
      color: "#8a7a68",
      valign: "middle",
      order: 2,
    });
    v2Ov.add(v2Photo, v2Bar, v2Title, v2Sub, v2Cap);

    const ver2 = {
      hudColor: "#2C241C",
      selColor: ctx.SELECT,
      rect: () => [820, 162, 990, 756],
      setPhoto(info) {
        if (info) v2Photo.tex(info.tex, info.aspect);
      },
      update(u, dur) {
        const k = Ct(u / Math.max(0.2, dur));
        const pop = bt.out3(Ct(u / 0.5));
        v2Photo.set(820, 162, 990, 756).alpha(pop);
        v2Photo.zoom(K(1.06, 1.0, bt.out2(k)), 0, 0);
        v2Bar.alpha(pop);
        v2Title.show(Ct(u / 0.7), { style: "rise", by: "glyph", stagger: 0.45 });
        v2Sub.show(Ct((u - 0.16) / 0.5), { style: "blur", by: "word" });
        v2Cap.show(Ct((u - 0.28) / 0.5), { style: "fade" });
      },
      render(rt) {
        v2BgPass.render(rt);
        v2Ov.render(rt);
      },
    };

    /* --- Version 3: Bright Warm Storefront Showcase (store-design-corner.jpg dominates stage, NO black background!) --- */
    const v3Ov = ctx.overlay();
    const v3Bg = new Qn({ color: "#EFE6D8", order: -10 });
    const v3Photo = new Qn({ x: 0, y: 0, w: 1920, h: 1080, color: "#E6DAC8", order: -4, cover: !0, scrim: 0.12 });
    const v3CardBg = new Qn({ x: 88, y: 316, w: 584, h: 404, color: "#F7F0E6", order: 0, radius: 16 });
    const v3Bar = new Qn({ x: 132, y: 368, w: 60, h: 5, color: "#C75229", order: 2, radius: 2 });
    const v3Title = ctx.text("温暖鲜明，\n一眼食米家。", {
      x: 130,
      y: 492,
      size: 84,
      font: "serif",
      color: "#2C241C",
      valign: "middle",
      leading: 1.18,
      tracking: -0.01,
      order: 2,
    });
    const v3Sub = ctx.text("陶土橙门头 · 米白空间 · 木色桌椅", {
      x: 132,
      y: 654,
      size: 26,
      font: "textMed",
      color: "#5E5144",
      valign: "middle",
      order: 2,
    });
    v3Ov.add(v3Bg, v3Photo, v3CardBg, v3Bar, v3Title, v3Sub);

    const ver3 = {
      hudColor: "#2C241C",
      selColor: ctx.SELECT,
      rect: () => [710, 118, 1110, 824],
      setPhoto(info) {
        if (info) v3Photo.tex(info.tex, info.aspect);
      },
      update(u, dur) {
        v3Bg.set(view.x0, view.y0, view.w, view.h);
        v3Photo.set(view.x0, view.y0, view.w, view.h);
        const k = Ct(u / Math.max(0.2, dur));
        v3Photo.zoom(K(1.05, 1.0, bt.out2(k)), K(-0.04, -0.02, bt.out2(k)), 0);
        const ca = bt.out3(Ct(u / 0.45));
        v3CardBg.alpha(0.92 * ca);
        v3Bar.alpha(ca);
        v3Title.show(Ct(u / 0.72), { style: "rise", by: "glyph", stagger: 0.45 });
        v3Sub.show(Ct((u - 0.18) / 0.55), { style: "blur", by: "word" });
      },
      render(rt) {
        v3Ov.render(rt);
      },
    };

    return { versions: [ver0, ver1, ver2, ver3], emberWipePass };
  }

  window.SCENE_P01_OFFICE = {
    id: "office",
    title: "拌饭小食堂 · 加盟合作手册",
    enterWith: "fade",
    hud: {
      color: (s) => {
        if (s.beat < 2 || s.at(2) < VER_START) return "#7f7f7f";
        const H = s.at(2);
        if (H >= FINAL_START) return "#e9e1d2";
        let idx = 0;
        while (idx < VER_STARTS.length - 1 && H >= VER_STARTS[idx + 1]) idx++;
        return ["#2C241C", "#2C241C", "#2C241C", "#2C241C"][idx] || "#e9e1d2";
      },
      font: (s) => (s.beat < 2 || s.at(2) < VER_START ? "arial" : "monoMed"),
      alpha: 0.9,
    },
    beats: [
      { dur: 0.5, hold: 3.5, page: "1" },
      { dur: 4.0, hold: 3.2, page: "1" },
      { dur: TOTAL_B2_DUR, hold: 2.5, page: "1" },
    ],
    notes: [
      "第 1 拍：普通白底 PPT 封面，保持平淡节奏，点一下进入目录。",
      "第 2 拍：方块擦除切入英文 Agenda 与五条大纲、中文门店趋势图。",
      "第 3 拍：蓝框自动选中并删除目录、打字「诚邀品鉴，共探合作。」、演进至实景拌饭、中国门店分布图、主食全幅、全幅门店与热映底图终帧。",
    ],
    create(ctx) {
      const { gfx, view } = ctx;
      const rtA = gfx.target({});
      const rtB = gfx.target({});

      /* === Beat 0: 4K Vector Brand Header + 2K Sharpened Stone-Pot Bibimbap Hero (ZERO blur, ZERO washout!) === */
      const coverPass = gfx.pass(
        Fe +
          `uniform sampler2D tCover;
           uniform float uHasCover, uCovAsp, uSplitY;
           uniform vec2 uM;
           void main(){
             vec2 uv = vUv;
             float asp = uRes.x / uRes.y;
             // Top cream header band seamlessly matched to vector overlay
             if(uv.y >= uSplitY){
               o = vec4(0.957, 0.941, 0.910, 1.0);
               return;
             }
             // Lower hero photo zone (0 .. uSplitY): crisp 2K cover-pot-2k.jpg with gentle breathing push
             float z = 1.008 + 0.008 * sin(uTime * 0.42);
             vec2 localUv = vec2(uv.x, uv.y / max(uSplitY, 0.001));
             vec2 p = (localUv - 0.5) / z + 0.5 + uM * vec2(0.006, -0.004);
             float zoneAsp = asp / max(uSplitY, 0.001);
             vec3 col = vec3(0.58, 0.24, 0.07);
             if(uHasCover > 0.5){
               vec2 q = vec2(p.x, 1.0 - p.y);
               float r = zoneAsp / max(uCovAsp, 0.001);
               if(r > 1.0){
                 q.y = (q.y - 0.5) / r + 0.5;
               } else {
                 q.x = (q.x - 0.5) * r + 0.5;
               }
               vec2 cq = clamp(q, 0.001, 0.999);
               // Gentle halo-free optical micro-sharpening (CAS) at native Retina DPR for crisp food & stone texture
               vec2 tx = 0.85 / vec2(textureSize(tCover, 0));
               vec3 c0 = texture(tCover, cq).rgb;
               vec3 cn = texture(tCover, cq + vec2(0.0, -tx.y)).rgb;
               vec3 cs = texture(tCover, cq + vec2(0.0,  tx.y)).rgb;
               vec3 cw = texture(tCover, cq + vec2(-tx.x, 0.0)).rgb;
               vec3 ce = texture(tCover, cq + vec2( tx.x, 0.0)).rgb;
               vec3 lo = min(c0, min(min(cn, cs), min(cw, ce)));
               vec3 hi = max(c0, max(max(cn, cs), max(cw, ce)));
               vec3 avg = 0.25 * (cn + cs + cw + ce);
               col = clamp(c0 + (c0 - avg) * 0.42, lo * 0.96, hi * 1.04);
             }
             // Delicate edge vignette only (NO grain degradation, pure sRGB sharp output!)
             float v = length((localUv - 0.5) * vec2(1.15, 1.0));
             col *= 1.0 - 0.07 * smoothstep(0.55, 1.15, v);
             o = vec4(clamp(col, 0.0, 1.0), 1.0);
           }`,
        { tCover: { value: gfx.whiteTex }, uHasCover: { value: 0 }, uCovAsp: { value: 2.35 }, uSplitY: { value: 0.752 }, uM: new C.CONSTS.Nt() },
      );

      // Razor-sharp 4K native vector brand header for Beat 0 (replaces blurry JPEG-baked header text!)
      const ovCover = ctx.overlay();
      const covSealBg = new Qn({ x: 642, y: 40, w: 80, h: 80, color: "#201b17", radius: 16, order: 2 });
      const covSealTxt = ctx.text("食", {
        x: 682,
        y: 80,
        size: 50,
        font: "numBold",
        color: "#f6f2ea",
        align: "center",
        valign: "middle",
        raster: 2.2,
      });
      const covBrand = ctx.text("食米家 拌饭", {
        x: 744,
        y: 80,
        size: 72,
        font: "numBold",
        color: "#1e1915",
        valign: "middle",
        tracking: 0.02,
        raster: 2.2,
      });
      const covSub = ctx.text("拌饭小食堂  ·  加盟合作手册", {
        x: 960,
        y: 162,
        size: 38,
        font: "display",
        color: "#3a322c",
        align: "center",
        valign: "middle",
        tracking: 0.03,
        raster: 2.2,
      });
      const covCorp = ctx.text("湖南省食米家餐饮管理有限公司    加盟热线", {
        x: 862,
        y: 218,
        size: 24,
        font: "text",
        color: "#5e544c",
        align: "center",
        valign: "middle",
        raster: 2.2,
      });
      const covPhone = ctx.text("400-858-4678", {
        x: 1188,
        y: 218,
        size: 25,
        font: "monoMed",
        color: "#ca4f26",
        align: "center",
        valign: "middle",
        raster: 2.2,
      });
      ovCover.add(covSealBg, covSealTxt, covBrand, covSub, covCorp, covPhone);

      /* === Beat 1 & Early Beat 2: White PPT Agenda (identical spacing & alignment) === */
      const ovAgenda = ctx.overlay();
      const bgAgenda = new Qn({ color: "#ffffff", order: -10 });
      ovAgenda.add(bgAgenda);
      const footAgenda = Wf(ctx, ovAgenda);
      const tAgenda = ctx.text("Agenda", {
        x: 130,
        y: 150,
        size: 80,
        font: "arialBold",
        color: "#000000",
        valign: "middle",
      });
      const tBullets = AGENDA_ITEMS.map((label, idx) => {
        const blk = ctx.text("•   " + label, {
          x: 150,
          y: 330 + idx * 108,
          size: 46,
          font: "arial",
          color: "#262626",
          valign: "middle",
        });
        ovAgenda.add(blk);
        return blk;
      });
      const chart = createBoringChart();
      const qChart = new Qn({ tex: chart.tex, order: 3 });
      const qCursor = new Qn({ color: "#000000", order: 5 });
      ovAgenda.add(qChart, tAgenda, qCursor);

      const ovSel = ctx.overlay();
      const selBox = new ctx.SelectBox();
      ovSel.add(selBox);

      const wipePass = gfx.pass(
        Fe +
          `uniform sampler2D tA,tB; uniform float p; uniform int mode;
      float cov(vec2 uv){ float asp=uRes.x/uRes.y; vec2 q=vec2(uv.x*asp,uv.y); float w=2.2/uRes.y;
       if(mode==0){ vec2 n=vec2(10.,6.); vec2 c=floor(uv*n); vec2 f=fract(uv*n); float odd=mod(c.x+c.y,2.); float k=clamp(p*2.-odd,0.,1.); return step(f.x,k); }
       if(mode==1){ float d=dot(uv-.5,normalize(vec2(1.,.35)))+.68; return 1.-smoothstep(-.0015,.0015,d-p*1.36); }
       if(mode==2){ vec2 c=vec2(.72*asp,.62); float r=p*p*(3.-2.*p)*2.3; return 1.-smoothstep(-w,w,length(q-c)-r); }
       if(mode==3){ float s=fract(uv.y*9.); float k=clamp(p*1.6-uv.x*.6,0.,1.); return 1.-smoothstep(-.01,.01,abs(s-.5)*2.-(k*1.04-.02)); }
       if(mode==4){ float n=9.; float i=floor(uv.x*n); float k=clamp(p*1.7-i/n*.7,0.,1.); k=k*k*(3.-2.*k); float y=mod(i,2.)<.5?uv.y:1.-uv.y; return 1.-smoothstep(-.001,.001,y-k); }
       if(mode==8){ float d=uv.x+.05*sin(uv.y*9.+p*7.)+.03*sin(uv.y*23.-p*9.); return 1.-smoothstep(-.002,.002,d-(p*1.2-.1)); }
       return p; }
      void main(){ float k=cov(vUv); vec3 a=texture(tA,vUv).rgb,b=texture(tB,vUv).rgb; o=vec4(mix(a,b,k),1.); }`,
        { tA: null, tB: null, p: 0, mode: 0 },
      );

      /* === Final Hero Landing: Dimmed Real Store Interior Backdrop + Prominent Hotline === */
      const finalBgPass = gfx.pass(
        Fe +
          `uniform sampler2D tPhoto; uniform float uHasPhoto,uImgAsp,uP;
      void main(){
        vec2 uv=vUv; float asp=uRes.x/uRes.y;
        vec2 q=vec2((uv.x-.5)*asp, uv.y-.5);
        vec3 col=mix(vec3(.072,.064,.058), vec3(.108,.088,.075), smoothstep(-.7,.9,q.x*.6+q.y*.4));
        float glow=exp(-length(q-vec2(.44*asp, .18))*1.55);
        col+=vec3(.52,.20,.09)*glow*(.24+.04*sin(uTime*.8))*uP;
        if(uHasPhoto>.5){
          vec2 puv=vec2(uv.x, 1.-uv.y);
          float r=asp/max(uImgAsp,1e-4);
          if(r>1.) puv.y=(puv.y-.5)/r+.5; else puv.x=(puv.x-.5)*r+.5;
          puv=(puv-.5)/1.03+.5;
          vec3 ph=texture(tPhoto,clamp(puv,0.,1.)).rgb;
          // Clearly visible dimmed store interior across right/mid stage while keeping left readable
          float leftDim=smoothstep(-.05, .85, uv.x);
          col=mix(col, ph*mix(.26, .52, leftDim), .88*uP);
        }
        col*=1.-.18*smoothstep(.35,1.2,length(q));
        float gr=hash13(vec3(gl_FragCoord.xy,fract(uTime*7.3)*97.))-.5;
        col+=gr*.015;
        o=vec4(clamp(col,0.,1.),1.);
      }`,
        { tPhoto: null, uHasPhoto: 0, uImgAsp: 1.55, uP: 0 },
      );

      const ovFinal = ctx.overlay();
      const finalBar = new Qn({ x: 120, y: 266, w: 0, h: 4, color: "#c85328", order: 2 });
      const tFinalTitle = ctx.text("拌饭小食堂 ·\n加盟合作手册", {
        x: 120,
        y: 432,
        size: 112,
        font: "display",
        color: "#fbf6ec",
        valign: "middle",
        leading: 1.15,
        tracking: -0.02,
      });
      const tFinalCorp = ctx.text("湖南省食米家餐饮管理有限公司", {
        x: 124,
        y: 626,
        size: 28,
        font: "text",
        color: "#cfc8ba",
        valign: "middle",
      });
      const tFinalHotline = ctx.text("加盟热线 400-858-4678", {
        x: 122,
        y: 716,
        size: 56,
        font: "displayBold",
        color: "#ffcf94",
        valign: "middle",
        tracking: -0.01,
      });
      ovFinal.add(finalBar, tFinalTitle, tFinalCorp, tFinalHotline);

      const { versions, emberWipePass } = createRedesignVersions(ctx);

      const typeSlice = (str, t0, t, cps = 7.2) => str.slice(0, Math.max(0, Math.floor((t - t0) * cps)));
      let prevChars = -1;
      let fired = {};
      const cue = (key, cond, fn, s) => {
        if (cond && !fired[key] && s.dt > 0 && s.dir > 0) fn();
        fired[key] = cond;
      };

      let fromIdx = -1,
        toIdx = -1,
        wipeP = 0,
        wipeMode = 0;

      function headerTextAt(H) {
        if (H < 3.35) return "Agenda";
        if (H < 3.75) return "Agenda".slice(0, Math.max(0, 6 - Math.floor((H - 3.35) * 16))) || " ";
        if (H < 5.35) return typeSlice("诚邀品鉴，共探合作。", 3.82, H, 7.6) || " ";
        return "诚邀品鉴，共探合作。";
      }

      const CHART_X = 1054,
        CHART_Y = -126;

      return {
        async init() {
          const [pCover, pBibim, pMap3d, pBudae, pCorner, pInterior] = await Promise.all([
            loadPhoto("cover-pot-2k.jpg"),
            loadPhoto("handbook_shiguo_bibimbap.jpg"),
            loadPhoto("china-map-3d.jpg"),
            loadPhoto("dish-budae-pot.jpg"),
            loadPhoto("store-design-corner.jpg"),
            loadPhoto("store-design-interior.jpg"),
          ]);
          if (pCover) {
            coverPass.u.tCover.value = pCover.tex;
            coverPass.u.uHasCover.value = 1;
            coverPass.u.uCovAsp.value = pCover.aspect;
          }
          versions[0].setPhoto(pBibim);
          versions[1].setPhoto(pMap3d);
          versions[2].setPhoto(pBudae);
          versions[3].setPhoto(pCorner);
          if (pInterior) {
            finalBgPass.u.tPhoto.value = pInterior.tex;
            finalBgPass.u.uHasPhoto.value = 1;
            finalBgPass.u.uImgAsp.value = pInterior.aspect;
          }
          versions.forEach((v) => {
            v.update(0.8, 1.5, { t: 0 });
            v.render(rtA);
          });
        },
        enter() {
          fired = {};
          prevChars = -1;
        },
        page() {
          return "1";
        },
        update(s) {
          coverPass.u.uTime.value = s.t;
          coverPass.u.uM.value.set(s.mouse.x, s.mouse.y);
          // Sync top cream header boundary with view.y0 so vector brand header stays perfectly framed on BOTH 16:9 and 1.1:1!
          const headerBotPx = 266;
          const splitUvY = Ct(1 - (headerBotPx - view.y0) / Math.max(1, view.h), 0.58, 0.80);
          coverPass.u.uSplitY.value = splitUvY;
          // Ensure all 4K native vector cover header elements populate immediately on Frame 0 (before any resize)!
          covSealBg.alpha(1);
          covSealTxt.show(1);
          covBrand.show(1);
          covSub.show(1);
          covCorp.show(1);
          covPhone.show(1);
          bgAgenda.set(view.x0, view.y0, view.w, view.h);
          footAgenda.update();

          const H = s.at(2);
          const inB2 = s.p[2] > 0;

          const bulletIn = (idx) => bt.out2(s.k(1, 0.95 + idx * 0.42, 1.4 + idx * 0.42, bt.lin));
          const bulletGone = (idx) => H > 0.95 + idx * 0.14;
          tBullets.forEach((blk, idx) => {
            const p = bulletIn(idx);
            blk.x = K(-900, 150, p);
            blk.alpha = p > 0 && !(inB2 && bulletGone(idx)) ? 1 : 0;
            blk.animate();
            inB2 && cue("db" + idx, bulletGone(idx), () => ctx.sfx("delete", { gain: 0.72, pitch: 1 + idx * 0.04 }), s);
          });

          const bend = bt.io3(Te(2.22, 2.86, H)) * (inB2 ? 1 : 0);
          const chartFade = bt.out2(Te(2.84, 3.06, H)) * (inB2 ? 1 : 0);
          chart.draw(bend, chartFade);
          qChart.set(CHART_X, CHART_Y, chart.W, chart.H);
          qChart.alpha(s.k(1, 0.25, 0.45) * (inB2 && H > 3.08 ? 0 : 1));

          const headerTxt = inB2 ? headerTextAt(H) : "Agenda";
          if (headerTxt !== tAgenda.text) {
            if (headerTxt.length !== prevChars && s.dir > 0 && s.dt > 0) {
              const isDel = headerTxt.trim().length < Math.max(0, prevChars);
              ctx.sfx(isDel ? "delete" : "type", { gain: 0.85 });
            }
            prevChars = headerTxt.trim().length;
            tAgenda.set(headerTxt);
          }
          tAgenda.animate();

          const cursorOn = inB2 && H > 3.25 && H < VER_START - 0.05;
          qCursor
            .set(tAgenda.x + (tAgenda.text.trim() ? tAgenda.width : 0) + 6, 112, 4, 76)
            .alpha(cursorOn && (Math.sin(H * 10) > -0.35 || H < 5.35) ? 1 : 0);

          let boxRect = null;
          let boxVis = 0;
          let selColor = ctx.SELECT;
          let selGlow = 0;
          const titleBox = [106, 92, Math.max(180, tAgenda.width) + 48, 116];

          if (inB2 && H < 1.85) {
            boxRect = [126, 274, 530, 544];
            boxVis = Te(0.4, 0.68, H);
            if (H > 0.95) {
              const u = Te(0.95, 1.72, H);
              boxRect = [126, 274 + 544 * u, 530, 544 * (1 - u) + 2];
            }
          } else if (inB2 && H < 3.04) {
            const tipX = CHART_X + chart.tip[0];
            const tipY = CHART_Y + chart.tip[1];
            const j = bt.io3(Te(1.9, 2.22, H));
            boxRect = [K(1060, tipX - 34, j), K(245, tipY - 34, j), K(740, 68, j), K(540, 68, j)];
            boxVis = Te(1.85, 2.08, H) * (1 - Te(2.92, 3.04, H));
          } else if (inB2 && H < VER_START) {
            boxRect = titleBox;
            boxVis = Te(3.05, 3.28, H);
          }

          cue("sel1", inB2 && H > 0.4, () => ctx.sfx("select"), s);
          cue("sel2", inB2 && H > 1.85, () => ctx.sfx("select"), s);
          cue("bend", inB2 && H > 2.22, () => ctx.sfx("rise", { gain: 0.65 }), s);
          cue("delChart", inB2 && H > 2.95, () => ctx.sfx("delete", { gain: 0.7 }), s);
          cue("sel3", inB2 && H > 3.05, () => ctx.sfx("select"), s);

          fromIdx = -1;
          toIdx = -1;
          if (inB2 && H >= VER_START) {
            if (H < FINAL_START) {
              let idx = 0;
              while (idx < VER_STARTS.length - 1 && H >= VER_STARTS[idx + 1]) idx++;
              const u = H - VER_STARTS[idx];
              const wipeDur = idx === 1 ? 0.85 : Math.min(0.58, VER_DURS[idx] * 0.42);
              const J = Te(0, wipeDur, u);
              fromIdx = idx - 1;
              toIdx = idx;
              wipeP = bt.io3(J);
              wipeMode = idx === 1 ? 99 : [1, 99, 2, 4][idx];
              if (J >= 1) fromIdx = toIdx;

              for (const k of new Set([fromIdx, toIdx])) {
                if (k >= 0 && k < versions.length) {
                  versions[k].update(Math.max(0, H - VER_STARTS[k]), VER_DURS[k], s);
                }
              }

              const curVer = versions[idx];
              const prevRect = idx > 0 ? versions[idx - 1].rect() : titleBox;
              const spring = bt.outBack(Te(0, 0.34, u), 1.1);
              boxRect = curVer.rect().map((val, k) => K(prevRect[k], val, spring));
              const pulse = Math.sin(H * 7) * 3;
              boxRect = [boxRect[0] - pulse, boxRect[1] - pulse, boxRect[2] + pulse * 2, boxRect[3] + pulse * 2];
              boxVis = idx === versions.length - 1 ? 1 - Te(VER_DURS[idx] * 0.62, VER_DURS[idx] * 0.85, u) : 1;
              selColor = curVer.selColor;
              selGlow = idx === 2 ? 0.32 : 0;
            } else {
              const fU = H - FINAL_START;
              const finalWipeDur = 0.64;
              const J = Te(0, finalWipeDur, fU);
              fromIdx = J >= 1 ? 4 : 3;
              toIdx = 4;
              wipeP = bt.io3(J);
              wipeMode = 8;
              if (fromIdx === 3) versions[3].update(H - VER_STARTS[3], VER_DURS[3], s);
              boxVis = 0;
            }

            for (let j = 0; j < VER_STARTS.length; j++) {
              cue(
                "v" + j,
                H > VER_STARTS[j],
                () => {
                  ctx.sfx("select", { pitch: 1 + j * 0.08 });
                  ctx.sfx(j >= 2 ? "boom" : "pop", { gain: 0.5 + j * 0.05, pitch: 1 + j * 0.05 });
                },
                s,
              );
            }
            cue("end", H >= FINAL_START, () => ctx.sfx("shimmer"), s);
          }

          const fU = Math.max(0, H - FINAL_START);
          finalBgPass.u.uTime.value = s.t;
          finalBgPass.u.uP.value = bt.out3(Ct(fU / 0.8));
          if (inB2 && H >= FINAL_START) {
            finalBar.set(120, 266, 86 * bt.out3(Ct((fU - 0.14) / 0.55)), 4);
            finalBar.alpha(Ct((fU - 0.12) / 0.3));
            tFinalTitle.show(Ct((fU - 0.14) / 1.1), { style: "rise", by: "glyph", stagger: 0.5 });
            tFinalCorp.show(Ct((fU - 0.45) / 0.65), { style: "blur", by: "word" });
            tFinalHotline.show(Ct((fU - 0.58) / 0.72), { style: "rise", by: "word", stagger: 0.35 });
          } else {
            finalBar.alpha(0);
            tFinalTitle.show(0);
            tFinalCorp.show(0);
            tFinalHotline.show(0);
          }

          if (boxRect && inB2 && boxVis > 0.002) {
            const sc = H < VER_START && H > 0.4 ? bt.outBack(Ct(boxVis), 2) : 1;
            selBox
              .color(selColor)
              .glow(selGlow)
              .set(...boxRect)
              .alpha(Ct(boxVis * 3))
              .size(Math.max(0.05, sc))
              .knob(boxRect[2] > 160);
          } else {
            selBox.alpha(0);
          }
        },
        render(rt, s) {
          const drawScene = (idx, target) => {
            if (idx === 4) {
              finalBgPass.render(target);
              ovFinal.render(target);
            } else if (idx < 0) {
              ovAgenda.render(target);
            } else {
              versions[idx].render(target);
            }
          };

          if (s.p[2] > 0 && toIdx !== -1) {
            if (fromIdx === toIdx) {
              drawScene(toIdx, rt);
              ovSel.render(rt);
              return;
            }
            drawScene(fromIdx, rtA);
            drawScene(toIdx, rtB);
            if (wipeMode === 99) {
              emberWipePass.u.tA.value = rtA.texture;
              emberWipePass.u.tB.value = rtB.texture;
              emberWipePass.u.p.value = wipeP;
              emberWipePass.render(rt);
            } else {
              wipePass.u.tA.value = rtA.texture;
              wipePass.u.tB.value = rtB.texture;
              wipePass.u.p.value = wipeP;
              wipePass.u.mode.value = wipeMode;
              wipePass.render(rt);
            }
            ovSel.render(rt);
            return;
          }

          const q = s.k(1, 0, 1.05, bt.lin);
          if (q <= 0) {
            coverPass.render(rt);
            ovCover.render(rt);
            return;
          }
          if (q >= 1) {
            ovAgenda.render(rt);
            ovSel.render(rt);
            return;
          }
          coverPass.render(rtA);
          ovCover.render(rtA);
          ovAgenda.render(rtB);
          wipePass.u.tA.value = rtA.texture;
          wipePass.u.tB.value = rtB.texture;
          wipePass.u.p.value = q;
          wipePass.u.mode.value = 0;
          wipePass.render(rt);
        },
      };
    },
  };
})();
