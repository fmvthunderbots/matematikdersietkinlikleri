// node --test ortak/  — Kış Şenliği'nin saf hesapları: takvim serisi ve ödülü, kale ilerlemesi, hazine yerleri.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, 'karakter.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'kis_senlik.js'), 'utf8'), ctx);
const {takvimGunleri, izinliGun, takvimSeri, takvimOdul, kaleIlerleme, kaleEvre, hazineYerleri, HAZINE_YER, ODUL_TAVAN, SENLIK_BAS, KALE_KISI, camYerlesim, camKatilim, CAM_YUVA, CAM_SIRA, CAM_ZINCIR, SUS_AD} =
  vm.runInContext('({takvimGunleri, izinliGun, takvimSeri, takvimOdul, kaleIlerleme, kaleEvre, hazineYerleri, HAZINE_YER, ODUL_TAVAN, SENLIK_BAS, KALE_KISI, camYerlesim, camKatilim, CAM_YUVA, CAM_SIRA, CAM_ZINCIR, SUS_AD})', ctx);

const esit = (a, b) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b));   // vm nesneleri başka prototipte
// Sıra, uzatma ve sayma kuralları öğrenci başına 10 oyunla denenir; sınıfların gerçek hedefi (KALE_KISI) ayrı testte.
const kale10 = (o, s, y, b, u) => kaleIlerleme(o, s, y, b, u, 10);

test('takvim 20 Aralık pazar başlar, 28 Şubat pazar biter; pencerede yalnız o ay görünür', () => {
  const g = takvimGunleri();
  assert.strictEqual(g[0], '2026-12-20'); assert.strictEqual(g[g.length - 1], '2027-02-28'); assert.strictEqual(g.length, 71);
  assert.ok(izinliGun('2026-12-26') && izinliGun('2026-12-27') && izinliGun('2027-01-01'));
  assert.ok(!izinliGun('2026-12-21') && !izinliGun('2026-12-31'));
  assert.ok(izinliGun('2027-01-25') && izinliGun('2027-02-05') && !izinliGun('2027-01-22') && !izinliGun('2027-02-08'));   // yarıyıl tatili
  const ay = vm.runInContext('takvimAyi', ctx); esit(['2026-12-25', '2027-01-10', '2027-02-26', '2027-03-03'].map(k => [ay(k)[0], ay(k).length]), [['2026-12-20', 12], ['2027-01-01', 31], ['2027-02-01', 28], ['2026-12-20', 12]]);
});

test('seri: hafta sonu ve 1 Ocak bozmaz, boş okul günü bozar', () => {
  const s = (...g) => new Set(g);
  assert.strictEqual(takvimSeri(s('2026-12-21', '2026-12-22', '2026-12-23'), '2026-12-23'), 3);
  assert.strictEqual(takvimSeri(s('2026-12-21', '2026-12-22'), '2026-12-23'), 2);   // bugün henüz açılmadı
  assert.strictEqual(takvimSeri(s('2026-12-21', '2026-12-23'), '2026-12-23'), 1);   // 22'si boş
  assert.strictEqual(takvimSeri(s('2026-12-24', '2026-12-25', '2026-12-28'), '2026-12-28'), 3);   // 26-27 hafta sonu
  assert.strictEqual(takvimSeri(s('2026-12-31', '2027-01-04'), '2027-01-04'), 2);   // 1 Ocak ve hafta sonu
  assert.strictEqual(takvimSeri(s('2027-01-21', '2027-01-22', '2027-02-08'), '2027-02-08'), 3);   // yarıyıl tatili bozmaz
  assert.strictEqual(takvimSeri(s('2027-02-08', '2027-02-10'), '2027-02-10'), 1);   // tatilden sonra boş okul günü bozar
  assert.strictEqual(takvimSeri(s(), '2026-12-10'), 0);   // takvim dışı
});

test('günlük giriş ödülü: her gün ikiye katlanır, 7. gün Kar Tilkisi, 8. gün baştan; tavanı aşmaz', () => {
  esit([1, 2, 3, 4, 5, 6, 7, 8, 9, 14].map(i => takvimOdul(i, true).jeton), [10, 20, 40, 80, 160, 320, 640, 10, 20, 640]);
  esit(takvimOdul(7, false), {jeton: 640, esya: 'evcil_tilki'}); esit(takvimOdul(7, true), {jeton: 640, esya: null});
  for (let i = 1; i < 71; i++) assert.ok(takvimOdul(i, i > 7).jeton <= ODUL_TAVAN.takvim, i);
});

