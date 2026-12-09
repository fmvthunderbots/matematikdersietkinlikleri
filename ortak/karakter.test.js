// node --test ortak/  — tarayıcı betiğini vm ile yükleyip karakter çizimlerini dener.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
// const ile tanımlananlar küresel nesneye düşmez; aynı bağlamda bir ifadeyle dışarı alınır.
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, 'karakter.js'), 'utf8'), ctx);
const {ESYA_LISTE, ESYA, KARAKTER_CIZ, KATEGORI, avatar, avatarHam, yilbasiMi, satista, NOEL_HEDIYE, noelSoru} = vm.runInContext('({ESYA_LISTE, ESYA, KARAKTER_CIZ, KATEGORI, avatar, avatarHam, yilbasiMi, satista, NOEL_HEDIYE, noelSoru})', ctx);

test('avatarHam tam bir SVG döndürür', () => {
  const s = avatarHam({});
  assert.ok(s.startsWith('<svg'));
  assert.ok(s.trim().endsWith('</svg>'));
});

test('130 eşya var, öğretmen karakterleri de ESYA içinde', () => {
  assert.strictEqual(ESYA_LISTE.length, 130);
  assert.strictEqual(ESYA.kar_noelbaba, undefined);   // MEB uyarısı: Noel Baba karakteri kaldırıldı (2026-12-09)
  assert.strictEqual(ESYA.ogr_batikan.kat, 'karakter');
});

test('yeşil kuş ve mavi papağan dükkânda, sıradan karakterlerden pahalı', () => {
  ['kar_yesilkus', 'kar_papagan'].forEach(id => assert.ok(ESYA[id] && ESYA[id].fiyat > ESYA.kar_kurbaga.fiyat, id));
});

test('Matematik Kralı ve Kraliçesi dükkânın en pahalı iki eşyası', () => {
  const sirali = [...ESYA_LISTE].sort((a, b) => b.fiyat - a.fiyat).slice(0, 2).map(e => e.id).sort();
  assert.deepStrictEqual(sirali, ['ins_kral', 'ins_kralice']);
  assert.strictEqual(ESYA.ins_kral.fiyat, 50000); assert.strictEqual(ESYA.ins_kralice.fiyat, 50000);
});

test('zam: karakter 3 kat, aksesuar 2 kat (300+ 2,5 kat), eski fiyat saklanır, yeni eşyalara zam yok', () => {
  assert.deepStrictEqual([ESYA.kar_kurbaga.eskiFiyat, ESYA.kar_kurbaga.fiyat], [140, 420]);
  assert.deepStrictEqual([ESYA.el_kalem.eskiFiyat, ESYA.el_kalem.fiyat], [60, 120]);
  assert.deepStrictEqual([ESYA.el_asa.eskiFiyat, ESYA.el_asa.fiyat], [350, 880]);
  assert.strictEqual(ESYA.kar_damla.fiyat, 0);
  assert.strictEqual(ESYA.el_lego.fiyat, 600);
  assert.ok(ESYA_LISTE.every(e => e.fiyat % 10 === 0 && e.fiyat >= e.eskiFiyat), 'yuvarlama');
});

test('her karakterin çizimi var', () => {
  Object.values(ESYA).filter(e => e.kat === 'karakter').forEach(e => assert.strictEqual(typeof KARAKTER_CIZ[e.id], 'function', e.id));
});

test('avatar her çağrıda farklı id üretir', () => {
  const id = s => s.match(/id="([^"]+)"/)[1];
  assert.notStrictEqual(id(avatar({})), id(avatar({})));
});

test('el eşyası giyilince karakterin kendi elindeki eşya kalkar (üst üste binmez)', () => {
  [['ins_kral', 'M150 184 L162 104'], ['ins_kralice', 'M150 184 L162 104'], ['ogr_yesim', 'x="142" y="158"'], ['ogr_derya', 'x="140" y="156"'], ['ogr_meryem', 'x="146" y="132"']].forEach(([k, iz]) => {
    assert.ok(avatarHam({karakter: k}).includes(iz), k);
    const s = avatarHam({karakter: k, el: 'el_kalem'});
    assert.ok(!s.includes(iz) && s.includes(ESYA.el_kalem.svg), k);
  });
});

test('yılbaşı: 15 eşya kendi sekmesinde, her biri gerçek bir katmanda, zamsız son fiyat', () => {
  const y = ESYA_LISTE.filter(e => e.yilbasi);
  assert.strictEqual(y.length, 15);
  assert.strictEqual(KATEGORI.some(([k]) => k === 'yilbasi'), yilbasiMi());   // sekme yalnız yılbaşı döneminde
  y.forEach(e => { assert.ok(['karakter', 'arka', 'sapka', 'gozluk', 'yaka', 'pelerin', 'el'].includes(e.kat), e.id); assert.strictEqual(e.fiyat, e.eskiFiyat, e.id); });
  ['kar_kardanadam', 'kar_rengeyik', 'ins_elf', 'kar_kurabiye'].forEach(id => { assert.strictEqual(ESYA[id].kat, 'karakter', id); assert.ok(avatarHam({karakter: id}).includes('</svg>'), id); });
});

test('Batıkan Öğretmenin LEGO parçası çizime gömülü değil: el_lego ile giyilir, çıkarılınca elde LEGO kalmaz', () => {
  assert.ok(!KARAKTER_CIZ.ogr_batikan(ESYA.ogr_batikan.c2).includes('<!--el-->'));
  assert.ok(avatarHam({karakter: 'ogr_batikan', el: 'el_lego'}).includes(ESYA.el_lego.svg));
});

test('yılbaşı dönemi 3 Ocak 2027 bitince kapanır; satılmayan yılbaşı eşyası yalnız sahibine görünür', () => {
  const son = new Date(2027, 0, 3, 23, 59).getTime(), sonra = new Date(2027, 0, 4).getTime();
  assert.ok(yilbasiMi(son)); assert.ok(!yilbasiMi(sonra));
  const e = ESYA.sapka_noel, bos = new Set(), var_ = new Set([e.id]);
  assert.ok(satista(e, bos, son)); assert.ok(!satista(e, bos, sonra)); assert.ok(satista(e, var_, sonra));
  assert.ok(satista(ESYA.kar_kurbaga, bos, sonra));   // yılbaşı olmayan her zaman satışta
});

test('Kardan adam hediyeleri: ucuz yılbaşı aksesuarları', () => {
  assert.ok(NOEL_HEDIYE.length >= 4);
  NOEL_HEDIYE.forEach(id => { const e = ESYA[id]; assert.ok(e.yilbasi && e.fiyat <= 400 && !['karakter', 'arka'].includes(e.kat), id); });
});

test('noelSoru: 4 farklı pozitif tam sayı seçenek, biri doğru cevap; metin güvenli', () => {
  for (let i = 0; i < 500; i++) {
    const q = noelSoru();
    assert.ok(typeof q.metin === 'string' && q.metin.length > 10 && !/[<>"`&]/.test(q.metin), q.metin);
    assert.strictEqual(q.secenek.length, 4); assert.strictEqual(new Set(q.secenek).size, 4, q.secenek.join());
    q.secenek.forEach(v => assert.ok(Number.isInteger(v) && v > 0, q.metin + ' ' + v));
    assert.ok(q.secenek.includes(q.cevap));
  }
});
