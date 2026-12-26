// Yazılı Zirvesi 6. sınıf soru motoru: 1. dönem 2. matematik yazılısının beş kazanımı (Senaryo 1: 1-1-2-1-2 soru).
// Soru tipleri ÇK-7 ile MEB 6. sınıf 1. kitaptaki tiplerdir; metin ve sayılar bize ait, sayılar zihinden çözülecek kadar yuvarlaktır.
// Yardımcılar ve soru seçimi soru.js'ten gelir (önce o yüklenir). soru6.test.js dener.
(function () {
  const Z = typeof module !== 'undefined' && module.exports ? require('./soru.js') : globalThis.ZirveSoru;
  const { r, sec, karistir, secN, AD, sayi, sik, sira, tablo, svg, yazi, izgara, ifadeSorusu, uretici, MUREKKEP, DOLGU, KIRMIZI } = Z.yardim;

  const KONULAR = {
    ondalik: { ad: 'Ondalık Gösterim', kod: 'MAT.6.1.5' },
    bolme: { ad: 'Kesir ve Bölme', kod: 'MAT.6.1.6' },
    problem: { ad: 'Kesir ve Yüzde Problemleri', kod: 'MAT.6.1.7' },
    uzunluk: { ad: 'Uzunluk Ölçme', kod: 'MAT.6.1.8' },
    veri: { ad: 'Veri', kod: 'MAT.6.5.1' }
  };

  /* ---------- sayı ve kesir yazma ---------- */
  const yu = x => Math.round(x * 1e4) / 1e4;
  function Y(n) {   // 2.5 -> 2,5; 12500 -> 12 500 (dört basamak bitişik, kitaptaki gibi). Yazılmakta olan "2," da olur.
    const [t, o] = String(n).replace('.', ',').split(',');
    return (t.length > 4 ? t.replace(/\B(?=(\d{3})+$)/g, '\u00a0') : t) + (o === undefined ? '' : ',' + o);
  }
  function sayiOku(metin) {   // 2,5 = 2,50
    const s = String(metin ?? '').replace(/\s+/g, '');
    return /^\d{1,9}(,\d{1,6})?$/.test(s) ? Number(s.replace(',', '.')) : null;
  }
  const obeb = (a, b) => b ? obeb(b, a % b) : a;
  const sade = (p, q) => { const g = obeb(p, q); return [p / g, q / g]; };
  const K = (p, q) => `<span class="ks" role="img" aria-label="${p}/${q}"><i>${p}</i><i>${q}</i></span>`;
  const T = (t, p, q) => `<span class="tks">${t} ${K(p, q)}</span>`;
  function kesirYaz(p, q) { const [a, b] = sade(p, q); return b === 1 ? String(a) : a > b ? T(Math.floor(a / b), a % b, b) : K(a, b); }   // en sade, tam sayılı
  const ceyrek = n => kesirYaz(n, 4);
  const D = (on, devir) => `${on}<span class="devir">${devir}</span>`;
  // 3/8’ü, %40’ı: son okunan sayıya göre iyelik eki; -Ni: belirtme (…ünü), -E: yönelme (…üne)
  const EK = { 1: 'i', 2: 'si', 3: 'ü', 4: 'ü', 5: 'i', 6: 'sı', 7: 'si', 8: 'i', 9: 'u', 10: 'u', 20: 'si', 30: 'u', 40: 'ı', 50: 'si', 60: 'ı', 70: 'i', 80: 'i', 90: 'ı' };
  const ek = n => EK[n % 10 || n % 100], ekNi = n => `${ek(n)}n${ek(n).at(-1)}`, ekE = n => `${ek(n)}n${'iü'.includes(ek(n).at(-1)) ? 'e' : 'a'}`;
  const Ke = (p, q, f = ek) => `<span class="tks">${K(p, q)}’${f(p)}</span>`, yuzde = (p, f = ek) => `%${p}’${f(p)}`;
  const TL = n => `${Y(n)} TL`;
  const ayri = (l, f = x => x) => { const g = new Set(); return l.filter(x => { const k = f(x); return !g.has(k) && g.add(k); }); };
  // Kesir şıkları: hepsi en sade hâlde, değerleri farklı
  function kesirSik(k, metin, [p, q], yanlis, cozum, ek = {}) {
    const deger = ([a, b]) => Math.round(a / b * 1e6), aday = ayri([...yanlis, [p, q * 2], [p * 2, q], [p + 1, q], [p, q + 1], [p + 1, q + 1]].filter(([a, b]) => a > 0 && b > 0 && deger([a, b]) !== deger([p, q])), deger);
    return sik(k, metin, kesirYaz(p, q), aday.slice(0, 3).map(([a, b]) => kesirYaz(a, b)), cozum, ek);
  }
  const kartlar = l => `<div class="kartlar">${l.map(x => `<span>${x}</span>`).join('')}</div>`;
  const sirali = l => [...l].sort((a, b) => a - b);
  const topla = l => l.reduce((a, b) => a + b, 0);

  /* ---------- şekiller ---------- */
  const boya = (en, boy, n, u) => svg(en * u + 4, boy * u + 4, Array.from({ length: n }, (_, i) => boy === 10 ? [Math.floor(i / 10), i % 10] : [i % en, Math.floor(i / en)]).map(([x, y]) => `<rect x="${2 + x * u}" y="${2 + y * u}" width="${u}" height="${u}" fill="#4a78d0"/>`).join('')
    + izgara(en, boy, u, 2, 2).replace('#b9c6d8', MUREKKEP) + `<rect x="2" y="2" width="${en * u}" height="${boy * u}" fill="none" stroke="${MUREKKEP}" stroke-width="2.5"/>`);
  function dogru(sol, sag, i) {
    let s = `<path d="M10,46H390" stroke="${MUREKKEP}" stroke-width="2.6"/>`;
    for (let j = 0; j <= 10; j++) s += `<path d="M${40 + j * 32},${j % 10 ? 40 : 34}V${j % 10 ? 52 : 58}" stroke="${MUREKKEP}" stroke-width="2.2"/>`;
    return svg(400, 82, s + yazi(40, 71, sol, 17) + yazi(360, 71, sag, 17) + `<circle cx="${40 + i * 32}" cy="46" r="6" fill="${KIRMIZI}"/>` + yazi(40 + i * 32, 22, 'K', 18, KIRMIZI));
  }
  function direkler(n, L) {
    const a = 340 / (n - 1);
    return svg(380, 92, `<path d="M20,70H360" stroke="${MUREKKEP}" stroke-width="5"/>` + Array.from({ length: n }, (_, i) => `<path d="M${20 + i * a},70V22h9" stroke="#5d6f87" stroke-width="4" fill="none"/><circle cx="${31 + i * a}" cy="25" r="5" fill="#f2a541"/>`).join('') + yazi(190, 84, `${Y(L)} m`, 15, KIRMIZI));
  }
  // Antik Mısır birim kesirleri: göz biçimi 1, altındaki çizgiler payda (kemer = 10)
  const misirSimge = (x, y, n) => `<ellipse cx="${x}" cy="${y}" rx="21" ry="7" fill="#fff" stroke="${MUREKKEP}" stroke-width="2.4"/>` + (n === 10 ? `<path d="M${x - 8},${y + 32}V${y + 20}a8,8 0 0 1 16,0V${y + 32}" fill="none" stroke="${MUREKKEP}" stroke-width="3"/>`
    : Array.from({ length: n }, (_, i) => `<rect x="${x - (n * 9 - 4) / 2 + i * 9}" y="${y + 14}" width="5" height="16" fill="#fff" stroke="${MUREKKEP}" stroke-width="1.8"/>`).join(''));
  const MISIR = [3, 4, 5, 6, 10];
  const misirSekil = (a, b, islem) => svg(380, 162, MISIR.map((n, i) => `<rect x="${i * 76}" y="0" width="76" height="98" fill="${i % 2 ? '#fff' : DOLGU}" stroke="${MUREKKEP}" stroke-width="1.6"/>` + misirSimge(i * 76 + 38, 15, n) + yazi(i * 76 + 38, 64, '1', 15) + `<path d="M${i * 76 + 28},73h20" stroke="${MUREKKEP}" stroke-width="2"/>` + yazi(i * 76 + 38, 84, n, 15)).join('')
    + misirSimge(110, 116, a) + yazi(165, 128, islem, 28, KIRMIZI) + misirSimge(220, 116, b) + yazi(285, 128, '= ?', 26, KIRMIZI));

  /* ================= 1. ONDALIK GÖSTERİM ================= */
  const BAS = ['yüzler', 'onlar', 'birler', 'onda birler', 'yüzde birler', 'binde birler'], PAYDA = [0, 0, 0, 10, 100, 1000];
  const terim = (d, i) => `<span class="tks">${d} × ${i < 3 ? [100, 10, 1][i] : K(1, PAYDA[i])}</span>`;
  const basamakTopla = b => yu(topla(b.map((d, i) => d * [100, 10, 1, .1, .01, .001][i])));
  const farkliRakam = n => secN([1, 2, 3, 4, 5, 6, 7, 8, 9], n);
  const ondaliklar = (d, tam) => `${tam},${d.join('')}`;
  const USLU = [['3² · 2²', 36], ['2³ · 5', 40], ['2⁴ · 3', 48], ['5² · 2', 50], ['3² · 7', 63], ['2³ · 3²', 72], ['2³ · 7', 56], ['3³ · 2', 54], ['2² · 7', 28], ['2² · 5', 20], ['3² · 5', 45], ['5² · 3', 75], ['2⁴ · 5', 80], ['3⁴', 81], ['2⁵', 32]];
  const YUZDELIK = [[1, 20], [1, 4], [1, 2], [3, 4], [1, 5], [2, 5], [3, 20], [1, 25], [3, 25], [1, 50], [7, 20], [4, 5]];

  const ondalik = {
    orta: [
      function cozumluYaz() {
        const ilk = r(0, 1), son = r(4, 5), b = Array.from({ length: 6 }, (_, i) => i < ilk || i > son ? 0 : r(1, 9)); b[r(ilk + 1, son - 1)] = 0;
        const v = basamakTopla(b);
        return sayi(`${v}`, `Çözümlenmiş hâli verilen ondalık gösterimi yaz.<br>${b.map((d, i) => d ? terim(d, i) : '').filter(Boolean).join(' + ')}`, v, `Verilmeyen ${BAS[b.findIndex((d, i) => !d && i >= ilk)]} basamağına 0 yazılır: ${Y(v)}.`);
      },
      function basamakDegeri6() {
        const d = farkliRakam(5), i = r(2, 4), s = `${d[0]}${d[1]},${d.slice(2).join('')}`, x = d[i];
        return sik(`${s}-${i}`, `<b>${s}</b> ondalık gösteriminde <u>${x}</u> rakamının basamak değeri kaçtır?`, K(x, PAYDA[i + 1]), [10, 100, 1000].filter(p => p !== PAYDA[i + 1]).map(p => K(x, p)).concat(String(x)), `${x} rakamı ${BAS[i + 1]} basamağındadır: ${x} × ${K(1, PAYDA[i + 1])} = ${K(x, PAYDA[i + 1])}.`);
      },
      function toplamHangisi() {
        const [a, b, c, d] = farkliRakam(4), bos = r(3, 4), yaz = (l) => `<span class="tks">${a}0 + ${b} + ${l.map(([x, p]) => K(x, p)).join(' + ')}</span>`;
        const s = `${a}${b},${bos === 3 ? `0${c}${d}` : `${c}0${d}`}`, dogruL = bos === 3 ? [[c, 100], [d, 1000]] : [[c, 10], [d, 1000]];
        return sik(s, `<b>${s}</b> ondalık gösteriminin basamak değerlerinin toplamı biçiminde yazılışı hangisidir?`, yaz(dogruL), [yaz([[c, 10], [d, 100]]), yaz(bos === 3 ? [[c, 10], [d, 1000]] : [[c, 100], [d, 1000]]), yaz(bos === 3 ? [[d, 100], [c, 1000]] : [[d, 10], [c, 1000]])],
          `${BAS[bos][0].toLocaleUpperCase('tr-TR') + BAS[bos].slice(1)} basamağında 0 var: ${c} ${BAS[bos === 3 ? 4 : 3]}, ${d} binde birler basamağındadır.`);
      },
      function yuvarla() {
        const i = r(0, 2), p = [1000, 100, 10][i], tam = r(1, 40), v = tam * 1000 + (Math.random() < .3 ? [r(951, 989), r(951, 989), r(951, 989)][i] : r(101, 989)), kes = i === 0 ? Math.floor(v / 10) * 10 : v;
        const x = kes % p === 0 ? kes + p / 2 : kes, rakam = Math.floor(x / (p / 10)) % 10, c = Math.floor(x / p + .5) * p / 1000;
        return sayi(`${x}-${i}`, `<b>${Y(x / 1000)}</b> ondalık gösterimi <u>${BAS[i + 2]}</u> basamağına yuvarlanırsa kaç olur?`, yu(c), `Sağındaki rakam ${rakam}: ${rakam >= 5 ? '5 ya da daha büyük, basamak 1 artar' : '5’ten küçük, basamak değişmez'}. Sonuç ${Y(yu(c))}.`);
      },
      function dogruOku() {
        const olcek = sec([10, 100]), a = r(3, 99) + (olcek === 100 ? 100 : 0), i = r(1, 9), v = yu((a * 10 + i) / olcek / 10), sol = Y(yu(a / olcek)), sag = Y(yu((a + 1) / olcek));
        return sayi(`${v}`, 'Sayı doğrusunda iki sayının arası 10 eş parçaya ayrılmıştır. <b>K</b> noktasına karşılık gelen ondalık gösterim kaçtır?', v, `Her aralık ${Y(yu(1 / olcek / 10))}. ${sol} sayısından ${i} aralık sonra: ${Y(v)}.`, { sekil: dogru(sol, sag, i) });
      },
      function yuzlukModel() {
        const [a, b] = farkliRakam(2), yaz = (p, x, q, y) => `<span class="tks">${K(x, p)} + ${K(y, q)}</span>`;
        return sik(`${a}${b}`, 'Yüzlük kartta boyalı kısmı hangisi gösterir?', yaz(10, a, 100, b), [yaz(10, b, 100, a), yaz(10, a, 10, b), yaz(100, a, 100, b)], `${a} dolu sütun ${K(a, 10)}, kalan ${b} küçük kare ${K(b, 100)}: toplam 0,${a}${b}.`, { sekil: boya(10, 10, a * 10 + b, 15) });
      }
    ],
    zor: [
      function seritBasamak() {
        const [q, en, boy, u] = sec([[8, 8, 1, 36], [8, 4, 2, 40], [4, 4, 1, 52], [20, 10, 2, 28], [25, 5, 5, 26]]);
        for (;;) {
          const p = r(1, q - 1), s = String(yu(p / q)).split('.')[1], i = r(0, s.length - 1), d = +s[i];
          if (s.length < 2 || !d) continue;
          const v = yu(d / 10 ** (i + 1));
          return sayi(`${p}/${q}-${en}-${i}`, `Boyalı kısmın gösterdiği kesrin ondalık gösteriminde <u>${BAS[i + 3]}</u> basamağındaki rakamın basamak değeri kaçtır?`, v, `${K(p, q)} = ${Y(yu(p / q))}. ${BAS[i + 3][0].toLocaleUpperCase('tr-TR') + BAS[i + 3].slice(1)} basamağında ${d} var: ${Y(v)}.`, { sekil: boya(en, boy, p, u) });
        }
      },
      function usluToplam() {
        const [m, t] = sec(USLU), b = r(1, Math.min(9, 99 - t)), [p, q] = sec(YUZDELIK), v = yu(t + b + p / q);
        const top = topla(String(v).replace('.', '').split('').map(Number));
        return sayi(`${t}-${b}-${p}/${q}`, `Bir ondalık gösterimin değeri <b class="tks">${m} + ${b} + ${K(p, q)}</b> toplamına eşittir. Bu ondalık gösterimin <u>rakamları toplamı</u> kaçtır?`, top, `${t} + ${b} + ${Y(yu(p / q))} = ${Y(v)}. Rakamları toplamı ${top}.`);
      },
      function yuvarlaHangisi() {
        const i = r(0, 1), o = 10 ** (i + 1), t = r(i ? 11 : 2, 98), yaz = v => Y(yu(v / o)), g = t * 10;   // hedef t / 10^i
        const c = g + sec([-5, -4, -3, -2, -1, 1, 2, 3, 4]), y = [g + 5, g - 6, g + r(6, 9), g - r(7, 9)];
        return sik(`${c}-${i}`, `Hangisi <u>${BAS[i + 2]}</u> basamağına yuvarlandığında <b>${yaz(g)}</b> olur?`, yaz(c), secN(ayri(y), 3).map(yaz), `${yaz(g - 5)} ile ${yaz(g + 4)} arasındakiler ${yaz(g)} olur.`);
      },
      function ondalikSirala() {
        const t = r(1, 20), x = r(2, 8), l = secN(ayri([[x], [0, x], [x, r(1, 9)], [x - 1, 9], [0, x, r(1, 9)], [x, 0, r(1, 9)], [x - 1, r(1, 8), r(1, 9)]], d => d.join('')), 4).map(d => ondaliklar(d, t));
        const s = l.sort((a, b) => sayiOku(a) - sayiOku(b)), artan = Math.random() < .5;
        return sira(`${s.join('<')}-${artan}`, `Ondalık gösterimleri <u>${artan ? 'küçükten büyüğe' : 'büyükten küçüğe'}</u> sırala.`, artan ? s : [...s].reverse(), 'Tam kısımlar eşit. Önce onda birler, sonra yüzde birler, sonra binde birler basamağına bakılır.');
      },
      function fiyatTopla() {
        const u = secN(['Elma', 'Portakal', 'Mandalina', 'Muz', 'Armut'], 3).map(ad => ({ ad, d: [r(2, 5), r(0, 9), r(1, 9)] })), f = ({ d }) => d[0] * 100 + d[1] * 10 + d[2];
        const [a, b] = secN(u, 2), v = yu((f(a) + f(b)) / 10), yaz = d => d.map((x, i) => x ? terim(x, i + 1) : '').filter(Boolean).join(' + ');
        return sayi(`${a.ad}${f(a)}-${b.ad}${f(b)}`, `Tabloda meyvelerin kilogram fiyatları (TL) çözümlenmiştir. Birer kilogram <b>${a.ad.toLocaleLowerCase('tr-TR')}</b> ve <b>${b.ad.toLocaleLowerCase('tr-TR')}</b> alan kişi kaç TL öder?`, v, `${Y(f(a) / 10)} + ${Y(f(b) / 10)} = ${Y(v)} TL.`, { birim: 'TL', sekil: tablo(['Meyve', '1 kg fiyatı'], u.map(x => [x.ad, yaz(x.d)])) });
      },
      function ikiDeger() {
        const [a, b, c] = farkliRakam(3), [i, j, k] = sec([[0, 2, 1], [0, 1, 2], [1, 2, 0]]), t = r(1, 30), yaz = l => { const d = []; l.forEach(([y, x]) => { d[y] = x; }); return ondaliklar(d, t); };
        return sik(`${t}-${a}${b}${c}-${i}${j}`, `Hangi ondalık gösterimde basamak değerleri <b>${K(a, PAYDA[i + 3])}</b> ve <b>${K(b, PAYDA[j + 3])}</b> olan iki rakam vardır?`, yaz([[i, a], [j, b], [k, c]]), [yaz([[i, b], [j, a], [k, c]]), yaz([[i, a], [k, b], [j, c]]), yaz([[k, a], [j, b], [i, c]])],
          `${a}, ${BAS[i + 3]} basamağında; ${b}, ${BAS[j + 3]} basamağında olmalı.`);
      }
    ]
  };

  /* ================= 2. KESİR VE BÖLME ================= */
  // p/q = tam,nd(devir): uzun bölme
  function bol(p, q) {
    let k = p % q, s = ''; const yer = {};
    while (k && !(k in yer)) { yer[k] = s.length; k *= 10; s += Math.floor(k / q); k %= q; }
    return { tam: Math.floor(p / q), nd: k ? s.slice(0, yer[k]) : s, d: k ? s.slice(yer[k]) : '' };
  }
  const uzat = ([nd, d]) => (nd + (d ? d.repeat(12) : '0'.repeat(12))).slice(0, 12);
  const devirAc = (tam, [nd, d]) => d ? `${tam},${nd}${d.repeat(3)}...` : `${tam},${nd}`;
  const devirYazi = (tam, [nd, d]) => d ? D(`${tam},${nd}`, d) : `${tam},${nd}`;
  // Devirli bir gösterimin karıştırılan eşleri: devir yanlış yerde, devir çizgisi unutulmuş, sıra ters
  const devirYanlis = (nd, d) => { const h = nd + d; return secN(ayri([['', h], [h, ''], [h.slice(0, -1), h.slice(-1)], [nd, [...d].reverse().join('')], [nd + '0', d], h.length < 3 && ['', '0' + h], [h, '0' + d.slice(-1)]].filter(x => x && uzat(x) !== uzat([nd, d])), uzat), 3); };
  function devirSec() {   // tam kısım, devretmeyen (0-1 rakam), devreden (1-2 rakam)
    const [a, b, c] = farkliRakam(3), [nd, d] = sec([['', `${a}`], [`${a}`, `${b}`], ['', `${a}${b}`], [`${a}`, `${b}${c}`], ['0', `${a}`]]);
    return { tam: r(0, 9), nd, d };
  }
  const SONLU = [[3, 4], [7, 8], [9, 20], [6, 12], [9, 15], [21, 24], [11, 4], [13, 25], [6, 15], [27, 36], [12, 30], [14, 35], [7, 5], [18, 45], [33, 60], [5, 8], [17, 50]];
  const DEVIRLI = [[5, 6], [4, 9], [7, 12], [8, 15], [2, 3], [5, 11], [10, 6], [7, 30], [11, 18], [10, 15], [4, 12], [6, 9], [15, 18], [7, 3], [14, 9], [9, 11]];
  const genislet = (p, q) => { const [a, b] = sade(p, q), o = [10, 100, 1000].find(x => x % b === 0); return `${a === p ? '' : `${K(a, b)} = `}${b === o ? '' : `${K(a * o / b, o)} = `}${Y(yu(p / q))}`; };
  const PAYLAS = [['litre süt', 'şişeye', 'Bir şişeye', 'L', 'litre süt konur'], ['kilogram ceviz', 'kişiye', 'Bir kişiye', 'kg', 'kilogram ceviz düşer'], ['metre kurdele', 'eş parçaya', 'Bir parçaya', 'm', 'metre kurdele düşer'], ['TL', 'arkadaşa', 'Bir kişiye', 'TL', 'TL düşer']];
  const BOLME_DOGRU = [
    [`${K(1, 3)} kesrinin ondalık gösterimi devirlidir.`, '1 ÷ 3 = 0,333... Kalan hep 1 olur.'],
    [`${D('0,', '6')} ondalık gösterimi 0,6’dan büyüktür.`, '0,666... sayısı 0,600’den büyüktür.'],
    [`${K(9, 15)} kesrinin ondalık gösterimi sonludur.`, `Sadeleşince ${K(3, 5)} = 0,6 olur.`],
    [`${K(7, 8)} kesrinin ondalık gösterimi 0,875’tir.`, `8 × 125 = 1000 olduğundan ${K(7, 8)} = ${K(875, 1000)}.`],
    ['Bir kesrin payı paydasına bölünerek ondalık gösterimi bulunur.', 'Kesir çizgisi bölme demektir.'],
    [`${K(9, 9)} kesrinin değeri 1’dir.`, '9 ÷ 9 = 1.'],
    [`${K(13, 5)} kesrinin ondalık gösterimi 2’den büyüktür.`, '13 ÷ 5 = 2,6.']
  ];
  const BOLME_YANLIS = [
    [`${K(1, 3)} kesrinin ondalık gösterimi 0,3’tür.`, `0,3 = ${K(3, 10)}. ${K(1, 3)} ise 0,333... diye sürer.`],
    [`${K(5, 6)} kesrinin ondalık gösterimi sonludur.`, '5 ÷ 6 = 0,8333... 3 rakamı devreder.'],
    [`${K(3, 8)} kesrinin ondalık gösterimi 0,38’dir.`, '3 ÷ 8 = 0,375.'],
    [`${K(2, 5)} kesrinin ondalık gösterimi 2,5’tir.`, '2 ÷ 5 = 0,4.'],
    [`${D('0,', '4')} ondalık gösterimi 0,4’e eşittir.`, '0,444... sayısı 0,4’ten büyüktür.'],
    [`${K(6, 12)} kesrinin ondalık gösterimi devirlidir.`, `Sadeleşince ${K(1, 2)} = 0,5 olur.`],
    [`${K(7, 4)} kesrinin ondalık gösterimi 1’den küçüktür.`, '7 ÷ 4 = 1,75.']
  ];

  const bolme = {
    orta: [
      function kesirOndalik() {
        let p, q; do { q = sec([4, 5, 8, 20, 25, 50]); p = r(1, Math.min(60, 2 * q + 3)); } while (p % q === 0);
        if (Math.random() < .4) [p, q] = sec([[18, 90], [21, 24], [6, 8], [40, 16], [9, 12], [12, 15], [27, 90], [36, 60], [14, 35], [45, 60], [30, 75], [6, 24], [33, 44], [24, 40], [15, 6], [36, 48]]);
        return sayi(`${p}/${q}`, `<b>${K(p, q)}</b> kesrinin ondalık gösterimi kaçtır?`, yu(p / q), `${K(p, q)} = ${genislet(p, q)}.`);
      },
      function devirAcilim() {
        const { tam, nd, d } = devirSec();
        return sik(`${tam},${nd}(${d})`, `<b>${devirYazi(tam, [nd, d])}</b> devirli ondalık gösteriminin açılımı hangisidir?`, devirAc(tam, [nd, d]), devirYanlis(nd, d).map(x => devirAc(tam, x)), `Yalnız çizginin altındaki ${d} tekrar eder.`);
      },
      function devirCizgisi() {
        const { tam, nd, d } = devirSec();
        return sik(`${tam},${nd}(${d})`, `<b>${devirAc(tam, [nd, d])}</b> devirli ondalık gösterimi devir çizgisiyle nasıl yazılır?`, devirYazi(tam, [nd, d]), devirYanlis(nd, d).map(x => devirYazi(tam, x)), `Tekrar eden kısım ${d}. Çizgi yalnız onun üstüne konur.`);
      },
      function esitPaylas() {
        const [ne, kime, bir, birim, son] = sec(PAYLAS); let p, q; do { q = sec([4, 5, 8, 20, 25]); p = r(2, q === 8 ? 20 : 48); } while (p % q === 0 || birim === 'TL' && q === 8);   // 0,875 TL olmaz
        return sayi(`${birim}-${p}-${q}`, `<b>${p}</b> ${ne} <b>${q}</b> ${kime} eşit olarak paylaştırılıyor. ${bir} kaç ${son}?`, yu(p / q), `${p} ÷ ${q} = ${K(p, q)} = ${genislet(p, q)}.`, { birim });
      },
      function duzgunKenar() {
        const [ad, n] = sec([['kare', 4], ['düzgün beşgen', 5], ['düzgün sekizgen', 8], ['eşkenar dörtgen', 4]]); let c; do c = r(n + 1, n === 8 ? 36 : 60); while (c % n === 0);
        return sayi(`${ad}-${c}`, `Çevre uzunluğu <b>${c} m</b> olan <b>${ad}</b> biçimindeki bahçenin bir kenarı kaç metredir?`, yu(c / n), `${n} kenarı eşit: ${c} ÷ ${n} = ${Y(yu(c / n))} m.`, { birim: 'm' });
      }
    ],
    zor: [
      function hesapMakinesi() {
        let p, q; do { q = sec([3, 6, 9, 11, 15]); p = r(2, q === 11 ? 10 : q === 15 ? 14 : 35); } while (!bol(p, q).d);
        const { tam, nd, d } = bol(p, q);
        return sik(`${p}/${q}`, 'Hesap makinesinde sırayla bu tuşlara basılıyor. Ekrandaki sonuç devir çizgisiyle nasıl yazılır?', devirYazi(tam, [nd, d]), devirYanlis(nd, d).map(x => devirYazi(tam, x)), `${p} ÷ ${q} = ${devirAc(tam, [nd, d])} Tekrar eden: ${d}.`, { sekil: kartlar([...String(p), '÷', ...String(q), '=']) });
      },
      function devirliHangisi() {
        const dev = Math.random() < .5, [p, q] = sec(dev ? DEVIRLI : SONLU), diger = secN(dev ? SONLU : DEVIRLI, 3), b = bol(p, q);
        return sik(`${dev}-${p}/${q}-${topla(diger.map(x => x[0]))}`, `Hangi kesrin ondalık gösterimi <u>${dev ? 'devirlidir' : 'sonludur (devirli değildir)'}</u>?`, K(p, q), diger.map(([a, c]) => K(a, c)), dev ? `${p} ÷ ${q} = ${devirAc(b.tam, [b.nd, b.d])}` : `${K(p, q)} = ${genislet(p, q)}. Diğerlerinde bölme bitmez.`);
      },
      function devirliKesir() {
        const q = sec([3, 9, 11]); let p; do p = r(1, q === 11 ? 10 : 26); while (p % q === 0 || q === 9 && p % 3 === 0);
        const { tam, nd, d } = bol(p, q), g = devirYazi(tam, [nd, d]);
        return kesirSik(`${p}/${q}`, `<b>${g}</b> devirli ondalık gösterimi hangi kesre eşittir?`, [p, q], [[tam * 10 ** d.length + +d, 10 ** d.length], [p + 1, q], [p + 2, q], [p, q === 9 ? 11 : 9]].slice(0, 4), `${p} ÷ ${q} = ${devirAc(tam, [nd, d])}`);
      },
      function kesirSirala() {
        const H = [[1, 2], [3, 4], [2, 5], [3, 5], [4, 5], [5, 8], [7, 8], [3, 8], [1, 4], [7, 20], [9, 20], [1, 3], [2, 3], [5, 6], [6, 5], [9, 8]]; let l;
        do l = secN(H, 4).sort((a, b) => a[0] / a[1] - b[0] / b[1]); while (l.some((x, i) => i && x[0] / x[1] - l[i - 1][0] / l[i - 1][1] < .045));
        const oku = ([p, q]) => { const b = bol(p, q); return b.d ? devirAc(b.tam, [b.nd, b.d]) : Y(yu(p / q)); };
        return sira(l.map(x => x.join('/')).join('<'), 'Kesirleri ondalık gösterimlerini düşünerek <u>küçükten büyüğe</u> sırala.', l.map(([p, q]) => K(p, q)), `${l.map(oku).join(' &lt; ')}`);
      },
      function bolmeIfade() { return ifadeSorusu('', BOLME_DOGRU, BOLME_YANLIS, 'i'); },
      function kacinciRakam() {
        let x; do x = devirSec(); while (x.d.length < 2); const { nd, d } = x, n = r(7, 20), h = (nd + d.repeat(20))[n - 1];
        return sayi(`${nd}(${d})-${n}`, `<b>${devirYazi(0, [nd, d])}</b> devirli ondalık gösteriminde virgülden sonraki <b>${n}.</b> rakam kaçtır?`, +h, `${devirAc(0, [nd, d])} ${nd ? `İlk rakam ${nd}, sonra ` : ''}${d[0]} ve ${d[1]} sırayla gelir. ${n % 2 ? 'Tek' : 'Çift'} sıralarda ${h} var.`);
      },
      function direkAralik() {
        const a = sec([4, 5, 8]); let L; do L = r(a + 1, a === 8 ? 60 : 90); while (L % a === 0);
        return sayi(`${L}-${a}`, `Uzunluğu <b>${L} m</b> olan yolun başından sonuna kadar eşit aralıklarla <b>${a + 1}</b> direk dikilmiştir. Yan yana iki direğin arası kaç metredir?`, yu(L / a), `${a + 1} direk arasında ${a} aralık var: ${L} ÷ ${a} = ${Y(yu(L / a))} m.`, { birim: 'm', sekil: direkler(a + 1, L) });
      },
      function yakitKarsilastir() {   // MEB: 1 L ile gidilen yol, kesir ve ondalık gösterimle karşılaştırma
        for (;;) {
          const b = r(10, 16), arac = [...'ABCD'].map(ad => { const L = sec([2, 4, 5, 10]); return { ad, L, km: Math.round(L * (b + r(-9, 9) / 10)) }; }), v = arac.map(x => yu(x.km / x.L)), m = Math.max(...v);
          const [b1, b2] = [...v].sort((x, y) => y - x); if (b1 - b2 < .2) continue;   // en iyi iki araç birbirine çok yakın olmasın
          const i = v.indexOf(m);
          return { ...sik(arac.map(x => `${x.km}/${x.L}`).join('-'), 'Tabloda dört aracın gittiği yol ve harcadığı benzin verilmiştir. Araçlar yol boyunca eşit miktarda benzin harcıyor. Hangi araç <u>1 L benzinle en uzun</u> yolu gider?', 'ABCD'[i], [],
            `1 L ile gidilen yol: ${arac.map((x, j) => `${x.ad} ${K(x.km, x.L)} = ${Y(v[j])} km`).join('; ')}. En uzun yolu ${'ABCD'[i]} aracı gider.`, { sekil: tablo(['Araç', 'Yol (km)', 'Benzin (L)'], arac.map(x => [x.ad, x.km, x.L])) }), siklar: ['A', 'B', 'C', 'D'] };
        }
      }
    ]
  };

  /* ================= 3. KESİR, ONDALIK VE YÜZDE PROBLEMLERİ ================= */
  const KALAN = [['Bir çiftlikteki', 'tavuğun', 'beyaz, diğerleri kahverengidir', 'Kahverengi tavuk sayısı'], ['Bir kütüphanedeki', 'kitabın', 'roman, diğerleri hikâyedir', 'Hikâye kitabı sayısı'], ['Bir trendeki', 'yolcunun', 'öğrenci, diğerleri yetişkindir', 'Yetişkin yolcu sayısı']];
  const YUZDE_KALAN = [
    (N, p, a) => [`${a}, <b>${N} km</b> yolun <b>${yuzde(p, ekNi)}</b> gidince mola veriyor. Geriye kaç kilometre yol kalmıştır?`, 'km'],
    (N, p) => [`Kapasitesi <b>${N} GB</b> olan belleğin <b>${yuzde(p)}</b> doludur. Boş kısım kaç GB’dir?`, 'GB'],
    (N, p, a) => [`${a}, kumbarasındaki <b>${N} TL</b>’nin <b>${yuzde(p)}</b> ile kitap alıyor. Kaç TL’si kalmıştır?`, 'TL']
  ];
  const problem = {
    orta: [
      function atikTopla() {
        const ne = sec(['atık pil', 'atık kâğıt', 'plastik kapak']); let h, T0, k;
        do { h = karistir([r(1, 4) + sec([.25, .75]), r(1, 4) + .5, r(1, 4) + sec([.05, .25, .5])]); T0 = sec([10, 12, 15]); k = yu(T0 - topla(h)); } while (k < .5 || k > 6);
        return sayi(`${ne}-${T0}-${h}`, `Bir sınıfın ödül alması için 4 haftada en az <b>${T0} kg</b> ${ne} toplaması gerekiyor. İlk üç haftada <b>${h.map(Y).join(' kg, ')} kg</b> topladılar. Son hafta en az kaç kilogram toplamalıdırlar?`, k, `Toplanan: ${Y(yu(topla(h)))} kg. ${T0} − ${Y(yu(topla(h)))} = ${Y(k)} kg.`, { birim: 'kg' });
      },
      function bardakDoldur() {
        const [ne, kaba, kap] = sec([['su', 'bardağa', 'bardak'], ['zeytinyağı', 'şişeye', 'şişe'], ['limonata', 'bardağa', 'bardak'], ['süt', 'kavanoza', 'kavanoz']]), [p, q] = sec([[1, 2], [1, 3], [1, 4], [1, 5], [1, 8], [2, 5], [3, 4], [2, 3], [3, 5]]), L = r(2, p > 1 ? 9 : 24) * p;
        return sayi(`${ne}-${L}-${p}/${q}`, `<b>${L} litre</b> ${ne}, her birine <b>${K(p, q)} litre</b> konarak ${kaba} dolduruluyor. Kaç ${kap} gerekir?`, L * q / p, `${L} ÷ ${K(p, q)} = ${L} × ${K(q, p)} = ${L * q / p}.`);
      },
      function kalanKesir() {
        const [yer, ne, d, soru] = sec(KALAN), [p, q] = sec([[3, 8], [2, 5], [3, 4], [5, 6], [2, 7], [5, 8], [4, 9], [3, 10], [2, 3]]), u = r(3, 12) * (q < 6 ? 5 : 1) * sec([1, 2]), N = u * q;
        return sayi(`${ne}-${N}-${p}/${q}`, `${yer} <b>${N}</b> ${ne} <b>${Ke(p, q)}</b> ${d}. ${soru} kaçtır?`, u * (q - p), `${N} ÷ ${q} = ${u}. Kalan ${K(q - p, q)}: ${q - p} × ${u} = ${u * (q - p)}.`);
      },
      function kesirdenDiger() {
        const [p, q] = sec([[3, 8], [2, 5], [3, 5], [4, 7], [5, 8], [4, 9], [5, 9], [3, 7]]), u = r(2, Math.floor(40 / q)), [a, b, dir] = sec([['kız', 'erkek', 'kızdır'], ['erkek', 'kız', 'erkektir']]);
        return sayi(`${a}-${p}/${q}-${u}`, `Bir sınıftaki öğrencilerin <b>${Ke(p, q)}</b> ${dir}. Sınıfta <b>${p * u}</b> ${a} öğrenci olduğuna göre kaç ${b} öğrenci vardır?`, u * (q - p), `${K(1, q)} kısım: ${p * u} ÷ ${p} = ${u}. Diğerleri: ${q - p} × ${u} = ${u * (q - p)}.`);
      },
      function yuzdeKalan() {
        const p = sec([10, 20, 25, 30, 40, 60, 75, 80, 15, 35]), N = r(2, 9) * 100 / (p % 10 ? 1 : sec([1, 2])), i = r(0, 2), [m, birim] = YUZDE_KALAN[i](N, p, sec(AD)), c = N * (100 - p) / 100;
        return sayi(`${i}-${N}-${p}`, m, c, `Kalan %${100 - p}: ${N} × ${K(100 - p, 100)} = ${c}.`, { birim });
      },
      function paraUstu() {
        const ne = sec(['elmadan', 'portakaldan', 'mandalinadan', 'armuttan', 'havuçtan']), f = r(12, 62) + sec([.5, .5, .25, .75]), kg = f % 1 === .5 ? sec([2, 4]) : 4, t = f * kg, v = Math.ceil((t + 1) / 50) * 50;
        return sayi(`${ne}-${f}-${kg}`, `Kilogramı <b>${Y(f.toFixed(2))} TL</b> olan ${ne} <b>${kg} kg</b> alıp kasaya <b>${v} TL</b> veren kişi kaç TL para üstü alır?`, v - t, `${kg} × ${Y(f)} = ${Y(t)} TL. ${v} − ${Y(t)} = ${Y(v - t)} TL.`, { birim: 'TL' });
      },
      function indirimli() {
        const ne = sec(['pantolonun', 'ayakkabının', 'montun', 'çantanın', 'gömleğin']), P = r(4, 18) * 50, p = sec([10, 20, 30, 40, 60]), c = P * (100 - p) / 100;
        return sayi(`${ne}-${P}-${p}`, `Etiket fiyatı <b>${P} TL</b> olan ${ne} fiyatına <b>%${p}</b> indirim yapılıyor. İndirimli fiyat kaç TL’dir?`, c, `${P} TL’nin ${yuzde(p)} ${P * p / 100} TL. ${P} − ${P * p / 100} = ${c} TL.`, { birim: 'TL' });
      },
      function kesrinKesri() {
        const ne = sec(['pizzanın', 'pastanın', 'böreğin']), [a, b] = sec([[3, 4], [2, 3], [4, 5], [5, 6], [3, 5], [6, 7], [5, 8], [3, 8], [8, 9]]), [c, d] = sec([[1, 2], [1, 3], [2, 3], [3, 4], [1, 4], [2, 5]]);
        return kesirSik(`${ne}-${a}/${b}-${c}/${d}`, `Dolapta bir ${ne} <b>${Ke(a, b)}</b> var. ${sec(AD)}, kalan bu parçanın <b>${Ke(c, d, ekNi)}</b> yedi. Yediği kısım <u>bütün</u> ${ne} kaçta kaçıdır?`, [a * c, b * d], [[a + c, b + d], [a * d, b * c], [a * (d - c), b * d], [c, d]], `${K(a, b)} × ${K(c, d)} = ${K(a * c, b * d)}${sade(a * c, b * d)[0] === a * c ? '' : ` = ${kesirYaz(a * c, b * d)}`}.`);
      },
      function kampanya() {   // MEB: kırtasiye kampanyası, şartı sağlayınca yüzde indirim
        const U = [['defter', 'Defter'], ['kalem', 'Kalem'], ['silgi', 'Silgi'], ['boya kalemi', 'Boya kalemi'], ['cetvel', 'Cetvel'], ['dosya', 'Dosya'], ['makas', 'Makas']], ad = sec(AD);
        for (;;) {
          const u = secN(U, 3), f = u.map(() => r(8, 40) + sec([0, .5])), n = u.map(() => r(2, 4)), t = yu(topla(f.map((x, i) => x * n[i])));
          if (t < 150 || t > 290) continue;
          const ind = yu(t / 10), c = t >= 200 ? yu(t - ind) : t;
          return sayi(u.map((x, i) => `${n[i]}${x[0]}${f[i]}`).join('-'), `${ad} kırtasiyeden <b>${n[0]}</b> ${u[0][0]}, <b>${n[1]}</b> ${u[1][0]} ve <b>${n[2]}</b> ${u[2][0]} alacak. Kırtasiyede <b>200 TL</b> ve üzeri alışverişte toplam tutardan <b>%10</b> indirim yapılıyor. ${ad} kaç TL öder?`, c,
            `Toplam: ${f.map((x, i) => `${n[i]} × ${Y(x)}`).join(' + ')} = ${Y(t)} TL. ${t >= 200 ? `200 TL ve üzeri: %10 indirim ${Y(ind)} TL. ${Y(t)} − ${Y(ind)} = ${Y(c)} TL.` : `200 TL’ye ulaşmıyor, indirim yok: ${Y(c)} TL.`}`,
            { birim: 'TL', sekil: tablo(['Ürün', 'Fiyatı'], u.map((x, i) => [x[1], `${Y(f[i].toFixed(2))} TL`])) });
        }
      },
      function ikiMarket() {   // MEB: iki markette farklı indirim
        for (;;) {
          const ne = sec(['zeytinyağının', 'deterjanın', 'kahvenin', 'balın', 'peynirin']), P = r(8, 30) * 20, p = sec([20, 25, 30]), d = r(2, 6) * 10, q = sec([10, 20]), a = P * (100 - p) / 100, b = (P - d) * (100 - q) / 100;
          if (a === b) continue;
          return sayi(`${ne}-${P}-${p}-${d}-${q}`, `İki markette aynı ${ne} fiyatı <b>${P} TL</b>’dir. Birinci market fiyata <b>%${p}</b> indirim yapıyor. İkinci market önce <b>${d} TL</b> indirim yapıyor, sonra yeni fiyata <b>%${q}</b> indirim daha yapıyor. İki marketteki son fiyatların farkı kaç TL’dir?`, Math.abs(a - b),
            `Birinci market: ${P} − ${P * p / 100} = ${a} TL. İkinci market: ${P} − ${d} = ${P - d} TL, ${P - d} − ${(P - d) * q / 100} = ${b} TL. Fark: ${Math.max(a, b)} − ${Math.min(a, b)} = ${Y(Math.abs(a - b))} TL.`, { birim: 'TL' });
        }
      }
    ],
    zor: [
      function muzeSuresi() {
        let s, t; do { s = [r(2, 5), r(1, 4), r(2, 4)]; t = r(8, 15); } while (t - topla(s) < 1 || t % 4 === 0 || topla(s) % 4 === 0 && t - topla(s) === 4);
        const k = t - topla(s);
        return kesirSik(`${t}-${s}`, `Sanal müze gezisi için <b>${ceyrek(t)} saat</b> süre ayrılmıştır. Tablodaki bölümlerin hepsi gezilince kaç saat <u>artar</u>?`, [k, 4], [[topla(s), 4], [k + 1, 4], [k + 2, 4], [k - 1, 4]], `Gezi: ${kesirYaz(topla(s), 4)} saat. Artan: ${ceyrek(t)} − ${kesirYaz(topla(s), 4)} = ${ceyrek(k)} saat.`, { sekil: tablo(['Bölüm', 'Süre (saat)'], [['Antik Mısır', ceyrek(s[0])], ['Babil', ceyrek(s[1])], ['Belgesel', ceyrek(s[2])]]) });
      },
      function bellekDosya() {
        const d = sec([3, 5, 6, 7, 10]), n = r(3, 8), a = Math.random() < .5 ? 0 : r(1, d - 1), t = n * d + a;
        return sayi(`${t}/${d}`, `Taşınabilir bellekte <b>${ceyrek(t)} GB</b> boş yer var. Her biri <b>${ceyrek(d)} GB</b> olan dosyalardan en fazla kaç tane sığar?`, n, `Çeyrek GB ile say: ${t} çeyrek ÷ ${d} çeyrek = ${n}${a ? `, ${a} çeyrek artar` : ''}.`);
      },
      function bahceAlani() {
        const [h1, h2] = sec([[1, 2], [1, 3], [2, 3], [3, 4]]), [[a, b], [c, d]] = sec([[[1, 4], [1, 2]], [[1, 5], [2, 5]], [[1, 6], [1, 2]], [[1, 10], [2, 5]], [[1, 3], [1, 6]], [[1, 4], [3, 8]], [[1, 10], [1, 2]], [[1, 8], [3, 4]], [[1, 5], [1, 2]]]);
        const o = b * d, k = o - a * d - c * b;
        return kesirSik(`${h1}/${h2}-${a}/${b}-${c}/${d}`, `Bir bahçenin <b>${Ke(h1, h2, ekE)}</b> çiçek dikilecektir. Çiçek alanının <b>${Ke(a, b, ekE)}</b> papatya, <b>${Ke(c, d, ekE)}</b> gül, kalanına yasemin dikiliyor. Yasemin alanı <u>bütün bahçenin</u> kaçta kaçıdır?`, [h1 * k, h2 * o], [[k, o], [h1 * (o - k), h2 * o], [o - k, o], [h1, h2]], `Yasemin, çiçek alanının ${kesirYaz(k, o)} kısmı. ${K(h1, h2)} × ${kesirYaz(k, o)} = ${kesirYaz(h1 * k, h2 * o)}.`);
      },
      function kdvToplam() {
        const [u, w] = sec([['Deterjan', 'Diş macunu'], ['Kalem kutusu', 'Defter'], ['Şampuan', 'Sabun'], ['Bisküvi', 'Meyve suyu']]), a = r(5, 20) * 10, b = r(3, 12) * 10, p = sec([20, 10]), q = 30 - p, c = (a * (100 + p) + b * (100 + q)) / 100;
        return sayi(`${u}-${a}-${b}-${p}`, 'Satış fiyatı, maliyete KDV eklenerek bulunur. Bu iki üründen <b>birer tane</b> alan kişi kaç TL öder?', c, `${a} + ${a * p / 100} = ${a * (100 + p) / 100}; ${b} + ${b * q / 100} = ${b * (100 + q) / 100}. Toplam ${c} TL.`, { birim: 'TL', sekil: tablo(['Ürün', 'Maliyet', 'KDV'], [[u, `${a} TL`, `%${p}`], [w, `${b} TL`, `%${q}`]]) });
      },
      function ikinciPaket() {
        const ne = sec(['makarnanın', 'pirincin', 'peynirin', 'çayın']), E = r(2, 9) * 10, a = sec([10, 20, 30, 40, 50]); let b; do b = sec([10, 20, 30, 40, 50]); while (b === a);
        const x = E * (100 - a) / 100, y = E * (100 + b) / 100;
        return sayi(`${ne}-${E}-${a}-${b}`, `Bir markette etiket fiyatı <b>${E} TL</b> olan ${ne} ilk paketi <b>%${a} indirimli</b>, ikinci paketi etiket fiyatından <b>%${b} zamlı</b> satılıyor. İki paket alan kaç TL öder?`, x + y, `İlk paket ${x} TL, ikinci paket ${y} TL. Toplam ${x + y} TL.`, { birim: 'TL' });
      },
      function fidanBoyu() {
        const a = sec([1.5, 2.5, 3.5, 4.5, .5]), m = sec([4, 6, 8, 10]), b = r(10, 30) + sec([.5, .2, .8, 0]), k = r(2, m - 1), c = yu(b + a * k);
        return sayi(`${b}-${a}-${m}-${k}`, `Her ay eşit miktarda uzayan bir fidanın boyu dikildiğinde <b>${Y(b)} cm</b>, <b>${m}. ayın</b> sonunda <b>${Y(yu(b + a * m))} cm</b> oluyor. <b>${k}. ayın</b> sonunda boyu kaç santimetredir?`, c, `Ayda ${Y(yu(a * m))} ÷ ${m} = ${Y(a)} cm uzar. ${Y(b)} + ${k} × ${Y(a)} = ${Y(c)} cm.`, { birim: 'cm' });
      },
      function ipZinciri() {
        const p = sec([50, 20, 25, 75, 80, 90, 60]), q = sec([10, 50, 20, 25, 80].filter(x => x !== p)), N = r(2, 8) * 100, m = N * p / 100, c = m * q / 100;
        return sayi(`${N}-${p}-${q}`, `Pembe ipin uzunluğu <b>${N} cm</b>’dir. Mavi ip, pembe ipin <b>${yuzde(p)}</b>; kırmızı ip, <u>mavi ipin</u> <b>${yuzde(q)}</b> kadardır. Kırmızı ip kaç santimetredir?`, yu(c), `Mavi: ${N} cm’nin ${yuzde(p)} = ${m} cm. Kırmızı: ${m} cm’nin ${yuzde(q)} = ${Y(yu(c))} cm.`, { birim: 'cm' });
      },
      function karsilikliYuru() {
        const [a1, a2] = secN(AD, 2), a = sec([.45, .5, .55, .6, .65, .7]), b = yu(a + .1), n = sec([10, 20]), m = sec([10, 20]), y = yu(a * n + b * m), D0 = Math.ceil(y) + r(3, 25), c = yu(D0 - y);
        return sayi(`${a}-${n}-${m}-${D0}`, `Aralarında <b>${D0} m</b> olan ${a1} ve ${a2} birbirine doğru yürüyor. ${a1} her biri <b>${Y(a)} m</b> olan <b>${n}</b> adım, ${a2} her biri <b>${Y(b)} m</b> olan <b>${m}</b> adım atıyor. Aralarında kaç metre kalır?`, c, `${Y(yu(a * n))} + ${Y(yu(b * m))} = ${Y(y)} m yürüdüler. ${D0} − ${Y(y)} = ${Y(c)} m.`, { birim: 'm' });
      },
      function surahiBosluk() {
        let q, a, b; do { q = sec([4, 5, 6, 8]); a = r(1, q - 1); b = r(1, 2 * q - 1); } while (2 * a + b >= 2 * q || b % 2 === 0);
        const k = 2 * q - 2 * a - b;   // kalan vişne a/q, kalan portakal b/2q
        return kesirSik(`${a}/${q}-${b}/${2 * q}`, `Eş iki sürahiden birinde <b>${K(a, q)}</b> sürahi vişne suyu, diğerinde <b>${K(b, 2 * q)}</b> sürahi portakal suyu var. Vişne suyunun hepsi portakal suyunun üstüne boşaltılıyor. Dolan sürahinin kaçta kaçı <u>boş</u> kalır?`, [k, 2 * q], [[2 * a + b, 2 * q], [k + 1, 2 * q], [a + b, 3 * q], [k + 2, 2 * q]], `Dolu: ${K(2 * a, 2 * q)} + ${K(b, 2 * q)} = ${K(2 * a + b, 2 * q)}. Boş: ${kesirYaz(k, 2 * q)}.`);
      },
      function misirKesri() {
        const [a, b] = sirali(secN(MISIR, 2)), art = Math.random() < .5, p = art ? a + b : b - a, q = a * b;
        return kesirSik(`${a}-${b}-${art}`, 'Tabloda Antik Mısır’da kullanılan kesir sembolleri verilmiştir. Alttaki işlemin sonucu kaçtır?', [p, q], [[art ? b - a : a + b, q], [2, a + b], [1, q], [1, Math.max(1, b - a) + a]], `${K(1, a)} ${art ? '+' : '−'} ${K(1, b)} = ${K(b, q)} ${art ? '+' : '−'} ${K(a, q)} = ${kesirYaz(p, q)}.`, { sekil: misirSekil(a, b, art ? '+' : '−') });
      },
      function indirimTaksit() {
        let P, p, n; const ne = sec(['gitarın', 'bisikletin', 'telefonun', 'kemanın']); do { P = r(4, 16) * 500; p = sec([10, 20, 25, 30, 40]); n = sec([3, 4, 5, 6, 8, 9, 10]); } while (P * (100 - p) / 100 / n % 50);
        const y = P * (100 - p) / 100;
        return sayi(`${ne}-${P}-${p}-${n}`, `Etiket fiyatı <b>${TL(P)}</b> olan ${ne} fiyatına <b>%${p}</b> indirim yapılıyor. İndirimli fiyat <b>${n} eşit taksitle</b> ödenirse bir taksit kaç TL olur?`, y / n, `${Y(P)} − ${Y(P - y)} = ${Y(y)} TL. ${Y(y)} ÷ ${n} = ${Y(y / n)} TL.`, { birim: 'TL' });
      }
    ]
  };

  /* ================= 4. UZUNLUK ÖLÇME ================= */
  const US = { km: 3, hm: 2, dam: 1, m: 0, dm: -1, cm: -2, mm: -3 };   // metrenin 10'un kuvveti olarak katı
  const BIRIM = { km: 'kilometre', hm: 'hektometre', dam: 'dekametre', m: 'metre', dm: 'desimetre', cm: 'santimetre', mm: 'milimetre' };
  const cevirB = (v, a, b) => yu(v * 10 ** (US[a] - US[b]));
  const CEVIR = [
    ['Uzunluğu', 'cetvelin uzunluğu', 'dm', 'mm', () => r(2, 10)], ['Yüksekliği', 'apartmanın yüksekliği', 'dm', 'm', () => r(80, 300)], ['Yüksekliği', 'duvarın yüksekliği', 'dm', 'cm', () => r(20, 35)], ['Uzunluğu', 'kalemin uzunluğu', 'mm', 'cm', () => r(80, 190)],
    ['Kalınlığı', 'kitabın kalınlığı', 'mm', 'cm', () => r(5, 45)], ['Uzunluğu', 'koşu parkurunun uzunluğu', 'km', 'm', () => r(3, 84) / 2], ['Uzunluğu', 'yürüyüş yolunun uzunluğu', 'm', 'km', () => r(5, 90) * 100], ['Uzunluğu', 'halatın uzunluğu', 'm', 'dm', () => r(5, 60) / 2],
    ['Boyu', 'öğrencinin boyu', 'cm', 'm', () => r(130, 169)], ['Uzunluğu', 'köprünün uzunluğu', 'hm', 'm', () => r(3, 30) / 2], ['Uzunluğu', 'telin uzunluğu', 'dam', 'm', () => r(3, 50) / 2], ['Genişliği', 'odanın genişliği', 'mm', 'm', () => r(25, 60) * 100]
  ];
  const UYGUN = [['Pencere camının kalınlığı', 'mm'], ['Bir madenî paranın kalınlığı', 'mm'], ['Telefon ekranını koruyan camın kalınlığı', 'mm'], ['Bir kalemin boyu', 'cm'], ['Matematik defterinin eni', 'cm'], ['Bir cep telefonunun boyu', 'cm'], ['Bir otomobilin uzunluğu', 'm'], ['Sınıfın boyu', 'm'], ['Bir apartmanın yüksekliği', 'm'], ['Futbol sahasının çevresi', 'm'], ['Erzurum ile Ankara arasındaki yol', 'km'], ['İstanbul ile İzmir arasındaki yol', 'km'], ['Bir maraton parkuru', 'km']];
  const ad4 = ['mm', 'cm', 'm', 'km'], bas4 = u => BIRIM[u][0].toLocaleUpperCase('tr-TR') + BIRIM[u].slice(1);
  const uzunluk = {
    orta: [
      function birimCevir() {
        const [on, ne, a, b, f] = sec(CEVIR), v = f(), c = cevirB(v, a, b), k = US[a] - US[b];
        return sayi(`${ne}-${v}${a}-${b}`, `${on} <b>${Y(v)} ${a}</b> olan ${ne} kaç <u>${BIRIM[b]}</u>dir?`, c, `1 ${k > 0 ? a : b} = ${Y(10 ** Math.abs(k))} ${k > 0 ? b : a}. ${Y(v)} ${k > 0 ? '×' : '÷'} ${Y(10 ** Math.abs(k))} = ${Y(c)} ${b}.`, { birim: b });
      },
      function uygunBirim() {
        const [ne, u] = sec(UYGUN);
        return sik(ne, `<b>${ne}</b> için en uygun uzunluk ölçme birimi hangisidir?`, bas4(u), ad4.filter(x => x !== u).map(bas4), { mm: 'Çok ince ya da kısa uzunluklar milimetreyle ölçülür.', cm: 'Elde tutulan eşyaların boyu santimetreyle ölçülür.', m: 'Oda, bina, araç gibi uzunluklar metreyle ölçülür.', km: 'Şehirler arası yollar ve uzun parkurlar kilometreyle ölçülür.' }[u]);
      },
      function ucUca() {
        const [ne, l] = sec([['cetvel', [15, 20, 30, 50]], ['karo', [25, 40, 60, 20]], ['kalem', [15, 12, 18]], ['kitap', [20, 24, 25, 30]]]), u = sec(l), n = r(2, 40) * (u % 10 ? 20 : 10), c = u * n / 100;
        return sayi(`${ne}-${u}-${n}`, `Boyu <b>${u} cm</b> olan <b>${n}</b> ${ne}, aralarında boşluk kalmadan uç uca diziliyor. Oluşan uzunluk kaç <u>metredir</u>?`, c, `${n} × ${u} = ${Y(n * u)} cm = ${Y(c)} m.`, { birim: 'm' });
      },
      function esitUzunluk() {
        const v = r(3, 95), m = v / 10, mm = v * 100, yaz = (x, u) => `${Y(cevirB(x / 1000, 'm', u))} ${u}`;   // v dm
        const u = sec(['cm', 'mm', 'dm']), aday = ayri(['cm', 'mm', 'dm', 'cm', 'mm'].flatMap(x => [[mm * 10, x], [mm / 10, x]]).concat([[mm * 100, 'cm'], [mm / 10, 'km']]).filter(([x]) => x >= 1), ([x, b]) => yaz(x, b));
        return sik(`${v}-${u}`, `Hangisi <b>${Y(m)} m</b> uzunluğuna eşittir?`, yaz(mm, u), secN(aday, 3).map(([x, b]) => yaz(x, b)), `1 m = ${Y(cevirB(1, 'm', u))} ${u}. ${Y(m)} × ${Y(cevirB(1, 'm', u))} = ${yaz(mm, u)}.`);
      },
      function birimBul() {
        const B = ['km', 'm', 'dm', 'cm', 'mm'], [a, b] = secN(B, 2), kaba = US[a] > US[b] ? a : b, v = r(2, 48) / (US[kaba] === 3 ? 2 : 1), x = cevirB(v, kaba, a), y = cevirB(v, kaba, b);
        return sik(`${x}${a}-${b}`, `<b>${Y(x)} ${a} = ${Y(y)} ■</b> eşitliğinde ■ yerine hangi birim yazılmalıdır?`, BIRIM[b], secN(B.filter(q => q !== b && q !== a), 3).map(q => BIRIM[q]), `1 ${kaba} = ${Y(cevirB(1, kaba, kaba === a ? b : a))} ${kaba === a ? b : a}.`);
      },
      function boyFarki() {
        const [a1, a2] = secN(AD, 2), a = r(135, 165); let b; do b = sec([140, 150, 160, 170, 145, 155, 165]); while (b === a);
        return sayi(`${a}-${b}`, `${a1} <b>${a} cm</b>, ${a2} <b>${Y(b / 100)} m</b> boyundadır. Boyları arasındaki fark kaç <u>santimetredir</u>?`, Math.abs(a - b), `${Y(b / 100)} m = ${b} cm. Fark: ${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(a - b)} cm.`, { birim: 'cm' });
      },
      function parkRafi() {   // MEB: birim çevirip bölme, kalan yer
        const b = sec([40, 45, 50, 60, 75, 80]), n = r(4, 15), art = Math.random() < .5 ? 0 : r(1, Math.floor(b / 10) - 1) * 10, cm = n * b + art, [v, u] = Math.random() < .5 ? [cm / 10, 'dm'] : [cm / 100, 'm'];
        return sayi(`${cm}-${b}-${u}`, `Okul bahçesine uzunluğu <b>${Y(v)} ${u}</b> olan bir bisiklet park rafı konuyor. Rafta her bisiklete <b>${b} cm</b> yer ayrılıyor. Rafa yan yana en çok kaç bisiklet konabilir?`, n,
          `${Y(v)} ${u} = ${Y(cm)} cm. ${Y(cm)} ÷ ${b} = ${n}${art ? `, kalan ${art} cm` : ''}. En çok ${n} bisiklet konur.`, { birim: 'bisiklet' });
      }
    ],
    zor: [
      function eskiOlcu() {
        const a = sec(AD), [m, u] = sec([['Eski bir uzunluk ölçüsü olan <b>endaze 65 cm</b>’dir. # endaze kumaş kaç <u>metredir</u>?', 65], [`${a}, bir adımını <b>60 cm</b> ölçüyor. # adım attığında kaç <u>metre</u> yürür?`, 60], [`${a}, bir karışını <b>18 cm</b> ölçüyor. Boyu # karış gelen masa kaç <u>metredir</u>?`, 18], [`${a}, bir ayağını <b>24 cm</b> ölçüyor. Boyu # ayak gelen halı kaç <u>metredir</u>?`, 24], [`${a}, bir adımını <b>45 cm</b> ölçüyor. # adım attığında kaç <u>metre</u> yürür?`, 45]]), n = u < 30 ? sec([5, 10, 15, 20]) : sec([10, 20, 30, 40, 50]);
        return sayi(`${u}-${n}`, m.replace('#', `<b>${n}</b>`), yu(u * n / 100), `${n} × ${u} = ${Y(n * u)} cm = ${Y(yu(u * n / 100))} m.`, { birim: 'm' });
      },
      function uzunlukSirala() {
        const taban = r(9, 25) * 10, l = secN([-20, -15, -10, -5, 0, 5, 10, 15, 20], 4).map(x => taban + x), u = karistir(['m', 'dm', 'cm', 'mm']);
        const s = sirali(l).map((v, i) => `${Y(cevirB(v, 'cm', u[i]))} ${u[i]}`);
        return sira(s.join('<'), 'Uzunlukları <u>kısadan uzuna</u> sırala.', s, `Hepsini santimetreye çevir: ${sirali(l).join(' &lt; ')}.`);
      },
      function telEkle() {
        const a = r(3, 15) * 5 / 10 * 100, b = r(2, 9) * 10 + sec([0, 5]), c = r(2, 9) * 10, m = Math.random() < .5, t = a + b + c;
        return sayi(`${a}-${b}-${c}-${m}`, `Uzunlukları <b>${Y(a / 100)} m</b>, <b>${b} cm</b> ve <b>${c / 10} dm</b> olan üç tel uç uca ekleniyor. Oluşan telin uzunluğu kaç <u>${m ? 'metredir' : 'santimetredir'}</u>?`, m ? yu(t / 100) : t, `${a} + ${b} + ${c} = ${t} cm${m ? ` = ${Y(yu(t / 100))} m` : ''}.`, { birim: m ? 'm' : 'cm' });
      },
      function kesimSuresi() {
        const u = sec([20, 25, 40, 50, 60, 75]); let n; do n = r(4, 16); while (u * n % 50); const s = sec([2, 3, 4, 5]);
        return sayi(`${u}-${n}-${s}`, `<b>${Y(u * n / 100)} m</b> uzunluğundaki tahta, <b>${u} cm</b>’lik eş parçalara ayrılacaktır. Her kesme <b>${s} saniye</b> sürerse bütün kesmeler kaç saniye sürer?`, (n - 1) * s, `${u * n} ÷ ${u} = ${n} parça. ${n} parça için ${n - 1} kesme: ${n - 1} × ${s} = ${(n - 1) * s} saniye.`, { birim: 'sn' });
      },
      function turSayisi() {
        const t = sec([200, 250, 400, 500, 800]); let km; do km = r(2, 20) / 2; while (km * 1000 % t); const a = sec(AD), n = km * 1000 / t, ters = Math.random() < .5;
        return ters ? sayi(`t-${t}-${n}`, `Bir turu <b>${t} m</b> olan pistte <b>${n}</b> tur koşan ${a} toplam kaç <u>kilometre</u> koşar?`, km, `${n} × ${t} = ${Y(km * 1000)} m = ${Y(km)} km.`, { birim: 'km' })
          : sayi(`n-${t}-${n}`, `${a}, bir turu <b>${t} m</b> olan pistte <b>${Y(km)} km</b> koşmak istiyor. Kaç tur atmalıdır?`, n, `${Y(km)} km = ${Y(km * 1000)} m. ${Y(km * 1000)} ÷ ${t} = ${n} tur.`, { birim: 'tur' });
      },
      function seritCevre() {
        const k = r(3, 12) * 10, u = k + r(2, 12) * 10, c = 2 * (k + u) / 100;
        return sayi(`${k}-${u}`, `Kısa kenarı <b>${k} cm</b>, uzun kenarı <b>${Y(u / 100)} m</b> olan dikdörtgen örtünün çevresine şerit dikilecektir. Kaç <u>metre</u> şerit gerekir?`, yu(c), `Kısa + uzun kenar: ${k} + ${u} = ${k + u} cm. İki katı ${2 * (k + u)} cm = ${Y(yu(c))} m.`, { birim: 'm' });
      }
    ]
  };

  /* ================= 5. VERİ (yalnız veri türü ve araştırma sorusu; ortalama, ortanca, grafik sorulmaz) ================= */
  // Aynı konudan ikişer nicel [ad, en az, en çok] ve kategorik [ad, cins, cevaplar] veri, bir de amacı belirsiz soru
  const KONU = [
    ['kitap', [['bir ayda okuduğu kitap sayıları', 0, 6], ['evlerindeki kitap sayıları', 20, 90]], [['en sevdiği kitap türleri', 'kitap', ['roman', 'masal', 'şiir', 'hikâye']], ['kitap okuduğu yerler', 'yer', ['kütüphane', 'ev', 'park', 'okul']]], 'Kitap okumak güzel midir?'],
    ['spor', [['bir haftada spor yaptığı gün sayıları', 0, 7], ['katıldığı turnuva sayıları', 0, 5]], [['en sevdiği spor dalları', 'spor', ['futbol', 'yüzme', 'tenis', 'voleybol']], ['spor yaptığı yerler', 'yer', ['spor salonu', 'park', 'okul bahçesi', 'sahil']]], 'Spor yapmak iyi midir?'],
    ['hayvanlar', [['beslediği evcil hayvan sayıları', 0, 4], ['tanıdığı kuş türü sayıları', 2, 15]], [['beslediği evcil hayvan türleri', 'hayvan', ['kedi', 'köpek', 'balık', 'kuş']], ['en sevdiği hayvanlar', 'hayvan', ['kedi', 'at', 'yunus', 'tavşan']]], 'Hayvanlar sevimli midir?'],
    ['müzik', [['çalabildiği çalgı sayıları', 0, 3], ['bir yılda gittiği konser sayıları', 0, 5]], [['en sevdiği müzik türleri', 'müzik', ['pop', 'halk müziği', 'caz', 'klasik müzik']], ['çalmak istediği çalgılar', 'çalgı', ['gitar', 'keman', 'piyano', 'bağlama']]], 'Müzik dinlemek güzel midir?'],
    ['ulaşım', [['evlerindeki bisiklet sayıları', 0, 4], ['bir haftada otobüse bindiği gün sayıları', 0, 7]], [['okula geliş yolları', 'ulaşım', ['yürüyerek', 'servisle', 'otobüsle', 'bisikletle']], ['en çok kullandığı ulaşım araçları', 'ulaşım', ['otobüs', 'tren', 'vapur', 'metro']]], 'Yolculuk yapmak güzel midir?'],
    ['beslenme', [['bir haftada kahvaltı yaptığı gün sayıları', 0, 7], ['bir günde yediği meyve sayıları', 0, 5]], [['en sevdiği meyveler', 'meyve', ['elma', 'muz', 'çilek', 'kiraz']], ['kahvaltıda içtiği içecekler', 'içecek', ['süt', 'çay', 'meyve suyu', 'ayran']]], 'Kahvaltı yapmak iyi midir?'],
    ['oyun', [['evlerindeki kutu oyunu sayıları', 0, 8], ['bir haftada oynadığı oyun sayıları', 0, 9]], [['en sevdiği oyun türleri', 'oyun', ['kutu oyunu', 'saklambaç', 'bilmece', 'top oyunu']], ['oyun oynadığı yerler', 'yer', ['park', 'ev', 'sokak', 'okul bahçesi']]], 'Oyun oynamak eğlenceli midir?'],
    ['çevre', [['diktiği fidan sayıları', 0, 6], ['bir ayda getirdiği atık pil sayıları', 0, 12]], [['en sevdiği ağaçlar', 'ağaç', ['çınar', 'çam', 'meşe', 'ceviz']], ['evlerinde ayırdığı atık türleri', 'atık', ['kâğıt', 'cam', 'plastik', 'pil']]], 'Çevreyi korumak önemli midir?']
  ];
  const NICEL = [...KONU.flatMap(k => k[1]), ['kardeş sayıları', 0, 4], ['evlerinde yaşayan kişi sayıları', 2, 7], ['evlerindeki oda sayıları', 2, 6], ['bir haftada çözdüğü problem sayıları', 20, 90], ['katıldığı gezi sayıları', 0, 5]];
  const KATEGORIK = [...KONU.flatMap(k => k[2]), ['göz renkleri', 'renk', ['kahverengi', 'mavi', 'yeşil', 'ela']], ['saç renkleri', 'renk', ['siyah', 'kumral', 'sarı', 'kahverengi']], ['en sevdiği renkler', 'renk', ['mavi', 'mor', 'turuncu', 'yeşil']],
    ['en sevdiği mevsimler', 'mevsim', ['ilkbahar', 'yaz', 'sonbahar', 'kış']], ['en sevdiği dersler', 'ders', ['matematik', 'müzik', 'fen bilimleri', 'Türkçe']], ['doğduğu iller', 'il', ['Ankara', 'İzmir', 'Erzurum', 'Trabzon']]];
  const NICEL_EK = ['Bir sokaktaki evlerde yaşayan kişi sayıları kaçtır?', 'Bir minibüsün günlere göre sefer sayıları kaçtır?', 'Bir takımın maçlarda attığı gol sayıları kaçtır?', 'Bir müzeye her gün gelen ziyaretçi sayıları kaçtır?', 'Okuldaki sınıfların öğrenci sayıları kaçtır?', 'Bir kümesten her gün alınan yumurta sayıları kaçtır?', 'İllere göre kayak merkezi sayıları kaçtır?'];
  const KATEGORIK_EK = ['Marketteki müşterilerin ödeme yöntemleri nelerdir?', 'Kütüphanede en çok tercih edilen kitap türü nedir?', 'Bir ilde bir yılda görülen yağış çeşitleri nelerdir?', 'Kursa gelenlerin en sevdiği müzik türü nedir?', 'Bir otoparktaki arabaların renkleri nelerdir?', 'Bir parktaki ağaçların türleri nelerdir?'];
  // Cevabı belli olan bilgi soruları: araştırma sorusu değildir
  const BILGI = ['Türkiye’nin başkenti neresidir?', 'Bir hafta kaç gündür?', 'Bir üçgenin kaç kenarı vardır?', '1 metre kaç santimetredir?', 'Bir yılda kaç ay vardır?', '12 ile 8’in toplamı kaçtır?', 'Bir düzine kaç tanedir?', 'Bir gün kaç saattir?', 'Bir karenin kaç köşesi vardır?', '1 kilogram kaç gramdır?', 'Bir dakika kaç saniyedir?', 'Alfabemizde kaç harf vardır?', 'Cumhuriyet kaç yılında ilan edildi?', '7 ile 8’in çarpımı kaçtır?'];
  const BELIRSIZ = [...KONU.map(k => k[3]), 'Okulumuz güzel midir?', 'Matematik kolay mıdır?', 'Öğrenciler mutlu mudur?', 'Yaz mevsimi güzel midir?'];
  // [kimin, verinin toplanacağı kişiler, yanlış kişiler]
  const GRUPLAR = [
    ['6-A sınıfındaki öğrencilerin', '6-A sınıfındaki öğrencilerden', ['6-B sınıfındaki öğrencilerden', 'Yalnız 6-A’nın sınıf başkanından', 'Yalnız okul müdüründen']],
    ['Okulumuzdaki öğrencilerin', 'Okulun her sınıfından öğrencilerden', ['Yalnız futbol takımındaki öğrencilerden', 'Yalnız okul müdüründen', 'Komşu okuldaki öğrencilerden']],
    ['Satranç kulübündeki öğrencilerin', 'Satranç kulübündeki öğrencilerden', ['Koro kulübündeki öğrencilerden', 'Yalnız kulübün en iyi oyuncusundan', 'Satranç bilmeyen öğrencilerden']],
    ['Kütüphaneye üye öğrencilerin', 'Kütüphaneye üye öğrencilerden', ['Kütüphaneye üye olmayan öğrencilerden', 'Yalnız en çok kitap okuyan üyeden', 'Kütüphane görevlisinden']],
    ['Yaz kampına katılan öğrencilerin', 'Kampa katılan öğrencilerden', ['Kampa katılmayan öğrencilerden', 'Yalnız kampın en küçük öğrencisinden', 'Kamp görevlisinden']],
    ['Okul korosundaki öğrencilerin', 'Korodaki öğrencilerden', ['Koroyu dinleyen velilerden', 'Yalnız solo söyleyen öğrenciden', 'Koroda olmayan öğrencilerden']]
  ];
  const IKI_GRUP = ['6-A ve 6-B sınıflarındaki öğrencilerin', '5. ve 6. sınıflardaki öğrencilerin', 'Satranç ve koro kulüplerindeki öğrencilerin', 'Köyde ve şehirde yaşayan öğrencilerin', '2025 ve 2026 yıllarında kampa katılan öğrencilerin', 'Müzik ve resim kurslarındaki öğrencilerin'];
  // Kişiye göre değişen söz: [söz, bozuk soru, düzgün soru, yanlış düzeltmeler, sayılar]
  const DUZELT = [
    ['uzun boylu', 'Okulumuzda uzun boylu öğrenci sayısı kaçtır?', n => `Okulumuzda boyu ${n} cm’den uzun öğrenci sayısı kaçtır?`, ['Okulumuzda çok uzun boylu öğrenci sayısı kaçtır?', 'Okulumuzda uzun boylu öğrenciler kimlerdir?', 'Okulumuzda uzun boylu olmak iyi midir?'], [150, 155, 160, 165]],
    ['çok kitap okuyan', 'Sınıfımızda çok kitap okuyan öğrenci sayısı kaçtır?', n => `Sınıfımızda ayda en az ${n} kitap okuyan öğrenci sayısı kaçtır?`, ['Sınıfımızda gerçekten çok kitap okuyan öğrenci sayısı kaçtır?', 'Sınıfımızda çok kitap okuyan öğrenciler kimlerdir?', 'Sınıfımızda çok kitap okumak iyi midir?'], [3, 4, 5, 6]],
    ['kalabalık', 'Apartmanımızda kalabalık aile sayısı kaçtır?', n => `Apartmanımızda en az ${n} kişilik aile sayısı kaçtır?`, ['Apartmanımızda çok kalabalık aile sayısı kaçtır?', 'Apartmanımızda kalabalık aileler hangileridir?', 'Apartmanımızda kalabalık aile olmak iyi midir?'], [4, 5, 6]],
    ['evi uzak', 'Okulumuzda evi uzak öğrenci sayısı kaçtır?', n => `Okulumuzda evi ${n} km’den uzak öğrenci sayısı kaçtır?`, ['Okulumuzda evi epeyce uzak öğrenci sayısı kaçtır?', 'Okulumuzda evi uzak öğrenciler kimlerdir?', 'Evin okula uzak olması kötü müdür?'], [2, 3, 4, 5]],
    ['kalın', 'Kütüphanemizde kalın kitap sayısı kaçtır?', n => `Kütüphanemizde ${n} sayfadan uzun kitap sayısı kaçtır?`, ['Kütüphanemizde çok kalın kitap sayısı kaçtır?', 'Kütüphanemizde kalın kitaplar hangileridir?', 'Kalın kitap okumak zor mudur?'], [200, 250, 300, 400]],
    ['sık spor yapan', 'Sınıfımızda sık spor yapan öğrenci sayısı kaçtır?', n => `Sınıfımızda haftada en az ${n} gün spor yapan öğrenci sayısı kaçtır?`, ['Sınıfımızda oldukça sık spor yapan öğrenci sayısı kaçtır?', 'Sınıfımızda sık spor yapan öğrenciler kimlerdir?', 'Sınıfımızda sık spor yapmak iyi midir?'], [3, 4, 5, 6]],
    ['büyük', 'İlçemizdeki büyük okul sayısı kaçtır?', n => `İlçemizde öğrenci sayısı ${n} üzerinde olan okul sayısı kaçtır?`, ['İlçemizdeki en büyük okullar güzel midir?', 'İlçemizdeki çok büyük okul sayısı kaçtır?', 'İlçemizdeki büyük okullar hangileridir?'], [400, 500, 800]]
  ];
  const VERI_DOGRU = [
    ['Göz rengi kategorik veridir.', 'Cevaplar renk adıdır, sayı değildir.'], ['Kardeş sayısı nicel (kesikli) veridir.', 'Her cevap sayılabilen bir değerdir.'], ['Nüfus nicel (kesikli) veridir.', 'Kişiler sayılarak bulunur.'],
    ['Aynı kişiden hem kategorik hem nicel veri toplanabilir.', 'Örnek: en sevdiği renk ve kardeş sayısı.'], ['Araştırma sorusunun cevabı veri toplanarak bulunur.', 'Bu, araştırma sorusunun ölçütlerinden biridir.'], ['Araştırma sorusunun amacı açık olmalıdır.', 'Neyin, kimlerden öğrenileceği belli olmalıdır.'],
    ['6-A ile 6-B’nin kardeş sayılarını araştıran soruda iki veri grubu vardır.', 'İki sınıf karşılaştırılır.']
  ];
  const VERI_YANLIS = [
    ['En sevilen meyve nicel (kesikli) veridir.', 'Cevaplar meyve adıdır: kategorik veri.'], ['Okunan kitap sayısı kategorik veridir.', 'Kitaplar sayılır: nicel (kesikli) veri.'], ['Tablosunda sayı olan her veri niceldir.', 'Kategorik verinin kaç kez tekrarlandığı da sayıyla yazılır.'],
    ['“Bir yıl kaç aydır?” bir araştırma sorusudur.', 'Cevabı bellidir, veri toplamak gerekmez.'], ['Araştırma sorusunun cevabı önceden bilinmelidir.', 'Cevap, veri toplandıktan sonra bulunur.'], ['Kategorik veriyle araştırma yapılamaz.', 'Yapılır. Örnek: en sevilen spor dalı araştırması.'],
    ['Araştırma sorusunun cevabı her zaman bir sayıdır.', 'Kategorik veride cevap bir tür ya da grup adıdır.']
  ];
  const buyuk = s => s[0].toLocaleUpperCase('tr-TR') + s.slice(1);
  const soruYap = (kimin, ad, nicel) => `${kimin} ${ad} ${nicel ? 'kaçtır' : 'nelerdir'}?`;
  const sorular = (n, nicel) => secN([...(nicel ? NICEL : KATEGORIK).map(v => soruYap('Öğrencilerin', v[0], nicel)), ...(nicel ? NICEL_EK : KATEGORIK_EK)], n);
  const imza = l => l.map(x => x.slice(0, 40)).sort().join('+');   // seçenekler değişince soru da farklıdır
  const TUR_NEDEN = ['Cevaplar bir tür ya da grup adıdır: kategorik veri.', 'Cevaplar sayılarak bulunan değerlerdir: nicel (kesikli) veri.'];
  const maddeli = l => `<span class="solYazi">${l.map((x, i) => `${['I', 'II', 'III'][i]}. ${x}`).join('<br>')}</span>`;
  const HANGI = ['', 'Yalnız I', 'Yalnız II', 'I ve II', 'Yalnız III', 'I ve III', 'II ve III', 'I, II ve III'];
  // Üç maddeden hangileri? uyan(i) / uymayan(i) madde üretir
  function hangileri(k, soru, uyan, uymayan, cozum) {
    const m = r(1, 7), u = uyan(3), y = uymayan(3), l = [0, 1, 2].map(i => (m >> i & 1 ? u : y)[i]);
    return sik(`${k}${m}-${imza(l)}`, `${maddeli(l)}${soru}`, HANGI[m], secN(HANGI.filter((x, i) => i && i !== m), 3), `${cozum} Doğru cevap: ${HANGI[m]}.`);
  }

  // [yönlendirmeyen soru, aynı konuda yönlendiren sorular]: yönlendiren sorular hep "... mısın?" diye biter (test buna bakar)
  const ANKET = [
    ['Kantinde en çok hangi yiyeceği alırsın?', ['Sağlıklı ve lezzetli tostu kantinde alır mısın?', 'Herkes simit alıyor; sen de simit alır mısın?', 'Pahalı ve sağlıksız cipsi yine de alır mısın?']],
    ['En çok hangi tür kitap okumayı seversin?', ['Çok sürükleyici olan macera kitaplarını sever misin?', 'Sıkıcı şiirler yerine hikâye okumak ister misin?', 'Sınıfın çoğu gibi sen de masal okumayı sever misin?']],
    ['Okul gezisinin nereye yapılmasını istersin?', ['Harika bir yer olan hayvanat bahçesine gitmek ister misin?', 'Herkesin istediği müzeye sen de gitmek istemez misin?', 'Sıkıcı bir park yerine eğlence merkezine gitmek ister misin?']],
    ['Okulda hangi spor kulübüne katılmak istersin?', ['En eğlenceli spor olan basketbol kulübüne katılır mısın?', 'Arkadaşlarının çoğu gibi voleybolu seçer misin?', 'Yorucu koşu yerine yüzmeyi seçmek ister misin?']],
    ['Yeni oyun alanında hangi oyunu oynamak istersin?', ['Çok eğlenceli bir takım oyunu olan futbolu oynamak ister misin?', 'Herkesin sevdiği saklambacı sen de oynamak istemez misin?', 'Tehlikeli salıncak yerine kaydırak ister misin?']],
    ['Sınıf panosunun hangi renk olmasını istersin?', ['Göz alıcı kırmızı bir pano ister misin?', 'Herkesin sevdiği maviyi sen de seçmez misin?', 'Soluk gri yerine canlı turuncu ister misin?']]
  ];
  const KATILIM_KONU = ['yeni oyun alanı için tercihlerini', 'kantinde satılacak yiyecekler için isteklerini', 'kütüphaneye alınacak kitaplar için tercihlerini', 'okul gezisinin yeri için isteklerini'];
  const TEMSIL_EDER = ['Her sınıf düzeyinden rastgele seçilen 60 öğrenciye', 'Her şubeden rastgele seçilen beşer öğrenciye'];
  const TEMSIL_ETMEZ = ['Yalnız 6. sınıflardan seçilen 15 öğrenciye', 'Yalnız okulun futbol takımındaki öğrencilere', 'Anketi hazırlayanların yakın arkadaşlarına', 'Teneffüste bahçeye ilk çıkan 10 öğrenciye', 'Yalnız 8. sınıflardaki öğrencilere', 'Yalnız bir şubedeki öğrencilere'];
  const veri = {
    orta: [
      function veriTuru() {
        const n = Math.random() < .5, [d] = sorular(1, n), y = sorular(3, !n);
        return sik(`${n}-${d}-${imza(y)}`, `Hangi araştırma sorusunun verisi <u>${n ? 'nicel (kesikli)' : 'kategorik'}</u> veridir?`, d, y, TUR_NEDEN[+n]);
      },
      function turUclusu() {
        const T3 = ['KNK', 'NKN', 'KKN', 'NNK', 'KNN', 'NKK'], t = sec(T3), n = sorular(3, true), k = sorular(3, false), l = [...t].map(x => (x === 'N' ? n : k).pop()), yaz = s => [...s].map(x => x === 'N' ? 'Nicel' : 'Kategorik').join(' – ');
        return sik(`${t}-${imza(l)}`, `${maddeli(l)}Bu araştırma sorularının veri türleri sırasıyla hangisidir?`, yaz(t), secN(T3.filter(x => x !== t), 3).map(yaz), 'Cevabı sayı olan nicel, tür ya da grup adı olan kategoriktir.');
      },
      function arastirmaSorusu() {
        const n = Math.random() < .5, d = soruYap(sec(GRUPLAR)[0], sec(n ? NICEL : KATEGORIK)[0], n), y = secN(BILGI, 3);
        return sik(`${d}-${imza(y)}`, 'Hangisi <u>veri toplanarak</u> cevaplanabilecek bir araştırma sorusudur?', d, y, 'Veri toplanır ve veriler değişebilir. Diğerlerinin bilinen tek bir cevabı vardır.');
      },
      function cevapEsle() {
        const n = Math.random() < .5, v = sec(n ? NICEL : KATEGORIK), c = n ? Array.from({ length: 6 }, () => r(v[1], v[2])) : karistir([...v[2], sec(v[2]), sec(v[2])]), S = (x, y) => soruYap('Öğrencilerin', x[0], y);
        const y = n ? secN(KATEGORIK, 3).map(x => S(x, false)) : [...secN(NICEL, 2).map(x => S(x, true)), S(sec(KATEGORIK.filter(x => x[1] !== v[1])), false)];
        return sik(`${v[0]}-${c}`, `Bir ankette şu cevaplar toplanmıştır:<br><b>${c.join(', ')}</b><br>Hangi araştırma sorusunun cevapları olabilir?`, S(v, n), y, TUR_NEDEN[+n]);
      },
      function kacNicel() {
        const k = r(1, 4), n = secN(NICEL, k).map(x => x[0]), l = karistir([...n, ...secN(KATEGORIK, 5 - k).map(x => x[0])]);
        return sayi(imza(l), `Öğrencilerden toplanan bu verilerin kaç tanesi <u>nicel (kesikli)</u> veridir?<span class="solYazi">${l.map(x => `• ${x}`).join('<br>')}</span>`, k, `Nicel olanlar: ${n.join(', ')}. Toplam ${k} tane.`);
      },
      function karsilastirma() {
        const n = Math.random() < .5, d = soruYap(sec(IKI_GRUP), sec(n ? NICEL : KATEGORIK)[0], n), y = secN(GRUPLAR, 3).map(g => { const m = Math.random() < .5; return soruYap(g[0], sec(m ? NICEL : KATEGORIK)[0], m); });
        return sik(`${d}-${imza(y)}`, 'Hangi araştırma sorusu <u>iki veri grubunu karşılaştırmayı</u> gerektirir?', d, y, 'Bu soruda iki ayrı grup vardır. Diğerlerinde veri tek gruptan toplanır.');
      },
      function hedefKitle() {
        const n = Math.random() < .5, [kimin, d, y] = sec(GRUPLAR), v = sec(n ? NICEL : KATEGORIK)[0];
        return sik(`${kimin}-${v}`, `<b>${soruYap(kimin, v, n)}</b><br>Bu araştırmanın verileri kimlerden toplanmalıdır?`, d, y, 'Veri, soruda adı geçen gruptan toplanır; tek kişi ya da başka bir grup onu temsil etmez.');
      },
      function yonlendirici() {   // MEB: anket sorusu cevaplayanı yönlendirmemeli
        if (Math.random() < .5) { const [d, y] = sec(ANKET); return sik(d, 'Bir anket için hazırlanan sorulardan hangisi cevaplayanı <u>yönlendirmez</u>?', d, y, 'Uygun anket sorusu bir seçeneği övmez ya da kötülemez, cevabı kişiye bırakır.'); }
        const [b, ...o] = secN(ANKET, 4), c = sec(b[1]);
        return sik(`${c}-${imza(o.map(x => x[0]))}`, 'Bir anket için hazırlanan sorulardan hangisi cevaplayanı <u>yönlendirir</u>?', c, o.map(x => x[0]), `“${c}” sorusu bir seçeneği öne çıkarıyor, cevaplayanı etkiler.`);
      }
    ],
    zor: [
      function tabloTuru() {
        const n = Math.random() < .5, v = sec(n ? NICEL.filter(x => x[2] - x[1] >= 3 && x[2] < 20) : KATEGORIK), say = Array.from({ length: 4 }, () => r(2, 14)), b = n ? r(v[1], v[2] - 3) : 0, ad = n ? [0, 1, 2, 3].map(i => b + i) : v[2].map(buyuk);
        const d = n ? 'Nicel; cevaplar sayılabilen değerlerdir.' : 'Kategorik; cevaplar tür ya da grup adıdır.', y = n ? ['Kategorik; cevaplar gruplara ayrılmıştır.', 'Kategorik; tabloda dört satır vardır.', 'Nicel; tabloda dört satır vardır.'] : ['Nicel; tabloda sayılar vardır.', 'Nicel; öğrenciler sayılmıştır.', 'Kategorik; tabloda dört satır vardır.'];
        return sik(`${v[0]}-${b}-${say}`, 'Öğrencilerin verdiği cevaplar tabloda toplanmıştır. Öğrencilerden toplanan veri hangi türdür, neden?', d, y, n ? 'Öğrencinin verdiği cevap bir sayıdır.' : 'Öğrencinin verdiği cevap sayı değildir. Tablodaki sayılar, o cevabı kaç kişinin verdiğini gösterir.', { sekil: tablo([buyuk(v[0]), 'Öğrenci sayısı'], ad.map((x, i) => [x, say[i]])) });
      },
      function ayniKonu() {
        const n = Math.random() < .5, [ad, N2, K2, B1] = sec(KONU), kimin = sec(GRUPLAR)[0], S = (x, y) => soruYap(kimin, x[0], y), [d, bos] = karistir(n ? N2 : K2);
        return sik(`${n}-${kimin}-${d[0]}`, `Araştırma konusu <b>${ad}</b>. Hangi soru <u>${n ? 'nicel (kesikli)' : 'kategorik'}</u> veri toplamaya uygundur?`, S(d, n), [...(n ? K2 : N2).map(x => S(x, !n)), B1], `${TUR_NEDEN[+n]} “${B1}” sorusunun amacı açık değildir.`);
      },
      function hangileriTur() {
        const n = Math.random() < .5;
        return hangileri(n ? 'N' : 'K', `Hangilerinin verisi <u>${n ? 'nicel (kesikli)' : 'kategorik'}</u> veridir?`, x => sorular(x, n), x => sorular(x, !n), TUR_NEDEN[+n]);
      },
      function hangileriArastirma() {
        return hangileri('A', 'Hangileri <u>araştırma sorusu</u> olmaya uygundur?', x => karistir([...sorular(2, true), ...sorular(2, false)]).slice(0, x), x => secN([...BILGI, ...BELIRSIZ], x), 'Uygun soruda amaç açıktır, veri toplanır ve veriler değişebilir.');
      },
      function nedenDegil() {
        const bilgi = Math.random() < .5, s = sec(bilgi ? BILGI : BELIRSIZ), N = ['Amacı ve kimlere sorulacağı açık değildir.', 'Cevabı bellidir; veri toplamak gerekmez.'], y = secN(['Cevabı sayı olan soru araştırma sorusu olamaz.', 'Kategorik veriyle araştırma yapılamaz.', 'Araştırma soruları daha uzun olmalıdır.', 'Araştırma sorusu yalnız öğretmenlere sorulur.'], 2);
        return sik(`${s}-${imza(y)}`, `<b>“${s}”</b><br>Bu soru neden iyi bir araştırma sorusu <u>değildir</u>?`, N[+bilgi], [N[+!bilgi], ...y], bilgi ? 'Herkesin bulacağı cevap aynıdır, veri değişmez.' : 'Neyin araştırıldığı ve verinin kimlerden toplanacağı belli değildir.');
      },
      function soruDuzelt() {
        const [soz, bozuk, duzgun, y, sayi] = sec(DUZELT), n = sec(sayi);
        return sik(`${soz}-${n}`, `<b>“${bozuk}”</b><br>Bu soruda <u>${soz}</u> sözü kişiye göre değişir. Hangi soru daha uygundur?`, duzgun(n), y, `Sayı verilince (${n}) herkes aynı şeyi anlar, değişken belirlenebilir olur.`);
      },
      function veriIfade() { return ifadeSorusu('', VERI_DOGRU, VERI_YANLIS, 'v'); },
      function katilimciSec() {   // MEB: katılımcılar bütün grubu temsil etmeli
        const ne = sec(KATILIM_KONU), d = sec(TEMSIL_EDER), y = secN(TEMSIL_ETMEZ, 3);
        return sik(`${ne}-${d}-${imza(y)}`, `Okul yönetimi, 5, 6, 7 ve 8. sınıflardaki <u>bütün</u> öğrencilerin ${ne} öğrenmek istiyor. Anket kimlere uygulanırsa sonuçlar bütün öğrencileri en iyi yansıtır?`, d, y, 'Katılımcılar her gruptan rastgele seçilirse bütün öğrencileri temsil eder. Tek bir sınıf ya da grup herkesi yansıtmaz.');
      }
    ]
  };

  const HAVUZ = { ondalik, bolme, problem, uzunluk, veri };
  // Bir tırmanış = gerçek yazılının dağılımı (1-1-2-1-2)
  const DENEME = [['ondalik', null], ['bolme', null], ['problem', 'orta'], ['problem', 'zor'], ['uzunluk', null], ['veri', 'orta'], ['veri', 'zor']];
  // Grup puanı → soru tipleri (ölçüsü soru.js'te)
  const PUAN = {
    10: 'basamakDegeri6 yuzlukModel devirAcilim devirCizgisi uygunBirim birimBul veriTuru arastirmaSorusu cevapEsle hedefKitle',
    20: 'cozumluYaz toplamHangisi yuvarla dogruOku kesirOndalik esitPaylas duzgunKenar bardakDoldur kalanKesir paraUstu kesrinKesri birimCevir esitUzunluk boyFarki turUclusu kacNicel karsilastirma yonlendirici',
    30: 'yuvarlaHangisi ondalikSirala ikiDeger hesapMakinesi bolmeIfade atikTopla kesirdenDiger yuzdeKalan indirimli surahiBosluk indirimTaksit ucUca parkRafi eskiOlcu uzunlukSirala turSayisi tabloTuru ayniKonu nedenDegil soruDuzelt veriIfade katilimciSec',
    40: 'seritBasamak fiyatTopla devirliHangisi devirliKesir kesirSirala kacinciRakam direkAralik kampanya ikiMarket muzeSuresi bellekDosya kdvToplam ikinciPaket ipZinciri karsilikliYuru misirKesri telEkle seritCevre hangileriTur hangileriArastirma',
    50: 'usluToplam yakitKarsilastir bahceAlani fidanBoyu kesimSuresi'
  };
  const { soruUret, denemeUret, grupUret } = uretici(HAVUZ, DENEME, { ondalik: 3, bolme: 3, problem: 6, uzunluk: 4, veri: 6 }, PUAN);

  function cevapDogruMu(s, v) {
    if (s.tip !== 'sayi') return Z.cevapDogruMu(s, v);
    const x = sayiOku(v); return x !== null && Math.abs(x - s.cevap) < 1e-9;
  }
  const cevapYaz = s => s.tip === 'sayi' ? Y(s.cevap) + (s.birim ? ' ' + s.birim : '') : s.cevap;

  const ZirveSoru6 = { KONULAR, HAVUZ, Y, sayiOku, soruUret, denemeUret, grupUret, cevapDogruMu, cevapYaz };
  if (typeof module !== 'undefined' && module.exports) module.exports = ZirveSoru6;
  else globalThis.ZirveSoru6 = ZirveSoru6;
})();
