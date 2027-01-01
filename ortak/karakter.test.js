// node --test ortak/  — tarayıcı betiğini vm ile yükleyip karakter çizimlerini dener.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
// const ile tanımlananlar küresel nesneye düşmez; aynı bağlamda bir ifadeyle dışarı alınır.
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, 'karakter.js'), 'utf8'), ctx);
const {ESYA_LISTE, ESYA, KARAKTER_CIZ, KATEGORI, avatar, avatarHam, yilbasiMi, satista, NOEL_HEDIYE, noelSoru, ampulYazi, misafirEkle} = vm.runInContext('({ESYA_LISTE, ESYA, KARAKTER_CIZ, KATEGORI, avatar, avatarHam, yilbasiMi, satista, NOEL_HEDIYE, noelSoru, ampulYazi, misafirEkle})', ctx);

test('avatarHam tam bir SVG döndürür', () => {
  const s = avatarHam({});
  assert.ok(s.startsWith('<svg'));
  assert.ok(s.trim().endsWith('</svg>'));
});

test('143 eşya var (6 kış + 6 klasik evcil hayvan dahil), öğretmen karakterleri de ESYA içinde', () => {
  assert.strictEqual(ESYA_LISTE.length, 143);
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
  [['ins_kral', 'M150 184 L162 104'], ['ins_kralice', 'M150 184 L162 104'], ['ogr_yesim', 'x="142" y="158"'], ['ogr_derya', 'x="140" y="156"'], ['ogr_meryem', 'x="146" y="132"'], ['ogr_nihan', 'x="143" y="157"']].forEach(([k, iz]) => {
    assert.ok(avatarHam({karakter: k}).includes(iz), k);
    const s = avatarHam({karakter: k, el: 'el_kalem'});
    assert.ok(!s.includes(iz) && s.includes(ESYA.el_kalem.svg), k);
  });
});

test('yılbaşı: 16 eşya kendi sekmesinde, her biri gerçek bir katmanda, zamsız son fiyat', () => {
  const y = ESYA_LISTE.filter(e => e.yilbasi);
  assert.strictEqual(y.length, 16);
  assert.strictEqual(KATEGORI.some(([k]) => k === 'yilbasi'), yilbasiMi());   // sekme yalnız yılbaşı döneminde
  y.forEach(e => { assert.ok(['karakter', 'arka', 'sapka', 'gozluk', 'yaka', 'pelerin', 'el'].includes(e.kat), e.id); assert.strictEqual(e.fiyat, e.eskiFiyat, e.id); });
  ['kar_kardanadam', 'kar_rengeyik', 'ins_elf', 'kar_kurabiye'].forEach(id => { assert.strictEqual(ESYA[id].kat, 'karakter', id); assert.ok(avatarHam({karakter: id}).includes('</svg>'), id); });
});

