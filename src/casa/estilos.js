/* ---------- ESTILOS: amueblar la casa sola ---------- */
// Cada estilo dice qué mueble, color y terminación van en cada lugar. Las reglas de abajo
// deciden dónde: cama contra la pared, sofá frente a la mesa ratona, puertas y ventanas libres.
export const ESTILOS = {
  nordico: { n: 'Nórdico', coc: 0, d: 'maderas claras, blancos y texturas suaves', col: ['#dcc7a6', '#efe9e0', '#b0b7a4'], piso: ['tablas', 0], hum: ['porcelanato', 0], pared: ['pintura', 0], ac: ['pintura', 2], acD: ['pintura', 4], bano: ['marmol', 0], wd: 0, m: { sofa: ['sofaCanal', 0], sillon: ['sillonBoucle', 0], ratona: ['mesaRatona'], chica: ['mesaPiedra'], tv: ['muebleTV'], alf: ['alfombraLana', 0], pie: ['lampara'], planta: ['arbol'], planta2: ['planta'], cuadro: ['cuadroC'], mesa: ['mesaRect'], silla: ['sillaRoble', 0], cen: ['colgantePlisado'], flor: ['florero'], biblio: ['biblioteca'], cama: ['cama2', 0], cama1: ['cama1', 0], mesita: ['mesitaLuz', 0], velador: ['velador'], ropero: ['ropero3', 0], ropero2: ['ropero2', 0], comoda: ['comoda', 0], alfD: ['alfombraLana', 0], cenD: ['colgantePlisado'], cuadroD: ['cuadroC'], desk: ['escritorio', 0] } },
  minimalista: { n: 'Minimalista', coc: 1, d: 'pocas piezas, grises cálidos y superficies lisas', col: ['#c4c1bb', '#efe9e0', '#9c9993'], piso: ['cemento', 0], hum: ['cemento', 0], pared: ['pintura', 0], ac: ['microcemento', 0], acD: ['microcemento', 2], bano: ['microcemento', 2], wd: 2, m: { sofa: ['sofaCanal', 1], sillon: ['sillonBoucle', 1], ratona: ['mesaPiedra'], tv: ['muebleTV'], alf: ['alfombraLana', 0], pie: ['lamparaArco'], planta: ['arbol'], mesa: ['mesaRect'], silla: ['sillaRoble', 6], cen: ['colganteGlobo'], cama: ['cama2', 1], cama1: ['cama1', 1], mesita: ['mesitaLuz', 0], velador: ['velador'], ropero: ['ropero3', 0], ropero2: ['ropero2', 0], alfD: ['alfombraLana', 0], cenD: ['colganteGlobo'], desk: ['escritorio', 0] } },
  industrial: { n: 'Industrial', coc: 5, d: 'ladrillo, cemento, cuero y negro', col: ['#a5654a', '#9c9993', '#3d342f'], piso: ['cemento', 1], hum: ['cemento', 1], pared: ['pintura', 0], ac: ['ladrillo', 0], acD: ['ladrillo', 0], bano: ['microcemento', 4], wd: 2, m: { sofa: ['sofaCuero'], sillon: ['sillaTerciopelo', 2], ratona: ['mesaRatona'], chica: ['mesaPiedra'], tv: ['muebleTV'], alf: ['alfombraPersa'], pie: ['lamparaArco'], planta: ['arbol'], planta2: ['planta'], cuadro: ['cuadroC'], mesa: ['mesaRect'], silla: ['sillaRoble', 6], cen: ['colganteCampana'], biblio: ['biblioteca'], cama: ['cama2', 6], cama1: ['cama1', 6], mesita: ['mesitaLuz', 5], velador: ['lamparaMesa'], ropero: ['ropero3', 5], ropero2: ['ropero2', 5], comoda: ['comoda', 5], alfD: ['alfombraPersa'], cenD: ['colganteCampana'], cuadroD: ['cuadroC'], desk: ['escritorio', 5] } },
  bohemio: { n: 'Bohemio', coc: 2, d: 'color, plantas, fibras y alfombras con historia', col: ['#cfb691', '#d9ccb6', '#2f4d59'], piso: ['espiga', 1], hum: ['calcareo', 3], pared: ['pintura', 1], ac: ['empapelado', 1], acD: ['pintura', 3], bano: ['microcemento', 3], wd: 1, m: { sofa: ['sofaTerciopelo', 2], sillon: ['sillaTerciopelo', 3], ratona: ['mesaRatona'], chica: ['pufSeda', 5], tv: ['muebleTV'], alf: ['alfombraPersa'], pie: ['lampara'], planta: ['arbol'], planta2: ['planta'], cuadro: ['cuadroC'], mesa: ['mesaComedor'], silla: ['sillaRoble', 2], cen: ['colgantePlisado'], flor: ['florero'], biblio: ['biblioteca'], cama: ['cama2', 3], cama1: ['cama1', 5], mesita: ['mesitaLuz', 4], velador: ['velador'], ropero: ['ropero3', 1], ropero2: ['ropero2', 1], comoda: ['comoda', 2], alfD: ['alfombraYute'], cenD: ['colgantePlisado'], cuadroD: ['cuadroC'], desk: ['escritorio', 2] } },
  clasico: { n: 'Clásico', coc: 3, d: 'nogal, terciopelo azul y paredes empapeladas', col: ['#90745f', '#d9ccb6', '#8fa2b3'], piso: ['espiga', 2], hum: ['porcelanato', 1], pared: ['pintura', 1], ac: ['empapelado', 2], acD: ['empapelado', 0], bano: ['marmol', 1], wd: 2, m: { sofa: ['sofaTerciopelo', 4], sillon: ['sillaTerciopelo', 4], ratona: ['mesaRatona'], chica: ['mesaPiedra'], tv: ['muebleTV'], alf: ['alfombraPersa'], pie: ['lampara'], planta: ['arbol'], planta2: ['planta'], cuadro: ['cuadroC'], mesa: ['mesaRect'], silla: ['sillaRoble', 0], cen: ['colganteGlobo'], flor: ['florero'], biblio: ['biblioteca'], cama: ['cama2', 4], cama1: ['cama1', 4], mesita: ['mesitaLuz', 0], velador: ['lamparaMesa'], ropero: ['ropero3', 0], ropero2: ['ropero2', 0], comoda: ['comoda', 3], alfD: ['alfombraLana', 0], cenD: ['colganteGlobo'], cuadroD: ['cuadroC'], desk: ['escritorio', 0] } }
};

