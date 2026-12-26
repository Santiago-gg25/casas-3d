/* ---------- texturas dibujadas acá mismo ---------- */
export function crearTex(THREE, gl) {
let sd = 3; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();
const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const tex = (c, srgb, rep = true) => { const t = new THREE.CanvasTexture(c); if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); return t; };
// altura -> normal (rgb) + altura (a)
function relief(c, k) {
  const n = c.width, d = c.getContext('2d').getImageData(0, 0, n, n).data, o = new Uint8Array(n * n * 4), h = (x, y) => d[(((y + n) % n) * n + (x + n) % n) * 4] / 255;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; o[i] = 127.5 - 127 * Math.max(-1, Math.min(1, (h(x + 1, y) - h(x - 1, y)) * k)); o[i + 1] = 127.5 - 127 * Math.max(-1, Math.min(1, (h(x, y + 1) - h(x, y - 1)) * k)); o[i + 2] = 255; o[i + 3] = h(x, y) * 255; }
  const t = new THREE.DataTexture(o, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}
function boucleTex() {
  const [c, g] = canvas(512); g.fillStyle = '#555'; g.fillRect(0, 0, 512, 512); g.lineCap = 'round';
  for (let k = 0; k < 5200; k++) { const x = rr(0, 512), y = rr(0, 512), r = rr(4, 9), a = rr(0, 6.3), b = a + rr(2, 5), v = 70 + 150 * k / 5200 | 0;
    for (const ox of [0, x < 14 ? 512 : x > 498 ? -512 : null]) for (const oy of [0, y < 14 ? 512 : y > 498 ? -512 : null]) { if (ox === null || oy === null) continue; for (const [w, l] of [[5, v - 35], [3, v], [1.3, v + 30]]) { g.strokeStyle = `rgb(${l},${l},${l})`; g.lineWidth = w; g.beginPath(); g.arc(x + ox, y + oy, r, a, b); g.stroke(); } } }
  return relief(c, 1.5);
}
function weaveTex() {
  const [c, g] = canvas(256), I = g.createImageData(256, 256), th = Array.from({ length: 128 }, () => rr(.75, 1));
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const a = x >> 3, b = y >> 3, up = (a + b) & 1, s = Math.sin((up ? x % 8 + .5 : y % 8 + .5) / 8 * Math.PI), l = Math.sin((up ? y % 8 + .5 : x % 8 + .5) / 8 * Math.PI); const v = 255 * (.25 + .7 * Math.sqrt(s) * (.6 + .4 * l) * th[up ? a : b + 32]) * rr(.92, 1); I.data.set([v, v, v, 255], (y * 256 + x) * 4); }
  g.putImageData(I, 0, 0); return relief(c, 1.1);
}
function noiseTex() {
  const [c, g] = canvas(256); g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 9000; k++) { const v = rr(60, 200) | 0; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(rr(0, 256), rr(0, 256), rr(1, 3), rr(1, 3)); }
  return relief(c, .8);
}
function grain(g, x, y, w, h, base, amt, W) {  // vetas a lo largo de x; se repite en W
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = base; g.fillRect(x, y, w, h);
  const ph = rr(0, 6), wob = rr(2, 7), f1 = 1 + (rnd() * 2 | 0);
  for (let k = 0; k < h * 1.1; k++) { const yy = y + rr(-6, h + 6), dark = rnd() < .62; g.strokeStyle = dark ? `rgba(92,56,26,${rr(.02, amt)})` : `rgba(255,238,210,${rr(.02, amt * .9)})`; g.lineWidth = rr(.6, 3.4); g.beginPath(); for (let i = 0; i <= 24; i++) { const X = i / 24 * W, Y = yy + wob * Math.sin(X / W * 6.283 * f1 + ph + yy * .012) + wob * .4 * Math.sin(X / W * 6.283 * 3 + yy * .03); i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); }
  for (let k = 0; k < w * h / 900; k++) { g.fillStyle = `rgba(80,46,20,${rr(.05, .2)})`; g.fillRect(x + rr(0, w), y + rr(0, h), rr(8, 34), 1); }
  g.restore();
}
function floorTex() {   // 3.2 m x 1.6 m, tablas a lo ancho
  const [c, g] = canvas(2048, 1024), n = 8, h = 1024 / n;
  for (let r = 0; r < n; r++) { let x = -rr(0, 700); const y = r * h, x0 = x; while (x < 2048) { const w = Math.min(rr(900, 1500), 2048); const t = rr(-13, 13) | 0; grain(g, x, y, w, h, `rgb(${226 + t},${214 + t},${198 + t * 1.1 | 0})`, .13, 2048); g.fillStyle = 'rgba(48,28,14,.6)'; g.fillRect(x, y, 2, h); x += w; } g.fillStyle = 'rgba(48,28,14,.62)'; g.fillRect(0, y, 2048, 2); g.fillStyle = 'rgba(255,245,225,.25)'; g.fillRect(0, y + 2, 2048, 1.5); }
  const t = tex(c, true); t.repeat.set(1 / 3.2, 1 / 1.6); return t;
}
function woodTex() { const [c, g] = canvas(1024); grain(g, 0, 0, 1024, 1024, 'rgb(228,216,200)', .12, 1024); return tex(c, true); }
function artTV() {
  const [c, g] = canvas(1024, 580); g.fillStyle = '#f3f3f1'; g.fillRect(0, 0, 1024, 580); g.strokeStyle = '#111'; g.lineCap = 'round';
  for (let k = 0; k < 15; k++) { g.lineWidth = 8.5 + 3 * Math.sin(k * 1.7); g.beginPath(); for (let i = 0; i <= 90; i++) { const a = Math.PI * (1 + i / 90), r = 40 + k * 43, w = 1 + .1 * Math.sin(a * 3 + k * .22) + .05 * Math.sin(a * 7 + k * .5); const X = 380 + k * 13 + Math.cos(a) * r * 1.25 * w, Y = 640 + Math.sin(a) * r * .93 * w; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); }
  g.fillStyle = '#0d0d0d'; g.beginPath(); g.moveTo(690, 0); g.bezierCurveTo(730, 90, 660, 130, 760, 190); g.bezierCurveTo(840, 235, 850, 330, 930, 320); g.bezierCurveTo(980, 310, 940, 200, 1024, 170); g.lineTo(1024, 0); g.fill();
  return tex(c, true, false);
}
function artPrint(kind) {
  const w = kind === 'C' ? 1000 : 480, h = kind === 'C' ? 720 : 660, [c, g] = canvas(w, h); g.fillStyle = '#f2ede4'; g.fillRect(0, 0, w, h);
  const m = kind === 'C' ? 90 : 52; g.save(); g.beginPath(); g.rect(m, m, w - 2 * m, h - 2 * m); g.clip();
  const G = g.createLinearGradient(0, 0, w, h); (kind === 'C' ? ['#e4d8c4', '#d3c1a6'] : ['#c9c5bf', '#77716a']).forEach((q, i) => G.addColorStop(i, q)); g.fillStyle = G; g.fillRect(0, 0, w, h);
  const arch = (x, y, r, H, a, b) => { const q = g.createLinearGradient(x - r, 0, x + r, 0); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x - r, y - H); g.arc(x, y - H, r, Math.PI, 0); g.lineTo(x + r, y); g.fill(); };
  if (kind === 'A') { arch(250, 640, 140, 260, '#e8e4dd', '#4a453f'); arch(280, 640, 82, 200, '#2b2825', '#8f8981'); g.fillStyle = '#efebe4'; g.beginPath(); g.arc(150, 170, 46, 0, 7); g.fill(); }
  if (kind === 'B') { for (let k = 0; k < 9; k++) { const q = g.createLinearGradient(80, 0, 400, 0); q.addColorStop(0, '#efece6'); q.addColorStop(1, '#2d2a27'); g.fillStyle = q; g.beginPath(); g.ellipse(240 + 34 * Math.sin(k * .8), 590 - k * 52, 128 - k * 10, 32, -.16, 0, 7); g.fill(); } }
  if (kind === 'C') { arch(330, 700, 190, 200, '#b98d66', '#a9794f'); arch(620, 700, 150, 330, '#efe6d6', '#d8c8ae'); g.fillStyle = '#3a2d23'; g.beginPath(); g.arc(700, 230, 70, 0, 7); g.fill(); }
  g.restore(); return tex(c, true, false);
}


