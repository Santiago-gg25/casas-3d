/* ---------- SOL: dónde está según ciudad, estación y hora, y por qué ventana entra ---------- */
export const CIUDADES = { 'Buenos Aires': [-34.6, -58.4], 'Córdoba': [-31.4, -64.2], 'Rosario': [-32.9, -60.7], 'Mendoza': [-32.9, -68.8], 'Salta': [-24.8, -65.4], 'Neuquén': [-39, -68.1], 'Ushuaia': [-54.8, -68.3], 'Montevideo': [-34.9, -56.2] };
export const RUMBOS = [['N', 'Norte'], ['NE', 'Noreste'], ['E', 'Este'], ['SE', 'Sudeste'], ['S', 'Sur'], ['SO', 'Sudoeste'], ['O', 'Oeste'], ['NO', 'Noroeste']];
export const DESDE = 5, HASTA = 22;
const G = Math.PI / 180;

// altura sobre el horizonte y rumbo (desde el norte, hacia el este). Hora de reloj, huso -3
export function posicion(ciudad, verano, hora) {
  const [lat, lon] = CIUDADES[ciudad] || CIUDADES['Buenos Aires'], f = lat * G, d = (verano ? -23.44 : 23.44) * G, H = (hora + (lon + 45) / 15 - 12) * 15 * G;
  const el = Math.asin(Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H));
  return { el, az: Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.cos(H) * Math.sin(f)) };
}

// en la casa: x es la derecha del plano y z es abajo. norte = rumbo al que apunta el "arriba" del plano
export function direccion({ el, az }, norte) {
  const a = az - norte * G;
  return [Math.cos(el) * Math.sin(a), Math.sin(el), -Math.cos(el) * Math.cos(a)];
}