test('kale: öğrencinin bütün oyunları sayılır (günlük sınır yok), hedef şube boyu x 10, şenlik öncesi sayılmaz', () => {
  const g = 864e5, t = SENLIK_BAS + 10 * 3600e3;
  const oyun = [...Array(5)].map(() => ({kim: 'A', sube: '5-A', ts: t}))
    .concat([{kim: 'A', sube: '5-A', ts: t + g}, {kim: 'B', sube: '5-A', ts: t}, {kim: 'C', sube: '5-B', ts: SENLIK_BAS - 1}, {kim: 'D', sube: '9-Z', ts: t}]);
  const m = kale10(oyun, new Map([['5-A', 2], ['5-B', 3]]));
  assert.strictEqual(m.get('5-A').sayi, 7); assert.strictEqual(m.get('5-A').hedef, 2 * 10);
  assert.strictEqual(m.get('5-B').sayi, 0); assert.ok(!m.has('9-Z'));
  assert.strictEqual(kaleEvre(0), 0); assert.strictEqual(kaleEvre(.25), 2); assert.strictEqual(kaleEvre(1), 10);
});

test('haftalık yapılar: haftalar sıralı (boşluk yalnız yarıyıl tatili), her oyun yalnız kendi haftasının yapısına sayılır, bitiren şube bitmiş kalır', () => {
  const [Y, simdi, aktif] = vm.runInContext('[YAPILAR, yapiSimdi, yapiAktif]', ctx), g = 864e5;
  Y.forEach((y, i) => { assert.ok(y.bitis > y.bas && y.bitis <= vm.runInContext('SENLIK_BITIS', ctx)); if (i && y.id !== 'saat') assert.strictEqual(y.bas, Y[i - 1].bitis); });
  const [tb, ts, kb] = vm.runInContext('[TATIL_BAS, TATIL_BITIS, KIS_BITIS]', ctx); assert.strictEqual(Y[4].bitis, tb); assert.strictEqual(Y[5].bas, ts); assert.ok(!Y.some(y => aktif(y, tb) || aktif(y, ts - 1))); assert.strictEqual(simdi(tb).id, 'balon');
  assert.ok(kb >= Y[Y.length - 1].bitis + 5 * g);   // son haftanın ödülü şenlikten sonraki okul haftasında alınabilsin
  assert.strictEqual(new Set(Y.map(y => y.id)).size, Y.length); assert.strictEqual(Y[0].id, 'kale');   // 'kale' ödül kayıtlarında var, değişmez
  assert.strictEqual(new Date(Y[1].bas).getDay(), 1); assert.ok(aktif(Y[0], Y[1].bas - 1) && !aktif(Y[0], Y[1].bas) && aktif(Y[1], Y[1].bas));
  assert.strictEqual(simdi(Y[1].bas - 1).id, 'kale'); assert.strictEqual(simdi(Y[1].bas).id, 'iglo'); assert.strictEqual(simdi(Y[Y.length - 1].bitis + 5 * g).id, 'roket');
  assert.deepStrictEqual(Array.from(Y, y => y.id), ['kale', 'iglo', 'gozlemevi', 'degirmen', 'balon', 'saat', 'dolap', 'roket']); assert.strictEqual(Y[Y.length - 1].bitis, vm.runInContext('SENLIK_BITIS', ctx));   // 28 Şubat'a kadar
  Y.forEach((y, i) => { assert.ok(!Object.keys(Y[0]).some(k => y[k] === undefined), y.id + ': eksik alan'); if (i) assert.strictEqual(new Date(y.bas).getDay(), 1);
    Y.forEach((z, j) => { if (j > i) assert.ok(Math.hypot((y.yer - z.yer) * 1.4, y.ayak - z.ayak) > .2, y.id + '-' + z.id + ' üst üste'); }); });
  const oyun = [Y[1].bas - 1, Y[1].bas, Y[1].bas + g, Y[1].bitis].map(ts => ({kim: 'A', sube: '5-A', ts})), s = new Map([['5-A', 2], ['5-B', 3]]);
  assert.strictEqual(kale10(oyun, s, Y[0]).get('5-A').sayi, 1); assert.strictEqual(kale10(oyun, s, Y[1]).get('5-A').sayi, 2);
  const m = kale10(oyun, s, Y[0], new Map([['5-B', 0], ['9-Z', 1]])); assert.strictEqual(m.get('5-B').oran, 1); assert.ok(m.get('5-A').oran < 1 && !m.has('9-Z'));
  ctx.yildizNok = () => '';   // bahce.js'te
  Y.forEach(y => { const c = Array.from({length: 11}, (_, e) => y.ciz(e)); assert.strictEqual(new Set(c).size, 11, y.id + ': her evre farklı'); c.forEach(x => assert.ok(!/undefined|NaN/.test(x))); });
  assert.ok(Y[1].ciz(10).includes('#fbbf24') && !Y[1].ciz(9).includes('#fbbf24'));   // iglonun ışığı en son yanar
});