/* ---------- superficies: cada material tiene dibujo y relieve propios ---------- */
function relieve(c, k) {   // relieve con la misma orientación que el dibujo; altura en alfa
  const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, L = new Float32Array(w * h), o = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) L[(h - 1 - y) * w + x] = d[(y * w + x) * 4] / 255;
  const f = v => 127.5 - 127 * Math.max(-1, Math.min(1, v * k));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, r = y * w; o[i * 4] = f(L[r + (x + 1) % w] - L[r + (x + w - 1) % w]); o[i * 4 + 1] = f(L[(y + 1) % h * w + x] - L[(y + h - 1) % h * w + x]); o[i * 4 + 2] = 255; o[i * 4 + 3] = L[i] * 255; }
  const t = new THREE.DataTexture(o, w, h); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t;
}
const vueltas = (W, H, x, y, r, f) => { for (const a of [-W, 0, W]) for (const b of [-H, 0, H]) if (x + a + r > 0 && x + a - r < W && y + b + r > 0 && y + b - r < H) f(x + a, y + b); };
function nubes(g, W, H, n, a) { for (let k = 0; k < n; k++) { const r = rr(20, 150), v = rnd() < .5 ? 90 : 245; vueltas(W, H, rr(0, W), rr(0, H), r, (x, y) => { const G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, `rgba(${v},${v},${v},${a})`); G.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = G; g.fillRect(x - r, y - r, 2 * r, 2 * r); }); } }
const DIB = {
  blanco() { const [c, g] = canvas(8); g.fillStyle = '#fff'; g.fillRect(0, 0, 8, 8); return c; },
  tablas() { const [c, g] = canvas(2048, 1024), n = 8, h = 128; for (let r = 0; r < n; r++) { const y = r * h, a = rr(0, 2048), w = rr(900, 1150); for (const [x, q] of [[a, w], [a + w, 2048 - w]]) { const t = rr(-13, 13) | 0, S = sd; for (const o of [-2048, 0]) { sd = S; if (x + o + q > 0 && x + o < 2048) grain(g, x + o, y, q, h, `rgb(${238 + t},${229 + t},${217 + t})`, .1, 2048); } g.fillStyle = 'rgba(48,28,14,.7)'; for (const o of [-2048, 0]) g.fillRect(x + o, y, 2.5, h); } g.fillStyle = 'rgba(48,28,14,.7)'; g.fillRect(0, y, 2048, 2.5); } return c; },
  espiga() { const N = 1000, u = 100, n = 5, [c, g] = canvas(N); for (let k = 0; k < 2 * n; k++) { const S = rr(1, 1e6) | 0, t = rr(-15, 13) | 0, bs = `rgb(${238 + t},${229 + t},${217 + t})`, t2 = rr(-15, 13) | 0, b2 = `rgb(${231 + t2},${221 + t2},${208 + t2})`; for (const a of [-N, 0, N]) for (const b of [-N, 0, N]) { let x = k * u + a, y = k * u + b; if (x < N && x + n * u > 0 && y < N && y + u > 0) { sd = S; grain(g, x, y, n * u, u, bs, .1, N); g.strokeStyle = 'rgba(48,28,14,.75)'; g.lineWidth = 2.4; g.strokeRect(x, y, n * u, u); } x = (k + n) * u + a; y = (k - n + 1) * u + b; if (x < N && x + u > 0 && y < N && y + n * u > 0) { sd = S + 77; g.save(); g.translate(x + u, y); g.rotate(Math.PI / 2); grain(g, 0, 0, n * u, u, b2, .1, N); g.restore(); g.strokeStyle = 'rgba(48,28,14,.75)'; g.lineWidth = 2.4; g.strokeRect(x, y, u, n * u); } } sd = S + 991; } return c; },
  marmol(junta) { const N = 1024, [c, g] = canvas(N); g.fillStyle = '#f3f1ed'; g.fillRect(0, 0, N, N); nubes(g, N, N, 160, .045); for (let k = 0; k < 34; k++) { const S = sd, big = k < 6, x0 = rr(0, N), y0 = rr(0, N); for (const a of [-N, 0, N]) for (const b of [-N, 0, N]) { sd = S + 5; let x = x0 + a, y = y0 + b, d = rr(.5, 1); g.beginPath(); g.moveTo(x, y); for (let i = 0; i < (big ? 44 : 20); i++) { d += rr(-.34, .34); d = Math.max(.1, Math.min(1.45, d)); x += Math.cos(d) * 15; y += Math.sin(d) * 15; g.lineTo(x, y); } if (big) { g.strokeStyle = 'rgba(120,114,106,.09)'; g.lineWidth = 17; g.stroke(); g.strokeStyle = 'rgba(104,98,90,.3)'; g.lineWidth = 2.6; g.stroke(); } else { g.strokeStyle = 'rgba(120,114,106,.2)'; g.lineWidth = 1.1; g.stroke(); } } sd = S + 311; } if (junta) { g.fillStyle = '#b3aca1'; for (const q of [0, 512]) { g.fillRect(q, 0, 3, N); g.fillRect(0, q, N, 3); } } return c; },
  porcelanato() { return DIB.marmol(true); },
  cemento() { const [c, g] = canvas(1024); g.fillStyle = '#dedbd6'; g.fillRect(0, 0, 1024, 1024); nubes(g, 1024, 1024, 900, .05); for (let k = 0; k < 500; k++) { const x = rr(0, 1024), y = rr(0, 1024); g.strokeStyle = `rgba(${rnd() < .5 ? '255,255,255' : '70,66,60'},.045)`; g.lineWidth = rr(1, 9); const r = rr(40, 150), a = rr(0, 6); vueltas(1024, 1024, x, y, r + 9, (p, q) => { g.beginPath(); g.arc(p, q, r, a, a + 1.1); g.stroke(); }); } return c; },
  calcareo() { const N = 512, [c, g] = canvas(N * 2), q = N; const uno = (X, Y) => { g.save(); g.translate(X, Y); g.beginPath(); g.rect(0, 0, q, q); g.clip(); g.fillStyle = '#efebe3'; g.fillRect(0, 0, q, q); const D = '#8e8a83', M = '#c3bdb2'; for (const [a, b] of [[0, 0], [q, 0], [0, q], [q, q]]) { g.fillStyle = D; g.beginPath(); g.arc(a, b, q * .42, 0, 7); g.fill(); g.fillStyle = '#efebe3'; g.beginPath(); g.arc(a, b, q * .33, 0, 7); g.fill(); g.fillStyle = M; g.beginPath(); g.arc(a, b, q * .24, 0, 7); g.fill(); g.fillStyle = D; g.beginPath(); g.arc(a, b, q * .1, 0, 7); g.fill(); } g.translate(q / 2, q / 2); for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.fillStyle = k % 2 ? D : M; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(q * .1, -q * .12, 0, -q * (k % 2 ? .3 : .24)); g.quadraticCurveTo(-q * .1, -q * .12, 0, 0); g.fill(); } g.fillStyle = '#efebe3'; g.beginPath(); g.arc(0, 0, q * .05, 0, 7); g.fill(); g.restore(); g.strokeStyle = '#a39c90'; g.lineWidth = 5; g.strokeRect(X, Y, q, q); }; for (const a of [0, N]) for (const b of [0, N]) uno(a, b); nubes(g, 1024, 1024, 250, .05); return c; },
  moquette() { const [c, g] = canvas(512); g.fillStyle = '#d0d0d0'; g.fillRect(0, 0, 512, 512); for (let k = 0; k < 30000; k++) { const v = rr(150, 255) | 0; g.fillStyle = `rgba(${v},${v},${v},.6)`; g.fillRect(rr(0, 512), rr(0, 512), 2, rr(2, 4)); } return c; },
  ladrillo(vis) { const W = 1024, H = 1024, [c, g] = canvas(W, H), rows = 14, h = H / rows, w = W / 4; g.fillStyle = vis ? '#c4bcb0' : '#dcdad6'; g.fillRect(0, 0, W, H); for (let r = 0; r < rows; r++) for (let k = 0; k < 4; k++) { const t = rr(-22, 20) | 0, S = sd, hu = rr(0, 1); for (const o of r % 2 && k === 3 ? [0, -W] : [0]) { sd = S; const x = k * w + (r % 2) * w / 2 + o, X = x + 6 + rr(0, 2), Y = r * h + 6 + rr(0, 2), a = w - 12 - rr(0, 3), b = h - 12 - rr(0, 3); g.fillStyle = vis ? `rgb(${168 + t + hu * 12 | 0},${122 + t * .9 - hu * 16 | 0},${102 + t * .8 - hu * 18 | 0})` : `rgb(${243 + t * .4 | 0},${241 + t * .4 | 0},${237 + t * .4 | 0})`; g.beginPath(); g.roundRect(X, Y, a, b, 6); g.fill(); g.save(); g.clip(); for (let j = 0; j < 110; j++) { const v = rnd() < .5 ? '40,20,12' : '255,235,215'; g.fillStyle = `rgba(${v},${rr(.03, .16)})`; g.beginPath(); g.ellipse(X + rr(0, a), Y + rr(0, b), rr(1, 7), rr(1, 4), 0, 0, 7); g.fill(); } g.restore(); } sd = S + 1234; } return c; },
  listones() { const N = 1024, n = 16, w = N / n, [c, g] = canvas(N); g.fillStyle = '#1d1511'; g.fillRect(0, 0, N, N); g.save(); g.translate(N, 0); g.rotate(Math.PI / 2); for (let k = 0; k < n; k++) { const t = rr(-13, 13) | 0; grain(g, 0, k * w + w * .16, N, w * .68, `rgb(${222 + t},${207 + t},${188 + t})`, .13, N); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, k * w + w * .16, N, 4); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(0, k * w + w * .78, N, 4); } g.restore(); return c; },
  empapelado() { const N = 1024, [c, g] = canvas(N); g.fillStyle = '#e9e7e2'; g.fillRect(0, 0, N, N); const hoja = (x, y, a, L, f) => vueltas(N, N, x, y, L, (p, q) => { g.save(); g.translate(p, q); g.rotate(a); g.fillStyle = f; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * .3, -L * .3, L * .8, -L * .2, L, 0); g.bezierCurveTo(L * .8, L * .2, L * .3, L * .3, 0, 0); g.fill(); g.strokeStyle = '#e9e7e2'; g.lineWidth = 2; g.beginPath(); g.moveTo(L * .08, 0); g.lineTo(L * .9, 0); g.stroke(); g.restore(); }); for (const [X, Y, d, f] of [[130, 60, 1, '#bdbab2'], [640, 560, 1, '#bdbab2'], [400, 330, -1, '#d2cfc8'], [900, 850, -1, '#d2cfc8']]) { let x = X, y = Y, a = d > 0 ? .9 : 2.2; for (let k = 0; k < 11; k++) { const nx = x + Math.cos(a) * 46, ny = y + Math.sin(a) * 46; vueltas(N, N, x, y, 60, (p, q) => { g.strokeStyle = f; g.lineWidth = 5; g.beginPath(); g.moveTo(p, q); g.lineTo(p + nx - x, q + ny - y); g.stroke(); }); hoja(x, y, a - .95, 108 - k * 5, f); hoja(x, y, a + .95, 108 - k * 5, f); x = nx; y = ny; a += .1 * Math.sin(k * .8) * d; } hoja(x, y, a, 70, f); } return c; }
};
return { canvas, tex, rr, rnd, boucleTex, weaveTex, noiseTex, woodTex, artTV, artPrint, relieve, DIB };
}
