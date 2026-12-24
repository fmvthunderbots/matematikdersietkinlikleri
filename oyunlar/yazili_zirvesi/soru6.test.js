// node --test oyunlar/yazili_zirvesi/  — Yazılı Zirvesi 6. sınıf soru motoru.
// Cevaplar soru metninden ve şekilden, üreteçten bağımsız bir yolla yeniden hesaplanır.
const test = require('node:test');
const assert = require('node:assert');
const { HAVUZ, KONULAR, Y, sayiOku, denemeUret, grupUret, cevapDogruMu, cevapYaz } = require('./soru6.js');

const N = 400;
// Kesir "3/4", tam sayılı kesir "1 3/4", devirli gösterim "0,1[6]" olur
const duz = h => String(h).replace(/<span class="ks"[^>]*aria-label="([^"]*)">.*?<\/span>/g, '$1').replace(/<span class="devir">(.*?)<\/span>/g, '[$1]').replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
const yakin = (a, b) => Math.abs(a - b) < 1e-7;
function deger(m) {   // "1 3/4", "3/4", "0,1[6]", "0,1666...", "12 500", "2,5"
  m = duz(m).trim(); let x;
  if ((x = m.match(/^(?:(\d+) )?(\d+)\/(\d+)$/))) return +(x[1] || 0) + x[2] / x[3];
  if ((x = m.match(/^(\d+),(\d*)\[(\d+)\]$/))) return +`${x[1]}.${(x[2] + x[3].repeat(15)).slice(0, 15)}`;
  if ((x = m.match(/^(\d+),(\d+)\.\.\.$/))) { for (let p = 1; p < 6; p++) { const d = x[2].slice(-p); if (x[2].endsWith(d.repeat(3))) return +`${x[1]}.${(x[2] + d.repeat(15)).slice(0, 15)}`; } assert.fail('devir yok: ' + m); }
  assert.match(m.replace(/\u00a0/g, ''), /^\d+(,\d+)?$/, m); return +m.replace(/\u00a0/g, '').replace(',', '.');
}
const S = m => (duz(m).match(/(?:\d+ )?\d+\/\d+|\d{1,3}(?:\u00a0\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g) || []).map(deger);
const kalin = s => [...s.metin.matchAll(/<b>(.*?)<\/b>/g)].flatMap(x => S(x[1]));   // yalnız vurgulanan veriler
const tekSik = (s, f) => { const u = s.siklar.filter(f); assert.strictEqual(u.length, 1, duz(s.metin) + ' ' + s.siklar.map(duz)); return u[0]; };
const degerSik = (s, v) => tekSik(s, x => yakin(deger(x), v));
const toplam = l => l.reduce((a, b) => a + b, 0);
const topDeger = m => toplam(duz(m).split(' + ').map(deger));
const kart = s => [...s.sekil.matchAll(/<span>(.*?)<\/span>/g)].map(x => x[1]);
const satir = s => [...s.sekil.matchAll(/<tr>(.*?)<\/tr>/g)].map(x => [...x[1].matchAll(/<td>(.*?)<\/td>/g)].map(y => y[1])).filter(x => x.length);
const yuvar = (v, b) => Math.floor(v * 10 ** b + .5 + 1e-9) / 10 ** b;
const BAS = { 'birler': 0, 'onda birler': 1, 'yüzde birler': 2, 'binde birler': 3 };
const MM = { km: 1e6, hm: 1e5, dam: 1e4, m: 1e3, dm: 100, cm: 10, mm: 1 };
const KISA = { kilometre: 'km', hektometre: 'hm', dekametre: 'dam', metre: 'm', desimetre: 'dm', santimetre: 'cm', milimetre: 'mm' };
const uz = m => { const [, v, b] = duz(m).match(/^(.*?) (km|hm|dam|m|dm|cm|mm)$/); return deger(v) * MM[b]; };
const uzler = m => [...duz(m).matchAll(/(\d+(?:\u00a0\d{3})*(?:,\d+)?) (km|hm|dam|dm|cm|mm|m)(?![a-zçğıöşü])/g)].map(x => deger(x[1]) * MM[x[2]]);
const biter = v => { const q = v[1]; let p = v[0]; for (let i = 0; i < 8; i++) p = p * 10 % q; return p === 0; };
const kesir = m => duz(m).match(/(\d+)\/(\d+)/).slice(1).map(Number);
// Veri: nicel sorularda "sayıları" geçer; araştırma sorusu bir grubun birden çok verisini sorar
const nicelMi = x => /sayıları/.test(x), arastirmaMi = x => /(sayıları kaçtır| nelerdir| nedir)\?/.test(x);
const maddeler = s => duz(s.metin).match(/I\. (.*?\?) II\. (.*?\?) III\. (.*?\?)/).slice(1);
const hangi = (s, f) => { const l = maddeler(s).map((x, i) => f(x) && ['I', 'II', 'III'][i]).filter(Boolean), m = l.length === 1 ? 'Yalnız ' + l[0] : l.length === 2 ? l.join(' ve ') : 'I, II ve III'; return tekSik(s, x => x === m); };
const SOZ = [[/^(roman|masal|şiir|hikâye)$/, /kitap türleri/], [/^(kütüphane|ev|park|okul)$/, /kitap okuduğu yerler/], [/^(futbol|yüzme|tenis|voleybol)$/, /spor dalları/], [/^(spor salonu|park|okul bahçesi|sahil)$/, /spor yaptığı yerler/], [/^(kedi|köpek|balık|kuş)$/, /evcil hayvan türleri/], [/^(kedi|at|yunus|tavşan)$/, /sevdiği hayvanlar/],
  [/^(pop|halk müziği|caz|klasik müzik)$/, /müzik türleri/], [/^(gitar|keman|piyano|bağlama)$/, /çalgılar/], [/^(yürüyerek|servisle|otobüsle|bisikletle)$/, /geliş yolları/], [/^(otobüs|tren|vapur|metro)$/, /ulaşım araçları/], [/^(elma|muz|çilek|kiraz)$/, /meyveler/], [/^(süt|çay|meyve suyu|ayran)$/, /içecekler/], [/^(kutu oyunu|saklambaç|bilmece|top oyunu)$/, /oyun türleri/], [/^(park|ev|sokak|okul bahçesi)$/, /oyun oynadığı yerler/],
  [/^(çınar|çam|meşe|ceviz)$/, /ağaçlar/], [/^(kâğıt|cam|plastik|pil)$/, /atık türleri/], [/^(kahverengi|mavi|yeşil|ela)$/, /göz renkleri/], [/^(siyah|kumral|sarı|kahverengi)$/, /saç renkleri/], [/^(mavi|mor|turuncu|yeşil)$/, /sevdiği renkler/], [/^(ilkbahar|yaz|sonbahar|kış)$/, /mevsimler/], [/^(matematik|müzik|fen bilimleri|Türkçe)$/, /dersler/], [/^(Ankara|İzmir|Erzurum|Trabzon)$/, /iller/]];

const COZ = {
  cozumluYaz: s => toplam([...duz(s.metin).matchAll(/(\d) × (1\/)?(\d+)/g)].map(x => x[2] ? x[1] / x[3] : x[1] * x[3])),
  basamakDegeri6(s) { const m = s.metin.match(/<b>(.*?)<\/b>/)[1], d = s.metin.match(/<u>(\d)<\/u>/)[1], v = m.indexOf(','), i = m.indexOf(d); assert.strictEqual(i, m.lastIndexOf(d)); return degerSik(s, d * 10 ** (i < v ? v - i - 1 : v - i)); },
  toplamHangisi: s => { const v = kalin(s)[0]; return tekSik(s, x => yakin(topDeger(x), v)); },
  yuvarla: s => yuvar(kalin(s)[0], BAS[s.metin.match(/<u>(.*?)<\/u>/)[1]]),
  dogruOku(s) { const [a, b] = [...s.sekil.matchAll(/central">([\d,]+)</g)].map(x => deger(x[1])), x = +s.sekil.match(/<circle cx="([\d.]+)"/)[1]; return a + (b - a) * (x - 40) / 320; },
  yuzlukModel: s => { const n = s.sekil.match(/fill="#4a78d0"/g).length; return tekSik(s, x => yakin(topDeger(x), n / 100)); },
  seritBasamak(s) {
    const n = s.sekil.match(/fill="#4a78d0"/g).length, u = +s.sekil.match(/width="([\d.]+)" height="[\d.]+" fill="#4a78d0"/)[1], [, w, h] = s.sekil.match(/width="([\d.]+)" height="([\d.]+)" fill="none"/).map(Number);
    const b = BAS[s.metin.match(/<u>(.*?)<\/u>/)[1]]; return Math.floor(n / (w * h / u / u) * 10 ** b + 1e-9) % 10 / 10 ** b;
  },
  usluToplam(s) {
    const [u, b, k] = duz(s.metin.match(/<b class="tks">(.*?)<\/b>(?= toplamına)/)[1]).split(' + '), v = toplam([u.split(' · ').reduce((t, x) => t * (x[0] ** ('⁰¹²³⁴⁵'.indexOf(x[1] ?? '¹'))), 1), +b, deger(k)]);
    return toplam([...String(Math.round(v * 1000) / 1000).replace('.', '')].map(Number));
  },
  yuvarlaHangisi: s => tekSik(s, x => yakin(yuvar(deger(x), BAS[s.metin.match(/<u>(.*?)<\/u>/)[1]]), kalin(s)[0])),
  ondalikSirala: s => [...s.siklar].sort((a, b) => (deger(a) - deger(b)) * (s.metin.includes('küçükten büyüğe') ? 1 : -1)),
  fiyatTopla(s) { const f = Object.fromEntries(satir(s).map(([ad, m]) => [ad.toLocaleLowerCase('tr-TR'), COZ.cozumluYaz({ metin: m })])); return toplam([...s.metin.matchAll(/<b>(.*?)<\/b>/g)].map(x => f[x[1]])); },
  ikiDeger(s) { const k = [...duz(s.metin).matchAll(/(\d)\/(\d+)/g)].map(x => [x[1], x[2].length - 1]); return tekSik(s, x => k.every(([d, i]) => x.split(',')[1][i - 1] === d)); },

  kesirOndalik: s => deger(s.metin.match(/<b>(.*?)<\/b>/)[1]),
  devirAcilim: s => degerSik(s, deger(s.metin.match(/<b>(.*?)<\/b>/)[1])),
  devirCizgisi: s => degerSik(s, deger(s.metin.match(/<b>(.*?)<\/b>/)[1])),
  esitPaylas: s => { const [a, b] = kalin(s); return a / b; },
  duzgunKenar: s => kalin(s)[0] / { 'kare': 4, 'eşkenar dörtgen': 4, 'düzgün beşgen': 5, 'düzgün sekizgen': 8 }[[...s.metin.matchAll(/<b>(.*?)<\/b>/g)][1][1]],
  hesapMakinesi(s) { const [a, b] = kart(s).join('').replace('=', '').split('÷').map(Number); return degerSik(s, a / b); },
  devirliHangisi: s => tekSik(s, x => biter(kesir(x)) !== s.metin.includes('devirlidir')),
  devirliKesir: s => degerSik(s, deger(s.metin.match(/<b>(.*?)<\/b>/)[1])),
  kesirSirala: s => [...s.siklar].sort((a, b) => deger(a) - deger(b)),
  kacinciRakam(s) { const [, nd, d, n] = duz(s.metin).match(/0,(\d*)\[(\d+)\].*?(\d+)\. rakam/); return +(nd + d.repeat(30))[n - 1]; },
  direkAralik(s) { const [L, n] = kalin(s); assert.strictEqual(s.sekil.match(/<circle/g).length, n); return L / (n - 1); },

  atikTopla: s => { const [T, ...h] = kalin(s); assert.strictEqual(h.length, 3); return T - toplam(h); },
  bardakDoldur: s => { const [L, b] = kalin(s); return L / b; },
  kalanKesir: s => { const [n, k] = kalin(s); return n * (1 - k); },
  kesirdenDiger: s => { const [k, n] = kalin(s); return n / k - n; },
  yuzdeKalan: s => { const [n, p] = kalin(s); return n * (100 - p) / 100; },
  yakitKarsilastir(s) { const l = satir(s).map(([a, km, L]) => [a, deger(km) / deger(L)]).sort((x, y) => y[1] - x[1]); assert.ok(l[0][1] > l[1][1]); assert.deepStrictEqual(s.siklar, ['A', 'B', 'C', 'D']); return l[0][0]; },
  kampanya(s) { const [a, b, c, e, p] = kalin(s), f = satir(s).map(([, x]) => S(x)[0]), t = a * f[0] + b * f[1] + c * f[2]; return t >= e ? t * (100 - p) / 100 : t; },
  ikiMarket(s) { const [P, p, d, q] = kalin(s); return Math.abs(P * (100 - p) / 100 - (P - d) * (100 - q) / 100); },
  parkRafi(s) { const v = duz(s.metin).match(/uzunluğu (.+?) olan/)[1], b = kalin(s)[1]; return Math.floor(uz(v) / 10 / b + 1e-9); },
  yonlendirici: s => tekSik(s, x => /yönlendirmez/.test(s.metin) !== /m[ıiuü]s[ıiuü]n\?$/.test(x)),
  katilimciSec: s => tekSik(s, x => /rastgele/.test(x)),
  paraUstu: s => { const [f, kg, v] = kalin(s); return v - f * kg; },
  indirimli: s => { const [f, p] = kalin(s); return f * (100 - p) / 100; },
  kesrinKesri: s => { const [a, b] = kalin(s); return degerSik(s, a * b); },
  muzeSuresi: s => degerSik(s, kalin(s)[0] - toplam(satir(s).map(x => deger(x[1])))),
  bellekDosya: s => { const [a, b] = kalin(s); return Math.floor(a / b); },
  bahceAlani: s => { const [h, a, b] = kalin(s); return degerSik(s, h * (1 - a - b)); },
  kdvToplam: s => toplam(satir(s).map(([, m, k]) => S(m)[0] * (100 + S(k)[0]) / 100)),
  ikinciPaket: s => { const [e, a, b] = kalin(s); return e * (100 - a) / 100 + e * (100 + b) / 100; },
  fidanBoyu: s => { const [b, m, son, k] = kalin(s); return b + (son - b) / m * k; },
  ipZinciri: s => { const [n, p, q] = kalin(s); return n * p * q / 1e4; },
  karsilikliYuru: s => { const [D, a, n, b, m] = kalin(s); return D - a * n - b * m; },
  surahiBosluk: s => { const [a, b] = kalin(s); return degerSik(s, 1 - a - b); },
  misirKesri(s) {
    const alt = [...s.sekil.matchAll(/<rect x="([\d.]+)" y="130" width="5"/g)].map(x => +x[1]), on = [...s.sekil.matchAll(/M([\d.]+),148/g)].map(x => +x[1]);
    const n = f => alt.filter(f).length || (on.some(f) ? 10 : assert.fail('sembol yok')), a = 1 / n(x => x < 165), b = 1 / n(x => x > 165);
    return degerSik(s, s.sekil.includes('>+<') ? a + b : a - b);
  },
  indirimTaksit: s => { const [P, p, n] = kalin(s); return P * (100 - p) / 100 / n; },

  birimCevir: s => uz(s.metin.match(/<b>(.*?)<\/b>/)[1]) / MM[KISA[s.metin.match(/<u>(.*?)<\/u>/)[1]]],
  ucUca: s => { const [u, n] = kalin(s); return u * n / 100; },
  esitUzunluk: s => { const v = uz(s.metin.match(/<b>(.*?)<\/b>/)[1]); return tekSik(s, x => yakin(uz(x), v)); },
  birimBul(s) { const [a, b] = duz(s.metin).match(/^(.*?) = (.*?) ■/).slice(1); return tekSik(s, x => yakin(uz(a), deger(b) * MM[KISA[x]])); },
  boyFarki: s => { const [a, b] = uzler(s.metin); return Math.abs(a - b) / 10; },
  eskiOlcu: s => { const u = uzler(s.metin)[0], n = +duz(s.metin).match(/(\d+) (?:endaze|adım|karış|ayak)(?! 65)/)[1]; return u * n / 1000; },
  uzunlukSirala: s => [...s.siklar].sort((a, b) => uz(a) - uz(b)),
  telEkle: s => { const u = uzler(s.metin); assert.strictEqual(u.length, 3); return toplam(u) / (s.birim === 'm' ? 1000 : 10); },
  kesimSuresi: s => { const [a, b] = uzler(s.metin); return (a / b - 1) * kalin(s)[2]; },
  turSayisi: s => { const u = uzler(s.metin); return s.birim === 'tur' ? u[1] / u[0] : u[0] * kalin(s)[1] / 1e6; },
  seritCevre: s => 2 * toplam(uzler(s.metin)) / 1000,

  veriTuru: s => tekSik(s, x => nicelMi(x) === s.metin.includes('nicel')),
  turUclusu: s => { const l = maddeler(s); return tekSik(s, x => x === l.map(y => nicelMi(y) ? 'Nicel' : 'Kategorik').join(' – ')); },
  arastirmaSorusu: s => tekSik(s, arastirmaMi),
  cevapEsle(s) {
    const c = s.metin.match(/<b>(.*?)<\/b>/)[1].split(', '); if (c.every(x => /^\d+$/.test(x))) return tekSik(s, nicelMi);
    const [, konu] = SOZ.find(([a]) => c.every(x => a.test(x))) || assert.fail('tanınmayan cevaplar: ' + c); return tekSik(s, x => konu.test(x) && !nicelMi(x));
  },
  kacNicel: s => { const l = duz(s.metin).split('• ').slice(1); assert.strictEqual(l.length, 5); return l.filter(nicelMi).length; },
  karsilastirma: s => tekSik(s, x => /^(\S+ ve \S+) /.test(x)),
  hedefKitle(s) { const k = [['6-A', /^6-A/], ['Okulumuzdaki', /her sınıfından/], ['Satranç', /^Satranç kulübündeki/], ['Kütüphaneye', /üye öğrencilerden/], ['Yaz kampına', /^Kampa katılan/], ['Okul korosundaki', /^Korodaki/]].find(x => duz(s.metin).startsWith(x[0])); return tekSik(s, x => k[1].test(x)); },
  tabloTuru: s => { const h = satir(s).map(x => x[0]), sayili = h.every(x => /^\d+$/.test(x)); assert.strictEqual(h.length, 4); assert.strictEqual(new Set(h).size, 4); return tekSik(s, x => x.startsWith(sayili ? 'Nicel; cevaplar' : 'Kategorik; cevaplar') && !x.includes('ayrılmıştır')); },
  ayniKonu: s => tekSik(s, x => arastirmaMi(x) && nicelMi(x) === s.metin.includes('nicel')),
  hangileriTur: s => hangi(s, x => nicelMi(x) === s.metin.includes('nicel (kesikli)</u>')),
  hangileriArastirma: s => hangi(s, arastirmaMi),
  nedenDegil: s => tekSik(s, x => x.startsWith(/ m[iıuü]d[iıuü]r\?/.test(duz(s.metin).match(/“(.*?)”/)[1]) ? 'Amacı' : 'Cevabı bellidir')),
  soruDuzelt: s => tekSik(s, x => /\d/.test(x))
};

test('ondalık sayı yazma ve okuma', () => {
  assert.strictEqual(Y(2.5), '2,5'); assert.strictEqual(Y(12500), '12\u00a0500'); assert.strictEqual(Y(3700), '3700'); assert.strictEqual(Y('2,'), '2,'); assert.strictEqual(Y('0,305'), '0,305');
  for (const [m, v] of [['1,50', 1.5], ['1,5', 1.5], ['0,305', .305], ['12 500', 12500], ['07', 7], ['4,0', 4]]) assert.strictEqual(sayiOku(m), v, m);
  for (const m of ['', ',5', '5,', '1.5', '1,2,3', '-4', 'abc', '3/4']) assert.strictEqual(sayiOku(m), null, m);
  assert.ok(cevapDogruMu({ tip: 'sayi', cevap: 1.5 }, '1,50')); assert.ok(!cevapDogruMu({ tip: 'sayi', cevap: 1.5 }, '15')); assert.ok(!cevapDogruMu({ tip: 'sayi', cevap: 1.5 }, ''));
});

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
      if (!COZ[f.name]) continue;
      const c = COZ[f.name](s);
      if (s.tip === 'sayi') assert.ok(yakin(c, s.cevap), `${duz(s.metin)} → ${c} ≠ ${s.cevap}`); else assert.deepStrictEqual(c, s.cevap, duz(s.metin));
    }
  });
}

