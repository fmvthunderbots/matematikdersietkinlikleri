// node --test ortak/  — yürüme ve koşma: ok basılı tutulunca yürür, art arda basınca ya da tıklayınca koşar (bahce.js ve bahce_yaz.js aynı kodu taşır).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const parca = f => { const s = fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r\n/g, '\n'), a = s.indexOf('const tuslar = new Set();'), b = s.indexOf("$('saha').addEventListener('pointerdown'"); assert.ok(a > 0 && b > a, f); return s.slice(a, b); };
function kur(f, uc = false){
  const d = {}, saat = []; let t = 0;
  const c = vm.createContext({aktifEkran: 'ekBahce', bahce: {hedef: null}, document: {querySelector: () => null}, $: () => ({classList: {contains: () => uc}}),
    addEventListener: (n, g) => { d[n] = g; }, setTimeout: (g, ms) => { saat.push({g, t: t + ms, no: saat.length + 1}); return saat.length; }, clearTimeout: n => { if (saat[n - 1]) saat[n - 1].g = null; }});
  vm.runInContext(parca(f), c); const oku = x => vm.runInContext(x, c);
  return {
    git(ms){ const son = t + ms; saat.filter(s => s.g && s.t <= son).forEach(s => { t = s.t; const g = s.g; s.g = null; g(); }); t = son; },
    bas(code, repeat = false){ d.keydown({code, repeat, timeStamp: t, target: {tagName: 'BODY'}, preventDefault(){}}); }, birak(code){ d.keyup({code}); }, blur(){ d.blur(); },
    tikla(){ vm.runInContext(`kosu = ciftBas('yer', ${t})`, c); }, teker(){ vm.runInContext(`kosu = ciftBas('teker', ${t})`, c); },
    get kosu(){ return oku('kosu'); }, get tus(){ return oku('[...tuslar].join()'); }
  };
}
test('iki bahçede kod aynı', () => assert.strictEqual(parca('bahce.js'), parca('bahce_yaz.js')));
for (const f of ['bahce.js', 'bahce_yaz.js']) {
  test(f + ': basılı tutunca yürür, bırakınca durur', () => { const o = kur(f); o.bas('ArrowUp'); for (let i = 0; i < 20; i++) { o.git(50); o.bas('ArrowUp', true); assert.strictEqual(o.kosu, false); } assert.strictEqual(o.tus, 'ArrowUp'); o.birak('ArrowUp'); assert.strictEqual(o.tus, ''); });
  test(f + ': art arda basınca koşar, basışlar arasında durmaz, kesilince durur', () => {
    const o = kur(f); o.bas('ArrowUp'); o.git(80); o.birak('ArrowUp'); o.git(150);
    for (let i = 0; i < 8; i++) { o.bas('ArrowUp'); assert.ok(o.kosu); o.git(80); o.birak('ArrowUp'); o.git(170); assert.ok(o.kosu && o.tus === 'ArrowUp'); }
    o.git(300); assert.strictEqual(o.kosu, false); assert.strictEqual(o.tus, '');
  });
  test(f + ': koşarken tuşu basılı tutunca yürüyüşe döner', () => { const o = kur(f); o.bas('KeyW'); o.git(60); o.birak('KeyW'); o.git(100); o.bas('KeyW'); assert.ok(o.kosu); o.git(500); assert.strictEqual(o.kosu, false); assert.strictEqual(o.tus, 'KeyW'); o.birak('KeyW'); assert.strictEqual(o.tus, ''); });
  test(f + ': yavaş basışlar koşturmaz; yön değişince eski yön kalmaz', () => {
    const o = kur(f); o.bas('ArrowUp'); o.git(80); o.birak('ArrowUp'); o.git(600); o.bas('ArrowUp'); assert.strictEqual(o.kosu, false); o.birak('ArrowUp'); o.git(100); o.bas('ArrowUp'); o.birak('ArrowUp'); assert.strictEqual(o.tus, 'ArrowUp'); o.bas('ArrowDown'); assert.strictEqual(o.tus, 'ArrowDown');
    o.birak('ArrowDown'); o.git(1000); assert.strictEqual(o.tus, ''); assert.strictEqual(o.kosu, false);
  });
  test(f + ': art arda tıklayınca koşar, tıklama bitince yürür', () => { const o = kur(f); o.tikla(); assert.strictEqual(o.kosu, false); for (let i = 0; i < 5; i++) { o.git(500); o.tikla(); assert.ok(o.kosu); } o.git(710); assert.strictEqual(o.kosu, false); o.tikla(); assert.strictEqual(o.kosu, false); });
  test(f + ': 3B sağ ve sol koşturmaz, ileri koşusunu bozmaz', () => {
    const o = kur(f, true); o.bas('ArrowLeft'); o.birak('ArrowLeft'); o.git(100); o.bas('ArrowLeft'); assert.strictEqual(o.kosu, false); o.birak('ArrowLeft'); assert.strictEqual(o.tus, '');
    o.bas('ArrowUp'); o.birak('ArrowUp'); o.git(150); o.bas('ArrowUp'); o.birak('ArrowUp'); o.bas('ArrowLeft'); assert.ok(o.kosu && o.tus === 'ArrowUp,ArrowLeft'); o.birak('ArrowLeft'); assert.strictEqual(o.tus, 'ArrowUp');
  });
  test(f + ': tekere iki kez dokunup tutunca koşar', () => { const o = kur(f); o.teker(); o.git(200); o.teker(); o.git(3000); assert.ok(o.kosu); o.bas('ArrowUp'); assert.strictEqual(o.kosu, false); });
}
