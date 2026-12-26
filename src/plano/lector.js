/* ---------- LECTOR: de la imagen a paredes, aberturas y ambientes. Mismas reglas para cualquier plano ---------- */
// ventana deslizante sobre una máscara 0/1: deja 1 donde hay al menos `min` unos entre [i-a, i+b]
function franja(src, W, H, eje, a, b, min) {
  const o = new Uint8Array(W * H), n = eje ? H : W, m = eje ? W : H, p = eje ? W : 1, q = eje ? 1 : W;
  for (let j = 0; j < m; j++) { let s = 0; const z = j * q; for (let i = 0; i < Math.min(b, n); i++) s += src[z + i * p]; for (let i = 0; i < n; i++) { if (i + b < n) s += src[z + (i + b) * p]; if (i - a - 1 >= 0) s -= src[z + (i - a - 1) * p]; o[z + i * p] = s >= min ? 1 : 0; } }
  return o;
}
const erosion = (m, W, H, e) => { const a = e >> 1, b = e - 1 - a; return franja(franja(m, W, H, 0, a, b, e), W, H, 1, a, b, e); };
const dilata = (m, W, H, e) => { const b = e >> 1, a = e - 1 - b; return franja(franja(m, W, H, 0, a, b, 1), W, H, 1, a, b, 1); };
// componentes conectados de los píxeles con valor v
function partes(m, W, H, v = 1, ocho = false) {
  const L = new Int32Array(W * H), S = [null], pila = new Int32Array(W * H + 8);
  for (let s = 0; s < W * H; s++) { if (m[s] !== v || L[s]) continue; const id = S.length; let n = 0, x0 = W, y0 = H, x1 = 0, y1 = 0, a = 0; pila[n++] = s; L[s] = id;
    while (n) { const c = pila[--n], x = c % W, y = (c / W) | 0; a++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      const ir = i => { if (m[i] === v && !L[i]) { L[i] = id; pila[n++] = i; } };
      if (x > 0) ir(c - 1); if (x < W - 1) ir(c + 1); if (y > 0) ir(c - W); if (y < H - 1) ir(c + W);
      if (ocho) { if (x > 0 && y > 0) ir(c - W - 1); if (x < W - 1 && y > 0) ir(c - W + 1); if (x > 0 && y < H - 1) ir(c + W - 1); if (x < W - 1 && y < H - 1) ir(c + W + 1); } }
    S.push({ id, a, x0, y0, x1: x1 + 1, y1: y1 + 1, borde: x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1 }); }
  return { L, S };
}
function distancia(m, W, H) { const d = new Float32Array(W * H); for (let i = 0; i < d.length; i++) d[i] = m[i] ? 1e6 : 0; const f = (i, j, c) => { if (d[j] + c < d[i]) d[i] = d[j] + c; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!d[i]) continue; if (x) f(i, i - 1, 1); if (y) { f(i, i - W, 1); if (x) f(i, i - W - 1, 1.35); if (x < W - 1) f(i, i - W + 1, 1.35); } }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (!d[i]) continue; if (x < W - 1) f(i, i + 1, 1); if (y < H - 1) { f(i, i + W, 1); if (x) f(i, i + W - 1, 1.35); if (x < W - 1) f(i, i + W + 1, 1.35); } }
  return d; }
const mediana = a => { if (!a.length) return 0; const b = Float32Array.from(a).sort(); return b[b.length >> 1]; };
function grosor(m, W, H, si) { const d = distancia(m, W, H), v = []; for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const i = y * W + x, q = d[i]; if (q <= 1) continue; let ok = 1; for (let b = -2; b <= 2 && ok; b++) for (let a = -2; a <= 2; a++) if (d[i + a + b * W] > q) { ok = 0; break; } if (ok) v.push(q); } return mediana(v) * 2 || si; }

