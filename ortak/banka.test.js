// node --test ortak/  — Jeton Bankası: hangi gönderim sayılır, kimin hesabı ne kadar değişir.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = vm.createContext({hoca: a => a === 'HOCA', bahceKim: a => a.toLocaleUpperCase('tr-TR'), bankaKayit: () => ctx.kayit, kayit: [], oyuncu: 'Ada'});
vm.runInContext(fs.readFileSync(path.join(__dirname, 'banka.js'), 'utf8'), ctx);
const {jetonGonderimler, jetonFark, bankaHak, GONDER_GUN} = vm.runInContext('({jetonGonderimler, jetonFark, bankaHak, GONDER_GUN})', ctx);
const T = new Date(2027, 0, 5, 12).getTime(), g = (name, kime, miktar, ts = T) => ({name, islem: 'gonder', kime, miktar, ts});

test('gönderenden düşen, alana gelen jetona eşit; ad yazımı fark etmez', () => {
  ctx.kayit = [g('Ada', 'Can', 50), g('CAN', 'ada', 20, T + 1), {name: 'Ada', islem: 'yatir', miktar: 999, ts: T}];
  assert.deepEqual({...jetonFark('Ada')}, {gelen: 20, giden: 50}); assert.deepEqual({...jetonFark('can')}, {gelen: 50, giden: 20}); assert.deepEqual({...jetonFark('Ece')}, {gelen: 0, giden: 0});
});

test('bozuk kayıt sayılmaz: eksi, kesirli, sıfır, yazı, kendine giden, alıcısız', () => {
  assert.equal(jetonGonderimler([g('Ada', 'Can', -50), g('Ada', 'Can', 1.5), g('Ada', 'Can', 0), g('Ada', 'Can', '50'), g('Ada', 'Ada', 50), g('Ada', '', 50), g('', 'Can', 50), null]).length, 0);
});

test('günlük sınır: aşan kayıt sayılmaz, ertesi gün yeniden başlar; öğretmende alan kişi başına', () => {
  const l = [g('Ada', 'Can', GONDER_GUN - 100), g('Ada', 'Ece', 200, T + 1), g('Ada', 'Ece', 100, T + 2), g('Ada', 'Can', 1, T + 3), g('Ada', 'Can', 60, T + 864e5)];
  assert.deepEqual(Array.from(jetonGonderimler(l), r => r.miktar), [GONDER_GUN - 100, 100, 60]);
  assert.equal(jetonGonderimler([g('Ada', 'Can', 1e9)]).length, 0);
  assert.equal(jetonGonderimler([g('HOCA', 'Ada', GONDER_GUN), g('HOCA', 'Can', GONDER_GUN), g('HOCA', 'Can', 1)], x => x, ctx.hoca).length, 2);
});

test('bankaHak: bugün gönderilen düşer, dünkü düşmez', () => {
  ctx.kayit = [g('Ada', 'Can', 120, Date.now() - 1), g('Ada', 'Can', 300, Date.now() - 2 * 864e5)];
  assert.equal(bankaHak('Ece'), GONDER_GUN - 120);
});
