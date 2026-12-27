import { $, E, kk, num } from '../comun.js';
import { area2, dentroDe } from '../plano/escena.js';
import { crearTex } from './tex.js';
import { revestir } from './materiales.js';
import { abrirCatalogo } from './catalogo.js';
import { amoblar } from './muebles.js';
import { crearSol, direccion, CIUDADES } from './sol.js';
/* ---------- VISOR 3D ---------- */
// recuerdo (opcional): { leer(), escribir(estado) } para que lo armado no se pierda al recargar
export async function iniciar3D(lz, recuerdo) {
  const THREE = await import('three'), gl = new THREE.WebGLRenderer({ canvas: lz, antialias: true, powerPreference: 'high-performance' }); gl.setPixelRatio(Math.min(2, devicePixelRatio)); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = .72; gl.localClippingEnabled = true; // el tono es para los muebles; la casa ya viene con su luz
  const { canvas, tex, rr, rnd, boucleTex, weaveTex, noiseTex, woodTex, artTV, artPrint, relieve, DIB } = crearTex(THREE, gl);
  const mapa = (k, w, h) => { const t = tex(DIB[k](), true); t.repeat.set(1 / w, 1 / h); return t; }, MT = {}, mat = k => MT[k] ||= new THREE.MeshBasicMaterial({ vertexColors: true, ...(k === 'vidrio' ? { transparent: true, opacity: .2, depthWrite: false } : {}), color: { baranda: '#55504a', vidrio: '#bcd8e0', pared: '#efe9e0', dintel: '#efe9e0', techo: '#f4f1ec', zocalo: '#f7f4ef', marco: '#f8f6f2', mesada: '#ebe7e0', madera: '#e6cba6', porcelanato: '#ffffff' }[k], ...(k === 'madera' ? { map: mapa('tablas', 3.2, 1.6) } : k === 'porcelanato' ? { map: mapa('porcelanato', 2.4, 2.4) } : {}) });
  const cam = new THREE.PerspectiveCamera(60, 1, .05, 80), plano = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1.35), lin = h => new THREE.Color(h); let sc, d, arriba = true, tapa, luces, vivo = false, sucio = true, cur = { x: 0, z: 0, yaw: 0, pitch: -.1 }, ov = { x: 0, z: 0, dist: 10, az: 0, el: 1.12 }, ruta = [], et = [];
  const sol = crearSol(THREE, gl), norte = E('div', 'rumbo'), vidrio = E('div', 'rumbo'); let solViejo = true, deCasa = false, porReflejar = 0, brujula = false; norte.append(E('b', '', 'N ↑')); vidrio.append(E('b', '', 'Ventana principal'));
  // vidrio de las aberturas que no dan a la calle, como la puerta del balcón
  const vi = new THREE.MeshBasicMaterial({ color: '#dcecf5', side: 2, transparent: true, opacity: .1, depthWrite: false });
  let propios = [], roomMats = [], vm, fm, mb = null, idMueble = null, barH = 0, aviso3 = 'Cargando muebles…';
  // orientacion: {norte, ciudad} guardada con la casa; sin ella, la elige quien mira
  function mostrar(D, orientacion) { d = D; if (orientacion) { sol.est.norte = orientacion.norte; sol.est.ciudad = orientacion.ciudad; deCasa = true; } sol.casa(d); sol.est.on = false; sol.calcular(); solViejo = true; propios.forEach(o => o.geometry.dispose()); sc = new THREE.Scene(); tapa = new THREE.Group(); luces = new THREE.Group(); sc.add(tapa, luces, ...bombitas); bombitas.forEach(l => l.intensity = 0); noche = false; $('tres').classList.remove('noche');
    const geos = {};
    for (const k in d.PZ) { const q = d.PZ[k], G = geos[k] = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(q.n, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(q.uv, 2));
      G.userData = { dia: new THREE.BufferAttribute(q.c, 3), noche: new THREE.BufferAttribute(q.cn, 3) }; G.setAttribute('color', G.userData.dia); G.setIndex(q.i); }
    for (const m of M.montar(d, geos)) sc.add(m);
    for (const k in geos) if (!sc.getObjectByName(k)) { const m = new THREE.Mesh(geos[k], mat(k)); m.name = k; sc.add(m); }
    // corte de paredes para la vista de arriba
    const ex = d.CT.filter(v => area2(v) > 0), hu = d.CT.filter(v => area2(v) < 0), mt = new THREE.MeshBasicMaterial({ color: '#5d534a', side: 2 }); for (const v of ex) { const a = area2(v), H = hu.filter(h => dentroDe(h[0], v) && !ex.some(o => o !== v && area2(o) < a && dentroDe(h[0], o) && dentroDe(o[0], v))), V = v.map(q => new THREE.Vector2(...q)), HH = H.map(h => h.map(q => new THREE.Vector2(...q))), F = THREE.ShapeUtils.triangulateShape(V, HH), P = [...V, ...HH.flat()], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flatMap(q => [q.x, 1.345, q.y]), 3)); g.setIndex(F.flat()); const t = new THREE.Mesh(g, mt); t.userData.noSol = true; tapa.add(t); }
    vm = new THREE.MeshBasicMaterial({ color: '#f1f6fa', side: 2 }); for (const [a, m, lo, hi, u0, u1] of d.vid) { const q = new THREE.Mesh(new THREE.PlaneGeometry(u1 - u0, hi - lo), a.ext ? vm : vi); q.userData.noSol = true; q.position.set(a.ax ? m : (u0 + u1) / 2, (lo + hi) / 2, a.ax ? (u0 + u1) / 2 : m); if (a.ax) q.rotation.y = Math.PI / 2; sc.add(q); }
    fm = new THREE.MeshBasicMaterial({ color: '#fffdf8' }); const am2 = new THREE.MeshBasicMaterial({ color: '#d9d2c8' }); for (const [x, y, z] of d.lam) { const a = new THREE.Mesh(new THREE.CircleGeometry(.045, 24).rotateX(Math.PI / 2), fm), b = new THREE.Mesh(new THREE.RingGeometry(.045, .062, 28).rotateX(Math.PI / 2), am2); a.position.set(x, d.ALT - .004, z); b.position.copy(a.position); a.userData.noSol = b.userData.noSol = true; luces.add(a, b); }
    for (const { a, L, m, U } of d.pivotes) { const h = a.h || { punta: 0, s: 0 }, s = h.s || (a.l[1] > 0 ? 1 : -1), pu = h.punta ? U + L : U, dir = h.punta ? -1 : 1, an = a.ext ? 0 : 1.4, du = Math.cos(an) * dir, dw = Math.sin(an) * s, w = L - .05, t = a.ext ? 0 : (a.ax ? a.x1 - a.x0 : a.z1 - a.z0) / 2 * s, X = a.ax ? m + t : pu + dir * .025, Z = a.ax ? pu + dir * .025 : m + t, vx = a.ax ? dw : du, vz = a.ax ? du : dw, n = [-vz, 0, vx], cx = X + vx * w / 2, cz = Z + vz * w / 2, ho = a.ext ? '#8a6a4c' : '#f3efe8', col = [...[1, -1].map(g => d.muestra(cx + n[0] * g * (a.ext ? .16 : .06), 1.1, cz + n[2] * g * (a.ext ? .16 : .06), [n[0] * g, 0, n[2] * g]))].map(c => new THREE.MeshBasicMaterial({ color: lin(ho).multiply(new THREE.Color(...c)) })), lado = new THREE.MeshBasicMaterial({ color: lin(ho).multiplyScalar(.55) }), g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(w, 2.02, .036), [lado, lado, lado, lado, col[0], col[1]]); b.position.set(w / 2, 1.015, 0); g.add(b); for (const z of [1, -1]) { const q = new THREE.Mesh(new THREE.BoxGeometry(.11, .016, .016), new THREE.MeshBasicMaterial({ color: '#9a7d52' })); q.position.set(w - .11, 1.0, z * .045); g.add(q); const pn = new THREE.Mesh(new THREE.PlaneGeometry(w * .66, 1.66), new THREE.MeshBasicMaterial({ color: (z > 0 ? col[0] : col[1]).color.clone().multiplyScalar(.93) })); pn.position.set(w / 2, 1.04, z * .0185); if (z < 0) pn.rotation.y = Math.PI; g.add(pn); } g.position.set(X, 0, Z); g.rotation.y = Math.atan2(-vz, vx); sc.add(g); }
    const box = $('nomb'); box.textContent = ''; et = d.R.filter(r => r.m2 > 1.2).map(r => { const e = E('div'); e.append(E('b', '', r.n || 'Ambiente'), E('span', '', num(r.m2) + ' m²')); box.append(e); return [e, r]; }); box.append(norte, vidrio);
    const r = [...d.R].sort((a, b) => b.a - a.a)[0]; cur = { x: r.X, z: r.Z, yaw: 0, pitch: -.12 }; { let m = -1; for (let a = 0; a < 6.28; a += .26) { let q = 0; while (q < 12 && [2, 4].includes(d.libre(r.X - Math.sin(a) * q, r.Z - Math.cos(a) * q))) q += .1; if (q > m) m = q, cur.yaw = a; } } ruta = [];
    propios = []; sc.traverse(o => { if (o.isMesh) propios.push(o); }); roomMats = [...new Set(propios.filter(o => !o.userData.grupos).flatMap(o => o.material))]; roomMats.forEach(m => m.toneMapped = false); tapa.userData.noRefleja = false;
    const fijos = new Set([vm, vi, fm, ...Object.values(MT), ...tapa.children.map(o => o.material)]); tintes = roomMats.filter(m => !fijos.has(m) && !m.map).map(m => [m, m.color.clone()]);
    ver(true); reflejar(); amueblar(); if (!vivo) { vivo = true; ult = performance.now(); requestAnimationFrame(ciclo); } }
  function tam() { const w = innerWidth, h = innerHeight; gl.setPixelRatio(Math.min(2, devicePixelRatio)); gl.setSize(w, h, false); cam.aspect = w / h; if (arriba) cam.setViewOffset(w, h, 0, (brujula ? barH : Math.min(barH, h * .5)) / 2, w, h); else cam.clearViewOffset(); cam.zoom = arriba && brujula ? kk((h - barH - 130) / (h * .62), .5, 1) : 1; // el panel del sol es alto: la casa se achica para verse entera
    cam.fov = arriba ? 35 : w > h ? 58 : Math.min(78, 114.6 * Math.atan(.42 / cam.aspect)); cam.updateProjectionMatrix(); sucio = true; }
  function ver(a) { arriba = a; $('nomb').hidden = !a; $('joy').hidden = a; $('modo').textContent = a ? 'Entrar a caminar' : 'Ver desde arriba'; cortar(a); tapa.visible = a; luces.visible = !a; sc.background = new THREE.Color(noche ? '#23262d' : a ? '#e6dfd4' : '#eef3f6'); tam(); if (!a && mb?.sel) mb.elegir(null); mb?.aro(); if (a) { const t = Math.tan(17.5 / 57.3); const g = cam.aspect < 1 && d.ancho > d.fondo * 1.15, [a1, f1] = g ? [d.fondo, d.ancho] : [d.ancho, d.fondo]; // en el teléfono, las casas anchas se muestran giradas
      ov = { x: d.ancho / 2, z: d.fondo / 2, az: g ? Math.PI / 2 : 0, el: 1.12, dist: Math.max((a1 / 2 + .4) / t / cam.aspect, (f1 / 2 + .8) / t / .8) }; } }
  const cortar = a => { roomMats.forEach(m => { m.clippingPlanes = a ? [plano] : []; m.needsUpdate = true; }); M.cortar(a ? [plano] : []); };
  const pasaPared = (x, z) => { for (let a = 0; a < 6.28; a += .785) { const g = d.libre(x + .16 * Math.cos(a), z + .16 * Math.sin(a)); if (g !== 2 && g !== 4) return false; } return true; };
  const pasa = (x, z) => pasaPared(x, z) && (!mb || !mb.bloquea(x, z) || mb.bloquea(cur.x, cur.z));
  /* ----- muebles, materiales y hora del día ----- */
  // lo que se ve desde el centro de cada ambiente: ilumina los muebles y se refleja en el piso
  let envs = {}, noche = false, pendiente = 0, pm = null;
  const porMirar = new Set();
  const bombitas = [0, 1, 2, 3].map(() => new THREE.PointLight('#ffc98f', 0, 6, 2));
  function capturar(cuales) {
    sol.vestir(sc); if (solViejo) { sol.mapa(sc); solViejo = false; }
    pm ||= new THREE.PMREMGenerator(gl); const out = {}, t = tapa.visible, l = luces.visible, v = vm.color.clone(), f = fm.color.clone(), ocultos = sc.children.filter(o => o.userData.noRefleja), antes = ocultos.map(o => o.visible);
    ocultos.forEach(o => o.visible = false); cortar(false); M.brillo(0); tapa.visible = false; luces.visible = true; vm.color.multiplyScalar(3.5); fm.color.multiplyScalar(noche ? 14 : 8);
    for (const r of d.R) { if (cuales && !cuales.has(r.id)) continue; const rt = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cc = new THREE.CubeCamera(.05, 30, rt); cc.position.set(r.X, 1.3, r.Z); sc.add(cc); cc.update(gl, sc); sc.remove(cc); const p = pm.fromCubemap(rt.texture); out[r.id] = { pm: p.texture, cubo: rt.texture, soltar() { rt.dispose(); p.dispose(); } }; }
    ocultos.forEach((o, i) => o.visible = antes[i]); cortar(arriba); M.brillo(1); tapa.visible = t; luces.visible = l; vm.color.copy(v); fm.color.copy(f); return out;
  }
  // sin lista rehace toda la casa; con lista, solo esos ambientes
  function reflejar(cuales) { clearTimeout(pendiente); porMirar.clear(); const viejos = envs, nuevos = capturar(cuales); envs = cuales ? { ...viejos, ...nuevos } : nuevos; M.ambientar(envs); mb?.refrescar(envs); for (const id in viejos) if (viejos[id] !== envs[id]) viejos[id].soltar(); sucio = true; }
  // al cambiar un color se vuelve a mirar el ambiente, pero recién cuando el dedo para
  const cambio = cuales => { sucio = true; anotar(); cuales.forEach(id => porMirar.add(id)); clearTimeout(pendiente); pendiente = setTimeout(() => reflejar(new Set(porMirar)), 250); };
  function hora(n) {
    noche = n; for (const o of propios) { const u = o.geometry.userData; if (u.dia) o.geometry.setAttribute('color', n ? u.noche : u.dia); }
    for (const [m, c] of tintes) { m.color.copy(c); if (n) m.color.multiply(new THREE.Color('#766d63')); }
    vm.color.set(n ? '#141a28' : '#f1f6fa'); if (!n) vm.color.multiply(sol.cielo); M.noche(n); sc.background = new THREE.Color(n ? '#23262d' : arriba ? '#e6dfd4' : '#eef3f6'); $('tres').classList.toggle('noche', n);
    reflejar(); mb?.aro();
  }
  // cambia la estación, la hora o la orientación
  function asolear(q) {
    Object.assign(sol.est, q); const n = sol.calcular(); solViejo = sucio = true;
    clearTimeout(porReflejar);
    if (n !== noche) { hora(n); mb?.aro(); return; }
    if (!noche) vm.color.set('#f1f6fa').multiply(sol.cielo);
    porReflejar = setTimeout(() => reflejar(), 350); // los reflejos, cuando el dedo para
  }
  const solar = { get est() { return sol.est; }, poner: asolear, horas: () => sol.horas(), rumbo: () => sol.rumbo(), orientar(i) { sol.orientar(i); asolear({}); }, get fija() { return deCasa; }, get sinVentanas() { return sol.sinVentanas; }, brujula(v) { brujula = v; sucio = true; } };
  function lamparas(L) { M.lamparas(L); const p = cam.position; L = [...L].sort((a, b) => a.p.distanceTo(p) - b.p.distanceTo(p)); bombitas.forEach((l, i) => { if (L[i]) l.position.copy(L[i].p); l.intensity = L[i] && noche ? 2.2 : 0; }); sucio = true; }
  let tintes = [];
  // se anota un instante después, cuando muebles y materiales ya quedaron al día
  let porAnotar = 0;
  const escribir = () => { clearTimeout(porAnotar); porAnotar = 0; if (mb && d) recuerdo.escribir({ muebles: mb.estado, materiales: M.estado }); };
  function anotar() { if (recuerdo && !porAnotar) porAnotar = setTimeout(escribir, 200); }
  if (recuerdo) addEventListener('pagehide', () => { if (porAnotar) escribir(); });
  function amueblar() { if (!d) return; if (mb) { mb.cargar(d, sc, envs); return; } $('barm').textContent = ''; $('barm').append(E('p', 'nota', aviso3)); margen($('barm').offsetHeight); }
  function margen(h) { barH = h; $('tres').style.setProperty('--h', h + 'px'); tam(); }
  const M = revestir(THREE, { DIB, tex, relieve, noiseTex }, { redibujar: () => sucio = solViejo = true, cambio });
  const V = { gl, cam, tam, margen, M, sol: solar, noche: () => noche, lamparas, redibujar: () => sucio = solViejo = true, arriba: () => arriba, cur: () => cur, centro: () => [ov.x, ov.z], camara, guardado: anotar,
    pared: ray => ray.intersectObjects(propios, false).find(h => h.face && Math.abs(h.face.normal.y) < .5 && h.object.visible),
    mirar(x, z) { cur.yaw = Math.atan2(cur.x - x, cur.z - z); cur.pitch = -.3; sucio = true; } };
  const antes = recuerdo?.leer();
  if (antes?.materiales) M.restaurar(antes.materiales);
  abrirCatalogo(THREE, { canvas, tex, rr, rnd, boucleTex, weaveTex, noiseTex, woodTex, artTV, artPrint }, 'catalogo.bin', q => { aviso3 = q < 99 ? `Cargando muebles… ${q}%` : 'Acomodando los muebles…'; if (!mb) amueblar(); })
    .then(C => { mb = amoblar(THREE, C, V); if (antes?.muebles) mb.restaurar(antes.muebles); amueblar(); })
    .catch(e => { console.error(e); aviso3 = 'No se pudieron cargar los muebles'; amueblar(); });
  function camino(x, z) { const s = .1, k = (i, j) => i + ',' + j, a = [Math.round(cur.x / s), Math.round(cur.z / s)], P = new Map([[k(...a), null]]), Q = [a]; let bst = a, bd = 1e9; for (let h = 0; h < Q.length && h < 60000; h++) { const [i, j] = Q[h], e = Math.hypot(i * s - x, j * s - z); if (e < bd) bd = e, bst = [i, j]; if (e < .08) break; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const q = k(i + u, j + v); if (!P.has(q) && pasa((i + u) * s, (j + v) * s)) { P.set(q, [i, j]); Q.push([i + u, j + v]); } } } const L = []; for (let q = bst; q; q = P.get(k(...q))) L.unshift([q[0] * s, q[1] * s]); const li = (p, q) => { const n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / .07); for (let i = 1; i < n; i++) if (!pasa(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n)) return false; return true; }; const o = []; let p = [cur.x, cur.z], i = 0; while (i < L.length) { let f = i; for (let n = L.length - 1; n > i; n--) if (li(p, L[n])) { f = n; break; } o.push(p = L[f]); i = f + 1; } return o; }
  const T = new Map(); let pz = null, mv = 0, ini = null; const J = [0, 0], ray = new THREE.Raycaster();
  lz.addEventListener('pointerdown', e => { try { lz.setPointerCapture(e.pointerId); } catch (_) { } T.set(e.pointerId, [e.clientX, e.clientY]); mv = T.size > 1 ? 99 : 0; ini = [e.clientX, e.clientY]; pz = null; if (T.size === 1) { if (mb?.down(e.clientX, e.clientY)) idMueble = e.pointerId; } else if (idMueble !== null) { mb.up(); idMueble = null; } });
  lz.addEventListener('pointermove', e => { const u = T.get(e.pointerId); if (!u) return; const dx = e.clientX - u[0], dy = e.clientY - u[1]; T.set(e.pointerId, [e.clientX, e.clientY]); mv += Math.hypot(dx, dy); if (e.pointerId === idMueble) { if (mv > 6) mb.move(e.clientX, e.clientY); return; } if (T.size > 1) { if (arriba) { const [a, b] = [...T.values()], q = [Math.hypot(a[0] - b[0], a[1] - b[1]), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (pz) { ov.dist = kk(ov.dist * pz[0] / q[0], 3, 45); correr(q[1] - pz[1], q[2] - pz[2]); } pz = q; } } else if (arriba) { ov.az -= dx * .006; ov.el = kk(ov.el + dy * .004, .45, 1.5); } else { cur.yaw += dx * .0048; cur.pitch = kk(cur.pitch + dy * .004, -1.2, .9); } sucio = true; });
  const correr = (dx, dy) => { const s = 2 * ov.dist * Math.tan(17.5 / 57.3) / innerHeight, a = -dx * s, b = -dy * s / Math.sin(ov.el); ov.x = kk(ov.x + a * Math.cos(ov.az) + b * Math.sin(ov.az), 0, d.ancho); ov.z = kk(ov.z - a * Math.sin(ov.az) + b * Math.cos(ov.az), 0, d.fondo); };
  const up = e => { if (!T.delete(e.pointerId)) return; pz = null; if (e.pointerId === idMueble) { idMueble = null; mb.up(); return; } if (e.type !== 'pointerup' || mv >= 8 || mb?.tap(e.clientX, e.clientY)) return; if (!arriba) { ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam); const h = ray.intersectObjects(propios, false)[0]; if (h && h.point.y < .1) ruta = camino(h.point.x, h.point.z); } }; lz.addEventListener('pointerup', up); lz.addEventListener('pointercancel', up);
  lz.addEventListener('wheel', e => { e.preventDefault(); if (arriba) { ov.dist = kk(ov.dist * Math.exp(e.deltaY * .001), 3, 45); sucio = true; } }, { passive: false });
  const joy = $('joy'), jm = e => { const r = joy.getBoundingClientRect(); let x = (e.clientX - r.left - 48) / 34, y = (e.clientY - r.top - 48) / 34; const l = Math.max(1, Math.hypot(x, y)); J[0] = x / l; J[1] = y / l; joy.firstChild.style.transform = `translate(${J[0] * 28}px,${J[1] * 28}px)`; }; let jid = null; joy.addEventListener('pointerdown', e => { jid = e.pointerId; try { joy.setPointerCapture(jid); } catch (_) { } ruta = []; jm(e); }); joy.addEventListener('pointermove', e => { if (e.pointerId === jid) jm(e); }); for (const t of ['pointerup', 'pointercancel']) joy.addEventListener(t, () => { jid = null; J[0] = J[1] = 0; joy.firstChild.style.transform = ''; });
  $('modo').onclick = () => ver(!arriba); addEventListener('resize', () => { if (vivo) tam(); });
  function camara() { if (arriba) { const c = Math.cos(ov.el); cam.position.set(ov.x + ov.dist * Math.sin(ov.az) * c, ov.dist * Math.sin(ov.el), ov.z + ov.dist * Math.cos(ov.az) * c); cam.up.set(0, 1, 0); cam.lookAt(ov.x, 0, ov.z); } else { cam.position.set(cur.x, 1.6, cur.z); cam.rotation.set(cur.pitch, cur.yaw, 0, 'YXZ'); } cam.updateMatrixWorld(); }
  function dibujar() { camara(); mb?.antes(); if (arriba) { const v = new THREE.Vector3(), ocup = mb?.ocupados(); for (const [e, r] of et) { e.hidden = brujula || !!ocup?.has(r.id); v.set(r.X, .1, r.Z).project(cam); e.style.transform = `translate(-50%,-50%) translate(${(v.x + 1) / 2 * innerWidth}px,${(1 - v.y) / 2 * innerHeight}px)`; }
      // el norte y la ventana principal, al borde de la casa y sin quedar bajo el menú
      const [cx, cz] = [d.ancho / 2, d.fondo / 2], pt = (a, b) => { v.set(a, 1.35, b).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
      const marcar = (e, az, norteDe) => { const [x, , z] = direccion({ el: 0, az }, norteDe), R = Math.min(cx / Math.abs(x || 1e-6), cz / Math.abs(z || 1e-6)) + .45, b = pt(cx + x * R, cz + z * R); e.style.transform = `translate(-50%,-50%) translate(${kk(b[0], 62, innerWidth - 62)}px,${kk(b[1], 80, innerHeight - barH - 34)}px)`; return [pt(cx, cz), b]; };
      norte.hidden = !brujula || sol.est.norte === null; vidrio.hidden = !brujula || deCasa || sol.sinVentanas;
      if (!norte.hidden) { const [a, b] = marcar(norte, 0, sol.est.norte); norte.firstChild.textContent = 'N ' + '↑↗→↘↓↙←↖'[Math.round(Math.atan2(b[0] - a[0], a[1] - b[1]) / (Math.PI / 4) + 8) % 8]; }
      if (!vidrio.hidden) marcar(vidrio, sol.frente * Math.PI / 180, 0); }
    sol.vestir(sc); if (solViejo) { sol.mapa(sc); solViejo = false; } gl.render(sc, cam); }
  let ult = 0; function ciclo(t) { if (!vivo) return; const dt = Math.min(.05, (t - ult) / 1000); ult = t; if (!arriba) { if (J[0] || J[1]) { const f = -J[1] * 1.7 * dt, s = J[0] * 1.4 * dt, X = cur.x - Math.sin(cur.yaw) * f + Math.cos(cur.yaw) * s, Z = cur.z - Math.cos(cur.yaw) * f - Math.sin(cur.yaw) * s; if (pasa(X, Z)) cur.x = X, cur.z = Z; else if (pasa(X, cur.z)) cur.x = X; else if (pasa(cur.x, Z)) cur.z = Z; sucio = true; } else if (ruta.length) { const [x, z] = ruta[0], D = Math.hypot(x - cur.x, z - cur.z), q = 1.9 * dt; if (D <= q) { cur.x = x; cur.z = z; ruta.shift(); } else { cur.x += (x - cur.x) / D * q; cur.z += (z - cur.z) / D * q; if (D > .4) { let y = Math.atan2(cur.x - x, cur.z - z) - cur.yaw; y = Math.atan2(Math.sin(y), Math.cos(y)); cur.yaw += y * Math.min(1, dt * 3.5); } } sucio = true; } } if (sucio) { sucio = false; dibujar(); } requestAnimationFrame(ciclo); }
  return { mostrar, parar() { vivo = false; mb?.cancelar(); }, olvidar() { mb?.olvidar(); M.olvidar(); sol.est.norte = null; sol.est.ciudad = 'Buenos Aires'; deCasa = false; }, get orientacion() { return sol.est.norte === null || !CIUDADES[sol.est.ciudad] ? null : { norte: sol.est.norte, ciudad: sol.est.ciudad }; }, sol: solar, get muebles() { return mb; }, ver, dibujar, get cur() { return cur; }, get ov() { return ov; }, camino, lz };
}
