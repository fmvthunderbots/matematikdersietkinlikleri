const test = require('node:test'), assert = require('node:assert');
// Cihaz benzetimi: ms(oran) o çözünürlükte bir karenin süresi; sn saniye oynatır, dönen işaretleri toplar
const oyna = (h, ms, sn) => { const s = new Set(); for (let t = 0; t < sn * 1000;) { const f = ms(h.oran); t += f; const k = h.kare(f); if (k) s.add(k); } return s; };

test('hız ayarı', async t => {
  const { hizAyari } = await import('./hiz3b.js');
  await t.test('hızlı cihaz ve 30 karelik pil tasarrufu: görüntü hiç bozulmaz', () => {
    for (const f of [16.7, 33.4]) { const h = hizAyari(1.5); assert.strictEqual(oyna(h, () => f, 120).size, 0); assert.strictEqual(h.oran, 1.5); }
  });
  await t.test('ekran kartı yavaş: çözünürlük düşer, 3B sürer', () => {
    const h = hizAyari(1), s = oyna(h, o => 14 + 60 * o * o, 60); assert.ok(h.oran >= .6 && h.oran < .8, String(h.oran)); assert.ok(!s.has('birak'));
  });
  await t.test('işlemci yavaş: çözünürlük işe yaramaz, geri açılır; 3B sürer', () => {
    const h = hizAyari(1), s = oyna(h, () => 90, 120); assert.strictEqual(h.oran, 1); assert.deepStrictEqual([...s], ['yavas']);
  });
  await t.test('geçici yavaşlık bitince çözünürlük geri gelir', () => {
    const h = hizAyari(1.5); oyna(h, o => 10 + 40 * o * o, 40); assert.ok(h.oran < 1.2); oyna(h, () => 16.7, 90); assert.strictEqual(h.oran, 1.5);
  });
  await t.test('yükseltince yavaşlayan cihaz iki ayar arasında gidip gelmez', () => {
    const h = hizAyari(1), ms = o => o > .8 ? 45 : 16.7; oyna(h, ms, 60); let n = 0, son = h.oran; oyna(h, o => { if (o !== son) { n++; son = o; } return ms(o); }, 120); assert.ok(n <= 1, String(n)); assert.ok(h.oran <= .8);
  });
  await t.test('pencere arkadayken tarayıcı az kare ister: bilgisayar yavaş değildir, 3B ve çözünürlük durur', () => {
    const h = hizAyari(1.5, () => 7); assert.strictEqual(oyna(h, () => 360, 120).size, 0); assert.strictEqual(h.oran, 1.5);
    assert.ok(oyna(hizAyari(1, () => 190), () => 200, 60).has('birak'));   // gerçekten yavaşsa yine 2B
  });
  await t.test('takılma ve sekme değişimi sayılmaz; saniyede 5 kare ise 2B açılır', () => {
    const h = hizAyari(1); let i = 0; assert.strictEqual(oyna(h, () => ++i % 5 ? 16.7 : 400, 60).size, 0); assert.strictEqual(h.oran, 1);
    assert.ok(oyna(hizAyari(1), () => 200, 60).has('birak'));
  });
});
