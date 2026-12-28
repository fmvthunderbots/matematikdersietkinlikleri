// node --test ortak/  — bahçenin günün saatine göre kararması.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = vm.createContext({}); vm.runInContext(fs.readFileSync(path.join(__dirname, 'gunes.js'), 'utf8'), ctx);
const {gunesAcisi, havaIsigi} = vm.runInContext('({gunesAcisi, havaIsigi})', ctx), an = s => Date.parse(s + '+03:00');

test('güneş İstanbul saatine uyar: 28 Aralık öğlesi ~25,7°, gün batımı 17.42, 21 Haziran öğlesi ~72,4°', () => {
  assert.ok(Math.abs(gunesAcisi(an('2026-12-28T13:06:00')) - 25.7) < .4);
  assert.ok(Math.abs(gunesAcisi(an('2026-12-28T17:42:00')) + .8) < .8);   // görünen batışta merkez -0,8°
  assert.ok(Math.abs(gunesAcisi(an('2027-06-21T13:06:00')) - 72.4) < .4);
});
test('gündüz aydınlık, akşam kızıl, gece karanlık', () => {
  assert.strictEqual(havaIsigi(an('2026-12-28T12:00:00')).gece, 0);
  assert.strictEqual(havaIsigi(an('2026-12-28T15:30:00')).gece, 0);
  assert.strictEqual(havaIsigi(an('2026-12-28T20:00:00')).gece, 1);
  const a = havaIsigi(an('2026-12-28T17:20:00')); assert.ok(a.kizil > .7 && a.gece > .1 && a.gece < .6, JSON.stringify(a));
  assert.strictEqual(havaIsigi(an('2026-12-28T12:00:00')).kizil, 0);
});
