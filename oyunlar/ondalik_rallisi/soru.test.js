// node --test oyunlar/ondalik_rallisi/  — Ondalık Rallisi soru motoru.
const test = require('node:test');
const assert = require('node:assert');
const { sayiYaz, cevapOku, cevapDogruMu, soruUret, sinifSoruUret } = require('./soru.js');

const ZORLUKLAR = ['kolay', 'orta', 'zor'];
const binde = s => cevapOku(s);
const ondalikBasamak = s => (s.split(',')[1] || '').length;

// metin: "A + B = ?", "A − B = ?", "A × K = ?", "A ÷ K = ?", "? × K = R"
function coz(metin) {
  let m = metin.match(/^([\d,]+) ([+−×÷]) ([\d,]+) = \?$/);
  if (m) {
    const a = binde(m[1]), b = m[3];
    if (m[2] === '+') return { sonuc: a + binde(b), terimler: [m[1], b], islem: '+' };
    if (m[2] === '−') return { sonuc: a - binde(b), terimler: [m[1], b], islem: '−' };
    if (m[2] === '÷') return { sonuc: a / Number(b), terimler: [m[1]], islem: '÷', carpan: Number(b) };
    return { sonuc: a * Number(b), terimler: [m[1]], islem: '×', carpan: Number(b) };
  }
  m = metin.match(/^\? × (\d+) = ([\d,]+)$/);
  assert.ok(m, 'tanınmayan metin: ' + metin);
  return { sonuc: binde(m[2]) / Number(m[1]), terimler: [m[2]], islem: 'ters', carpan: Number(m[1]) };
}

test('sayiYaz virgülle ve binlik ayırıcısız yazar', () => {
  assert.strictEqual(sayiYaz(450), '0,45');
  assert.strictEqual(sayiYaz(2300000), '2300');
  assert.strictEqual(sayiYaz(6), '0,006');
  assert.strictEqual(sayiYaz(10000), '10');
});

test('cevapOku virgül ve noktayı kabul eder, geçersize null döner', () => {
  assert.strictEqual(cevapOku('0,45'), 450);
  assert.strictEqual(cevapOku('0.45'), 450);
  assert.strictEqual(cevapOku(' 45 '), 45000);
  assert.strictEqual(cevapOku(',5'), 500);
  assert.strictEqual(cevapOku('abc'), null);
  assert.strictEqual(cevapOku(''), null);
});

test('aynı sayının farklı yazılışları doğru sayılır', () => {
  assert.ok(cevapDogruMu('2300', 2300000));
  assert.ok(cevapDogruMu('2.300', 2300000));      // binlik ayırıcı
  assert.ok(cevapDogruMu('2.300', 2300));         // ondalık nokta: 2,3 = 2,300
  assert.ok(cevapDogruMu('1.234,5', 1234500));
  assert.ok(cevapDogruMu('0,5000', 500));         // sondaki sıfırlar
  assert.ok(cevapDogruMu('0,50', 500));
  assert.ok(cevapDogruMu('007,5', 7500));
  assert.ok(cevapDogruMu('4,', 4000));
  assert.ok(cevapDogruMu(' 3 , 5 ', 3500));       // boşluk
  assert.ok(!cevapDogruMu('0,5001', 500));
  assert.ok(!cevapDogruMu('2.30', 2300000));      // binlik grup 3 basamak olmalı
  assert.ok(!cevapDogruMu('1,2,3', 1200));
  assert.ok(!cevapDogruMu('', 0));
});

