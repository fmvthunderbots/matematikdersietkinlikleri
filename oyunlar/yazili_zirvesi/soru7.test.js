// node --test oyunlar/yazili_zirvesi/  — Yazılı Zirvesi 7. sınıf soru motoru.
// Cevaplar soru metninden ve şekilden, üreteçten bağımsız bir yolla yeniden hesaplanır.
const test = require('node:test');
const assert = require('node:assert');
const { HAVUZ, KONULAR, Y, denemeUret, grupUret, cevapDogruMu, cevapYaz } = require('./soru7.js');

const N = 400;
const duz = h => String(h).replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
const yakin = (a, b) => Math.abs(a - b) < 1e-7;
const deger = m => { m = duz(m).trim().replace(/\u00a0/g, ''); assert.match(m, /^\d+(,\d+)?$/, m); return +m.replace(',', '.'); };   // "12 500", "2,5"
const S = m => (duz(m).match(/\d{1,3}(?:\u00a0\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g) || []).map(deger);
const kalin = s => [...s.metin.matchAll(/<b>(.*?)<\/b>/g)].flatMap(x => S(x[1]));   // yalnız vurgulanan veriler
const alti = s => s.metin.match(/<u>(.*?)<\/u>/)[1];
const tekSik = (s, f) => { const u = s.siklar.filter(f); assert.strictEqual(u.length, 1, duz(s.metin) + ' ' + s.siklar.map(duz)); return u[0]; };
const toplam = l => l.reduce((a, b) => a + b, 0);
const carp = l => l.reduce((a, b) => a * b, 1);
const satir = s => [...s.sekil.matchAll(/<tr>(.*?)<\/tr>/g)].map(x => [...x[1].matchAll(/<td>(.*?)<\/td>/g)].map(y => y[1])).filter(x => x.length);
// Prizma ve açınım şeklindeki ölçü etiketleri ("12 cm", "2,5 m"); soru işaretli etiket okunmaz
const olcu = s => [...s.sekil.matchAll(/central">([\d,]+) (?:cm|m)</g)].map(x => deger(x[1]));
const yuzeyA = ([a, b, c]) => 2 * (a * b + a * c + b * c);
const ayritlar = m => m.split(' × ').map(Number);
const F = { 'm³': 1e6, 'dm³': 1e3, 'cm³': 1, 'mm³': 1e-3, L: 1e3, dL: 100, cL: 10, mL: 1 };
const mik = m => { const x = duz(m).trim().match(/^(.+?) (m³|dm³|cm³|mm³|L|dL|cL|mL)$/); assert.ok(x, m); return deger(x[1]) * F[x[2]]; };
// Veri: tablo satırındaki değerler
const veriler = s => satir(s)[0].slice(1).map(deger);
const ort = l => toplam(l) / l.length;
const ortanca = l => { const s = [...l].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const acik = l => Math.max(...l) - Math.min(...l);
const sapma = l => { const m = ort(l); return toplam(l.map(x => Math.abs(x - m))) / l.length; };
const tepe = l => { const c = new Map(); l.forEach(x => c.set(x, (c.get(x) || 0) + 1)); const m = Math.max(...c.values()), t = [...c].filter(([, v]) => v === m); assert.strictEqual(t.length, 1, 'tek tepe değer yok: ' + l); assert.ok(m > 1); return t[0][0]; };
const OLC = { 'aritmetik ortalaması': ort, 'ortancası': ortanca, 'açıklığı': acik };
const turu = x => /uzunluk|miktar|sıcaklı|kütle|süre|tüketim/.test(x) ? 'nicel (sürekli)' : /sayıları$/.test(x) ? 'nicel (kesikli)' : 'kategorik';

const COZ = {
  yuzeyHesap: s => yuzeyA(olcu(s)),
  kupYuzey: s => 6 * kalin(s)[0] ** 2,
  acinimAlan: s => { const l = olcu(s); assert.strictEqual(l.length, 3); return yuzeyA(l); },
  enBuyukYuz: s => { const [a, b, c] = olcu(s), l = [a * b, a * c, b * c]; return alti(s).includes('büyük') ? Math.max(...l) : Math.min(...l); },
  karsiYuz(s) {
    const h = [...s.sekil.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([A-F])<\/text>/g)].map(x => ({ x: +x[1], y: +x[2], t: x[3] })), ys = [...new Set(h.map(p => p.y))].sort((a, b) => a - b);
    assert.strictEqual(h.length, 6); assert.strictEqual(ys.length, 3);
    const serit = h.filter(p => p.y === ys[1]).sort((a, b) => a.x - b.x).map(p => p.t), ust = h.find(p => p.y === ys[0]).t, alt = h.find(p => p.y === ys[2]).t, q = s.metin.match(/<b>([A-F])<\/b>/)[1], i = serit.indexOf(q);
    assert.deepStrictEqual(s.siklar, ['A', 'B', 'C', 'D']);
    return i >= 0 ? serit[(i + 2) % 4] : q === ust ? alt : ust;
  },
  acikKutu: s => { const [en, yuk, der] = olcu(s); return en * der + 2 * en * yuk + 2 * der * yuk; },
  kupDiz: s => { const [a, n] = kalin(s); return yuzeyA([n * a, a, a]); },
  ayritBul: s => { const [A, a, b] = kalin(s); return (A / 2 - a * b) / (a + b); },
  kesilenPrizma: s => { const [en, , der] = olcu(s); return 2 * en * der; },
  kupAyritBul: s => Math.sqrt(kalin(s)[0] / 6),
  ayritKat: s => { const k = kalin(s)[0]; return yuzeyA(olcu(s).map(x => x * k)); },

  hacimHesap: s => carp(olcu(s)),
  tabanYukseklik: s => carp(kalin(s)),
  kupHacim: s => kalin(s)[0] ** 3,
  eksikAyrit: s => { const l = olcu(s); assert.strictEqual(l.length, 2); return kalin(s)[0] / carp(l); },
  hacimSira: s => [...s.siklar].sort((a, b) => carp(ayritlar(a)) - carp(ayritlar(b))),
  kupAyritHacim: s => { const V = carp(kalin(s)), k = Math.round(Math.cbrt(V)); assert.strictEqual(k ** 3, V); return k; },
  katHacim: s => { const [p, q] = kalin(s); return carp(olcu(s)) * p * q; },
  ayniHacim: s => tekSik(s, x => carp(ayritlar(x)) === carp(olcu(s))),
  suYuksekligi: s => { const [a, b, V] = kalin(s); return V / (a * b); },

  birimCevir: s => mik(s.metin.match(/<b>(.*?)<\/b>/)[1]) / F[alti(s)],
  litreCevir: s => mik(s.metin.match(/<b>(.*?)<\/b>/)[1]) / F[alti(s)],
  esitHacim: s => { const v = mik(s.metin.match(/<b>(.*?)<\/b>/)[1]); return tekSik(s, x => yakin(mik(x), v)); },
  birimSirala: s => [...s.siklar].sort((a, b) => mik(a) - mik(b)),
  kutuLitre: s => carp(olcu(s)) / 1000,
  depoLitre: s => { assert.ok(/central">[\d,]+ m</.test(s.sekil)); return carp(olcu(s)) * 1000; },
  toplamHacim: s => toplam([...s.metin.matchAll(/<b>(.*?)<\/b>/g)].map(x => mik(x[1]))) / F[alti(s)],
  eksikBirim: s => { const [, a, b] = duz(s.metin).match(/^(.*?) = (.*?) ■/); return tekSik(s, x => yakin(mik(a), deger(b) * F[x])); },

  paketKagit: s => kalin(s)[0] - yuzeyA(olcu(s)),
  odaBoya: s => { const [a, b, c] = kalin(s); return 2 * (a + b) * c + (alti(s).includes('tavan') ? a * b : 0); },
  akvaryumSu: s => carp(kalin(s)) / 1000,
  musluk: s => { const [a, b, c, x] = kalin(s); return a * b * c / 1000 / x; },
  kamyonSefer: s => { const [a, b, c, T] = kalin(s); return T / (a * b * c); },
  torfViyol: s => { const [g1, g2, a, b, c, k, T] = kalin(s); return Math.ceil(g1 * g2 * a * b * c * k / 1000 / T - 1e-9); },
  yagmurDeposu: s => { const [a, b, c, h] = kalin(s); return a * b * (c - h) / 1000; },
  kutuYukseklik: s => { const [V, a, b] = kalin(s); return V * 1000 / (a * b); },
  havuzFayans: s => { const [a, b, c, p] = kalin(s); return (a * b + 2 * c * (a + b)) * p; },
  tasBatir: s => { const [a, b, k] = kalin(s); return k ** 3 / (a * b); },
  ambalajSec(s) {
    const l = satir(s).map(([ad, d]) => [ad, carp(ayritlar(d)), yuzeyA(ayritlar(d))]).sort((x, y) => x[2] - y[2]);
    assert.strictEqual(l[0][1], l[1][1], 'hacimler eşit değil'); assert.ok(l[0][2] < l[1][2]);
    return tekSik(s, x => x.startsWith(l[0][0] + ' kutu;') && S(x)[0] === l[0][2]);
  },

  ortalamaBul: s => ort(veriler(s)),
  ortancaBul: s => ortanca(veriler(s)),
  aciklikBul: s => acik(veriler(s)),
  tepeDeger: s => tepe(veriler(s)),
  turHangisi: s => tekSik(s, x => turu(x) === alti(s)),
  grafikOku: s => OLC[alti(s)]([...s.sekil.matchAll(/fill="#d62839" text-anchor="middle" dominant-baseline="central">([\d,]+)</g)].map(x => deger(x[1]))),
  cizgiGrafik: s => tekSik(s, x => / göre /.test(x)),
  temsilDeger: s => { const l = veriler(s); assert.ok(Math.max(...l) > 3 * ortanca(l), 'uç değer yok'); return tekSik(s, x => x.startsWith(`Ortanca: ${Y(ortanca(l))}.`)); },
  omsBul: s => sapma(veriler(s)),
  hatSec(s) {
    const L = kalin(s)[0], h = satir(s).map(([ad, ...v]) => [ad, v.map(deger)]), [iyi] = h.filter(([, v]) => Math.max(...v) < L), [kotu] = h.filter(([, v]) => Math.max(...v) > L);
    assert.ok(iyi && kotu); assert.ok(sapma(iyi[1]) < sapma(kotu[1]) && ort(iyi[1]) > ort(kotu[1]));
    return tekSik(s, x => x.startsWith(`${iyi[0]}; ortalama mutlak sapması küçük`));
  },
  eksikVeri: s => { const [n, m] = kalin(s), v = satir(s)[0].slice(1).filter(x => x !== '?').map(deger); assert.strictEqual(v.length, n - 1); return n * m - toplam(v); },
  yeniVeri: s => { const [n, m, x] = kalin(s); return (n * m + x) / (n + 1); },
  istikrarli(s) {
    const m = kalin(s)[0], l = satir(s).map(([ad, ...v]) => [ad, acik(v.map(deger)), ort(v.map(deger))]).sort((a, b) => a[1] - b[1]);
    l.forEach(x => assert.ok(yakin(x[2], m), 'ortalamalar eşit değil'));
    return tekSik(s, x => x.startsWith(`${l[0][0]}; açıklığı ${Y(l[0][1])},`));
  }
};

for (const [konu, h] of Object.entries(HAVUZ)) for (const [z, l] of Object.entries(h)) for (const f of l) {
  test(`${konu}/${z}/${f.name}`, () => {
    for (let i = 0; i < N; i++) {
      const s = f(), m = JSON.stringify(s);
      assert.ok(!/undefined|NaN|null|Infinity/.test(m), m.slice(0, 400));
      assert.ok(!/\d\.\d/.test([s.metin, s.cozum, s.siklar].map(duz)), 'noktalı ondalık: ' + m);
      assert.ok(s.cozum && s.metin && s.anahtar);
      if (s.tip === 'sayi') {
        assert.ok(s.cevap > 0 && Number.isInteger(Math.round(s.cevap * 1e7) / 1e4), `binde birden küçük basamak: ${s.cevap}`);   // tuş takımıyla rahat yazılır
        assert.ok(String(s.cevap).length <= 8 && cevapDogruMu(s, Y(s.cevap)), m); assert.ok(!cevapDogruMu(s, Y(s.cevap + 1)));
        assert.ok(duz(s.cozum).includes(Y(s.cevap)), `çözümde sonuç yok: ${duz(s.cozum)} / ${cevapYaz(s)}`);
      } else { assert.strictEqual(new Set(s.siklar).size, s.siklar.length, 'aynı şık: ' + s.siklar); assert.strictEqual(s.siklar.length, 4, m); }
      if (s.tip === 'sik') { assert.strictEqual(s.siklar.filter(x => x === s.cevap).length, 1); assert.ok(cevapDogruMu(s, s.cevap)); }
      if (s.tip === 'sira') { assert.ok(cevapDogruMu(s, [...s.cevap])); assert.ok(!cevapDogruMu(s, [...s.siklar])); }
      if (/^(Şekildeki|Açınım|Tablo|Sütun grafiğindeki)/.test(s.metin)) assert.ok(s.sekil, 'şekil yok: ' + s.metin);
      if (!COZ[f.name]) continue;
      const c = COZ[f.name](s);
      if (s.tip === 'sayi') assert.ok(yakin(c, s.cevap), `${duz(s.metin)} → ${c} ≠ ${s.cevap}`); else assert.deepStrictEqual(c, s.cevap, duz(s.metin));
    }
  });
}

test('bütün hesaplı tipler bağımsız denetleniyor', () => {
  const muaf = ['yuzeyIfade', 'hacimIfade', 'birimIfade', 'uygunBirim', 'veriIfade'];
  const adlar = Object.values(HAVUZ).flatMap(h => Object.values(h).flat().map(f => f.name));
  assert.strictEqual(new Set(adlar).size, adlar.length);
  assert.deepStrictEqual(adlar.filter(a => !COZ[a] && !muaf.includes(a)), []);
});

test('deneme 7 soru, Senaryo 3 dağılımında; grup 22 soru; tekrar yok', () => {
  assert.deepStrictEqual(Object.values(KONULAR).map(k => k.kod), ['MAT.7.4.2', 'MAT.7.4.4', 'MAT.7.4.5', 'MAT.7.4.6', 'MAT.7.6.1']);
  for (let i = 0; i < 200; i++) {
    const d = denemeUret(), g = grupUret(), say = l => Object.keys(KONULAR).map(k => l.filter(s => s.konu === k).length);
    assert.deepStrictEqual(say(d), [2, 1, 1, 1, 2]);
    assert.deepStrictEqual(say(g), [5, 4, 4, 4, 5]);
    for (const l of [d, g]) { assert.strictEqual(new Set(l.map(s => s.anahtar)).size, l.length); assert.strictEqual(new Set(l.map(s => s.kalip)).size, l.length); }
  }
});

const oyna = (oyunlar) => { const son = []; for (const uret of oyunlar) for (const s of uret([...son])) son.push(s.anahtar); return son; };
test('görülen soru yeniden gelmez: 60 bireysel, 20 grup, karışık', () => {
  for (const [ad, oyunlar] of [['bireysel', Array(60).fill(denemeUret)], ['grup', Array(20).fill(grupUret)], ['karışık', Array.from({ length: 40 }, (_, i) => i % 3 ? denemeUret : grupUret)]]) {
    const son = oyna(oyunlar); assert.strictEqual(new Set(son).size, son.length, ad);
  }
});
test('soru tipleri sırayla döner: 12 bireysel tırmanışta 57 tipin hepsi gelir', () => {
  for (let i = 0; i < 20; i++) assert.strictEqual(new Set(oyna(Array(12).fill(denemeUret)).map(a => a.split('|')[0])).size, 57);
});
