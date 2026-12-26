import { $, E, num } from '../comun.js';
/* ---------- MATERIALES: piso y paredes de cada ambiente ---------- */
// La luz viene calculada en el color de cada vértice; acá solo se elige el dibujo, el tono y el brillo.
// d: dibujo, m: metros que cubre, r: aspereza, k y f: relieve, rel: usa grano en vez del dibujo
const MADERAS = [['Roble claro', '#dcc7a6'], ['Roble', '#cfb691'], ['Nogal', '#90745f'], ['Gris', '#aca397'], ['Wengué', '#5b4a40']], CEMENTOS = [['Gris claro', '#c4c1bb'], ['Gris', '#9c9993'], ['Arena', '#cbbda7'], ['Terracota', '#b08a77'], ['Grafito', '#5f5e5c']];
const SUP = {
  piso: {
    tablas: { n: 'Madera', d: 'tablas', m: [3.2, 1.6], r: .42, k: .5, f: .35, t: MADERAS }, espiga: { n: 'Espiga', d: 'espiga', m: [1.1, 1.1], a: Math.PI / 4, r: .4, k: .5, f: .35, t: MADERAS },
    porcelanato: { n: 'Porcelanato', d: 'porcelanato', m: [1.6, 1.6], r: .14, k: .5, f: .2, t: [['Blanco', '#efebe4'], ['Beige', '#d9cbb5'], ['Gris', '#aaa7a2'], ['Negro', '#4b4947']] }, cemento: { n: 'Cemento alisado', d: 'cemento', m: [3, 3], r: .32, k: .5, f: .12, t: CEMENTOS },
    calcareo: { n: 'Calcáreo', d: 'calcareo', m: [.4, .4], r: .5, k: .3, f: .12, t: [['Gris', '#dedbd4'], ['Azul', '#a9b7c2'], ['Verde', '#adb8a3'], ['Terracota', '#cda690']] }, moquette: { n: 'Alfombrado', d: 'moquette', m: [.45, .45], r: 1, k: 1, f: .8, t: [['Crudo', '#dccfba'], ['Gris', '#a19e99'], ['Topo', '#8d7c6b'], ['Azul', '#56677a']] }
  },
  pared: {
    pintura: { n: 'Pintura', d: 'blanco', m: [1, 1], r: .92, rel: 1, f: .05, t: [['Blanco cálido', '#efe9e0'], ['Arena', '#d9ccb6'], ['Salvia', '#b0b7a4'], ['Terracota', '#bf9482'], ['Azul humo', '#99a6b1'], ['Rosa viejo', '#cfb1a8'], ['Grafito', '#646260']] },
    ladrillo: { n: 'Ladrillo', d: 'ladrillo', m: [1.04, 1.04], r: .9, k: 1.6, f: .9, t: [['Visto', '#ffffff', 1], ['Blanco', '#efebe4'], ['Gris', '#a8a5a0'], ['Negro', '#4d4a47']] }, listones: { n: 'Listones', d: 'listones', m: [.72, .72], r: .55, k: .9, f: .9, t: MADERAS },
    microcemento: { n: 'Microcemento', d: 'cemento', m: [2.2, 2.2], r: .6, k: .6, f: .2, t: CEMENTOS }, empapelado: { n: 'Empapelado', d: 'empapelado', m: [1.15, 1.15], r: .85, k: .4, f: .15, t: [['Crudo', '#efe6d6'], ['Verde', '#a3b19a'], ['Azul', '#8fa2b3'], ['Rosa', '#d6b6ac'], ['Grafito', '#6d6b69']] },
    marmol: { n: 'Mármol', d: 'marmol', m: [2.6, 2.6], r: .12, k: .2, f: .05, t: [['Blanco', '#f1eee9'], ['Beige', '#dccdb7'], ['Verde', '#8b9c8d'], ['Negro', '#484644']] }
  }
};
const PISOS = { madera: ['tablas', 0], porcelanato: ['porcelanato', 0] }, PINTADO = ['pintura', 0];

