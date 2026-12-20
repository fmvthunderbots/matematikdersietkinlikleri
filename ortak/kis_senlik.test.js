// node --test ortak/  — Kış Şenliği'nin saf hesapları: takvim serisi ve ödülü, kale ilerlemesi, hazine yerleri.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, 'karakter.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'kis_senlik.js'), 'utf8'), ctx);
const {takvimGunleri, izinliGun, takvimSeri, takvimOdul, kaleIlerleme, kaleEvre, hazineYerleri, HAZINE_YER, ODUL_TAVAN, SENLIK_BAS, KALE_KISI, camYerlesim, CAM_YER, CAM_YUVA, CAM_SIRA, CAM_HAZIR} =
  vm.runInContext('({takvimGunleri, izinliGun, takvimSeri, takvimOdul, kaleIlerleme, kaleEvre, hazineYerleri, HAZINE_YER, ODUL_TAVAN, SENLIK_BAS, KALE_KISI, camYerlesim, CAM_YER, CAM_YUVA, CAM_SIRA, CAM_HAZIR})', ctx);

const esit = (a, b) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b));   // vm nesneleri başka prototipte

test('takvim 20 Aralık pazar başlar, 22 Ocak cuma biter', () => {
  const g = takvimGunleri();
  assert.strictEqual(g[0], '2026-12-20'); assert.strictEqual(g[g.length - 1], '2027-01-22'); assert.strictEqual(g.length, 34);
  assert.ok(izinliGun('2026-12-26') && izinliGun('2026-12-27') && izinliGun('2027-01-01'));
  assert.ok(!izinliGun('2026-12-21') && !izinliGun('2026-12-31'));
});

test('seri: hafta sonu ve 1 Ocak bozmaz, boş okul günü bozar', () => {
  const s = (...g) => new Set(g);
  assert.strictEqual(takvimSeri(s('2026-12-21', '2026-12-22', '2026-12-23'), '2026-12-23'), 3);
  assert.strictEqual(takvimSeri(s('2026-12-21', '2026-12-22'), '2026-12-23'), 2);   // bugün henüz açılmadı
  assert.strictEqual(takvimSeri(s('2026-12-21', '2026-12-23'), '2026-12-23'), 1);   // 22'si boş
  assert.strictEqual(takvimSeri(s('2026-12-24', '2026-12-25', '2026-12-28'), '2026-12-28'), 3);   // 26-27 hafta sonu
  assert.strictEqual(takvimSeri(s('2026-12-31', '2027-01-04'), '2027-01-04'), 2);   // 1 Ocak ve hafta sonu
  assert.strictEqual(takvimSeri(s(), '2026-12-10'), 0);   // takvim dışı
});

test('ödül: 30 jeton; 3. gün +50, 5. gün +100, 7. gün Kar Tilkisi; tavanı aşmaz', () => {
  esit(takvimOdul(1, false), {jeton: 30, esya: null});
  assert.strictEqual(takvimOdul(3, false).jeton, 80);
  assert.strictEqual(takvimOdul(5, false).jeton, 130);
  esit(takvimOdul(7, false), {jeton: 30, esya: 'evcil_tilki'});
  esit(takvimOdul(7, true), {jeton: 130, esya: null});
  for (let i = 1; i < 40; i++) assert.ok(takvimOdul(i, i > 7).jeton <= ODUL_TAVAN.takvim, i);
});

test('kale: öğrenci başına günde en çok 3 oyun, hedef şube boyu x 10, şenlik öncesi sayılmaz', () => {
  const g = 864e5, t = SENLIK_BAS + 10 * 3600e3;
  const oyun = [...Array(5)].map(() => ({kim: 'A', sube: '5-A', ts: t}))
    .concat([{kim: 'A', sube: '5-A', ts: t + g}, {kim: 'B', sube: '5-A', ts: t}, {kim: 'C', sube: '5-B', ts: SENLIK_BAS - 1}, {kim: 'D', sube: '9-Z', ts: t}]);
  const m = kaleIlerleme(oyun, new Map([['5-A', 2], ['5-B', 3]]));
  assert.strictEqual(m.get('5-A').sayi, 5); assert.strictEqual(m.get('5-A').hedef, 2 * KALE_KISI);
  assert.strictEqual(m.get('5-B').sayi, 0); assert.ok(!m.has('9-Z'));
  assert.strictEqual(kaleEvre(0), 0); assert.strictEqual(kaleEvre(.25), 2); assert.strictEqual(kaleEvre(1), 10);
});

test('hazine: kişi ve güne göre sabit, 3 farklı yer', () => {
  const a = hazineYerleri('ALİ', '2026-12-21');
  esit(a, hazineYerleri('ALİ', '2026-12-21'));
  assert.strictEqual(new Set(a).size, 3); a.forEach(i => assert.ok(HAZINE_YER[i]));
  assert.notDeepStrictEqual([0, 1, 2, 3, 4].map(d => hazineYerleri('ALİ', '2026-12-2' + d).join()), Array(5).fill(a.join()));
});

test('Kış Çamı: az süsle başlar, süsler farklı yuvalara girer, dolunca en yenileri kalır, yıldız ayrı', () => {
  assert.strictEqual(new Set(CAM_SIRA).size, CAM_YUVA.length);
  assert.strictEqual(camYerlesim([]).yer.length, CAM_HAZIR.length);
  const k = n => Array.from({length: n}, (_, i) => ({sus: i % 2 ? 'kar' : 'isik', ts: i}));
  const y5 = camYerlesim(k(5)).yer;
  assert.strictEqual(y5.length, CAM_HAZIR.length + 5); assert.strictEqual(new Set(y5.map(x => x[1])).size, y5.length);
  const dolu = camYerlesim(k(CAM_YER + 7).concat([{sus: 'yildiz', ts: 99}]));
  assert.strictEqual(dolu.yer.length, CAM_YUVA.length); assert.ok(dolu.yildiz);
  assert.ok(!camYerlesim(k(3)).yildiz);
});