function leerPlano(rgba, W, H, k) {
  const N = W * H, g = new Uint8Array(N), hi = new Uint32Array(256); for (let i = 0; i < N; i++) { const j = i * 4; g[i] = rgba[j] * .299 + rgba[j + 1] * .587 + rgba[j + 2] * .114; hi[g[i]]++; }
  let tot = 0; for (let i = 0; i < 256; i++) tot += i * hi[i]; let wb = 0, sb = 0, mx = -1, ot = 128; for (let t = 0; t < 256; t++) { wb += hi[t]; if (!wb || wb === N) continue; sb += t * hi[t]; const d = sb / wb - (tot - sb) / (N - wb), v = wb * (N - wb) * d * d; if (v > mx) mx = v, ot = t; }
  // plano a color (de venta): las paredes son negras; los muebles, marrones o grises y con color
  const croma = j => Math.max(rgba[j], rgba[j + 1], rgba[j + 2]) - Math.min(rgba[j], rgba[j + 1], rgba[j + 2]);
  let pintados = 0; for (let i = 0; i < N; i++) if (g[i] > 60 && g[i] < 235 && croma(i * 4) > 30) pintados++;
  const color = pintados > .15 * N, lim = color ? 95 : Math.min(170, ot + 15), B = new Uint8Array(N); for (let i = 0; i < N; i++) B[i] = g[i] < lim && (!color || croma(i * 4) < 30) ? 1 : 0;
  k = Math.max(1, k); const e = Math.max(3, Math.round(2.1 * k)), big = Math.max(W, H), M = dilata(erosion(B, W, H, e), W, H, e);
  let c = partes(M, W, H, 1, true), ok = c.S.map(s => s && Math.max(s.x1 - s.x0, s.y1 - s.y0) > .045 * big); const M0 = new Uint8Array(N); for (let i = 0; i < N; i++) if (ok[c.L[i]]) M0[i] = 1;
  const t0 = grosor(M0, W, H, e); c.S.forEach((s, i) => { if (!s) return; const w = s.x1 - s.x0, h = s.y1 - s.y0, lo = Math.min(w, h), up = Math.max(w, h); if (ok[i] || !(lo >= .75 * t0 && up >= 1.4 * t0 && s.a > .7 * w * h)) return;
    // una pieza chica es pared solo si sigue la línea de otra pared (así no se cuelan letras)
    const ax = w >= h ? 0 : 1, cx = (s.x0 + s.x1) >> 1, cy = (s.y0 + s.y1) >> 1, n = ax ? H : W, m = (u, v) => ax ? M0[u * W + v] : M0[v * W + u], v0 = ax ? cx : cy, lim = ax ? W : H; let si = 0; for (const d of [-1, 1]) { let u = d < 0 ? (ax ? s.y0 : s.x0) - 1 : (ax ? s.y1 : s.x1), q = 0; while (u >= 0 && u < n && q < .24 * big && !m(u, v0)) u += d, q++; if (u < 0 || u >= n || q >= .24 * big) continue; let a = v0, b = v0; u = Math.min(n - 1, Math.max(0, u + d * 2)); while (a > 0 && m(u, a - 1)) a--; while (b < lim - 1 && m(u, b + 1)) b++; if (b - a < 4.5 * t0) si++; } if (si === 2) ok[i] = true; });
  // el edificio es el grupo más grande de trazos cercanos
  const q = 8, w2 = Math.ceil(W / q), h2 = Math.ceil(H / q), P = new Uint8Array(w2 * h2); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; M[i] = ok[c.L[i]] ? 1 : 0; if (M[i]) P[((y / q) | 0) * w2 + ((x / q) | 0)] = 1; }
  const gr = partes(dilata(P, w2, h2, Math.max(3, Math.round(.14 * big / q))), w2, h2), peso = new Float64Array(gr.S.length); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (M[y * W + x]) peso[gr.L[((y / q) | 0) * w2 + ((x / q) | 0)]]++;
  let m = 1; for (let i = 1; i < peso.length; i++) if (peso[i] > peso[m]) m = i; const bb = [W, H, 0, 0]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!M[i]) continue; if (gr.L[((y / q) | 0) * w2 + ((x / q) | 0)] !== m) { M[i] = 0; continue; } if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x >= bb[2]) bb[2] = x + 1; if (y >= bb[3]) bb[3] = y + 1; }
  const cl = []; for (let i = 0; i < N; i += 7) if (g[i] > 200) cl.push(g[i]); const um = (mediana(cl) || 250) - 14, th = new Uint8Array(N); for (let i = 0; i < N; i++) th[i] = color ? (g[i] < 210 && croma(i * 4) < 45 ? 1 : 0) : g[i] < um ? 1 : 0;
  return { W, H, k, e, M, th, color, bb, tw: grosor(M, W, H, e), lado: Math.sqrt(Math.max(1, (bb[2] - bb[0]) * (bb[3] - bb[1]))) };
}
// tapones: huecos entre dos paredes del mismo grueso. pm = píxeles por metro (aprox)
function buscarAberturas(p, pm) {
  const { W, H, k, M, th, tw, color } = p, gd = (color ? 1.25 : 1.15) * pm, gw = 3.6 * pm, F = [];
  // en los planos a color los bordes de una puerta en esquina casi no se enfrentan: se acepta menos solape
  const fino = color ? .15 : .28;
  for (const ax of [0, 1]) { const n = ax ? H : W, f = ax ? W : H, at = (i, j) => ax ? i * W + j : j * W + i, frac = (A, j, a, b) => { let s = 0; a |= 0; b |= 0; for (let i = a; i < b; i++) s += A[at(i, j)]; return s / Math.max(1, b - a); };
    let act = []; const cierra = t => { let { a, b, y0, y1, fr } = t, L = b - a, fh = y1 - y0;
      if (fh > 1.85 * tw + 2 && L > 1.2 * tw) { const ru = []; let ini = -1; for (let j = y0; j <= y1; j++) { const s = j < y1 && frac(th, j, a + .08 * L, a + .92 * L) > .8; if (s && ini < 0) ini = j; if (!s && ini >= 0) { ru.push([ini, j]); ini = -1; } } let bst = null; for (let u = 0; u < ru.length; u++) for (let v = u + 1; v < ru.length; v++) { const d = ru[v][1] - ru[u][0]; if (d > .4 * tw && d <= 2.2 * tw && (!bst || v - u > bst[0])) bst = [v - u, ru[u][0], ru[v][1]]; } if (bst) { y0 = bst[1]; y1 = bst[2]; fr = 1; fh = Math.min(y1 - y0, 1.85 * tw); } }
      if (!(fh >= fino * tw && fh <= 1.85 * tw + 2 && L > .9 * fh)) return; const o = Math.max(2, (.35 * tw) | 0), pega = (r0, r1) => { let s = 0, c = 0; for (let j = Math.max(0, r0); j < Math.min(f, r1); j++) { s += frac(M, j, a, b); c++; } return c && s / c > .45; }; if (pega(y0 - o, y0) || pega(y1, y1 + o)) return;
      const pd = (.25 * tw) | 0; let lin = 0, an = false; for (let j = Math.max(0, y0 - pd); j < Math.min(f, y1 + pd); j++) { const s = frac(th, j, a + .08 * L, a + .92 * L) > .8; if (s && !an) lin++; an = s; } const vent = lin >= 2; if (!vent && L > gd) return;
      F.push({ r: ax ? [y0, a, y1, b] : [a, y0, b, y1], ax, tipo: vent ? 'ventana' : 'puerta', L, fr }); };
    for (let j = 0; j <= f; j++) { let ru = []; if (j < f) { let fin = -1; for (let i = 0; i < n; i++) if (M[at(i, j)]) { if (fin >= 0 && i - fin > .8 * tw && i - fin <= gw) ru.push([fin, i]); fin = i + 1; } }
      const nu = []; for (const t of act) { const z = ru.findIndex(r => Math.abs(r[0] - t.a) <= 2.2 * k && Math.abs(r[1] - t.b) <= 2.2 * k); if (z >= 0) { ru.splice(z, 1); t.y1 = j + 1; nu.push(t); } else cierra(t); } act = nu; for (const r of ru) act.push({ a: r[0], b: r[1], y0: j, y1: j + 1, fr: 0 }); } }
  const O = []; for (const f of F.sort((a, b) => a.L - b.L)) { const a = f.r; if (!O.some(({ r: b }) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > .4 * Math.min(a[2] - a[0], b[2] - b[0]) && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > .4 * Math.min(a[3] - a[1], b[3] - b[1]))) O.push(f); }
  return O;
}
export function ambientes(p, A, pm, min = .7) {
  const { W, H, M, e } = p; let C = M.slice(); for (const f of A) { const [x0, y0, x1, y1] = f.r.map(Math.round); for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) C.fill(1, y * W + Math.max(0, x0), y * W + Math.min(W, x1)); }
  C = erosion(dilata(C, W, H, e), W, H, e); for (let x = 0; x < W; x++) C[x] = C[(H - 1) * W + x] = 0; for (let y = 0; y < H; y++) C[y * W] = C[y * W + W - 1] = 0;
  const c = partes(C, W, H, 0), D = distancia(C.map(v => 1 - v), W, H), R = []; const mx = new Float32Array(c.S.length), px = new Int32Array(c.S.length); for (let i = 0; i < W * H; i++) { const l = c.L[i]; if (l && D[i] > mx[l]) mx[l] = D[i], px[l] = i; }
  c.S.forEach((s, i) => { if (s && !s.borde && s.a >= min * pm * pm && mx[i] >= .32 * pm) R.push({ id: i, a: s.a, b: [s.x0, s.y0, s.x1, s.y1], c: [px[i] % W, (px[i] / W) | 0], rad: mx[i] }); });
  return { L: c.L, R, afuera: new Set(c.S.filter(s => s && s.borde).map(s => s.id)) };
}
export function lados(p, am, f) { const [x0, y0, x1, y1] = f.r, d = p.tw * .6 + 3, mx = (x0 + x1) >> 1, my = (y0 + y1) >> 1; return [-1, 1].map(s => { const x = f.ax ? (s < 0 ? x0 : x1) + s * d | 0 : mx, y = f.ax ? my : (s < 0 ? y0 : y1) + s * d | 0; if (x < 0 || y < 0 || x >= p.W || y >= p.H) return -1; const l = am.L[y * p.W + x]; return am.afuera.has(l) ? -1 : am.R.some(r => r.id === l) ? l : 0; }); }
// ¿hay una hoja dibujada? busca la línea perpendicular en alguna punta
function hoja(p, f) { const { W, H, th } = p, a = f.ax ? f.r[1] : f.r[0], b = f.ax ? f.r[3] : f.r[2], c0 = f.ax ? f.r[0] : f.r[1], c1 = f.ax ? f.r[2] : f.r[3], L = b - a; let best = null;
  for (const punta of [0, 1]) for (const s of [-1, 1]) for (let o = -.12; o <= .22; o += 1 / Math.max(8, L)) { const u = Math.round(punta ? b - o * L : a + o * L); let n = 0, t = 0; for (let d = .15 * L; d < .82 * L; d++) { const v = Math.round(s < 0 ? c0 - d : c1 + d), x = f.ax ? v : u, y = f.ax ? u : v; if (x < 0 || y < 0 || x >= W || y >= H) continue; t++; n += th[y * W + x] && !p.M[y * W + x] ? 1 : 0; } const q = n / Math.max(1, t); if (t > 4 && q > .72 && (!best || q > best.q)) best = { q, punta, s }; }
  return best; }