test('yarım kalan yapı: uzatma aralığında oynananlar da sayılır, kaldığı yerden biter, sırası zamana göre', () => {
  const [Y] = vm.runInContext('[YAPILAR]', ctx), s = new Map([['A', 1], ['B', 1]]), t = Y[1].bas + 3600e3;
  // A geçen hafta 6 oyunda kaldı; bu hafta 10 oyunla yeni yapıyı bitirdi, sonra 4 oyun daha oynadı. B geçen hafta bitirdi.
  const oyun = [...Array(6)].map((_, i) => ({sube: 'A', ts: Y[0].bas + i})).concat([...Array(14)].map((_, i) => ({sube: 'A', ts: t + i})), [...Array(10)].map((_, i) => ({sube: 'B', ts: Y[0].bas + 100 + i})));
  const yeni = kale10(oyun, s, Y[1]); assert.strictEqual(yeni.get('A').oran, 1); assert.strictEqual(yeni.get('A').an, t + 9);
  assert.strictEqual(kale10(oyun, s, Y[0]).get('A').sayi, 6);   // uzatma yoksa yalnız kendi haftası
  const m = kale10(oyun, s, Y[0], new Map(), new Map([['A', [t + 10, Y[1].bitis]]]));
  assert.strictEqual(m.get('A').sayi, 10); assert.strictEqual(m.get('A').oran, 1); assert.strictEqual(m.get('A').an, t + 13);
  assert.strictEqual(m.get('B').sira, 1); assert.strictEqual(m.get('A').sira, 2);   // geç biten, zamanında bitirenden sonra gelir
  assert.strictEqual(kale10(oyun, s, Y[0], new Map(), new Map([['A', [Y[1].bitis, Y[1].bitis + 864e5]]])).get('A').sayi, 6);   // aralık dışı sayılmaz
});

test('yapı ödülü: ilk bitiren 1000, ikinci 500, sonrakiler 200; sıra hedefi dolduran oyunun saatinden, alınmış ödülün sırası değişmez', () => {
  const [Y, odul, kat] = vm.runInContext('[YAPILAR, yapiOdul, yapiKat]', ctx), t = Y[1].bas, s = new Map([['A', 1], ['B', 1], ['C', 2], ['D', 1], ['E', 1]]);
  esit([1, 2, 3, 4, 5].map(n => odul(n)), [1000, 500, 200, 200, 200]);
  // İglo haftasına özel 2,5 katı: 3 Ocak gecesine kadar bitirene; geç bitirene ve öbür yapılara normal ödül
  assert.strictEqual(Y[1].id, 'iglo'); esit([1, 2, 3].map(n => odul(n, kat(Y[1], Y[1].bitis - 1))), [2500, 1250, 500]); assert.strictEqual(kat(Y[1], Y[1].bitis), 1);
  for (const y of Y) { if (y.id !== 'iglo') assert.strictEqual(kat(y, y.bas), 1, y.id); assert.ok(odul(1, kat(y, y.bas)) <= ODUL_TAVAN.kale, y.id); }
  const oyna = (sube, n, bas) => Array.from({length: n}, (_, i) => ({kim: sube, sube, ts: bas + i}));
  // A önce başladı ama 10. oyunu en son geldi; B çok oynadı ama hedefi C'den sonra doldurdu; E bitmedi. Kayıtlar karışık sırada.
  const oyun = [...oyna('B', 40, t + 500), ...oyna('A', 9, t), {kim: 'A', sube: 'A', ts: t + 9000}, ...oyna('C', 20, t + 100), ...oyna('D', 10, t + 2000), ...oyna('E', 9, t)].reverse();
  const sira = m => Object.fromEntries([...m].map(([c, v]) => [c, v.sira]));
  esit(sira(kale10(oyun, s, Y[1])), {A: 4, B: 2, C: 1, D: 3, E: 0});
  esit(sira(kale10(oyun, new Map([...s, ['C', 9]]), Y[1], new Map([['C', 1]]))), {A: 4, B: 2, C: 1, D: 3, E: 0});   // C'nin mevcudu arttı: yine birinci
  esit(sira(kale10(oyun, s, Y[1], new Map([['B', 2]]))), {A: 4, B: 2, C: 1, D: 3, E: 0});   // ikincinin ödülü önce alındı: birincinin yeri boş bekler
});

