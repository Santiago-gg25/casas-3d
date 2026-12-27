/* ---------- ARCHIVO DE CASA: lo que se corrigió, para que el comprador abra la casa ya lista ---------- */
// Las paredes van comprimidas como largos de tramos, empezando por piso: 0 0 0 1 1 0 → [3, 2, 1]
const comprimir = M => { const L = []; let v = 0, n = 0; for (let i = 0; i < M.length; i++) { if (M[i] === v) n++; else { L.push(n); v = M[i]; n = 1; } } L.push(n); return L; };
const abrirTramos = (L, total) => { const M = new Uint8Array(total); let i = 0; L.forEach((n, k) => { if (k & 1) M.fill(1, i, i + n); i += n; }); return M; };

export const nombreDeArchivo = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\.[a-z]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'casa';

export function escribirCasa(p, esc, noms, titulo, sol, luz) {
  const { W, H, e, tw, bb } = p, A = p.A.map(({ id, r, ax, tipo, h }) => ({ id, r, ax, tipo, h }));
  return JSON.stringify({ v: 1, titulo, W, H, e, tw, bb, esc, noms, A, M: comprimir(p.M), ...(sol ? { sol } : {}), ...(luz ? { luz } : {}) });
}

export function leerCasa(c) {
  if (c.v !== 1) throw new Error('Este archivo de casa es de otra versión');
  return { p: { W: c.W, H: c.H, e: c.e, tw: c.tw, bb: c.bb, A: c.A, M: abrirTramos(c.M, c.W * c.H) }, esc: c.esc, noms: c.noms, titulo: c.titulo, sol: c.sol, luz: c.luz };
}
