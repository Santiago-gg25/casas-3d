/* ---------- CATÁLOGO: muebles, materiales y fotos. No sabe nada de la casa ---------- */
// El paquete (catalogo.bin) lo arma probador/build.mjs. T son los dibujos de tex.js.
export async function abrirCatalogo(THREE, T, url, avance = () => { }) {
const { canvas, tex, rr, rnd, boucleTex, weaveTex, noiseTex, woodTex, artTV, artPrint } = T;
const res = await fetch(url); if (!res.ok) throw new Error('No está ' + url);
// cuenta lo que va llegando, para mostrar el avance en el teléfono
const total = +res.headers.get('content-length') || 0; let llegado = 0, visto = -1;
const contar = new TransformStream({ transform(trozo, c) { llegado += trozo.byteLength; const q = total ? Math.min(99, llegado / total * 100 | 0) : 0; if (q !== visto) avance(visto = q); c.enqueue(trozo); } });
const buf = await new Response(res.body.pipeThrough(contar).pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
const hl = new Uint32Array(buf, 0, 1)[0], H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), B0 = 4 + hl + (4 - hl % 4) % 4;
const view = (A, [o, l]) => new A(buf, B0 + o, l / A.BYTES_PER_ELEMENT), MATS = H.mats;
// las formas vienen reordenadas para pesar menos (probador/filtro.mjs): se devuelven a su orden
if (H.filtro) for (const M of Object.values(H.models)) for (const q of M.parts) {
  const volver = ([o, l], paso, A) => { const k = A.BYTES_PER_ELEMENT, n = l / k, b = new Uint8Array(buf, B0 + o, l), c = b.slice(); for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) b[i * k + j] = c[j * n + i]; const a = view(A, [o, l]); for (let i = paso; i < n; i++) a[i] += a[i - paso]; };
  volver(q.p, 4, Uint16Array); volver(q.n, 4, Uint8Array); if (!q.uf) volver(q.uv, 2, Uint16Array); volver(q.i, 1, q.big ? Uint32Array : Uint16Array);
}
const imgs = await Promise.all(H.tex.map(async r => { const im = new Image(), u = URL.createObjectURL(new Blob([view(Uint8Array, r)], { type: 'image/webp' })); im.src = u; await im.decode(); URL.revokeObjectURL(u); return im; }));
const relB = boucleTex(), relW = weaveTex(), relN = noiseTex(), wood = woodTex();
const UD = { value: new THREE.Color(1, 1, 1) }, f3 = v => Number(v).toFixed(3);
const LACAS = [['Blanco', '#ebe5db'], ['Arena', '#c9c1b2'], ['Salvia', '#a3ab96'], ['Azul', '#7f8f9e'], ['Terracota', '#b07f69'], ['Grafito', '#5a5855']];
const TELAS = [['Crudo', '#dccbb2'], ['Topo', '#988470'], ['Terracota', '#a2573b'], ['Oliva', '#6c6d50'], ['Azul petróleo', '#2f4d59'], ['Rosa viejo', '#b98a80'], ['Grafito', '#45423f']];
const suave = hex => { const c = new THREE.Color(hex), h = {}; c.getHSL(h, THREE.SRGBColorSpace); return c.setHSL(h.h, h.s * .7, Math.min(.92, h.l * 1.06 + .035), THREE.SRGBColorSpace); };
const REL = { sofa: [relB, 5.5, .42, .2], boucle: [relB, 3.2, .85, .34], chair: [relW, 9, .5, .2], linen: [relW, 10, .5, .16], felt: [relN, 4, .3, .1], stone: [relN, 5, .3, .3], clay: [relN, 5, .3, .22], wall: [relN, 2.2, .05, .02], ceramic: [relN, 3, .05, .03], shade: [relW, 9, .3, .12], curtain: [relW, 12, .2, .08], soil: [relB, 6, 1, .7], bark: [relN, 8, .7, .4], steel: [relN, 1.5, .03, .02] };
const tri = r => `{ vec3 N = normalize(vNw), w = pow(abs(N), vec3(4.)); w /= w.x+w.y+w.z; vec3 p = vW*${f3(r[1])}; vec4 a = texture2D(tR, p.zy), b = texture2D(tR, p.xz), c = texture2D(tR, p.xy);
  vec3 q = vec3(0., a.y-.5, a.x-.5)*w.x + vec3(b.x-.5, 0., b.y-.5)*w.y + vec3(c.x-.5, c.y-.5, 0.)*w.z; vec3 nb = normalize(N + q*2.*${f3(r[2])});
  float h = a.a*w.x + b.a*w.y + c.a*w.z; diffuseColor.rgb *= 1. + (h-.55)*${f3(r[3] * 1.6)};`;