test('kutlama: yalnız o şubenin bahçesinde görünür, öğretmeninki seçtiği şubede; fişek eskisi gibi', () => {
  Object.assign(ctx, {ogretmen: n => n === 'Öğretmen', bahceSube: n => ({A: '5-A', C: '5-B', Öğretmen: '5-A'})[n] || '', oyuncu: 'A'});
  const gor = vm.runInContext('gosteriGorunur', ctx), ad = new Set(['B']);
  assert.ok(gor({islem: 'kutla', name: 'A', sube: '5-A'}, '5-A', ad)); assert.ok(!gor({islem: 'kutla', name: 'C', sube: '5-A'}, '5-A', ad));
  assert.ok(gor({islem: 'kutla', name: 'Öğretmen', sube: '5-B'}, '5-B', ad)); assert.ok(!gor({islem: 'kutla', name: 'Öğretmen', sube: '5-B'}, '5-A', ad));
  assert.ok(!gor({islem: 'kutla', name: 'yok'}, '', ad));
  assert.ok(gor({islem: 'fisek', name: 'B'}, '5-A', ad)); assert.ok(!gor({islem: 'fisek', name: 'C'}, '5-A', ad)); assert.ok(!gor({islem: 'al', name: 'B'}, '5-A', ad));
});

test('hazine: kişi ve güne göre sabit, 3 farklı yer', () => {
  const a = hazineYerleri('ALİ', '2026-12-21');
  esit(a, hazineYerleri('ALİ', '2026-12-21'));
  assert.strictEqual(new Set(a).size, 3); a.forEach(i => assert.ok(HAZINE_YER[i]));
  assert.notDeepStrictEqual([0, 1, 2, 3, 4].map(d => hazineYerleri('ALİ', '2026-12-2' + d).join()), Array(5).fill(a.join()));
});

test('Kış Çamı: süssüz başlar, yuvalar ağacın içinde ve çakışmaz, dolunca yalnız en eski süsün yeri değişir', () => {
  assert.strictEqual(new Set(CAM_SIRA).size, CAM_YUVA.length); assert.ok(CAM_YUVA.length >= 30);
  CAM_YUVA.forEach(([x, y], i) => { assert.ok(x >= 4 && x <= 60 && y >= 14 && y <= 86, i);
    CAM_YUVA.forEach(([x2, y2], j) => { if (j > i) assert.ok(Math.hypot(x - x2, y - y2) >= 7.4, i + '-' + j); }); });
  const bos = camYerlesim([]); assert.strictEqual(bos.yer.length, 0); assert.strictEqual(bos.zincir, 0); assert.ok(!bos.yildiz);
  const N = CAM_YUVA.length, k = n => Array.from({length: n}, (_, i) => ({sus: i % 2 ? 'kar' : 'isik', ts: i}));
  const tam = camYerlesim(k(N)).yer, bir = camYerlesim(k(N + 1)).yer;
  assert.strictEqual(new Set(tam.map(x => x[1])).size, N); assert.strictEqual(bir.length, N);
  const yuvaTur = y => new Map(y.map(([t, yu, s]) => [yu, s]));
  const a = yuvaTur(tam), b = yuvaTur(bir); let degisen = 0; a.forEach((s, yu) => { if (b.get(yu) !== s) degisen++; });
  assert.strictEqual(degisen, 1);   // yeni süs yalnız en eskinin yerine geçti
  const z = camYerlesim(k(3).concat(Array(5).fill({sus: 'zincir', ts: 9}), [{sus: 'yildiz', ts: 10}]));
  assert.strictEqual(z.zincir, CAM_ZINCIR); assert.ok(z.yildiz); assert.strictEqual(z.yer.length, 3);
});

test('çam sayfası: süs takmayan dahil herkes bir kez, alfabetik; listede olmayan süsleyen de görünür', () => {
  const l = camKatilim(['Zeynep A', 'Çınar B', 'Can C'], [{name: 'ÇINAR B', sus: 'top'}, {name: 'Öğretmen', sus: 'kar'}, {name: 'Çınar B', sus: 'kalp'}], a => a.toLocaleUpperCase('tr-TR'));
  esit(l, [{ad: 'Can C', sus: []}, {ad: 'Çınar B', sus: ['kalp', 'top']}, {ad: 'Öğretmen', sus: ['kar']}, {ad: 'Zeynep A', sus: []}]);
});

