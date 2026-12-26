// ayudas que usan el editor, el visor y la vista del comprador
export const $ = i => document.getElementById(i), E = (t, c, x, f) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; if (f) e.onclick = f; return e; }, kk = (v, a, b) => Math.max(a, Math.min(b, v)), num = (v, d = 1) => v.toFixed(d).replace('.', ',');
let av = 0; export const aviso = (t, ms = 4500) => { const a = $('aviso'); a.textContent = t; a.hidden = !t; clearTimeout(av); if (t && ms) av = setTimeout(() => a.hidden = true, ms); };
export function cargar(t, v = 0) { $('carga').hidden = !t; if (t) { $('carga').firstChild.textContent = t; $('av').style.transform = `scaleX(${v})`; } }
