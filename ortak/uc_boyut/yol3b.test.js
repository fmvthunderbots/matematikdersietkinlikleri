// node --test ortak/uc_boyut/yol3b.test.js  — Kenan Abi okulun içinde her yere duvardan geçmeden varır, danışmadaki yerine döner.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const ic = fs.readFileSync(path.join(__dirname, 'ic3b.js'), 'utf8'), al = (bas, son) => ic.slice(ic.indexOf(bas), ic.indexOf(son, ic.indexOf(bas)) + son.length);
const {ENGEL, SAHNELIK, KENAN} = new Function(al('const KAPI = {', ';') + al('const SAHNELIK', '.5])];') + 'return {ENGEL, SAHNELIK, KENAN};')();
const engel = (x, z) => ENGEL.some(e => e !== SAHNELIK && x > e[0] - .26 && x < e[2] + .26 && z > e[1] - .26 && z < e[3] + .26);

test('yol: girişe, bankamatiğe, dolaplara, kapının önüne varır; yolun hiçbir yeri engelin içinden geçmez; yerine döner', async () => {
  const {haritaKur, yolBul} = await import('./yol3b.js'), h = haritaKur(engel, -6.15, -21.9, 5.1, 2.6); let once = KENAN;
  for (const [x, z, pay = .05] of [[0, 2], [-4.5, 1.5, .4], [-4.85, -14], [4.3, -5.8], [2, -20], KENAN]) {
    const yol = yolBul(h, once, [x, z]); let [a, b] = once;
    yol.forEach(([c, d]) => { for (let i = 1; i <= 50; i++) assert.ok(!engel(a + (c - a) * i / 50, b + (d - b) * i / 50), `engelden geçti: ${x},${z}`); [a, b] = [c, d]; });
    assert.ok(Math.hypot(a - x, b - z) <= pay, `varamadı: ${x},${z} yerine ${a.toFixed(2)},${b.toFixed(2)}`); assert.ok(yol.length <= 8, 'çok dönüş'); once = [a, b];
  }
});
test('yol: kapalı odadaki öğrenciye en yakın yerde durur', async () => {
  const {haritaKur, yolBul} = await import('./yol3b.js'), h = haritaKur((x, z) => Math.abs(x - 2) < .3, 0, 0, 4, 4), [x] = yolBul(h, [0, 2], [4, 2]).at(-1);
  assert.ok(x > 1.2 && x < 1.75, 'x ' + x);
});