test('her süsün adı ve fiyatı var, fiyatlar mantıklı', () => {
  const SF = vm.runInContext('SUS_FIYAT', ctx);
  assert.deepStrictEqual(Object.keys(SUS_AD).sort().join(), Object.keys(SF).sort().join());
  assert.ok(Object.keys(SF).length >= 14);
  assert.ok(SF.isik < SF.top && SF.top < SF.zincir && SF.zincir < SF.yildiz);
});
test('yapı hedefi sınıfa göre: 5. sınıfta her oyun 6. sınıftakinin 2 katı ilerletir, sayfalar sınıfını söyler, kesirli hedef yukarı yuvarlanır', () => {
  const t = SENLIK_BAS + 3600e3, oyna = n => Array.from({length: n}, (_, i) => ({kim: 'A', sube: 'A', ts: t + i})), s = new Map([['A', 20]]);
  const bes = kaleIlerleme(oyna(20), s, undefined, undefined, undefined, KALE_KISI[5]).get('A'), alti = kaleIlerleme(oyna(20), s, undefined, undefined, undefined, KALE_KISI[6]).get('A');
  assert.strictEqual(alti.hedef, 2 * bes.hedef); assert.ok(bes.oran < 1 && Math.abs(bes.oran - 2 * alti.oran) < 1e-9);
  assert.ok(KALE_KISI[6] < 10 && KALE_KISI[5] > 0);   // 1 Ocak 2027: 6'larda eskisinden (10) hızlı
  const k = kaleIlerleme(oyna(60), new Map([['A', 21]]), undefined, undefined, undefined, 2.5).get('A'); assert.strictEqual(k.hedef, 53); assert.strictEqual(k.an, t + 52);
  const kok = path.join(__dirname, '../oyunlar'), no = f => Number(fs.readFileSync(path.join(kok, f), 'utf8').match(/const bahceSinifNo = (\d)/)[1]);
  assert.strictEqual(no('dort_islem_bir_kelime/dort_islem_bir_kelime.html'), 5); assert.strictEqual(no('matematik_dunyasi/matematik_dunyasi.html'), 6);
});

test('5. sınıfta kumbaraya jeton yatıran her bireysel oyun yapı yarışmasına da sayılır; kardan adam, kantin ve şenlik jetonu sayılmaz', () => {
  const kok = path.join(__dirname, '../oyunlar'), oku = d => fs.readdirSync(path.join(kok, d)).filter(f => f.endsWith('.html')).map(f => fs.readFileSync(path.join(kok, d, f), 'utf8'));
  const dortlu = oku('dort_islem_bir_kelime').find(s => s.includes('DIGER_OYUN')), satir = dortlu.match(/const DIGER_OYUN = [^\n]+\nconst bahceOyunlar = [^\n]+/)[0], adlar = new Set(['zirve']);
  fs.readdirSync(kok).filter(d => fs.statSync(path.join(kok, d)).isDirectory()).flatMap(oku).forEach(s => { for (const m of s.matchAll(/jetonYatir\([^;]*?'([a-z]+)'\)/g)) adlar.add(m[1]); });
  const T = new Date(2026, 11, 29).getTime(), ESKI = new Date(2026, 11, 22).getTime(), k = (oyun, ts = T, islem = 'yatir', name = 'A') => ({name, islem, oyun, ts});
  const say = (log, bas = 0) => vm.runInNewContext(satir + '; bahceOyunlar(' + bas + ').length', {Set, Date, Math, skorlar: [{name: 'A', ts: ESKI}, {name: 'Öğretmen', ts: T}], kumbaraLog: log, sinifOf: {A: '5-A', 'Öğretmen': '5-A'}, ogretmen: a => a === 'Öğretmen'});
  assert.ok(adlar.size >= 8); assert.strictEqual(say([...adlar].map(o => k(o))), 1 + adlar.size, 'listede olmayan oyun: ' + [...adlar]);
  assert.strictEqual(say([k('noel'), k('senlik'), k('kantin'), k(undefined), k('zirve', ESKI), k('zirve', T, 'cek'), k('zirve', T, 'yatir', 'Öğretmen'), k('zirve', T, 'yatir', 'Yabancı')]), 1);
});
