// node --test ortak/okul_ici.test.js  — Hakan Öğretmen'in konuşması: her durağa ulaşılır, her yol biter; içerideki yerin çevrimiçi yazılışı.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = vm.createContext({console});
vm.runInContext(fs.readFileSync(path.join(__dirname, 'okul_ici.js'), 'utf8'), ctx);
const {S, A, K, yaz, oku} = vm.runInContext('({S: HAKAN_SOZ, A: OI_ACILIS, K: OI_KAGIT, yaz: oiYerYaz, oku: oiYerOku})', ctx);

test('konuşma: hedefler var, her durağa ulaşılır, döngü yok, her yol en çok 6 adımda biter', () => {
  const gorulen = new Set(); let yol = 0;
  const gez = (ad, iz) => {
    const d = S[ad]; assert.ok(d, `olmayan durak: ${iz.at(-1)} -> ${ad}`); assert.ok(!iz.includes(ad), 'döngü: ' + [...iz, ad].join(' > ')); assert.ok(iz.length < 7, 'çok uzun: ' + iz.join(' > ')); gorulen.add(ad);
    if (d.cevap) { assert.ok(!d.kagit && !d.veda, ad + ': kâğıt yalnız son durakta'); d.cevap.forEach(([, git]) => gez(git, [...iz, ad])); } else yol++;
  };
  A.forEach(a => gez(a, []));
  assert.deepStrictEqual(Object.keys(S).filter(k => !gorulen.has(k)), [], 'ulaşılmayan durak'); assert.ok(yol >= 60, 'yol sayısı ' + yol);
});
test('konuşma: sözler kısa, cevaplar farklı, kâğıt türleri var, MEB sözleri yok', () => {
  for (const [ad, d] of Object.entries(S)) {
    assert.ok(d.soz.length <= 150, `${ad}: uzun söz (${d.soz.length})`);
    if (d.cevap) { const l = d.cevap.map(c => c[0]); assert.ok(l.length <= 6 && new Set(l).size === l.length, ad); l.forEach(y => assert.ok(y.length <= 45, `${ad}: uzun cevap: ${y}`)); }
    if (d.kagit) { assert.ok(K[d.kagit[0]], ad + ': kâğıt türü'); assert.ok(d.kagit[1].length <= 60, ad + ': kâğıt yazısı uzun'); if (d.kagit[0] === 'revir') assert.ok(d.not, ad + ': revir uyarısı'); }
    assert.ok(!/yılbaşı|noel/i.test(JSON.stringify(d)), ad);
  }
  for (const t of Object.keys(K)) assert.ok(Object.values(S).some(d => d.kagit && d.kagit[0] === t), 'verilmeyen kâğıt: ' + t);
});
test('içerideki yer: yazılıp okunur, bahçedeki yerle karışmaz, eski sayfada okulun kapısına düşer', () => {
  for (const [x, z] of [[0, -2], [-6, 2.6], [11.4, -10], [7.8, -7.15], [-5, -30]]) {
    const [a, b] = yaz(x, z), g = oku(a, b); assert.ok(g && Math.abs(g[0] - x) <= .051 && Math.abs(g[1] - z) <= .09, `${x},${z} -> ${g}`);
    const p = Math.round(a * 1e7) % 10000 / 9999 * 64 - 32, q = Math.round(b * 1e7) % 10000 / 9999 * 40; assert.ok(p > -9.1 && p < -7.4 && q < .9, `kapı dışında: ${p}, ${q}`);   // bahce3b.js oku3B
  }
  [[.5, .21], [.5, .15], [.42, .53], [.5003750, .2100275], [.4871234, .1501234]].forEach(([x, y]) => assert.strictEqual(oku(x, y), null));
});
