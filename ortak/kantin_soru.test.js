// node --test ortak/  — Aydın Abi'nin soruları ve günlük hak.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const kur = (ek = {}) => { const ctx = vm.createContext(ek); ['karakter.js', 'kantin_soru.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), ctx)); return ctx; };
const al = (ctx, ad) => vm.runInContext(ad, ctx);

test('kantinSoru: 5 ve 6. sınıfta her soruda 4 farklı doğal sayı, biri doğru; metin temiz', () => {
  const soru = al(kur(), 'kantinSoru');
  [5, 6].forEach(sinif => { const kalip = new Set();
    for (let i = 0; i < 3000; i++) {
      const q = soru(sinif); kalip.add(q.metin.replace(/[\d,]+/g, '#').slice(0, 24));
      assert.ok(!/[<>"`&]|undefined|NaN|\d\.\d/.test(q.metin), q.metin);
      assert.ok(q.secenek.includes(q.cevap) && new Set(q.secenek).size === 4 && q.secenek.every(v => Number.isInteger(v) && v > 0), q.metin + ' ' + q.secenek);
    }
    assert.ok(kalip.size >= 7, [...kalip].join('\n')); });
});

test('paket sorusunun cevabı iki sayının en küçük ortak katı', () => {
  al(kur(), 'KANTIN_PAKET').forEach(([a, b, k]) => { const x = parseInt(a), y = parseInt(b); let e = x; while (e % y) e += x; assert.strictEqual(k, e, a + b); });
});

test('kantinciSor: çözmeyen hakkını yitirmez, doğru cevap günde bir kez jeton verir, yanlış da hakkı bitirir', async () => {
  const pen = [], odul = []; let sec;
  const ctx = kur({dolap: [], oyuncu: 'Ada', ogretmen: ad => ad === 'Hoca', sesJeton(){}, sesYanlis(){}, bahceOdul: n => odul.push(n), dolapYaz: r => ctx.dolap.push({name: ctx.oyuncu, ...r}), pencere: async o => { pen.push(o.baslik); return sec(o); }});
  const sor = al(ctx, 'kantinciSor'), J = al(ctx, 'KANTIN_JETON'), sayilar = o => o.dugmeler.map(d => d.deger).filter(v => typeof v === 'number');
  let q; vm.runInContext('{ const asil = kantinSoru; kantinSoru = (...a) => sonSoru(asil(...a)); }', Object.assign(ctx, {sonSoru: x => q = x}));
  sec = () => null; await sor(5); assert.strictEqual(ctx.dolap.length, 0); assert.strictEqual(pen.length, 1);
  sec = o => sayilar(o).length ? q.cevap : true; await sor(5);
  assert.deepStrictEqual(odul, [J]); assert.strictEqual(ctx.dolap[0].miktar, J); assert.strictEqual(pen.length, 3);
  await sor(5); assert.strictEqual(pen.length, 3); assert.deepStrictEqual(odul, [J]);   // aynı gün bir daha sormaz
  ctx.oyuncu = 'Can'; sec = o => sayilar(o).find(v => v !== q.cevap) ?? true; await sor(6);
  assert.strictEqual(ctx.dolap[1].miktar, 0); assert.strictEqual(odul.length, 1); const n = pen.length; await sor(6); assert.strictEqual(pen.length, n);
  ctx.oyuncu = 'Hoca'; sec = o => sayilar(o).length ? q.cevap : true; await sor(6); assert.strictEqual(odul.length, 1); assert.strictEqual(ctx.dolap[2].miktar, 0);
});
