// node --test oyunlar/yazili_zirvesi/  — Yazılı Zirvesi soru motoru.
// Cevaplar soru metninden, üreteçten bağımsız bir yolla yeniden hesaplanır.
const test = require('node:test');
const assert = require('node:assert');
const { HAVUZ, KONULAR, Y, sayiOku, okunus, kartSayisi, soruUret, denemeUret: denemeTarihli, grupUret: grupTarihli, CEVRE_ACILIS, cevapDogruMu } = require('./soru.js');
const denemeUret = son => denemeTarihli(son, CEVRE_ACILIS), grupUret = son => grupTarihli(son, CEVRE_ACILIS);   // bütün konular açık

const N = 400;
const duz = s => s.replace(/<br>/g, ' ').replace(/<[^>]+>/g, '');
const tam = m => Number(m.replace(/\D/g, ''));
const sayilar = m => (duz(m).match(/\d{1,3}(?:\u00a0\d{3})+|\d+/g) || []).map(tam);   // "2 500" tek sayı
const hucre = s => [...s.sekil.matchAll(/<td>(.*?)<\/td>/g)].map(x => x[1]);
const cesit = (a, b, c) => ({ 1: 'Eşkenar üçgen', 2: 'İkizkenar üçgen', 3: 'Çeşitkenar üçgen' })[new Set([a, b, c]).size];
const ucgenOlur = (a, b, c) => a + b > c && a + c > b && b + c > a;

// Türkçe okunuşu sayıya çevirir (okunus'un tersi)
function oku(m) {
  const K = { bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yirmi: 20, otuz: 30, kırk: 40, elli: 50, altmış: 60, yetmiş: 70, seksen: 80, doksan: 90 };
  let top = 0, g = 0;
  for (const k of m.trim().split(/\s+/)) {
    if (k === 'yüz') g = (g || 1) * 100;
    else if (k in { milyar: 1, milyon: 1, bin: 1 }) { top += (g || 1) * { milyar: 1e9, milyon: 1e6, bin: 1e3 }[k]; g = 0; }
    else { assert.ok(K[k], 'tanınmayan sözcük: ' + k); g += K[k]; }
  }
  return top + g;
}
const acilim = m => [...duz(m).matchAll(/\((\d) × ([\d\u00a0]+)\)/g)].reduce((t, x) => t + tam(x[1]) * tam(x[2]), 0);
const LIK = { birlik: 1, onluk: 10, yüzlük: 100, binlik: 1e3, 'on binlik': 1e4, 'yüz binlik': 1e5, milyonluk: 1e6, 'on milyonluk': 1e7, 'yüz milyonluk': 1e8 };
const tl = m => [...duz(m).matchAll(/([\d\u00a0]+) TL/g)].map(x => tam(x[1]));
const dakika = s => { const [a, b] = s.split('.').map(Number); return a * 60 + b; };
const sec4 = s => ['A', 'B', 'C', 'D'].indexOf(s);

