// Warp Carousel (standalone): a vanilla-JS port of "Warp Carousel" by Louis Studios (21st.dev). Needs WebGL2.
// The original React/TSX component: npx shadcn@latest add "https://21st.dev/r/louisstudios/warp-carousel?api_key=$API_KEY_21ST"
//
// Usage:
//   <div id="stage" style="height:460px;background:#efefef"></div>
//   <script src="warp-carousel.js"></script>
//   const c = WarpCarousel(document.getElementById("stage"), {
//     cards: [{ title: "Two line\ntitle", value: "25", unit: "%", footer: "Footer", detail: "ring",   // detail: ring | wave | cross | slider | none
//               numeral: ["#fff", "#8cf6ff"], accent: "#7fe8ff", glow: "#12b0e8", labels: ["a", "b", "c"],
//               mesh: ["#022852", "#2a9df4", "..."] }],  // mesh: any number of colours, spread over a 6x7 grid and smoothed
//     autoplay: true, interval: 4.5, background: "#efefef", onChange: i => console.log(i)
//   });                                                    // returns null when WebGL2 is unavailable
//   c.next(); c.prev(); c.goTo(2); c.setBackground("#111"); c.destroy();
(function (global) {
  // Card art: mesh = colours spread over a 6x7 grid and smoothed (one card per dimension, plus gold)
  const DEFAULT_CARDS = [
    { title: "Caelestia\nFedora installer", value: "1", unit: "★", footer: "Shell · caelestia-fedora", detail: "ring", numeral: ["#d8ffb0", "#8cf0a0"], accent: "#c8ff9a", glow: "#5fae3a",
      mesh: ["#0b3d6e", "#2a9df4", "#7fd0f0", "#cfeeff", "#5fae3a", "#1d7a3a", "#0b3d2e", "#8a5a2b"] },
    { title: "Hydra 10\nRGB console", value: "1", unit: "★", footer: "JavaScript · Electron + WebHID", detail: "cross", labels: ["WebHID", "USB", "RGB"], numeral: ["#ffd27a", "#fff3d0"], accent: "#ffcf8a", glow: "#ff7a1a",
      mesh: ["#2a0606", "#7a1a0a", "#ff5a1f", "#ffb347", "#8a2a2a", "#3a0a0a", "#150303", "#c0392b"] },
    { title: "Spawn Point\nthis portfolio", value: "3", unit: "worlds", footer: "Overworld · Nether · End", detail: "wave", numeral: ["#efe6ff", "#d58bff"], accent: "#c9a8ff", glow: "#8a5cff",
      mesh: ["#05020c", "#2a1560", "#6a3fd0", "#d58bff", "#1b1038", "#8affd9", "#0a0618", "#3a2a66"] },
    { title: "All builds\non GitHub", value: "2", unit: "repos", footer: "github.com/FahmiMj", detail: "none", numeral: ["#fffbe0", "#ffd34d"], accent: "#ffe27a", glow: "#ffd34d",
      mesh: ["#3a2208", "#8a5a2b", "#ffd34d", "#fff2a8", "#c9961a", "#5a3a10", "#1a1004", "#b98a4e"] }
  ];
  let FONT = '"Inter", "SF Pro Display", -apple-system, system-ui, "Helvetica Neue", Arial, sans-serif';

  /* ---- geometry (stage units: 720 wide, card 256 x 320) ---- */
  const CW = 256, CH = 320, CR = 10, FOCAL = 734.103;
  const G = { qA: .46401, XLA: 165.774, zA: 35.354, psiA: 1.44638, a1: 1.31454, a2: 1.10948, qB: .74999, XB: 204.525, ZB: 355.405, bB: .69311, bE: .04614, vC: 203.134, aC: 229.260, kB: .01087, bP: .99129, qPR: 1.01828, bPL: 1.00920, qPL: 1.07139 };
  function poseAt(q0) { // [centre x, depth, yaw] of a card at ring offset q
    let q = q0; if (Math.abs(q) < 1) q -= G.kB * Math.sin(Math.PI * q) ** 2;
    const s = q < 0 ? -1 : 1, a = Math.abs(q), half = CW / 2;
    if (a <= G.qA) {
      const t = a / G.qA, xl = -half + (G.XLA + half) * Math.pow(t, G.a1), zl = G.zA * t ** 4, psi = G.psiA * Math.pow(t, G.a2);
      return [s * (xl + half * Math.cos(psi)), zl + half * Math.sin(psi), s * psi];
    }
    const dXL = (G.XLA + half) * G.a1 / G.qA, dZL = G.zA * 4 / G.qA, dps = G.psiA * G.a2 / G.qA; let Hx, Hz;
    if (a <= G.qB) {
      const L = G.qB - G.qA, t = (a - G.qA) / L, hx = G.XLA + CW * Math.cos(G.psiA), hz = G.zA + CW * Math.sin(G.psiA);
      const dhx = dXL - CW * Math.sin(G.psiA) * dps, dhz = dZL + CW * Math.cos(G.psiA) * dps;
      const h00 = 2 * t ** 3 - 3 * t ** 2 + 1, h10 = t ** 3 - 2 * t ** 2 + t, h01 = -2 * t ** 3 + 3 * t ** 2, h11 = t ** 3 - t ** 2;
      Hx = h00 * hx + h10 * L * dhx * G.bB + h01 * G.XB + h11 * L * G.vC * G.bE; Hz = h00 * hz + h10 * L * dhz * G.bB + h01 * G.ZB;
    } else { const d = a - G.qB; Hx = G.XB + G.vC * d + G.aC * d * d; Hz = G.ZB; }
    const qP = s < 0 ? G.qPL : G.qPR, bP = s < 0 ? G.bPL : G.bP, LP = qP - G.qA, tp = Math.min(1, (a - G.qA) / LP);
    const psi = (2 * tp ** 3 - 3 * tp ** 2 + 1) * G.psiA + (tp ** 3 - 2 * tp ** 2 + tp) * LP * dps * bP + (-2 * tp ** 3 + 3 * tp ** 2) * Math.PI;
    return [s * (Hx - half * Math.cos(psi)), Hz - half * Math.sin(psi), s * psi];
  }

  /* ---- spin curve ---- */
  const TK = [0, 3, 6, 8, 10, 11, 12, 13, 14, 16, 18, 21, 25, 30, 36, 45, 55, 70, 88, 110];
  const TB = [0, .02175, .12069, .22549, .35493, .43254, .51436, .5952, .6751, .83199, .9709, 1.12669, 1.27958, 1.40975, 1.53561, 1.68385, 1.79183, 1.89191, 1.95233, 2];
  const DRIFT = .06511, STEP_FRAMES = 110;
  const SLOPES = (() => {
    const n = TK.length, h = TK.slice(1).map((x, i) => x - TK[i]), dl = h.map((hi, i) => (TB[i + 1] - TB[i]) / hi), d = new Array(n).fill(0);
    for (let k = 1; k < n - 1; k++) {
      if (dl[k - 1] * dl[k] <= 0) d[k] = 0;
      else { const w1 = 2 * h[k] + h[k - 1], w2 = h[k] + 2 * h[k - 1]; d[k] = (w1 + w2) / (w1 / dl[k - 1] + w2 / dl[k]); }
    }
    const v = (dl[0] + dl[n - 2]) / 2; d[0] = v; d[n - 1] = v; return d;
  })();
  function spin(f) {
    if (f <= 0) return 0; if (f >= STEP_FRAMES) return 1;
    let i = 0; while (i < TK.length - 2 && f > TK[i + 1]) i++;
    const h = TK[i + 1] - TK[i], t = (f - TK[i]) / h;
    const h00 = 2 * t ** 3 - 3 * t ** 2 + 1, h10 = t ** 3 - 2 * t ** 2 + t, h01 = -2 * t ** 3 + 3 * t ** 2, h11 = t ** 3 - t ** 2;
    return (h00 * TB[i] + h10 * h * SLOPES[i] + h01 * TB[i + 1] + h11 * h * SLOPES[i + 1]) / 2;
  }
  function spinN(f, n) {
    if (n <= STEP_FRAMES + .5) return spin(f * STEP_FRAMES / Math.max(1, n));
    const knee = 80; return f <= knee ? spin(f) : spin(knee + (f - knee) * (STEP_FRAMES - knee) / (n - knee));
  }

  /* ---- colour + card painter ---- */
  function parseColor(c, fb) {
    const s = (c || "").trim(); let m = /^#([0-9a-f]{3,8})$/i.exec(s);
    if (m) { let h = m[1]; if (h.length <= 4) h = h.split("").map(x => x + x).join(""); const n = parseInt(h.slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    m = /^rgba?\(([^)]+)\)$/i.exec(s);
    if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(parseFloat); return [p[0] || 0, p[1] || 0, p[2] || 0]; }
    return fb || [0, 0, 0];
  }
  const rgba = (c, a) => "rgba(" + c[0] + ", " + c[1] + ", " + c[2] + ", " + a + ")";
  function bspline(t, o) { const it = 1 - t; o[0] = it * it * it / 6; o[1] = (3 * t * t * t - 6 * t * t + 4) / 6; o[2] = (-3 * t * t * t + 3 * t * t + 3 * t + 1) / 6; o[3] = t * t * t / 6; }
  function paintMesh(ctx, w, h, mesh) {
    const cols = mesh.map(c => parseColor(c)), grid = [];
    for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) grid.push(cols[Math.min(cols.length - 1, Math.round((j * 6 + i) / 41 * (cols.length - 1)))]);
    const img = ctx.createImageData(w, h), d = img.data, wx = new Float32Array(w * 4), ix = new Int32Array(w * 4), tmp = [0, 0, 0, 0];
    for (let x = 0; x < w; x++) {
      const u = (x + .5) / w * 5, i = Math.floor(u); bspline(u - i, tmp);
      for (let k = 0; k < 4; k++) { wx[x * 4 + k] = tmp[k]; ix[x * 4 + k] = Math.min(5, Math.max(0, i - 1 + k)); }
    }
    const row = new Float32Array(18); let seed = 1234567;
    for (let y = 0; y < h; y++) {
      const v = (y + .5) / h * 6, j = Math.floor(v); bspline(v - j, tmp); row.fill(0);
      for (let k = 0; k < 4; k++) {
        const jj = Math.min(6, Math.max(0, j - 1 + k)), wy = tmp[k];
        for (let i = 0; i < 6; i++) { const c = grid[jj * 6 + i]; row[i * 3] += c[0] * wy; row[i * 3 + 1] += c[1] * wy; row[i * 3 + 2] += c[2] * wy; }
      }
      for (let x = 0; x < w; x++) {
        let r = 0, g = 0, b = 0;
        for (let k = 0; k < 4; k++) { const wg = wx[x * 4 + k], i3 = ix[x * 4 + k] * 3; r += row[i3] * wg; g += row[i3 + 1] * wg; b += row[i3 + 2] * wg; }
        seed = (seed * 1103515245 + 12345) & 0x7fffffff; const n = (seed / 0x7fffffff - .5) * 1.6, o = (y * w + x) * 4;
        d[o] = r + n; d[o + 1] = g + n; d[o + 2] = b + n; d[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const fontStr = (wt, px) => wt + " " + px + "px " + FONT;
  function sizeForCap(ctx, wt, cap, sample) { ctx.font = fontStr(wt, 100); return cap / (ctx.measureText(sample || "0").actualBoundingBoxAscent || 71) * 100; }
  function paintCard(cv, card) {
    const w = cv.width, h = cv.height, ctx = cv.getContext("2d"), k = w / CW;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); paintMesh(ctx, w, h, card.mesh);
    ctx.setTransform(k, 0, 0, k, 0, 0); ctx.textBaseline = "alphabetic";
    const white = [255, 255, 255], accent = parseColor(card.accent || "#ffffff");
    // A fine perforated grid and register lines tie the cards to the portrait panel.
    ctx.fillStyle = rgba(white, .16);
    for (let y = 60; y < 261; y += 6) {
      for (let x = 17; x < CW - 16; x += 6) ctx.fillRect(x, y, .9, .9);
    }
    for (const y of [50, 272]) {
      ctx.fillStyle = rgba(white, .22); ctx.fillRect(17, y, CW - 34, .7);
      ctx.fillStyle = rgba(accent, .95); ctx.fillRect(17, y, 12, 1.4);
    }
    const small = sizeForCap(ctx, 300, 7.9, "H"); ctx.font = fontStr(300, small); ctx.fillStyle = rgba(white, .9);
    card.title.split("\n").slice(0, 2).forEach((ln, i) => ctx.fillText(ln, 17, 37 + i * 14));
    if (card.footer) { ctx.fillStyle = rgba(white, .88); ctx.fillText(card.footer, 17, 295); }
    const big = sizeForCap(ctx, 300, 50), unitPx = big * .31; ctx.font = fontStr(300, big);
    const value = card.value, vw = ctx.measureText(value).width; ctx.font = fontStr(300, unitPx);
    const uw = card.unit ? ctx.measureText(card.unit).width + 4 : 0, detail = card.detail;
    const centre = detail === "wave" ? 112 : detail === "cross" ? 106 : 127, x0 = centre - (vw + uw) / 2 + (detail === "cross" ? uw / 2 : 0);
    const n0 = parseColor(card.numeral[0]), n1 = parseColor(card.numeral[1]), grad = ctx.createLinearGradient(x0, 0, x0 + vw, 0);
    grad.addColorStop(0, rgba(n0, 1)); grad.addColorStop(1, rgba(n1, 1));
    if (detail === "ring") {
      for (let i = 0; i < 132; i++) {
        const a = i / 132 * Math.PI * 2 - Math.PI / 2, sl = .5 + .5 * Math.sin(i * 12.9898) * Math.sin(i * 4.1414 + 1.3), top = .5 + .5 * Math.cos(a + Math.PI / 2);
        const len = 4 + 4.5 * Math.abs(sl) + 2 * top; ctx.strokeStyle = rgba(accent, .22 + .5 * top * top); ctx.lineWidth = 1 + .7 * top;
        ctx.beginPath(); ctx.moveTo(126 + Math.cos(a) * 68, 156 + Math.sin(a) * 68); ctx.lineTo(126 + Math.cos(a) * (68 + len), 156 + Math.sin(a) * (68 + len)); ctx.stroke();
      }
    } else if (detail === "wave") {
      ctx.fillStyle = "rgba(20, 0, 8, 0.32)"; ctx.beginPath(); ctx.arc(27, 157, 18, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = rgba(white, .75); ctx.lineWidth = .9;
      const plus = (px, py, r) => { ctx.beginPath(); ctx.moveTo(px - r, py); ctx.lineTo(px + r, py); ctx.moveTo(px, py - r); ctx.lineTo(px, py + r); ctx.stroke(); };
      plus(27, 157, 3); plus(199, 157, 3);
      for (let i = 0; i < 56; i++) {
        const r1 = Math.abs(Math.sin(i * 1.7 + .4) * Math.cos(i * .53)), hh = 1.5 + 6.5 * r1, mark = i === 23;
        ctx.fillStyle = mark ? rgba(accent, .95) : rgba(white, .3); ctx.fillRect(43 + i * 3, 204 - (mark ? 8 : hh), mark ? 1.4 : .9, mark ? 16 : hh * 2);
      }
    } else if (detail === "cross") {
      ctx.fillStyle = rgba(white, .28); ctx.fillRect(105.5, 66, .8, 182); ctx.fillRect(12, 156.5, 186, .8);
      const lab = card.labels || [];
      const badge = (x, y, t) => {
        ctx.fillStyle = "rgba(10, 0, 30, 0.35)"; ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = rgba(white, .7); ctx.font = fontStr(500, 4.2); ctx.textAlign = "center"; ctx.fillText(t, x, y + 1.5); ctx.textAlign = "left";
      };
      if (lab[1]) badge(28, 137, lab[1]); if (lab[2]) badge(181, 170, lab[2]);
      if (lab[0]) {
        ctx.font = fontStr(400, 5.2); const tw = ctx.measureText(lab[0]).width, px = 208 - tw - 10;
        ctx.fillStyle = rgba(white, .1); ctx.beginPath(); ctx.roundRect(px, 25, tw + 10, 11, 3); ctx.fill();
        ctx.fillStyle = rgba(white, .55); ctx.fillText(lab[0], px + 5, 32.5);
      }
    }
    ctx.save(); ctx.shadowColor = rgba(n1, .35); ctx.shadowBlur = 10 * k; ctx.font = fontStr(300, big); ctx.fillStyle = grad; ctx.fillText(value, x0, 186);
    if (card.unit) { ctx.font = fontStr(300, unitPx); ctx.fillStyle = rgba(n1, 1); ctx.fillText(card.unit, x0 + vw + 4, 186 - 50 + unitPx * .72); }
    ctx.restore();
  }

  // the soft glow each facing card casts above and below the ring: [centre u, half width, strength]
  function glowShape(pose) {
    const A = pose[0], ps = pose[2], c = Math.cos(ps), sn = Math.sin(ps); if (c <= .02) return [0, 1, 0];
    const B = FOCAL + pose[1], tNear = B - .5 * CW * Math.abs(sn); let m = 0, mx = 0, mxx = 0;
    for (let u = -360; u <= 360; u += 3) {
      const h = Math.exp(-((Math.abs(u - 9) / 138) ** 4)); if (h < .003) continue;
      const k = u / 1.8 / FOCAL, den = sn * k - c; if (Math.abs(den) < 1e-4) continue;
      const s = (A - B * k) / den, t = B + s * sn; if (t < 4) continue; if (u / 1.8 / FOCAL * t * sn - t * c >= 0) continue;
      const dsdk = (B * c - A * sn) / (den * den), soft = Math.min(Math.abs(dsdk / FOCAL) * 2.2, 40) + .5;
      const cov = Math.max(0, Math.min(1, (CW * .5 - Math.abs(s)) / soft + .5)); if (cov <= 0) continue;
      const near = Math.min(1, FOCAL / t), rel = Math.exp(-((Math.max(t - tNear, 0) / 36) ** 1.5)), w = cov * near * near * rel * c * h;
      m += w; mx += w * u; mxx += w * u * u;
    }
    if (m < .5) return [0, 1, 0];
    const mu = mx / m, sd = Math.sqrt(Math.max(1, mxx / m - mu * mu)), r = Math.max(6, sd / .581);
    return [mu, r, m * 3 / (1.813 * r)];
  }

  /* ---- WebGL ---- */
  const VERT = "#version 300 es\nin vec2 aPos;\nvoid main(){ gl_Position = vec4(aPos, 0.0, 1.0); }";
  const FRAG = `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2DArray uTex;
uniform vec2 uRes;
uniform float uUnit;
uniform vec4 uPose[8];
uniform vec3 uGlowCol[8];
uniform vec3 uGlowShape[8];
uniform vec3 uBg;
uniform float uWarp;
uniform float uMix;
out vec4 outColor;
const float F = ${FOCAL.toFixed(2)};
const float CW = ${CW.toFixed(1)};
const float CH = ${CH.toFixed(1)};
const float CR = ${CR.toFixed(1)};
float lensH(float a){
  if (a <= 232.0) return a;
  float k[9] = float[9](232.0, 238.0, 245.0, 253.0, 262.0, 275.0, 295.0, 325.0, 360.0);
  float d[9] = float[9](1.1759, 1.0671, 1.0156, 1.0965, 0.6487, 0.2700, -0.1991, -0.4782, -0.0318);
  float s = 232.0;
  for (int i = 0; i < 8; i++){
    if (a <= k[i]) break;
    float x = min(a, k[i+1]);
    float t = (x - k[i]) / (k[i+1] - k[i]);
    s += (x - k[i]) * mix(1.0, mix(d[i], d[i+1], t * 0.5), uWarp);
  }
  if (a > 360.0) s += (a - 360.0) * mix(1.0, d[8], uWarp);
  return s;
}
float lensS(float a){
  float t = clamp((a - 262.0) / 93.0, 0.0, 2.0);
  return 1.0 + uWarp * (0.42 * pow(t, 1.5) + 0.045 * smoothstep(320.0, 360.0, a));
}
float sdRound(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}
vec4 shadeCard(vec4 pose, vec2 ps, float fx, float fy, out float depth){
  depth = 1e9;
  if (pose.w < 0.0) return vec4(0.0);
  float k = ps.x / F;
  float c = cos(pose.z), sn = sin(pose.z);
  float den = sn * k - c;
  if (abs(den) < 1e-5) return vec4(0.0);
  float A = pose.x, B = F + pose.y;
  float s = (A - B * k) / den;
  float t = B + s * sn;
  if (t < 4.0) return vec4(0.0);
  float y = t * ps.y / F;
  float dsdk = (B * c - A * sn) / (den * den);
  float fs = min(abs(dsdk / F) * fx, 48.0);
  float fyc = min(t / F * fy, 48.0);
  vec2 p = vec2(s, y);
  float d = sdRound(p, vec2(CW, CH) * 0.5, CR);
  vec2 q = abs(p) - vec2(CW, CH) * 0.5 + CR;
  vec2 n = q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  if (q.x > 0.0 && q.y > 0.0) n = normalize(q);
  float fp = length(vec2(fs * n.x, fyc * n.y)) + 1e-4;
  if (d > fp) return vec4(0.0);
  float cov = clamp(0.5 - d / fp, 0.0, 1.0);
  if (cov <= 0.0) return vec4(0.0);
  vec2 uv = vec2(s / CW + 0.5, 0.5 - y / CH);
  vec4 tex = textureGrad(uTex, vec3(uv, pose.w), vec2(fs / CW, 0.0), vec2(0.0, fyc / CH));
  depth = t;
  return vec4(tex.rgb, 1.0) * cov;
}
vec4 scene(vec2 ps, float fx, float fy, int base){
  vec4 col[4];
  float dep[4];
  for (int i = 0; i < 4; i++) col[i] = shadeCard(uPose[base + i], ps, fx, fy, dep[i]);
  for (int i = 0; i < 3; i++)
    for (int j = 0; j < 3; j++)
      if (j < 3 - i && dep[j] > dep[j+1]) {
        float td = dep[j]; dep[j] = dep[j+1]; dep[j+1] = td;
        vec4 tc = col[j]; col[j] = col[j+1]; col[j+1] = tc;
      }
  vec4 acc = vec4(0.0);
  for (int i = 0; i < 4; i++) acc += (1.0 - acc.a) * col[i];
  return acc;
}
vec4 glowAt(vec2 pu, float halfH, int base){
  vec4 sum = vec4(0.0);
  float gH = min(halfH, 288.0);
  float dy = min(abs((gH - 11.0) - pu.y), abs(pu.y + (gH - 12.0)));
  if (dy > 40.0) return sum;
  for (int i = 0; i < 4; i++){
    vec3 sh = uGlowShape[base + i];
    if (sh.z <= 0.0) continue;
    float E = exp(-pow(abs(pu.x - sh.x) / sh.y, 4.0));
    if (E < 0.002) continue;
    float v = exp(-pow(dy / (18.5 * (0.45 + 0.55 * sqrt(E))), 3.0));
    float w = sh.z * E * v;
    sum += vec4(uGlowCol[base + i] * w, w);
  }
  return sum;
}
vec3 stage(vec2 pu, float halfH, int base){
  vec4 g = glowAt(pu, halfH, base);
  if (g.a <= 0.0) return uBg;
  float I = clamp(g.a, 0.0, 1.0);
  vec3 drop = uBg - g.rgb / g.a;
  return uBg - drop * pow(vec3(I), vec3(0.8, 1.6, 1.0));
}
vec3 render(vec2 pu, float halfH, int base){
  float au = min(abs(pu.x), 360.0);
  float px = 1.0 / uUnit;
  vec3 bg = stage(pu, halfH, base);
  if (au < 236.0 || uWarp <= 0.0) {
    vec4 c = scene(pu, px, px, base);
    return c.rgb + (1.0 - c.a) * bg;
  }
  float e = 0.064 * uWarp * smoothstep(275.0, 360.0, au);
  float S0 = lensS(au);
  float sg = pu.x < 0.0 ? -1.0 : 1.0;
  float blur = 1.0 + 30.0 * pow(smoothstep(240.0, 340.0, au), 1.5) * uWarp;
  float fyb = 1.0 + 15.0 * smoothstep(280.0, 352.0, au) * uWarp;
  float gain = 1.0 + 0.17 * smoothstep(285.0, 350.0, au) * uWarp;
  vec3 acc;
  for (int ch = 0; ch < 3; ch++){
    float off = uWarp * (ch == 0 ? -20.92 : (ch == 1 ? 0.0 : 11.91));
    float h = lensH(au) + off * smoothstep(289.8, 344.9, au);
    float h0 = lensH(au - 0.5) + off * smoothstep(289.8, 344.9, au - 0.5);
    float h1 = lensH(au + 0.5) + off * smoothstep(289.8, 344.9, au + 0.5);
    float fx = px * max(abs(h1 - h0), 0.02) * blur;
    float S = S0 * (ch == 0 ? 1.0 + e : (ch == 1 ? 1.0 : 1.0 - e));
    vec4 c = scene(vec2(sg * h, pu.y / S), fx, px / S * fyb, base);
    c.rgb = min(c.rgb * gain, vec3(c.a));
    acc[ch] = (c.rgb + (1.0 - c.a) * bg)[ch];
  }
  return acc;
}
void main(){
  vec2 fc = gl_FragCoord.xy;
  vec2 pu = (fc - 0.5 * uRes) / uUnit;
  float halfH = 0.5 * uRes.y / uUnit;
  vec3 col = render(pu, halfH, 0);
  if (uMix > 0.0) col = mix(col, render(pu, halfH, 4), uMix);
  outColor = vec4(col, 1.0);
}`;

  const mod = (a, n) => ((a % n) + n) % n, reduce = matchMedia("(prefers-reduced-motion: reduce)");
  function create(wrap, opts) {
    opts = opts || {};
    if (!document.createElement("canvas").getContext("webgl2")) return null;
    const SRC = opts.cards && opts.cards.length ? opts.cards : DEFAULT_CARDS, REAL = SRC.length, CARDS = [];
    while (CARDS.length < 4) CARDS.push.apply(CARDS, SRC);               // the ring needs at least 4 cards
    const N = CARDS.length, GAP = opts.interval || 4.5, autoplay = opts.autoplay !== false;
    if (opts.font) FONT = opts.font;
    if (getComputedStyle(wrap).position === "static") wrap.style.position = "relative";
    wrap.style.overflow = "hidden"; wrap.style.touchAction = "pan-y"; wrap.style.userSelect = "none"; wrap.style.cursor = "grab";
    if (!wrap.hasAttribute("tabindex")) wrap.tabIndex = 0;
    if (!wrap.hasAttribute("role")) { wrap.setAttribute("role", "region"); wrap.setAttribute("aria-roledescription", "carousel"); wrap.setAttribute("aria-label", opts.ariaLabel || "Carousel"); }
    const canvas = document.createElement("canvas"); canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block"; wrap.prepend(canvas);
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
    if (!gl) { canvas.remove(); return null; }
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; };
    const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;
    const prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.bindAttribLocation(prog, 0, "aPos"); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); return null; }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture(), loc = {}; ["uTex", "uRes", "uUnit", "uPose", "uGlowCol", "uGlowShape", "uBg", "uWarp", "uMix"].forEach(n => { loc[n] = gl.getUniformLocation(prog, n); });
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    const glowCols = CARDS.map(c => parseColor(c.glow));
    let W = 0, H = 0, unit = 1, texW = 0, bg = [233, 244, 255], dirty = true, raf = 0, hold = false, visible = true, cur = 0, ready = false, destroyed = false;
    const getBg = () => { bg = parseColor(opts.background || getComputedStyle(wrap).backgroundColor, [240, 240, 240]); };

    function upload(w) {
      const h = Math.round(w * CH / CW); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
      gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, w, h, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      CARDS.forEach((card, i) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; paintCard(cv, card); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, cv); });
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      texW = w; ready = true;
    }
    function resize() {
      const r = wrap.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      W = Math.max(2, Math.round(r.width * dpr)); H = Math.max(2, Math.round(r.height * dpr));
      if (canvas.width !== W) canvas.width = W; if (canvas.height !== H) canvas.height = H;
      unit = Math.min(W / 720, H / 440);
      const want = Math.min(1024, Math.max(256, Math.round(CW * unit * 1.25))); if (want !== texW) upload(want);
      dirty = true;
    }

    // motion state
    const L = { P: DRIFT, from: 0, to: 0, t0: 0, n: STEP_FRAMES, v: 0, mode: "rest", nextAuto: performance.now() / 1000 + GAP, dragX: 0, dragP: 0, downX: 0, moved: false, lastT: 0 };
    function change() { if (opts.onChange) opts.onChange(mod(cur, REAL)); }
    function go(next, fromAuto) {
      const delta = next - cur; if (!delta) return; cur = next; change(); const now = performance.now() / 1000;
      if (reduce.matches) { L.P = Math.round(L.P - DRIFT) + delta + DRIFT; L.mode = "rest"; dirty = true; }
      else if (L.mode !== "spring") { L.from = L.P; L.to = Math.round(L.P - DRIFT) + delta + DRIFT; L.t0 = now; L.n = fromAuto ? GAP * 30 : STEP_FRAMES; L.mode = "spin"; }
      if (!fromAuto) L.nextAuto = now + GAP; kick();
    }
    function progress(now) {
      if (L.mode === "spin") { const f = (now - L.t0) * 30; L.P = L.from + (L.to - L.from) * spinN(f, L.n); if (f >= L.n) L.mode = "rest"; }
      else if (L.mode === "spring") {
        const dt = Math.min(.034, Math.max(0, now - L.lastT)); L.lastT = now;
        for (let i = 0; i < 4; i++) { const acc = -60 * (L.P - L.to) - 13 * L.v; L.v += acc * dt / 4; L.P += L.v * dt / 4; }
        if (Math.abs(L.P - L.to) < 4e-4 && Math.abs(L.v) < 3e-3) { L.P = L.to; L.v = 0; L.mode = "rest"; }
      }
      return L.P;
    }
    const poseSet = P => Array.from({ length: N }, (_, c) => ({ c, q: mod(c - P + N / 2, N) - N / 2 })).sort((a, b) => Math.abs(a.q) - Math.abs(b.q)).slice(0, 4)
      .map(({ c, q }) => Math.abs(q) > 2.05 ? { pose: [0, 0, 0], layer: -1 } : { pose: poseAt(q), layer: c });
    const poseArr = new Float32Array(32), glowArr = new Float32Array(24), shapeArr = new Float32Array(24);
    function draw(now) {
      if (!ready) return; const set = poseSet(progress(now));
      set.forEach((s, j) => {
        poseArr[j * 4] = s.pose[0]; poseArr[j * 4 + 1] = s.pose[1]; poseArr[j * 4 + 2] = s.pose[2]; poseArr[j * 4 + 3] = s.layer;
        const gc = s.layer >= 0 ? glowCols[s.layer] : [255, 255, 255], gs = s.layer >= 0 ? glowShape(s.pose) : [0, 1, 0];
        glowArr.set([gc[0] / 255, gc[1] / 255, gc[2] / 255], j * 3); shapeArr.set(gs, j * 3);
      });
      gl.viewport(0, 0, W, H); gl.useProgram(prog); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
      gl.uniform1i(loc.uTex, 0); gl.uniform2f(loc.uRes, W, H); gl.uniform1f(loc.uUnit, unit); gl.uniform4fv(loc.uPose, poseArr);
      gl.uniform3fv(loc.uGlowCol, glowArr); gl.uniform3fv(loc.uGlowShape, shapeArr); gl.uniform3f(loc.uBg, bg[0] / 255, bg[1] / 255, bg[2] / 255);
      gl.uniform1f(loc.uWarp, 1); gl.uniform1f(loc.uMix, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    const live = () => !destroyed;
    function loop() {
      raf = 0; if (!live() || !visible) return; const now = performance.now() / 1000;
      if (autoplay && !reduce.matches && !hold && L.mode === "rest" && now >= L.nextAuto) { L.nextAuto = now + GAP; go(cur + 1, true); }
      if (L.mode !== "rest" || dirty) { draw(now); dirty = false; }
      if ((autoplay && !reduce.matches) || L.mode !== "rest") raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf && visible && live()) raf = requestAnimationFrame(loop); }

    // interaction: drag, click a side card, arrow keys, hover pauses autoplay
    wrap.addEventListener("pointerdown", e => {
      if (e.button > 0) return; wrap.setPointerCapture(e.pointerId); L.mode = "drag"; L.dragX = L.downX = e.clientX; L.dragP = L.P; L.v = 0; L.moved = false; L.lastT = performance.now() / 1000; kick();
    });
    wrap.addEventListener("pointermove", e => {
      if (L.mode !== "drag") return; const r = wrap.getBoundingClientRect(), u = Math.min(r.width / 720, r.height / 440), now = performance.now() / 1000;
      const P = L.dragP - (e.clientX - L.dragX) / (u * 300), dt = Math.max(1 / 240, now - L.lastT);
      L.v = .6 * L.v + .4 * ((P - L.P) / dt); L.P = P; L.lastT = now; if (Math.abs(e.clientX - L.downX) > 5) L.moved = true; dirty = true; draw(now);
    });
    const up = e => {
      if (L.mode !== "drag") return; const now = performance.now() / 1000; L.nextAuto = now + GAP;
      if (!L.moved) {
        L.mode = "rest"; const r = wrap.getBoundingClientRect(), u = (e.clientX - r.left - r.width / 2) / Math.min(r.width / 720, r.height / 440);
        if (u > 168) go(cur + 1); else if (u < -168) go(cur - 1); return;
      }
      if (now - L.lastT > .08) L.v = 0;
      const target = Math.round(L.P + L.v * .16), from = Math.round(L.dragP - DRIFT); L.to = target; L.mode = "spring"; L.lastT = now;
      const next = cur + (target - from); if (next !== cur) { cur = next; change(); } kick();
    };
    wrap.addEventListener("pointerup", up); wrap.addEventListener("pointercancel", up);
    wrap.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go(cur + (e.key === "ArrowRight" ? 1 : -1)); } });
    wrap.addEventListener("pointerenter", () => { hold = true; }); wrap.addEventListener("pointerleave", () => { hold = false; });
    wrap.addEventListener("focusin", () => { hold = true; }); wrap.addEventListener("focusout", () => { hold = false; });

    getBg(); resize(); const ro = new ResizeObserver(() => { resize(); kick(); }); ro.observe(wrap);
    const io = new IntersectionObserver(es => { visible = es.some(e => e.isIntersecting); if (visible) kick(); }); io.observe(wrap);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { texW = 0; resize(); kick(); });
    kick();
    return {
      next: () => go(cur + 1), prev: () => go(cur - 1),
      goTo: i => go(cur + (mod(i, REAL) - mod(cur, REAL))),
      setBackground: c => { opts.background = c; wrap.style.background = c; getBg(); dirty = true; kick(); },
      destroy: () => { destroyed = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); canvas.remove(); }
    };
  }
  global.WarpCarousel = create;
})(window);