function itemShade(m, key, r, extra = '') {
  m.userData.K = { value: 1 }; m.customProgramCacheKey = () => 'i' + key;
  m.onBeforeCompile = s => { s.uniforms.uK = m.userData.K; s.uniforms.uD = UD; s.uniforms.uMin = { value: ['leaf', 'pampas', 'stem'].includes(key) ? .72 : /planta/.test(key) ? .5 : 0 }; if (r) s.uniforms.tR = { value: r[0] };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float bO; varying float vO; varying vec3 vW; varying vec3 vNw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = bO; vW = position; vNw = normal;');
    let F = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vO; varying vec3 vW; varying vec3 vNw; uniform float uK; uniform vec3 uD; uniform float uMin; uniform sampler2D tR;');
    if (r) F = F.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + tri(r) + ' normal = normalize(normal + (viewMatrix*vec4(0.)).xyz + normalize(vNb*(nb - N) + vec3(1e-6))*length(nb - N)*(gl_FrontFacing ? 1. : -1.)); }').replace('uniform float uK;', 'uniform float uK; varying mat3 vNb;');
    if (r) s.vertexShader = s.vertexShader.replace('attribute float bO;', 'attribute float bO; varying mat3 vNb;').replace('vO = bO;', 'vO = bO; vNb = normalMatrix;');
    F = F.replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nfloat vq = max(vO, uMin); float oc = vq*vq*(1.6 - .6*vq); iblIrradiance *= oc*uK*uD; radiance *= smoothstep(0., .8, vO)*uK*uD;');
    if (extra) F = F.replace('#include <emissivemap_fragment>', extra);
    s.fragmentShader = F; };
  return m;
}
const artT = artTV(), artI = { artA: artPrint('A'), artC: artPrint('C') };
const texOf = (d, srgb) => { if (!d) return null; const t = new THREE.Texture(imgs[d.i]); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.offset.fromArray(d.o); t.repeat.fromArray(d.s); t.rotation = d.r; t.anisotropy = 8; t.needsUpdate = true; return t; };
function velvet(m, hex) { const c = suave(hex); m.color.copy(c).multiplyScalar(.58); m.sheen = 1; m.sheenColor.copy(c).multiplyScalar(.9); m.sheenRoughness = .5; }
function makeMat(item, p, k) {
  if (p.mat !== '*') { const d = MATS[p.mat], m = new THREE.MeshStandardMaterial({ color: d.color, roughness: d.rough, metalness: d.metal || 0, side: d.two || p.mat === 'sofa' ? 2 : 0 }); if (['oak', 'frame'].includes(p.mat)) m.map = wood; if (p.mat === 'screen') { m.map = artT; m.color.set('#777'); } if (artI[p.mat]) { m.map = artI[p.mat]; m.color.set('#fff'); }
    return itemShade(m, p.mat, REL[p.mat], p.mat === 'screen' ? 'totalEmissiveRadiance += sampledDiffuseColor.rgb*.8; diffuseColor.rgb = vec3(.008);' : p.mat === 'shade' ? 'totalEmissiveRadiance += vec3(1.,.8,.55)*(.4 + .25*vO);' : p.mat === 'globe' ? 'totalEmissiveRadiance += vec3(1.,.86,.66)*1.15;' : ''); }
  const d = p.def, m = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(d.c[0], d.c[1], d.c[2]), roughness: d.r, metalness: d.m, side: d.two || d.a !== 'OPAQUE' ? 2 : 0 });
  m.map = texOf(d.map, true); m.normalMap = texOf(d.nm); m.normalScale.setScalar(d.ns || 1); const rm = texOf(d.rm); m.roughnessMap = rm; m.metalnessMap = rm; if (d.a === 'MASK' || d.a === 'BLEND') m.alphaTest = d.a === 'MASK' ? d.ac || .5 : .45;
  if (/glass|transmission/i.test(p.name)) { m.transparent = true; m.opacity = /filament/i.test(p.name) ? 1 : .28; m.roughness = .08; m.metalness = 0; m.depthWrite = false; m.side = 0; }
  if (d.sheen) { m.sheen = 1; m.sheenColor.setRGB(d.sheen[0], d.sheen[1], d.sheen[2]); m.sheenRoughness = d.sheen[3]; }
  return itemShade(m, item + k);
}
const uvA = q => { if (q.uf) return new THREE.BufferAttribute(view(Float32Array, q.uv), 2); const a = view(Int16Array, q.uv), f = new Float32Array(a.length); for (let i = 0; i < a.length; i++) f[i] = a[i] / 2048; return new THREE.BufferAttribute(f, 2); };
const geom = (q, M, attr) => { const g = new THREE.BufferGeometry(), P = view(Uint16Array, q.p), n = P.length / 4, F = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) F[i * 3 + c] = M.min[c] + P[i * 4 + c] / 65535 * (M.max[c] - M.min[c]);
  g.setAttribute('position', new THREE.BufferAttribute(F, 3)); g.setAttribute('normal', new THREE.BufferAttribute(view(Int8Array, q.n), 4, true)); g.setAttribute('uv', uvA(q)); g.setAttribute(attr, new THREE.BufferAttribute(view(Uint8Array, q.b), attr === 'bA' ? 4 : 1, true)); g.setIndex(new THREE.BufferAttribute(view(q.big ? Uint32Array : Uint16Array, q.i), 1)); return g; };