const olc = s => { const c = [...s.sekil.matchAll(/<circle cx="([\d.]+)"[^>]*r="([\d.]+)" fill="none"/g)].map(x => [+x[1], +x[2]]); assert.strictEqual(c.length, 2); return [c[0][1], c[1][1], c[1][0] - c[0][0]]; };
const olcuYazi = s => [...s.sekil.matchAll(/central">(\d+) k?c?m</g)].map(x => +x[1]);
const oranli = (s, u) => { assert.ok(ucgenOlur(...u)); const p = olc(s); [1, 2].forEach(i => assert.ok(Math.abs(p[i] / p[0] - u[i] / u[0]) < .02, 'şekil ölçüyle uyuşmuyor')); };
const COZ = {
  ikizkenarAci: s => { const x = sayilar(s.metin)[0]; return /arasındaki/.test(s.metin) ? (180 - x) / 2 : 180 - 2 * x; },
  kosulluSayi(s) { const [l, m, bin] = [...s.metin.matchAll(/<b>(.*?)<\/b>/g)].map(x => x[1]), k = l.split(', ').filter(x => !(m + bin).includes(x)).sort(); return +(m + bin + (s.metin.includes('en büyük') ? k.reverse() : k).join('')); },
  agacKurtar(s) { const [a, b, k, h] = sayilar(s.metin); return (a + b) * h / k; },
  albumSayfa(s) { const [F, p] = sayilar(s.metin), u = s.metin.match(/<u>(.*?)<\/u>/)[1]; return u === 'tamamen dolar' ? Math.floor(F / p) : u === 'son sayfada' ? F % p : Math.ceil(F / p); },
  depoSu(s) { const [B, e, h, g] = sayilar(s.metin); return B + g * (e - h); },
  yaziciSure(s) { const [a, b] = s.metin.match(/\d\d\.\d\d/g).map(dakika); return (b - a) / +s.metin.match(/(\d+) dakika/)[1]; },
  kenarAralik(s) { const [c, a, b] = sayilar(s.metin); return s.metin.includes('<u>en az</u>') ? c / 2 - b : c / 2 - a; },
  kosegenSay: s => (s.sekil.match(/<circle/g) || []).length - 3,
  cokgenAdi: s => ({ 5: 'Beşgen', 6: 'Altıgen', 7: 'Yedigen', 8: 'Sekizgen', 9: 'Dokuzgen' })[sayilar(s.metin)[0] / 2],
  kosegenToplam: s => ({ 4: 2, 5: 5, 6: 9 })[sayilar(s.metin)[0] / 2],
  kosegenHangisi(s) {
    const h = [...s.sekil.matchAll(/central">([A-Z])</g)].map(x => x[1]), kenar = k => { const d = Math.abs(h.indexOf(k[1]) - h.indexOf(k[2])); return d === 1 || d === h.length - 1; };
    const uyan = s.siklar.filter(k => kenar(k) === s.metin.includes('kenarıdır')); assert.strictEqual(uyan.length, 1); return uyan[0];
  },
  ucgenCesidi(s) {
    const [a, b] = sayilar(s.metin), c = 180 - a - b, m = Math.max(a, b, c); assert.ok(c > 0);
    return `${m > 90 ? 'Geniş' : m === 90 ? 'Dik' : 'Dar'} açılı ${cesit(a, b, c).split(' ')[0].toLocaleLowerCase('tr-TR')}`;
  },
  duzgunMu(s) {
    const y = [...s.sekil.matchAll(/central">([^<]+)</g)].map(x => x[1]), k = new Set(y.filter(x => x.includes('cm'))).size === 1, a = new Set(y.filter(x => x.includes('°'))).size === 1;
    return s.siklar[k && a ? 0 : k ? 1 : a ? 2 : 3];
  },
  cemberTablo(s) { const [a, b, d] = hucre(s).map(tam); assert.ok(ucgenOlur(a, b, d)); return cesit(a, b, d); },
  // Çember şekilleri çizimden ölçülür: [A yarıçapı, B yarıçapı, merkezler arası] piksel; yazılı ölçüler bu orana uymalı
  cemberKenar(s) {
    const [p, q] = olc(s), y = olcuYazi(s), es = s.metin.includes('Eş'); assert.strictEqual(y.length, es ? 1 : 2); if (es) assert.strictEqual(p, q); else assert.ok(Math.abs(y[0] / y[1] - p / q) < .02);
    return s.metin.includes('|AK|') ? y[0] : es ? y[0] : y[1];
  },
  cemberSahne(s) { const [a, b] = sayilar(s.metin), y = olcuYazi(s); assert.strictEqual(y.length, 1); oranli(s, [a, b, y[0]]); return cesit(a, b, y[0]); },
  cemberCap(s) { const [cap, ...f] = sayilar(s.metin), [d, k] = olcuYazi(s), A = s.metin.startsWith('A'), u = A ? [cap / 2, k, d] : [k, cap / 2, d]; assert.strictEqual(f.length, 0); oranli(s, u); return cesit(...u); },
  cemberNeden(s) {
    const [a, b, d] = olc(s), e = (x, y) => { const f = Math.abs(x - y) / Math.max(x, y); assert.ok(f < .005 || f > .15, 'şekil kararsız: ' + f); return f < .005; }, u = [e(a, b), e(d, a), e(d, b)];
    assert.strictEqual(s.metin.includes('eş'), u[0]); return s.siklar[u[0] && u[1] ? 3 : u.indexOf(true)];
  },
  cemberSec(s) {   // çizilen çemberlerden ölçer
    const u = +s.sekil.match(/M([\d.]+),0V/g)[1].match(/M([\d.]+)/)[1], c = [...s.sekil.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="none"/g)].map(x => x.slice(1).map(v => v / u)); assert.strictEqual(c.length, 8);
    const uyan = s.siklar.filter((_, i) => { const [p, q] = [c[2 * i], c[2 * i + 1]], k = [p[2], q[2], q[0] - p[0]]; assert.ok(k.every(Number.isInteger) && p[1] === q[1] && ucgenOlur(...k), k); return duz(s.metin).includes(cesit(...k).toLocaleLowerCase('tr-TR')); });
    assert.strictEqual(uyan.length, 1); return uyan[0];
  },
  ikizkenarUzaklik(s) { const [a, b] = sayilar(s.metin), u = s.siklar.filter(x => ucgenOlur(a, b, tam(x)) && (tam(x) === a || tam(x) === b)); assert.strictEqual(u.length, 1); return u[0]; },
  okunusSec: s => { const n = sayilar(s.metin)[0], u = s.siklar.filter(x => oku(x) === n); assert.strictEqual(u.length, 1); return u[0]; },
  sayiYaz: s => oku(duz(s.metin).match(/“(.*?)”/)[1]),
  milyarYaz: s => oku(duz(s.metin).match(/“(.*?)”/)[1]),
  karsilastir(s) { const u = s.siklar.filter(x => { const [a, b] = x.split(/ [<>] /).map(tam); return x.includes('<') ? a < b : a > b; }); assert.strictEqual(u.length, 1); return u[0]; },
  basamakDegeri(s) { const m = s.metin.match(/<b class="sayi">(.*?)<\/b>/)[1], d = m.match(/<u>(\d)<\/u>/)[1]; return Number(d + m.split('</u>')[1].replace(/\D/g, '').replace(/\d/g, '0')); },
  basamakAdi(s) { const m = s.metin.match(/<b class="sayi">(.*?)<\/b>/)[1]; return ['birler', 'onlar', 'yüzler', 'binler', 'on binler', 'yüz binler', 'milyonlar', 'on milyonlar', 'yüz milyonlar', 'milyarlar'][m.split('</u>')[1].replace(/\D/g, '').length]; },
  abakusOku: s => abakusSay(s.sekil),
  abakusEkle(s) { const [a, b] = sayilar(s.metin); return abakusSay(s.sekil) + a * 1e6 + b * 10; },
  likToplam: s => [...duz(s.metin).matchAll(/(\d) ((?:on |yüz )?(?:milyonluk|binlik)|yüzlük|onluk|birlik)/g)].reduce((t, x) => t + x[1] * LIK[x[2]], 0),
  carpimToplam: s => acilim(s.metin),
  cozumlemeSec(s) { const n = sayilar(s.metin)[0], u = s.siklar.filter(x => acilim(x) === n); assert.strictEqual(u.length, 1); return u[0]; },
  bolukTablo: s => hucre(s).reduce((t, x) => t * 1000 + (x === 'yok' ? 0 : +x), 0),
  ayniRakam(s) { const [n, d] = sayilar(s.metin), b = [...String(n)]; assert.strictEqual(b.filter(x => +x === d).length, 2); return b.reduce((t, x, i) => t + (+x === d ? d * 10 ** (b.length - 1 - i) : 0), 0); },
  bolukDegistir(s) { const m = Y(sayilar(s.metin)[0]).split('\u00a0'); return +(m[2] + m[1] + m[0]); },
  buyuktenKucuge: s => [...s.siklar].sort((a, b) => tam(b) - tam(a)),
  kartlar(s) {   // bütün dizilişleri dener
    const { rakam, istek } = s.veri, hepsi = [];
    (function don(kalan, n) { if (!kalan.length) { hepsi.push(n); return; } kalan.forEach((x, i) => { if (n || x) don(kalan.filter((_, j) => j !== i), n * 10 + x); }); })(rakam, 0);
    const en = (f, l) => l.reduce((a, b) => (f(b, a) ? b : a)), b = (x, y) => x > y, k = (x, y) => x < y;
    return istek === 'enBuyuk' ? en(b, hepsi) : istek === 'enKucuk' ? en(k, hepsi) : istek === 'enBuyukTek' ? en(b, hepsi.filter(x => x % 2)) : istek === 'enKucukCift' ? en(k, hepsi.filter(x => x % 2 === 0))
      : istek.birler !== undefined ? en(k, hepsi.filter(x => x % 10 === istek.birler)) : en(b, hepsi.filter(x => x < istek.altinda * 1e6));
  },
  kutuluIslem(s) {
    const m = duz(s.metin).split('□ yerine')[0].replace(/\u00a0/g, ''), [sol, sag] = m.split(' = ');
    for (let x = 0; x <= 20000; x++) { const [a, i, b] = sol.trim().split(' ').map(p => p === '□' ? x : p); if ({ '+': +a + +b, '−': a - b, '×': a * b, '÷': a / b }[i] === +sag) return x; }
  },
  dortSinif(s) { const [a, b, c, t] = tl(s.metin); return t - a - b - c; },
  otobusSay(s) { const [o, g, k] = sayilar(s.metin); return Math.ceil((o + g) / k); },
  bosKoltuk(s) { const [o, g, k] = sayilar(s.metin); return Math.ceil((o + g) / k) * k - o - g; },
  enHizliPompa(s) { return sayilar(s.metin).at(-1) / Math.max(...hucre(s).slice(1).map(tam)); },
  birliktePompa(s) { return sayilar(s.metin).at(-1) / hucre(s).slice(1).reduce((t, x) => t + tam(x), 0); },
  enUygun(s) { const h = hucre(s); return [0, 3, 6].reduce((t, i) => t + Math.min(tam(h[i + 1]), tam(h[i + 2])), 0); },
  butceEksik(s) {
    const h = hucre(s), b = tl(s.metin)[0], sec = [...duz(s.metin).matchAll(/([AB]) marka ([a-zçğıöşü]+)/g)]; assert.strictEqual(sec.length, 3);
    return sec.reduce((t, x) => { const i = h.findIndex(y => y.toLocaleLowerCase('tr-TR') === x[2]); assert.ok(i >= 0); return t + tam(h[i + (x[1] === 'A' ? 1 : 2)]); }, 0) - b;
  },
  taksit(s) { const [d, m] = tl(s.metin); let ay = 0, b = d; while (b > 0) { b -= m; ay++; } return ay; },
  bitki(s) {   // bütün alımları dener
    const t = tl(s.metin)[0], k = +duz(s.metin).match(/en az (\d+) tane/)[1], [p, q, r] = hucre(s).slice(1).map(tam); let en = 0;
    for (let a = k; a * p <= t; a++) for (let b = k; a * p + b * q <= t; b++) for (let c = k; a * p + b * q + c * r <= t; c++) en = Math.max(en, a + b + c);
    return en;
  },
  aralikAyi(s) { const [m, ilk, son] = tl(s.metin); assert.ok(ilk >= 8 * m); const x = son - ilk - 3 * m; assert.ok(x >= m); return x; },
  ikiDers: ders, ucDers: ders,
  dogumTarihi(s) {
    const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], m = duz(s.metin).match(/, (\d+) (\S+) (\d+) tarihinde (\d+) yaş (\d+) ay (\d+) günlük/);
    const bugun = new Date(+m[3], AY.indexOf(m[2]), +m[1]); assert.strictEqual(bugun.getDate(), +m[1], 'takvimde olmayan gün');
    const g = (+m[3] * 360 + AY.indexOf(m[2]) * 30 + +m[1] - 1) - (+m[4] * 360 + +m[5] * 30 + +m[6]);   // ay = 30 gün
    return `${g % 30 + 1} ${AY[Math.floor(g / 30) % 12]} ${Math.floor(g / 360)}`;
  },
  kenarBul(s) { const y = [...s.sekil.matchAll(/central">([^<]+)</g)].map(x => x[1]), c = tam(y[0]); return /karenin/.test(duz(s.metin)) ? c / 4 : c / 2 - tam(y[1]); },
  kenarOlamaz(s) { const c = sayilar(s.metin)[0], u = s.siklar.filter(x => { const [a, b] = sayilar(x); return 2 * (a + b) !== c; }); assert.strictEqual(u.length, 1); return u[0]; },
  cevreOlamaz(s) { const u = s.siklar.filter(x => tam(x) % 2); assert.strictEqual(u.length, 1); return u[0]; },
  kareliSec(s) { const c = sayilar(s.metin)[0], u = s.siklar.filter(x => { const [a, b] = s.veri[sec4(x)]; return 2 * (a + b) === c; }); assert.strictEqual(u.length, 1); return u[0]; },
  kacDikdortgen(s) { const [c, en] = sayilar(s.metin); let n = 0; for (let a = en || 1; a <= c; a++) for (let b = a; b <= c; b++) if (2 * (a + b) === c) n++; return n; },
  farkliKenar(s) { const [c, f] = sayilar(s.metin); for (let a = 1; a < c; a++) if (2 * (a + a + f) === c) return s.metin.includes('<u>uzun') ? a + f : a; },
  katKenar(s) { const [c, k] = sayilar(s.metin); for (let a = 1; a < c; a++) if (2 * (a + a * k) === c) return s.metin.includes('<u>Uzun') ? a * k : a; }
};
function ders(s) { const m = duz(s.metin), d = [...m.matchAll(/(\d+) dakika (?!mola)/g)].map(x => +x[1]), mola = +m.match(/(\d+) dakika mola/)[1], t = dakika(m.match(/saat (\d\d\.\d\d)/)[1]) + d.reduce((a, b) => a + b, 0) + mola * (d.length - 1); return `${String(Math.floor(t / 60)).padStart(2, '0')}.${String(t % 60).padStart(2, '0')}`; }
function abakusSay(sekil) { const x = [...sekil.matchAll(/<rect x="(\d+)"[^>]*rx="6\.5"/g)].map(m => +m[1]); return x.reduce((t, v) => t + 10 ** (8 - (v - 9) / 44), 0); }

test('sayı yazma ve okuma', () => {
  assert.strictEqual(Y(16050200000), '16\u00a0050\u00a0200\u00a0000');
  for (const m of ['16 050 200 000', '16.050.200.000', '16050200000', ' 16\u00a0050 200000 ']) assert.strictEqual(sayiOku(m), 16050200000);
  for (const m of ['', 'abc', '2.30', '1,5', '-4', '1.0000']) assert.strictEqual(sayiOku(m), null, m);
  assert.strictEqual(okunus(3012900045), 'üç milyar on iki milyon dokuz yüz bin kırk beş');
  assert.strictEqual(okunus(405600708), 'dört yüz beş milyon altı yüz bin yedi yüz sekiz');
  assert.strictEqual(okunus(1001100), 'bir milyon bin yüz');
});

test('kart soruları PDF’deki örnekle aynı sonucu verir', () => {
  const k = [7, 0, 9, 2, 5, 8, 6, 3];
  assert.deepStrictEqual(['enBuyuk', 'enKucuk', 'enBuyukTek', 'enKucukCift', { altinda: 7 }, { birler: 5 }].map(i => kartSayisi(k, i)), [98765320, 20356789, 98765203, 20356798, 69875320, 20367895]);
});

for (const [konu, h] of Object.entries(HAVUZ)) for (const [z, l] of Object.entries(h)) for (const f of l) {
  test(`${konu}/${z}/${f.name}`, () => {
    for (let i = 0; i < (f.name === 'kartlar' ? 60 : N); i++) {
      const s = f(), m = JSON.stringify(s);
      assert.ok(!/undefined|NaN|null|Infinity/.test(m), m.slice(0, 300));
      assert.ok(s.cozum && s.metin && s.anahtar);
      if (s.tip === 'sayi') { assert.ok(Number.isInteger(s.cevap) && s.cevap > 0 && String(s.cevap).length <= 11, m); assert.ok(cevapDogruMu(s, Y(s.cevap))); assert.ok(!cevapDogruMu(s, String(s.cevap + 1))); }
      else { assert.strictEqual(new Set(s.siklar).size, s.siklar.length, 'aynı şık: ' + s.siklar); assert.ok(s.siklar.length >= 3); }
      if (s.tip === 'sik') { assert.strictEqual(s.siklar.filter(x => x === s.cevap).length, 1); assert.ok(cevapDogruMu(s, s.cevap)); }
      if (s.tip === 'sira') { assert.deepStrictEqual([...s.siklar].sort(), [...s.cevap].sort()); assert.ok(cevapDogruMu(s, [...s.cevap])); assert.ok(!cevapDogruMu(s, [...s.siklar])); }
      if (COZ[f.name]) assert.deepStrictEqual(COZ[f.name](s), s.cevap, duz(s.metin));
      if (/^(cemberKareli|ucCember)$/.test(f.name)) {   // çizilen yarıçaplar ile kenarlar tutarlı, üçgen kapanır
        const k = s.cozum.match(/\d+(?= br)/g).slice(0, 3).map(Number); assert.ok(ucgenOlur(...k), s.cozum);
        assert.strictEqual(cesit(...k), s.cevap);
        const u = +s.sekil.match(/M([\d.]+),0V/g)[1].match(/M([\d.]+)/)[1], c = [...s.sekil.matchAll(/<circle cx="([\d.]+)"[^>]*r="([\d.]+)" fill="none"/g)].map(x => [x[1] / u, x[2] / u]);
        const [p, q] = s.metin.includes('BCL') ? [c[1], c[2]] : [c[0], c[1]];
        [p[1], q[1], q[0] - p[0]].forEach((v, j) => assert.ok(Math.abs(v - k[j]) < .02, `${f.name} şekil ${v} ≠ ${k[j]}`));
      }
    }
  });
}

test('bütün sayısal ve hesaplı tipler bağımsız denetleniyor', () => {
  const muaf = ['cokgenIfade', 'cokgenGerekce', 'cemberIfade', 'cemberKareli', 'ucCember', 'cemberAdim', 'benKimim', 'cevreGerekce'];
  const adlar = Object.values(HAVUZ).flatMap(h => Object.values(h).flat().map(f => f.name));
  assert.strictEqual(new Set(adlar).size, adlar.length);
  assert.deepStrictEqual(adlar.filter(a => !COZ[a] && !muaf.includes(a)), []);
});

test('Ben kimim: ipucu sayıları tanımlarına uyar', () => {
  const iki = Array.from({ length: 90 }, (_, i) => i + 10), uc = Array.from({ length: 900 }, (_, i) => i + 100), farkli = l => l.filter(x => new Set(String(x)).size === String(x).length);
  const T = { 'üç basamaklı en büyük çift sayı': uc.filter(x => x % 2 === 0).at(-1), 'üç basamaklı en büyük sayı': uc.at(-1), 'üç basamaklı en küçük sayı': uc[0], 'rakamları farklı üç basamaklı en küçük sayı': farkli(uc)[0], 'rakamları farklı üç basamaklı en büyük sayı': farkli(uc).at(-1),
    'iki basamaklı en küçük sayı': iki[0], 'iki basamaklı en büyük sayı': iki.at(-1), 'iki basamaklı en büyük çift sayı': iki.filter(x => x % 2 === 0).at(-1), 'rakamları farklı iki basamaklı en büyük sayı': farkli(iki).at(-1), 'bir basamaklı en büyük sayı': 9, 'üç basamaklı en küçük tek sayı': uc.find(x => x % 2), 'iki basamaklı en küçük tek sayı': iki.find(x => x % 2) };
  for (let i = 0; i < 300; i++) { const s = HAVUZ.sayi.zor.find(f => f.name === 'benKimim')(); const p = [...s.metin.matchAll(/bölüğüm: (.*?)\./g)].map(x => T[x[1]]); assert.strictEqual(p[0] * 1e6 + p[1] * 1e3 + p[2], s.cevap, s.metin); }
});

test('deneme 8 soru, yazılı dağılımında; grup 22 soru; tekrar yok', () => {
  for (let i = 0; i < 200; i++) {
    const d = denemeUret(), g = grupUret(), say = l => Object.keys(KONULAR).map(k => l.filter(s => s.konu === k).length);
    assert.deepStrictEqual(say(d), [1, 2, 2, 2, 1]);
    assert.deepStrictEqual(say(g), [3, 5, 6, 5, 3]);
    for (const l of [d, g]) { assert.strictEqual(new Set(l.map(s => s.anahtar)).size, l.length); assert.strictEqual(new Set(l.map(s => s.kalip)).size, l.length); }
  }
});

test('dikdörtgenin çevresi 30 Aralık Çarşamba açılır; önce yerine önceki konulardan soru gelir', () => {
  const kapali = new Date(2026, 11, 29, 23, 59).getTime(), acik = new Date(2026, 11, 30).getTime(), say = l => Object.keys(KONULAR).map(k => l.filter(s => s.konu === k).length), ek = new Set();
  let son = [];
  for (let i = 0; i < 200; i++) {
    const d = denemeTarihli([], kapali), g = grupTarihli([], kapali), fark = say(d).map((n, j) => n - [1, 2, 2, 2, 0][j]);
    assert.deepStrictEqual([...fark].sort(), [0, 0, 0, 0, 1]); assert.strictEqual(fark[4], 0); ek.add(fark.indexOf(1));
    assert.deepStrictEqual(say(g), [4, 5, 7, 6, 0]);
    for (const l of [d, g]) assert.strictEqual(new Set(l.map(s => s.kalip)).size, l.length);
    assert.strictEqual(say(denemeTarihli([], acik))[4], 1); assert.strictEqual(say(grupTarihli([], acik))[4], 3);
  }
  assert.strictEqual(ek.size, 4);
  for (let i = 0; i < 40; i++) son = son.concat((i % 4 ? denemeTarihli : grupTarihli)(son, kapali).map(s => s.anahtar));
  assert.strictEqual(new Set(son).size, son.length);
});

test('çember konusunda üçgenin çevresi sorulmaz', () => { for (const f of Object.values(HAVUZ.cember).flat()) for (let i = 0; i < 100; i++) { const s = f(); assert.ok(!/çevre/i.test(duz(s.metin + s.cozum)), f.name); } });

const oyna = (oyunlar) => { const son = []; for (const uret of oyunlar) for (const s of uret([...son])) son.push(s.anahtar); return son; };
test('görülen soru yeniden gelmez: 60 bireysel, 20 grup, karışık', () => {
  for (const [ad, oyunlar] of [['bireysel', Array(60).fill(denemeUret)], ['grup', Array(20).fill(grupUret)], ['karışık', Array.from({ length: 40 }, (_, i) => i % 3 ? denemeUret : grupUret)]]) {
    const son = oyna(oyunlar); assert.strictEqual(new Set(son).size, son.length, ad);
  }
});
test('soru tipleri sırayla döner: 10 bireysel tırmanışta 65 tipin hepsi gelir', () => {
  for (let i = 0; i < 20; i++) assert.strictEqual(new Set(oyna(Array(10).fill(denemeUret)).map(a => a.split('|')[0])).size, 65);
});
test('havuz tükenince en eski görülen soru gelir', () => {
  const hepsi = new Set(); for (let i = 0; i < 4000; i++) for (const f of HAVUZ.cokgen.zor) hepsi.add(`${f.name}|${f().anahtar}`);
  const son = [...hepsi], ilk = new Set(son.slice(0, 6)); for (let i = 0; i < 20; i++) assert.ok(ilk.has(soruUret('cokgen', 'zor', son).anahtar));
});

test('grup puanı: her soru tipinin zorluğuna göre puanı var, 50 arada bir çıkar', () => {
  for (const f of ['./soru.js', './soru6.js', './soru7.js']) {
    const M = require(f);
    for (const k in M.HAVUZ) for (const z of ['orta', 'zor']) {
      const kalip = [];   // kullanılan kalıp sona kaldığı için her tip bir kez gelir
      for (const _ of M.HAVUZ[k][z]) { const s = M.soruUret(k, z, [], kalip); assert.ok((z === 'orta' ? [10, 20, 30, 40] : [30, 40, 50]).includes(s.puan), `${f} ${k} ${s.kalip}: ${s.puan}`); }
      assert.strictEqual(new Set(kalip).size, M.HAVUZ[k][z].length, `${f} ${k} ${z}`);
    }
    let elli = 0; for (let i = 0; i < 200; i++) { const p = M.grupUret([]).map(s => s.puan); elli += p.filter(x => x === 50).length; assert.ok(new Set(p).size >= 4, `${f} ${p}`); }
    assert.ok(elli / 200 > .5 && elli / 200 < 3, `${f} oyun başına 50 puan: ${elli / 200}`);
  }
});