export function crearSol(THREE, gl) {
  const N = 16, U = {
    uSolOn: { value: 0 }, uSolDir: { value: new THREE.Vector3(0, 1, 0) }, uSolCol: { value: new THREE.Color(0, 0, 0) }, uCielo: { value: new THREE.Color(1, 1, 1) },
    tSol: { value: null }, uSolM: { value: new THREE.Matrix4() }, uCaja: { value: Array.from({ length: N }, () => new THREE.Vector4()) }, uReb: { value: new Array(N).fill(0) }
  };
  const vestidos = new WeakSet(), cam = new THREE.OrthographicCamera(), ciego = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false });
  let rt = null, d = null, frente = 180, vanos = [], usado = false;
  const est = { on: false, verano: [9, 10, 11, 0, 1, 2].includes(new Date().getMonth()), hora: 15, norte: null, ciudad: 'Buenos Aires' };

  /* ----- la casa: ventanas al exterior y hacia dónde miran ----- */
  function casa(D) {
    d = D; vanos = d.AB.filter(a => a.ext && (a.tipo === 'ventana' || a.tipo === 'ventanal')).map(a => { const s = a.l[0] === -1 ? -1 : 1; return { R: Math.max(...a.l), nx: a.ax ? s : 0, nz: a.ax ? 0 : s, L: a.ax ? a.z1 - a.z0 : a.x1 - a.x0, alto: a.tipo === 'ventanal' ? 2.2 : 1.15 }; });
    // el frente es el lado con más vidrio
    const lados = {}; for (const v of vanos) { const k = Math.round(Math.atan2(v.nx, -v.nz) / G + 360) % 360; lados[k] = (lados[k] || 0) + v.L * v.alto; }
    frente = +(Object.entries(lados).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 180);
    d.R.slice(0, N).forEach((r, i) => U.uCaja.value[i].set((r.b[0] - d.ox) / d.ex - .08, (r.b[1] - d.oz) / d.ez - .08, (r.b[2] + 1 - d.ox) / d.ex + .08, (r.b[3] + 1 - d.oz) / d.ez + .08));
  }
  const rumbo = () => est.norte === null ? null : Math.round(((est.norte + frente) % 360) / 45) % 8;
  const orientar = i => { est.norte = (i * 45 - frente + 360) % 360; };

  /* ----- ¿a qué horas entra? rayos desde el piso hacia el sol, sobre la grilla del plano ----- */
  let memo = {};
  function horas() {
    const clave = [est.norte, est.ciudad, est.verano].join(); if (memo.d === d && memo.clave === clave) return memo.L;
    const { G: M, NX, NZ, c, ALT } = d, puntos = []; for (let j = 2; j < NZ; j += 5) for (let i = 2; i < NX; i += 5) if (M[j * NX + i] === 2) puntos.push([(i + .5) * c, (j + .5) * c]);
    const L = [];
    for (let h = DESDE; h <= HASTA; h += .25) {
      const [x, y, z] = direccion(posicion(est.ciudad, est.verano, h), est.norte || 0), m = Math.hypot(x, z), sube = y / (m || 1); let n = 0;
      if (y > .03) for (const [px, pz] of puntos) for (let t = c / 2; t * sube < ALT; t += c / 2) {
        const i = Math.floor((px + x / m * t) / c), j = Math.floor((pz + z / m * t) / c); if (i < 0 || j < 0 || i >= NX || j >= NZ) break;
        const g = M[j * NX + i], Y = t * sube; if (g === 2 || (g === 4 && Y < 2.05)) continue;
        if ((g === 3 && Y > .95 && Y < 2.1) || (g === 6 && Y > .05 && Y < 2.2)) n++; break;
      }
      L.push([h, n > puntos.length * .004]);
    }
    memo = { d, clave, L }; return L;
  }

  /* ----- luz de la hora elegida. Devuelve si ya es de noche ----- */
  function calcular() {
    if (!est.on || est.norte === null) { U.uSolOn.value = 0; U.uCielo.value.setRGB(1, 1, 1); U.uReb.value.fill(0); return false; }
    const p = posicion(est.ciudad, est.verano, est.hora), alto = p.el / G, dir = direccion(p, est.norte || 0), k = THREE.MathUtils.smoothstep;
    if (alto < -4) { U.uSolOn.value = 0; U.uCielo.value.setRGB(1, 1, 1); U.uReb.value.fill(0); return true; }
    U.uSolDir.value.set(...dir); U.uSolOn.value = alto > 0 ? 1 : 0;
    const dia = k(alto, 0, 28), fuerza = k(alto, 0, 9);
    U.uSolCol.value.setRGB(1, .55 + .37 * dia, .24 + .56 * dia).multiplyScalar(1.25 * fuerza);
    // el cielo: azulado y flojo en la penumbra, cálido con el sol bajo, neutro arriba
    const luz = .42 + .5 * k(alto, -4, 40), baja = alto > 0 ? 1 - dia : 0, penumbra = 1 - k(alto, -4, 4);
    U.uCielo.value.setRGB(luz * (1 + .1 * baja - .2 * penumbra), luz * (1 - .04 * baja - .1 * penumbra), luz * (1 - .18 * baja + .08 * penumbra));
    // un ambiente con ventanas de cara al sol queda más claro entero, no solo donde pega
    d.R.slice(0, N).forEach((r, i) => { const s = vanos.filter(v => v.R === r.id).reduce((q, v) => q + Math.max(0, v.nx * dir[0] + v.nz * dir[2]) * v.L * v.alto, 0); U.uReb.value[i] = fuerza * Math.min(.45, 1.8 * s / r.m2); });
    return false;
  }

  /* ----- sombras: la casa vista desde el sol ----- */
  const noTapa = o => { if (o.userData.noSol) return true; const m = Array.isArray(o.material) ? o.material[0] : o.material; return !!m && (m.transparent || m.isShaderMaterial); };
  function mapa(sc) {
    if (!U.uSolOn.value) return;
    rt ||= new THREE.WebGLRenderTarget(2048, 2048, { depthTexture: new THREE.DepthTexture(2048, 2048, THREE.UnsignedIntType) });
    const centro = new THREE.Vector3(d.ancho / 2, d.ALT / 2, d.fondo / 2), v = new THREE.Vector3();
    cam.position.copy(centro).addScaledVector(U.uSolDir.value, 40); cam.up.set(0, Math.abs(U.uSolDir.value.y) > .99 ? 0 : 1, Math.abs(U.uSolDir.value.y) > .99 ? 1 : 0); cam.lookAt(centro); cam.updateMatrixWorld();
    const inv = cam.matrixWorld.clone().invert(); let x = 0, y = 0;
    for (const a of [0, d.ancho]) for (const b of [0, d.ALT]) for (const c of [0, d.fondo]) { v.set(a, b, c).applyMatrix4(inv); x = Math.max(x, Math.abs(v.x)); y = Math.max(y, Math.abs(v.y)); }
    Object.assign(cam, { left: -x - .1, right: x + .1, top: y + .1, bottom: -y - .1, near: 1, far: 80 }); cam.updateProjectionMatrix();
    const ocultos = []; sc.traverse(o => { if (o.visible && (o.isMesh || o.isGroup) && noTapa(o)) { o.visible = false; ocultos.push(o); } });
    const fondo = sc.background; sc.background = null; sc.overrideMaterial = ciego; gl.setRenderTarget(rt); gl.clear(); gl.render(sc, cam); gl.setRenderTarget(null); sc.overrideMaterial = null; sc.background = fondo; ocultos.forEach(o => o.visible = true);
    U.tSol.value = rt.depthTexture; U.uSolM.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  }

  /* ----- agregarle el sol a cada material de la escena ----- */
  function sumar(m) {
    if (vestidos.has(m) || !(m.isMeshBasicMaterial || m.isMeshStandardMaterial) || !m.depthTest) return;
    vestidos.add(m); const antes = m.onBeforeCompile, clave = m.customProgramCacheKey.call(m);
    m.customProgramCacheKey = () => clave + '|sol';
    m.onBeforeCompile = (s, r) => {
      antes.call(m, s, r); Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSolW; varying vec3 vSolN;').replace('#include <project_vertex>', '#include <project_vertex>\nvSolW = (modelMatrix * vec4(transformed, 1.)).xyz; vSolN = mat3(modelMatrix) * normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vSolW; varying vec3 vSolN; uniform float uSolOn, uReb[${N}]; uniform vec3 uSolDir, uSolCol, uCielo; uniform highp sampler2D tSol; uniform mat4 uSolM; uniform vec4 uCaja[${N}];`)
        .replace('#include <map_fragment>', '#include <map_fragment>\nvec3 solAlb = diffuseColor.rgb;')
        .replace('#include <opaque_fragment>', `{
  float reb = 0.;
  for (int i = 0; i < ${N}; i++) if (vSolW.x > uCaja[i].x && vSolW.z > uCaja[i].y && vSolW.x < uCaja[i].z && vSolW.z < uCaja[i].w) reb = max(reb, uReb[i]);
  outgoingLight *= uCielo * (1. + reb);
  if (uSolOn > .5) {
    vec3 n = normalize(vSolN); if (!gl_FrontFacing) n = -n;
    float k = dot(n, uSolDir);
    if (k > 0.) {
      vec4 q = uSolM * vec4(vSolW + n * .02, 1.); vec3 p = q.xyz / q.w * .5 + .5; float v = 0.;
      for (int a = 0; a < 2; a++) for (int b = 0; b < 2; b++) v += step(p.z - .0004, texture2D(tSol, p.xy + (vec2(a, b) - .5) * .0009).r);
      outgoingLight += solAlb * uSolCol * (v * .25) * (.3 + .7 * k);
    }
  }
}
#include <opaque_fragment>`);
    };
    m.needsUpdate = true;
  }
  function vestir(sc) {
    usado ||= est.on; if (!usado) return;
    sc.traverse(o => { if (o.isMesh && !o.userData.noSol) for (const m of [].concat(o.material)) sumar(m); });
  }

  return { est, casa, calcular, mapa, vestir, horas, rumbo, orientar, cielo: U.uCielo.value, get sinVentanas() { return !vanos.length; }, get frente() { return frente; } };
}