for (const z of ZORLUKLAR) {
  test(`${z}: şıklar ve cevap tutarlı`, () => {
    for (let i = 0; i < 2000; i++) {
      const s = soruUret(z, []);
      assert.strictEqual(s.siklar.length, 3, s.metin);
      assert.strictEqual(new Set(s.siklar).size, 3, s.metin + ' ' + s.siklar);
      assert.ok(s.siklar.every(x => Number.isInteger(x) && x >= 0), s.metin + ' ' + s.siklar);
      assert.strictEqual(s.siklar.filter(x => x === s.cevap).length, 1, s.metin);
      assert.strictEqual(coz(s.metin).sonuc, s.cevap, s.metin);
      assert.ok(['topla', 'cikar', 'carp', 'ters', 'bol'].includes(s.tur));
    }
  });

  test(`${z}: yarısı kadarı çarpma`, () => {
    let carpma = 0;
    for (let i = 0; i < 2000; i++) if (['carp', 'ters', 'bol'].includes(soruUret(z, []).tur)) carpma++;
    assert.ok(carpma >= 700 && carpma <= 1300, 'çarpma sayısı ' + carpma);
  });

  test(`${z}: görülen sorular tekrar gelmez`, () => {
    const gorulen = [];
    for (let i = 0; i < 200; i++) gorulen.push(soruUret(z, gorulen).anahtar);
    assert.strictEqual(new Set(gorulen).size, 200, 'üretim sırasında tekrar');
    for (let i = 0; i < 300; i++) assert.ok(!gorulen.includes(soruUret(z, gorulen).anahtar));
  });

  test(`${z}: havuz geniş`, () => {
    const farkli = new Set();
    for (let i = 0; i < 2000; i++) farkli.add(soruUret(z, []).anahtar);
    assert.ok(farkli.size >= 400, 'farklı soru ' + farkli.size);
  });
}

test('çarpmada yanlış şıklar virgülün bir basamak kaymış hâli', () => {
  for (const z of ZORLUKLAR) for (let i = 0; i < 2000; i++) {
    const s = soruUret(z, []);
    if (!['carp', 'ters', 'bol'].includes(s.tur) || s.cevap % 10 !== 0) continue;
    assert.deepStrictEqual([...s.siklar].sort((a, b) => a - b), [s.cevap / 10, s.cevap, s.cevap * 10], s.metin);
  }
});

test('kolay: en çok 1 ondalık basamak, çarpan yalnız 10 ya da 100', () => {
  for (let i = 0; i < 2000; i++) {
    const c = coz(soruUret('kolay', []).metin);
    c.terimler.forEach(t => assert.ok(ondalikBasamak(t) <= 1, t));
    if (c.carpan) assert.ok([10, 100].includes(c.carpan), String(c.carpan));
  }
});

test('zor: 1000 ile çarpma ve ters soru çıkar', () => {
  const turler = new Set(), carpanlar = new Set();
  for (let i = 0; i < 2000; i++) {
    const s = soruUret('zor', []);
    turler.add(s.tur);
    const c = coz(s.metin); if (c.carpan) carpanlar.add(c.carpan);
  }
  assert.ok(turler.has('ters'));
  assert.ok(carpanlar.has(1000));
});

test('sinifSoruUret aynı biçimde soru verir ve kendi içinde tekrar etmez', () => {
  const anahtarlar = new Set();
  for (let i = 0; i < 22; i++) {
    const s = sinifSoruUret('orta');
    assert.strictEqual(coz(s.metin).sonuc, s.cevap);
    anahtarlar.add(s.anahtar);
  }
  assert.strictEqual(anahtarlar.size, 22);
});

test('her zorlukta 10, 100, 1000 ile kısa yoldan bölme çıkar', () => {
  const bolenler = { kolay: new Set(), orta: new Set(), zor: new Set() };
  for (const z of ZORLUKLAR) for (let i = 0; i < 3000; i++) {
    const s = soruUret(z, []);
    if (s.tur !== 'bol') continue;
    const c = coz(s.metin);
    assert.ok(Number.isInteger(s.cevap) && s.cevap > 0, s.metin);
    bolenler[z].add(c.carpan);
  }
  assert.ok(bolenler.kolay.has(10), 'kolay ÷10 yok');
  assert.ok(bolenler.orta.has(100), 'orta ÷100 yok');
  assert.ok(bolenler.zor.has(1000), 'zor ÷1000 yok');
});