// T: dibujos de tex.js. V: lo que presta el visor (redibujar, cambio).
export function revestir(THREE, T, V) {
  const TX = {}, TR = {}, DC = {}, mini = {}, comun = { uBrillo: { value: 1 }, uLampK: { value: 0 } };
  const grano = T.noiseTex();
  let d = null, amb = {}, envs = {}, mats = {}, memo = [], mallas = [], caras = {}, corte = [], sel = { R: null, cara: null, k: 'piso', todo: false };
  const dib = (nom, v) => DC[nom + (v || '')] ||= T.DIB[nom](v);

  /* ----- un material por ambiente y terminación ----- */
  function uniformes(R) {
    const a = amb[R] ||= { uRef: { value: null }, uLo: { value: new THREE.Vector3() }, uHi: { value: new THREE.Vector3(1, 1, 1) }, uC: { value: new THREE.Vector3() }, uLuz: { value: new THREE.Vector3(0, 2, 0) }, uHayRef: { value: 0 }, uLamp: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, uN: { value: 0 } };
    return a;
  }
  function material(R, tipo, [k, t]) {
    const clave = [R, tipo, k, t].join('|'); if (mats[clave]) return mats[clave];
    const S = SUP[tipo][k], color = S.t[t], id = tipo + k + (color[2] || '');
    if (!TX[id]) { const x = T.tex(dib(S.d, color[2]), true); x.repeat.set(1 / S.m[0], 1 / S.m[1]); x.rotation = S.a || 0; TX[id] = x; }
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, map: TX[id], color: color[1], clippingPlanes: corte }); m.toneMapped = false;
    const u = { ...uniformes(R), ...comun, tN: { value: S.rel ? grano : TR[id] ||= T.relieve(dib(S.d, color[2]), S.k) }, uF: { value: S.f }, uH: { value: S.rel ? 0 : 1 }, uRough: { value: S.r } };
    m.customProgramCacheKey = () => 'sup';
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vNw; varying vec2 vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position; vNw = normal; vT = uv;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW; varying vec3 vNw; varying vec2 vT; uniform sampler2D tN; uniform samplerCube uRef; uniform vec3 uLo, uHi, uC, uLuz, uLamp[4]; uniform float uF, uH, uRough, uBrillo, uHayRef, uLampK; uniform int uN;`)
        .replace('#include <envmap_fragment>', `{
  vec3 N = normalize(vNw); vec4 nt = texture2D(tN, mix(vT*2.2, vMapUv, uH)); vec3 Tg = abs(N.y) > .5 ? vec3(1.,0.,0.) : normalize(cross(vec3(0.,1.,0.), N)), B = cross(N, Tg);
  vec3 nb = normalize(N + (Tg*(nt.x-.5) + B*(nt.y-.5))*2.*uF), Ld = normalize(uLuz - vW);
  outgoingLight *= clamp((.45 + max(dot(nb, Ld), 0.))/(.45 + max(dot(N, Ld), 0.)), .35, 1.7);
  for (int i = 0; i < 4; i++) if (i < uN) { vec3 dv = uLamp[i] - vW; outgoingLight += diffuseColor.rgb * vec3(1.,.72,.45) * uLampK * max(dot(nb, normalize(dv)), 0.) * .42 / (.35 + dot(dv, dv)); }
  if (uBrillo*uHayRef > 0.) {
    vec3 Ve = normalize(cameraPosition - vW), Rv = reflect(-Ve, nb), far = max((uHi - vW)/Rv, (uLo - vW)/Rv); float dist = max(min(min(far.x, far.y), far.z), 0.);
    float fr = .04 + .96*pow(1. - clamp(dot(nb, Ve), 0., 1.), 5.), liso = 1. - uRough;
    outgoingLight += textureLod(uRef, vW + Rv*dist - uC, uRough*7.).rgb * fr * liso * liso * uBrillo;
  }
}`);
    };
    return mats[clave] = m;
  }

  /* ----- repartir la geometría por ambiente y por cara de pared ----- */
  const rotulo = (x, z) => { const px = Math.floor(d.ox + x * d.ex), pz = Math.floor(d.oz + z * d.ez); if (px < 0 || pz < 0 || px >= d.W || pz >= d.H) return 0; const l = d.L[pz * d.W + px]; return d.R.some(r => r.id === l) ? l : 0; };
  // ambiente que mira una cara: se asoma hacia afuera de la pared y, si cae en un vano, busca alrededor
  function deQue(x, z, nx, nz) {
    for (const o of [.09, .2, .34]) { const r = rotulo(x + nx * o, z + nz * o); if (r) return r; }
    // solo de costado: hacia atrás saltaría la pared y pintaría la cara de afuera
    for (const o of [.18, .32]) for (const s of [1, -1]) { const r = rotulo(x + nx * .09 - nz * o * s, z + nz * .09 + nx * o * s); if (r) return r; }
    return 0;
  }
  // en un vano el piso cambia en línea recta, a mitad de la pared
  function delPiso(x, z) {
    const a = d.AB.find(a => x > a.x0 && x < a.x1 && z > a.z0 && z < a.z1);
    if (a) { const antes = a.ax ? x < (a.x0 + a.x1) / 2 : z < (a.z0 + a.z1) / 2; for (const o of [.09, .2, .34]) { const r = a.ax ? rotulo(antes ? a.x0 - o : a.x1 + o, z) : rotulo(x, antes ? a.z0 - o : a.z1 + o); if (r) return r; } }
    const r = rotulo(x, z); if (r) return r;
    for (const o of [.12, .24, .4]) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const r = rotulo(x + u * o, z + v * o); if (r) return r; }
    return 0;
  }
  const enM = (u, v) => [(u - d.ox) / d.ex, (v - d.oz) / d.ez];
  const memoDe = R => memo.find(q => rotulo(...enM(q.u, q.v)) === R);
  const centro = R => d.R.find(r => r.id === R);
  function recordar(R) { let q = memoDe(R); if (!q) { const c = centro(R); memo.push(q = { u: d.ox + c.X * d.ex, v: d.oz + c.Z * d.ez, piso: null, pared: null, caras: [] }); } return q; }
  // terminación guardada para una cara de pared
  const guardada = (R, c) => memoDe(R)?.caras.find(q => { const [x, z] = enM(q.u, q.v); return q.nx * c.nx + q.nz * c.nz > .9 && Math.abs((x - c.x) * c.nx + (z - c.z) * c.nz) < .08; });
  const finCara = (R, c) => c ? (guardada(R, c)?.fin || memoDe(R)?.pared || PINTADO) : PINTADO;
  const finPiso = (R, pieza) => (R && memoDe(R)?.piso) || PISOS[pieza];

  function partir(G, pieza) {
    const piso = pieza === 'madera' || pieza === 'porcelanato', P = G.attributes.position, N = G.attributes.normal, I = G.index.array, grupos = new Map();
    // los pisos vienen de a cuadrados (dos triángulos): se reparten enteros
    const paso = piso ? 6 : 3;
    for (let i = 0; i < I.length; i += paso) {
      const a = I[i], b = I[i + 1], c = I[i + 2], x = piso ? (P.getX(a) + P.getX(b)) / 2 : (P.getX(a) + P.getX(b) + P.getX(c)) / 3, z = piso ? (P.getZ(a) + P.getZ(b)) / 2 : (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3, nx = N.getX(a), ny = N.getY(a), nz = N.getZ(a);
      const R = piso ? delPiso(x, z) : deQue(x, z, nx, nz);
      let clave = String(R), cara = null;
      if (!piso && R && Math.abs(ny) < .5) {
        const L = caras[R] ||= [], off = x * nx + z * nz;
        cara = L.find(q => q.nx * nx + q.nz * nz > .99 && Math.abs(q.off - off) < .05); if (!cara) L.push(cara = { id: L.length, nx, nz, off, x, z });
        clave = R + ':' + cara.id;
      }
      if (!grupos.has(clave)) grupos.set(clave, { R, cara, I: [] });
      for (let j = 0; j < paso; j++) grupos.get(clave).I.push(I[i + j]);
    }
    const orden = [], L = []; for (const g of grupos.values()) { G.addGroup(orden.length, g.I.length, L.length); for (const i of g.I) orden.push(i); L.push({ R: g.R, cara: g.cara }); }
    G.setIndex(orden); return L;
  }
  const terminacion = (g, pieza) => pieza === 'madera' || pieza === 'porcelanato' ? material(g.R, 'piso', finPiso(g.R, pieza)) : material(g.R, 'pared', finCara(g.R, g.cara));
  function vestir() { for (const m of mallas) m.material = m.userData.grupos.map(g => terminacion(g, m.name)); }
  const ES = ['madera', 'porcelanato', 'pared', 'dintel'];
  // d: la casa. geos: {pieza: BufferGeometry}. Devuelve las mallas ya repartidas y vestidas.
  function montar(D, geos) {
    Object.values(mats).forEach(m => m.dispose()); mats = {}; amb = {}; caras = {}; d = D; sel = { R: null, cara: null, k: 'piso', todo: false };
    mallas = Object.entries(geos).filter(([k]) => ES.includes(k)).map(([k, G]) => { const m = new THREE.Mesh(G); m.name = k; m.userData.grupos = partir(G, k); return m; });
    for (const r of d.R) { const u = uniformes(r.id), x0 = (r.b[0] - d.ox) / d.ex, x1 = (r.b[2] + 1 - d.ox) / d.ex, z0 = (r.b[1] - d.oz) / d.ez, z1 = (r.b[3] + 1 - d.oz) / d.ez; u.uLo.value.set(x0, 0, z0); u.uHi.value.set(x1, d.ALT, z1); u.uC.value.set(r.X, 1.3, r.Z); u.uLuz.value.set(r.X, 1.9, r.Z); }
    vestir(); return mallas;
  }
  function ambientar(E) { envs = E; for (const R in amb) { amb[R].uRef.value = E[R]?.cubo || null; amb[R].uHayRef.value = E[R] ? 1 : 0; } }
  // las lámparas puestas por el comprador alumbran el piso y las paredes de su ambiente
  function lamparas(L) { for (const R in amb) { const q = L.filter(p => p.R === +R).slice(0, 4); q.forEach((p, i) => amb[R].uLamp.value[i].copy(p.p)); amb[R].uN.value = q.length; } }
  function cortar(planos) { corte = planos; for (const m of Object.values(mats)) { m.clippingPlanes = planos; m.needsUpdate = true; } }

  /* ----- elegir qué cambiar ----- */
  function mirar(R) { if (sel.R !== R) { sel.R = R; sel.cara = null; } }
  function destello(lista) { lista.forEach(m => { const c = m.color.clone(); m.color.multiplyScalar(1.45); setTimeout(() => { m.color.copy(c); V.redibujar(); }, 320); }); V.redibujar(); }
  function tocar(ray, arriba) {
    const h = ray.intersectObjects(mallas, false).find(h => !arriba || h.point.y <= 1.36); if (!h) return false;
    const g = h.object.userData.grupos[h.face.materialIndex]; if (!g.R) return false;
    const esPiso = h.object.name === 'madera' || h.object.name === 'porcelanato';
    sel.R = g.R; sel.k = esPiso ? 'piso' : 'pared'; sel.cara = esPiso ? null : g.cara; destello([h.object.material[h.face.materialIndex]]); return true;
  }
  const actual = () => sel.k === 'piso' ? finPiso(sel.R, mallas.some(m => m.name === 'porcelanato' && m.userData.grupos.some(g => g.R === sel.R)) ? 'porcelanato' : 'madera') : sel.cara ? finCara(sel.R, sel.cara) : memoDe(sel.R)?.pared || PINTADO;
  function poner(fin) {
    const cuales = sel.todo && !sel.cara ? d.R.map(r => r.id) : [sel.R];
    for (const R of cuales) {
      const q = recordar(R);
      if (sel.k === 'piso') q.piso = fin;
      else if (sel.cara) { const c = sel.cara, ya = guardada(R, c); if (ya) ya.fin = fin; else q.caras.push({ u: d.ox + c.x * d.ex, v: d.oz + c.z * d.ez, nx: c.nx, nz: c.nz, fin }); }
      else { q.pared = fin; q.caras = []; }
    }
    vestir(); ambientar(envs); V.cambio(cuales);
  }

  // un estilo cambia toda la casa: piso, paredes y una pared de acento por ambiente
  function aplicar(L) {
    memo = [];
    for (const f of L) { const q = recordar(f.R), a = f.acento; q.piso = f.piso; q.pared = f.pared; if (a) q.caras.push({ u: d.ox + a.x * d.ex, v: d.oz + a.z * d.ez, nx: a.nx, nz: a.nz, fin: a.fin }); }
    sel.cara = null; sel.todo = false; vestir(); ambientar(envs); V.cambio(L.map(f => f.R));
  }

  /* ----- panel ----- */
  const foto = (S, t) => { const k = S.d + (t[2] || ''); mini[k] ||= (() => { const c = document.createElement('canvas'); c.width = 150; c.height = 110; const s = dib(S.d, t[2]), w = Math.min(s.width, s.height) * (S.d === 'tablas' ? .75 : S.d === 'calcareo' ? 1 : .62); c.getContext('2d').drawImage(s, 0, 0, w, w * 110 / 150, 0, 0, 150, 110); return c.toDataURL('image/jpeg', .8); })(); return `${t[1]} url(${mini[k]}) center/cover`; };
  function panel(bar, titulo, rehacer) {
    const r = centro(sel.R), [k, t] = actual(), L = SUP[sel.k];
    titulo(`${r.n || 'Ambiente'} de ${num(r.m2)} m²`);
    const c = E('div', 'chips');
    for (const [q, n] of [['piso', 'Piso'], ['pared', sel.cara ? 'Solo esta pared' : 'Paredes']]) { const b = E('button', '', n, () => { if (sel.k === q) sel.cara = null; sel.k = q; rehacer(); }); b.setAttribute('aria-pressed', q === sel.k); c.append(b); }
    if (!sel.cara) { const b = E('button', '', 'Toda la casa', () => { sel.todo = !sel.todo; if (sel.todo) poner(actual()); rehacer(); }); b.setAttribute('aria-pressed', sel.todo); c.append(b); }
    bar.append(c);
    const g = E('div'); g.id = 'cat'; g.className = 'mat';
    for (const q in L) { const S = L[q], i = q === k ? t : S.t === MADERAS ? 1 : 0, b = E('button', '', '', () => { poner([q, i]); const s = g.scrollLeft; rehacer(); $('cat').scrollLeft = s; }), m = E('i'); b.setAttribute('aria-pressed', q === k); m.style.background = foto(S, S.t[i]); m.style.backgroundBlendMode = 'multiply'; b.append(m, S.n); g.append(b); }
    bar.append(g);
    const s = E('div', 'sw'); L[k].t.forEach((q, i) => { const b = E('button', '', '', () => { poner([k, i]); rehacer(); }); b.title = b.ariaLabel = q[0]; b.setAttribute('aria-pressed', i === t); const m = E('i'); m.style.background = q[2] ? '#a5654a' : q[1]; b.append(m); s.append(b); }); bar.append(s);
    if (sel.k === 'pared' && !sel.cara) bar.append(E('p', 'nota', 'Tocá una pared para cambiar solo esa'));
  }

  return { montar, ambientar, lamparas, cortar, tocar, mirar, panel, poner, aplicar, elegir: (R, k) => { sel.R = R; sel.k = k; sel.cara = null; }, brillo: v => comun.uBrillo.value = v, noche: n => comun.uLampK.value = n ? 1 : 0, olvidar() { memo = []; }, get estado() { return memo; }, restaurar(q) { memo = q; }, vaciar() { memo = []; if (d) { vestir(); ambientar(envs); V.cambio(d.R.map(r => r.id)); } }, get sel() { return sel; } };
}
