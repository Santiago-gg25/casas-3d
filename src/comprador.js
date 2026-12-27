/* ---------- COMPRADOR: abre una casa ya corregida, solo para recorrerla y amueblarla ---------- */
import { $, aviso, cargar } from './comun.js';
import { ambientes } from './plano/lector.js';
import { armar3D } from './plano/escena.js';
import { iniciar3D } from './casa/visor.js';
import { leerCasa } from './archivo.js';

// lo que arma el comprador queda en su teléfono; si el navegador no deja, la casa anda igual
function recuerdoDe(nombre) {
  const clave = 'casa3d:' + nombre;
  return {
    leer() { try { return JSON.parse(localStorage.getItem(clave)); } catch (_) { return null; } },
    escribir(q) { try { localStorage.setItem(clave, JSON.stringify(q)); } catch (_) { } }
  };
}

async function entrar() {
  const nombre = new URLSearchParams(location.search).get('casa') || '';
  cargar('Abriendo la casa', .03);
  try {
    // solo nombres simples: el enlace no puede pedir otros archivos
    if (!/^[a-z0-9-]+$/.test(nombre)) throw new Error('sin casa');
    const res = await fetch(`casas/${nombre}.json`); if (!res.ok) throw new Error('sin casa');
    const { p, esc, noms, titulo, sol, luz } = leerCasa(await res.json()), am = ambientes(p, p.A, Math.sqrt(esc.x * esc.z));
    const rotulo = r => noms.find(n => am.L[(n.y | 0) * p.W + (n.x | 0)] === r.id)?.n || '';
    document.title = titulo; $('titulo').textContent = titulo;
    const visor = await iniciar3D($('c3'), recuerdoDe(nombre)), d = await armar3D(p, esc, rotulo, v => $('av').style.transform = `scaleX(${v})`, luz);
    $('tres').hidden = false; visor.mostrar(d, sol); cargar();
    if (location.hash === '#prueba') window.T = { d3: visor, get mb() { return visor.muebles; } };
  } catch (e) {
    console.error(e); cargar();
    aviso(e.message === 'sin casa' ? 'Este enlace no lleva a ninguna casa. Pedile uno nuevo a la inmobiliaria.' : /webgl|context/i.test(e.message) ? 'Este navegador no puede mostrar el 3D' : 'No se pudo abrir la casa. Revisá la conexión y probá de nuevo.', 0);
  }
}
entrar();