// Planos de línea fina: la pared son dos líneas y en el medio queda blanco. Se pintan esas franjas largas y angostas.
function rellenar(rgba, W, H) {
  const N = W * H, claro = new Uint8Array(N); for (let i = 0; i < N; i++) { const j = i * 4; claro[i] = Math.min(rgba[j], rgba[j + 1], rgba[j + 2]) < 200 ? 0 : 1; } // los marcos de color (puertas) también cierran la pared
  const c = partes(claro, W, H), D = distancia(claro, W, H), ancho = new Float32Array(c.S.length), big = Math.max(W, H); for (let i = 0; i < N; i++) { const l = c.L[i]; if (l && D[i] > ancho[l]) ancho[l] = D[i]; }
  const pared = c.S.map((s, i) => !!s && !s.borde && ancho[i] >= 1.5 && ancho[i] <= .018 * big && Math.max(s.x1 - s.x0, s.y1 - s.y0) > .05 * big), O = new Uint8ClampedArray(rgba);
  for (let i = 0; i < N; i++) if (pared[c.L[i]] || !claro[i]) O.fill(0, i * 4, i * 4 + 3);
  return O;
}
export function leerTodo(rgba, W, H, k, pm) {
  const p = leerUno(rgba, W, H, k, pm); if (p.am.R.length > 1) return p;
  // casi no encontró ambientes: probar como plano de línea fina
  const q = leerUno(rellenar(rgba, W, H), W, H, k, pm); return q.am.R.length > p.am.R.length ? q : p;
}
function leerUno(rgba, W, H, k, pm) {
  const p = leerPlano(rgba, W, H, k); let A = buscarAberturas(p, pm || (p.lado / 9)), m = pm || p.lado / 9, am;
  if (!pm) { const d = A.filter(f => f.tipo === 'puerta' && hoja(p, f)).map(f => f.L); if (d.length > 1) { m = Math.min(1.7, Math.max(.6, mediana(d) / .78 / m)) * m; A = buscarAberturas(p, m); } }
  am = ambientes(p, A, m); A = A.filter(f => !f.fr || lados(p, am, f).some(l => l === -1)); am = ambientes(p, A, m);
  A = A.filter(f => { const l = lados(p, am, f); if (l[0] === l[1] || !l.some(v => v > 0)) return false; const h = hoja(p, f), ext = l.includes(-1); if (f.tipo === 'ventana' && !ext) f.tipo = 'puerta'; if (f.tipo === 'puerta') { f.h = h && { punta: h.punta, s: h.s }; if (!h && !ext) f.tipo = 'paso'; } return true; });
  A.forEach((f, i) => { f.id = i + 1; delete f.fr; delete f.L; });
  { const c = partes(p.M, W, H, 1, true), am = ambientes(p, A, m), r = Math.ceil(p.tw), tot = p.M.reduce((a, b) => a + b, 0), saca = c.S.map(s => { if (!s || s.a > .12 * tot) return false; for (let y = Math.max(0, s.y0 - r); y < Math.min(H, s.y1 + r); y += 2) for (let x = Math.max(0, s.x0 - r); x < Math.min(W, s.x1 + r); x += 2) if (am.R.some(q => q.id === am.L[y * W + x])) return false; return !A.some(f => f.r[0] < s.x1 + r && f.r[2] > s.x0 - r && f.r[1] < s.y1 + r && f.r[3] > s.y0 - r); }); const B = [W, H, 0, 0]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!p.M[i]) continue; if (saca[c.L[i]]) { p.M[i] = 0; continue; } B[0] = Math.min(B[0], x); B[1] = Math.min(B[1], y); B[2] = Math.max(B[2], x + 1); B[3] = Math.max(B[3], y + 1); } if (B[2]) p.bb = B; } p.A = A; p.pm = m; p.am = ambientes(p, A, m); return p;
}