test('bütün hesaplı tipler bağımsız denetleniyor', () => {
  const muaf = ['bolmeIfade', 'uygunBirim', 'veriIfade'];
  const adlar = Object.values(HAVUZ).flatMap(h => Object.values(h).flat().map(f => f.name));
  assert.strictEqual(new Set(adlar).size, adlar.length);
  assert.deepStrictEqual(adlar.filter(a => !COZ[a] && !muaf.includes(a)), []);
});

test('deneme 7 soru, yazılı dağılımında; grup 22 soru; tekrar yok', () => {
  for (let i = 0; i < 200; i++) {
    const d = denemeUret(), g = grupUret(), say = l => Object.keys(KONULAR).map(k => l.filter(s => s.konu === k).length);
    assert.deepStrictEqual(say(d), [1, 1, 2, 1, 2]);
    assert.deepStrictEqual(say(g), [3, 3, 6, 4, 6]);
    for (const l of [d, g]) { assert.strictEqual(new Set(l.map(s => s.anahtar)).size, l.length); assert.strictEqual(new Set(l.map(s => s.kalip)).size, l.length); }
  }
});

const oyna = (oyunlar) => { const son = []; for (const uret of oyunlar) for (const s of uret([...son])) son.push(s.anahtar); return son; };
test('görülen soru yeniden gelmez: 60 bireysel, 20 grup, karışık', () => {
  for (const [ad, oyunlar] of [['bireysel', Array(60).fill(denemeUret)], ['grup', Array(20).fill(grupUret)], ['karışık', Array.from({ length: 40 }, (_, i) => i % 3 ? denemeUret : grupUret)]]) {
    const son = oyna(oyunlar); assert.strictEqual(new Set(son).size, son.length, ad);
  }
});
test('veri konusunda ortalama, ortanca, tepe değer ve grafik sorulmaz', () => {
  for (const f of Object.values(HAVUZ.veri).flat()) for (let i = 0; i < 100; i++) assert.ok(!/ortalama|ortanca|tepe değer|grafi|yaprak/i.test(JSON.stringify(f())), f.name);
});
test('soru tipleri sırayla döner: 13 bireysel tırmanışta 75 tipin hepsi gelir', () => {
  for (let i = 0; i < 20; i++) assert.strictEqual(new Set(oyna(Array(13).fill(denemeUret)).map(a => a.split('|')[0])).size, 75);
});