const SEC = [['salon', 'Salón'], ['cocina', 'Cocina'], ['comedor', 'Comedor'], ['dorm', 'Dormitorio'], ['luz', 'Iluminación'], ['deco', 'Alfombras y deco']];
const CAT = [
  ['salon', 'sofaTerciopelo', 'Sofá curvo de terciopelo', 'v'], ['salon', 'sofaCanal', 'Sofá de canales', 'sofa'], ['salon', 'sofaCuero', 'Sofá clásico de cuero'], ['salon', 'sillonBoucle', 'Sillón de bouclé', 'boucle'], ['salon', 'sillaTerciopelo', 'Silla baja capitoné', 'v'], ['salon', 'mesaRatona', 'Mesa ratona de roble'], ['salon', 'mesaPiedra', 'Mesita de piedra'], ['salon', 'muebleTV', 'Mueble con TV'], ['salon', 'tvPared', 'TV de pared', '', { w: 1 }], ['salon', 'biblioteca', 'Biblioteca'], ['salon', 'pufSeda', 'Puf de seda', 'v'],
  ['cocina', 'heladera', 'Heladera'], ['cocina', 'bacha', 'Bacha con canilla', 'cab'], ['cocina', 'cocinaHorno', 'Cocina con horno', 'cab'], ['cocina', 'bajoMesada', 'Bajo mesada', 'cab'], ['cocina', 'alacena', 'Alacena', 'cab', { w: 1 }], ['cocina', 'barra', 'Barra desayunadora', 'cab'], ['cocina', 'isla', 'Isla con mesada', 'cab'], ['cocina', 'banqueta', 'Banqueta alta', 'chair'],
  ['comedor', 'mesaRect', 'Mesa rectangular'], ['comedor', 'mesaComedor', 'Mesa redonda'], ['comedor', 'mesaFlotante', 'Mesa flotante', '', { w: 1 }], ['comedor', 'sillaRoble', 'Silla de comedor', 'chair'],
  ['dorm', 'cama2', 'Cama de dos plazas', 'boucle'], ['dorm', 'cama1', 'Cama de una plaza', 'boucle'], ['dorm', 'mesitaLuz', 'Mesita de luz', 'cab'], ['dorm', 'ropero3', 'Ropero de tres puertas', 'cab'], ['dorm', 'ropero2', 'Ropero de dos puertas', 'cab'], ['dorm', 'comoda', 'Cómoda', 'cab'], ['dorm', 'tvPared', 'TV de pared', '', { w: 1 }], ['dorm', 'escritorio', 'Escritorio', 'cab'],
  ['luz', 'colgantePlisado', 'Colgante plisada', '', { c: 1, l: [.05, 1.88, 0] }], ['luz', 'colganteGlobo', 'Colgante de globo', '', { c: 1, l: [0, 1.6, 0] }], ['luz', 'colganteCampana', 'Colgante industrial', '', { c: 1, l: [0, 1.66, 0] }], ['luz', 'lampara', 'Lámpara de pie', '', { l: [0, 1.36, 0] }], ['luz', 'lamparaArco', 'Lámpara de arco', '', { l: [.52, 1.4, 0] }], ['luz', 'velador', 'Velador', '', { s: 1, l: [0, .33, 0] }], ['luz', 'lamparaMesa', 'Lámpara de mesa', '', { s: 1, l: [0, .36, 0] }], ['luz', 'aplique', 'Aplique de cobre', '', { w: 1, l: [0, 1.6, .2] }],
  ['deco', 'alfombraPersa', 'Alfombra persa'], ['deco', 'alfombraLana', 'Alfombra de lana', 'lana'], ['deco', 'alfombraYute', 'Alfombra de yute'], ['deco', 'arbol', 'Olivo'], ['deco', 'planta', 'Planta en maceta'], ['deco', 'florero', 'Florero', '', { s: 1 }], ['deco', 'cuadroA', 'Cuadro vertical', '', { w: 1 }], ['deco', 'cuadroC', 'Cuadro apaisado', '', { w: 1 }]
].map(([sec, id, n, t, o]) => ({ sec, id, n, t, ...o }));
const cache = {}, shadowMat = t => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: t }, rc: { value: new THREE.Vector4(-99, 99, -99, 99) } }, vertexShader: 'varying vec2 u; varying vec2 w; void main(){ u=uv; w=(modelMatrix*vec4(position,1.)).xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D t; uniform vec4 rc; varying vec2 u; varying vec2 w; void main(){ if(w.x<rc.x||w.x>rc.y||w.y<rc.z||w.y>rc.w) discard; float s=texture2D(t,u).r; vec2 e=smoothstep(vec2(0.),vec2(.14),min(u,1.-u)); gl_FragColor=vec4(.05,.03,.02,(1.-pow(clamp(s/.965,0.,1.),1.7))*.8*e.x*e.y); }' });
function pelo() { const [c, g] = canvas(256); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 5200; k++) { const x = rr(0, 256), y = rr(0, 256), v = rr(60, 255) | 0, r = rr(1, 2.6); g.fillStyle = `rgb(${v},${v},${v})`; for (const a of [0, x < 3 ? 256 : x > 253 ? -256 : 0]) { g.beginPath(); g.arc(x + a, y, r, 0, 7); g.fill(); } } return tex(c, false); }
function persa() {
  const w = 1400, h = 960, [c, g] = canvas(w, h), R = '#7c2a24', N = '#1f2c42', C = '#d9c39a', O = '#b0713f', S = '#66705a'; g.fillStyle = '#cdb98f'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e4d6b8'; for (let y = 4; y < h; y += 7) { g.fillRect(0, y, 34, 3); g.fillRect(w - 34, y, 34, 3); }
  const X = 34, box = (m, f) => { g.fillStyle = f; g.fillRect(X + m, m, w - 2 * (X + m), h - 2 * m); }; box(0, N); box(14, C); box(22, R); box(34, C); box(40, N); box(142, C); box(149, O); box(163, C); box(169, R);
  const flor = (x, y, r, a, b, d, n = 8, t = 0) => { for (let k = 0; k < n; k++) { const q = t + k / n * 6.283; g.fillStyle = k % 2 ? a : b; g.beginPath(); g.ellipse(x + Math.cos(q) * r * .58, y + Math.sin(q) * r * .58, r * .44, r * .25, q, 0, 7); g.fill(); } g.fillStyle = d; g.beginPath(); g.arc(x, y, r * .3, 0, 7); g.fill(); g.fillStyle = a; g.beginPath(); g.arc(x, y, r * .13, 0, 7); g.fill(); };
  const rama = (x0, y0, x1, y1, s) => { g.strokeStyle = s; g.lineWidth = 3; const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = (y1 - y0) * .35, dy = (x0 - x1) * .35; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx + dx, my + dy, x1, y1); g.stroke(); for (let k = 1; k < 5; k++) { const t = k / 5, X = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * (mx + dx) + t * t * x1, Y = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * (my + dy) + t * t * y1; g.fillStyle = k % 2 ? S : O; g.beginPath(); g.ellipse(X, Y, 11, 5, k * 1.9, 0, 7); g.fill(); } };
  const nx = 14, ny = 8, bx = (w - 2 * X - 182) / nx, by = (h - 182) / ny; for (let k = 0; k <= nx; k++) for (const y of [91, h - 91]) flor(X + 91 + k * bx, y, k % 2 ? 26 : 35, C, k % 2 ? O : R, k % 2 ? R : O, 8, k); for (let k = 1; k < ny; k++) for (const x of [X + 91, w - X - 91]) flor(x, 91 + k * by, k % 2 ? 26 : 35, C, k % 2 ? O : R, k % 2 ? R : O, 8, k);
  for (let k = 0; k < 150; k++) { const s = k * 13 % (w - 2 * X - 60), y = k % 2 ? 28 : h - 28; g.fillStyle = C; g.beginPath(); g.arc(X + 30 + s, y, 3.4, 0, 7); g.fill(); }
  const cx = w / 2, cy = h / 2; for (const sx of [-1, 1]) for (const sy of [-1, 1]) { rama(cx + sx * 90, cy + sy * 200, cx + sx * 400, cy + sy * 230, C); rama(cx + sx * 300, cy + sy * 60, cx + sx * 455, cy + sy * 215, C); rama(cx + sx * 200, cy + sy * 150, cx + sx * 330, cy + sy * 262, C); flor(cx + sx * 400, cy + sy * 225, 42, C, O, N, 10); flor(cx + sx * 285, cy + sy * 178, 27, C, S, O); flor(cx + sx * 455, cy + sy * 90, 24, C, O, N); flor(cx + sx * 150, cy + sy * 250, 23, C, S, O); g.fillStyle = N; g.beginPath(); g.moveTo(cx + sx * 497, cy + sy * 311); g.arc(cx + sx * 497, cy + sy * 311, 118, sx > 0 ? (sy > 0 ? 3.1416 : 1.5708) : (sy > 0 ? 4.7124 : 0), sx > 0 ? (sy > 0 ? 4.7124 : 3.1416) : (sy > 0 ? 6.2832 : 1.5708)); g.fill(); flor(cx + sx * 452, cy + sy * 268, 30, C, R, O); }
  const med = (r, f) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i <= 240; i++) { const a = i / 240 * 6.283, q = r * (1 + .07 * Math.cos(a * 16)); g.lineTo(cx + Math.cos(a) * q * 1.32, cy + Math.sin(a) * q); } g.fill(); }; med(198, C); med(189, N); med(140, O); med(133, C); med(126, R); med(74, N); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; flor(cx + Math.cos(a) * 218, cy + Math.sin(a) * 165, 19, C, O, R); } for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; flor(cx + Math.cos(a) * 131, cy + Math.sin(a) * 99, 17, C, O, N); } flor(cx, cy, 62, C, O, R, 14);
  const D = g.getImageData(0, 0, w, h), d = D.data; for (let y = 0; y < h; y++) { const ab = 1 + .07 * Math.sin(y * .021) + .05 * Math.sin(y * .083 + 1); for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, k = ab * (.86 + .2 * rnd()) * (y % 3 ? 1 : .88); d[i] = d[i] * k * .94 + 9; d[i + 1] = d[i + 1] * k * .94 + 8; d[i + 2] = d[i + 2] * k * .94 + 7; } } g.putImageData(D, 0, 0); return tex(c, true, false);
}
let pelT, perT, yutT;
function yute() { const N = 1024, [c, g] = canvas(N); g.clearRect(0, 0, N, N); for (let r = 505; r > 3; r -= 10) { for (let k = 0, n = Math.max(8, r * .62 | 0); k < n; k++) { const a = k / n * 6.283 + r, v = rr(-22, 18) | 0; g.fillStyle = `rgb(${196 + v},${168 + v},${124 + v})`; g.beginPath(); g.ellipse(512 + Math.cos(a) * r, 512 + Math.sin(a) * r, 5.6, 6.4, a + .55, 0, 7); g.fill(); g.strokeStyle = 'rgba(80,56,28,.42)'; g.lineWidth = 1.4; g.stroke(); } } return tex(c, true, false); }
function rug(id) { if (id === 'alfombraYute') { yutT ||= yute(); const G = new THREE.Group(), g = new THREE.CircleGeometry(.95, 80).rotateX(-Math.PI / 2), m = itemShade(new THREE.MeshStandardMaterial({ map: yutT, roughness: 1, alphaTest: .5 }), 'yute', [relW, 16, .7, .2]); g.setAttribute('bO', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1)); const o = new THREE.Mesh(g, m); o.position.y = .009; G.add(o); return { G, half: [.95, .95], c: [0, 0], y0: 0, h: .02, rug: true, mats: [m] }; }
  const w = 2.5, d = 1.7, G = new THREE.Group(), lana = id === 'alfombraLana', N = lana ? 14 : 2; const g = new THREE.PlaneGeometry(w, d, 1, 1).rotateX(-Math.PI / 2); g.setAttribute('bO', new THREE.BufferAttribute(new Float32Array(4).fill(1), 1)); const cols = [];
  for (let k = 0; k < N; k++) { const t = k / (N - 1), m = new THREE.MeshStandardMaterial({ roughness: 1, side: 0 }); if (lana) { pelT ||= pelo(); const a = pelT.clone(); a.repeat.set(w / .16, d / .16); a.needsUpdate = true; m.alphaMap = a; m.alphaTest = k ? .06 + t * .74 : 0; m.userData.dim = .42 + .62 * t; m.color.set('#dccbb2').multiplyScalar(m.userData.dim); } else { perT ||= persa(); m.map = perT; if (!k) m.color.set('#5a4a3a'); }
    itemShade(m, lana ? 'lana' : 'persa' + k, lana ? null : [relW, 22, .55, .22]); const o = new THREE.Mesh(g, m); o.position.y = .002 + t * (lana ? .019 : .007); G.add(o); cols.push(m); }
  return { G, half: [w / 2, d / 2], c: [0, 0], y0: 0, h: .02, rug: true, mats: cols }; }
