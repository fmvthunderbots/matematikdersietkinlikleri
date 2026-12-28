// node --test ortak/  — kelime seçerek kurulan cümleler: her birleşim düzgün, kod iki yönde aynı, yabancı sayı söz üretmez.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = vm.createContext({}); vm.runInContext(fs.readFileSync(path.join(__dirname, 'bahce_soz.js'), 'utf8'), ctx);
const {SOZ_KALIP, SOZ_NE, SOZ_ZAMAN, SOZ_KELIME, SOZ_EYLEM, sozKur, sozKod, sozCoz, sozOner} = vm.runInContext('({SOZ_KALIP, SOZ_NE, SOZ_ZAMAN, SOZ_KELIME, SOZ_EYLEM, sozKur, sozKod, sozCoz, sozOner})', ctx);
const KART = Object.values(SOZ_KELIME).flat().map(k => k[0]), hepsi = [];
SOZ_KALIP.forEach((_, t) => { for (let n = -1; n < SOZ_NE.length; n++) for (let z = -1; z < SOZ_ZAMAN.length; z++) { const y = sozKur(t, n, z); if (y) hepsi.push([t, n, z, y]); } });

test('her cümle düzgün yazılmış: büyük harfle başlar, noktalı biter, boşluğu ve yer tutucusu kalmaz, balona sığar', () => {
  assert.ok(hepsi.length > 500);
  hepsi.forEach(([, , , y]) => { assert.match(y, /^[A-ZÇĞİÖŞÜ][^{}]*[.!?]$/, y); assert.ok(!/ {2}|undefined|null| [.!?]/.test(y) && y.length <= 72, y); });
});
test('her kalıp en az bir cümle verir ve yalnız var olan kartları kullanır', () => {
  SOZ_KALIP.forEach(([k, kel], t) => { assert.ok(hepsi.some(h => h[0] === t), k); kel.split(' ').forEach(e => assert.ok(KART.includes(e), e)); });
  assert.strictEqual(new Set(KART).size, KART.length); SOZ_NE.forEach(n => assert.strictEqual(SOZ_EYLEM[n[4]].length, 7));
});
test('kod gidip gelince aynı cümle; kural sınırının (100000) altında; yabancı sayı boş', () => {
  const g = new Set(); hepsi.forEach(([t, n, z, y]) => { const k = sozKod(t, n, z); assert.ok(k >= 100 && k < 100000 && !g.has(k)); g.add(k); assert.strictEqual(sozCoz(k), y); });
  [-1, 5, 30, 99, 1.5, 99999, NaN, '100', null].forEach(k => assert.strictEqual(sozCoz(k), ''));
});
test('her kart ve her iki kartın birleşimi cümle önerir; seçilen etkinlik cümlede geçer', () => {
  KART.forEach(a => { assert.ok(sozOner([a]).length || SOZ_ZAMAN.some(z => z[0] === a), a); KART.forEach(b => assert.ok(sozOner([a, b]).length, a + '+' + b)); });
  assert.strictEqual(sozOner(['biz', 'oyna', 'kartopu', 'yarin'])[0].yazi, 'Yarın kar topu oynayalım!');
  assert.strictEqual(sozOner(['ben', 'ogret', 'paten'])[0].yazi, 'Bana buz pateni yapmayı öğretir misin?');
  assert.ok(sozOner(['sen', 'yardim']).every(o => /ardım/.test(o.yazi)));
  SOZ_NE.forEach(n => assert.ok(sozOner(['biz', n[0]]).every(o => o.yazi.toLocaleLowerCase('tr').includes(n[3].slice(0, 5)) || o.yazi.includes(n[5].slice(0, 5))), n[0]));
});
