(() => {
  const C = window.LBS_CORE;
  const { K, Ct, Te, kt, bt, ze, Si, Fe, y3, Ln } = C;
  const {
    Qt,
    $t,
    ae,
    ni,
    Zt,
    ge,
    Nt,
    F,
    ie,
    ne,
    qe,
    Cn,
    de,
    Jn,
    Hn,
    Ci,
    Ye,
    Mi,
    Oe,
    Ue,
    Hi,
    Kn,
    re,
    Ie,
    pe,
    je,
    oe,
    lo,
    He,
    Je,
    Pn,
    an,
    $e,
  } = C.CONSTS;
  const THREE = C.THREE;

  const STEPS = [
    { n: "1", title: "了解品牌", desc: "沟通意向城市、经营经验、预算与投入时间" },
    { n: "2", title: "到店体验", desc: "了解产品、服务与门店场景，明确后续关注问题" },
    { n: "3", title: "评估方案", desc: "结合铺位条件，沟通选址、开店投入与人员安排" },
    { n: "4", title: "披露与签约", desc: "订立合同至少 30 日前书面披露，核对费用权责" },
    { n: "5", title: "筹建与培训", desc: "推进装修、设备就位、10 天带训与开业筹备" },
    { n: "6", title: "开业与经营", desc: "落实出品与日常管理，衔接总部驻店与巡店支持" },
  ];

  // Exact RoundedBoxGeometry from source-lbs
  function buildRoundedBox(w, h, d, segs, rad) {
    const seg = segs * 2 + 1;
    const r = Math.min(w / 2, h / 2, d / 2, rad);
    const g0 = new Mi(1, 1, 1, seg, seg, seg);
    const g = g0.toNonIndexed();
    g0.dispose();
    const pos = g.attributes.position.array;
    const norm = g.attributes.normal.array;
    const uv = g.attributes.uv.array;
    const half = new F(w, h, d).divideScalar(2).subScalar(r);
    const p = new F(),
      n = new F(),
      ref = new F(),
      tmp = new F();
    const faceLen = pos.length / 6;
    const snap = 0.5 / seg;
    const cornerUv = (rf, nv, a1, a2, rr, len) => {
      const arc = (Math.PI * rr) / 2;
      const flat = Math.max(len - 2 * rr, 0);
      tmp.copy(nv);
      tmp[a2] = 0;
      tmp.normalize();
      const c = (0.5 * arc) / (arc + flat);
      const u = 1 - tmp.angleTo(rf) / (Math.PI / 4);
      return Math.sign(tmp[a1]) === 1 ? u * c : flat / (arc + flat) + c + c * (1 - u);
    };
    for (let m = 0, u = 0; m < pos.length; m += 3, u += 2) {
      p.fromArray(pos, m);
      n.copy(p);
      n.x -= Math.sign(n.x) * snap;
      n.y -= Math.sign(n.y) * snap;
      n.z -= Math.sign(n.z) * snap;
      n.normalize();
      pos[m] = half.x * Math.sign(p.x) + n.x * r;
      pos[m + 1] = half.y * Math.sign(p.y) + n.y * r;
      pos[m + 2] = half.z * Math.sign(p.z) + n.z * r;
      norm[m] = n.x;
      norm[m + 1] = n.y;
      norm[m + 2] = n.z;
      const f = Math.floor(m / faceLen);
      if (f === 0) {
        ref.set(1, 0, 0);
        uv[u] = cornerUv(ref, n, "z", "y", r, d);
        uv[u + 1] = 1 - cornerUv(ref, n, "y", "z", r, h);
      } else if (f === 1) {
        ref.set(-1, 0, 0);
        uv[u] = 1 - cornerUv(ref, n, "z", "y", r, d);
        uv[u + 1] = 1 - cornerUv(ref, n, "y", "z", r, h);
      } else if (f === 2) {
        ref.set(0, 1, 0);
        uv[u] = 1 - cornerUv(ref, n, "x", "z", r, w);
        uv[u + 1] = cornerUv(ref, n, "z", "x", r, d);
      } else if (f === 3) {
        ref.set(0, -1, 0);
        uv[u] = 1 - cornerUv(ref, n, "x", "z", r, w);
        uv[u + 1] = 1 - cornerUv(ref, n, "z", "x", r, d);
      } else if (f === 4) {
        ref.set(0, 0, 1);
        uv[u] = 1 - cornerUv(ref, n, "x", "y", r, w);
        uv[u + 1] = 1 - cornerUv(ref, n, "y", "x", r, h);
      } else {
        ref.set(0, 0, -1);
        uv[u] = cornerUv(ref, n, "x", "y", r, w);
        uv[u + 1] = 1 - cornerUv(ref, n, "y", "x", r, h);
      }
    }
    return g;
  }

  // Merge array of non-indexed BufferGeometries with position/normal/col
  function mergeGeos(list) {
    let total = 0;
    for (const g of list) total += g.attributes.position.count;
    const pos = new Float32Array(total * 3);
    const norm = new Float32Array(total * 3);
    const col = new Float32Array(total * 3);
    let off = 0;
    for (const g of list) {
      const c = g.attributes.position.count;
      pos.set(g.attributes.position.array, off * 3);
      norm.set(g.attributes.normal.array, off * 3);
      col.set(g.attributes.col.array, off * 3);
      off += c;
      g.dispose();
    }
    const out = new Qt();
    out.setAttribute("position", new $t(pos, 3));
    out.setAttribute("normal", new $t(norm, 3));
    out.setAttribute("col", new $t(col, 3));
    return out;
  }

  // Exact original LBS 1.5x domino math & zero-interpenetration rigid-body tangent recursion!
  const As = 6;
  const lh = Math.log(1.5);
  const jA = 0.01;
  const ch = 1 / 8;
  const y5 = 0.5;
  const T0 = 9 / 16;
  const uh = 1.375;
  const $A = Math.asin(y5); // exact contact angle = 30 deg
  const b5 = (k) => jA * Math.pow(1.5, k);
  const w5 = 1.5 * ch;
  const ZA = w5 + y5;
  // Exact tangent contact recursion: domino s rests cleanly on domino s+1's back face with ZERO interpenetration!
  const JA = (a) => a + Math.asin(Math.max(-1, Math.min(1, ZA * Math.cos(a) - w5)));
  const QA = (u) => 0.32 * u + 0.68 * Math.pow(u, 2.3);

  function solveDominoAngles(u, tailAng, out) {
    for (let s = 0; s < As; s++) out[s] = 0;
    let n = Math.floor(u),
      o;
    if (n >= As - 1) {
      n = As - 1;
      o = tailAng;
    } else {
      o = $A * QA(u - n);
    }
    out[n] = o;
    for (let s = n - 1; s >= 0; s--) {
      o = JA(o);
      out[s] = o;
    }
    return out;
  }

  // Impact times for the 6 dominoes during Beat 1 (smooth deliberate cadence so each of the 6 steps breathes!)
  const STEP_TIMES = [0.45, 1.55, 2.55, 3.55, 4.55, 5.55];
  const Na = STEP_TIMES[5];
  function timeToIdx(t) {
    if (t <= STEP_TIMES[0]) return 0;
    for (let i = 0; i < As - 1; i++) {
      if (t < STEP_TIMES[i + 1]) {
        return i + (t - STEP_TIMES[i]) / (STEP_TIMES[i + 1] - STEP_TIMES[i]);
      }
    }
    return As - 1;
  }

  // Exact original LBS V5 tabletop & studio scale props (pencil, shavings, ruler, eraser, books, mug, lamp, sunlit window wall)
  const Wn = "#c4523a",
    Qe = "#f1ede4",
    Rs = "#cdc6ba",
    Pr = "#a49c90",
    Ro = "#57514a",
    hh = "#c99a66",
    B5 = "#a3a98f",
    O5 = "#8b9279";

  class PropBuilder {
    constructor() {
      this.a = [];
      this.st = [new ne()];
    }
    push(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) {
      const l = new ne().compose(new F(x, y, z), new qe().setFromEuler(new Cn(rx, ry, rz, "YXZ")), new F(s, s, s));
      this.st.push(this.st[this.st.length - 1].clone().multiply(l));
      return this;
    }
    pop() {
      this.st.pop();
      return this;
    }
    add(g, hex, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
      if (g.index) {
        const ni = g.toNonIndexed();
        g.dispose();
        g = ni;
      }
      const c = new ne().compose(new F(x, y, z), new qe().setFromEuler(new Cn(rx, ry, rz, "YXZ")), new F(1, 1, 1));
      g.applyMatrix4(this.st[this.st.length - 1].clone().multiply(c));
      for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
      const col = new de(hex);
      const cnt = g.attributes.position.count;
      const arr = new Float32Array(cnt * 3);
      for (let d = 0; d < cnt; d++) {
        arr[d * 3] = col.r;
        arr[d * 3 + 1] = col.g;
        arr[d * 3 + 2] = col.b;
      }
      g.setAttribute("col", new $t(arr, 3));
      this.a.push(g);
      return this;
    }
    box(w, h, d, hex, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
      return this.add(new Mi(w, h, d), hex, x, y, z, rx, ry, rz);
    }
    cyl(rt, rb, h, hex, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, seg = 20) {
      return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), hex, x, y, z, rx, ry, rz);
    }
    tube(pts, r, hex, seg = 50) {
      return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new F(...p)), !1), seg, r, 8, !1), hex);
    }
    done() {
      return mergeGeos(this.a);
    }
  }

  function addPencil(b) {
    b.cyl(0.0037, 0.0037, 0.135, Wn, 0.0675, 0.0034, 0, 0, 0, Math.PI / 2, 6);
    b.cyl(0.0038, 0.0038, 0.01, "#c8b98f", 0.14, 0.0034, 0, 0, 0, Math.PI / 2);
    b.cyl(0.0036, 0.0036, 0.012, "#e6a79a", 0.15, 0.0034, 0, 0, 0, Math.PI / 2);
    b.cyl(0.0037, 0.0012, 0.016, "#dcb88a", -0.008, 0.0034, 0, 0, 0, -Math.PI / 2, 12);
    b.cyl(0.0012, 1e-4, 0.0055, "#3a3633", -0.0187, 0.0034, 0, 0, 0, -Math.PI / 2, 10);
  }

  function addShaving(b, rng) {
    const n = [],
      o = [],
      r = [],
      s = 90,
      a = 0.62 + rng() * 0.42;
    for (let l = 0; l <= s; l++) {
      const c = l / s,
        u = c * a * 6.283,
        f = 0.0016 + 0.001 * c,
        h = 0.001 + 6e-4 * c,
        d = 1 + 0.045 * Math.abs(Math.sin(u * 4));
      n.push(
        Math.cos(u) * f,
        h,
        Math.sin(u) * f,
        Math.cos(u) * f * 3.3 * d,
        h + 0.003 * d,
        Math.sin(u) * f * 3.3 * d,
        Math.cos(u) * f * 3.48 * d,
        h + 0.0033 * d,
        Math.sin(u) * f * 3.48 * d,
      );
      if (l < s) {
        const p = l * 3;
        o.push(p, p + 1, p + 3, p + 3, p + 1, p + 4);
        r.push(p + 1, p + 2, p + 4, p + 4, p + 2, p + 5);
      }
    }
    for (const [idx, hex] of [
      [o, "#e6c597"],
      [r, Wn],
    ]) {
      const g = new Qt();
      g.setAttribute("position", new ae(n, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      b.add(g, hex);
    }
  }

  function buildStudioProps() {
    const rng = ze(11);
    const out = [];
    // Group 1: Macro desk items (pencil, shavings, crumbs, ruler, eraser, sharpener, paperclips)
    {
      const e = new PropBuilder();
      e.push(0.019, 0, -0.0215, 0.36, 0.9);
      addPencil(e);
      e.pop();
      for (const [x, z, sc, ry, rx] of [
        [-0.001, -0.0165, 0.66, 0.4, 0.3],
        [-0.0075, -0.002, 0.5, 2.2, -0.5],
        [0.004, 0.008, 0.34, 4.2, 0.75],
        [-0.0045, 0.0105, 0.3, 1, -0.8],
        [0.027, 0.0095, 0.34, 5.2, 0.8],
        [0.036, 0.014, 0.4, 2.9, -0.4],
        [0.03, -0.03, 0.7, 0.9, 0.4],
        [0.05, -0.02, 0.6, 3.3, -0.3],
        [-0.016, -0.015, 0.7, 1.7, 0.5],
      ]) {
        e.push(x, -4e-4, z, ry, sc, rx);
        addShaving(e, rng);
        e.pop();
      }
      for (let n = 0; n < 60; n++) {
        const o = 8e-5 + 22e-5 * rng();
        e.box(o * 2, o, o, rng() < 0.5 ? "#3a3633" : "#d9b587", -0.014 + rng() * 0.04, o * 0.5, -0.012 + rng() * 0.02, 0, rng() * 3, rng());
      }
      e.push(-0.075, 0, -0.036, 0.36);
      e.box(0.3, 0.0016, 0.03, "#e3c695", 0.15, 8e-4, 0);
      for (let n = 0; n <= 180; n += 2) {
        const o = n % 10 === 0 ? 0.009 : 0.0052;
        e.box(24e-5, 4e-5, o, "#3b352e", 0.005 + n * 0.001, 0.00163, 0.0148 - o / 2);
      }
      e.pop();
      e.push(0.06, 0, 0.04, -0.35, 0.8);
      e.box(0.026, 0.011, 0.017, Qe, 0, 0.0055, 0);
      e.box(0.03, 0.0114, 0.0174, Wn, 0.02, 0.0057, 0);
      e.pop();
      e.push(0.075, 0, -0.058, 0.9);
      e.box(0.025, 0.012, 0.015, "#b9b2a6", 0, 0.006, 0);
      e.box(0.024, 0.0012, 0.009, "#8a837a", 0, 0.0125, 0);
      e.pop();
      out.push(e.done());
    }
    // Group 2: Mid desk items (books, coffee mug, loose sheets, pen cup, architect desk lamp)
    {
      const e = new PropBuilder();
      const book = (w, h, d, hex, x, y, z, ry) => {
        e.push(x, y, z, ry);
        e.box(w, 0.004, d, hex, 0, h - 0.002, 0);
        e.box(w, 0.004, d, hex, 0, 0.002, 0);
        e.box(0.004, h, d, hex, -w / 2 + 0.002, h / 2, 0);
        e.box(w - 0.008, h - 0.008, d - 0.01, "#ece4d3", 0.001, h / 2, 0);
        e.pop();
      };
      book(0.24, 0.032, 0.17, Rs, 0.16, 0, -0.22, 0.2);
      book(0.22, 0.026, 0.16, "#b7b09b", 0.165, 0.032, -0.222, 0.42);
      book(0.2, 0.022, 0.145, Qe, 0.16, 0.058, -0.22, 0.1);
      book(0.25, 0.03, 0.18, Pr, 0.62, 0, 0.42, -0.5);
      book(0.21, 0.024, 0.15, Qe, 0.63, 0.03, 0.42, -0.2);
      e.push(0.42, 0, -0.3);
      const mugPts = [
        [0, 0],
        [0.036, 0],
        [0.04, 0.004],
        [0.041, 0.095],
        [0.039, 0.096],
        [0.036, 0.012],
        [0, 0.01],
      ].map((p) => new Nt(...p));
      e.add(new THREE.LatheGeometry(mugPts, 28), Qe);
      e.add(new THREE.TorusGeometry(0.027, 0.0055, 8, 20, Math.PI), Qe, 0.041, 0.05, 0, 0, 0, -Math.PI / 2);
      e.cyl(0.037, 0.037, 0.001, "#3c2417", 0, 0.083, 0);
      e.pop();
      e.push(0.3, 0, 0.26, 0.6);
      for (let s = 0; s < 6; s++)
        e.box(0.21, 4e-4, 0.297, s % 2 ? "#faf7f0" : "#efeae0", (rng() - 0.5) * 0.02, 4e-4 + s * 5e-4, (rng() - 0.5) * 0.02, 0, (rng() - 0.5) * 0.3, 0);
      e.pop();
      e.push(-0.12, 0, -0.2);
      e.cyl(0.04, 0.04, 0.1, Rs, 0, 0.05, 0, 0, 0, 0, 24);
      e.cyl(0.0035, 0.0035, 0.17, Wn, 0.012, 0.11, 0.006, 0.18, 0, -0.12, 6);
      e.cyl(0.0035, 0.0035, 0.16, Ro, -0.014, 0.1, 0.004, -0.1, 0, 0.16, 6);
      e.cyl(0.0035, 0.0035, 0.165, hh, 0, 0.105, -0.014, -0.16, 0, 0.05, 6);
      e.pop();
      e.push(0.78, 0, -0.5, 0.5);
      e.cyl(0.085, 0.095, 0.022, Wn, 0, 0.011, 0, 0, 0, 0, 28);
      e.cyl(0.007, 0.007, 0.36, Wn, 0, 0.19, 0, 0, 0, 0.12);
      e.cyl(0.007, 0.007, 0.3, Wn, 0.1, 0.46, 0, 0, 0, -1);
      e.cyl(0.03, 0.085, 0.13, Wn, 0.24, 0.51, 0, 0, 0, 0.5, 24);
      e.pop();
      out.push(e.done());
    }
    // Group 3: Warm sunlit studio room backdrop (windows, red chair, cream chair, wood table, bookshelf, plant)
    {
      const e = new PropBuilder();
      const wallCol = "#e9e2d5",
        oz = -2.66,
        th = 0.12;
      const wall = (x0, x1, y0, y1) => e.box(x1 - x0, y1 - y0, th, wallCol, (x0 + x1) / 2, (y0 + y1) / 2, oz);
      const wins = [
        [-3.02, -1.74],
        [-1.6, -0.32],
        [-0.18, 1.1],
      ];
      const l = 0.34,
        c = 2.46,
        u = 2.78;
      wall(-3.2, 2.35, 0, l);
      wall(-3.2, 2.35, c, u);
      wall(-3.2, -3.02, l, c);
      wall(-1.74, -1.6, l, c);
      wall(-0.32, -0.18, l, c);
      wall(1.1, 2.35, l, c);
      wall(2.35, 3.35, 2.14, u);
      wall(3.35, 5, 0, u);
      e.box(8.3, 0.03, 0.2, Qe, 0.9, u + 0.015, oz);
      for (const [x0, x1] of wins) {
        const w = x1 - x0,
          m = (x0 + x1) / 2;
        e.box(w + 0.06, 0.05, 0.2, Qe, m, l, oz + 0.02);
        for (const gx of [x0 + 0.03, x1 - 0.03]) e.box(0.06, c - l, 0.07, Qe, gx, (l + c) / 2, oz);
        e.box(w, 0.06, 0.07, Qe, m, c - 0.03, oz);
        e.box(0.032, c - l, 0.05, Qe, m, (l + c) / 2, oz);
        for (let g = 1; g < 4; g++) e.box(w, 0.028, 0.05, Qe, m, l + ((c - l) * g) / 4, oz);
      }
      const chair = (px, pz, ry, col) => {
        e.push(px, 0, pz, ry);
        for (const [gx, gz] of [
          [-0.19, -0.19],
          [0.19, -0.19],
          [-0.19, 0.19],
          [0.19, 0.19],
        ])
          e.cyl(0.016, 0.012, 0.45, col, gx, 0.225, gz, gz * 0.25, 0, -gx * 0.25, 10);
        e.box(0.43, 0.025, 0.42, col, 0, 0.455, 0);
        for (const gx of [-0.19, 0.19]) e.cyl(0.013, 0.016, 0.43, col, gx, 0.67, -0.21, -0.12, 0, 0, 10);
        for (const gy of [0.62, 0.74, 0.86]) e.box(0.41, 0.055, 0.016, col, 0, gy, -0.205 - (gy - 0.45) * 0.12, -0.12);
        e.pop();
      };
      chair(0.95, -1.25, 0.7, Wn);
      chair(0.25, -1.6, -0.4, Qe);
      e.push(-1, 0, -1.92, 0.05);
      e.box(1.5, 0.035, 0.78, hh, 0, 0.735, 0);
      for (const [px, pz] of [
        [-0.68, -0.32],
        [0.68, -0.32],
        [-0.68, 0.32],
        [0.68, 0.32],
      ])
        e.cyl(0.026, 0.018, 0.72, hh, px, 0.36, pz, 0, 0, 0, 10);
      e.pop();
      e.push(1.75, 0, -2.4);
      for (const py of [0.02, 0.5, 1, 1.5, 1.98]) e.box(0.95, 0.025, 0.3, Qe, 0, py, 0);
      for (const px of [-0.47, 0.47]) e.box(0.025, 2, 0.3, Qe, px, 1, 0);
      for (let p = 0; p < 4; p++)
        for (let h = -0.43; h < 0.38; ) {
          const x = 0.022 + rng() * 0.035,
            v = 0.24 + rng() * 0.16,
            m = rng();
          e.box(x, v, 0.2, m < 0.08 ? Wn : m < 0.5 ? Rs : m < 0.75 ? Qe : Pr, h + x / 2, 0.035 + [0, 0.48, 0.98, 1.48][p] + v / 2, 0.02);
          h += x + 0.004;
        }
      e.pop();
      e.push(1.35, 0, -1.9);
      e.cyl(0.17, 0.13, 0.34, Qe, 0, 0.17, 0, 0, 0, 0, 20);
      for (let p = 0; p < 10; p++) {
        const a = p * 2.4,
          v = 0.55 + rng() * 0.65,
          m = 0.18 + rng() * 0.26;
        e.add(new THREE.SphereGeometry(0.13, 8, 6).scale(1, 0.18, 0.52), B5, Math.cos(a) * m * 1.15, 0.3 + v, Math.sin(a) * m * 1.15, 0, -a, 0.5);
      }
      e.pop();
      out.push(e.done());
    }
    return out;
  }

  // Exact original camera curve adapted smoothly for dominoes 0..5 (gt in 0..5)
  const CAM_KEYS = [
    [0.0, 0.12, 0.62, 4.18, 1.72, 0.86, 0.0, 36, 0.028],
    [2.5, 0.08, 0.72, 4.02, 1.8, 0.86, 0.0, 36, 0.024],
    [4.2, -0.14, 0.96, 3.85, 1.8, 0.8, 0.0, 37, 0.019],
    [5.0, -0.22, 1.15, 3.76, 1.78, 0.76, 0.0, 38, 0.016],
  ];
  function sampleCam(k, out) {
    let e = 0;
    while (e < CAM_KEYS.length - 2 && CAM_KEYS[e + 1][0] < k) e++;
    const n = CAM_KEYS[Math.max(0, e - 1)],
      o = CAM_KEYS[e],
      s = CAM_KEYS[e + 1],
      a = CAM_KEYS[Math.min(CAM_KEYS.length - 1, e + 2)];
    const r = Ct((k - o[0]) / Math.max(1e-4, s[0] - o[0]));
    const l = s[0] - o[0];
    const c = r * r,
      u = c * r;
    for (let f = 1; f < 9; f++) {
      const h = e === 0 ? 0 : ((s[f] - n[f]) / Math.max(1e-4, s[0] - n[0])) * l;
      const d = e === CAM_KEYS.length - 2 ? (s[f] - o[f]) * 0.9 : ((a[f] - o[f]) / Math.max(1e-4, a[0] - o[0])) * l;
      out[f - 1] = (2 * u - 3 * c + 1) * o[f] + (u - 2 * c + r) * h + (-2 * u + 3 * c) * s[f] + (u - c) * d;
    }
    return out;
  }

  const aR = [0, 2, 4, 7, 9];
  const rR = (i) => -(Math.floor(i / 5) * 12 + ((12 - aR[4 - (i % 5)]) % 12));
  const dh = Math.PI / 180;

  window.SCENE_P15_DOMINOES = {
    id: "dominoes",
    title: "选址工程与开业 6 步",
    enterWith: "flaps",
    hud: { color: "#2b241c", font: "monoMed", alpha: 0.85 },
    beats: [
      { dur: 3.6, hold: 3.4, delay: 0.6, page: "15" },
      { dur: 6.4, hold: 4.2, page: "15" },
      { dur: 4.5, hold: 5.0, page: "15" },
    ],
    notes: [
      "签约前先核实铺位能满足餐饮经营与机电条件（水电、排烟、给排水）。6 块骨牌严格按原版 1.5 倍逐次变大。",
      "第 1–5 步零穿模连锁倒伏：01 了解品牌 → 02 到店体验 → 03 评估方案 → 04 披露与签约（提前 30 日） → 05 筹建与培训（10 天带训）。",
      "第 6 步巨型骨牌收官：06 开业与经营，把门店一步步稳稳推起来。",
    ],
    create(ctx) {
      const { gfx: t, view: e } = ctx;
      const n = t.r;

      // Scene target with readable depthTexture (samples: 0 ensures 100% WebGL2 depthTexture readability across Metal/ANGLE/Intel)
      const rtScene = t.target({ samples: 0, depthTexture: !0 });
      const rtAo1 = t.target({ scale: 0.5, type: $e });
      const rtAo2 = t.target({ scale: 0.5, type: $e });
      const rtDust = t.target({ scale: 0.5 });
      const rtCoc = t.target({});
      const rtDof = t.target({ scale: 0.5 });
      const rtComp = t.target({});

      // RGBA-encoded depth shadow map (100% compatible without THREE.LessEqualCompare)
      const shSize = 1536;
      const rtSh = new Jn(shSize, shSize, {
        type: $e,
        minFilter: Je,
        magFilter: Je,
        depthBuffer: !0,
        generateMipmaps: !1,
      });

      const scene = new ge();
      const propsGroup = new Kn();
      scene.add(propsGroup);

      const cam = new Ye(36, 1, 0.035, 1200);
      const shCam = new Ci();
      cam.layers.enableAll();
      shCam.layers.set(1);
      cam.position.set(0, 5, 20);
      cam.updateMatrixWorld();

      // Shared lighting uniforms matching original scene_dominoes
      const U = {
        uFa: { value: 0 },
        uFr: { value: 0 },
        uS: { value: 1 },
        uFog: { value: 0.012 },
        uGob: { value: 0.72 },
        uT: { value: 0 },
        uPx: { value: 1 },
        uOut: { value: 0 },
        uSkyT: { value: 0 },
        uL: { value: new F() },
        uSun: { value: new F(5.6, 4.0, 2.35) },
        uSky: { value: new F(0.5, 0.5, 0.56) },
        uBounce: { value: new F(0.4, 0.31, 0.24) },
        tSh: { value: rtSh.texture },
        uShM: { value: new ne() },
        uShP: { value: new ie() },
      };

      const DEPTH_CODEC = `
        vec4 encodeD(float v){
          vec4 c = vec4(1., 255., 65025., 16581375.) * v;
          c = fract(c);
          c -= c.yzww * vec2(1./255., 0.).xxxy;
          return c;
        }
        float decodeD(vec4 c){
          return dot(c, vec4(1., 1./255., 1./65025., 1./16581375.));
        }`;

      const SKY_GLSL = `
        uniform vec3 uL; uniform float uOut, uSkyT;
        vec3 skyBase(vec3 d){
          float h = clamp(d.y, 0., 1.), mu = clamp(dot(d, uL), 0., 1.);
          vec3 c = mix(vec3(1.10, .86, .62), vec3(.52, .70, .90), smoothstep(0., .17, h));
          c = mix(c, vec3(.13, .31, .66), smoothstep(.08, .75, h));
          c += vec3(1., .56, .24) * (.20 * pow(mu, 5.) + .7 * pow(mu, 36.));
          vec3 ind = mix(vec3(.86, .76, .62), vec3(.98, .93, .84), smoothstep(0., .45, h));
          return mix(ind, c, uOut);
        }`;

      const LIT_GLSL =
        DEPTH_CODEC +
        `
        uniform float uS, uFog, uGob, uT, uPx, uFr, uFa;
        uniform vec3 uSun, uSky, uBounce;
        uniform sampler2D tSh;
        uniform mat4 uShM;
        uniform vec4 uShP;
        float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
        vec2 vog(int i, float n, float a){ float r = sqrt((float(i) + .5) / n), t = float(i) * 2.399963 + a; return vec2(cos(t), sin(t)) * r; }
        float shadow(vec3 P, vec3 N){
          vec3 q = (uShM * vec4(P + N * uShP.x, 1.)).xyz;
          vec2 e = min(q.xy, 1. - q.xy);
          float edge = smoothstep(0., .06, min(e.x, e.y));
          if(edge <= 0. || q.z >= 1.) return 1.;
          float a = ign(gl_FragCoord.xy + 5.588238 * uFr) * 6.2832;
          float b = 0., cnt = 0.;
          for(int i = 0; i < 6; i++){
            float z = decodeD(textureLod(tSh, q.xy + vog(i, 6., a) * uShP.w, 0.));
            if(z < q.z - 0.0008){ b += z; cnt += 1.; }
          }
          if(cnt < .5) return 1.;
          float pen = clamp((q.z - b / cnt) * uShP.y, uShP.z, uShP.w);
          float s = 0.;
          for(int i = 0; i < 12; i++){
            float z = decodeD(textureLod(tSh, q.xy + vog(i, 12., a) * pen, 0.));
            s += step(q.z - 0.0012, z);
          }
          return mix(1., s / 12., edge);
        }
        vec3 lit(vec3 alb, vec3 P, vec3 N, float thin){
          float nl = dot(N, uL), sh = nl > 0. ? shadow(P, N) : 0.;
          if(uGob > .001 && sh > 0.){
            vec3 wp = P * uS;
            vec2 gp = (wp.xz - uL.xz / uL.y * wp.y) * 140. + vec2(.5, 7.5);
            gp += vec2(sin(uT * .6) + .5 * sin(uT * 1.37), cos(uT * .47)) * .35;
            float lf = fbm(gp * .22 + vec2(uT * .03, 0.)) * .75 + vnoise(gp * .9 + sin(uT * .8 + gp.yx * .6) * .18) * .25;
            sh *= mix(1., smoothstep(.31, .52, lf) * .9 + .1, uGob);
          }
          float up = N.y * .5 + .5;
          vec3 amb = mix(uBounce, uSky, smoothstep(-.15, .75, up));
          amb += vec3(.07, .065, .06) * max(dot(N, vec3(-uL.x, .1, -uL.z)), 0.);
          vec3 c = alb * (amb + uSun * max(nl, 0.) * sh);
          c += alb * uSun * vec3(1., .80, .55) * thin * max(-nl, 0.);
          return c;
        }
        vec3 fogged(vec3 c, vec3 P){
          vec3 d = P - cameraPosition; float l = length(d); d /= l;
          float f = 1. - exp(-pow(l * uFog, 1.15) * exp(-max(P.y, 0.) * .05));
          vec3 hz = skyBase(normalize(vec3(d.x, max(d.y * .55, .015), d.z)));
          return mix(c, hz, clamp(f, 0., 1.));
        }`;

      const VS_STD = `
        out vec3 vP, vN, vC, vL, vO;
        #ifdef DOM
        in float iNum; flat out float vId;
        #endif
        #ifdef VCOL
        in vec3 col;
        #endif
        void main(){
          mat4 M = modelMatrix;
          #ifdef USE_INSTANCING
          M = M * instanceMatrix;
          #endif
          vec4 w = M * vec4(position, 1.);
          vP = w.xyz;
          mat3 m = mat3(M);
          vN = normalize(m * (normal / vec3(dot(m[0], m[0]), dot(m[1], m[1]), dot(m[2], m[2]))));
          vL = position; vO = normal; vC = vec3(1.);
          #ifdef VCOL
          vC = col;
          #endif
          #ifdef DOM
          vId = iNum;
          #endif
          gl_Position = projectionMatrix * viewMatrix * w;
        }`;

      const FH = Fe + SKY_GLSL + LIT_GLSL + `in vec3 vP, vN, vC, vL, vO; layout(location=0) out vec4 o;\n`;

      const FS_PROP =
        FH +
        `void main(){
          vec3 N = normalize(gl_FrontFacing ? vN : -vN);
          vec3 wp = vP * uS;
          float fw = max(length(fwidth(wp)), 1e-6);
          vec3 a = vC;
          a *= 1. + .05 * (vnoise(wp * 900.) - .5) * smoothstep(.0016, .0004, fw) + .05 * (vnoise(wp * 60.) - .5) * smoothstep(.02, .004, fw);
          o = vec4(fogged(lit(a, vP, N, .04), vP), 1.);
        }`;

      const FS_DOM =
        FH +
        `flat in float vId; uniform sampler2D tNum;
        void main(){
          vec3 N = normalize(vN);
          vec3 a = vec3(.935, .928, .912);
          float fw = length(fwidth(vL)) + 1e-5;
          if(abs(vO.x) > .5){
            vec2 uv = vec2(vO.x > 0. ? -vL.z : vL.z, vL.y - .58) / .34 + .5;
            if(all(greaterThan(uv, vec2(0.))) && all(lessThan(uv, vec2(1.)))){
              vec2 c = vec2(mod(vId, 3.), floor(vId / 3.));
              float k = texture(tNum, (c + vec2(uv.x, 1. - uv.y)) / vec2(3., 2.)).r;
              a = mix(a, vec3(.042, .038, .035), k * .94);
            }
          }
          a *= 1. + .026 * (vnoise(vec3(vL.zyx) * 260.) - .5) * smoothstep(.008, .001, fw);
          vec3 lc = lit(a, vP, N, .11);
          o = vec4(fogged(lc, vP), 1.);
        }`;

      // Exact original seamless oak wood desk floor shader (woodF)
      const FS_FLOOR =
        FH +
        `vec3 woodF(vec2 q, float fw){
          float pl = floor(q.y / .135);
          float ju = q.x + hash11(pl + 7.) * 3.;
          float seg = floor(ju / 1.7);
          float id = hash12(vec2(pl, seg));
          vec3 wood = mix(vec3(.42, .25, .125), vec3(.58, .38, .21), id);
          float gr = 0., am = .5;
          vec2 gq = vec2(q.x * 5., q.y * 55.) + id * 37.;
          for(int i = 0; i < 5; i++){
            float fr = pow(3.1, float(i));
            float k = 1. - smoothstep(.12, .6, fw * 55. * fr);
            if(k <= 0.) break;
            float nn = vnoise(gq * fr + vec2(0., vnoise(gq * fr * .22) * 2.2));
            gr += (nn - .5) * am * k;
            am *= .72;
          }
          wood *= 1. + gr * .58;
          float sd = min(abs(fract(q.y / .135) - .5) - .5, 0.) * -.135;
          float se = min(fract(ju / 1.7), 1. - fract(ju / 1.7)) * 1.7;
          return wood * (1. - .52 * smoothstep(.0012 + fw, .0003, min(sd, se)) * smoothstep(.04, .005, fw));
        }
        void main(){
          vec3 N = vec3(0., 1., 0.);
          vec2 p = vP.xz * uS;
          float fw = max(length(fwidth(p)), 1e-7);
          vec3 a = woodF(p, fw);
          o = vec4(fogged(lit(a, vP, N, 0.), vP), 1.);
        }`;

      const makeMat = (fs, defines = {}, extra = {}, side = lo) =>
        new ni({ vertexShader: VS_STD, fragmentShader: fs, glslVersion: re, uniforms: { ...U, ...extra }, defines, side });

      // Shadow override material (encodes gl_FragCoord.z into RGBA8)
      const shMatOverride = new ni({
        vertexShader: `void main(){
          mat4 M = modelMatrix;
#ifdef USE_INSTANCING
          M = M * instanceMatrix;
#endif
          gl_Position = projectionMatrix * viewMatrix * M * vec4(position, 1.);
        }`,
        fragmentShader: DEPTH_CODEC + `layout(location=0) out vec4 o; void main(){ o = encodeD(gl_FragCoord.z); }`,
        glslVersion: re,
        side: oe,
      });

      // Sky dome fullscreen triangle (warm golden studio sunlight backdrop)
      const skyU = { uL: U.uL, uOut: U.uOut, uSkyT: U.uSkyT, uR: { value: new F() }, uU: { value: new F() }, uF: { value: new F() } };
      const skyGeo = new Qt();
      skyGeo.setAttribute("position", new $t(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
      const skyMesh = new Zt(
        skyGeo,
        new ni({
          vertexShader: "out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,1.,1.); }",
          fragmentShader:
            Fe +
            SKY_GLSL +
            `uniform vec3 uR, uU, uF; in vec2 vUv; layout(location=0) out vec4 o;
            void main(){ vec2 c = vUv * 2. - 1.; vec3 d = normalize(uF + uR * c.x + uU * c.y); o = vec4(skyBase(d), 1.); }`,
          glslVersion: re,
          uniforms: skyU,
          depthWrite: !1,
        }),
      );
      skyMesh.frustumCulled = !1;
      skyMesh.renderOrder = 1000;
      scene.add(skyMesh);

      // Build crisp 1..6 domino number texture atlas (3x2 grid)
      const numCv = document.createElement("canvas");
      numCv.width = 1536;
      numCv.height = 1024;
      const ng = numCv.getContext("2d");
      ng.fillStyle = "#000";
      ng.fillRect(0, 0, numCv.width, numCv.height);
      ng.fillStyle = "#fff";
      ng.textAlign = "center";
      ng.textBaseline = "alphabetic";
      ng.font = Ln("display", 268);
      for (let i = 0; i < As; i++) {
        const cx = ((i % 3) + 0.5) * 512;
        const cy = (Math.floor(i / 3) + 0.5) * 512 + 94;
        ng.fillText(String(i + 1), cx, cy);
      }
      const numTex = new Hn(numCv);
      numTex.flipY = !1;
      numTex.anisotropy = 8;
      numTex.generateMipmaps = !0;
      numTex.minFilter = Pn;

      // Build 6 instanced rounded dominoes (exact original dimensions: ch=1/8, h=1, T0=9/16)
      const domGeo = buildRoundedBox(ch, 1, T0, 3, 0.01);
      domGeo.translate(-ch / 2, 0.5, 0);
      domGeo.setAttribute("iNum", new Ue(new Float32Array([0, 1, 2, 3, 4, 5]), 1));
      const domInst = new Hi(domGeo, makeMat(FS_DOM, { DOM: 1 }, { tNum: { value: numTex } }), As);
      domInst.frustumCulled = !1;
      domInst.layers.enable(1);
      scene.add(domInst);

      // Build studio desk + background props
      const propMat = makeMat(FS_PROP, { VCOL: 1 }, {}, oe);
      const propGeos = buildStudioProps();
      propGeos.forEach((g) => {
        const m = new Zt(g, propMat);
        m.frustumCulled = !1;
        m.layers.enable(1);
        propsGroup.add(m);
      });

      // Floor mesh
      const floorMesh = new Zt(new THREE.CircleGeometry(900, 64).rotateX(-Math.PI / 2), makeMat(FS_FLOOR));
      floorMesh.frustumCulled = !1;
      floorMesh.renderOrder = 900;
      scene.add(floorMesh);

      // Dust impact puffs & sunlit bokeh motes (U5/H5 simplified for 6 dominoes)
      const dustRng = ze(31);
      const dustGeo = new Oe();
      dustGeo.setAttribute("position", new $t(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3));
      dustGeo.setIndex([0, 1, 2, 0, 2, 3]);
      const dA = [],
        dB = [];
      for (let k = 1; k < As; k++) for (let j = 0; j < 20; j++) { dA.push(0, k, 0, 0); dB.push(dustRng(), dustRng(), dustRng(), dustRng()); }
      for (let j = 0; j < 75; j++) { dA.push(2, 1, 0, 0); dB.push(dustRng(), dustRng(), dustRng(), dustRng()); }
      dustGeo.setAttribute("iA", new Ue(new Float32Array(dA), 4));
      dustGeo.setAttribute("iB2", new Ue(new Float32Array(dB), 4));
      dustGeo.instanceCount = dA.length / 4;
      const timesArr = new Float32Array(8);
      for (let k = 0; k < As; k++) timesArr[k] = STEP_TIMES[k];

      const nfU = { value: new Nt(cam.near, cam.far) };
      const dustNoiseRt = t.target({ w: 256, h: 256, type: $e, wrap: an });
      const dustNoisePass = t.pass(
        Fe +
          `void main(){ vec2 p=vUv*8.; vec2 w=vec2(8.); float s=0.,a=.5,f=1.; for(int i=0;i<4;i++){ vec2 q=p*f; vec2 m=w*f; vec2 ii=floor(q),ff=fract(q); ff=ff*ff*(3.-2.*ff); float v=mix(mix(hash12(mod(ii,m)+float(i)*19.),hash12(mod(ii+vec2(1,0),m)+float(i)*19.),ff.x),mix(hash12(mod(ii+vec2(0,1),m)+float(i)*19.),hash12(mod(ii+vec2(1,1),m)+float(i)*19.),ff.x),ff.y); s+=a*v; a*=.52; f*=2.; } o=vec4(s); }`,
      );
      dustNoisePass.render(dustNoiseRt);
      dustNoisePass.dispose();

      const dustScene = new ge();
      const dustMesh = new Zt(
        dustGeo,
        new ni({
          vertexShader: `
            in vec4 iA, iB2; out vec2 vQ; out vec4 vK; flat out vec2 vR;
            uniform float uTm, uKc, uFocD, uApD; uniform vec2 uAsp; uniform float uTimes[8];
            void main(){
              float kind = iA.x; float s1=iB2.x, s2=iB2.y, s3=iB2.z, s4=iB2.w;
              vec3 c = vec3(0.); float size = 0., al = 0., rot = s1 * 6.28;
              if(kind < .5){
                float k = iA.y; float age = uTm - uTimes[int(k)]; float sc = exp(.405465 * (k - uKc));
                float L = .65 + .1 * k; float u = age / L;
                if(u > 0. && u < 1. && sc > .02 && sc < 6.){
                  float e = 1. - exp(-3.2 * u); float hw = .28 * sc;
                  vec3 b = vec3(1.25 * sc - .02 * sc, 0., (s1 * 2. - 1.) * hw);
                  vec2 dir = normalize(vec2((s2 - .62) * 1.5, (s1 * 2. - 1.) * 1.4 + (s3 - .5) * .8));
                  float sp = (.18 + .55 * s4 * s4) * sc;
                  c = b + vec3(dir.x, 0., dir.y) * sp * e;
                  c.y = (.03 + .03 * s3 + (.08 + .38 * s3 * s3) * e * (1. - .35 * u)) * sc;
                  size = (.05 + .22 * e) * (.55 + .8 * s2) * sc;
                  al = .52 * (1. - u) * (1. - u) * smoothstep(0., .06, u);
                  rot += u * (s2 - .5) * 2.;
                }
              } else {
                vec3 q = fract(vec3(s1, s2, s3) + vec3(.011, .006, -.008) * uTm * (.4 + s4) + .02 * vec3(sin(uTm*.5+s4*40.), cos(uTm*.4+s1*30.), sin(uTm*.3+s2*50.))) - .5;
                c = vec3(1.5, .95, 1.3) + q * vec3(4.4, 2.1, 3.4);
                size = .0038 + .0042 * s4;
                al = .88;
              }
              vec4 v = viewMatrix * vec4(c, 1.);
              float coc = kind > 1.5 ? abs(1. - uFocD / max(-v.z, .05)) * uApD * -v.z / uAsp.y * .5 : 0.;
              if(kind > 1.5){ float s0 = size; size = size * .5 + coc; al *= clamp(s0 * s0 * 3.5 / (size * size), 0., 1.); }
              float cs = cos(rot), sn = sin(rot);
              vec2 q = vec2(position.x * cs - position.y * sn, position.x * sn + position.y * cs);
              v.xy += q * size * 2.;
              vQ = position.xy * 2.; vK = vec4(al, kind, s1, -v.z); vR = vec2(cs, sn);
              if(al < .003 || size <= 0.) gl_Position = vec4(2., 2., 2., 1.);
              else gl_Position = projectionMatrix * v;
            }`,
          fragmentShader:
            Fe +
            `in vec2 vQ; in vec4 vK; flat in vec2 vR;
            layout(location=0) out vec4 o;
            uniform sampler2D tD, tN; uniform vec2 uR2, uNF; uniform vec3 uLv;
            float lz(float z){ return uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)); }
            void main(){
              float r = length(vQ); if(r > 1.) discard;
              float zd = lz(texture(tD, gl_FragCoord.xy / uR2).r);
              if(vK.y > 1.5){
                if(vK.w > zd) discard;
                float a = vK.x * (smoothstep(1., .86, r) * (.75 + .25 * r * r));
                o = vec4(vec3(1.9, 1.45, .95) * a * .5, 0.);
                return;
              }
              float nv = texture(tN, vQ * .22 + vec2(vK.z * 7.13, vK.z * 3.7)).r;
              float d = smoothstep(0., .75, (1. - r * r) * .95 + (nv - .5) * 1.25) * smoothstep(1., .55, r);
              float soft = smoothstep(0., .08, zd - vK.w);
              float a = d * vK.x * soft;
              if(a < .004) discard;
              vec3 c = vec3(.26, .235, .23) + vec3(.98, .70, .42) * clamp(.55 + .45 * dot(vQ, uLv.xy), 0., 1.3);
              o = vec4(c * a, a);
            }`,
          glslVersion: re,
          transparent: !0,
          depthTest: !1,
          depthWrite: !1,
          side: oe,
          blending: Ie,
          blendSrc: pe,
          blendDst: je,
          blendSrcAlpha: pe,
          blendDstAlpha: je,
          uniforms: {
            uTm: { value: 0 },
            uKc: { value: 0 },
            uFocD: { value: 4 },
            uApD: { value: 0.025 },
            uAsp: { value: new Nt(1, 1) },
            uTimes: { value: timesArr },
            tD: { value: rtScene.depthTexture },
            tN: { value: dustNoiseRt.texture },
            uR2: { value: new Nt(640, 360) },
            uLv: { value: new F() },
            uNF: nfU,
          },
        }),
      );
      dustMesh.frustumCulled = !1;
      dustScene.add(dustMesh);

      // Original SSAO + Macro Bokeh DoF passes
      const LZ = "uniform vec2 uNF; float lz(float z){ return uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)); }";
      const passAo = t.pass(
        `uniform sampler2D tD; uniform vec2 uTan; uniform float uRad, uFull; ${LZ}
        float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
        vec3 vp(vec2 u){ float z = lz(textureLod(tD, u, 0.).r); return vec3((u * 2. - 1.) * uTan * z, z); }
        void main(){
          vec3 p = vp(vUv); if(p.z > uFull){ o = vec4(1.); return; }
          vec2 px = 1. / uRes;
          vec3 a = vp(vUv + vec2(px.x, 0.)) - p, b = p - vp(vUv - vec2(px.x, 0.));
          vec3 c = vp(vUv + vec2(0., px.y)) - p, d = p - vp(vUv - vec2(0., px.y));
          vec3 dx = abs(a.z) < abs(b.z) ? a : b, dy = abs(c.z) < abs(d.z) ? c : d;
          vec3 n = normalize(cross(dy, dx));
          float occ = 0., j = ign(gl_FragCoord.xy), an = j * 6.2832;
          float rr = uRad * (.35 + .25 * p.z);
          float sr = min(rr / (p.z * uTan.y * 2.), .22);
          for(int i = 0; i < 9; i++){
            float r = (float(i) + j) / 9.; float tt = float(i) * 2.399963 + an;
            vec2 u = vUv + vec2(cos(tt) * uTan.y / uTan.x, sin(tt)) * r * sr;
            vec3 v = vp(u) - p; float vv = dot(v, v), vn = dot(v, n);
            float f = max(0., 1. - vv / (rr * rr));
            occ += f * max(0., vn - .012 * rr - .0016 * p.z) / (sqrt(vv) + .02 * rr);
          }
          o = vec4(clamp(1. - occ / 9. * 2.5, 0., 1.));
        }`,
        { tD: rtScene.depthTexture, uNF: nfU, uTan: new Nt(), uRad: 0.34, uFull: 100 },
      );

      const passAoBlur = t.pass(
        `uniform sampler2D tA, tD; ${LZ}
        void main(){
          vec2 px = 1. / uRes; float z = lz(texture(tD, vUv).r), s = 0., w = 0.;
          for(int y = -2; y <= 1; y++) for(int x = -2; x <= 1; x++){
            vec2 u = vUv + (vec2(x, y) + .5) * px;
            float k = exp(-abs(lz(texture(tD, u).r) - z) / (z * .02));
            s += k * texture(tA, u).r; w += k;
          }
          o = vec4(s / max(w, 1e-3));
        }`,
        { tA: rtAo1.texture, tD: rtScene.depthTexture, uNF: nfU },
      );

      const passCoc = t.pass(
        `uniform sampler2D tA, tD, tO, tU; uniform float uFoc, uAp, uMaxC; ${LZ}
        void main(){
          vec4 c = texture(tA, vUv);
          float z = lz(texture(tD, vUv).r);
          float ao = texture(tO, vUv).r;
          c.rgb *= mix(vec3(.20, .15, .13), vec3(1.), ao);
          vec4 d = texture(tU, vUv);
          c.rgb = c.rgb * (1. - d.a) + d.rgb;
          float coc = clamp((1. - uFoc / z) * uAp, -uMaxC, uMaxC);
          o = vec4(min(c.rgb, vec3(60.)), coc);
        }`,
        { tA: rtScene.texture, tD: rtScene.depthTexture, tO: rtAo2.texture, tU: rtDust.texture, uNF: nfU, uFoc: 4, uAp: 0.025, uMaxC: 0.025 },
      );

      const passDof = t.pass(
        `uniform sampler2D tA; uniform float uMaxC;
        float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
        void main(){
          vec4 c = texture(tA, vUv); float cc = abs(c.a); vec3 s = c.rgb; float w = 1.;
          float a = ign(gl_FragCoord.xy + 5.588238 * uTime) * 2.4;
          vec2 asp = vec2(uRes.y / uRes.x, 1.); float fg = max(0., -c.a);
          for(int i = 0; i < 8; i++){
            float tt = float(i) * .7854 + a, r = i % 2 == 0 ? uMaxC : uMaxC * .5;
            vec4 q = texture(tA, vUv + vec2(cos(tt), sin(tt)) * r * asp);
            if(-q.a > r * .8) fg = max(fg, -q.a);
          }
          float mx = min(uMaxC, max(cc, fg) * 1.04 + .0006); float cmax = cc;
          for(int i = 0; i < 28; i++){
            float r = sqrt((float(i) + .5) / 28.) * mx; float tt = float(i) * 2.399963 + a;
            vec4 q = texture(tA, vUv + vec2(cos(tt), sin(tt)) * r * asp);
            float k = abs(q.a); if(q.a > c.a) k = min(k, cc * 1.6);
            float m = smoothstep(r - mx * .1, r + mx * .02, k);
            s += mix(s / w, q.rgb, m); w += 1.; cmax = max(cmax, m * k * step(q.a, 0.));
          }
          o = vec4(s / w, cmax);
        }`,
        { tA: rtCoc.texture, uMaxC: 0.025 },
      );

      const passComp = t.pass(
        `uniform sampler2D tA, tB; void main(){ vec4 a = texture(tA, vUv), b = texture(tB, vUv); float k = smoothstep(.0009, .0032, max(abs(a.a), b.a)); o = vec4(mix(a.rgb, b.rgb, k), 1.); }`,
        { tA: rtCoc.texture, tB: rtDof.texture },
      );

      // Clean floating LBS Typography (ZERO PPT cards, ZERO black popup!)
      const ov = ctx.overlay();
      const inkCol = "#2a221a";
      const subCol = "#5a4d41";
      const lead = ctx.text("签约前先核验工程条件，\n再按六步稳稳推进。", {
        x: 112,
        y: 120,
        size: 68,
        font: "display",
        color: inkCol,
        leading: 1.2,
        tracking: -0.02,
      });
      const leadSub = ctx.text("核实水电、排烟与给排水条件 · 每一步都比上一步更有分量", {
        x: 116,
        y: 288,
        size: 26,
        font: "textMed",
        color: subCol,
      });

      const stepLabels = STEPS.map((st, idx) => ({
        idx,
        num: ctx.text("0" + st.n, { x: 112, y: 92, size: 156, font: "display", color: inkCol, leading: 1 }),
        title: ctx.text(st.title, { x: 118, y: 262, size: 58, font: "display", color: inkCol, leading: 1.05, tracking: -0.02 }),
        desc: ctx.text(st.desc, { x: 120, y: 336, size: 26, font: "textMed", color: subCol, maxWidth: 680, leading: 1.35 }),
      }));

      const finalTitle = ctx.text("六步走稳，把门店开起来。", {
        x: 112,
        y: 122,
        size: 76,
        font: "display",
        color: inkCol,
        tracking: -0.02,
      });
      const finalSub = ctx.text("从了解品牌到开业驻店，全流程按节点落地。", {
        x: 116,
        y: 214,
        size: 28,
        font: "textMed",
        color: subCol,
      });

      const sel = new ctx.SelectBox({ handle: 10, line: 2.6 });
      ov.add(lead, leadSub, finalTitle, finalSub, sel);
      stepLabels.forEach((sl) => ov.add(sl.num, sl.title, sl.desc));

      // State & reusable math objects
      const angles = new Float64Array(As);
      const jitter = (() => {
        const rng = ze(21);
        return Array.from({ length: As }, (_, idx) => (idx === 0 || idx === As - 1 ? [0, 0] : [(rng() - 0.5) * 0.035, (rng() - 0.5) * 0.035]));
      })();
      const mat4 = new ne(),
        q1 = new qe(),
        q2 = new qe(),
        upV = new F(0, 1, 0),
        zAxis = new F(0, 0, 1),
        posV = new F(),
        scV = new F(),
        lookV = new F(),
        tmpV = new F(),
        projV = new F();
      const camArr = new Float64Array(8);
      const boxPts = Array.from({ length: 8 }, () => new F());

      let gt = 0,
        dtAcc = 0,
        Kt = 0,
        Ot = 0,
        Ut = 0,
        heroO = 0,
        worldScale = 1,
        tailWob = 0;

      const projectPt = (x, y, z) => {
        projV.set(x, y, z).project(cam);
        return [e.x0 + (projV.x * 0.5 + 0.5) * e.w, e.y0 + (0.5 - projV.y * 0.5) * e.h];
      };

      return {
        enter(s) {
          Kt = s.p[1] >= 1 ? 2.0 : 0;
          Ot = 0;
        },
        update(s) {
          if (s.p[1] >= 1) Kt += s.dt;
          else Kt = 0;
          dtAcc = s.at(1) + Kt;
          Ut = Math.min(As - 1, timeToIdx(dtAcc));

          // Smooth camera scale index gt tracking active domino 0..5
          const targetGt = Ct(Ut + 0.12 * kt(dtAcc / 1.5), 0, As - 1);
          gt = targetGt;

          // Subtle physical tremor when domino #5 strikes #6
          const afterHit = Math.max(0, dtAcc - Na);
          const hitOn = dtAcc > Na ? kt(afterHit / 0.45) : 0;
          tailWob = Math.max(
            0,
            hitOn *
              (1.2 +
                0.85 * Math.exp(-afterHit * 0.7) * Math.sin(afterHit * 3.4) +
                0.28 * Math.sin(s.t * 0.95)) *
              dh,
          );

          // Beat 2: Exact original LBS Domino #6 monumental fall right onto the camera lens (63.5° → 68.5°!)
          const p2 = s.p[2];
          let St = 0;
          if (p2 > 0) {
            St = p2 < 0.86 ? 0.88 * Math.pow(p2 / 0.86, 3.3) : 0.88 + 0.12 * (1 - Math.pow(1 - (p2 - 0.86) / 0.14, 3));
          }
          heroO = St;
          const creep = p2 >= 1 ? 1 - Math.exp(-Math.max(0, s.since(2) - 2.0) / 14) : 0;
          const tailAng = K(tailWob, 63.5 * dh, St) + creep * 2.2 * dh + (p2 >= 1 ? s.exit * 5.0 * dh : 0);

          // EXACT zero-interpenetration angles for all 6 dominoes!
          solveDominoAngles(Ut, tailAng, angles);

          // Rescale world inversely so active domino stays unit height = 1.0 (razor-sharp depth & shadow precision!)
          worldScale = b5(gt);
          propsGroup.scale.setScalar(1 / worldScale);
          U.uS.value = worldScale;
          U.uT.value = s.t;
          U.uSkyT.value = s.t + dtAcc * 0.5;
          U.uFr.value = Math.floor(s.t * 60) % 64;
          U.uFa.value = kt(heroO * 1.1);
          U.uGob.value = 0.72 * (1 - kt((gt - 2.5) / 3.0));
          U.uOut.value = 0;
          U.uFog.value = K(0.012, 0.018, gt / 5);
          // Original LBS bounce-light whiteout as giant white slab #6 encloses the camera lens!
          U.uBounce.value.set(0.42, 0.34, 0.28).lerp(tmpV.set(1.28, 1.28, 1.3), heroO);

          // Position & scale all 6 dominoes strictly at 1.5^k
          for (let k = 0; k < As; k++) {
            const sc = Math.exp(lh * (k - gt));
            q1.setFromAxisAngle(upV, jitter[k][0]);
            q2.setFromAxisAngle(zAxis, -angles[k]);
            mat4.compose(posV.set(uh * sc, 0, jitter[k][1] * sc * 0.5), q1.multiply(q2), scV.setScalar(sc));
            domInst.setMatrixAt(k, mat4);
          }
          domInst.instanceMatrix.needsUpdate = !0;

          // Sun direction (exact warm afternoon studio angle)
          const sunAz = -0.82;
          U.uL.value.set(-Math.cos(sunAz) * 0.914, 0.44, Math.sin(sunAz) * 0.914).normalize();

          // Camera tracking & Exact original LBS Beat 2 low-angle lens-crush underneath Domino #6!
          sampleCam(gt, camArr);
          let [cx, cy, cz, tx, ty, tz, fov] = camArr;
          const intro = s.k(0, -0.3, 3.2, bt.out3);
          const pre = 1 - kt(dtAcc / 1.8);
          cx += pre * ((1 - intro) * -0.32 + 0.04 * Math.sin(s.t * 0.14));
          cz += pre * ((1 - intro) * 0.48 + 0.05 * Math.sin(s.t * 0.17));
          cy += pre * (0.18 * (1 - intro) + 0.02 * Math.sin(s.t * 0.2));

          if (heroO > 0) {
            const Re = p2 * 5;
            const Ne = bt.io3(Ct(Re / 4.6));
            const Ge = uh;
            const yn = Math.sin(angles[5]);
            const si = Math.cos(angles[5]);
            cx = K(cx, Ge + 0.72, Ne);
            cy = K(cy, 0.1, Ne);
            cz = K(cz, 0, bt.io3(Ct(Re / 4.3)));
            const gi = K(0.4, 0.51, kt((Re - 2.5) / 2.5));
            const no = bt.io3(Ct((Re - 1.1) / 3.3));
            tx = K(tx, Ge + gi * yn, no);
            ty = K(ty, gi * si, no);
            tz = K(tz, 0, no);
            fov = K(fov, 69, bt.io3(Ct((Re - 0.6) / 3.6)));
          }

          cam.aspect = t.aspect;
          cam.fov = t.aspect < 1.77 ? fov * K(1, 1.16, Ct((1.777 - t.aspect) / 0.44)) : fov;
          cam.updateProjectionMatrix();

          lookV.set(tx, ty, tz);
          posV.set(cx, cy, cz).sub(lookV);
          posV.applyAxisAngle(upV, s.mouse.x * -0.055 * (1 - heroO * 0.65));
          posV.y += s.mouse.y * -0.032 * posV.length() * (1 - heroO * 0.65);
          posV.add(lookV);
          posV.y = Math.max(posV.y, 0.05);
          cam.position.copy(posV);
          cam.up.set(0, 1, 0);
          cam.lookAt(lookV);
          if (heroO > 0) {
            const Re = p2 * 5;
            cam.rotateY(0.2 * kt((Re - 0.4) / 1.5) * (1 - kt((Re - 2.7) / 1.4)));
          }

          // Micro camera shake on each domino strike + building low rumble during Beat 2 #6 topple
          let shX = 0,
            shY = 0;
          for (let k = 1; k < As; k++) {
            const age = dtAcc - STEP_TIMES[k];
            if (age > 0 && age < 1.4) {
              const amp = 0.0012 * Math.pow(1.22, k) * Math.exp(-age * 7.5);
              shX += amp * Si(age * 26 + k * 5);
              shY += amp * Si(age * 21 + k * 9 + 40);
            }
          }
          if (heroO > 0) {
            const rumb = 0.005 * bt.in3(Ct(heroO * 1.1)) * (1 - 0.8 * kt((p2 - 0.9) / 0.1));
            shX += rumb * Si(s.t * 13 + 30);
            shY += rumb * Si(s.t * 11);
          }
          cam.rotateX(shX);
          cam.rotateY(shY);
          cam.updateMatrixWorld();

          // Update shadow camera frustum tightly around active dominoes
          const shHalf = 4.6;
          const shDist = 18;
          tmpV.set(1.85, 0.4, 0.35);
          shCam.left = shCam.bottom = -shHalf;
          shCam.right = shCam.top = shHalf;
          shCam.near = 0.5;
          shCam.far = shDist + 14;
          shCam.position.copy(tmpV).addScaledVector(U.uL.value, shDist);
          shCam.up.set(0, 1, 0);
          shCam.lookAt(tmpV);
          shCam.updateMatrixWorld();
          shCam.updateProjectionMatrix();
          U.uShM.value
            .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
            .multiply(shCam.projectionMatrix)
            .multiply(mat4.copy(shCam.matrixWorld).invert());
          U.uShP.value.set(0.007, ((shDist + 14) * 0.035) / (2 * shHalf), 1.3 / shSize, 0.12 / (2 * shHalf));

          // Dust uniforms
          dustMesh.material.uniforms.uTm.value = dtAcc > 0 ? dtAcc : -1000 + s.t;
          dustMesh.material.uniforms.uKc.value = gt;
          dustMesh.material.uniforms.uApD.value = camArr[7];

          // ===== Typography & SelectBox =====
          const qLead = s.k(1, 0, 0.5, bt.lin);
          lead.show(s.k(0, 0.15, 1.6, bt.lin), { style: "rise", by: "glyph", q: qLead, stagger: 0.45 });
          leadSub.show(s.k(0, 1.0, 2.0, bt.lin), { style: "blur", q: qLead });

          // Original SelectBox locks onto Domino #1 during Beat 0 right before push!
          const selIn = s.k(0, 1.4, 2.1, bt.lin);
          const selOut = s.k(1, 0.55, 0.95, bt.lin);
          if (selIn > 0 && selOut < 1) {
            const sc0 = Math.exp(-lh * gt);
            const a0 = angles[0];
            let j = 0;
            for (const gx of [-ch, 0]) for (const gy of [0, 1]) for (const gz of [-T0 / 2, T0 / 2]) boxPts[j++].set((uh + gx) * sc0, gy * sc0, gz * sc0);
            const rc = ctx.rectOf(boxPts, cam, e);
            const [px0, py0] = projectPt(uh * sc0, 0, 0);
            const [px1, py1] = projectPt(uh * sc0 + Math.sin(a0) * sc0, Math.cos(a0) * sc0, 0);
            const ang = Math.atan2(px1 - px0, py0 - py1);
            const pad = 16 + 3 * Math.sin(s.t * 2.1);
            sel.set(rc.x - pad, rc.y - pad, rc.w + pad * 2, rc.h + pad * 2, ang).appear(selIn);
            if (selOut > 0) sel.alpha(1 - selOut);
          } else {
            sel.alpha(0);
          }

          // Clean floating step labels during Beat 1 (one active step at a time — zero PPT cards!)
          const activeStep = s.beat === 1 ? Math.min(4, Math.floor(Ut)) : -1;
          stepLabels.forEach((sl, idx) => {
            if (s.beat === 1 && idx < 5) {
              const tStart = idx === 0 ? 0.15 : STEP_TIMES[idx] - 0.12;
              const tEnd = idx < 4 ? STEP_TIMES[idx + 1] - 0.18 : 99;
              const pIn = Ct((dtAcc - tStart) / 0.45);
              const pOut = Math.max(s.k(2, 0, 0.45, bt.lin), Ct((dtAcc - tEnd) / 0.35));
              const vis = pIn > 0 && pOut < 1;
              if (!vis) {
                sl.num.mesh.visible = sl.title.mesh.visible = sl.desc.mesh.visible = !1;
              } else {
                sl.num.show(pIn, { style: "rise", q: pOut });
                sl.title.show(pIn, { style: "rise", by: "glyph", q: pOut, stagger: 0.35 });
                sl.desc.show(Ct(pIn * 1.15 - 0.15), { style: "blur", q: pOut });
              }
            } else {
              sl.num.mesh.visible = sl.title.mesh.visible = sl.desc.mesh.visible = !1;
            }
          });

          // Beat 2 final hero caption appears early then clears gracefully as giant white Domino #6 engulfs the lens for P16 slam!
          const qFin = s.k(2, 2.75, 3.65, bt.lin);
          finalTitle.show(s.k(2, 0.25, 1.2, bt.lin), { style: "rise", by: "glyph", q: qFin, stagger: 0.4 });
          finalSub.show(s.k(2, 0.75, 1.65, bt.lin), { style: "blur", q: qFin });

          // Authentic domino wood-clack SFX on every impact!
          if (s.dt > 0 && s.beat >= 1 && Ut > Ot && Ut - Ot < 2.5) {
            const prevI = Math.floor(Ot),
              curI = Math.floor(Ut);
            for (let k = prevI + 1; k <= curI; k++) {
              ctx.sfx("domino", { pitch: 1.85 * Math.pow(2, (rR(k) / 12) * 0.42), gain: 0.42 + 0.08 * k });
              if (k === 5) ctx.sfx("thud", { gain: 0.45, pitch: 0.85 });
            }
          }
          Ot = Ut;
        },
        render(out, s) {
          // 1. Shadow map pass
          const prevVis = [floorMesh.visible, skyMesh.visible];
          floorMesh.visible = skyMesh.visible = !1;
          scene.overrideMaterial = shMatOverride;
          n.setRenderTarget(rtSh);
          n.setClearColor(0xffffff, 1);
          n.clear(!0, !0, !1);
          n.render(scene, shCam);
          scene.overrideMaterial = null;
          [floorMesh.visible, skyMesh.visible] = prevVis;

          // 2. Main scene pass (with depthTexture)
          const tanY = Math.tan((cam.fov * dh) / 2);
          const tanX = tanY * cam.aspect;
          const m = cam.matrixWorld.elements;
          skyU.uR.value.set(m[0], m[1], m[2]).multiplyScalar(tanX);
          skyU.uU.value.set(m[4], m[5], m[6]).multiplyScalar(tanY);
          skyU.uF.value.set(-m[8], -m[9], -m[10]);
          t.draw(scene, cam, rtScene);

          // 3. SSAO + bilateral blur
          passAo.u.uTan.value.set(tanX, tanY);
          passAo.u.uRad.value = 0.32;
          passAo.render(rtAo1);
          passAoBlur.render(rtAo2);

          // 4. Sunlit dust motes & impact dust puffs
          const dU = dustMesh.material.uniforms;
          dU.uR2.value.set(rtDust.width, rtDust.height);
          dU.uLv.value.copy(U.uL.value).transformDirection(cam.matrixWorldInverse);
          const focDist = tmpV.set(1.31, 0.5, 0).distanceTo(cam.position);
          dU.uFocD.value = focDist;
          dU.uAsp.value.set(0, 0.25 / tanY);
          t.draw(dustScene, cam, rtDust, { color: 0, alpha: 0 });

          // 5. Macro Depth-of-Field bokeh
          const ap = camArr[7];
          passCoc.u.uFoc.value = focDist;
          passCoc.u.uAp.value = ap;
          passCoc.u.uMaxC.value = Math.max(5e-4, Math.min(0.028, ap * 1.15));
          passCoc.render(rtCoc);
          passDof.u.uMaxC.value = passCoc.u.uMaxC.value;
          passDof.u.uTime.value = U.uFr.value;
          passDof.render(rtDof);
          passComp.render(rtComp);

          // 6. Original LBS golden-hour AgX post-processing
          t.post(rtComp, out, {
            exposure: 0.68,
            bloom: 0.2,
            threshold: 2.8,
            radius: 0.9,
            tone: "agx",
            contrast: 1.24,
            saturation: 1.14,
            vignette: 0.16,
            grain: 0.02,
            gain: [1.03, 1, 0.965],
            time: s.t,
          });
          ov.render(out);
        },
      };
    },
  };
})();
