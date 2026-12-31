// Engelli yerde yol: kareli haritada genişlik öncelikli arama, sonra arası açık noktalar birleştirilir (Kenan Abi'nin takibi, ic3b.js). Test: yol3b.test.js
export function haritaKur(engel, x0, z0, x1, z1, a = .25){   // engel(x, z): orada durulmaz
  const n = Math.floor((x1 - x0) / a) + 1, m = Math.floor((z1 - z0) / a) + 1, dolu = new Uint8Array(n * m);
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) dolu[j * n + i] = engel(x0 + i * a, z0 + j * a) ? 1 : 0;
  return {engel, x0, z0, a, n, m, dolu};
}
const acik = (h, [ax, az], [bx, bz]) => { const s = Math.ceil(Math.hypot(bx - ax, bz - az) / .08); for (let i = 1; i <= s; i++) if (h.engel(ax + (bx - ax) * i / s, az + (bz - az) * i / s)) return false; return true; };
// Hedefe, oraya varılamıyorsa hedefe en yakın varılan yere giden dönüş noktaları (başlangıç yazılmaz)
export function yolBul(h, bas, son){
  const {x0, z0, a, n, m, dolu} = h, yer = c => [x0 + c % n * a, z0 + Math.floor(c / n) * a]; let ilk = -1, en = Infinity;
  for (let c = 0; c < dolu.length; c++) if (!dolu[c]) { const [x, z] = yer(c), d = Math.hypot(x - bas[0], z - bas[1]); if (d < en) { en = d; ilk = c; } }
  if (ilk < 0) return [];
  const once = new Int32Array(dolu.length).fill(-1), sira = [ilk]; once[ilk] = ilk; let iyi = ilk; en = Infinity;
  for (let q = 0; q < sira.length; q++) {
    const c = sira[q], i = c % n, j = Math.floor(c / n), [x, z] = yer(c), d = Math.hypot(x - son[0], z - son[1]); if (d < en - 1e-9) { en = d; iyi = c; if (d < a * .71) break; }
    for (const [p, r] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const u = i + p, v = j + r, y = v * n + u; if (u < 0 || v < 0 || u >= n || v >= m || dolu[y] || once[y] >= 0 || p && r && (dolu[j * n + u] || dolu[v * n + i])) continue;
      once[y] = c; sira.push(y);
    }
  }
  const iz = []; for (let c = iyi; ; c = once[c]) { iz.unshift(yer(c)); if (c === ilk) break; }
  if (!h.engel(...son) && acik(h, iz.at(-1), son)) iz.push(son);
  const yol = []; let su = bas, i = 0; while (i < iz.length) { let k = iz.length - 1; while (k > i && !acik(h, su, iz[k])) k--; yol.push(su = iz[k]); i = k + 1; }
  return yol;
}
