// node --test oyunlar/yazili_arenasi/  — Yazılı Arenası 5 ve 6: seviyeler (Kolay, Orta, Zor) ve bireysel karışım.
// Soru kodu sayfanın içinden okunur; yeni soruların cevabı soru metninden, üreteçten bağımsız yeniden hesaplanır.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function oyun(dosya) {
  const h = fs.readFileSync(path.join(__dirname, dosya), 'utf8').replace(/\r/g, '');
  const bas = Math.min(h.indexOf('const ArenaPool ='), h.indexOf('function makeQuestion('));
  const son = h.lastIndexOf('/* ====', h.indexOf('OYUN DURUM DEĞİŞKENLERİ'));
  const c = vm.createContext({ localStorage: { getItem: () => null, setItem() {} } });
  vm.runInContext(h.slice(bas, son) + ';this.sor = getQuestions; this.havuz = generateQuestionPool; this.sabit = generateStaticPool;', c);
  return c;
}

const sayilar = m => (m.match(/\d+/g) || []).map(Number);
const ilk = m => sayilar(m)[0];
const obeb = (a, b) => { for (let i = Math.min(a, b); ; i--) if (a % i === 0 && b % i === 0) return i; };
const okek = (a, b) => { for (let i = 1; ; i++) if (i % a === 0 && i % b === 0) return i; };
const carpanlar = n => Array.from({ length: n }, (_, i) => i + 1).filter(i => n % i === 0);
const asal = n => carpanlar(n).length === 2;
const asalCarpanlar = n => carpanlar(n).filter(asal).join();
const US = { '²': 2, '³': 3, '⁴': 4, '⁵': 5 };
const usluDeger = s => s.split(' · ').reduce((c, p) => c * ilk(p) ** (US[p.slice(-1)] || 1), 1);
const usluAsal = s => s.split(' · ').every(p => asal(ilk(p)));
const kesir = s => { const [a, b] = sayilar(s.split('(')[0]); return s.includes('/') ? a / b : a; };
const acilim = s => s.split(' + ').reduce((t, p) => { const n = sayilar(p); return t + (p.includes('/') ? n[0] / n[2] : n[0] * n[1]); }, 0);
const esit = (a, b) => Math.abs(a - b) < 1e-9;
const BASAMAK = ['onlar', 'birler', 'onda birler', 'yüzde birler'];