// qué es cada ambiente: el nombre que puso el usuario y, si no puso, una suposición por tamaño
function usos(rooms) {
  const U = new Map(), lado = r => Math.min(r.x1 - r.x0, r.z1 - r.z0), N = { Living: 'living', Comedor: 'comedor', Cocina: 'cocina', Dormitorio: 'dorm', 'Baño': 'bano', Pasillo: 'pasillo', Lavadero: 'lavadero', 'Balcón': 'balcon', Placard: 'nada' };
  for (const r of rooms) if (N[r.n]) U.set(r.id, N[r.n]);
  const libres = rooms.filter(r => !U.has(r.id)).sort((a, b) => b.m2 - a.m2);
  if (![...U.values()].includes('living') && libres.length && libres[0].m2 > 8) U.set(libres.shift().id, 'living');
  for (const r of libres) U.set(r.id, lado(r) < 1.5 ? 'pasillo' : r.m2 < 6 ? 'bano' : 'dorm');
  return U;
}

// E: lo que presta muebles.js. Devuelve las terminaciones de cada ambiente.
export function amueblarSolo(E3, S) {
  const { d, muros, crear, sumar, entra, colgar } = E3;
  const rotulo = (x, z) => { const px = Math.floor(d.ox + x * d.ex), pz = Math.floor(d.oz + z * d.ez); if (px < 0 || pz < 0 || px >= d.W || pz >= d.H) return 0; const l = d.L[pz * d.W + px]; return d.R.some(r => r.id === l) ? l : 0; };
  const rooms = d.R.map(r => ({ ...r, x0: (r.b[0] - d.ox) / d.ex, x1: (r.b[2] + 1 - d.ox) / d.ex, z0: (r.b[1] - d.oz) / d.ez, z1: (r.b[3] + 1 - d.oz) / d.ez }));
  const U = usos(rooms), fines = [];
  // toda casa tiene cocina: en el ambiente que se llama así y, si no hay, integrada al living
  const porTam = [...rooms].sort((a, b) => b.m2 - a.m2), conCocina = ['cocina', 'living', 'comedor', 'dorm'].map(u => porTam.find(r => U.get(r.id) === u)).find(Boolean);
  const caja = (cx, cz, hx, hz, ry) => ({ cx, cz, hx, hz, c: Math.cos(ry), s: Math.sin(ry) });
  // ¿se pisan dos rectángulos girados? (ejes separadores)
  const chocan = (a, b) => [[a.c, -a.s], [a.s, a.c], [b.c, -b.s], [b.s, b.c]].every(([x, z]) => { const r = q => q.hx * Math.abs(q.c * x - q.s * z) + q.hz * Math.abs(q.s * x + q.c * z); return Math.abs((a.cx - b.cx) * x + (a.cz - b.cz) * z) < r(a) + r(b); });

  for (const R of rooms) {
    const uso = U.get(R.id), hum = ['bano', 'cocina', 'lavadero', 'balcon'].includes(uso);
    const fin = { R: R.id, piso: hum ? S.hum : S.piso, pared: uso === 'bano' ? S.bano : S.pared, acento: null }; fines.push(fin);

    /* ----- paredes del ambiente, juntando los tramos separados por ventanas ----- */
    const tramos = [];
    const agregar = (ax, az, bx, bz, nx, nz, vent) => {
      const u = [-nz, nx], off = ax * nx + az * nz, t = [ax * u[0] + az * u[1], bx * u[0] + bz * u[1]].sort((p, q) => p - q);
      let m = tramos.find(q => q.n[0] * nx + q.n[1] * nz > .99 && Math.abs(q.off - off) < .1); if (!m) tramos.push(m = { n: [nx, nz], u, off, partes: [] });
      m.partes.push([t[0], t[1], vent]);
    };
    for (const m of muros) {
      let desde = null;
      const n = Math.ceil(m.L / .08);
      for (let i = 0; i <= n + 1; i++) {
        const t = Math.min(m.L, i * m.L / n), dentro = i <= n && rotulo(m.a[0] + m.u[0] * t + m.n[0] * .12, m.a[1] + m.u[1] * t + m.n[1] * .12) === R.id;
        if (dentro && desde === null) desde = t;
        if (!dentro && desde !== null) { const fin2 = Math.min(m.L, (i - 1) * m.L / n); agregar(m.a[0] + m.u[0] * desde, m.a[1] + m.u[1] * desde, m.a[0] + m.u[0] * fin2, m.a[1] + m.u[1] * fin2, m.n[0], m.n[1], false); desde = null; }
      }
    }
    const zonas = [], altas = [], puertas = [];
    for (const a of d.AB) for (let k = 0; k < 2; k++) {
      if (a.l[k] !== R.id) continue;
      const s = k ? 1 : -1, cara = a.ax ? (k ? a.x1 : a.x0) : (k ? a.z1 : a.z0), medio = a.ax ? (a.z0 + a.z1) / 2 : (a.x0 + a.x1) / 2, L = a.ax ? a.z1 - a.z0 : a.x1 - a.x0;
      const zona = fondo => a.ax ? caja(cara + s * fondo / 2, medio, fondo / 2, L / 2, 0) : caja(medio, cara + s * fondo / 2, L / 2, fondo / 2, 0);
      if (a.tipo === 'ventana') { altas.push(zona(.75)); if (a.ax) agregar(cara, a.z0, cara, a.z1, s, 0, true); else agregar(a.x0, cara, a.x1, cara, 0, s, true); }
      else { zonas.push(zona(a.tipo === 'ventanal' ? .55 : Math.min(.95, Math.max(.7, L)))); puertas.push(a.ax ? [cara + s * .3, medio] : [medio, cara + s * .3]); }
    }
    for (const m of tramos) {
      m.partes.sort((a, b) => a[0] - b[0]); const L = [];
      for (const [a, b, v] of m.partes) { const q = L[L.length - 1]; if (q && a - q.b < .2) { q.b = Math.max(q.b, b); if (v) q.v.push([a, b]); } else L.push({ a, b, v: v ? [[a, b]] : [] }); }
      m.partes = L;
    }
    const PAREDES = tramos.flatMap(m => m.partes.map(p => ({ n: m.n, u: m.u, off: m.off, a: p.a, b: p.b, L: p.b - p.a, v: p.v, ry: Math.atan2(m.n[0], m.n[1]) }))).filter(p => p.L > .3);
    const punto = (p, t, f) => [p.u[0] * t + p.n[0] * (p.off + f), p.u[1] * t + p.n[1] * (p.off + f)];

    /* ----- lo que ya está puesto y por dónde se camina ----- */
    const puestos = []; // cajas de los muebles que ocupan lugar
    const PASO = .1, W = Math.ceil((R.x1 - R.x0) / PASO) + 1, H = Math.ceil((R.z1 - R.z0) / PASO) + 1;
    const piso = (x, z) => { const g = d.libre(x, z); return g === 2 || g === 4; };
    const base = new Uint8Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = R.x0 + i * PASO, z = R.z0 + j * PASO; base[j * W + i] = rotulo(x, z) === R.id && [[0, 0], [.2, 0], [-.2, 0], [0, .2], [0, -.2]].every(([a, b]) => piso(x + a, z + b)) ? 1 : 0; }
    // ¿desde la primera puerta se llega a las demás?
    const llega = extra => {
      const obs = [...puestos, ...extra].map(q => ({ ...q, hx: q.hx + .2, hz: q.hz + .2 }));
      const ok = base.map((v, k) => { if (!v) return 0; const x = R.x0 + k % W * PASO, z = R.z0 + (k / W | 0) * PASO; return obs.some(q => { const a = x - q.cx, b = z - q.cz; return Math.abs(a * q.c - b * q.s) < q.hx && Math.abs(a * q.s + b * q.c) < q.hz; }) ? 0 : 1; });
      const celda = ([x, z]) => { let best = -1, bd = .45; for (let k = 0; k < W * H; k++) if (base[k]) { const q = Math.hypot(R.x0 + k % W * PASO - x, R.z0 + (k / W | 0) * PASO - z); if (q < bd) bd = q, best = k; } return best; };
      const P = puertas.map(celda).filter(k => k >= 0); if (P.length < 2) return 1;
      const visto = new Uint8Array(W * H), Q = [P[0]]; visto[P[0]] = 1;
      for (let h = 0; h < Q.length; h++) for (const v of [1, -1, W, -W]) { const k = Q[h] + v; if (k >= 0 && k < W * H && !visto[k] && ok[k]) { visto[k] = 1; Q.push(k); } }
      return P.filter(k => visto[k]).length;
    };
    const alcance = llega([]);

    /* ----- poner una pieza ----- */
    const nueva = k => { const m = S.m[k]; return m ? crear(m[0], m[1], S.wd) : null; };
    const tirar = it => it && it.mats.forEach(m => m.dispose());
    // centro de la huella → posición del mueble
    const origen = (it, cx, cz, ry) => { const c = Math.cos(ry), s = Math.sin(ry); return [cx - it.c[0] * c - it.c[1] * s, cz + it.c[0] * s - it.c[1] * c]; };
    const huella = (it, cx, cz, ry, aire = 0) => caja(cx, cz, it.half[0] + aire, it.half[1] + aire, ry);
    const cabe = (it, q, alto) => !puestos.some(p => chocan(q, p)) && !zonas.some(z => chocan(q, z)) && !(alto && altas.some(z => chocan(q, z)));
    const adentro = (x, z) => rotulo(x, z) === R.id;
    // prueba los lugares de mejor a peor hasta que uno sirva
    function ubicar(it, lugares, { solido = true, aire = 0, alto = it && it.h > 1.15, guardar = false } = {}) {
      if (!it) return null;
      lugares.sort((a, b) => b.q - a.q);
      let tandas = 0;
      for (const sep of [0, .06, .12]) for (const L0 of lugares) {
        // en paredes en diagonal o dentadas, la huella roza por centímetros: se despega un poco
        if (sep && !L0.p) continue;
        const L = sep ? { ...L0, x: L0.x + L0.p.n[0] * sep, z: L0.z + L0.p.n[1] * sep } : L0;
        const q = huella(it, L.x, L.z, L.ry), [x, z] = origen(it, L.x, L.z, L.ry);
        if (!adentro(L.x, L.z) || (solido && !cabe(it, huella(it, L.x, L.z, L.ry, aire), alto)) || !entra(it, x, z, L.ry)) continue;
        if (solido && llega([q]) < alcance) { if (++tandas > 40) break; continue; }
        it.x = x; it.z = z; it.ry = L.ry; it.lugar = L; sumar(it); if (solido) puestos.push(q); return it;
      }
      if (!guardar) tirar(it); return null;
    }
    // todos los lugares apoyados en una pared. puntaje(pared, t, x, z) elige
    function contra(it, puntaje, hueco = .02, gira = 0) {
      const L = []; if (!it) return L;
      const hx = gira ? it.half[1] : it.half[0], hz = gira ? it.half[0] : it.half[1];
      for (const p of PAREDES) { if (p.L < hx * 1.7) continue; const n = Math.max(1, Math.ceil((p.L - 2 * hx) / .1)); for (let i = 0; i <= n; i++) { const t = p.L < 2 * hx ? (p.a + p.b) / 2 : p.a + hx + (p.L - 2 * hx) * i / n, [x, z] = punto(p, t, hz + hueco), bajo = p.v.some(([a, b]) => t + hx > a && t - hx < b); L.push({ x, z, ry: p.ry + gira, p, t, bajo, q: puntaje(p, t, x, z, bajo) }); } }
      return L;
    }
    // cuánto piso libre hay hacia adelante desde un punto
    const fondo = (x, z, n) => { let q = 0; while (q < 8 && rotulo(x + n[0] * q, z + n[1] * q) === R.id) q += .15; return q; };
    const centrado = (p, t) => 1 - Math.abs(t - (p.a + p.b) / 2) / Math.max(.5, p.L / 2);
    const esquina = (p, t, h) => -Math.min(t - h - p.a, p.b - t - h);
    const lejosPuertas = (x, z) => Math.min(2.5, ...puertas.map(([a, b]) => Math.hypot(x - a, z - b)));
    const cuadrado = (k, l) => { const it = nueva(k); if (!it || !l) return tirar(it); const [x, z] = punto(l.p, l.t, .02); if (colgar(it, x, z) && adentro(it.x + it.n[0] * .2, it.z + it.n[1] * .2) && Math.hypot(it.x - x, it.z - z) < .25) sumar(it); else tirar(it); };
    const acentuar = (l, f) => { if (!l) return; const [x, z] = punto(l.p, l.t, 0); fin.acento = { x, z, nx: l.p.n[0], nz: l.p.n[1], fin: f }; };
    const colgante = (k, x, z) => { const it = nueva(k); if (!it) return; it.x = x; it.z = z; if (entra(it, x, z, 0) && adentro(x, z)) sumar(it); else tirar(it); };
    const encima = (k, x, z, ry = 0) => { const it = nueva(k); if (!it) return; it.x = x; it.z = z; it.ry = ry; sumar(it); };
    const alfombra = (k, x, z, ry) => { const it = nueva(k); if (!it) return; const giros = [ry, ry + Math.PI / 2]; for (const g of giros) for (const e of [0, .25, -.25, .5, -.5]) { const X = x + Math.sin(ry) * e, Z = z + Math.cos(ry) * e, [a, b] = origen(it, X, Z, g); if (adentro(X, Z) && entra(it, a, b, g)) { it.x = a; it.z = b; it.ry = g; sumar(it); return; } } tirar(it); };
    const enEsquina = (k, q = () => 0) => { const it = nueva(k); if (it) ubicar(it, contra(it, (p, t, x, z) => esquina(p, t, it.half[0]) * 4 + lejosPuertas(x, z) * .3 + q(x, z), .04), { aire: .03 }); };

    /* ----- grupo de comedor: mesa, sillas, colgante ----- */
    function comedor(lejos) {
      for (const [k, sillas] of [['mesa', 4], ['mesa', 2], ['redonda', 2]]) {
        const it = k === 'mesa' ? nueva('mesa') : crear('mesaComedor', undefined, S.wd); if (!it) continue;
        const sa = nueva('silla'), largo = Math.max(...it.half), corto = Math.min(...it.half), eje = it.half[0] >= it.half[1] ? 0 : Math.PI / 2, lados = Math.max(sa.half[1] * 2, .5);
        const bx = largo + .08, bz = corto + lados * .8, L = [];
        for (const ry of [0, Math.PI / 2]) for (let x = R.x0 + .3; x < R.x1 - .2; x += .15) for (let z = R.z0 + .3; z < R.z1 - .2; z += .15) {
          const g = caja(x, z, bx, bz, ry); if (!adentro(x, z) || !cabe(it, g, false)) continue;
          const c = Math.cos(ry), s = Math.sin(ry); if (![[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1]].every(([a, b]) => piso(x + a * bx * c + b * bz * s, z - a * bx * s + b * bz * c))) continue;
          L.push({ x, z, ry, q: Math.min(...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(v => Math.min(1.2, fondo(x, z, v)))) + (lejos ? Math.min(3, Math.hypot(x - lejos[0], z - lejos[1])) * .5 : -Math.hypot(x - R.X, z - R.Z) * .3), g });
        }
        L.sort((a, b) => b.q - a.q);
        const l = L.find(l => llega([l.g]) >= alcance);
        if (!l) { tirar(it); tirar(sa); continue; }
        const ry = l.ry + eje, [x, z] = origen(it, l.x, l.z, ry); it.x = x; it.z = z; it.ry = ry; sumar(it); puestos.push(l.g);
        const c = Math.cos(l.ry), s = Math.sin(l.ry), sitios = sillas === 4 ? [[-.45, 1], [.45, 1], [-.45, -1], [.45, -1]] : [[0, 1], [0, -1]];
        tirar(sa);
        for (const [a, lado] of sitios) { const u = a * largo, v = lado * (corto + sa.half[1] - .14), X = l.x + u * c + v * s, Z = l.z - u * s + v * c, q = nueva('silla'), g = l.ry + (lado > 0 ? Math.PI : 0), [ox, oz] = origen(q, X, Z, g); if (entra(q, ox, oz, g)) { q.x = ox; q.z = oz; q.ry = g; sumar(q); } else tirar(q); }
        colgante('cen', l.x, l.z); encima('flor', l.x, l.z);
        return true;
      }
      return false;
    }

    /* ----- cocina: módulos en fila contra una pared, y las alacenas arriba ----- */
    function cocina() {
      const H1 = 'heladera', B = 'bajoMesada', P = 'bacha', C = 'cocinaHorno';
      const colgarEn = (k, p, t) => { const it = crear(k, S.coc, S.wd), [x, z] = punto(p, t, 0); if (colgar(it, x, z) && Math.hypot(it.x - x, it.z - z) < .1) sumar(it); else tirar(it); };
      let conHeladera = false, puesta = false;
      // en un living chico la cocina va corta, así queda lugar para el sillón
      const FILAS = [[H1, B, P, B, C], [H1, P, B, C], [H1, P, C], [P, C], [C]];
      for (const fila of U.get(R.id) === 'living' && R.m2 < 24 ? FILAS.slice(R.m2 < 14 ? 3 : 2) : FILAS) {
        const its = fila.map(k => crear(k, S.coc, S.wd)), total = its.reduce((s, q) => s + 2 * q.half[0], 0);
        const L = [];
        for (const p of PAREDES) for (const hueco of [.02, .09]) for (let i = 0, n = Math.floor((p.L - total) / .1 + .2); i <= n; i++) for (const orden of [its, [...its].reverse()]) {
          const t0 = p.a + Math.max(0, n ? (p.L - total) * i / n : (p.L - total) / 2); let t = t0;
          const sitios = orden.map(it => { const c = t + it.half[0], [x, z] = punto(p, c, it.half[1] + hueco); t += 2 * it.half[0]; return { it, x, z, t: c }; });
          if (!sitios.every(q => { const g = huella(q.it, q.x, q.z, p.ry), [x, z] = origen(q.it, q.x, q.z, p.ry); return adentro(q.x, q.z) && cabe(q.it, g, q.it.h > 1.15) && entra(q.it, x, z, p.ry); })) continue;
          // mejor arrancando en un rincón, lejos de las puertas y con la heladera en una punta
          L.push({ p, sitios, q: esquina(p, t0 + total / 2, total / 2) * 3 + lejosPuertas(sitios[0].x, sitios[0].z) * .4 + Math.min(p.L, 4) * .2 - hueco });
        }
        L.sort((a, b) => b.q - a.q);
        const l = L.slice(0, 40).find(l => llega(l.sitios.map(q => huella(q.it, q.x, q.z, l.p.ry))) >= alcance);
        if (!l) { its.forEach(tirar); continue; }
        for (const q of l.sitios) { [q.it.x, q.it.z] = origen(q.it, q.x, q.z, l.p.ry); q.it.ry = l.p.ry; sumar(q.it); puestos.push(huella(q.it, q.x, q.z, l.p.ry)); }
        for (const q of l.sitios) { const [x, z] = punto(l.p, q.t, .62 + .4); zonas.push(caja(x, z, q.it.half[0], .4, l.p.ry)); } // lugar para pararse adelante
        for (const q of l.sitios) if (fila.includes(B) && q.it.h < 1.6) colgarEn('alacena', l.p, q.t);
        conHeladera = fila.includes(H1); puesta = true; break;
      }
      if (!conHeladera) { const it = crear(H1, undefined, S.wd); ubicar(it, contra(it, (p, t, x, z) => esquina(p, t, it.half[0]) * 3 + lejosPuertas(x, z) * .4), { aire: .02 }); }
      return puesta;
    }
    if (R === conCocina) cocina();

    /* ----- cada tipo de ambiente ----- */
    if (uso === 'living') {
      const conComedor = ![...U.values()].includes('comedor') && R.m2 > 14;
      // ¿queda enfrente un tramo de pared sin ventana ni puerta donde entre la tele?
      const hayTele = (x, z, n) => PAREDES.some(p => { if (p.n[0] * n[0] + p.n[1] * n[1] > -.9) return false; for (let t = p.a + .85; t <= p.b - .85; t += .1) { const [X, Z] = punto(p, t, .25), a = (X - x) * n[0] + (Z - z) * n[1], s = Math.abs((X - x) * n[1] - (Z - z) * n[0]); if (a > 1.7 && a < 6 && s < 1.8) { const g = caja(X, Z, .85, .22, p.ry); if (!zonas.some(q => chocan(g, q)) && !altas.some(q => chocan(g, q))) return true; } } return false; });
      // metros de ventana a menos de 3 m, hasta 3 puntos
      const luzDe = (x, z) => Math.min(3, altas.reduce((s, q) => s + (Math.hypot(q.cx - x, q.cz - z) < 3 ? 2 * Math.max(q.hx, q.hz) : 0), 0));
      let sofa = nueva('sofa');
      sofa = ubicar(sofa, contra(sofa, (p, t, x, z, bajo) => { const f = fondo(...punto(p, t, .15), p.n); return Math.min(f, 3.6) + Math.min(p.L, 4) * .5 + centrado(p, t) + lejosPuertas(x, z) * .6 - (f < 2.2 ? 3 : 0) - (bajo ? 1.4 : 0) + (hayTele(x, z, p.n) ? 3 : 0) + luzDe(x + p.n[0] * 1.2, z + p.n[1] * 1.2); }), { aire: .02 });
      // si el sofá del estilo no entra, uno más chico
      for (const k of ['sofaTerciopelo', 'sofaCuero']) if (!sofa) { const it = crear(k, undefined, S.wd); sofa = ubicar(it, contra(it, (p, t, x, z, bajo) => Math.min(fondo(...punto(p, t, .15), p.n), 3.6) + centrado(p, t) + lejosPuertas(x, z) * .6 - (bajo ? 1.4 : 0)), { aire: .01 }); }
      let centro = null;
      if (sofa) {
        const l = sofa.lugar, n = l.p.n, u = l.p.u, al = (f, s = 0) => [l.x + n[0] * f + u[0] * s, l.z + n[1] * f + u[1] * s];
        const rat = nueva('ratona'), dist = rat ? sofa.half[1] + rat.half[1] + .36 : 1;
        ubicar(rat, [0, -.08, .1, .2].flatMap(e => [0, -.2, .2].map(s => { const [x, z] = al(dist + e, s); return { x, z, ry: l.ry, q: -Math.abs(e) - Math.abs(s) }; })));
        centro = al(dist);
        alfombra('alf', ...al(dist + .05), l.ry);
        const tv = nueva('tv'); if (tv) ubicar(tv, contra(tv, (p, t, x, z) => { if (p.n[0] * n[0] + p.n[1] * n[1] > -.9) return -99; const a = (x - l.x) * n[0] + (z - l.z) * n[1], s = Math.abs((x - l.x) * u[0] + (z - l.z) * u[1]); return (a > 1.7 && s < 2.2 ? 5 - s - Math.abs(a - 3) * .3 : -99); }).filter(q => q.q > -50), { aire: .02 });
        if (conComedor) comedor(centro); // la mesa antes que el sillón: es más importante
        // el sillón, a un costado de la ratona y mirándola
        const si = nueva('sillon');
        if (si) { const [cx, cz] = al(dist), libres = []; for (let k = 0; k < 24; k++) for (const r of [1.15, 1.35, 1.6, 1.9]) { const a = k / 24 * 2 * Math.PI, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; if ((x - l.x) * n[0] + (z - l.z) * n[1] > .7) libres.push({ x, z, ry: Math.atan2(cx - x, cz - z), q: -10 - r }); } ubicar(si, libres.concat([1, -1].flatMap(s => [-.25, -.1, 0, .25, .45].flatMap(e => [-.3, -.1, .2, .5, .8].map(f => { const [x, z] = al(dist + f, s * (1.15 + e)), [cx, cz] = al(dist); return { x, z, ry: Math.atan2(cx - x, cz - z), q: -Math.abs(e) - Math.abs(f) * .5 + fondo(x, z, [u[0] * s, u[1] * s]) * .3 }; })))), { aire: .02 }); }
        const pie = nueva('pie'); if (pie) ubicar(pie, [1, -1].flatMap(s => [.12, .28, .5].map(e => { const [x, z] = al(0, s * (sofa.half[0] + pie.half[0] + e)); return { x, z, ry: s > 0 ? l.ry : l.ry + Math.PI, q: -e + fondo(x, z, [u[0] * s, u[1] * s]) * -.05 }; })).concat(contra(pie, (p, t, x, z) => { const q = Math.hypot(x - l.x, z - l.z); return q < 2.4 ? -10 - q : -99; }, .04).filter(c => c.q > -50)), { aire: .01 });
        cuadrado('cuadro', l);
        acentuar(l, S.ac);
      }
      if (conComedor && !sofa) comedor(centro);
      const bib = nueva('biblio'); if (bib && R.m2 > 15) ubicar(bib, contra(bib, (p, t, x, z) => -esquina(p, t, bib.half[0]) * -1 + lejosPuertas(x, z) * .4), { aire: .05 }); else tirar(bib);
      enEsquina('planta'); if (R.m2 > 20) enEsquina('planta2');
    }

    if (uso === 'dorm') {
      const doble = R.m2 >= 8.5;
      let cama = doble ? nueva('cama') : null;
      if (cama) cama = ubicar(cama, contra(cama, (p, t, x, z, bajo) => centrado(p, t) * 2.5 + Math.min(p.L, 4) * .4 + lejosPuertas(x, z) * .8 - (bajo ? 1.5 : 0) + (p.L > cama.half[0] * 2 + 1 ? 1.5 : 0)), { aire: .02 });
      const simple = !cama;
      if (simple) { cama = nueva('cama1'); const L = contra(cama, (p, t, x, z, bajo) => esquina(p, t, cama.half[0]) * 3 + lejosPuertas(x, z) * .8 - (bajo ? 1 : 0)), de = contra(cama, (p, t, x, z) => esquina(p, t, cama.half[1]) * 3 + lejosPuertas(x, z) * .8 - 2, .02, Math.PI / 2);
        // si no entra, puede ir de costado contra la pared o debajo de la ventana
        const c = cama; cama = ubicar(c, L.concat(de), { aire: .02, guardar: true }) || ubicar(c, L.concat(de), { alto: false }); }
      if (cama) {
        const l = cama.lugar, n = l.p.n, u = l.p.u;
        let mesitas = 0;
        for (const s of [1, -1]) {
          if (simple && mesitas) break;
          const m = nueva('mesita'); if (!m) break;
          const [x, z] = punto(l.p, l.t + s * (cama.half[0] + m.half[0] + .06), m.half[1] + .02);
          if (ubicar(m, [{ x, z, ry: l.ry, q: 0 }])) { mesitas++; encima('velador', m.x, m.z, l.ry); }
        }
        if (!simple) alfombra('alfD', l.x + n[0] * .45, l.z + n[1] * .45, l.ry);
        cuadrado('cuadroD', l);
        acentuar(l, S.acD);
      }
      let rop = R.m2 >= 10 ? nueva('ropero') : null;
      const guardarEn = it => it && ubicar(it, contra(it, (p, t, x, z) => esquina(p, t, it.half[0]) * 3 + lejosPuertas(x, z) * .5), { aire: .03 });
      if (!guardarEn(rop)) guardarEn(nueva('ropero2'));
      if (R.m2 > 12) guardarEn(nueva('comoda'));
      if (simple || R.m2 > 14) {
        const esc = nueva('desk');
        if (esc) { const q = ubicar(esc, contra(esc, (p, t, x, z, bajo) => (bajo ? 1 : 0) + lejosPuertas(x, z) * .4), { aire: .03 }); if (q) { const s = nueva('silla'), n = q.lugar.p.n, X = q.lugar.x + n[0] * (q.half[1] + .18), Z = q.lugar.z + n[1] * (q.half[1] + .18), g = q.lugar.ry + Math.PI, [a, b] = origen(s, X, Z, g); if (entra(s, a, b, g)) { s.x = a; s.z = b; s.ry = g; sumar(s); } else tirar(s); } }
      }
      if (R.m2 > 9) enEsquina('planta2');
      colgante('cenD', R.X, R.Z);
    }

    if (uso === 'comedor') { comedor(null); enEsquina('planta'); }
    if (uso === 'cocina' && R.m2 > 7) comedor(null);
    if (uso === 'balcon') { enEsquina('planta'); enEsquina('planta2'); enEsquina('chica'); }
    if (uso === 'pasillo') { const l = [...PAREDES].sort((a, b) => b.L - a.L)[0]; if (l && l.L > 1) cuadrado('cuadro', { p: l, t: (l.a + l.b) / 2 }); }
  }
  return fines;
}