function build(id) {
  if (id.startsWith('alfombra')) return rug(id);
  const M = H.models[id], c = cache[id] ||= { g: M.parts.map(p => geom(p, M, 'bO')), s: (() => { const t = new THREE.DataTexture(view(Uint8Array, M.sh).slice(), 64, 64, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; })() };
  const G = new THREE.Group(), mats = []; M.parts.forEach((p, k) => { const m = makeMat(id, p, k); m.userData.part = p; mats.push(m); const o = new THREE.Mesh(c.g[k], m); if (m.transparent) o.renderOrder = 5; G.add(o); });
  const sg = new THREE.PlaneGeometry(M.sw, M.sd); sg.rotateX(-Math.PI / 2); const uv = sg.attributes.uv; for (let i = 0; i < 4; i++) uv.setY(i, 1 - uv.getY(i)); const s = new THREE.Mesh(sg, shadowMat(c.s)); s.position.set(M.sx, .005, M.sz); s.renderOrder = 2; s.raycast = () => {}; G.add(s);
  return { G, mats, sh: s, half: [(M.max[0] - M.min[0]) / 2, (M.max[2] - M.min[2]) / 2], c: [M.sx, M.sz], y0: M.min[1], z0: M.min[2], h: M.max[1] };
}
const info = id => CAT.find(q => q.id === id), colores = it => info(it.id).t, paleta = it => colores(it) === 'cab' ? LACAS : TELAS;
function pintar(it, i) { it.col = i; const t = colores(it), hex = paleta(it)[i][1]; for (const m of it.mats) { const p = m.userData.part; if (t === 'lana') m.color.copy(suave(hex)).multiplyScalar(m.userData.dim); else if (t === 'v') { if (/fabric|silk/i.test(p.name)) velvet(m, hex); } else if (t && p.mat === t) m.color.copy(t === 'cab' ? new THREE.Color(hex) : suave(hex)); } }
const DEF = { sofaTerciopelo: 4, sillaTerciopelo: 2, sillaRoble: 1, pufSeda: 5, banqueta: 1, isla: 2, cama2: 0, cama1: 4, ropero3: 0, ropero2: 0, comoda: 1, mesitaLuz: 0, escritorio: 0, bacha: 0, cocinaHorno: 0, bajoMesada: 0, alacena: 0, barra: 0 };
// tono de las partes de madera
const WOODS = [['Roble claro', '#e2cda9'], ['Roble', '#c9a880'], ['Nogal', '#8c6549'], ['Negro', '#3d342f']];
const conMadera = it => it.mats.some(m => m.userData.part?.mat === 'oak'), madera = (it, i) => { it.wd = i; for (const m of it.mats) if (m.userData.part?.mat === 'oak') m.color.set(WOODS[i][1]); };
// foto de cada mueble, hecha con el mismo mueble
const fotos = {};
function foto(gl, id, env) {
  if (fotos[id]) return fotos[id];
  gl.setPixelRatio(1); gl.setSize(300, 268, false);
  const q = info(id), tc = new THREE.PerspectiveCamera(30, 300 / 268, .05, 30), ts = new THREE.Scene(); ts.background = new THREE.Color('#e9e1d4');
  const b = build(id), it = { ...b, id }; for (const m of b.mats) { m.envMap = env; m.userData.K.value = 1.25; } if (q.t) pintar(it, DEF[id] ?? 0); if (b.sh && (q.w || q.c)) b.sh.visible = false; ts.add(b.G);
  const caja = new THREE.Box3(); b.G.children.forEach(o => o !== b.sh && caja.expandByObject(o)); const c = caja.getCenter(new THREE.Vector3()), r = caja.getSize(new THREE.Vector3()).length() / 2;
  const d = r / Math.sin(15 / 57.3) * (b.rug ? .82 : .95), el = b.rug ? .95 : q.w ? .05 : q.c ? -.05 : .36, az = q.w ? .25 : .6;
  tc.position.set(c.x + d * Math.sin(az) * Math.cos(el), c.y + d * Math.sin(el), c.z + d * Math.cos(az) * Math.cos(el)); tc.lookAt(c); gl.render(ts, tc);
  const url = gl.domElement.toDataURL('image/jpeg', .84); b.mats.forEach(m => m.dispose()); return fotos[id] = url;
}
return { WOODS, madera, conMadera, creditos: H.creditos, SEC, CAT, info, build, pintar, paleta, colores, DEF, UD, foto };
}
