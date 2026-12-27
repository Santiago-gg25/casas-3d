import { $, E, kk, aviso } from '../comun.js';
import { CIUDADES, RUMBOS, DESDE, HASTA } from './sol.js';
import { ESTILOS, amueblarSolo } from './estilos.js';
/* ---------- MUEBLES: poner, mover y girar en la casa que salió del plano ---------- */
// C: catálogo (catalogo.js). V: lo que presta el visor (tres.js).
// La casa entra por cargar(): d.libre(x,z) dice qué hay en cada punto y d.CT son los contornos de pared.
export function amoblar(THREE, C, V) {
  const { gl, cam, M } = V, bar = $('barm');
  let d = null, sc = null, envs = {}, env0 = null, muros = [], items = [], sel = null, panel = 'ini', sec = 'salon', drag = null, memo = [];
  const grupo = new THREE.Group(), rayo = new THREE.Raycaster();
  const sinCorte = { depthTest: false, transparent: true, opacity: .92, toneMapped: false };
  const rg = new THREE.Group(); grupo.userData.noRefleja = rg.userData.noRefleja = true; const rmat = new THREE.MeshBasicMaterial({ color: '#fff', ...sinCorte });
  const aro = new THREE.Mesh(new THREE.RingGeometry(.975, 1, 96).rotateX(-Math.PI / 2), rmat), perilla = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .012, 40), rmat);
  aro.renderOrder = perilla.renderOrder = 9; rg.add(aro, perilla); rg.visible = false;

  /* ----- la casa ----- */
  const libre = (x, z) => { const g = d.libre(x, z); return g === 2 || g === 4; };
  const enM = r => [(r.b[0] - d.ox) / d.ex, (r.b[2] + 1 - d.ox) / d.ex, (r.b[1] - d.oz) / d.ez, (r.b[3] + 1 - d.oz) / d.ez];
  const ambiente = (x, z) => { const px = Math.floor(d.ox + x * d.ex), pz = Math.floor(d.oz + z * d.ez), l = px >= 0 && pz >= 0 && px < d.W && pz < d.H ? d.L[pz * d.W + px] : 0; return d.R.find(r => r.id === l) || [...d.R].sort((a, b) => Math.hypot(a.X - x, a.Z - z) - Math.hypot(b.X - x, b.Z - z))[0]; };
  // ¿el mueble apoyado en (x,z) con giro ry queda entero sobre piso?
  function entra(it, x, z, ry = it.ry) {
    const c = Math.cos(ry), s = Math.sin(ry), hx = Math.max(.01, it.half[0] - .015), hz = Math.max(.01, it.half[1] - .015), nx = Math.ceil(hx / .025), nz = Math.ceil(hz / .025);
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const lx = it.c[0] + (i / nx * 2 - 1) * hx, lz = it.c[1] + (j / nz * 2 - 1) * hz; if (!libre(x + lx * c + lz * s, z - lx * s + lz * c)) return false; }
    return true;
  }
  // el punto válido más cercano
  function cerca(x, z, ok, max) {
    if (ok(x, z)) return [x, z];
    for (let r = .04; r < max; r += .04) { const n = Math.max(12, r * 50 | 0); for (let k = 0; k < n; k++) { const a = k / n * 2 * Math.PI, X = x + r * Math.cos(a), Z = z + r * Math.sin(a); if (ok(X, Z)) return [X, Z]; } }
    return null;
  }
  // cuadros, TV y apliques: pegados a la cara de pared más cercana donde entren
  function colgar(it, x, z) {
    const h = it.half[0]; let best = null;
    for (const m of muros) {
      if (m.L < 2 * h) continue;
      const t = kk((x - m.a[0]) * m.u[0] + (z - m.a[1]) * m.u[1], h, m.L - h), X = m.a[0] + m.u[0] * t, Z = m.a[1] + m.u[1] * t;
      if (![-h * .8, 0, h * .8].every(o => libre(X + m.u[0] * o + m.n[0] * .09, Z + m.u[1] * o + m.n[1] * .09))) continue;
      const q = Math.hypot(x - X, z - Z) + ((x - X) * m.n[0] + (z - Z) * m.n[1] < -.05 ? .25 : 0);
      if (!best || q < best.q) best = { q, X, Z, m };
    }
    if (!best) return false;
    it.n = best.m.n; it.x = best.X + it.n[0] * .004; it.z = best.Z + it.n[1] * .004; it.ry = Math.atan2(it.n[0], it.n[1]); return true;
  }
  function mover(it, x, z) {
    if (it.o.w) return colgar(it, x, z);
    if (entra(it, x, z)) { it.x = x; it.z = z; return true; }
    // si no entra, desliza contra la pared
    const q = cerca(x, z, (X, Z) => entra(it, X, Z), .45); if (q) { [it.x, it.z] = q; return true; }
    if (entra(it, x, it.z)) { it.x = x; return true; } if (entra(it, it.x, z)) { it.z = z; return true; }
    return false;
  }
  function girar(it, ry) {
    if (entra(it, it.x, it.z, ry)) { it.ry = ry; return true; }
    const q = cerca(it.x, it.z, (X, Z) => entra(it, X, Z, ry), .6); if (!q) return false; [it.x, it.z] = q; it.ry = ry; return true;
  }

  /* ----- apoyar, dibujar sombras ----- */
  const medio = it => { const c = Math.abs(Math.cos(it.ry)), s = Math.abs(Math.sin(it.ry)); return [it.half[0] * c + it.half[1] * s, it.half[0] * s + it.half[1] * c]; };
  function apoyar(it) { // velador y florero: arriba de lo que tengan debajo
    it.on = null; it.y = 0; grupo.updateMatrixWorld(true); rayo.set(new THREE.Vector3(it.x, 1.4, it.z), new THREE.Vector3(0, -1, 0));
    const L = items.filter(q => q !== it && !q.o.s && !q.o.c && !q.o.w && !q.rug && Math.hypot(q.x - it.x, q.z - it.z) < 1.6), h = rayo.intersectObjects(L.map(q => q.G), true)[0];
    if (h && h.point.y > .05) { const b = h.object.userData.it, c = Math.cos(b.ry), s = Math.sin(b.ry), dx = it.x - b.x, dz = it.z - b.z; it.y = h.point.y; it.on = b; it.rel = [dx * c - dz * s, dx * s + dz * c, it.ry - b.ry]; }
  }
  const vestir = it => { const e = envs[ambiente(it.x, it.z).id]?.pm || env0; for (const m of it.mats) m.envMap = e; };
  function ubicar(it) {
    it.G.position.set(it.x, it.y || 0, it.z); it.G.rotation.y = it.ry; vestir(it);
    for (const q of items) if (q.on === it) { const c = Math.cos(it.ry), s = Math.sin(it.ry); q.x = it.x + q.rel[0] * c + q.rel[1] * s; q.z = it.z - q.rel[0] * s + q.rel[1] * c; q.ry = it.ry + q.rel[2]; ubicar(q); }
  }
  function sombras() {
    const R = items.filter(q => q.rug);
    for (const it of items) if (it.sh) { const [a, b] = medio(it); it.sh.visible = !it.o.w; it.sh.material.uniforms.rc.value.set(...enM(ambiente(it.x, it.z))); it.sh.position.y = !it.y && !it.rug && R.some(r => { const [c, e] = medio(r); return Math.abs(r.x - it.x) < a + c && Math.abs(r.z - it.z) < b + e; }) ? .026 : it.y ? .003 : .005; }
  }
  function aroSel() { rg.visible = !!sel; if (!sel) return; const r = Math.hypot(...sel.half) + .08; rg.position.set(sel.x, (sel.y || 0) + .03, sel.z); rg.rotation.y = sel.ry; aro.scale.set(r, 1, r); perilla.position.set(0, 0, r); perilla.scale.setScalar(V.arriba() ? 1.6 : 1); perilla.visible = !sel.o.w; }
  // dónde está cada lámpara, para que alumbre de noche
  const prendidas = () => { grupo.updateMatrixWorld(true); return items.filter(q => q.o.l).map(q => ({ p: new THREE.Vector3(...q.o.l).applyMatrix4(q.G.matrixWorld), R: ambiente(q.x, q.z).id })); };
  const cambio = () => { sombras(); aroSel(); V.lamparas(prendidas()); V.redibujar(); };
  // las posiciones se guardan en píxeles del plano: aguantan que se corrija y se vuelva a armar
  const guardar = () => { memo = items.map(q => ({ id: q.id, u: d.ox + q.x * d.ex, v: d.oz + q.z * d.ez, ry: q.ry, col: q.col, wd: q.wd })); V.guardado?.(); };

  /* ----- poner y sacar ----- */
  function crear(id, col, wd) {
    const it = { id, o: C.info(id), x: 0, y: 0, z: 0, ry: 0, ...C.build(id) }; it.G.traverse(o => o.userData.it = it);
    for (const m of it.mats) m.envMap = env0; if (C.colores(it)) C.pintar(it, col ?? C.DEF[id] ?? 0); if (C.conMadera(it)) C.madera(it, wd ?? 1); return it;
  }
  const sumar = it => { items.push(it); grupo.add(it.G); if (it.o.s) apoyar(it); ubicar(it); };
  function sacar(it) { grupo.remove(it.G); it.mats.forEach(m => m.dispose()); items = items.filter(q => q !== it); for (const q of items) if (q.on === it) { apoyar(q); ubicar(q); } if (sel === it) elegir(null); guardar(); cambio(); }
  // lugar para un mueble nuevo: adelante de donde se está mirando, en ese ambiente si entra
  function acomodar(it, x, z) {
    if (it.o.w) return colgar(it, x, z);
    const R = ambiente(x, z); let q = null;
    for (const ry of [it.ry, it.ry + Math.PI / 2]) { it.ry = ry; q = cerca(x, z, (X, Z) => entra(it, X, Z) && ambiente(X, Z) === R, 5); if (q) break; }
    if (!q) { it.ry -= Math.PI / 2; q = cerca(x, z, (X, Z) => entra(it, X, Z), 9); }
    if (!q) return false; [it.x, it.z] = q; return true;
  }
  function nuevo(id, col, junto) {
    const it = crear(id, col, junto?.wd), up = V.arriba(), cur = V.cur(); let x, z;
    if (junto) { it.ry = junto.ry; x = junto.x + Math.cos(junto.ry) * junto.half[0] * 2; z = junto.z - Math.sin(junto.ry) * junto.half[0] * 2; }
    else if (up) { [x, z] = V.centro(); }
    else { const f = it.o.s || it.o.c ? 1.4 : 2; x = cur.x - Math.sin(cur.yaw) * f; z = cur.z - Math.cos(cur.yaw) * f; it.ry = Math.round(cur.yaw / (Math.PI / 2)) * Math.PI / 2; if (ambiente(x, z) !== ambiente(cur.x, cur.z)) { const R = ambiente(cur.x, cur.z); x = R.X; z = R.Z; } }
    if (!acomodar(it, x, z)) { it.mats.forEach(m => m.dispose()); aviso('No entra en esta casa: no hay un lugar lo bastante grande', 4000); return null; }
    sumar(it); guardar(); elegir(it); cambio(); if (!up) V.mirar(it.x, it.z); return it;
  }

  /* ----- estilos ----- */
  let estilo = null, fiel = false; // fiel: es la misma casa, cada mueble vuelve donde estaba
  function vaciar() { items.forEach(it => { grupo.remove(it.G); it.mats.forEach(m => m.dispose()); }); items = []; sel = null; }
  function estilar(k) {
    vaciar(); estilo = k;
    M.aplicar(amueblarSolo({ d, muros, crear, sumar, entra, colgar }, ESTILOS[k]));
    guardar(); cambio();
  }

  /* ----- dedos ----- */
  function apuntar(x, y) { V.camara(); rayo.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); }
  const aPlano = h => { const o = rayo.ray.origin, q = rayo.ray.direction, t = (h - o.y) / q.y; return t > 0 && t < 80 ? [o.x + q.x * t, o.z + q.z * t] : null; };
  function tocado(x, y) {
    apuntar(x, y); grupo.updateMatrixWorld(true);
    const h = rayo.intersectObjects(items.filter(q => q.G.visible).map(q => q.G), true).find(h => h.object !== h.object.userData.it.sh); if (!h) return null;
    if (!V.arriba()) { const w = V.pared(rayo); if (w && w.distance < h.distance - .05) return null; }
    return { it: h.object.userData.it, punto: h.point, dist: h.distance };
  }
  function agarrar(it, h, x, y) {
    drag = { tipo: 'mueve', it, x, y }; if (it.o.w) { drag.hy = h.punto.y; return; }
    const hy = h.punto.y; if (!V.arriba() && (hy > cam.position.y - .35)) { drag.rel = h.dist; return; }
    drag.hy = hy; apuntar(x, y); const q = aPlano(hy); drag.off = q ? [it.x - q[0], it.z - q[1]] : [0, 0];
  }
  function down(x, y) {
    if (!d || panel === 'cat' || panel === 'cred' || panel === 'sup' || panel === 'est') return false;
    if (sel && perilla.visible) { apuntar(x, y); rg.updateMatrixWorld(true); const k = perilla.getWorldPosition(new THREE.Vector3()).project(cam); if (k.z < 1 && Math.hypot((k.x + 1) / 2 * innerWidth - x, (1 - k.y) / 2 * innerHeight - y) < 32) { drag = { tipo: 'gira', it: sel }; return true; } }
    // Solo se arrastra lo ya elegido: si no, el dedo gira la vista (un toque sin arrastrar elige).
    const h = tocado(x, y); if (!h || h.it !== sel) return false;
    agarrar(sel, h, x, y); return true;
  }
  function move(x, y) {
    if (!drag) return false; const it = drag.it; apuntar(x, y);
    if (drag.tipo === 'gira') { const p = aPlano((it.y || 0) + .03); if (p) girar(it, Math.atan2(p[0] - it.x, p[1] - it.z)); }
    else if (it.o.w) { const w = !V.arriba() && V.pared(rayo), p = w ? [w.point.x, w.point.z] : aPlano(drag.hy); if (p) colgar(it, p[0], p[1]); }
    else if (drag.rel) { const s = 2 * drag.rel * Math.tan(cam.fov / 114.6) / innerHeight, dx = x - drag.x, dy = y - drag.y, a = V.cur().yaw; mover(it, it.x + (Math.cos(a) * dx + Math.sin(a) * dy * 2) * s, it.z + (-Math.sin(a) * dx + Math.cos(a) * dy * 2) * s); }
    else { const p = aPlano(drag.hy); if (p) mover(it, p[0] + drag.off[0], p[1] + drag.off[1]); }
    drag.x = x; drag.y = y; if (it.o.s) apoyar(it); ubicar(it); cambio(); return true;
  }
  function up() { if (!drag) return; drag = null; guardar(); }
  function tap(x, y) {
    if (!d) return false; if (panel === 'cat' || panel === 'cred' || panel === 'est') { ir('ini'); return true; }
    if (panel === 'sup') { apuntar(x, y); if (M.tocar(rayo, V.arriba())) ui(); return true; }
    const h = tocado(x, y); if (h && !(h.it.rug && sel)) { elegir(h.it); return true; }
    if (sel) { elegir(null); return true; } return false;
  }

  /* ----- panel ----- */
  const titulo = (t, f) => { const e = E('div', 'tit'); e.append(E('span', '', t), E('button', '', 'Listo', f)); bar.append(e); };
  const ir = p => { panel = p; if (p !== 'mueble') sel = null; ui(); aroSel(); V.redibujar(); };
  function elegir(it) { sel = it; panel = it ? 'mueble' : 'ini'; ui(); aroSel(); V.redibujar(); if (!it) aviso(''); else aviso(it.o.w ? 'Arrastralo a lo largo de las paredes' : it.o.s ? 'Arrastralo al piso o arriba de un mueble' : 'Arrastralo con el dedo. Para girarlo, mové el círculo blanco', 3000); }
  function ui() {
    bar.textContent = '';
    if (panel === 'ini') { const f = E('div', 'fila'); f.append(E('button', 'b p', 'Estilos', () => ir('est')), E('button', 'b', 'Muebles', () => ir('cat')), E('button', 'b', 'Materiales', () => { const u = V.cur(), o = V.arriba() ? [...d.R].sort((a, b) => b.a - a.a)[0] : ambiente(u.x, u.z); M.elegir(o.id, 'piso'); ir('sup'); }), E('button', 'b x', 'Sol', () => { if (!V.sol.est.on) V.sol.poner({ on: true }); ir('sol'); })); bar.append(f); }
    if (panel === 'est') {
      titulo('Elegir un estilo', () => ir('ini'));
      const c = E('div'); c.id = 'cat'; c.className = 'est';
      for (const k in ESTILOS) { const S = ESTILOS[k], b = E('button', '', '', () => { const s = c.scrollLeft; estilar(k); ui(); bar.querySelector('#cat').scrollLeft = s; aviso(S.n + ': ' + S.d, 3000); }), m = E('i'); b.setAttribute('aria-pressed', k === estilo); m.style.background = `linear-gradient(135deg, ${S.col[0]} 0 45%, ${S.col[1]} 45% 70%, ${S.col[2]} 70%)`; b.append(m, S.n); c.append(b); }
      bar.append(c, E('p', 'nota', 'Reemplaza los muebles y materiales que tengas puestos'));
      if (items.length) bar.append(E('button', 'cr', 'Vaciar la casa', () => { vaciar(); estilo = null; M.vaciar(); guardar(); cambio(); ui(); }));
    }
    if (panel === 'sol') panelSol();
    V.sol.brujula(panel === 'sol');
    if (panel === 'sup') M.panel(bar, t => titulo(t, () => ir('ini')), ui);
    if (panel === 'cat') {
      titulo('Agregar mueble', () => ir('ini'));
      const t = E('div', 'chips'); for (const [k, n] of C.SEC) { const b = E('button', '', n, () => { sec = k; ui(); }); b.setAttribute('aria-pressed', k === sec); t.append(b); } bar.append(t);
      const c = E('div'); c.id = 'cat'; const L = C.CAT.filter(q => q.sec === sec).map(q => { const b = E('button', '', '', () => { ir('ini'); nuevo(q.id); }), im = new Image(); im.alt = ''; b.append(im, q.n); c.append(b); return [q, im]; });
      bar.append(c, E('button', 'cr', 'Créditos de los modelos', () => ir('cred')));
      // las fotos se sacan de a una para no trabar el dedo
      const paso = () => { const q = L.shift(); if (!q || !q[1].isConnected) return; q[1].src = C.foto(gl, q[0].id, env0); V.tam(); setTimeout(paso, 16); }; setTimeout(paso, 30);
    }
    if (panel === 'cred') { titulo('Créditos', () => ir('cat')); bar.append(E('p', 'nota cred', C.creditos)); }
    if (panel === 'mueble' && sel) {
      const it = sel; titulo(it.o.n, () => elegir(null));
      if (C.colores(it)) { const s = E('div', 'sw'); C.paleta(it).forEach(([n, hex], i) => { const b = E('button', '', '', () => { C.pintar(it, i); s.querySelectorAll('button').forEach((x, j) => x.setAttribute('aria-pressed', i === j)); guardar(); V.redibujar(); }); b.title = b.ariaLabel = n; b.setAttribute('aria-pressed', i === it.col); const m = E('i'); m.style.background = hex; b.append(m); s.append(b); }); bar.append(s); }
      if (C.conMadera(it)) { bar.append(E('p', 'nota', 'Madera')); const s = E('div', 'sw'); C.WOODS.forEach(([n, hex], i) => { const b = E('button', '', '', () => { C.madera(it, i); s.querySelectorAll('button').forEach((x, j) => x.setAttribute('aria-pressed', i === j)); guardar(); V.redibujar(); }); b.title = b.ariaLabel = n; b.setAttribute('aria-pressed', i === it.wd); const q = E('i'); q.style.background = hex; b.append(q); s.append(b); }); bar.append(s); }
      const f = E('div', 'fila');
      if (!it.o.w) f.append(E('button', 'b', 'Girar', () => { let ok = false; for (let k = 1; k < 8 && !ok; k++) ok = girar(it, it.ry + k * Math.PI / 4); if (it.o.s) apoyar(it); ubicar(it); guardar(); cambio(); }));
      f.append(E('button', 'b', 'Duplicar', () => nuevo(it.id, it.col, it)), E('button', 'b', 'Quitar', () => sacar(it))); bar.append(f);
    }
    V.margen(bar.offsetHeight);
  }

  /* ----- el sol: estación, hora y hacia dónde mira ----- */
  const reloj = h => `${h | 0}:${String(h % 1 * 60 | 0).padStart(2, '0')}`;
  function panelSol() {
    const S = V.sol, q = S.est, sabe = S.rumbo() !== null;
    titulo('Luz del sol', () => ir('ini'));
    const c = E('div', 'chips'); for (const [t, p, ok] of [['Verano', { on: true, verano: true }, q.on && q.verano], ['Invierno', { on: true, verano: false }, q.on && !q.verano], ['Luz pareja', { on: false }, !q.on]]) { const b = E('button', '', t, () => { S.poner(p); ui(); }); b.setAttribute('aria-pressed', ok); c.append(b); } bar.append(c);
    if (q.on && sabe) {
      const L = S.horas(), franja = E('div', 'franja'), r = E('input'), t = E('p', 'nota hora');
      franja.style.background = `linear-gradient(90deg, ${L.map(([, s], i) => `${s ? '#f0b23c' : '#d8ccb8'} ${i / L.length * 100}% ${(i + 1) / L.length * 100}%`).join()})`;
      const con = L.filter(x => x[1]);
      const rotular = () => { const x = L.find(x => x[0] === q.hora); t.textContent = ''; t.append(E('b', '', reloj(q.hora) + ' h'), E('span', '', V.noche() ? 'De noche' : x?.[1] ? 'Entra sol directo' : 'Sin sol directo')); };
      r.type = 'range'; r.min = DESDE; r.max = HASTA; r.step = .25; r.value = q.hora; r.setAttribute('aria-label', 'Hora del día'); r.oninput = () => { S.poner({ hora: +r.value }); rotular(); };
      rotular(); bar.append(t, r, franja, E('p', 'nota', S.sinVentanas ? 'Este plano no tiene ventanas al exterior' : con.length ? `Entra sol de ${tramos(L)}` : 'En esta época no entra sol directo'));
    }
    if (S.fija) bar.append(E('p', 'nota chica', `La ventana principal mira al ${RUMBOS[S.rumbo()][1].toLowerCase()} · ${q.ciudad}. Orientativo: no cuenta edificios de enfrente.`));
    else {
      const lista = (nombre, ops, elegido, poner) => { const l = E('label', 'lista'), x = E('select'); for (const [v, t] of ops) { const o = E('option', '', t); o.value = v; o.selected = v === elegido; x.append(o); } x.onchange = () => { poner(x.value); ui(); }; l.append(E('span', '', nombre), x); return l; };
      const f = E('div', 'fila'), ops = RUMBOS.map(([, largo], i) => [String(i), largo]); if (!sabe) ops.unshift(['', 'Elegir…']);
      f.append(lista('Ventana principal', ops, sabe ? String(S.rumbo()) : '', v => { if (v === '') return; S.orientar(+v); S.poner({ on: true }); }), lista('Ciudad', Object.keys(CIUDADES).map(k => [k, k]), q.ciudad, v => S.poner({ ciudad: v })));
      bar.append(f);
    }
  }
  const tramos = L => { const T = []; L.forEach(([h, s], i) => { if (!s) return; if (T.length && h - T.at(-1)[1] <= .75) T.at(-1)[1] = h + .25; else T.push([h, h + .25]); }); return T.map(([a, b]) => `${reloj(a)} a ${reloj(b)}`).join(' y '); };

  /* ----- entrar a una casa ----- */
  function cargar(D, escena, E3) {
    items.forEach(it => it.mats.forEach(m => m.dispose())); items = []; grupo.clear(); sel = null; drag = null; panel = 'ini';
    d = D; sc = escena; muros = [];
    for (const v of d.CT) for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > .1) muros.push({ a, L, u: [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n: [(b[1] - a[1]) / L, -(b[0] - a[0]) / L] }); }
    refrescar(E3);
    sc.add(grupo, rg);
    for (const m of memo) { if (!C.info(m.id)) continue; const it = crear(m.id, m.col, m.wd); it.ry = m.ry; const x = (m.u - d.ox) / d.ex, z = (m.v - d.oz) / d.ez; if (it.o.w ? colgar(it, x, z) : fiel ? (it.x = x, it.z = z, true) : mover(it, x, z) || acomodar(it, x, z)) sumar(it); else it.mats.forEach(q => q.dispose()); }
    fiel = false; guardar(); ui(); cambio();
  }
  function refrescar(E3) { envs = E3; if (!d) return; env0 = envs[[...d.R].sort((a, b) => b.a - a.a)[0].id]?.pm; items.forEach(vestir); }
  // antes de cada cuadro: desde arriba, los cuadros de las paredes de este lado no se ven
  function antes() { const up = V.arriba(); for (const it of items) it.G.visible = !(up && it.o.w && it !== sel && it.n && (cam.position.x - it.x) * it.n[0] + (cam.position.z - it.z) * it.n[1] < 0); }
  // los muebles altos frenan al caminar
  const bloquea = (x, z) => items.some(q => { if (q.rug || q.o.c || q.o.s || (q.o.w && q.id !== 'mesaFlotante')) return false; const c = Math.cos(q.ry), s = Math.sin(q.ry), dx = x - q.x, dz = z - q.z, lx = dx * c - dz * s - q.c[0], lz = dx * s + dz * c - q.c[1]; return Math.abs(lx) < q.half[0] + .14 && Math.abs(lz) < q.half[1] + .14; });
  const ocupados = () => new Set(items.map(q => ambiente(q.x, q.z).id));

  return { cargar, refrescar, down, move, up, tap, antes, bloquea, ocupados, nuevo, sacar, elegir, ir, estilar, aro: aroSel, olvidar() { memo = []; estilo = null; }, get estado() { return { lista: memo, estilo }; }, restaurar(q) { memo = q.lista; estilo = q.estilo; fiel = true; }, cancelar() { drag = null; }, get items() { return items; }, get sel() { return sel; } };
}