test('Nihan Öğretmen: bukleli saç yalnız onda, dükkânda öğrenciye seçenek değil', () => {
  const iz = 'M130 74 Q148 62';
  assert.ok(avatarHam({karakter: 'ogr_nihan'}).includes(iz) && !avatarHam({karakter: 'ogr_yesim'}).includes(iz));
  const bicimler = vm.runInContext('SAC_BICIM', ctx); assert.ok(![...bicimler.kiz, ...bicimler.erkek].some(([k]) => k === 'bukleli'));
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

test('noelSoru ve kediSoru (Azman): 4 farklı pozitif tam sayı seçenek, biri doğru cevap; metin güvenli', () => {
  const kediSoru = vm.runInContext('kediSoru', ctx), metinler = new Set();
  for (let i = 0; i < 1000; i++) {
    const q = i % 2 ? kediSoru() : noelSoru(); if (i % 2) metinler.add(q.metin.slice(0, 12));
    assert.ok(typeof q.metin === 'string' && q.metin.length > 10 && !/[<>"`&]/.test(q.metin), q.metin);
    assert.strictEqual(q.secenek.length, 4); assert.strictEqual(new Set(q.secenek).size, 4, q.secenek.join());
    q.secenek.forEach(v => assert.ok(Number.isInteger(v) && v > 0, q.metin + ' ' + v));
    assert.ok(q.secenek.includes(q.cevap));
  }
  assert.ok(metinler.size >= 10, 'kedi soruları çeşitli');
});

test('şapka/kolye giyilince karakterin kendi başlığı ve madalyonu/atkısı kalkar', () => {
  [['ins_ressam', '#be123c'], ['ins_itfaiyeci', 'M58 92 Q60 50'], ['ins_pilot', 'M60 84 Q62 54'], ['ins_kral', 'M62 76 L58 30'], ['ins_kralice', 'M66 76 L70 42'], ['ins_astronot', 'r="46"'], ['ins_elf', 'M62 82 Q70 34']].forEach(([k, iz]) => {
    assert.ok(avatarHam({karakter: k}).includes(iz), k);
    assert.ok(!avatarHam({karakter: k, sapka: 'sapka_kep'}).includes(iz), k);
  });
  assert.ok(avatarHam({karakter: 'ins_elf', sapka: 'sapka_kep'}).includes('M64 98 L42 82'), 'elf kulakları kalır');
  [['ins_kral', 'cy="174" r="11"'], ['kar_kardanadam', 'M66 132 Q100 146']].forEach(([k, iz]) => {
    assert.ok(avatarHam({karakter: k}).includes(iz), k);
    assert.ok(!avatarHam({karakter: k, yaka: 'yaka_papyon'}).replace(ESYA.yaka_papyon.svg, '').includes(iz), k);
  });
});

test('ampulYazi: KANTİN harflerinin her ampulü çizilir ve kutuya sığar', () => {
  const s = ampulYazi('KANTİN', 100, 50, 132, 28), xs = [...s.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="[\d.]+" fill="#fef3c7"/g)];
  assert.strictEqual(xs.length, 14 + 18 + 17 + 11 + 10 + 17);
  xs.forEach(([, x, y]) => { assert.ok(x >= 34 && x <= 166, x); assert.ok(y >= 36 && y <= 64, y); });
});

test('evcil hayvanlar: kendi sekmesi, avatarda çizilir, Kar Tilkisi satılmaz', () => {
  const ev = ESYA_LISTE.filter(e => e.kat === 'evcil');
  assert.strictEqual(ev.length, 12);
  assert.ok(KATEGORI.some(([k]) => k === 'evcil'));
  ev.forEach(e => { assert.ok(e.ciz && e.svg.includes(e.ciz), e.id); assert.ok(e.fiyat >= 500 && e.fiyat <= 1500, e.id); });
  assert.ok(avatarHam({evcil: 'evcil_penguen'}).includes(ESYA.evcil_penguen.ciz));
  assert.ok(!satista(ESYA.evcil_tilki, new Set()));
  assert.ok(satista(ESYA.evcil_tilki, new Set(['evcil_tilki'])));
  assert.ok(satista(ESYA.evcil_penguen, new Set()));
  const mart = new Date(2027, 2, 1).getTime();   // kış hayvanları 28 Şubat'tan sonra kalkar, klasikler kalır
  assert.ok(satista(ESYA.evcil_penguen, new Set(), mart - 1));
  assert.ok(!satista(ESYA.evcil_penguen, new Set(['evcil_penguen']), mart));
  assert.ok(satista(ESYA.evcil_kedi, new Set(), mart));
  assert.strictEqual(ESYA_LISTE.filter(e => e.raf === 'klasik').length, 6);
  assert.ok(ESYA_LISTE.filter(e => e.kat === 'evcil').every(e => e.ciz && ['kis', 'klasik'].includes(e.raf)));
});

test('misafir öğrenci: öğretmenler arasına girer, yetkisi ayrı; bozuk kayıt ve öğretmen adı atlanır', () => {
  const l = {'AD SOYAD': {etiket: 'Öğretmen'}};
  misafirEkle(l, {'İlk Ikinci Deneme': 'ogr_rob1', 'Ad Soyad': 'ogr_rob2', 'Bozuk Kayıt': 'yok', 'Bozuk Iki': 'constructor'}, ['5-A']);
  assert.deepStrictEqual(Object.keys(l), ['AD SOYAD', 'İLK IKİNCİ DENEME']);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(l['İLK IKİNCİ DENEME'])), {siniflar: ['5-A'], etiket: 'İlk Ikinci D.', kar: 'ogr_rob1', misafir: true, jeton: 10000});
  assert.strictEqual(l['AD SOYAD'].etiket, 'Öğretmen');
  misafirEkle(l, null, []);
  const sac = ['ogr_rob1', 'ogr_rob2', 'ogr_rob3'].map(k => avatarHam({karakter: k}));
  assert.strictEqual(new Set(sac).size, 3);
  sac.forEach(s => assert.ok(!/undefined|NaN/.test(s)));
});
test('görünen adlarda yılbaşı/Noel sözcüğü yok', () => {
  ESYA_LISTE.forEach(e => assert.ok(!/yılbaşı|noel|yeni yıl/i.test(e.ad || ''), e.ad));
  assert.ok(!KATEGORI.some(([, ad]) => /yılbaşı/i.test(ad)));
  for (let i = 0; i < 200; i++) assert.ok(!/yılbaşı|noel|yeni yıl|hediye/i.test(noelSoru().metin));
});