// Yeni soru tipi → "bu seçenek doğru mu?" Her soruda dört seçenekten yalnız biri doğru çıkmalı.
const COZ = {
  'yazili_arenasi.html': {
    'Çapın Yarısı': (m, s) => ilk(s) * 2 === ilk(m),
    'Ters Açı (Şekil)': (m, s) => ilk(s) === ilk(m),
    'Doğru Üzerinde İki Açı': (m, s) => ilk(s) + sayilar(m)[1] === 180
  },
  'yazili_arenasi_6.html': {
    'Küçük Sayının Çarpanı': (m, s) => ilk(m) % ilk(s) === 0,
    'Çarpan mı, Değil mi': (m, s) => ilk(m) % ilk(s) !== 0,
    'Bütün Çarpanlar': (m, s) => carpanlar(ilk(m)).join() === sayilar(s).join(),
    'Sayının Katı': (m, s) => ilk(s) === sayilar(m)[0] * sayilar(m)[1],
    'Hangisi Katıdır': (m, s) => ilk(s) % ilk(m) === 0,
    'Dikdörtgenin Kenarı': (m, s) => ilk(s) * sayilar(m)[1] === sayilar(m)[0],
    'Kaç Çarpanı Var': (m, s) => ilk(s) === carpanlar(ilk(m)).length,
    'İki Basamaklı Sayılar': (m, s) => ilk(s) % ilk(m) === 0,
    'Rakamları Toplama': (m, s) => ilk(s) === Math.floor(ilk(m) / 10) + ilk(m) % 10,
    'Kalanı Bulma': (m, s) => ilk(s) === sayilar(m)[0] % sayilar(m)[1],
    '9 Kuralıyla A Rakamı': (m, s) => Number(m.match(/\d*A\d*/)[0].replace('A', s)) % 9 === 0,
    'Küçük Asal Sayılar': (m, s) => asal(ilk(s)),
    'Asal Olmayan Küçük Sayı': (m, s) => !asal(ilk(s)),
    'Çarpan Ağacını Tamamlama': (m, s) => { const [n, a, b] = sayilar(m); return a * b * ilk(s) === n && asal(ilk(s)); },
    'Küçük Sayının Asal Çarpanları': (m, s) => sayilar(s).join() === asalCarpanlar(ilk(m)),
    '50\'ye Kadar Asal Sayılar': (m, s) => asal(ilk(s)),
    '50\'ye Kadar Asal Olmayan': (m, s) => !asal(ilk(s)),
    'Asal Çarpanları Bulma': (m, s) => sayilar(s).join() === asalCarpanlar(ilk(m)),
    'Asal Çarpanların Çarpımı (Üslü)': (m, s) => usluDeger(s) === ilk(m) && usluAsal(s),
    'Ortak Bölen Bulma': (m, s) => sayilar(m)[0] % ilk(s) === 0 && sayilar(m)[1] % ilk(s) === 0,
    'En Büyük Ortak Bölen': (m, s) => ilk(s) === obeb(...sayilar(m)),
    'Ortak Kat Bulma': (m, s) => ilk(s) % sayilar(m)[0] === 0 && ilk(s) % sayilar(m)[1] === 0,
    'En Küçük Ortak Kat': (m, s) => ilk(s) === okek(...sayilar(m)),
    'Yanıp Sönen İki Lamba': (m, s) => ilk(s) === okek(...sayilar(m)),
    'Kurdele Kesme': (m, s) => ilk(s) === obeb(...sayilar(m)),
    'İki Sayının EBOB\'u': (m, s) => ilk(s) === obeb(...sayilar(m)),
    'Eşit Uzunlukta İpler': (m, s) => ilk(s) === obeb(...sayilar(m)),
    'Az Denemeli Deney': (m, s) => esit(kesir(s), sayilar(m)[1] / sayilar(m)[0]),
    'Deneme Sayısı': (m, s) => ilk(s) === sayilar(m)[0],
    'Öteki Sonuç': (m, s) => ilk(s) === sayilar(m)[0] - sayilar(m)[1],
    'Sadeleşen Deneysel Olasılık': (m, s) => esit(kesir(s), sayilar(m)[1] / sayilar(m)[0]),
    'Basamağın Adı': (m, s) => { const [a, b, r] = sayilar(m); return BASAMAK[`${a}${b}`.indexOf(r)] === s.toLocaleLowerCase('tr'); },
    'Hangi Rakam': (m, s) => `${sayilar(m)[0]}${sayilar(m)[1]}`[BASAMAK.indexOf(m.match(/sayısında (.+?) basamağında/)[1])] === s,
    'Kısa Çözümleme': (m, s) => esit(acilim(s), Number(m.match(/\d,\d/)[0].replace(',', '.'))),
    'Kısa Çözümlemeden Sayı': (m, s) => esit(acilim(m.match(/hâli (.+?) olan/)[1]), Number(s.replace(',', '.')))
  }
};
const TUR = 250;

