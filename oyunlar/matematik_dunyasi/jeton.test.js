// node --test oyunlar/matematik_dunyasi/  — jeton, dolap ve şifre hesabı.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm'), nodeCrypto = require('crypto');
const ctx = vm.createContext({crypto: globalThis.crypto, TextEncoder});
vm.runInContext(fs.readFileSync(path.join(__dirname, '../../ortak/karakter.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'jeton.js'), 'utf8'), ctx);
const {YIL_BAS, adNormal, jetonKazanilan, oyunJetonu, dolapDurumu, sifreOzetiIlk, pinOzet, ESYA} =
  vm.runInContext('({YIL_BAS, adNormal, jetonKazanilan, oyunJetonu, dolapDurumu, sifreOzetiIlk, pinOzet, ESYA})', ctx);

const T = YIL_BAS + 1000, ALI = 'ALİ ATİLA', liste = new Set([ALI]);

test('adNormal boşlukları toplar ve Türkçe büyük harfe çevirir', () => {
  assert.strictEqual(adNormal('  ali   atila '), ALI);
});

test('farklı yazılmış ad tek kişiye toplanır, tavan 300', () => {
  const j = jetonKazanilan({scores_bolunebilme: {a: {name: 'Ali Atila', score: 250, timestamp: T}, b: {name: 'ALİ ATİLA', score: 2500, timestamp: T}}}, liste);
  assert.strictEqual(j.get(ALI), 400);
});

test('Yazılı Arenası adSoyad ve puan alanlarını okur', () => {
  const j = jetonKazanilan({scores_yaziliarenasi_6: {a: {adSoyad: 'Ali ATİLA', puan: 6814, timestamp: T}}}, liste);
  assert.strictEqual(j.get(ALI), 100);
});

test('okul yılından önceki kayıt ve listede olmayan ad sayılmaz', () => {
  const j = jetonKazanilan({scores_bolunebilme: {a: {name: 'Ali ATİLA', score: 250, timestamp: YIL_BAS - 1}, b: {name: 'Test Deneme', score: 250, timestamp: T}}}, liste);
  assert.strictEqual(j.get(ALI) || 0, 0);
  assert.strictEqual(j.has('TEST DENEME'), false);
});

test('Perili Köşk kişi başına yalnız en yüksek kayıt', () => {
  const j = jetonKazanilan({meb_perilikosk_top10: {a: {name: 'Ali ATİLA', score: 2125, timestamp: T}, b: {name: 'Ali ATİLA', score: 4250, timestamp: T}}}, liste);
  assert.strictEqual(j.get(ALI), 100);
});

test('Zeka her modun rekorunu bir kez sayar', () => {
  const j = jetonKazanilan({zeka_skor_grade_6: {cit: {ali_atila: {name: 'Ali ATİLA', score: 2000, date: T}}, mix: {ali_atila: {name: 'Ali ATİLA', score: 4000, date: T}}}}, liste);
  assert.strictEqual(j.get(ALI), 300);
});

test('dolapDurumu: satın alma fiyatı ESYA\'dan, giyme sahipliğe bağlı', () => {
  const d = dolapDurumu([
    {name: 'Ali ATİLA', islem: 'al', esya: 'kar_kurbaga', kat: 'karakter', fiyat: 1, ts: T},
    {name: 'Ali ATİLA', islem: 'giy', esya: 'kar_kurbaga', kat: 'karakter', ts: T + 1},
    {name: 'Ali ATİLA', islem: 'giy', esya: 'kar_ejderha', kat: 'karakter', ts: T + 2},
  ], 'Ali ATİLA');
  assert.strictEqual(d.harcanan, ESYA.kar_kurbaga.eskiFiyat);   // zamdan önce alındı
  const z = vm.runInContext('FIYAT_ZAM_TS', ctx);
  assert.strictEqual(dolapDurumu([{name: 'Ali ATİLA', islem: 'al', esya: 'kar_kurbaga', kat: 'karakter', fiyat: 1, ts: z + 1}], 'Ali ATİLA').harcanan, ESYA.kar_kurbaga.fiyat);
  assert.ok(d.sahip.has('kar_kurbaga'));
  assert.strictEqual(d.giy.karakter, 'kar_kurbaga');
});

test('dolapDurumu: öğretmen satın almadan her eşyayı giyer, kendi karakteriyle başlar', () => {
  const B = 'Batıkan ÖZTUNALI', s = ESYA.sapka_noel;
  assert.strictEqual(dolapDurumu([], B, 'ogr_batikan').giy.karakter, 'ogr_batikan');
  const k = [{name: B, islem: 'giy', esya: s.id, kat: s.kat, ts: T}, {name: B, islem: 'giy', esya: 'kar_ejderha', kat: 'karakter', ts: T + 1}];
  const d = dolapDurumu(k, B, 'ogr_batikan');
  assert.strictEqual(d.giy[s.kat], s.id);
  assert.strictEqual(d.giy.karakter, 'kar_ejderha');
  assert.strictEqual(d.harcanan, 0);
  assert.strictEqual(dolapDurumu(k.concat({name: B, islem: 'giy', esya: 'ogr_batikan', kat: 'karakter', ts: T + 2}), B, 'ogr_batikan').giy.karakter, 'ogr_batikan');
  assert.notStrictEqual(dolapDurumu(k, B).giy[s.kat], s.id);   // öğrenci almadan giyemez
});

test('dolapDurumu: Kardan adam hediyesi sahibine girer, jeton harcatmaz', () => {
  const d = dolapDurumu([{name: 'Ali ATİLA', islem: 'hediye', esya: 'sapka_noel', kat: 'sapka', ts: T}, {name: 'Ali ATİLA', islem: 'giy', esya: 'sapka_noel', kat: 'sapka', ts: T + 1}], 'Ali ATİLA');
  assert.ok(d.sahip.has('sapka_noel')); assert.strictEqual(d.giy.sapka, 'sapka_noel'); assert.strictEqual(d.harcanan, 0);
});

test('dolapDurumu: Kardan adam jetonu günde bir kez sayılır, kayıttaki miktar değil sabit NOEL_JETON', () => {
  const NJ = vm.runInContext('NOEL_JETON', ctx), gun = 864e5, A = 'Ali ATİLA';
  assert.ok(NJ > 0 && NJ <= 100);
  const k = [{name: A, islem: 'hediye', esya: 'jeton', kat: 'jeton', jeton: 99999, ts: T}, {name: A, islem: 'hediye', esya: 'sapka_noel', kat: 'sapka', ts: T + 60000}, {name: A, islem: 'hediye', esya: 'jeton', kat: 'jeton', ts: T + gun}];
  assert.strictEqual(dolapDurumu(k.slice(0, 2), A).odul, NJ);
  assert.strictEqual(dolapDurumu(k, A).odul, 2 * NJ);
  assert.strictEqual(dolapDurumu([], A).odul, 0);
});

test('dolapDurumu okul yılından önceki kaydı yok sayar', () => {
  const d = dolapDurumu([{name: 'Ali ATİLA', islem: 'al', esya: 'kar_kurbaga', kat: 'karakter', ts: YIL_BAS - 1}], 'Ali ATİLA');
  assert.strictEqual(d.harcanan, 0);
});

test('sifreOzetiIlk ilk kaydı verir, eski yılı yok sayar', () => {
  const s = [{name: 'Ali ATİLA', ozet: 'eski', ts: YIL_BAS - 5}, {name: 'Ali ATİLA', ozet: 'ikinci', ts: T + 5}, {name: 'Ali ATİLA', ozet: 'ilk', ts: T}];
  assert.strictEqual(sifreOzetiIlk(s, 'Ali ATİLA'), 'ilk');
  assert.strictEqual(sifreOzetiIlk(s, 'Başka'), undefined);
});

test('sifreOzetiIlk: öğretmenin sıfırlaması öncekileri geçer, öğretmen olmayanınki geçmez', () => {
  const ogr = ad => adNormal(ad) === 'BATIKAN ÖZTUNALI';
  const s = [{name: 'Ali ATİLA', ozet: 'ilk', ts: T}, {name: 'Ali ATİLA', ozet: 'sahte', sifirlayan: 'Veli', ts: T + 1}];
  assert.strictEqual(sifreOzetiIlk(s, 'Ali ATİLA', ogr), 'ilk');
  s.push({name: 'Ali ATİLA', ozet: 'yeni', sifirlayan: 'Batıkan ÖZTUNALI', ts: T + 2}, {name: 'Ali ATİLA', ozet: 'sonra', ts: T + 3});
  assert.strictEqual(sifreOzetiIlk(s, 'Ali ATİLA', ogr), 'yeni');
  assert.strictEqual(sifreOzetiIlk(s, 'Ali ATİLA'), 'ilk');
});

test('pinOzet = SHA-256(adNormal(ad)|pin): listede adın yazımı düzeltilse de şifre tutar', async () => {
  const beklenen = nodeCrypto.createHash('sha256').update('ALİ ATİLA|0427').digest('hex');
  assert.strictEqual(await pinOzet('Ali ATİLA', '0427'), beklenen);
  assert.strictEqual(await pinOzet(' ali  atila', '0427'), beklenen);
});

test('oyunJetonu: her oyunda puanın jetonu, tavan 300; listede olmayan oyun null', () => {
  assert.strictEqual(oyunJetonu('scores_bolunebilme', 250), 100);
  assert.strictEqual(oyunJetonu('scores_bolunebilme', 2500), 300);
  assert.strictEqual(oyunJetonu('scores_yok', 250), null);
});

test('oyunJetonu: rekor ve zeka türünde yalnız önceki rekordan fazlası', () => {
  assert.strictEqual(oyunJetonu('meb_perilikosk_top10', 4250, 2125), 50);
  assert.strictEqual(oyunJetonu('zeka_skor_grade_6', 3000, 4000), 0);
  assert.strictEqual(oyunJetonu('zeka_skor_grade_6', 2000), 100);
});

test('dolapDurumu: kaldırılan eşyanın (Noel Baba) jetonu geri döner, giyilmiş hâli düşer', () => {
  const A = 'Ali ATİLA', d = dolapDurumu([{name: A, islem: 'al', esya: 'kar_noelbaba', kat: 'karakter', ts: T}, {name: A, islem: 'giy', esya: 'kar_noelbaba', kat: 'karakter', ts: T + 1}], A);
  assert.strictEqual(d.harcanan, 0); assert.notStrictEqual(d.giy.karakter, 'kar_noelbaba'); assert.ok(!d.sahip.has('kar_noelbaba'));
});

test('dolapDurumu: şenlik ödülü her anahtar için bir kez ve tavanla, fişek harcanır, kazanılan eşya sahiplenilir', () => {
  const A = 'Ali ATİLA', FF = vm.runInContext('FISEK_FIYAT', ctx), TV = vm.runInContext('ODUL_TAVAN', ctx);
  const d = dolapDurumu([
    {name: A, ts: T + 1, islem: 'odul', tur: 'takvim', anahtar: '2026-12-21', miktar: 30},
    {name: A, ts: T + 2, islem: 'odul', tur: 'takvim', anahtar: '2026-12-21', miktar: 30},   // aynı gün ikinci kez sayılmaz
    {name: A, ts: T + 3, islem: 'odul', tur: 'hazine', anahtar: '2026-12-21#0', miktar: 99999},   // tavan
    {name: A, ts: T + 4, islem: 'odul', tur: 'hazine', anahtar: '2026-12-21#1', miktar: 0},
    {name: A, ts: T + 5, islem: 'odul', tur: 'bilinmeyen', anahtar: 'x', miktar: 500},
    {name: A, ts: T + 6, islem: 'fisek', mesaj: 1},
    {name: A, ts: T + 7, islem: 'kazan', esya: 'evcil_tilki', kat: 'evcil'},
    {name: A, ts: T + 8, islem: 'giy', esya: 'evcil_tilki'},
  ], A);
  assert.strictEqual(d.odul, 30 + TV.hazine);
  assert.strictEqual(d.harcanan, FF);
  assert.ok(d.sahip.has('evcil_tilki'));
  assert.strictEqual(d.giy.evcil, 'evcil_tilki');
});

test('dolapDurumu: Kış Çamı süsü fiyatı SUS_FIYAT tablosundan düşülür, bilinmeyen süs düşülmez', () => {
  const A = 'Ali ATİLA', SF = vm.runInContext('SUS_FIYAT', ctx);
  const d = dolapDurumu([{name: A, ts: T + 1, islem: 'susle', sus: 'fener', miktar: 1}, {name: A, ts: T + 2, islem: 'susle', sus: 'yildiz'}, {name: A, ts: T + 3, islem: 'susle', sus: 'yok'}], A);
  assert.strictEqual(d.harcanan, SF.fener + SF.yildiz);
});

test('dolapDurumu: çam iadesi süslere harcananın yarısını geçmez, bir kez sayılır; dev kardan adam süsü 10-50 jeton', () => {
  const A = 'Ali ATİLA', SF = vm.runInContext('SUS_FIYAT', ctx), devFiyat = vm.runInContext('devFiyat', ctx);
  const sus = [{name: A, ts: T + 1, islem: 'susle', sus: 'fener'}, {name: A, ts: T + 2, islem: 'susle', sus: 'isik'}, {name: 'Başka Biri', ts: T + 3, islem: 'susle', sus: 'yildiz'}];
  const iade = m => ({name: A, ts: T + 9, islem: 'odul', tur: 'camiade', anahtar: 'cam', miktar: m});
  assert.strictEqual(dolapDurumu([...sus, iade(20)], A).odul, 20);
  assert.strictEqual(dolapDurumu([...sus, iade(99999)], A).odul, Math.round((SF.fener + SF.isik) / 2));   // sahte büyük miktar sayılmaz
  assert.strictEqual(dolapDurumu([...sus, iade(20), Object.assign(iade(20), {ts: T + 10})], A).odul, 20);
  assert.strictEqual(dolapDurumu([iade(500)], A).odul, 0);   // süs almayana iade yok
  const d = dolapDurumu([{name: A, ts: T + 1, islem: 'dev', kat: 'sapka', esya: 'sapka_bere'}, {name: A, ts: T + 2, islem: 'dev', kat: 'yaka', esya: 'sapka_bere'}], A);
  assert.strictEqual(d.harcanan, devFiyat('sapka_bere'));   // katı tutmayan kayıt düşülmez
  Object.keys(ESYA).forEach(id => { const f = devFiyat(id); if (f) assert.ok(f >= 10 && f <= 50 && f % 5 === 0, id + ' ' + f); });
});

test('misafir öğrenci: kendi karakteriyle başlar, paralı eşya onda değildir, satın alınca jetonu harcanır', () => {
  const A = 'Deneme Misafir', d = dolapDurumu([], A, 'ogr_rob1', false);
  assert.strictEqual(d.giy.karakter, 'ogr_rob1'); assert.ok(d.sahip.has('ogr_rob1') && !d.sahip.has('sapka_bere'));
  assert.strictEqual(dolapDurumu([{name: A, ts: vm.runInContext('FIYAT_ZAM_TS', ctx) + 1, islem: 'al', esya: 'sapka_bere', kat: 'sapka'}], A, 'ogr_rob1', false).harcanan, ESYA.sapka_bere.fiyat);
  assert.ok(dolapDurumu([], A, 'ogr_batikan').sahip.has('sapka_bere'));
});

test('Asal Kutup: yeni tipik (2500) yalnız 1 Ocak 2027 18:00 sonrası oyunlara, eskiler 850 ile kalır', () => {
  const YENI = Date.parse('2027-01-01T18:00:00+03:00');
  const top = jetonKazanilan({scores_asalkutup: {a: {name: ALI, score: 3000, timestamp: YENI - 1}, b: {name: ALI, score: 3000, timestamp: YENI}}}, liste);
  assert.strictEqual(top.get(ALI), 300 + 120);
  assert.strictEqual(oyunJetonu('scores_asalkutup', 3000), Date.now() >= YENI ? 120 : 300);
});
