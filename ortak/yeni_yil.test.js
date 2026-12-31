// node --test ortak/  — yeni yıl geri sayımı ve müziği kime, hangi gün açık; ezginin ölçüleri.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const O = {Batı: {kar: 'ogr_batikan'}, Hoca: {kar: 'ogr_nihan'}}, ctx = vm.createContext({ogretmen: ad => O[ad]});
['karakter.js', 'yeni_yil.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), ctx));
const {geriSayimVar: S, yeniYilMuzikVar: M, ezgiCoz, JINGLE} = vm.runInContext('({geriSayimVar, yeniYilMuzikVar, ezgiCoz, JINGLE})', ctx), gun = (y, a, g, s = 12) => new Date(y, a - 1, g, s).getTime();

test('geri sayım öğrenciye yalnız 31 Aralık ve 1 Ocak; Batıkan Öğretmene şimdiden, 4 Ocakta herkese kapalı', () => {
  const l = [gun(2026, 12, 30, 23), gun(2026, 12, 31, 0), gun(2026, 12, 31, 23), gun(2027, 1, 1, 23), gun(2027, 1, 2, 0), gun(2027, 1, 4, 0)];
  assert.deepStrictEqual(l.map(t => S('Ada', t)), [false, true, true, true, false, false]);
  assert.deepStrictEqual(l.map(t => S('Hoca', t)), [false, true, true, true, false, false]);
  assert.deepStrictEqual(l.map(t => S('Batı', t)), [true, true, true, true, true, false]);
});
test('müzik 31 Aralık gün boyu öğrenciye ve öğretmene; Batıkan Öğretmene şimdiden, 4 Ocakta kapalı', () => {
  const l = [gun(2026, 12, 30), gun(2026, 12, 31, 0), gun(2026, 12, 31, 23), gun(2027, 1, 1, 0), gun(2027, 1, 4, 0)];
  assert.deepStrictEqual(l.map(t => M('Ada', t)), [false, true, true, false, false]);
  assert.deepStrictEqual(l.map(t => M('Hoca', t)), [false, true, true, false, false]);
  assert.deepStrictEqual(l.map(t => M('Batı', t)), [true, true, true, true, false]);
});
test('ezgi: her ölçü 4 vuruş, her ölçünün akoru var, sesler duyulur aralıkta', () => {
  const o = JINGLE.ezgi.split('|'); assert.strictEqual(o.length, 32); assert.strictEqual(JINGLE.akor.split(/\s+/).length, 32);
  o.forEach((x, i) => assert.strictEqual(x.trim().split(/\s+/).reduce((t, n) => t + +n.split(':')[1], 0), 4, (i + 1) + '. ölçü'));
  const {olay, sure} = ezgiCoz(JINGLE); assert.ok(Math.abs(sure - 32 * 4 * 60 / 168) < 1e-9);
  olay.forEach(e => { assert.ok(e.t >= 0 && e.t < sure); if (e.tur !== 'cin') assert.ok(e.f > 120 && e.f < 1400, e.tur + e.f); });
});