// Beklenen [kolay, orta, zor] sayıları: 5. sınıf havuzunun yarıya yakını zaten kolay, 6. sınıfınkinde kolay soru yok denecek kadar az.
for (const [dosya, enBuyuk, ortaPay, bireyselPay] of [['yazili_arenasi.html', 180, [11, 11, 0], [9, 5, 1]], ['yazili_arenasi_6.html', 100, [7, 15, 0], [4, 7, 4]]]) {
  const o = oyun(dosya);
  const kaz = [...new Set(o.havuz().map(q => q.badge.split(' ')[0]))].sort();
  const say = (qs, sev) => qs.filter(q => q.sev === sev).length;
  const oyunlar = {};   // her seviye bir kez üretilir
  const oyna = (n, seviye) => oyunlar[n + seviye] ||= Array.from({ length: TUR }, () => o.sor(n, seviye));

  test(`${dosya}: grup kolayda 22 sorunun hepsi kolay`, () => {
    for (const qs of oyna(22, 'kolay')) assert.equal(say(qs, 1), 22);
  });

  test(`${dosya}: kolay sorularda büyük sayı yok`, () => {
    for (const q of oyna(22, 'kolay').flat()) assert.ok(sayilar(q.text).every(s => s <= enBuyuk), q.text);
  });

  test(`${dosya}: grup ortada ${ortaPay} kolay, orta, zor soru var`, () => {
    for (const qs of oyna(22, 'orta')) assert.deepEqual([say(qs, 1), say(qs, 2), say(qs, 3)], ortaPay);
  });

  test(`${dosya}: grup zor bugünkü havuzdur, yeni sorular karışmaz`, () => {
    const yeni = Object.keys(COZ[dosya]);
    const qs = oyna(22, 'zor').flat();
    assert.ok(qs.some(q => q.sev === 3));
    for (const q of qs) assert.ok(!yeni.includes(q.badge.split(' · ')[1]), q.badge);
  });

  test(`${dosya}: bireyselde ${bireyselPay} kolay, orta, zor soru var`, () => {
    for (const qs of oyna(15, 'bireysel')) assert.deepEqual([say(qs, 1), say(qs, 2), say(qs, 3)], bireyselPay);
  });

  test(`${dosya}: kolay < orta < zor, bireysel de bütün havuzdan kolay`, () => {
    const zorluk = (n, seviye) => oyna(n, seviye).flat().reduce((t, q) => t + q.sev, 0) / (n * TUR);
    assert.ok(zorluk(22, 'kolay') + 0.1 < zorluk(22, 'orta') && zorluk(22, 'orta') + 0.1 < zorluk(22, 'zor'), `${zorluk(22, 'orta')} ${zorluk(22, 'zor')}`);
    assert.ok(zorluk(15, 'bireysel') + 0.1 < zorluk(15, 'zor'), `${zorluk(15, 'bireysel')} ${zorluk(15, 'zor')}`);
  });

  test(`${dosya}: elle yazılmış soruların dört seçeneği de gerçek`, () => {
    const kotu = o.sabit().filter(q => new Set([q.correct, ...q.distractors]).size < 4 || q.distractors.some(d => /^Seçenek /.test(d)));
    assert.deepEqual(kotu.map(q => q.text), []);
  });

  test(`${dosya}: her oyunda bütün kazanımlar var, soru tekrarı yok, dört farklı seçenek var`, () => {
    for (const [n, seviye] of [[22, 'kolay'], [22, 'orta'], [22, 'zor'], [15, 'bireysel']]) {
      for (const qs of oyna(n, seviye)) {
        assert.equal(qs.length, n);
        assert.deepEqual([...new Set(qs.map(q => q.kaz))].sort(), kaz);
        assert.equal(new Set(qs.map(q => q.text)).size, n);
        for (const q of qs) {
          const s = [q.correct, ...q.distractors];
          assert.equal(new Set(s).size, 4, q.text);
          assert.ok(!s.some(x => /^(Hiçbiri \(|Seçenek )|NaN|undefined/.test(x)), `${q.text} → ${s}`);
        }
      }
    }
  });

  test(`${dosya}: yeni soruların cevabı doğru ve tek`, () => {
    const gorulen = new Set();
    for (const q of oyna(22, 'kolay').concat(oyna(22, 'orta')).flat()) {
      const ad = q.badge.split(' · ').slice(1).join(' · '), dogruMu = COZ[dosya][ad];
      if (!dogruMu) continue;
      gorulen.add(ad);
      assert.deepEqual([q.correct, ...q.distractors].filter(s => dogruMu(q.text, s)), [q.correct], `${q.badge}: ${q.text} → ${q.correct} | ${q.distractors}`);
    }
    assert.deepEqual(Object.keys(COZ[dosya]).filter(a => !gorulen.has(a)), []);
  });
}
