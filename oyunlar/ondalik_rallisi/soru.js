// Ondalık Rallisi soru motoru: ondalık toplama-çıkarma ve 10, 100, 1000 ile çarpma ve bölme.
// Sayılar binde-bir tamsayı birimiyle tutulur (0,45 = 450): kayan nokta hatası (0,1 + 0,2) görünmez.
// soru.test.js dener (node --test oyunlar/ondalik_rallisi/).
(function () {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sec = a => a[Math.floor(Math.random() * a.length)];
  const karistir = a => { for (let i = a.length - 1; i > 0; i--) { const j = r(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Sonu 0 olmayan tamsayı (0,30 yerine 0,3 yazılsın, basamak sayısı gerçekten o kadar olsun)
  const sifirsiz = (a, b) => { let v; do v = r(a, b); while (v % 10 === 0); return v; };
  const basamak = b => b % 1000 === 0 ? 0 : b % 100 === 0 ? 1 : b % 10 === 0 ? 2 : 3;

  function sayiYaz(b) {
    const tam = Math.floor(b / 1000), kesir = String(b % 1000).padStart(3, '0').replace(/0+$/, '');
    return kesir ? `${tam},${kesir}` : String(tam);
  }

  function cevapOku(metin) {
    const s = String(metin ?? '').trim().replace(',', '.');
    if (!/^\d*\.?\d*$/.test(s) || !/\d/.test(s)) return null;
    const [tam, kesir = ''] = s.split('.');
    if (kesir.length > 3) return null;
    return Number(tam || 0) * 1000 + Number((kesir + '000').slice(0, 3));
  }
  // Aynı sayının farklı yazılışları: boşluk, baştaki/sondaki sıfırlar, binlik nokta ("2.300" = 2300) ve ondalık nokta ("2.300" = 2,3).
  // Yalnız nokta varsa ve binlik düzenine uyuyorsa iki okuma da geçerli sayılır.
  function cevapOkumalari(metin) {
    const s = String(metin ?? '').replace(/\s+/g, ''), sonuc = [];
    const ondalik = (tam, kesir = '') => {
      if (!/^\d*$/.test(tam) || !/^\d*$/.test(kesir) || !/\d/.test(tam + kesir)) return;
      kesir = kesir.replace(/0+$/, '');
      if (kesir.length <= 3) sonuc.push(Number(tam || 0) * 1000 + Number((kesir + '000').slice(0, 3)));
    };
    const binlik = t => /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : null;
    const virgul = s.split(',');
    if (virgul.length > 2) return [];
    if (virgul.length === 2) {   // virgül ondalıktır; tam kısımdaki noktalar binlik
      const tam = virgul[0].includes('.') ? binlik(virgul[0]) : virgul[0];
      if (tam !== null) ondalik(tam, virgul[1]);
    } else {
      const b = binlik(s); if (b !== null) ondalik(b);
      const n = s.split('.'); if (n.length <= 2) ondalik(n[0], n[1]);
    }
    return [...new Set(sonuc)];
  }
  const cevapDogruMu = (metin, cevap) => cevapOkumalari(metin).includes(cevap);

  const Y = sayiYaz;
  // adaylar: öğrencinin tipik hatalarından doğan yanlış şıklar
  function topla(a, b) {
    const c = a + b, ad = [c * 10, c / 10];
    if (basamak(a) > basamak(b)) ad.push(a + b / 10); else if (basamak(b) > basamak(a)) ad.push(a / 10 + b);
    return { tur: 'topla', metin: `${Y(a)} + ${Y(b)} = ?`, cevap: c, adaylar: ad };
  }
  function cikar(a, b) {
    const c = a - b, ad = [c + 100, c - 100];
    if (basamak(a) < basamak(b)) ad.push(a - b * 10, a / 10 - b); else if (basamak(b) < basamak(a)) ad.push(a - b / 10);
    return { tur: 'cikar', metin: `${Y(a)} − ${Y(b)} = ?`, cevap: c, adaylar: ad };
  }
  function carp(a, k) {
    const c = a * k;
    return { tur: 'carp', metin: `${Y(a)} × ${k} = ?`, cevap: c, adaylar: [c * 10, c / 10], ek: [c * 100, c / 100] };
  }
  function bol(a, k) {   // a, k'ye tam bölünmeli: sonuç binde-bir birimine sığsın
    const c = a / k;
    return { tur: 'bol', metin: `${Y(a)} ÷ ${k} = ?`, cevap: c, adaylar: [c * 10, c / 10], ek: [c * 100, c / 100] };
  }
  function ters(x, k) {
    return { tur: 'ters', metin: `? × ${k} = ${Y(x * k)}`, cevap: x, adaylar: [x * 10, x / 10], ek: [x * 100, x / 100] };
  }

  const HAVUZ = {
    kolay: {
      topla: [
        () => { const a = r(1, 8); return topla(a * 100, r(1, 10 - a) * 100); },              // 0,4 + 0,5
        () => topla(r(1, 5) * 1000 + r(1, 9) * 100, r(1, 9) * 100),                            // 2,5 + 0,5
        () => cikar(1000, r(1, 9) * 100),                                                       // 1 − 0,4
        () => { const a = r(2, 9); return cikar(a * 100, r(1, a - 1) * 100); },                // 0,9 − 0,6
        () => { const a = r(1, 9); return cikar(r(1, 6) * 1000 + a * 100, r(1, a) * 100); }    // 3,7 − 0,4
      ],
      carp: [
        () => carp(sifirsiz(1, 99) * 100, 10),                                                  // 2,5 × 10
        () => carp(sifirsiz(1, 99) * 100, 100),                                                 // 0,3 × 100
        () => bol(sifirsiz(1, 99) * 100, 10),                                                   // 4,5 ÷ 10
        () => bol(sifirsiz(11, 99) * 1000, sec([10, 100]))                                      // 37 ÷ 10, 37 ÷ 100
      ]
    },
    orta: {
      topla: [
        () => { const v = sifirsiz(11, 89) * 10; return topla(v, 1000 - v); },                 // 0,35 + 0,65
        () => topla(r(1, 9) * 1000 + 500, r(1, 9) * 1000 + 500),                               // 2,5 + 1,5
        () => topla(sifirsiz(11, 89) * 10, r(1, 9) * 100),                                     // 0,25 + 0,5
        () => { const a = r(2, 9); return topla(r(1, 7) * 1000 + a * 100, r(1, 5) * 1000 + r(11 - a, 9) * 100); }, // 3,7 + 2,6
        () => { const a = r(0, 8); return cikar(r(1, 9) * 1000 + a * 100, r(a + 1, 9) * 100); }, // 3,2 − 0,9
        () => { const n = r(2, 10); return cikar(n * 1000, r(1, n - 1) * 1000 + r(1, 9) * 100); }, // 4 − 1,5
        () => cikar(1000, sifirsiz(11, 99) * 10)                                               // 1 − 0,35
      ],
      carp: [
        () => carp(sifirsiz(11, 499) * 10, 100),                                               // 0,45 × 100
        () => carp(sifirsiz(1, 99) * 100, 100),                                                // 3,7 × 100
        () => carp(sifirsiz(1, 99) * 100, 1000),                                               // 0,6 × 1000
        () => carp(sifirsiz(11, 499) * 10, 10),                                                // 0,45 × 10
        () => bol(sifirsiz(1, 99) * 100, 100),                                                 // 4,5 ÷ 100
        () => bol(sifirsiz(11, 499) * 10, 10),                                                 // 0,45 ÷ 10
        () => bol(sifirsiz(11, 999) * 1000, 1000)                                              // 245 ÷ 1000
      ]
    },
    zor: {
      topla: [
        () => { const v = sifirsiz(11, 89) * 10; return topla(r(0, 3) * 1000 + v, r(0, 3) * 1000 + 1000 - v); }, // 1,25 + 0,75
        () => { const a = r(1, 9); return topla(a * 10, r(10 - a, 9) * 10); },                 // 0,08 + 0,05
        () => topla(r(1, 5) * 1000 + r(1, 9) * 10, r(1, 9) * 100),                             // 2,05 + 0,8
        () => { const x = r(3, 9), a = r(0, 7); return cikar(x * 1000 + a * 100, r(1, x - 1) * 1000 + r(a + 1, 9) * 100); }, // 5,6 − 2,8
        () => { const n = r(2, 10); return cikar(n * 1000, sifirsiz(101, n * 100 - 1) * 10); }, // 10 − 3,45
        () => { const a = r(1, 5) * 1000 + r(1, 9) * 100; return cikar(a, sifirsiz(11, 99) * 10); } // 2,5 − 0,25
      ],
      carp: [
        () => carp(sifirsiz(1, 999), 1000),                                                    // 0,045 × 1000
        () => carp(sifirsiz(11, 99) * 100, 1000),                                              // 2,3 × 1000
        () => carp(sifirsiz(1, 999), 100),                                                     // 0,07 × 100, 0,125 × 100
        () => bol(sifirsiz(11, 99) * 1000, 1000),                                              // 45 ÷ 1000
        () => bol(sifirsiz(101, 999) * 100, 100),                                              // 23,4 ÷ 100
        () => { const k = sec([10, 100, 1000]); return ters(k === 1000 ? sifirsiz(11, 999) : sifirsiz(11, 99) * 10, k); } // ? × 100 = 45
      ]
    }
  };

  function sikUret(s) {
    const gecerli = x => Number.isInteger(x) && x > 0 && x !== s.cevap;
    const yedek = [100, -100, 1000, -1000, 10, -10, 200, -200].map(d => s.cevap + d);
    const secilen = [];
    for (const x of [...karistir([...s.adaylar]), ...karistir([...(s.ek || [])]), ...yedek]) {
      if (gecerli(x) && !secilen.includes(x)) secilen.push(x);
      if (secilen.length === 2) break;
    }
    return karistir([s.cevap, ...secilen]);
  }

  // son: daha önce görülen anahtarlar (oyun içi + cihazın hatırladıkları). Havuz tükenirse tekrar kabul edilir.
  function soruUret(zorluk, son = []) {
    const h = HAVUZ[zorluk] || HAVUZ.orta;
    let s;
    for (let i = 0; i < 150; i++) {
      s = sec(Math.random() < .5 ? h.topla : h.carp)();
      if (!son.includes(s.metin)) break;
    }
    return { anahtar: s.metin, tur: s.tur, metin: s.metin, cevap: s.cevap, siklar: sikUret(s) };
  }

  const sinifSon = [];
  function sinifSoruUret(zorluk) {
    const s = soruUret(zorluk, sinifSon);
    sinifSon.push(s.anahtar); if (sinifSon.length > 200) sinifSon.shift();
    return s;
  }

  const RalliSoru = { sayiYaz, cevapOku, cevapOkumalari, cevapDogruMu, soruUret, sinifSoruUret };
  if (typeof module !== 'undefined' && module.exports) module.exports = RalliSoru;
  else globalThis.RalliSoru = RalliSoru;
})();
