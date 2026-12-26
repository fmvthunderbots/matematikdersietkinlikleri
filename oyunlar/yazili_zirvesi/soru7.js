// Yazılı Zirvesi 7. sınıf soru motoru: 1. dönem 2. matematik yazılısı, Senaryo 3 (yüzey alanı 2, hacim bağıntısı 1, hacim birimleri 1, problem 1, veri 2 soru).
// Soru tipleri MEB "Yazılıya Hazırlanıyorum" ve 7. sınıf 1. kitaptaki tiplerdir; metin ve sayılar bize ait, sayılar zihinden ya da kısa işlemle çözülür.
// Yardımcılar ve soru seçimi soru.js'ten, sayı yazma soru6.js'ten gelir (önce onlar yüklenir). soru7.test.js dener.
(function () {
  const dugum = typeof module !== 'undefined' && module.exports;
  const Z = dugum ? require('./soru.js') : globalThis.ZirveSoru, Z6 = dugum ? require('./soru6.js') : globalThis.ZirveSoru6;
  const { r, sec, karistir, secN, sayi, sik, sira, tablo, svg, yazi, ifadeSorusu, uretici, MUREKKEP, DOLGU, KIRMIZI } = Z.yardim;
  const { Y, sayiOku, cevapDogruMu, cevapYaz } = Z6;

  const KONULAR = {
    yuzey: { ad: 'Yüzey Alanı', kod: 'MAT.7.4.2' },
    hacim: { ad: 'Hacim Bağıntısı', kod: 'MAT.7.4.4' },
    birim: { ad: 'Hacim Birimleri', kod: 'MAT.7.4.5' },
    problem: { ad: 'Prizma Problemleri', kod: 'MAT.7.4.6' },
    veri: { ad: 'Veri ve Karar', kod: 'MAT.7.6.1' }
  };

  /* ---------- sayılar ---------- */
  const yu = x => Math.round(x * 1e4) / 1e4;
  const basamak = x => { for (let b = 0; b < 6; b++) if (Math.abs(x * 10 ** b - Math.round(x * 10 ** b)) < 1e-6) return b; return 9; };   // virgülden sonraki basamak sayısı
  const uygun = x => x >= .001 && basamak(x) <= 3 && String(yu(x)).length <= 8;   // tuş takımıyla rahat yazılır
  const topla = l => l.reduce((a, b) => a + b, 0);
  const sirali = l => [...l].sort((a, b) => a - b);
  const ayri = (l, f = x => x) => { const g = new Set(); return l.filter(x => { const k = f(x); return !g.has(k) && g.add(k); }); };
  const imza = l => [...l].sort().join('+');   // seçenekler değişince soru da farklıdır
  const buyuk = s => s[0].toLocaleUpperCase('tr-TR') + s.slice(1);
  const aralik = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  /* ---------- şekiller ---------- */
  // Dikdörtgenler prizması: en önde, derinlik sağ üste kaçar. Etiketler sırayla en, yükseklik, derinlik (test bu sırayla okur). Ölçekli değil, oranlıdır.
  function prizma(en, der, yuk, et = [en, yuk, der].map(v => `${Y(v)} cm`), acik = false) {
    const m = Math.max(en, der, yuk), o = v => 40 + 130 * v / m, w = o(en), h = o(yuk), d = o(der) * .5, dx = d * .85, dy = d * .6;
    const x0 = 68, y0 = 14 + dy + h, P = (x, y) => `${(x0 + x).toFixed(1)},${(y0 - y).toFixed(1)}`;
    const yuz = (l, f) => `<polygon points="${l.map(([x, y]) => P(x, y)).join(' ')}" fill="${f}" stroke="${MUREKKEP}" stroke-width="2.4" stroke-linejoin="round"/>`;
    const gizli = [[0, 0], [w + dx, dy], [dx, h + dy]].map(([x, y]) => `<path d="M${P(dx, dy)}L${P(x, y)}" stroke="${MUREKKEP}" stroke-width="1.6" stroke-dasharray="5 4"/>`).join('');
    return svg(Math.ceil(x0 + w + dx + 72), Math.ceil(y0 + 32), yuz([[0, 0], [w, 0], [w, h], [0, h]], DOLGU) + yuz([[0, h], [w, h], [w + dx, h + dy], [dx, h + dy]], acik ? '#fff' : '#eef5fd') + yuz([[w, 0], [w + dx, dy], [w + dx, h + dy], [w, h]], '#bcd2ee') + gizli
      + yazi(x0 + w / 2, y0 + 17, et[0]) + yazi(x0 - 35, y0 - h / 2, et[1]) + yazi(x0 + w + dx / 2 + 35, y0 - dy / 2 + 4, et[2]));
  }
  // Açınım: dört yan yüz yan yana (en, derinlik, en, derinlik), üst ve alt yüz ilk yüzün üstünde ve altında. Etiketler sırayla en, derinlik, yükseklik.
  function acinim(en, der, yuk) {
    const u = Math.min(320 / (2 * en + 2 * der), 220 / (yuk + 2 * der)), [a, b, c] = [en, der, yuk].map(v => v * u), x0 = 70, y0 = 6;
    const kutu = (x, y, w, h) => `<rect x="${(x0 + x).toFixed(1)}" y="${(y0 + y).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${DOLGU}" stroke="${MUREKKEP}" stroke-width="2.2"/>`;
    return svg(Math.ceil(x0 + 2 * a + 2 * b + 10), Math.ceil(y0 + 2 * b + c + 30), kutu(0, 0, a, b) + [0, a, a + b, 2 * a + b].map((x, i) => kutu(x, b, i % 2 ? b : a, c)).join('') + kutu(0, b + c, a, b)
      + yazi(x0 + a / 2, y0 + 2 * b + c + 16, `${en} cm`) + yazi(x0 + a + 30, y0 + b / 2, `${der} cm`) + yazi(x0 - 35, y0 + b + c / 2, `${yuk} cm`));
  }
  // Küp açınımı: dört kare şerit, üst kare i. sütunun üstünde, alt kare j. sütunun altında. h: şerit, üst, alt yüzlerin harfleri.
  function kupAcinim(h, i, j) {
    const s = 54, x0 = 8, y0 = 6, kare = (c, sat, t) => `<rect x="${x0 + c * s}" y="${y0 + sat * s}" width="${s}" height="${s}" fill="${DOLGU}" stroke="${MUREKKEP}" stroke-width="2.4"/>` + yazi(x0 + c * s + s / 2, y0 + sat * s + s / 2, t, 24);
    return svg(4 * s + 16, 3 * s + 12, [0, 1, 2, 3].map(c => kare(c, 1, h[c])).join('') + kare(i, 0, h[4]) + kare(j, 2, h[5]));
  }
  // Sütun grafiği: değerler sütunların üstünde kırmızı yazılır.
  function sutunGrafik(baslik, et, l) {
    const n = l.length, m = Math.max(...l), w = 40, ara = 16, x0 = 14, H = 150, W = x0 * 2 + n * w + (n - 1) * ara;
    return svg(W, H + 46, yazi(W / 2, 10, baslik, 13) + `<path d="M${x0 - 6},${H + 22}H${W - x0 + 6}" stroke="${MUREKKEP}" stroke-width="2"/>` + l.map((v, i) => {
      const x = x0 + i * (w + ara), h = (H - 20) * v / m;
      return `<rect x="${x}" y="${(H + 22 - h).toFixed(1)}" width="${w}" height="${h.toFixed(1)}" fill="#4a78d0" rx="3"/>` + yazi(x + w / 2, H + 12 - h, Y(v), 14, KIRMIZI) + yazi(x + w / 2, H + 36, et[i], 12);
    }).join(''));
  }

  /* ================= 1. YÜZEY ALANI ================= */
  const boyut = () => { for (;;) { const l = [r(2, 12), r(2, 9), r(2, 10)]; if (new Set(l).size === 3) return l; } };   // en, derinlik, yükseklik
  const yuzeyAlani = (a, b, c) => 2 * (a * b + a * c + b * c);
  const yuzeyCoz = (a, b, c) => `2 × (${a} × ${b} + ${a} × ${c} + ${b} × ${c}) = 2 × ${a * b + a * c + b * c} = ${Y(yuzeyAlani(a, b, c))} cm²`;
  const YUZEY_DOGRU = [
    ['Dikdörtgenler prizmasının karşılıklı yüzleri eştir.', 'Bu yüzden yüzey alanı 2 × (a·b + a·c + b·c) ile bulunur.'],
    ['Dikdörtgenler prizmasının 6 yüzü, 12 ayrıtı ve 8 köşesi vardır.', 'Yüzler üç çift eş dikdörtgendir.'],
    ['Küpün bütün yüzleri eş karelerdir.', 'Küpün yüzey alanı, bir yüzünün alanının 6 katıdır.'],
    ['Yüzey alanı, açınımdaki altı dikdörtgenin alanları toplamıdır.', 'Açınım katlanınca prizmanın bütün yüzlerini örter.'],
    ['Bir ayrıtı 1 cm olan küpün yüzey alanı 6 cm²’dir.', '6 × 1 × 1 = 6 cm².'],
    ['Yüzey alanı cm², m² gibi alan birimleriyle ölçülür.', 'Yüzlerin alanları toplanır.']
  ];
  const YUZEY_YANLIS = [
    ['Dikdörtgenler prizmasının 8 yüzü vardır.', 'Dikdörtgenler prizmasının 6 yüzü, 8 köşesi vardır.'],
    ['Yüzey alanı santimetreküp ile ölçülür.', 'Santimetreküp hacim birimidir. Yüzey alanı cm² ile ölçülür.'],
    ['Küpün ayrıtı 2 katına çıkarsa yüzey alanı da 2 katına çıkar.', 'Her yüzün alanı 2 × 2 = 4 katına çıkar. Yüzey alanı 4 katı olur.'],
    ['Dikdörtgenler prizmasının bütün yüzleri eştir.', 'Yalnız karşılıklı yüzler eştir.'],
    ['Bir ayrıtı 3 cm olan küpün yüzey alanı 27 cm²’dir.', '6 × 3 × 3 = 54 cm². 27 ise küpün hacmidir (cm³).'],
    ['Prizmanın yüzey alanı, yalnız taban alanıdır.', 'Altı yüzün hepsinin alanı toplanır.']
  ];

  const yuzey = {
    orta: [
      function yuzeyHesap() {
        const [a, b, c] = boyut();
        return sayi(`${a}-${b}-${c}`, 'Şekildeki dikdörtgenler prizmasının <u>yüzey alanı</u> kaç santimetrekaredir?', yuzeyAlani(a, b, c), `Karşılıklı yüzler eştir: ${yuzeyCoz(a, b, c)}.`, { birim: 'cm²', sekil: prizma(a, b, c) });
      },
      function kupYuzey() {
        const a = r(2, 20);
        return sayi(`${a}`, `Bir ayrıtı <b>${a} cm</b> olan küpün yüzey alanı kaç santimetrekaredir?`, 6 * a * a, `Küpün 6 yüzü de ${a} × ${a} = ${a * a} cm² olan eş karedir: 6 × ${a * a} = ${Y(6 * a * a)} cm².`, { birim: 'cm²', sekil: prizma(a, a, a, [`${a} cm`, '', '']) });
      },
      function acinimAlan() {
        const [a, b, c] = boyut();
        return sayi(`${a}-${b}-${c}`, 'Açınımı verilen dikdörtgenler prizmasının yüzey alanı kaç santimetrekaredir?', yuzeyAlani(a, b, c), `Açınımda üç çift eş dikdörtgen var: ${yuzeyCoz(a, b, c)}.`, { birim: 'cm²', sekil: acinim(a, b, c) });
      },
      function enBuyukYuz() {
        const [a, b, c] = boyut(), buyukMu = Math.random() < .5, l = [a * b, a * c, b * c], v = buyukMu ? Math.max(...l) : Math.min(...l);
        return sayi(`${a}-${b}-${c}-${buyukMu}`, `Şekildeki prizmanın <u>en ${buyukMu ? 'büyük' : 'küçük'}</u> yüzünün alanı kaç santimetrekaredir?`, v,
          `Yüzlerin alanları ${a} × ${b} = ${a * b}, ${a} × ${c} = ${a * c} ve ${b} × ${c} = ${b * c} cm². En ${buyukMu ? 'büyüğü' : 'küçüğü'} ${Y(v)} cm².`, { birim: 'cm²', sekil: prizma(a, b, c) });
      },
      function karsiYuz() {
        // Şıklar hep A, B, C, D (sayfa tek harfli şıkları sırayla yazar): sorulan yüz E ya da F, karşısı A-D'den biri
        const KARSI = [2, 3, 0, 1, 5, 4];
        for (;;) {
          const h = karistir([...'ABCDEF']), i = r(0, 3), j = r(0, 3), e = h.indexOf('E'), f = h.indexOf('F');
          if (KARSI[e] === f) continue;
          const q = sec([e, f]);
          return { ...sik(`${h.join('')}-${i}${j}-${h[q]}`, `Açınım katlanıp küp yapılırsa <b>${h[q]}</b> yüzünün karşısına hangi yüz gelir?`, h[KARSI[q]], [],
            q < 4 ? 'Yan yana dört karede biri atlanarak eşleşir: 1. ile 3., 2. ile 4. kare karşı karşıya gelir.' : 'Şeridin üstündeki ve altındaki kareler karşı karşıya gelir.'), siklar: ['A', 'B', 'C', 'D'], sekil: kupAcinim(h, i, j) };
        }
      },
      function yuzeyIfade() { return ifadeSorusu('', YUZEY_DOGRU, YUZEY_YANLIS, 'y'); }
    ],
    zor: [
      function acikKutu() {
        const [a, b, c] = boyut(), v = a * b + 2 * a * c + 2 * b * c;
        return sayi(`${a}-${b}-${c}`, 'Şekildeki kutunun <u>üstü açıktır</u>. Kutunun dış yüzeyinin tamamı kartonla kaplanacak. Kaç santimetrekare karton gerekir?', v,
          `Üst yüz yok, 5 yüz kaplanır: taban ${a} × ${b} = ${a * b}, ön ve arka 2 × ${a} × ${c} = ${2 * a * c}, yanlar 2 × ${b} × ${c} = ${2 * b * c}. Toplam ${Y(v)} cm².`, { birim: 'cm²', sekil: prizma(a, b, c, undefined, true) });
      },
      function kupDiz() {
        const a = r(1, 6), n = r(2, 6), L = n * a, v = (4 * n + 2) * a * a;
        return sayi(`${a}-${n}`, `Bir ayrıtı <b>${a} cm</b> olan <b>${n}</b> küp, yüz yüze yapıştırılarak yan yana dizildi. Oluşan dikdörtgenler prizmasının yüzey alanı kaç santimetrekaredir?`, v,
          `Prizmanın ayrıtları ${L} cm, ${a} cm ve ${a} cm: 2 × (${L} × ${a} + ${L} × ${a} + ${a} × ${a}) = ${Y(v)} cm².`, { birim: 'cm²' });
      },
      function ayritBul() {
        const [a, b, c] = boyut(), S = yuzeyAlani(a, b, c);
        return sayi(`${a}-${b}-${c}`, `Yüzey alanı <b>${S} cm²</b> olan dikdörtgenler prizmasının iki ayrıtı <b>${a} cm</b> ve <b>${b} cm</b>. Üçüncü ayrıtı kaç santimetredir?`, c,
          `${S} ÷ 2 = ${S / 2}. ${a} × ${b} = ${a * b}, kalan ${S / 2 - a * b} = (${a} + ${b}) × ayrıt. Ayrıt ${S / 2 - a * b} ÷ ${a + b} = ${c} cm.`, { birim: 'cm' });
      },
      function kesilenPrizma() {
        const [a, b, c] = boyut(), v = 2 * a * b;
        return sayi(`${a}-${b}-${c}`, 'Şekildeki prizma <u>tabanına paralel</u> bir düzlemle kesilip iki parçaya ayrıldı. İki parçanın yüzey alanları toplamı, ilk prizmanın yüzey alanından kaç santimetrekare fazladır?', v,
          `Kesik yerinde taban büyüklüğünde iki yeni yüz oluşur: 2 × ${a} × ${b} = ${Y(v)} cm².`, { birim: 'cm²', sekil: prizma(a, b, c) });
      },
      function kupAyritBul() {
        const a = r(2, 20), S = 6 * a * a;
        return sayi(`${a}`, `Yüzey alanı <b>${Y(S)} cm²</b> olan küpün bir ayrıtı kaç santimetredir?`, a, `Bir yüzün alanı ${Y(S)} ÷ 6 = ${a * a} cm². ${a} × ${a} = ${a * a} olduğundan ayrıt ${a} cm.`, { birim: 'cm' });
      },
      function ayritKat() {
        const [a, b, c] = boyut(), k = r(2, 3), v = yuzeyAlani(a, b, c) * k * k;
        return sayi(`${a}-${b}-${c}-${k}`, `Şekildeki prizmanın bütün ayrıtları <b>${k} katına</b> çıkarılıyor. Yeni prizmanın yüzey alanı kaç santimetrekare olur?`, v,
          `Yeni ayrıtlar ${a * k}, ${b * k} ve ${c * k} cm: ${yuzeyCoz(a * k, b * k, c * k)}. Her yüzün alanı ${k * k} katına çıkar.`, { birim: 'cm²', sekil: prizma(a, b, c) });
      }
    ]
  };

  /* ================= 2. HACİM BAĞINTISI ================= */
  const KUP_UCLU = [];   // [k, a, b, c]: a·b·c = k³, küp olmayan prizmalar
  for (let k = 2; k <= 10; k++) for (let a = 2; a <= 30; a++) for (let b = a; b <= 30; b++) { const c = k ** 3 / (a * b); if (Number.isInteger(c) && c >= b && c <= 40 && c !== a) KUP_UCLU.push([k, a, b, c]); }
  const esHacimli = (V, l) => { const ilk = sirali(l).join(), es = []; for (let x = 2; x <= 20; x++) for (let y = x; y <= 20; y++) { const z = V / x / y; if (Number.isInteger(z) && z >= y && z <= 30 && [x, y, z].join() !== ilk) es.push([x, y, z]); } return es; };
  const HACIM_DOGRU = [
    ['Dikdörtgenler prizmasının hacmi, taban alanı ile yüksekliğin çarpımıdır.', 'Hacim = a · b · c.'],
    ['Küpün hacmi, bir ayrıtının üç kez kendisiyle çarpımıdır.', 'Ayrıt a ise hacim a · a · a olur.'],
    ['Hacimleri eşit iki prizmanın ayrıtları farklı olabilir.', 'Örnek: 2 × 3 × 4 = 1 × 4 × 6 = 24.'],
    ['Prizmanın yalnız yüksekliği 2 katına çıkarsa hacmi de 2 katına çıkar.', 'Taban alanı aynı kalır, yükseklik 2 katı olur.'],
    ['Hacim cm³, dm³, m³ gibi birimlerle ölçülür.', 'Bunlar küp biçimindeki hacim birimleridir.']
  ];
  const HACIM_YANLIS = [
    ['Hacimleri eşit prizmaların yüzey alanları da eşittir.', '1 × 1 × 8 ve 2 × 2 × 2 prizmalarının hacmi 8 cm³, yüzey alanları 34 cm² ve 24 cm².'],
    ['Küpün ayrıtı 2 katına çıkarsa hacmi de 2 katına çıkar.', 'Hacim 2 × 2 × 2 = 8 katına çıkar.'],
    ['Prizmanın hacmi, ayrıtlarının toplamıdır.', 'Hacim, ayrıtların çarpımıdır.'],
    ['Bir ayrıtı 4 cm olan küpün hacmi 16 cm³’tür.', '4 × 4 × 4 = 64 cm³.'],
    ['Hacim santimetrekare ile ölçülür.', 'cm² alan birimidir. Hacim cm³ ile ölçülür.']
  ];

  const hacim = {
    orta: [
      function hacimHesap() {
        const [a, b, c] = boyut(), V = a * b * c;
        return sayi(`${a}-${b}-${c}`, 'Şekildeki dikdörtgenler prizmasının hacmi kaç santimetreküptür?', V, `Taban alanı ${a} × ${b} = ${a * b} cm². Hacim ${a * b} × ${c} = ${Y(V)} cm³.`, { birim: 'cm³', sekil: prizma(a, b, c) });
      },
      function tabanYukseklik() {
        const T = r(3, 20) * sec([2, 3, 4, 5]), h = r(3, 15), V = T * h;
        return sayi(`${T}-${h}`, `Taban alanı <b>${T} cm²</b>, yüksekliği <b>${h} cm</b> olan dikdörtgenler prizmasının hacmi kaç santimetreküptür?`, V, `Hacim = taban alanı × yükseklik = ${T} × ${h} = ${Y(V)} cm³.`, { birim: 'cm³' });
      },
      function kupHacim() {
        const a = r(2, 15), V = a ** 3;
        return sayi(`${a}`, `Bir ayrıtı <b>${a} cm</b> olan küpün hacmi kaç santimetreküptür?`, V, `${a} × ${a} × ${a} = ${Y(V)} cm³.`, { birim: 'cm³', sekil: prizma(a, a, a, [`${a} cm`, '', '']) });
      },
      function eksikAyrit() {
        const [a, b, c] = boyut(), V = a * b * c, i = r(0, 2), d = [a, c, b], et = d.map(v => `${v} cm`), x = d[i], l = d.filter((_, j) => j !== i); et[i] = '? cm';
        return sayi(`${a}-${b}-${c}-${i}`, `Şekildeki prizmanın hacmi <b>${Y(V)} cm³</b>. Soru işaretli ayrıt kaç santimetredir?`, x, `${l[0]} × ${l[1]} = ${l[0] * l[1]}. ${Y(V)} ÷ ${l[0] * l[1]} = ${x} cm.`, { birim: 'cm', sekil: prizma(a, b, c, et) });
      },
      function hacimSira() {
        for (;;) {
          const l = Array.from({ length: 4 }, () => [r(2, 9), r(2, 9), r(2, 9)]), v = l.map(([a, b, c]) => a * b * c), yaz = l.map(d => d.join(' × '));
          if (new Set(v).size < 4 || new Set(yaz).size < 4) continue;
          const s = yaz.map((t, i) => [t, v[i]]).sort((x, y) => x[1] - y[1]);
          return sira(s.map(x => x[0]).join('<'), 'Ayrıtları santimetre cinsinden verilen prizmaları <u>hacmi küçükten büyüğe</u> sırala.', s.map(x => x[0]), `Hacimler: ${s.map(([t, h]) => `${t} = ${h}`).join('; ')} cm³.`);
        }
      }
    ],
    zor: [
      function kupAyritHacim() {
        if (Math.random() < .4) { const k = r(2, 12), V = k ** 3; return sayi(`${k}`, `Hacmi <b>${Y(V)} cm³</b> olan küpün bir ayrıtı kaç santimetredir?`, k, `${k} × ${k} × ${k} = ${Y(V)} olduğundan ayrıt ${k} cm.`, { birim: 'cm' }); }
        const [k, ...d] = sec(KUP_UCLU), [a, b, c] = karistir(d), V = k ** 3;
        return sayi(`${a}-${b}-${c}`, `Bir küpün hacmi, ayrıtları <b>${a} cm</b>, <b>${b} cm</b> ve <b>${c} cm</b> olan dikdörtgenler prizmasının hacmine eşittir. Küpün bir ayrıtı kaç santimetredir?`, k,
          `Prizmanın hacmi ${a} × ${b} × ${c} = ${Y(V)} cm³. ${k} × ${k} × ${k} = ${Y(V)} olduğundan küpün ayrıtı ${k} cm.`, { birim: 'cm' });
      },
      function katHacim() {
        const [a, b, c] = boyut(), V = a * b * c, AD3 = ['eni', 'boyu', 'yüksekliği'], [i, j] = secN([0, 1, 2], 2), p = r(2, 3), q = r(2, 3);
        return sayi(`${a}-${b}-${c}-${i}${p}-${j}${q}`, `Şekildeki prizmanın ${AD3[i]} <b>${p} katına</b>, ${AD3[j]} <b>${q} katına</b> çıkarılıyor, ${AD3[3 - i - j]} aynı kalıyor. Yeni prizmanın hacmi kaç santimetreküp olur?`, V * p * q,
          `İlk hacim ${a} × ${b} × ${c} = ${Y(V)} cm³. Hacim ${p} × ${q} = ${p * q} katına çıkar: ${Y(V)} × ${p * q} = ${Y(V * p * q)} cm³.`, { birim: 'cm³', sekil: prizma(a, b, c) });
      },
      function ayniHacim() {
        for (;;) {
          const [a, b, c] = boyut(), V = a * b * c, es = esHacimli(V, [a, b, c]);
          if (!es.length) continue;
          const d = karistir(sec(es)), yan = ayri([[d[0] + 1, d[1], d[2]], [d[0], d[1] - 1, d[2]], [d[0], d[1], d[2] + 1], [d[0] * 2, d[1], d[2]], [d[0], d[1] + 1, d[2] - 1]].filter(t => t.every(x => x >= 2) && t[0] * t[1] * t[2] !== V).map(t => t.join(' × ')));
          if (yan.length < 3) continue;
          return sik(`${a}-${b}-${c}-${d.join('x')}`, 'Ayrıtları santimetre cinsinden verilen prizmalardan hangisinin hacmi, şekildeki prizmanın hacmine eşittir?', d.join(' × '), secN(yan, 3),
            `Şekildeki prizmanın hacmi ${a} × ${b} × ${c} = ${V} cm³. ${d.join(' × ')} = ${V} cm³.`, { sekil: prizma(a, b, c) });
        }
      },
      function suYuksekligi() {
        const a = r(4, 20), b = r(4, 15), h = r(2, 15), V = a * b * h;
        return sayi(`${a}-${b}-${h}`, `Taban ayrıtları <b>${a} cm</b> ve <b>${b} cm</b> olan dikdörtgenler prizması biçimindeki boş kaba <b>${Y(V)} cm³</b> su konuyor. Suyun yüksekliği kaç santimetre olur?`, h,
          `Taban alanı ${a} × ${b} = ${a * b} cm². Yükseklik = hacim ÷ taban alanı = ${Y(V)} ÷ ${a * b} = ${h} cm.`, { birim: 'cm' });
      },
      function hacimIfade() { return ifadeSorusu('', HACIM_DOGRU, HACIM_YANLIS, 'h'); }
    ]
  };

  /* ================= 3. HACİM ÖLÇME BİRİMLERİ ================= */
  const F = { 'm³': 1e6, 'dm³': 1e3, 'cm³': 1, 'mm³': 1e-3, L: 1e3, dL: 100, cL: 10, mL: 1 };   // mililitre (cm³) cinsinden
  const KUP_CIFT = [['m³', 'dm³'], ['dm³', 'cm³'], ['cm³', 'mm³'], ['m³', 'cm³']], LITRE_CIFT = [['L', 'mL'], ['L', 'cL'], ['L', 'dL'], ['dL', 'mL'], ['cL', 'mL'], ['m³', 'L'], ['L', 'cm³'], ['dm³', 'mL'], ['dL', 'cm³']];
  const cift = l => { const [x, y] = sec(l); return Math.random() < .5 ? [x, y] : [y, x]; };
  const miktar = () => sec([r(1, 9), r(11, 99), r(1, 99) / 10, r(101, 999) / 100, r(1, 9) / 100]);
  const b3 = x => Math.round(x * 1000) / 1000;
  function cevirCoz(v, b1, b2, x) {
    const [bu, ku] = F[b1] > F[b2] ? [b1, b2] : [b2, b1], k = b3(F[bu] / F[ku]);
    return `1 ${bu} = ${Y(k)} ${ku}. ${Y(v)} ${F[b1] > F[b2] ? '×' : '÷'} ${Y(k)} = ${Y(x)} ${b2}.`;
  }
  function cevirSorusu(ciftler) {
    for (;;) {
      const [b1, b2] = cift(ciftler), v = miktar(), x = b3(v * F[b1] / F[b2]);
      if (!uygun(x) || basamak(v * F[b1] / F[b2]) > 3) continue;
      return sayi(`${v}${b1}-${b2}`, `<b>${Y(v)} ${b1}</b> kaç <u>${b2}</u> eder?`, x, cevirCoz(v, b1, b2, x), { birim: b2 });
    }
  }
  const NESNE = [['bir kum tanesinin', 'mm³', 'Kum tanesi çok küçüktür.'], ['bir toplu iğne başının', 'mm³', 'İğne başı çok küçüktür.'], ['bir kaşık şurubun', 'mL', 'Bir kaşık şurup birkaç mililitredir.'], ['bir şırıngadaki ilacın', 'mL', 'Şırıngadaki ilaç birkaç mililitredir.'],
    ['bir kovadaki suyun', 'L', 'Bir kova birkaç litre su alır.'], ['bir küvetteki suyun', 'L', 'Küvet yüzlerce litre su alır.'], ['bir arabanın yakıt deposunun', 'L', 'Yakıt litreyle ölçülür.'],
    ['bir yüzme havuzundaki suyun', 'm³', 'Havuz çok büyüktür: metreküp.'], ['bir odadaki havanın', 'm³', 'Odanın ayrıtları metreyle ölçülür.'], ['bir baraj gölündeki suyun', 'm³', 'Baraj gölü çok büyüktür: metreküp.']];
  const BIRIM_DOGRU = [
    ['1 dm³ = 1 L', 'Ayrıtı 1 dm olan küp 1 L su alır.'], ['1 cm³ = 1 mL', '1 dm³ = 1000 cm³ ve 1 L = 1000 mL.'], ['1 m³ = 1000 L', '1 m³ = 1000 dm³ ve 1 dm³ = 1 L.'],
    ['1 L = 10 dL = 100 cL', 'Litre birimleri 10’ar 10’ar büyür.'], ['Küp birimleri 1000’er 1000’er büyür.', '1 m³ = 1000 dm³, 1 dm³ = 1000 cm³.']
  ];
  const BIRIM_YANLIS = [
    ['1 m³ = 100 dm³', '1 m³ = 10 × 10 × 10 = 1000 dm³.'], ['1 L = 100 mL', '1 L = 1000 mL.'], ['1 cm³ = 1 L', '1 cm³ = 1 mL, 1 dm³ = 1 L.'],
    ['1 dm³ = 10 cm³', '1 dm³ = 1000 cm³.'], ['Küp birimleri 10’ar 10’ar büyür.', 'Küp birimleri 1000’er 1000’er, litre birimleri 10’ar 10’ar büyür.']
  ];

  const birim = {
    orta: [
      function birimCevir() { return cevirSorusu(KUP_CIFT); },
      function litreCevir() { return cevirSorusu(LITRE_CIFT); },
      function esitHacim() {
        for (;;) {
          const [b1, b2] = cift([...KUP_CIFT.slice(0, 2), ...LITRE_CIFT]), v = miktar(), x = b3(v * F[b1] / F[b2]);
          if (!uygun(x) || basamak(v * F[b1] / F[b2]) > 3) continue;
          const yan = ayri([x * 10, x / 10, x * 100, x / 100, x * 1000, x / 1000].map(b3).filter(y => uygun(y) && y !== x).map(y => `${Y(y)} ${b2}`));
          if (yan.length < 3) continue;
          return sik(`${v}${b1}-${b2}`, `Hangisi <b>${Y(v)} ${b1}</b> ile aynı hacmi gösterir?`, `${Y(x)} ${b2}`, secN(yan, 3), cevirCoz(v, b1, b2, x));
        }
      },
      function uygunBirim() {
        const [n, b, neden] = sec(NESNE);
        return { ...sik(n, `${buyuk(n)} hacmini ölçmek için en uygun birim hangisidir?`, b, [], `${neden} En uygun birim ${b}.`), siklar: ['mm³', 'mL', 'L', 'm³'] };
      },
      function birimSirala() {
        for (;;) {
          const ml = secN(aralik(1, 60), 4).map(x => x * 50), d = ml.map(m => { const b = sec(['L', 'dL', 'cL', 'mL', 'dm³', 'cm³']); return [b3(m / F[b]), b, m]; });
          if (d.some(([v]) => !uygun(v))) continue;
          const s = [...d].sort((x, y) => x[2] - y[2]), yaz = s.map(([v, b]) => `${Y(v)} ${b}`);
          return sira(yaz.join('<'), 'Hacimleri <u>küçükten büyüğe</u> sırala.', yaz, `Hepsi mL’ye çevrilir: ${s.map(([v, b, m]) => `${Y(v)} ${b} = ${Y(m)} mL`).join('; ')}.`);
        }
      }
    ],
    zor: [
      function kutuLitre() {
        const [a, b, c] = [sec([10, 15, 20, 25, 30, 40, 50]), sec([10, 12, 15, 20, 25, 30]), sec([8, 10, 12, 15, 20, 30])], V = a * b * c, L = b3(V / 1000);
        return sayi(`${a}-${b}-${c}`, 'Şekildeki kap tamamen doldurulursa kaç litre su alır?', L, `Hacim ${a} × ${b} × ${c} = ${Y(V)} cm³. 1 L = 1000 cm³ olduğundan ${Y(V)} ÷ 1000 = ${Y(L)} L.`, { birim: 'L', sekil: prizma(a, b, c) });
      },
      function depoLitre() {
        const [a, b, c] = [sec([2, 2.5, 3, 4]), sec([1, 1.5, 2]), sec([1, 1.5, 2, 2.5])], V = b3(a * b * c), L = b3(V * 1000);
        return sayi(`${a}-${b}-${c}`, 'Şekildeki su deposu tamamen doldurulursa kaç litre su alır?', L, `Hacim ${Y(a)} × ${Y(b)} × ${Y(c)} = ${Y(V)} m³. 1 m³ = 1000 L olduğundan ${Y(V)} × 1000 = ${Y(L)} L.`,
          { birim: 'L', sekil: prizma(a, b, c, [a, c, b].map(v => `${Y(v)} m`)) });
      },
      function toplamHacim() {
        const KAP = ['sürahide', 'şişede', 'bardakta', 'kavanozda', 'termosta'], UR = { L: () => r(1, 30) / 10, dL: () => r(1, 30), cL: () => r(5, 99), mL: () => r(5, 99) * 10, 'cm³': () => r(5, 99) * 10 };
        const hedef = sec(['mL', 'cL', 'L']), d = secN(Object.keys(UR), 3).map(b => [UR[b](), b]), k = secN(KAP, 3), top = b3(topla(d.map(([v, b]) => v * F[b]))), x = b3(top / F[hedef]);
        return sayi(`${d.map(([v, b]) => v + b).join('+')}-${hedef}`, `Bir ${k[0]} <b>${Y(d[0][0])} ${d[0][1]}</b>, bir ${k[1]} <b>${Y(d[1][0])} ${d[1][1]}</b>, bir ${k[2]} <b>${Y(d[2][0])} ${d[2][1]}</b> su var. Hepsi boş bir kaba boşaltılırsa kapta kaç <u>${hedef}</u> su olur?`, x,
          `mL’ye çevrilir: ${d.map(([v, b]) => `${Y(v)} ${b} = ${Y(b3(v * F[b]))} mL`).join('; ')}. Toplam ${Y(top)} mL${hedef === 'mL' ? '' : ` = ${Y(x)} ${hedef}`}.`, { birim: hedef });
      },
      function eksikBirim() {
        for (;;) {
          const [b1, b2] = cift([...KUP_CIFT, ...LITRE_CIFT]), v = miktar(), x = b3(v * F[b1] / F[b2]);
          if (!uygun(x) || basamak(v * F[b1] / F[b2]) > 3) continue;
          return sik(`${v}${b1}=${x}${b2}`, `<b>${Y(v)} ${b1} = ${Y(x)} ■</b><br>Eşitliğin doğru olması için ■ yerine hangi birim yazılmalıdır?`, b2, secN(Object.keys(F).filter(b => F[b] !== F[b2] && b !== b1), 3), cevirCoz(v, b1, b2, x));
        }
      },
      function birimIfade() { return ifadeSorusu('', BIRIM_DOGRU, BIRIM_YANLIS, 'b'); }
    ]
  };

  /* ================= 4. YÜZEY ALANI VE HACİM PROBLEMLERİ ================= */
  const problem = {
    orta: [
      function paketKagit() {
        const [a, b, c] = boyut(), S = yuzeyAlani(a, b, c), K = S + r(2, 20) * 10;
        return sayi(`${a}-${b}-${c}-${K}`, `Elif’in <b>${Y(K)} cm²</b> ambalaj kâğıdı var. Şekildeki hediye kutusunun bütün yüzeyini, kâğıdı üst üste bindirmeden kaplıyor. Kaç santimetrekare kâğıt artar?`, K - S,
          `Kutunun yüzey alanı ${yuzeyCoz(a, b, c)}. Artan kâğıt ${Y(K)} − ${Y(S)} = ${Y(K - S)} cm².`, { birim: 'cm²', sekil: prizma(a, b, c) });
      },
      function odaBoya() {
        const a = r(3, 7), b = r(3, 6), c = sec([2.5, 3]), tavan = Math.random() < .5, v = b3(2 * (a + b) * c + (tavan ? a * b : 0));
        return sayi(`${a}-${b}-${c}-${tavan}`, `Dikdörtgenler prizması biçimindeki bir odanın tabanı <b>${a} m</b> × <b>${b} m</b>, yüksekliği <b>${Y(c)} m</b>. Odanın yalnız <u>${tavan ? 'dört duvarı ve tavanı' : 'dört duvarı'}</u> boyanacak. Kaç metrekare boyanır?`, v,
          `Karşılıklı duvarlar eştir: 2 × ${a} × ${Y(c)} + 2 × ${b} × ${Y(c)} = ${Y(b3(2 * (a + b) * c))} m²${tavan ? `. Tavan ${a} × ${b} = ${a * b} m². Toplam ${Y(v)} m²` : ''}.`, { birim: 'm²' });
      },
      function akvaryumSu() {
        const a = sec([40, 50, 60, 80, 100]), b = sec([20, 25, 30, 40]), h = sec([15, 20, 25, 30, 35, 40]), L = b3(a * b * h / 1000);
        return sayi(`${a}-${b}-${h}`, `Taban ayrıtları <b>${a} cm</b> ve <b>${b} cm</b> olan bir akvaryumda su yüksekliği <b>${h} cm</b>. Akvaryumda kaç litre su vardır?`, L,
          `Suyun hacmi ${a} × ${b} × ${h} = ${Y(a * b * h)} cm³. 1 L = 1000 cm³ olduğundan ${Y(L)} L.`, { birim: 'L' });
      },
      function musluk() {
        for (;;) {
          const a = sec([40, 50, 60, 80, 100]), b = sec([30, 40, 50, 60]), c = sec([30, 40, 50, 60]), L = a * b * c / 1000, x = sec([2, 3, 4, 5, 6, 8, 10, 12, 15, 20]), t = L / x;
          if (!Number.isInteger(t) || t < 4 || t > 120) continue;
          return sayi(`${a}-${b}-${c}-${x}`, `Ayrıtları <b>${a} cm</b>, <b>${b} cm</b> ve <b>${c} cm</b> olan boş bir depoya, bir musluk dakikada <b>${x} L</b> su akıtıyor. Depo kaç dakikada dolar?`, t,
            `Depo ${a} × ${b} × ${c} = ${Y(a * b * c)} cm³ = ${Y(L)} L. ${Y(L)} ÷ ${x} = ${t} dakika.`, { birim: 'dakika' });
        }
      },
      function kamyonSefer() {
        const a = sec([3, 4, 5, 6]), b = sec([2, 2.5]), c = sec([1, 1.5, 2]), V = b3(a * b * c), n = r(3, 15), T = b3(V * n);
        return sayi(`${a}-${b}-${c}-${n}`, `Bir kamyonun kasası ayrıtları <b>${a} m</b>, <b>${Y(b)} m</b> ve <b>${Y(c)} m</b> olan dikdörtgenler prizması biçimindedir. Kamyon kasasını her seferde tam doldurursa <b>${Y(T)} m³</b> kumu kaç seferde taşır?`, n,
          `Kasanın hacmi ${a} × ${Y(b)} × ${Y(c)} = ${Y(V)} m³. ${Y(T)} ÷ ${Y(V)} = ${n} sefer.`, { birim: 'sefer' });
      }
    ],
    zor: [
      function torfViyol() {
        for (;;) {
          const [a, b, c] = [r(2, 4), r(3, 5), r(4, 6)], [g1, g2] = sec([[6, 8], [8, 12], [5, 10], [6, 10]]), k = r(2, 10) * 5, T = sec([20, 25, 40, 50]), top = a * b * c * g1 * g2 * k, L = b3(top / 1000), n = Math.ceil(L / T);
          if (n < 3 || n > 20 || Number.isInteger(L / T)) continue;
          return sayi(`${a}${b}${c}-${g1}x${g2}-${k}-${T}`, `Fide yetiştirilen bir viyolde <b>${g1} × ${g2}</b> göz var. Her göz ayrıtları <b>${a} cm</b>, <b>${b} cm</b> ve <b>${c} cm</b> olan dikdörtgenler prizması biçimindedir. <b>${k}</b> viyolün bütün gözleri torfla doldurulacak. Torf <b>${T} L</b>’lik torbalarla satıldığına göre en az kaç torba alınmalıdır?`, n,
            `Bir göz ${a} × ${b} × ${c} = ${a * b * c} cm³. Göz sayısı ${g1} × ${g2} × ${k} = ${Y(g1 * g2 * k)}. Toplam ${Y(top)} cm³ = ${Y(L)} L. ${n - 1} torba ${Y((n - 1) * T)} L eder, yetmez: ${n} torba alınır.`, { birim: 'torba' });
        }
      },
      function yagmurDeposu() {
        const a = sec([50, 60, 80, 100]), b = sec([40, 50, 60]), c = sec([50, 60, 80, 100]), h = r(1, c / 10 - 1) * 10, L = b3(a * b * (c - h) / 1000);
        return sayi(`${a}-${b}-${c}-${h}`, `Taban ayrıtları <b>${a} cm</b> ve <b>${b} cm</b>, yüksekliği <b>${c} cm</b> olan dikdörtgenler prizması biçimindeki yağmur suyu deposunda <b>${h} cm</b> yüksekliğinde su var. Depo kaç litre daha su alır?`, L,
          `Boş kısmın yüksekliği ${c} − ${h} = ${c - h} cm. ${a} × ${b} × ${c - h} = ${Y(a * b * (c - h))} cm³ = ${Y(L)} L.`, { birim: 'L' });
      },
      function kutuYukseklik() {
        for (;;) {
          const V = sec([.2, .25, .5, .75, 1, 1.5, 2, 2.5, 3]), a = sec([5, 6, 8, 10, 12.5, 15, 20, 25]), b = sec([4, 5, 6, 8, 10]), T = b3(a * b), h = b3(V * 1000 / T);
          if (h < 5 || h > 40 || basamak(V * 1000 / T) > 1) continue;
          return sayi(`${V}-${a}-${b}`, `<b>${Y(V)} L</b> meyve suyu alan, dikdörtgenler prizması biçimindeki bir kutunun taban ayrıtları <b>${Y(a)} cm</b> ve <b>${b} cm</b>. Kutunun yüksekliği kaç santimetredir?`, h,
            `${Y(V)} L = ${Y(b3(V * 1000))} cm³. Taban alanı ${Y(a)} × ${b} = ${Y(T)} cm². Yükseklik ${Y(b3(V * 1000))} ÷ ${Y(T)} = ${Y(h)} cm.`, { birim: 'cm' });
        }
      },
      function havuzFayans() {
        const a = r(6, 12), b = r(3, 6), c = sec([1, 1.5, 2]), D = b3(2 * c * (a + b)), A = a * b + D, p = r(4, 15) * 10;
        return sayi(`${a}-${b}-${c}-${p}`, `Üstü açık, dikdörtgenler prizması biçimindeki bir havuzun tabanı <b>${a} m</b> × <b>${b} m</b>, derinliği <b>${Y(c)} m</b>. Havuzun tabanı ve dört iç duvarı fayansla kaplanacak. Fayansın metrekaresi <b>${p} TL</b> olduğuna göre kaç TL ödenir?`, A * p,
          `Taban ${a} × ${b} = ${a * b} m², duvarlar 2 × (${a} + ${b}) × ${Y(c)} = ${Y(D)} m². Toplam ${Y(A)} m². ${Y(A)} × ${p} = ${Y(A * p)} TL.`, { birim: 'TL' });
      },
      function tasBatir() {
        for (;;) {
          const a = sec([10, 12, 15, 16, 20, 24, 25, 30]), b = sec([8, 10, 12, 15, 20]), k = r(3, 10), h = b3(k ** 3 / (a * b));
          if (h < .2 || basamak(k ** 3 / (a * b)) > 2) continue;
          return sayi(`${a}-${b}-${k}`, `Taban ayrıtları <b>${a} cm</b> ve <b>${b} cm</b> olan dikdörtgenler prizması biçimindeki kapta su var. Kaba, ayrıtı <b>${k} cm</b> olan küp biçiminde bir taş atılıyor. Taş suya tamamen batıyor, su taşmıyor. Su seviyesi kaç santimetre yükselir?`, h,
            `Yükselen suyun hacmi taşın hacmine eşittir: ${k} × ${k} × ${k} = ${k ** 3} cm³. ${k ** 3} ÷ (${a} × ${b}) = ${k ** 3} ÷ ${a * b} = ${Y(h)} cm.`, { birim: 'cm' });
        }
      },
      function ambalajSec() {
        for (;;) {
          const A = boyut(), es = esHacimli(A[0] * A[1] * A[2], A);
          if (!es.length) continue;
          const B = karistir(sec(es)), SA = yuzeyAlani(...A), SB = yuzeyAlani(...B);
          if (SA === SB) continue;
          const [p, q] = Math.random() < .5 ? ['Mavi', 'Sarı'] : ['Sarı', 'Mavi'], az = SA < SB ? p : q, o = (ad, S) => `${ad} kutu; yüzey alanı ${Y(S)} cm²`;
          return sik(`${A.join('x')}-${B.join('x')}-${p}`, 'Hacimleri eşit iki kutudan, yapımında <u>daha az karton</u> kullanılanı seçilecek. Hangisi seçilmelidir?', o(az, Math.min(SA, SB)), [o(SA < SB ? q : p, Math.max(SA, SB)), o(p, SB), o(q, SA)],
            `İkisinin de hacmi ${A[0] * A[1] * A[2]} cm³. ${p}: ${yuzeyCoz(...A)}. ${q}: ${yuzeyCoz(...B)}. Yüzey alanı küçük olan ${az.toLocaleLowerCase('tr-TR')} kutu daha az karton ister.`,
            { sekil: tablo(['Kutu', 'Ayrıtlar (cm)'], [[p, A.join(' × ')], [q, B.join(' × ')]]) });
        }
      }
    ]
  };

  /* ================= 5. VERİ (veri türü, merkezî eğilim ve yayılım ölçüleri, veriye dayalı karar) ================= */
  const GUN = ['Pzt.', 'Salı', 'Çrş.', 'Prş.', 'Cuma', 'Cmt.', 'Paz.'];
  const VERI = [
    { ad: 'Attığı sayı', et: i => `${i + 1}. maç`, alt: 6, ust: 30 }, { ad: 'Okunan sayfa', et: i => GUN[i], alt: 10, ust: 60 }, { ad: 'Sınav puanı', et: i => `${i + 1}. sınav`, alt: 45, ust: 100 },
    { ad: 'Satılan bilet', et: i => GUN[i], alt: 20, ust: 90 }, { ad: 'Koşu süresi (dk.)', et: i => `${i + 1}. gün`, alt: 18, ust: 40 }, { ad: 'Sıcaklık (°C)', et: i => GUN[i], alt: 4, ust: 24 },
    { ad: 'Su tüketimi (L)', et: i => GUN[i], alt: 12, ust: 34, ondalik: true }, { ad: 'Yağış (mm)', et: i => `${i + 1}. hafta`, alt: 2, ust: 40 }
  ];
  const tamVeri = VERI.filter(v => !v.ondalik);
  const havuz = v => aralik(v.alt, v.ust).map(x => v.ondalik ? x / 10 : x);
  const veriUret = (v, n) => Array.from({ length: n }, () => sec(havuz(v)));
  const veriTablo = (ad, et, l) => tablo(['', ...l.map((_, i) => et(i))], [[ad, ...l.map(x => typeof x === 'number' ? Y(x) : x)]]);
  const ortalama = l => yu(topla(l) / l.length);
  const ortanca = l => { const s = sirali(l), n = s.length; return n % 2 ? s[(n - 1) / 2] : yu((s[n / 2 - 1] + s[n / 2]) / 2); };
  const aciklik = l => yu(Math.max(...l) - Math.min(...l));
  const oms = l => { const m = ortalama(l); return yu(topla(l.map(x => Math.abs(x - m))) / l.length); };
  const dizi = l => l.map(Y).join('; ');
  const OLCU = { ortalama: ['aritmetik ortalaması', ortalama], ortanca: ['ortancası', ortanca], aciklik: ['açıklığı', aciklik] };
  function olcuCoz(o, l) {
    const s = sirali(l), n = l.length, v = OLCU[o][1](l);
    if (o === 'ortalama') return `Toplam ${l.map(Y).join(' + ')} = ${Y(yu(topla(l)))}. ${Y(yu(topla(l)))} ÷ ${n} = ${Y(v)}.`;
    if (o === 'aciklik') return `En büyük veri ${Y(s[n - 1])}, en küçük veri ${Y(s[0])}: ${Y(s[n - 1])} − ${Y(s[0])} = ${Y(v)}.`;
    return `Küçükten büyüğe: ${dizi(s)}. ${n % 2 ? `Ortadaki veri ${Y(v)}.` : `Ortadaki iki veri ${Y(s[n / 2 - 1])} ve ${Y(s[n / 2])}: (${Y(s[n / 2 - 1])} + ${Y(s[n / 2])}) ÷ 2 = ${Y(v)}.`}`;
  }
  function olcuSorusu(o, nAlt, nUst) {
    for (;;) {
      const v = sec(VERI), l = veriUret(v, r(nAlt, nUst)), d = OLCU[o][1](l);
      if (d <= 0 || basamak(d) > (v.ondalik ? 2 : 1)) continue;
      return sayi(`${v.ad}-${l.join(';')}`, `Tabloya göre verilerin <u>${OLCU[o][0]}</u> kaçtır?`, d, olcuCoz(o, l), { sekil: veriTablo(v.ad, v.et, l) });
    }
  }
  const TUR = {
    surekli: ['Öğrencilerin boy uzunlukları', 'Günlük yağış miktarları', 'Saatlere göre hava sıcaklığı', 'Bebeklerin doğum kütleleri', '100 metre koşu süreleri', 'Günlük su tüketimi (L)', 'Vücut sıcaklıkları'],
    kesikli: ['Öğrencilerin kardeş sayıları', 'Kitaplıktaki kitap sayıları', 'Maçlarda atılan gol sayıları', 'Okullardaki öğrenci sayıları', 'Ailelerdeki çocuk sayıları', 'Sınıflardaki sıra sayıları'],
    kategorik: ['Öğrencilerin göz renkleri', 'En sevilen meyveler', 'Öğrencilerin doğduğu iller', 'Okula geliş biçimleri', 'Kan grupları', 'En sevilen spor dalları']
  };
  const TUR_AD = { surekli: 'nicel (sürekli)', kesikli: 'nicel (kesikli)', kategorik: 'kategorik' };
  const TUR_NEDEN = { surekli: 'Ölçülerek bulunur, iki ölçüm arasında sınırsız değer alabilir.', kesikli: 'Sayılarak bulunur, iki değer arasında başka değer alamaz.', kategorik: 'Cevaplar sayı değil, bir tür ya da grup adıdır.' };
  const ZAMANLI = ['Bir bebeğin aylara göre kütlesi', 'Bir günde saatlere göre hava sıcaklığı', 'Bir fidanın haftalara göre boyu', 'Bir şehrin yıllara göre yağış miktarı', 'Gram altının günlere göre fiyatı'];
  const ZAMANSIZ = ['Sınıftaki öğrencilerin göz renkleri', 'Öğrencilerin en sevdiği meyveler', 'Öğrencilerin kardeş sayıları', 'Öğrencilerin okula geliş biçimleri', 'Kütüphanedeki kitapların türleri', 'Öğrencilerin doğduğu iller'];
  const TEMSIL = [
    { ad: 'İzlenme (saat)', et: i => `${i + 1}. video`, cumle: 'Videolarımız genellikle ___ saat izleniyor.' }, { ad: 'Bekleme (dk.)', et: i => GUN[i], cumle: 'Sırada genellikle ___ dakika bekleniyor.' },
    { ad: 'Satılan tost', et: i => GUN[i], cumle: 'Kantinde günde genellikle ___ tost satılıyor.' }, { ad: 'Ziyaretçi', et: i => GUN[i], cumle: 'Müzeye günde genellikle ___ kişi geliyor.' }
  ];
  const VERI_DOGRU = [
    ['Uç değer, aritmetik ortalamayı ortancadan daha çok etkiler.', 'Ortanca sıralamadaki ortadaki veridir, uç değerden az etkilenir.'], ['Boy uzunluğu nicel (sürekli) veridir.', 'Ölçülür, iki ölçüm arasında sınırsız değer alabilir.'],
    ['Ortalama mutlak sapma küçükse veriler ortalamaya yakındır.', 'Veriler ortalamanın çevresinde toplanmıştır.'], ['Açıklık, en büyük veri ile en küçük verinin farkıdır.', 'Açıklık bir yayılım ölçüsüdür.'],
    ['Çift sayıda veride ortanca, ortadaki iki verinin ortalamasıdır.', 'Bu yüzden ortanca veri setinde olmayabilir.']
  ];
  const VERI_YANLIS = [
    ['Kardeş sayısı nicel (sürekli) veridir.', 'Kardeş sayısı sayılarak bulunur: nicel (kesikli) veri.'], ['Ortanca her zaman veri setindeki bir veridir.', 'Çift sayıda veride ortadaki iki verinin ortalamasıdır.'],
    ['Açıklığı büyük olan veriler daha istikrarlıdır.', 'Açıklık büyükse veriler daha çok değişir.'], ['Tepe değer, en büyük veridir.', 'Tepe değer, en çok tekrar eden veridir.'],
    ['Aritmetik ortalama uç değerden etkilenmez.', 'Uç değer toplamı büyütür, ortalamayı çok değiştirir.']
  ];

  const veri = {
    orta: [
      function ortalamaBul() { return olcuSorusu('ortalama', 4, 7); },
      function ortancaBul() { return olcuSorusu('ortanca', 5, 7); },
      function aciklikBul() { return olcuSorusu('aciklik', 5, 7); },
      function tepeDeger() {
        const v = sec(VERI), n = r(6, 7), k = r(2, 3), [t, ...l] = secN(havuz(v), n - k + 1), d = karistir([...Array(k).fill(t), ...l]);
        return sayi(`${v.ad}-${d.join(';')}`, 'Tabloya göre verilerin <u>tepe değeri</u> kaçtır?', t, `En çok tekrar eden veri ${Y(t)} (${k} kez).`, { sekil: veriTablo(v.ad, v.et, d) });
      },
      function turHangisi() {
        const t = sec(Object.keys(TUR)), d = sec(TUR[t]), y = secN(Object.keys(TUR).filter(x => x !== t).flatMap(x => TUR[x]), 3);
        return sik(`${t}-${d}-${imza(y)}`, `Hangisi <u>${TUR_AD[t]}</u> veriye örnektir?`, d, y, TUR_NEDEN[t]);
      },
      function grafikOku() {
        for (;;) {
          const v = sec(tamVeri), l = veriUret(v, r(5, 6)), o = sec(Object.keys(OLCU)), d = OLCU[o][1](l);
          if (d <= 0 || basamak(d) > 1) continue;
          return sayi(`${v.ad}-${l.join(';')}-${o}`, `Sütun grafiğindeki verilerin <u>${OLCU[o][0]}</u> kaçtır?`, d, olcuCoz(o, l), { sekil: sutunGrafik(v.ad, l.map((_, i) => v.et(i)), l) });
        }
      },
      function cizgiGrafik() {
        const d = sec(ZAMANLI), y = secN(ZAMANSIZ, 3);
        return sik(`${d}-${imza(y)}`, 'Hangi veriyi göstermek için <u>çizgi grafiği</u> en uygundur?', d, y, 'Çizgi grafiği, sürekli bir verinin zamana bağlı değişimini (artış, azalış) gösterir.');
      }
    ],
    zor: [
      function temsilDeger() {
        for (;;) {
          const c = sec(TEMSIL), d = karistir([...secN(aralik(10, 30), 4), r(100, 200)]), med = ortanca(d), m = ortalama(d), ac = aciklik(d);
          if (basamak(m) > 1 || new Set([med, m, ac]).size < 3) continue;
          const o = (ad, v, neden) => `${ad}: ${Y(v)}. ${neden}`;
          return sik(`${c.ad}-${d.join(';')}`, `Tablodaki verilerden biri ötekilerden çok büyüktür. <b>“${c.cumle}”</b> cümlesindeki boşluğa yazılacak sayı için hangisi kullanılmalıdır?`,
            o('Ortanca', med, 'Uç değerden etkilenmez.'), [o('Aritmetik ortalama', m, 'Bütün verileri kullanır.'), o('Açıklık', ac, 'En büyük ve en küçük veriyi kullanır.'), o('Ortanca', m, 'Uç değerden etkilenmez.')],
            `Uç değer ortalamayı ${Y(m)} yapar; bu sayı verilerin çoğuna uzaktır. Küçükten büyüğe: ${dizi(sirali(d))}. Ortanca ${Y(med)}, uç değerden etkilenmez.`, { sekil: veriTablo(c.ad, c.et, d) });
        }
      },
      function omsBul() {
        for (;;) {
          const v = sec(tamVeri), n = sec([4, 5]), l = veriUret(v, n), m = ortalama(l), u = l.map(x => Math.abs(x - m)), o = oms(l);
          if (!Number.isInteger(m) || !o || basamak(o) > 2) continue;
          return sayi(`${v.ad}-${l.join(';')}`, 'Tabloya göre verilerin <u>ortalama mutlak sapması</u> kaçtır?', o,
            `Aritmetik ortalama ${topla(l)} ÷ ${n} = ${m}. Verilerin ortalamaya uzaklıkları: ${dizi(u)}. ${topla(u)} ÷ ${n} = ${Y(o)}.`, { sekil: veriTablo(v.ad, v.et, l) });
        }
      },
      function hatSec() {
        for (;;) {
          const L = r(30, 45), K = Array.from({ length: 5 }, () => r(L - 8, L - 1)), D = Array.from({ length: 5 }, () => r(L - 22, L + 6));
          if (!(ortalama(D) < ortalama(K) && Math.max(...D) > L && oms(D) > oms(K))) continue;
          const [k, d] = Math.random() < .5 ? ['A', 'B'] : ['B', 'A'], satirlar = [[`${d} Hattı`, ...D], [`${k} Hattı`, ...K]].sort((x, y) => x[0] < y[0] ? -1 : 1);
          return sik(`${L}-${k}-${D.join(';')}-${K.join(';')}`, `Selin okula A Hattı ya da B Hattı otobüsüyle gidiyor. Tabloda iki hattın bir haftalık yolculuk süreleri (dakika) var. Sınava geç kalmamak için en fazla <b>${L} dakikada</b> okulda olmalı. Hangi hattı seçmelidir?`,
            `${k} Hattı; ortalama mutlak sapması küçük, süreler hep ${L} dakikadan kısa.`, [`${d} Hattı; aritmetik ortalaması daha küçük.`, `${d} Hattı; ortalama mutlak sapması daha küçük.`, `${k} Hattı; aritmetik ortalaması daha küçük.`],
            `${d} Hattı: ortalama ${Y(ortalama(D))} dk., ortalama mutlak sapma ${Y(oms(D))} dk. Süreler çok değişiyor, ${L} dakikayı aşan gün var. ${k} Hattı: ortalama ${Y(ortalama(K))} dk., ortalama mutlak sapma ${Y(oms(K))} dk. Süreler istikrarlı, hep ${L} dakikadan kısa.`,
            { sekil: tablo(['', ...GUN.slice(0, 5)], satirlar) });
        }
      },
      function eksikVeri() {
        for (;;) {
          const v = sec(tamVeri), n = r(4, 6), m = r(v.alt + 3, v.ust - 3), l = veriUret(v, n - 1), x = n * m - topla(l);
          if (x < v.alt || x > v.ust) continue;
          const d = [...l]; d.splice(r(0, n - 1), 0, '?');
          return sayi(`${v.ad}-${d.join(';')}-${m}`, `Tablodaki <b>${n}</b> verinin aritmetik ortalaması <b>${m}</b>. Soru işaretli veri kaçtır?`, x,
            `Verilerin toplamı ${n} × ${m} = ${n * m}. Bilinenlerin toplamı ${l.join(' + ')} = ${topla(l)}. ${n * m} − ${topla(l)} = ${x}.`, { sekil: veriTablo(v.ad, v.et, d) });
        }
      },
      function yeniVeri() {
        for (;;) {
          const [kim, ne, olay] = sec([['Bir basketbolcunun', 'maçta attığı sayıların', i => `Sonraki maçta <b>${i}</b> sayı atarsa`], ['Bir öğrencinin', 'sınavda aldığı puanların', i => `Sonraki sınavdan <b>${i}</b> puan alırsa`]]);
          const n = r(3, 9), m = ne.startsWith('maç') ? r(10, 30) : r(55, 90), x = ne.startsWith('maç') ? r(5, 40) : r(40, 100), y = yu((n * m + x) / (n + 1));
          if (basamak(y) > 1 || x === m) continue;
          return sayi(`${kim}-${n}-${m}-${x}`, `${kim} ilk <b>${n}</b> ${ne} aritmetik ortalaması <b>${m}</b>. ${olay(x)} ortalaması kaç olur?`, y,
            `İlk ${n} verinin toplamı ${n} × ${m} = ${n * m}. Yeni toplam ${n * m} + ${x} = ${n * m + x}. ${n * m + x} ÷ ${n + 1} = ${Y(y)}.`);
        }
      },
      function istikrarli() {
        for (;;) {
          const m = r(12, 25), sapma = g => { const d = Array.from({ length: 4 }, () => r(-g, g)); return [...d, -topla(d)].map(x => m + x); }, K = sapma(2), D = sapma(9);
          if (Math.abs(K[4] - m) > 3 || D.some(x => x < 1) || aciklik(D) < aciklik(K) + 4) continue;
          const [k, d] = secN(['Selin', 'Kerem', 'Zeynep', 'Efe', 'Elif', 'Mert'], 2), o = (ad, a, neden) => `${ad}; açıklığı ${Y(a)}, ${neden}`;
          return sik(`${k}-${K.join(';')}-${D.join(';')}`, `Tabloda iki oyuncunun beş maçta attığı sayılar var. İkisinin de aritmetik ortalaması <b>${m}</b>. Antrenör, attığı sayılar <u>daha az değişen</u> oyuncuyu seçecek. Hangisini seçmelidir?`,
            o(k, aciklik(K), 'sayıları daha az değişiyor.'), [o(d, aciklik(D), 'sayıları daha çok değişiyor.'), o(k, aciklik(D), 'sayıları daha az değişiyor.'), `${d}; ortalaması daha büyük.`],
            `Ortalamalar eşit. ${k}: ${Y(Math.max(...K))} − ${Y(Math.min(...K))} = ${Y(aciklik(K))}. ${d}: ${Y(Math.max(...D))} − ${Y(Math.min(...D))} = ${Y(aciklik(D))}. Açıklığı küçük olan ${k} daha istikrarlıdır.`,
            { sekil: tablo(['', ...aralik(1, 5).map(i => `${i}. maç`)], karistir([[k, ...K], [d, ...D]])) });
        }
      },
      function veriIfade() { return ifadeSorusu('', VERI_DOGRU, VERI_YANLIS, 'v'); }
    ]
  };

  const HAVUZ = { yuzey, hacim, birim, problem, veri };
  // Bir tırmanış = Senaryo 3 dağılımı (yüzey 2, hacim 1, birim 1, problem 1, veri 2)
  const DENEME = [['yuzey', 'orta'], ['yuzey', 'zor'], ['hacim', null], ['birim', null], ['problem', null], ['veri', 'orta'], ['veri', 'zor']];
  // Grup puanı → soru tipleri (ölçüsü soru.js'te)
  const PUAN = {
    10: 'yuzeyIfade tabanYukseklik litreCevir uygunBirim aciklikBul tepeDeger turHangisi cizgiGrafik',
    20: 'kupYuzey enBuyukYuz karsiYuz hacimHesap kupHacim eksikAyrit birimCevir esitHacim ortalamaBul ortancaBul grafikOku',
    30: 'yuzeyHesap acinimAlan kupAyritBul hacimSira suYuksekligi hacimIfade birimSirala kutuLitre depoLitre eksikBirim birimIfade akvaryumSu musluk kamyonSefer kutuYukseklik temsilDeger istikrarli veriIfade',
    40: 'acikKutu kupDiz kesilenPrizma kupAyritHacim katHacim ayniHacim toplamHacim paketKagit odaBoya yagmurDeposu ambalajSec hatSec eksikVeri yeniVeri',
    50: 'ayritBul ayritKat torfViyol havuzFayans tasBatir omsBul'
  };
  const { soruUret, denemeUret, grupUret } = uretici(HAVUZ, DENEME, { yuzey: 5, hacim: 4, birim: 4, problem: 4, veri: 5 }, PUAN);

  const ZirveSoru7 = { KONULAR, HAVUZ, Y, sayiOku, soruUret, denemeUret, grupUret, cevapDogruMu, cevapYaz };
  if (dugum) module.exports = ZirveSoru7;
  else globalThis.ZirveSoru7 = ZirveSoru7;
})();
