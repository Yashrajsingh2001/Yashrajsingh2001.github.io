/*
 * Procedural botanical / traditional illustrations (SVG, watercolour-style).
 * Rendered into elements with [data-art]. No external image assets needed.
 */
(function () {
  "use strict";

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const f = (n) => Math.round(n * 10) / 10;

  /* ---------- shared defs (gradients + watercolour filters) ---------- */
  const DEFS = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
  <linearGradient id="gPinkL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8E8E2"/><stop offset="1" stop-color="#EAC5BD"/></linearGradient>
  <linearGradient id="gPink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1D3CC"/><stop offset="1" stop-color="#D89A9A"/></linearGradient>
  <linearGradient id="gPinkD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E5ADA9"/><stop offset="1" stop-color="#B66670"/></linearGradient>
  <linearGradient id="gRose" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6B0AE"/><stop offset="1" stop-color="#A95A68"/></linearGradient>
  <linearGradient id="gRoseD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C77985"/><stop offset="1" stop-color="#793E48"/></linearGradient>
  <linearGradient id="gLeaf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#6E774B"/><stop offset="1" stop-color="#ABB08A"/></linearGradient>
  <linearGradient id="gLeafD" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#555E3B"/><stop offset="1" stop-color="#8B946A"/></linearGradient>
  <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E6D194"/><stop offset=".5" stop-color="#B69A5A"/><stop offset="1" stop-color="#8A7237"/></linearGradient>
  <linearGradient id="gMari" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7D774"/><stop offset="1" stop-color="#D8801F"/></linearGradient>
  <linearGradient id="gMariD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0B845"/><stop offset="1" stop-color="#BF6A18"/></linearGradient>
  <linearGradient id="gSkin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EDB27A"/><stop offset="1" stop-color="#CB7E48"/></linearGradient>
  <linearGradient id="gLotus" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE4E2"/><stop offset="1" stop-color="#D68A9A"/></linearGradient>
  <linearGradient id="gStone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBF7EC"/><stop offset="1" stop-color="#E6D9BE"/></linearGradient>
  <radialGradient id="gHalo"><stop offset="0" stop-color="#F2E1A8" stop-opacity=".95"/><stop offset=".7" stop-color="#D9C37E" stop-opacity=".45"/><stop offset="1" stop-color="#B69A5A" stop-opacity="0"/></radialGradient>
  <radialGradient id="gShade"><stop offset="0" stop-color="#793E48" stop-opacity=".35"/><stop offset="1" stop-color="#793E48" stop-opacity="0"/></radialGradient>
  <filter id="fSketch" x="-4%" y="-4%" width="108%" height="108%">
    <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="9" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6"/>
  </filter>
  <filter id="fWater" x="-8%" y="-8%" width="116%" height="116%">
    <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="4.5" result="d"/>
    <feGaussianBlur in="d" stdDeviation=".35"/>
  </filter>
</defs></svg>`;

  /* ---------- primitives ---------- */
  function petalPath(L, W, r) {
    const j = () => (r() - 0.5) * L * 0.06;
    return `M0 0 C${f(-W * 0.9)} ${f(-L * 0.15)} ${f(-W * 1.1)} ${f(-L * 0.7)} ${f(-W * 0.55 + j())} ${f(-L * 0.92)} Q${f(-W * 0.3)} ${f(-L * 1.04 + j())} ${f(-W * 0.1)} ${f(-L * 0.96)} Q0 ${f(-L * 1.03 + j())} ${f(W * 0.1)} ${f(-L * 0.96)} Q${f(W * 0.3)} ${f(-L * 1.04 + j())} ${f(W * 0.55 + j())} ${f(-L * 0.92)} C${f(W * 1.1)} ${f(-L * 0.7)} ${f(W * 0.9)} ${f(-L * 0.15)} 0 0Z`;
  }
  function roundPetal(L, W) {
    return `M0 0 C${f(-W)} ${f(-L * 0.2)} ${f(-W * 1.1)} ${f(-L * 0.9)} 0 ${f(-L)} C${f(W * 1.1)} ${f(-L * 0.9)} ${f(W)} ${f(-L * 0.2)} 0 0Z`;
  }
  function pointPetal(L, W) {
    return `M0 0 C${f(-W)} ${f(-L * 0.3)} ${f(-W * 0.8)} ${f(-L * 0.75)} 0 ${f(-L)} C${f(W * 0.8)} ${f(-L * 0.75)} ${f(W)} ${f(-L * 0.3)} 0 0Z`;
  }

  function peony(cx, cy, R, seed, tone) {
    const r = rng(seed);
    const light = tone === "blush";
    const rings = [
      [9, 1, 0.5, light ? "gPinkL" : "gPink"],
      [8, 0.82, 0.5, light ? "gPinkL" : "gPink"],
      [7, 0.64, 0.5, light ? "gPink" : "gPinkD"],
      [6, 0.46, 0.48, "gPinkD"],
      [5, 0.3, 0.45, "gPinkD"],
    ];
    let s = `<g transform="translate(${cx} ${cy}) rotate(${f(r() * 360)})">`;
    rings.forEach(([n, lf, wf, g]) => {
      const off = r() * 360;
      for (let i = 0; i < n; i++) {
        const a = off + (i * 360) / n + (r() - 0.5) * 16;
        const L = R * lf * (0.9 + r() * 0.2);
        const W = L * wf;
        s += `<g transform="rotate(${f(a)})"><path d="${petalPath(L, W, r)}" fill="url(#${g})" stroke="#793E48" stroke-opacity=".3" stroke-width=".8"/><path d="M0 ${f(-L * 0.1)} Q${f((r() - 0.5) * W * 0.4)} ${f(-L * 0.5)} ${f((r() - 0.5) * W * 0.3)} ${f(-L * 0.82)}" stroke="#793E48" stroke-opacity=".2" fill="none" stroke-width=".7"/></g>`;
      }
    });
    s += `<circle r="${f(R * 0.24)}" fill="url(#gShade)"/>`;
    for (let i = 0; i < 16; i++) {
      const a = r() * Math.PI * 2;
      const d = R * 0.12 * r();
      s += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(R * 0.025 + 0.5)}" fill="#B69A5A"/>`;
    }
    return s + "</g>";
  }

  function rose(cx, cy, R, seed) {
    const r = rng(seed);
    let s = `<g transform="translate(${cx} ${cy}) rotate(${f(r() * 360)})">`;
    s += `<circle r="${f(R * 0.95)}" fill="url(#gShade)"/>`;
    [
      [6, 1, 0.58, "gRose"],
      [5, 0.72, 0.56, "gRose"],
      [4, 0.46, 0.55, "gRoseD"],
    ].forEach(([n, lf, wf, g]) => {
      const off = r() * 360;
      for (let i = 0; i < n; i++) {
        const a = off + (i * 360) / n;
        const L = R * lf;
        s += `<g transform="rotate(${f(a)}) translate(0 ${f(-R * 0.1 * lf)})"><path d="${roundPetal(L, L * wf)}" fill="url(#${g})" stroke="#793E48" stroke-opacity=".35" stroke-width=".8"/></g>`;
      }
    });
    s += `<path d="M0 ${f(-R * 0.14)} C${f(R * 0.2)} ${f(-R * 0.14)} ${f(R * 0.2)} ${f(R * 0.14)} 0 ${f(R * 0.14)} C${f(-R * 0.12)} ${f(R * 0.14)} ${f(-R * 0.12)} ${f(-R * 0.04)} ${f(R * 0.02)} ${f(-R * 0.04)}" fill="none" stroke="#793E48" stroke-opacity=".6" stroke-width="1"/>`;
    return s + "</g>";
  }

  function leaf(L, W, g) {
    let s = `<path d="M0 0 C${f(-W)} ${f(-L * 0.25)} ${f(-W * 0.8)} ${f(-L * 0.8)} 0 ${f(-L)} C${f(W * 0.8)} ${f(-L * 0.8)} ${f(W)} ${f(-L * 0.25)} 0 0Z" fill="url(#${g || "gLeaf"})" stroke="#454633" stroke-opacity=".3" stroke-width=".7"/><path d="M0 0 L0 ${f(-L * 0.95)}" stroke="#454633" stroke-opacity=".35" stroke-width=".8"/>`;
    [0.25, 0.45, 0.65].forEach((k) => {
      s += `<path d="M0 ${f(-L * k)} L${f(W * 0.55)} ${f(-L * (k + 0.12))} M0 ${f(-L * k)} L${f(-W * 0.55)} ${f(-L * (k + 0.12))}" stroke="#454633" stroke-opacity=".22" stroke-width=".6" fill="none"/>`;
    });
    return s;
  }

  function sprig(angle, len, seed) {
    const r = rng(seed);
    const bend = (r() - 0.5) * len * 0.3;
    let s = `<g transform="rotate(${f(angle)})"><path d="M0 0 Q${f(bend)} ${f(-len / 2)} 0 ${f(-len)}" fill="none" stroke="#5F6842" stroke-width="2.2" stroke-linecap="round"/>`;
    const n = 7;
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1);
      const x = 2 * (1 - t) * t * bend;
      const y = -t * len;
      const side = i % 2 ? 1 : -1;
      const size = len * 0.17 * (1.15 - t * 0.55) * (0.9 + r() * 0.25);
      const g = r() > 0.5 ? "gLeaf" : "gLeafD";
      s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(side * (38 + r() * 22))})">${leaf(size, size * 0.38, g)}</g>`;
    }
    s += `<g transform="translate(0 ${f(-len)})">${leaf(len * 0.1, len * 0.04, "gLeaf")}</g></g>`;
    return s;
  }

  function wildflower(cx, cy, r0, seed, color) {
    const r = rng(seed);
    const fill = color || "#F6E6E1";
    let s = `<g transform="translate(${cx} ${cy}) rotate(${f(r() * 72)})">`;
    for (let i = 0; i < 5; i++) {
      s += `<circle cx="${f(Math.cos((i * 2 * Math.PI) / 5) * r0 * 0.55)}" cy="${f(Math.sin((i * 2 * Math.PI) / 5) * r0 * 0.55)}" r="${f(r0 * 0.5)}" fill="${fill}" stroke="#793E48" stroke-opacity=".28" stroke-width=".7"/>`;
    }
    return s + `<circle r="${f(r0 * 0.22)}" fill="#B69A5A"/></g>`;
  }

  function marigold(cx, cy, R, seed) {
    const r = rng(seed);
    let s = `<g transform="translate(${cx} ${cy}) rotate(${f(r() * 360)})">`;
    [
      [15, 1, 0.3, "gMari"],
      [13, 0.76, 0.3, "gMariD"],
      [11, 0.54, 0.3, "gMari"],
      [8, 0.32, 0.3, "gMariD"],
    ].forEach(([n, lf, wf, g]) => {
      const off = r() * 360;
      for (let i = 0; i < n; i++) {
        const L = R * lf * (0.9 + r() * 0.2);
        s += `<g transform="rotate(${f(off + (i * 360) / n)})"><path d="${petalPath(L, L * wf * 1.6, r)}" fill="url(#${g})" stroke="#9A5410" stroke-opacity=".3" stroke-width=".7"/></g>`;
      }
    });
    return (
      s + `<circle r="${f(R * 0.1)}" fill="#8A4B0F" fill-opacity=".6"/></g>`
    );
  }

  /* ---------- compositions ---------- */
  function bouquet(seed) {
    const r = rng(seed);
    let s = `<svg viewBox="0 0 400 400" overflow="visible" aria-hidden="true" focusable="false"><g filter="url(#fWater)">`;
    [
      [104, 340],
      [118, 270],
      [132, 390],
      [146, 300],
      [160, 350],
      [172, 250],
      [90, 235],
    ].forEach(([a, l], i) => (s += sprig(a, l, seed + i * 7)));
    // wildflowers on stems out toward edges
    [
      [330, 70, 14],
      [372, 110, 11],
      [70, 335, 13],
      [95, 375, 11],
      [305, 160, 10],
      [150, 320, 9],
    ].forEach(
      ([x, y, rr], i) =>
        (s += wildflower(
          x,
          y,
          rr,
          seed + 30 + i,
          i % 2 ? "#F6E6E1" : "#EAC5BD"
        ))
    );
    s += peony(112, 108, 96, seed + 1);
    s += peony(262, 40, 58, seed + 2, "blush");
    s += peony(36, 262, 60, seed + 3, "blush");
    s += rose(205, 192, 44, seed + 4);
    s += rose(176, 30, 26, seed + 5);
    s += rose(30, 160, 28, seed + 6);
    s += rose(300, 112, 22, seed + 8);
    for (let i = 0; i < 8; i++) {
      s += wildflower(
        60 + r() * 260,
        60 + r() * 260,
        5 + r() * 4,
        seed + 40 + i,
        "#F3DAD3"
      );
    }
    return s + "</g></svg>";
  }

  function lotusPetalSet(cx, cy, angles, L, W, rowSeed) {
    const r = rng(rowSeed);
    let s = "";
    angles.forEach((a) => {
      const l = L * (0.94 + r() * 0.12);
      s += `<g transform="translate(${cx} ${cy}) rotate(${a})"><path d="${pointPetal(l, W)}" fill="url(#gLotus)" stroke="#793E48" stroke-opacity=".35" stroke-width=".9"/><path d="M0 ${f(-l * 0.1)} Q0 ${f(-l * 0.5)} 0 ${f(-l * 0.85)}" stroke="#793E48" stroke-opacity=".22" fill="none" stroke-width=".7"/></g>`;
    });
    return s;
  }

  function ganesha() {
    const gold = "url(#gGold)";
    let s = `<svg viewBox="0 0 300 350" role="img" aria-label="Lord Ganesha seated on a pink lotus"><g filter="url(#fWater)">`;
    // halo
    s += `<circle cx="150" cy="128" r="124" fill="url(#gHalo)"/><circle cx="150" cy="128" r="104" fill="none" stroke="#B69A5A" stroke-width="1.4" stroke-opacity=".75"/><circle cx="150" cy="128" r="96" fill="none" stroke="#B69A5A" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>`;
    // lotus (back)
    s += lotusPetalSet(
      150,
      322,
      [-82, -62, -42, -22, 22, 42, 62, 82, 0],
      100,
      27,
      11
    );
    // lap + feet
    s += `<ellipse cx="150" cy="284" rx="92" ry="36" fill="#793E48" stroke="${gold}" stroke-width="2.5"/>`;
    s += `<path d="M70 290 Q150 316 230 290" fill="none" stroke="${gold}" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round"/>`;
    s += `<ellipse cx="100" cy="304" rx="26" ry="11" fill="url(#gSkin)" stroke="#8A4B24" stroke-opacity=".4"/><ellipse cx="200" cy="304" rx="26" ry="11" fill="url(#gSkin)" stroke="#8A4B24" stroke-opacity=".4"/>`;
    // belly
    s += `<ellipse cx="150" cy="224" rx="68" ry="70" fill="url(#gSkin)" stroke="#8A4B24" stroke-opacity=".35"/><circle cx="150" cy="236" r="3" fill="#A8603A"/>`;
    s += `<path d="M84 250 Q150 276 216 250 L224 276 Q150 304 76 276Z" fill="#793E48" stroke="${gold}" stroke-width="2"/>`;
    // arms
    const arm = (d) =>
      `<path d="${d}" fill="none" stroke="#C8773F" stroke-width="22" stroke-linecap="round"/><path d="${d}" fill="none" stroke="url(#gSkin)" stroke-width="17" stroke-linecap="round"/>`;
    s +=
      arm("M106 182 Q70 172 62 140") +
      arm("M194 182 Q230 172 238 140") +
      arm("M92 214 Q64 244 90 266") +
      arm("M208 214 Q238 216 230 188");
    // upper-left: lotus bud
    s += `<g transform="translate(60 130)"><circle r="12" fill="url(#gSkin)"/><g transform="translate(0 -6)">${lotusPetalSet(0, 0, [-30, 0, 30], 24, 7, 3)}</g></g>`;
    // upper-right: goad
    s += `<g transform="translate(240 130)"><circle r="12" fill="url(#gSkin)"/><path d="M0 4 V-44" stroke="${gold}" stroke-width="3.5" stroke-linecap="round"/><path d="M0 -44 q16 -2 12 -18 q-6 8 -12 6" fill="${gold}"/></g>`;
    // lower-left: modak bowl
    s += `<g transform="translate(92 268)"><circle r="12" fill="url(#gSkin)"/><path d="M-4 -2 Q22 -4 44 -2 Q40 16 20 16 Q0 16 -4 -2Z" fill="${gold}" stroke="#8A7237" stroke-width=".8"/><circle cx="12" cy="-8" r="7" fill="#E9B24E"/><circle cx="26" cy="-9" r="7" fill="#D99A38"/><circle cx="20" cy="-16" r="6" fill="#EDBD5E"/></g>`;
    // lower-right: blessing
    s += `<g transform="translate(232 184)"><circle r="14" fill="url(#gSkin)" stroke="#8A4B24" stroke-opacity=".3"/><circle r="4.5" fill="#D89A9A"/><path d="M-9 -10 v-10 M-3 -13 v-12 M3 -13 v-12 M9 -10 v-10" stroke="#C8773F" stroke-width="4.5" stroke-linecap="round"/></g>`;
    // jewellery
    s +=
      `<path d="M98 170 Q150 222 202 170" fill="none" stroke="${gold}" stroke-width="5" stroke-linecap="round"/>` +
      [
        [116, 190],
        [133, 204],
        [150, 208],
        [167, 204],
        [184, 190],
      ]
        .map(
          ([x, y]) =>
            `<circle cx="${x}" cy="${y}" r="4.2" fill="#793E48" stroke="${gold}"/>`
        )
        .join("");
    s += `<path d="M118 160 L178 262" stroke="#F8F4E8" stroke-width="1.8" stroke-opacity=".85"/>`;
    // ears
    const ear = (cx, rot) =>
      `<g transform="rotate(${rot} ${cx} 122)"><ellipse cx="${cx}" cy="122" rx="36" ry="54" fill="#CF8450" stroke="#8A4B24" stroke-opacity=".35"/><ellipse cx="${cx}" cy="122" rx="25" ry="41" fill="#EAC5BD" fill-opacity=".75" stroke="${gold}" stroke-width="1.4" stroke-dasharray="1.5 3.5"/><path d="M${cx} 92 V152" stroke="#B66670" stroke-opacity=".35"/></g>`;
    s += ear(88, -14) + ear(212, 14);
    // head
    s += `<ellipse cx="150" cy="116" rx="52" ry="48" fill="url(#gSkin)" stroke="#8A4B24" stroke-opacity=".35"/>`;
    s += `<circle cx="120" cy="128" r="9" fill="#D89A9A" fill-opacity=".35"/><circle cx="180" cy="128" r="9" fill="#D89A9A" fill-opacity=".35"/>`;
    // trunk
    const tr = "M150 108 C154 150 142 184 116 188 C98 190 94 172 108 168";
    s += `<path d="${tr}" fill="none" stroke="#C8773F" stroke-width="28" stroke-linecap="round"/><path d="${tr}" fill="none" stroke="url(#gSkin)" stroke-width="21" stroke-linecap="round"/><path d="${tr}" fill="none" stroke="#A8603A" stroke-opacity=".4" stroke-width="22" stroke-dasharray="1.6 9"/>`;
    // tusk
    s += `<path d="M166 142 Q186 148 182 170" fill="none" stroke="#B69A5A" stroke-opacity=".6" stroke-width="9" stroke-linecap="round"/><path d="M166 142 Q186 148 182 170" fill="none" stroke="#F8F4E8" stroke-width="6.5" stroke-linecap="round"/>`;
    // eyes
    s += `<path d="M124 106 Q133 99 142 106 Q133 112 124 106Z" fill="#fff" stroke="#454633" stroke-width="1"/><circle cx="133" cy="106" r="2.8" fill="#2B2418"/><path d="M158 106 Q167 99 176 106 Q167 112 158 106Z" fill="#fff" stroke="#454633" stroke-width="1"/><circle cx="167" cy="106" r="2.8" fill="#2B2418"/><path d="M121 98 Q133 90 144 98 M156 98 Q167 90 179 98" fill="none" stroke="#454633" stroke-width="1.6" stroke-linecap="round"/>`;
    // tilak
    s += `<path d="M141 76 Q150 98 159 76" fill="none" stroke="#793E48" stroke-width="3" stroke-linecap="round"/><circle cx="150" cy="84" r="2.4" fill="#B69A5A"/>`;
    // crown
    s += `<path d="M104 80 L112 40 L130 64 L150 20 L170 64 L188 40 L196 80 Q150 92 104 80Z" fill="${gold}" stroke="#8A7237" stroke-width="1.2"/><path d="M106 78 Q150 90 194 78" fill="none" stroke="#793E48" stroke-width="2.4"/>`;
    s += [
      [150, 46, 4.6],
      [124, 66, 3.4],
      [176, 66, 3.4],
      [112, 52, 2.4],
      [188, 52, 2.4],
    ]
      .map(
        ([x, y, rr]) =>
          `<circle cx="${x}" cy="${y}" r="${rr}" fill="#793E48" stroke="#F2E1A8" stroke-width=".8"/>`
      )
      .join("");
    // lotus (front)
    s += lotusPetalSet(
      150,
      336,
      [-70, -50, -30, -10, 10, 30, 50, 70],
      52,
      20,
      21
    );
    return s + "</g></svg>";
  }

  function garland() {
    const r = rng(77);
    let s = `<svg viewBox="0 0 1200 230" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false"><g filter="url(#fWater)">`;
    s += `<path d="M0 6 Q300 22 600 6 T1200 6" fill="none" stroke="#B69A5A" stroke-width="2"/>`;
    for (let x = 12, i = 0; x < 1200; x += 22, i++) {
      s += `<g transform="translate(${x} ${8 + (i % 2) * 2}) rotate(${i % 2 ? 160 : 200})">${leaf(24, 9, i % 3 ? "gLeaf" : "gLeafD")}</g>`;
    }
    let k = 0;
    for (let x = 40; x < 1200; x += 58 + r() * 18, k++) {
      const len = 38 + r() * 125;
      s += `<path d="M${f(x)} 8 V${f(len)}" stroke="#B69A5A" stroke-width="1.3" stroke-dasharray="1 6" stroke-linecap="round"/>`;
      for (let y = 26; y < len - 12; y += 22)
        s += `<circle cx="${f(x)}" cy="${y}" r="3.4" fill="url(#gGold)"/>`;
      s +=
        k % 3 === 0
          ? marigold(f(x), f(len + 4), 13, 100 + k)
          : k % 3 === 1
            ? rose(f(x), f(len + 4), 14, 200 + k)
            : wildflower(f(x), f(len + 4), 14, 300 + k, "#EAC5BD");
      s += `<g transform="translate(${f(x)} ${f(len + 14)}) rotate(180)">${leaf(14, 5, "gLeaf")}</g>`;
    }
    return s + "</g></svg>";
  }

  function monogram(a, b) {
    return `<svg viewBox="0 0 200 200" role="img" aria-label="Monogram ${a} and ${b}">
      <circle cx="100" cy="100" r="94" fill="none" stroke="url(#gGold)" stroke-width="1.8"/>
      <circle cx="100" cy="100" r="88" fill="none" stroke="url(#gGold)" stroke-width=".7"/>
      <g fill="url(#gGold)"><path d="M100 2 l4 6 l-4 6 l-4 -6z"/><path d="M100 186 l4 6 l-4 6 l-4 -6z"/><path d="M2 100 l6 -4 l6 4 l-6 4z"/><path d="M186 100 l6 -4 l6 4 l-6 4z"/></g>
      <g opacity=".95">${[0, 1, 2, 3, 4, 5].map((i) => `<g transform="translate(100 100) rotate(${-150 + i * 17}) translate(0 -80) rotate(${i % 2 ? 50 : -50})">${leaf(18, 6, "gLeaf")}</g><g transform="translate(100 100) rotate(${150 - i * 17}) translate(0 -80) rotate(${i % 2 ? -50 : 50})">${leaf(18, 6, "gLeaf")}</g>`).join("")}</g>
      <text x="78" y="112" text-anchor="middle" font-family="'Cormorant Garamond',serif" font-style="italic" font-weight="500" font-size="74" fill="url(#gGold)">${a}</text>
      <text x="124" y="128" text-anchor="middle" font-family="'Cormorant Garamond',serif" font-style="italic" font-weight="500" font-size="74" fill="url(#gGold)">${b}</text>
      <text x="100" y="150" text-anchor="middle" font-family="'Cinzel',serif" font-size="15" fill="#793E48">&amp;</text>
    </svg>`;
  }

  function bar() {
    return `<svg viewBox="0 0 320 16" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <line x1="0" y1="8" x2="136" y2="8" stroke="url(#gGold)" stroke-width="1.6"/><line x1="0" y1="12" x2="120" y2="12" stroke="url(#gGold)" stroke-width=".7"/>
      <line x1="184" y1="8" x2="320" y2="8" stroke="url(#gGold)" stroke-width="1.6"/><line x1="200" y1="12" x2="320" y2="12" stroke="url(#gGold)" stroke-width=".7"/>
      <path d="M160 1 L168 8 L160 15 L152 8Z" fill="url(#gGold)"/><circle cx="142" cy="8" r="2" fill="url(#gGold)"/><circle cx="178" cy="8" r="2" fill="url(#gGold)"/></svg>`;
  }
  function divider() {
    return `<svg viewBox="0 0 160 14" aria-hidden="true" focusable="false"><line x1="0" y1="7" x2="62" y2="7" stroke="url(#gGold)" stroke-width="1"/><line x1="98" y1="7" x2="160" y2="7" stroke="url(#gGold)" stroke-width="1"/><path d="M80 1 L86 7 L80 13 L74 7Z" fill="url(#gGold)"/><circle cx="68" cy="7" r="1.8" fill="url(#gGold)"/><circle cx="92" cy="7" r="1.8" fill="url(#gGold)"/></svg>`;
  }

  /* ---------- palace / architecture ---------- */
  function palace(full) {
    const stroke = "#8A7237";
    const jali = `<pattern id="pJali${full ? "F" : "S"}" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M5 0 L10 5 L5 10 L0 5Z" fill="none" stroke="${stroke}" stroke-opacity=".45" stroke-width=".6"/></pattern>`;
    const pid = `url(#pJali${full ? "F" : "S"})`;
    const tower = (x) => `<g transform="translate(${x} 0)">
      <rect x="0" y="140" width="52" height="110" fill="url(#gStone)" stroke="${stroke}" stroke-width="1.2"/><rect x="8" y="150" width="36" height="60" fill="${pid}" stroke="${stroke}" stroke-width=".8"/>
      <path d="M8 212 V176 Q26 150 44 176 V212Z" fill="#793E48" fill-opacity=".16" stroke="${stroke}" stroke-width=".8"/>
      <rect x="4" y="124" width="44" height="18" fill="url(#gStone)" stroke="${stroke}"/>
      ${[8, 22, 36].map((px) => `<rect x="${px}" y="104" width="6" height="22" fill="url(#gStone)" stroke="${stroke}" stroke-width=".8"/>`).join("")}
      <path d="M4 106 Q26 62 48 106Z" fill="url(#gGold)" stroke="${stroke}" stroke-width="1"/><path d="M26 66 V46" stroke="${stroke}" stroke-width="1.4"/><circle cx="26" cy="44" r="3" fill="url(#gGold)"/></g>`;
    return `<svg viewBox="0 0 300 262" role="img" aria-label="Illustration of a traditional Indian palace facade"><defs>${jali}</defs><g filter="url(#fSketch)">
      <rect x="20" y="248" width="260" height="8" fill="url(#gStone)" stroke="${stroke}"/>
      ${tower(30)}${tower(218)}
      <rect x="82" y="130" width="136" height="118" fill="url(#gStone)" stroke="${stroke}" stroke-width="1.3"/>
      <rect x="82" y="112" width="136" height="20" fill="url(#gStone)" stroke="${stroke}"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${88 + i * 16} 112 q4 -10 8 0" fill="none" stroke="${stroke}" stroke-width=".8"/>`).join("")}
      <path d="M112 248 V160 Q112 120 150 92 Q188 120 188 160 V248Z" fill="#793E48" fill-opacity=".18" stroke="${stroke}" stroke-width="1.6"/>
      <path d="M122 248 V166 Q122 132 150 108 Q178 132 178 166 V248Z" fill="${pid}" stroke="${stroke}" stroke-width="1"/>
      <path d="M100 130 q4 -10 8 0 M192 130 q4 -10 8 0" stroke="${stroke}" fill="none"/>
      <path d="M96 114 Q150 -14 204 114Z" fill="url(#gGold)" stroke="${stroke}" stroke-width="1.2"/>
      <path d="M150 26 V6" stroke="${stroke}" stroke-width="1.5"/><circle cx="150" cy="4" r="3.4" fill="url(#gGold)"/>
      <path d="M112 94 Q150 40 188 94" fill="none" stroke="#F8F4E8" stroke-opacity=".5" stroke-width="1.4"/>
    </g>${
      full
        ? '<g filter="url(#fWater)">' +
          [
            [22, 244, 20],
            [278, 244, 20],
          ]
            .map(([x, y, rr], i) => peony(x, y, rr, 900 + i, "blush"))
            .join("") +
          "</g>"
        : ""
    }</svg>`;
  }

  /* ---------- event art ---------- */
  function paisley(L) {
    return `M0 0 C${f(L * 0.55)} ${f(-L * 0.1)} ${f(L * 0.62)} ${f(-L * 0.85)} 0 ${f(-L)} C${f(-L * 0.12)} ${f(-L * 0.8)} ${f(L * 0.08)} ${f(-L * 0.6)} ${f(L * 0.1)} ${f(-L * 0.45)} C${f(L * 0.1)} ${f(-L * 0.25)} ${f(-L * 0.12)} ${f(-L * 0.1)} 0 0Z`;
  }
  function eventArt(id) {
    const wrap = (inner) =>
      `<svg viewBox="0 0 220 220" aria-hidden="true" focusable="false"><g filter="url(#fWater)">${inner}</g></svg>`;
    if (id === "mehndi") {
      let s = "";
      for (let i = 0; i < 12; i++) {
        s += `<g transform="translate(110 110) rotate(${i * 30}) translate(0 -34)"><path d="${paisley(46)}" fill="#A5AA83" fill-opacity=".25" stroke="#737B50" stroke-width="1.4"/><circle cx="6" cy="-26" r="2.4" fill="#737B50"/><path d="M2 -10 Q10 -20 6 -34" fill="none" stroke="#737B50" stroke-width=".9"/></g>`;
      }
      s += `<circle cx="110" cy="110" r="102" fill="none" stroke="#737B50" stroke-width="1" stroke-dasharray="1 5" stroke-linecap="round"/>`;
      for (let i = 0; i < 8; i++)
        s += `<g transform="translate(110 110) rotate(${i * 45})"><path d="${pointPetal(36, 12)}" fill="#EAC5BD" fill-opacity=".55" stroke="#793E48" stroke-opacity=".5" stroke-width="1"/></g>`;
      s += `<circle cx="110" cy="110" r="9" fill="url(#gGold)"/><circle cx="110" cy="110" r="44" fill="none" stroke="#737B50" stroke-width=".8"/>`;
      for (let i = 0; i < 24; i++)
        s += `<circle cx="${f(110 + Math.cos((i * Math.PI) / 12) * 50)}" cy="${f(110 + Math.sin((i * Math.PI) / 12) * 50)}" r="1.6" fill="#737B50"/>`;
      return wrap(s);
    }
    if (id === "haldi") {
      let s = "";
      [
        [40, 160, 24],
        [190, 70, 30],
      ].forEach(
        ([x, y, a], i) =>
          (s += `<g transform="translate(${x} ${y}) rotate(${a})">${sprig(0, 70, 5 + i)}</g>`)
      );
      [
        [190, 150, 90],
        [40, 60, 74],
      ].forEach(
        ([x, y, a], i) =>
          (s += `<g transform="translate(${x} ${y}) rotate(${a})">${sprig(0, 60, 15 + i)}</g>`)
      );
      s +=
        marigold(110, 112, 54, 51) +
        marigold(52, 150, 32, 52) +
        marigold(168, 64, 34, 53) +
        marigold(170, 160, 24, 54) +
        marigold(56, 62, 22, 55);
      s +=
        wildflower(122, 190, 8, 56, "#F6E6E1") +
        wildflower(94, 28, 7, 57, "#F6E6E1");
      return wrap(s);
    }
    if (id === "sagan") {
      let s = "";
      [-55, 55, 125, 235].forEach(
        (a, i) =>
          (s += `<g transform="translate(110 116)">${sprig(a, 100, 40 + i)}</g>`)
      );
      s +=
        peony(46, 54, 30, 61, "blush") +
        peony(176, 56, 28, 62) +
        rose(110, 188, 22, 63) +
        rose(32, 150, 16, 64) +
        rose(192, 148, 16, 65);
      s += `<g fill="none" stroke="url(#gGold)" stroke-width="6"><circle cx="94" cy="112" r="34"/><circle cx="130" cy="112" r="34"/></g><path d="M112 66 l6 -9 h-12z" fill="#D89A9A" stroke="#793E48" stroke-width="1"/>`;
      return wrap(s);
    }
    // anandkaraj
    return `<svg viewBox="0 0 300 262" aria-hidden="true" focusable="false"><g></g></svg>`;
  }

  /* ---------- falling petal ---------- */
  function petal() {
    return `<svg viewBox="0 0 20 28" aria-hidden="true" focusable="false"><path d="M10 27 C1 20 -1 8 10 1 C21 8 19 20 10 27Z" fill="url(#gPink)" stroke="#793E48" stroke-opacity=".3" stroke-width=".6"/><path d="M10 25 V6" stroke="#793E48" stroke-opacity=".2" stroke-width=".6" fill="none"/></svg>`;
  }

  /* ---------- mount ---------- */
  const W = window.WEDDING || {};
  function render(type, el) {
    const seed = parseInt(el.dataset.seed || "1", 10);
    switch (type) {
      case "bouquet":
        return bouquet(seed);
      case "ganesha":
        return ganesha();
      case "garland":
        return garland();
      case "monogram":
        return monogram(
          (W.groom && W.groom.initial) || "A",
          (W.bride && W.bride.initial) || "B"
        );
      case "bar":
        return bar();
      case "divider":
        return divider();
      case "palace":
        return palace(true);
      case "petal":
        return petal();
      case "event": {
        const id = el.dataset.event;
        if (id === "anandkaraj")
          return `<div class="art-stack">${palace(false)}<span class="ik-onkar" aria-hidden="true">ੴ</span></div>`;
        return eventArt(id);
      }
      default:
        return "";
    }
  }
  function mount(root) {
    (root || document).querySelectorAll("[data-art]").forEach((el) => {
      if (el.dataset.rendered) return;
      el.innerHTML = render(el.dataset.art, el);
      el.dataset.rendered = "1";
    });
  }

  window.Art = { mount, render };
  const holder = document.createElement("div");
  holder.innerHTML = DEFS;
  document.body.prepend(holder.firstElementChild);
})();
