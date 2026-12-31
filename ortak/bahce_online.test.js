// node --test ortak/bahce_online.test.js  — çevrimiçi bahçe: öğretmen bütün şubelerinin odasındadır (girişte sınıf sorulmaz), öğrenci yalnız kendi şubesinde.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
function kur(oyuncu){
  const oda = {}, dinle = {}, ref = p => ({child: k => ref(p + '/' + k), once: (o, f) => f({val: () => 0}), on: (o, f) => { (dinle[p] = dinle[p] || {})[o] = f; }, off: () => { delete dinle[p]; }, onDisconnect: () => ({remove: async () => {}, cancel: async () => {}}),
    set: async v => { oda[p] = v; }, update: async v => { Object.assign(oda[p], v); }, remove: async () => { delete oda[p]; }});
  const SUBE = {A: '5-D', B: '5-E', C: '5-A'}, og = {siniflar: ['5-D', '5-E'], etiket: 'Öğretmen'};
  const ctx = vm.createContext({console, performance, oyuncu, db: {ref}, firebase: {database: {ServerValue: {TIMESTAMP: 1}}}, bildir(){}, bahceKim: a => a, ogretmen: a => a === 'Hoca' ? og : null, bahceSube: a => SUBE[a] || '', ogrSubeleri: () => og.siniflar, sohbetCoz: k => 'söz ' + k, sohbetKod: l => l.join(), sayiBoy: () => 0});
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'bahce_online.js'), 'utf8'), ctx);
  return {oda, dinle, js: k => vm.runInContext(k, ctx), gel: (sube, ad) => dinle['bahce_online/' + sube].child_added({key: ad, val: () => ({ad, x: .5, y: .5, ts: Date.now()})})};
}
test('öğretmen bütün şubelerine bağlanır, hepsinin öğrencisini görür, sözünü hepsine söyler, çıkınca hepsinden silinir', () => {
  const o = kur('Hoca'); o.js('onBaglan(onSubeler()); onYaz({P: {x: 1, y: 1}, W: 2, H: 2})');
  assert.deepStrictEqual(Object.keys(o.oda), ['bahce_online/5-D/Hoca', 'bahce_online/5-E/Hoca']);
  o.gel('5-D', 'A'); o.gel('5-E', 'B'); o.gel('5-E', 'C'); assert.strictEqual(o.js('[...ON.uzak.keys()].join()'), 'A,B');   // C başka şubeden
  assert.strictEqual(o.js('onGecmis = () => {}; onSoyle([1, 2])'), true); assert.ok(Object.values(o.oda).every(v => v.k === '1,2'));
  o.js('onBirak()'); assert.deepStrictEqual([Object.keys(o.oda), Object.keys(o.dinle), o.js('ON.uzak.size')], [[], [], 0]);
});
test('öğrenci yalnız kendi şubesinin odasında; şubesi bilinmeyen hiçbirinde', () => {
  const o = kur('A'); o.js('onBaglan(onSubeler()); onYaz({P: {x: 1, y: 1}, W: 2, H: 2})'); assert.deepStrictEqual(Object.keys(o.oda), ['bahce_online/5-D/A']);
  o.gel('5-D', 'B'); o.gel('5-D', 'Hoca'); assert.strictEqual(o.js('[...ON.uzak.keys()].join()'), 'Hoca'); assert.strictEqual(kur('X').js('onSubeler().length'), 0);
});
test('sayı sınırı: beş dakikada en çok 7 basamak', () => {
  const o = kur('A'); o.js('onGecmis = () => {}; onBaglan(onSubeler()); sayiBoy = l => l[0]; var soy = n => { ON.sozSon = 0; return onSoyle([n]); }');
  assert.deepStrictEqual([o.js('soy(4)'), o.js('soy(3)'), typeof o.js('soy(1)'), o.js('soy(0)')], [true, true, 'string', true]);
  assert.strictEqual(o.js('ON.sayi.forEach(s => s.t -= ON_SAYI_SURE); soy(5)'), true);
});
