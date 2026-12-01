/* Page 1 (office) — directly adapted from source-lbs/scenes/scene_office.pretty.js
   Matches references/office.png & PRODUCTION.md §4 第 1 页 */
(() => {
  const C = window.P01_CORE;
  const { K, Ct, Te, bt, Fe, Bn, Do, Ln, Qn, Wf, loadPhoto, CONSTS } = C;
  const { Hn, ie, F, Nt, Mn, NoCS, He } = CONSTS;

  /* Exact 5 agenda items specified in PRODUCTION.md §4 第 1 页 */
  const AGENDA_ITEMS = [
    "五个理由",
    "产品与菜单",
    "门店与支持",
    "费用与测算",
    "常见问题",
  ];

  /* Beat 2 redesign schedule:
     0.00 - 6.00s : Select bullets -> delete one-by-one -> bend & clear boring chart -> select title -> backspace -> type "先把这页改对。"
     6.00 - 12.60s: 4 distinct editorial redesigns (with LBS wipe shader + blue/white SelectBox morphing + audio escalation)
     12.60 - 17.60s: Wipe into final hero landing "拌饭小食堂 · 加盟合作手册" with LBS rise entrance */
  const VER_START = 6.0;
  const VER_DURS = [1.55, 1.60, 1.70, 1.75];
  const VER_STARTS = VER_DURS.reduce((acc, d, i) => {
    acc.push(i === 0 ? VER_START : acc[i - 1] + VER_DURS[i - 1]);
    return acc;
  }, []);
  const FINAL_START = VER_STARTS[VER_STARTS.length - 1] + VER_DURS[VER_DURS.length - 1]; // 12.60s
  const TOTAL_B2_DUR = FINAL_START + 4.4; // 17.0s

  /* Boring default Excel chart matching references/office.png:
     Clean white background, NO dark gridlines, plain #3f6fb5 straight line, "系列 1" legend.
     Includes generous vertical headroom (HEADROOM = 360px) so Beat 2 can pull the tip upward out of the plot area! */
  function createBoringChart() {
    const W = 760,
      H = 920,
      HEAD = 360; // chart plot sits in y = [HEAD .. H] = [360 .. 920]
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const tex = new Hn(canvas);
    tex.colorSpace = NoCS;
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

      /* Subtle clean chart title (matching "AI Progress (Projected)" in office.png) */
      ctx.fillStyle = "#262626";
      ctx.font = Ln("arial", 28);
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillText("门店规模趋势（示意）", 405, HEAD + 58);

      /* Plot region matches references/office.png proportions:
         x: 92..710, y: HEAD+105 .. HEAD+440 */
      const gx0 = 96,
        gx1 = 708,
        gy0 = HEAD + 108,
        gy1 = HEAD + 438;

      /* Y-axis labels only (clean white plot area just like office.png!) */
      ctx.fillStyle = "#595959";
      ctx.font = Ln("arial", 19);
      ctx.textAlign = "right";
      const yTicks = [0, 10, 20, 30, 40, 50];
      for (let i = 0; i < yTicks.length; i++) {
        const y = K(gy1, gy0, i / (yTicks.length - 1));
        ctx.fillText(String(yTicks[i]), gx0 - 16, y + 6);
      }

      /* X-axis labels along bottom (only real handbook years 2024-2026) */
      const xLabels = ["2024", "2024.06", "2025", "2025.10", "2026", "2026.09"];
      ctx.textAlign = "center";
      xLabels.forEach((lbl, idx) => {
        const x = K(gx0 + 16, gx1 - 12, idx / (xLabels.length - 1));
        ctx.fillText(lbl, x, gy1 + 32);
      });

      /* Classic Office blue (#3f6fb5) straight line -> pulls sharply upward into headroom when bent! */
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

      /* Bottom legend: — 系列 1 (matching "— Series 1" in office.png) */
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

  /* 4 genuinely distinct, Shimijia-native editorial redesigns
     (does NOT copy the original 10 English versions; uses real handbook copy & real handbook photography) */
  function createRedesignVersions(ctx) {
    const { gfx, view } = ctx;

    /* --- Version 0: Warm Rice-Paper Editorial (#f4efe3 + giant terracotta circle + huge light CN type) --- */
    const v0BgPass = gfx.pass(
      Fe +
        `uniform float uP;
      void main(){
        vec2 uv=vUv; float asp=uRes.x/uRes.y;
        vec2 q=vec2((uv.x-.5)*asp, uv.y-.5);
        // Warm paper stock with subtle organic fiber & warm edge shading
        float fiber=vnoise(uv*vec2(190.,120.))*.5+vnoise(uv*vec2(46.,34.))*.5;
        vec3 paper=vec3(.957,.937,.890)*(0.975+0.032*fiber);
        paper*=1.-0.07*smoothstep(.25,1.1,length(q));
        // Tactile terracotta-orange editorial sun/bowl disc popping in on right
        vec2 c=vec2(.35*asp, .02);
        float r=0.31*uP;
        float d=length(q-c)-r;
        float aa=1.8/uRes.y;
        float disc=1.-smoothstep(-aa,aa,d);
        float micro=vnoise(uv*vec2(420.,240.))*.5+vnoise(uv*vec2(140.,90.))*.5;
        vec3 terra=vec3(.784,.325,.157)*(0.975+0.042*micro);
        // Subtle soft shadow under disc
        float sh=exp(-max(d,0.)*18.)*.06*uP;
        vec3 col=mix(paper-sh, terra, disc);
        // Subtle fine registration crosshair in upper-right corner
        vec2 cr=q-vec2(.44*asp, .42);
        float cross=max(
          (1.-smoothstep(0.,aa*1.2,abs(cr.x)))*step(abs(cr.y),.014),
          (1.-smoothstep(0.,aa*1.2,abs(cr.y)))*step(abs(cr.x),.014)
        );
        col=mix(col, vec3(.12,.11,.10), cross*.28);
        o=vec4(col,1.);
      }`,
      { uP: 0 },
    );
    const v0Ov = ctx.overlay();
    const v0Title = ctx.text("一碗热饭，\n刚刚好。", {
      x: 120,
      y: 475,
      size: 124,
      font: "display",
      color: "#151412",
      valign: "middle",
      leading: 1.14,
      tracking: -0.02,
    });
    const v0Sub = ctx.text("拌饭 · 热锅 · 小食", {
      x: 126,
      y: 702,
      size: 32,
      font: "text",
      color: "#6b6154",
      valign: "middle",
    });
    v0Ov.add(v0Title, v0Sub);

    const boxOf = (blk, px = 26, py = 18) => [
      blk.x + blk.box.x - px,
      blk.y + blk.box.y - py,
      blk.box.w + px * 2,
      blk.box.h + py * 2,
    ];

    const ver0 = {
      hudColor: "#151412",
      selColor: ctx.SELECT,
      rect: () => boxOf(v0Title, 28, 18),
      update(u) {
        v0BgPass.u.uP.value = bt.outBack(Ct(u / 0.58), 1.35);
        v0Title.show(Ct(u / 0.72), { style: "rise", by: "glyph", stagger: 0.45 });
        v0Sub.show(Ct((u - 0.16) / 0.55), { style: "blur", by: "word" });
      },
      render(rt) {
        v0BgPass.render(rt);
        v0Ov.render(rt);
      },
    };

    /* --- Version 1: Bold Terracotta-Orange Brand Poster (#c44b22 + architectural hairline grid + 40 家品牌门店) --- */
    const v1BgPass = gfx.pass(
      Fe +
        `uniform float uP;
      void main(){
        vec2 uv=vUv; float asp=uRes.x/uRes.y;
        // Rich terracotta gradient with subtle warm spotlight
        vec3 base=mix(vec3(.69,.24,.10), vec3(.83,.34,.15), smoothstep(0.,1.,uv.y*.65+uv.x*.35));
        float g=vnoise(uv*vec2(260.,150.))*.035;
        base+=g-.017;
        // Delicate architectural editorial grid
        vec2 gp=fract(uv*vec2(8.,4.5));
        float lx=1.-smoothstep(0.,1.4/uRes.x,min(gp.x,1.-gp.x));
        float ly=1.-smoothstep(0.,1.4/uRes.y,min(gp.y,1.-gp.y));
        base=mix(base, vec3(1.,.96,.92), max(lx,ly)*.075*uP);
        // Subtle vignette
        vec2 d=uv-.5;
        base*=1.-.18*dot(d,d)*2.2;
        o=vec4(base,1.);
      }`,
      { uP: 0 },
    );
    const v1Ov = ctx.overlay();
    const v1Title = ctx.text("40 家品牌门店", {
      x: 120,
      y: 470,
      size: 134,
      font: "display",
      color: "#fff7ee",
      valign: "middle",
      leading: 1.12,
      tracking: -0.02,
    });
    const v1Sub = ctx.text("湖南 · 湖北多城在跑", {
      x: 126,
      y: 618,
      size: 36,
      font: "text",
      color: "#f6dac9",
      valign: "middle",
    });
    v1Ov.add(v1Title, v1Sub);

    const ver1 = {
      hudColor: "#fff7ee",
      selColor: "#ffffff",
      rect: () => boxOf(v1Title, 28, 18),
      update(u) {
        v1BgPass.u.uP.value = Ct(u / 0.5);
        v1Title.show(Ct(u / 0.68), { style: "rise", by: "glyph", stagger: 0.45 });
        v1Sub.show(Ct((u - 0.16) / 0.55), { style: "blur", by: "word" });
      },
      render(rt) {
        v1BgPass.render(rt);
        v1Ov.render(rt);
      },
    };

    /* --- Version 2: Full-Bleed Real Dish Photo Editorial (dish-budae-pot.jpg from handbook PDF, zero promo stickers!) --- */
    const v2Ov = ctx.overlay();
    const v2Bg = new Qn({ color: "#151210", order: -10 });
    const v2Photo = new Qn({ x: 0, y: 0, w: 1920, h: 1080, color: "#151210", order: -5, cover: !0, scrim: 0.78 });
    const v2Title = ctx.text("以拌饭为核心的\n休闲快餐品牌", {
      x: 120,
      y: 485,
      size: 104,
      font: "display",
      color: "#fbf6ec",
      valign: "middle",
      leading: 1.15,
      tracking: -0.02,
    });
    const v2Sub = ctx.text("拌饭 · 热锅 · 小食", {
      x: 126,
      y: 676,
      size: 32,
      font: "text",
      color: "#e6dcd0",
      valign: "middle",
    });
    v2Ov.add(v2Bg, v2Photo, v2Title, v2Sub);

    const ver2 = {
      hudColor: "#fbf6ec",
      selColor: ctx.SELECT,
      rect: () => boxOf(v2Title, 26, 18),
      setPhoto(info) {
        if (info) v2Photo.tex(info.tex, info.aspect);
      },
      update(u, dur) {
        v2Bg.set(view.x0, view.y0, view.w, view.h);
        v2Photo.set(view.x0, view.y0, view.w, view.h);
        const k = Ct(u / Math.max(0.2, dur));
        v2Photo.zoom(K(1.09, 1.02, bt.out2(k)), K(-0.025, -0.01, bt.out2(k)), 0);
        v2Title.show(Ct(u / 0.72), { style: "rise", by: "glyph", stagger: 0.48 });
        v2Sub.show(Ct((u - 0.18) / 0.55), { style: "blur", by: "word" });
      },
      render(rt) {
        v2Ov.render(rt);
      },
    };

    /* --- Version 3: Warm Architectural Storefront Split (store-design-corner.jpg + SourceHanSerif editorial) --- */
    const v3BgPass = gfx.pass(
      Bn +
        `void main(){
        vec2 uv=vUv;
        vec3 base=mix(vec3(.078,.070,.064), vec3(.112,.096,.085), smoothstep(0.,1.,uv.x*.7+uv.y*.3));
        float n=hash13(vec3(gl_FragCoord.xy,fract(uTime*7.)*53.))-.5;
        base+=n*.016;
        o=vec4(base,1.);
      }`,
      {},
    );
    const v3Ov = ctx.overlay();
    const v3Photo = new Qn({ x: 820, y: 170, w: 990, h: 720, color: "#221d19", order: -2, cover: !0, radius: 6, scrim: 0.04 });
    const v3Title = ctx.text("温暖鲜明，\n一眼食米家。", {
      x: 112,
      y: 472,
      size: 92,
      font: "serif",
      color: "#fbf6ec",
      valign: "middle",
      leading: 1.18,
      tracking: -0.01,
    });
    const v3Sub = ctx.text("陶土橙门头 · 米白空间 · 木色桌椅", {
      x: 116,
      y: 656,
      size: 28,
      font: "text",
      color: "#bfb6a8",
      valign: "middle",
    });
    v3Ov.add(v3Photo, v3Title, v3Sub);

    const ver3 = {
      hudColor: "#e9e1d2",
      selColor: ctx.SELECT,
      rect: () => [820, 170, 990, 720],
      setPhoto(info) {
        if (info) v3Photo.tex(info.tex, info.aspect);
      },
      update(u, dur, s) {
        v3BgPass.u.uTime.value = s ? s.t : 0;
        const k = Ct(u / Math.max(0.2, dur));
        v3Photo.set(820, 170, 990, 720);
        v3Photo.zoom(K(1.06, 1.0, bt.out2(k)), -0.055, 0);
        v3Title.show(Ct(u / 0.72), { style: "rise", by: "glyph", stagger: 0.45 });
        v3Sub.show(Ct((u - 0.18) / 0.55), { style: "blur", by: "word" });
      },
      render(rt) {
        v3BgPass.render(rt);
        v3Ov.render(rt);
      },
    };

    return [ver0, ver1, ver2, ver3];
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
        return ["#151412", "#fff7ee", "#fbf6ec", "#e9e1d2"][idx] || "#e9e1d2";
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
      "第 1 拍：先出一页看起来完全普通的白底招商 PPT 封面，保持平淡节奏，点一下进入目录。",
      "第 2 拍：经典方块擦除切到普通目录页与平平无奇的折线图。再点一下，不要再操作，让页面自己改版。",
      "第 3 拍：蓝色选中框自动介入——删掉目录、拉弯图表、打字「先把这页改对。」、连续 4 个设计版本演化，最终落定大字主视觉。",
    ],
    create(ctx) {
      const { gfx, view } = ctx;
      const rtA = gfx.target({});
      const rtB = gfx.target({});

      /* === Beat 0: Ordinary White PPT Cover === */
      const ovCover = ctx.overlay();
      const bgCover = new Qn({ color: "#ffffff", order: -10 });
      ovCover.add(bgCover);
      const footCover = Wf(ctx, ovCover);
      const tCoverMain = ctx.text("拌饭小食堂 · 加盟合作手册", {
        x: 960,
        y: 450,
        size: 86,
        font: "arial",
        color: "#000000",
        align: "center",
        valign: "middle",
      });
      const tCoverSub = ctx.text("湖南省食米家餐饮管理有限公司", {
        x: 960,
        y: 586,
        size: 40,
        font: "arial",
        color: "#7f7f7f",
        align: "center",
        valign: "middle",
      });
      ovCover.add(tCoverMain, tCoverSub);

      /* === Beat 1 & Early Beat 2: Ordinary White PPT Agenda (matches references/office.png) === */
      const ovAgenda = ctx.overlay();
      const bgAgenda = new Qn({ color: "#ffffff", order: -10 });
      ovAgenda.add(bgAgenda);
      const footAgenda = Wf(ctx, ovAgenda);
      const tAgenda = ctx.text("目录", {
        x: 130,
        y: 150,
        size: 80,
        font: "arial",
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

      /* === SelectBox Overlay (#2b5cff LBS signature) === */
      const ovSel = ctx.overlay();
      const selBox = new ctx.SelectBox();
      ovSel.add(selBox);

      /* === Exact 9-mode wipe shader from source-lbs/scenes/scene_office.pretty.js === */
      const wipePass = gfx.pass(
        Fe +
          `uniform sampler2D tA,tB; uniform float p; uniform int mode;
      float cov(vec2 uv){ float asp=uRes.x/uRes.y; vec2 q=vec2(uv.x*asp,uv.y); float w=2.2/uRes.y;
       if(mode==0){ vec2 n=vec2(10.,6.); vec2 c=floor(uv*n); vec2 f=fract(uv*n); float odd=mod(c.x+c.y,2.); float k=clamp(p*2.-odd,0.,1.); return step(f.x,k); }
       if(mode==1){ float d=dot(uv-.5,normalize(vec2(1.,.35)))+.68; return 1.-smoothstep(-.0015,.0015,d-p*1.36); }
       if(mode==2){ vec2 c=vec2(.72*asp,.62); float r=p*p*(3.-2.*p)*2.3; return 1.-smoothstep(-w,w,length(q-c)-r); }
       if(mode==3){ float s=fract(uv.y*9.); float k=clamp(p*1.6-uv.x*.6,0.,1.); return 1.-smoothstep(-.01,.01,abs(s-.5)*2.-(k*1.04-.02)); }
       if(mode==4){ float n=9.; float i=floor(uv.x*n); float k=clamp(p*1.7-i/n*.7,0.,1.); k=k*k*(3.-2.*k); float y=mod(i,2.)<.5?uv.y:1.-uv.y; return 1.-smoothstep(-.001,.001,y-k); }
       if(mode==5){ vec2 c=floor(uv*vec2(32.,18.)); float d=length((c/vec2(32.,18.)-.5)*vec2(asp,1.)); return step(d+.25*hash12(c),p*1.45-.1); }
       if(mode==6){ float a=atan(uv.y-.5,(uv.x-.5)*asp)/6.28318+.5; float k=fract(a*5.+p*.4); return 1.-smoothstep(-.01,.01,k-p*1.02); }
       if(mode==7){ float s=sin(length(q-vec2(.5*asp,.5))*16.-p*6.)*.10*(1.-p); return 1.-smoothstep(-w,w,length(q-vec2(.5*asp,.5))+s-p*1.15); }
       if(mode==8){ float d=uv.x+.05*sin(uv.y*9.+p*7.)+.03*sin(uv.y*23.-p*9.); return 1.-smoothstep(-.002,.002,d-(p*1.2-.1)); }
       return p; }
      void main(){ float k=cov(vUv); vec3 a=texture(tA,vUv).rgb,b=texture(tB,vUv).rgb; o=vec4(mix(a,b,k),1.); }`,
        { tA: null, tB: null, p: 0, mode: 0 },
      );

      /* === Final Hero Settlement: Warm obsidian atmospheric shader + subtle soft real interior warmth + 2-layer LBS typography === */
      const finalBgPass = gfx.pass(
        Fe +
          `uniform sampler2D tPhoto; uniform float uHasPhoto,uImgAsp,uP;
      void main(){
        vec2 uv=vUv; float asp=uRes.x/uRes.y;
        vec2 q=vec2((uv.x-.5)*asp, uv.y-.5);
        // Deep warm espresso-obsidian canvas
        vec3 col=mix(vec3(.062,.058,.055), vec3(.098,.082,.072), smoothstep(-.7,.9,q.x*.6+q.y*.4));
        // Subtle warm terracotta atmospheric light bloom from right-upper distance
        float glow=exp(-length(q-vec2(.44*asp, .18))*1.55);
        col+=vec3(.52,.20,.09)*glow*(.24+.04*sin(uTime*.8))*uP;
        // Whisper-quiet soft depth hint of real store interior on right edge (keeps real material presence, never distracts from hero type)
        if(uHasPhoto>.5){
          /* flipY=false texture in fullscreen pass: invert Y so upright dining interior renders right-side up */
          vec2 puv=vec2(uv.x, 1.-uv.y);
          float r=asp/max(uImgAsp,1e-4);
          if(r>1.) puv.y=(puv.y-.5)/r+.5; else puv.x=(puv.x-.5)*r+.5;
          puv=(puv-.5)/1.05+.5;
          vec3 ph=texture(tPhoto,clamp(puv,0.,1.)).rgb;
          float mask=smoothstep(.28,1.0,uv.x)*(1.-smoothstep(.65,1.15,length(q-vec2(.35*asp,0.))));
          col=mix(col, ph*.22+vec3(.04,.028,.020), mask*.36*uP);
        }
        // Subtle vignette & fine LBS film grain
        col*=1.-.18*smoothstep(.25,1.15,length(q));
        float gr=hash13(vec3(gl_FragCoord.xy,fract(uTime*7.3)*97.))-.5;
        col+=gr*.018;
        o=vec4(clamp(col,0.,1.),1.);
      }`,
        { tPhoto: null, uHasPhoto: 0, uImgAsp: 1.55, uP: 0 },
      );

      const ovFinal = ctx.overlay();
      const finalBar = new Qn({ x: 120, y: 318, w: 0, h: 3, color: "#c85328", order: 2 });
      const tFinalTitle = ctx.text("拌饭小食堂 ·\n加盟合作手册", {
        x: 120,
        y: 486,
        size: 116,
        font: "display",
        color: "#fbf6ec",
        valign: "middle",
        leading: 1.15,
        tracking: -0.02,
      });
      const tFinalSub = ctx.text("湖南省食米家餐饮管理有限公司  ·  加盟热线 400-858-4678", {
        x: 124,
        y: 676,
        size: 30,
        font: "text",
        color: "#cfc8ba",
        valign: "middle",
      });
      ovFinal.add(finalBar, tFinalTitle, tFinalSub);

      const versions = createRedesignVersions(ctx);

      const typeSlice = (str, t0, t, cps = 6.5) => str.slice(0, Math.max(0, Math.floor((t - t0) * cps)));
      let prevChars = -1;
      let fired = {};
      const cue = (key, cond, fn, s) => {
        if (cond && !fired[key] && s.dt > 0 && s.dir > 0) fn();
        fired[key] = cond;
      };

      /* Scene index mapping: -1 = boring agenda, 0..3 = 4 redesign versions, 4 = final hero settlement */
      let fromIdx = -1,
        toIdx = -1,
        wipeP = 0,
        wipeMode = 0;

      function headerTextAt(H) {
        if (H < 3.35) return "目录";
        if (H < 3.72) return "目录".slice(0, Math.max(0, 2 - Math.floor((H - 3.35) * 6))) || " ";
        if (H < 5.05) return typeSlice("先把这页改对。", 3.82, H, 6.2) || " ";
        return "先把这页改对。";
      }

      const CHART_X = 1054,
        CHART_Y = -126;

      return {
        async init() {
          const [pDish, pCorner, pInterior] = await Promise.all([
            loadPhoto("dish-budae-pot.jpg"),
            loadPhoto("store-design-corner.jpg"),
            loadPhoto("store-design-interior.jpg"),
          ]);
          versions[2].setPhoto(pDish);
          versions[3].setPhoto(pCorner);
          if (pInterior) {
            finalBgPass.u.tPhoto.value = pInterior.tex;
            finalBgPass.u.uHasPhoto.value = 1;
            finalBgPass.u.uImgAsp.value = pInterior.aspect;
          }
          /* Pre-warm redesign shaders */
          versions.forEach((v) => {
            v.update(0.6, 1.5, { t: 0 });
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
          bgCover.set(view.x0, view.y0, view.w, view.h);
          bgAgenda.set(view.x0, view.y0, view.w, view.h);
          footCover.update();
          footAgenda.update();
          tCoverMain.animate();
          tCoverSub.animate();

          const H = s.at(2);
          const inB2 = s.p[2] > 0;

          /* Beat 1 bullet slide-in, Beat 2 top-to-bottom deletion */
          const bulletIn = (idx) => bt.out2(s.k(1, 1.15 + idx * 0.5, 1.6 + idx * 0.5, bt.lin));
          const bulletGone = (idx) => H > 0.95 + idx * 0.14;
          tBullets.forEach((blk, idx) => {
            const p = bulletIn(idx);
            blk.x = K(-900, 150, p);
            blk.alpha = p > 0 && !(inB2 && bulletGone(idx)) ? 1 : 0;
            blk.animate();
            inB2 && cue("db" + idx, bulletGone(idx), () => ctx.sfx("delete", { gain: 0.72, pitch: 1 + idx * 0.04 }), s);
          });

          /* Boring chart bend upward & clear */
          const bend = bt.io3(Te(2.22, 2.86, H)) * (inB2 ? 1 : 0);
          const chartFade = bt.out2(Te(2.84, 3.06, H)) * (inB2 ? 1 : 0);
          chart.draw(bend, chartFade);
          qChart.set(CHART_X, CHART_Y, chart.W, chart.H);
          qChart.alpha(s.k(1, 0.25, 0.45) * (inB2 && H > 3.08 ? 0 : 1));

          /* Title backspace "目录" -> typewriter "先把这页改对。" */
          const headerTxt = inB2 ? headerTextAt(H) : "目录";
          if (headerTxt !== tAgenda.text) {
            if (headerTxt.length !== prevChars && s.dir > 0 && s.dt > 0) {
              const isDel = headerTxt.trim().length < Math.max(0, prevChars);
              ctx.sfx(isDel ? "delete" : "type", { gain: 0.85 });
            }
            prevChars = headerTxt.trim().length;
            tAgenda.set(headerTxt);
          }
          tAgenda.animate();

          /* Blinking black typewriter cursor */
          const cursorOn = inB2 && H > 3.25 && H < VER_START - 0.05;
          qCursor
            .set(tAgenda.x + (tAgenda.text.trim() ? tAgenda.width : 0) + 6, 112, 4, 76)
            .alpha(cursorOn && (Math.sin(H * 10) > -0.35 || H < 5.05) ? 1 : 0);

          /* Blue SelectBox choreography during Phase A & B (matches scene_office.pretty.js) */
          let boxRect = null;
          let boxVis = 0;
          let selColor = ctx.SELECT;
          let selGlow = 0;
          const titleBox = [106, 92, Math.max(180, tAgenda.width) + 48, 116];

          if (inB2 && H < 1.85) {
            boxRect = [126, 274, 390, 544];
            boxVis = Te(0.4, 0.68, H);
            if (H > 0.95) {
              const u = Te(0.95, 1.72, H);
              boxRect = [126, 274 + 544 * u, 390, 544 * (1 - u) + 2];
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

          /* Phase C & D: 4 redesign versions + final hero wipe & rise settlement */
          fromIdx = -1;
          toIdx = -1;
          if (inB2 && H >= VER_START) {
            if (H < FINAL_START) {
              let idx = 0;
              while (idx < VER_STARTS.length - 1 && H >= VER_STARTS[idx + 1]) idx++;
              const u = H - VER_STARTS[idx];
              const wipeDur = Math.min(0.58, VER_DURS[idx] * 0.42);
              const J = Te(0, wipeDur, u);
              fromIdx = idx - 1;
              toIdx = idx;
              wipeP = bt.io3(J);
              wipeMode = [1, 3, 2, 4][idx];
              if (J >= 1) fromIdx = toIdx;

              for (const k of new Set([fromIdx, toIdx])) {
                if (k >= 0 && k < versions.length) {
                  versions[k].update(Math.max(0, H - VER_STARTS[k]), VER_DURS[k], s);
                }
              }

              /* SelectBox springs smoothly from previous version rect to current version rect */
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
              /* Smooth organic wave wipe (mode 8) from version 3 -> final hero settlement */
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

            /* Version sound cues (exact LBS select + pop/boom escalation + office pluck bed) */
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

          /* Final Hero animation (LBS rise with clip=1 + blur subtitle) */
          const fU = Math.max(0, H - FINAL_START);
          finalBgPass.u.uTime.value = s.t;
          finalBgPass.u.uP.value = bt.out3(Ct(fU / 0.9));
          if (inB2 && H >= FINAL_START) {
            finalBar.set(120, 318, 72 * bt.out3(Ct((fU - 0.14) / 0.55)), 3);
            finalBar.alpha(Ct((fU - 0.12) / 0.3));
            tFinalTitle.show(Ct((fU - 0.14) / 1.15), { style: "rise", by: "glyph", stagger: 0.5 });
            tFinalSub.show(Ct((fU - 0.52) / 0.72), { style: "blur", by: "word", stagger: 0.42 });
          } else {
            finalBar.alpha(0);
            tFinalTitle.show(0);
            tFinalSub.show(0);
          }

          /* Apply SelectBox transform */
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
            wipePass.u.tA.value = rtA.texture;
            wipePass.u.tB.value = rtB.texture;
            wipePass.u.p.value = wipeP;
            wipePass.u.mode.value = wipeMode;
            wipePass.render(rt);
            ovSel.render(rt);
            return;
          }

          /* Beat 0 -> Beat 1 classic PowerPoint checkerboard wipe (mode 0) */
          const q = s.k(1, 0, 1.05, bt.lin);
          if (q <= 0) {
            ovCover.render(rt);
            return;
          }
          if (q >= 1) {
            ovAgenda.render(rt);
            ovSel.render(rt);
            return;
          }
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
