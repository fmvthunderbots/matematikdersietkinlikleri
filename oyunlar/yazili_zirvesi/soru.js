// Yazılı Zirvesi soru motoru: 5. sınıf 1. dönem 2. matematik yazılısının beş kazanımı.
// Sorular "Alıştırmalar" kâğıdındaki soru tipleridir; sayılar zihinden çözülecek kadar yuvarlaktır.
// soru.test.js dener (node --test oyunlar/yazili_zirvesi/).
(function () {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sec = a => a[Math.floor(Math.random() * a.length)];
  const karistir = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const secN = (a, n) => karistir(a).slice(0, n);
  const AD = ['Selin', 'Kerem', 'Zeynep', 'Efe', 'Elif', 'Mert', 'Duru', 'Bora', 'Defne', 'Kaan'];

  const KONULAR = {
    cokgen: { ad: 'Çokgenler', kod: 'MAT.5.3.6' },
    cember: { ad: 'Çemberden Üçgene', kod: 'MAT.5.3.7' },
    sayi: { ad: 'Çok Basamaklı Sayılar', kod: 'MAT.5.1.1' },
    problem: { ad: 'Doğal Sayı Problemleri', kod: 'MAT.5.1.2' },
    dikdortgen: { ad: 'Dikdörtgenin Çevresi', kod: 'MAT.5.4.1' }
  };

  /* ---------- sayı yazma ve okuma ---------- */
  const Y = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');   // 16 050 200 000
  // Eş yazılışlar: "16 050 200 000" = "16.050.200.000" = "16050200000". Bozuk gruplama (2.30) sayı sayılmaz.
  function sayiOku(metin) {
    const s = String(metin ?? '').replace(/\s+/g, '');
    if (/^\d{1,3}(\.\d{3})+$/.test(s)) return Number(s.replace(/\./g, ''));
    return /^\d{1,15}$/.test(s) ? Number(s) : null;
  }
  const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  const ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const ucluOku = g => [Math.floor(g / 100) > 1 ? BIR[Math.floor(g / 100)] : '', g >= 100 ? 'yüz' : '', ON[Math.floor(g / 10) % 10], BIR[g % 10]].filter(Boolean).join(' ');
  const bolukler = n => [1e9, 1e6, 1e3, 1].map(b => Math.floor(n / b) % 1000);
  function okunus(n) {
    return bolukler(n).map((g, i) => !g ? '' : i === 2 && g === 1 ? 'bin' : `${ucluOku(g)} ${['milyar', 'milyon', 'bin', ''][i]}`.trim()).filter(Boolean).join(' ');
  }
  const birlestir = (mr, my, b, l) => mr * 1e9 + my * 1e6 + b * 1e3 + l;
  const BASAMAK = ['birler', 'onlar', 'yüzler', 'binler', 'on binler', 'yüz binler', 'milyonlar', 'on milyonlar', 'yüz milyonlar', 'milyarlar', 'on milyarlar', 'yüz milyarlar'];

  /* ---------- soru kurucuları ---------- */
  const sayi = (k, metin, cevap, cozum, ek = {}) => ({ anahtar: k, tip: 'sayi', metin, cevap, cozum, birim: '', sekil: '', ...ek });
  const sik = (k, metin, cevap, yanlis, cozum, ek = {}) => ({ anahtar: k, tip: 'sik', metin, cevap, siklar: karistir([cevap, ...yanlis]), cozum, birim: '', sekil: '', ...ek });
  function sira(k, metin, dogruSira, cozum, ek = {}) {
    let siklar; do siklar = karistir(dogruSira); while (siklar.every((x, i) => x === dogruSira[i]));
    return { anahtar: k, tip: 'sira', metin, cevap: dogruSira, siklar, cozum, birim: '', sekil: '', ...ek };
  }
  const CESIT = ['Eşkenar üçgen', 'İkizkenar üçgen', 'Çeşitkenar üçgen'];
  const cesit = (a, b, c) => a === b && b === c ? CESIT[0] : a === b || b === c || a === c ? CESIT[1] : CESIT[2];
  const cesitSik = (k, metin, a, b, c, cozum, ek) => ({ ...sik(k, metin, cesit(a, b, c), [], cozum, ek), siklar: CESIT });   // hep aynı sırada
  const cesitNeden = (a, b, c, br) => {
    const u = `Kenarlar ${a} ${br}, ${b} ${br} ve ${c} ${br}. `, t = cesit(a, b, c);
    return u + (t === CESIT[0] ? 'Üç kenar da eşit: eşkenar.' : t === CESIT[1] ? 'İki kenar eşit: ikizkenar.' : 'Üç kenar da farklı: çeşitkenar.');
  };
  const tablo = (bas, satirlar) => `<table class="stablo"><tr>${bas.map(x => `<th>${x}</th>`).join('')}</tr>${satirlar.map(s => `<tr>${s.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;

  /* ---------- şekiller (beyaz kâğıt üstünde koyu mürekkep) ---------- */
  const MUREKKEP = '#12325b', DOLGU = '#dceafb', KIRMIZI = '#d62839';
  const svg = (w, h, ic) => `<svg viewBox="0 0 ${w} ${h}" style="--en:${w}" role="img" aria-label="Soru şekli" font-family="Nunito, sans-serif" font-weight="800">${ic}</svg>`;
  const yazi = (x, y, t, b = 15, renk = MUREKKEP) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${b}" fill="${renk}" text-anchor="middle" dominant-baseline="central">${t}</text>`;
  const etiket = (...a) => yazi(...a).replace('<text', '<text stroke="#fff" stroke-width="5" paint-order="stroke" stroke-linejoin="round"');   // çizgi üstünde de okunur
  const nokta = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${MUREKKEP}"/>`;
  const cokgenCiz = (p, dolgu = DOLGU) => `<polygon points="${p.map(q => q.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${dolgu}" stroke="${MUREKKEP}" stroke-width="2.6" stroke-linejoin="round"/>`;
  const izgara = (en, boy, u, x0 = 0, y0 = 0) => {
    let s = '';
    for (let i = 0; i <= en; i++) s += `<path d="M${x0 + i * u},${y0}V${y0 + boy * u}"/>`;
    for (let j = 0; j <= boy; j++) s += `<path d="M${x0},${y0 + j * u}H${x0 + en * u}"/>`;
    return `<g stroke="#b9c6d8" stroke-width="1" fill="none">${s}</g>`;
  };

  function harfliCokgen(n, harf) {
    const bas = -Math.PI / 2 - Math.PI / n + (Math.random() - .5) * .3, ic = [];
    const p = Array.from({ length: n }, (_, i) => { const a = bas + i * 2 * Math.PI / n, y = 66 + Math.random() * 12; return [120 + Math.cos(a) * y * 1.25, 95 + Math.sin(a) * y]; });
    ic.push(cokgenCiz(p));
    p.forEach(([x, y], i) => { const dx = x - 120, dy = y - 95, u = Math.hypot(dx, dy); ic.push(nokta(x, y), yazi(x + dx / u * 14, y + dy / u * 14, harf[i], 16)); });
    return svg(240, 190, ic.join(''));
  }
  // kenarları ve açıları yazılı çokgen: p köşeler, kenar ve aci etiketleri aynı sırada
  function olculuCokgen(p, kenar, aci) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs) - 44, y0 = Math.min(...ys) - 24;
    const w = Math.max(...xs) - x0 + 44, h = Math.max(...ys) - y0 + 24, q = p.map(([x, y]) => [x - x0, y - y0]);
    const mx = q.reduce((t, a) => t + a[0], 0) / q.length, my = q.reduce((t, a) => t + a[1], 0) / q.length, ic = [cokgenCiz(q)];
    q.forEach((a, i) => {
      const b = q[(i + 1) % q.length], ox = (a[0] + b[0]) / 2, oy = (a[1] + b[1]) / 2, u = Math.hypot(ox - mx, oy - my);
      ic.push(yazi(ox + (ox - mx) / u * 24, oy + (oy - my) / u * 13, kenar[i], 14));
      const v = Math.hypot(a[0] - mx, a[1] - my); ic.push(yazi(a[0] - (a[0] - mx) / v * 25, a[1] - (a[1] - my) / v * 21, aci[i], 12, KIRMIZI));
    });
    return svg(Math.round(w), Math.round(h), ic.join(''));
  }
  const kesisim = (r1, r2, d) => { const x = (r1 * r1 - r2 * r2 + d * d) / (2 * d); return [x, Math.sqrt(r1 * r1 - x * x)]; };
  function cemberler(merkez, ucgenler, { kareli = false, harf = 'ABC', tepe = 'KL', olcu = null, kenar = [], yaricap = [] } = {}) {   // merkez: [[x, yarıçap], ...]; olcu |AB|, kenar [|AK|, |BK|], yaricap [A'dan D'ye, B'den E'ye] yazıları
    const sol = Math.min(...merkez.map(m => m[0] - m[1])), sag = Math.max(...merkez.map(m => m[0] + m[1])), R = Math.max(...merkez.map(m => m[1]));
    const u = kareli ? Math.min(26, 420 / (sag - sol + 2)) : Math.min(26, 300 / (sag - sol)), pay = kareli ? u : 12;
    const X = x => (x - sol) * u + pay, Y0 = R * u + pay, w = (sag - sol) * u + 2 * pay, h = 2 * R * u + 2 * pay, ic = [];
    if (kareli) ic.push(izgara(sag - sol + 2, 2 * R + 2, u));
    ucgenler.forEach(([i, j]) => { const [kx, ky] = kesisim(merkez[i][1], merkez[j][1], merkez[j][0] - merkez[i][0]); ic.push(cokgenCiz([[X(merkez[i][0]), Y0], [X(merkez[i][0] + kx), Y0 - ky * u], [X(merkez[j][0]), Y0]], 'rgba(70,140,230,.28)')); });
    merkez.forEach(([x, y]) => ic.push(`<circle cx="${X(x).toFixed(1)}" cy="${Y0.toFixed(1)}" r="${(y * u).toFixed(1)}" fill="none" stroke="${MUREKKEP}" stroke-width="2.4"/>`));
    merkez.forEach(([x], i) => ic.push(nokta(X(x), Y0), yazi(X(x) + (i === 0 ? -9 : 9), Y0 + 13, harf[i])));
    ucgenler.forEach(([i, j], n) => { const [kx, ky] = kesisim(merkez[i][1], merkez[j][1], merkez[j][0] - merkez[i][0]), x = X(merkez[i][0] + kx), y = Y0 - ky * u; ic.push(nokta(x, y), yazi(x, y - 13, tepe[n])); });
    if (olcu) ic.push(etiket((X(merkez[0][0]) + X(merkez[1][0])) / 2, Y0 + 14, olcu, 15, KIRMIZI));
    if (kenar.length) {
      const [[, a], [d, b]] = merkez, [kx, ky] = kesisim(a, b, d), A = X(0), K = [X(kx), Y0 - ky * u], B = X(d);
      if (kenar[0]) ic.push(etiket((A + K[0]) / 2 - ky / a * 24, (Y0 + K[1]) / 2 - kx / a * 14, kenar[0], 15, KIRMIZI));
      if (kenar[1]) ic.push(etiket((B + K[0]) / 2 + ky / b * 24, (Y0 + K[1]) / 2 - (d - kx) / b * 14, kenar[1], 15, KIRMIZI));
    }
    yaricap.forEach((t, i) => {
      if (!t) return; const [m, y] = merkez[i], x = X(m), dx = (i ? .707 : -.707) * y * u, dy = -.707 * y * u;
      ic.push(`<path d="M${x.toFixed(1)},${Y0.toFixed(1)}l${dx.toFixed(1)},${dy.toFixed(1)}" stroke="${KIRMIZI}" stroke-width="2.4"/>`, nokta(x, Y0), nokta(x + dx, Y0 + dy), etiket(x + dx * 1.14, Y0 + dy * 1.14, 'DE'[i], 15), etiket(x + dx / 2, Y0 + dy / 2, t, 15, KIRMIZI));
    });
    const ust = kareli ? 16 : 0;   // "1 br" ölçeği
    if (!kareli) return svg(Math.round(w), Math.round(h), ic.join(''));
    const olcek = `<path d="M${w - u - 38},8h${u}M${w - u - 38},4v8M${w - 38},4v8" stroke="${MUREKKEP}" stroke-width="2" fill="none"/>${yazi(w - 18, 8, '1 br', 13)}`;
    return svg(Math.round(w), Math.round(h + ust), `<g transform="translate(0 ${ust})">${ic.join('')}</g>${olcek}`);
  }
  function kareliCemberler(c) {   // 4 çember çifti: [yarıçap, yarıçap, merkezler arası]; yarıçap ≤ 3, en ≤ 10
    const u = 18, ic = [izgara(23, 15, u)];
    c.forEach(([a, b, d], i) => {
      const x0 = 1 + i % 2 * 11, y0 = 1 + (i >> 1) * 7, x = x0 + ((10 - a - b - d) >> 1) + a, y = y0 + 3, [kx, ky] = kesisim(a, b, d);
      [[x, a], [x + d, b]].forEach(([m, y1]) => ic.push(`<circle cx="${m * u}" cy="${y * u}" r="${y1 * u}" fill="none" stroke="${MUREKKEP}" stroke-width="2.4"/>`, nokta(m * u, y * u)));
      ic.push(nokta((x + kx) * u, (y - ky) * u), yazi(x0 * u, y0 * u, 'ABCD'[i], 20, KIRMIZI));
    });
    return svg(23 * u, 15 * u, ic.join(''));
  }
  function abakus(n) {
    const b = String(n).padStart(9, '0').split('').map(Number), W = 396, taban = 176, ic = [];
    ['MİLYONLAR', 'BİNLER', 'BİRLER'].forEach((t, i) => ic.push(`<rect x="${i * 132}" y="0" width="132" height="20" fill="${i % 2 ? '#fff' : '#d7e3f2'}" stroke="${MUREKKEP}"/>`, yazi(i * 132 + 66, 11, t, 12)));
    b.forEach((k, i) => {
      const x = i * 44 + 22;
      ic.push(`<rect x="${i * 44}" y="20" width="44" height="18" fill="#fff" stroke="${MUREKKEP}"/>`, yazi(x, 30, 'YOB'[i % 3], 12), `<path d="M${x},44V${taban}" stroke="#5d6f87" stroke-width="4"/>`);
      for (let j = 0; j < k; j++) ic.push(`<rect x="${x - 13}" y="${taban - 14 - j * 14}" width="26" height="13" rx="6.5" fill="${['#ef6461', '#3f88c5', '#f2a541'][Math.floor(i / 3)]}" stroke="${MUREKKEP}" stroke-width="1.4"/>`);
    });
    ic.push(`<rect x="0" y="${taban}" width="${W}" height="10" fill="${MUREKKEP}"/>`);
    return svg(W, 188, ic.join(''));
  }
  function dikdortgenSekil(ic, sag, alt, kare = false) {
    const w = kare ? 104 : 170, h = kare ? 104 : 96, x = 24, y = 22, H = kare ? 'KLMN' : 'ABCD';
    return svg(w + 90, h + 48, `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${DOLGU}" stroke="${MUREKKEP}" stroke-width="2.6"/>`
      + yazi(x + w / 2, y + h / 2, ic, kare ? 13 : 15) + yazi(x + w + 32, y + h / 2, sag, 15, KIRMIZI) + yazi(x + w / 2, y + h + 14, alt, 17, KIRMIZI)
      + yazi(x - 10, y + h + 8, H[0]) + yazi(x + w + 10, y + h + 8, H[1]) + yazi(x + w + 10, y - 9, H[2]) + yazi(x - 10, y - 9, H[3]));
  }
  function kareliDikdortgenler(d) {   // 4 dikdörtgen: [en, boy], en ≤ 7, boy ≤ 4
    const u = 20, yer = [[1, 1], [9, 1], [1, 6], [9, 6]];
    return svg(17 * u, 11 * u, izgara(17, 11, u) + d.map(([w, h], i) => `<rect x="${yer[i][0] * u}" y="${yer[i][1] * u}" width="${w * u}" height="${h * u}" fill="rgba(70,140,230,.28)" stroke="${MUREKKEP}" stroke-width="2.6"/>` + yazi((yer[i][0] + w / 2) * u, (yer[i][1] + h / 2) * u, 'ABCD'[i], 16)).join(''));
  }

  /* ================= 1. ÇOKGENLER ================= */
  const COKGEN_AD = { 3: 'Üçgen', 4: 'Dörtgen', 5: 'Beşgen', 6: 'Altıgen', 7: 'Yedigen', 8: 'Sekizgen', 9: 'Dokuzgen' };
  const HARFLER = ['ABCDEFGH', 'KLMNPRST'];
  const COKGEN_DOGRU = [
    ['Bir çokgenin kenar sayısı ile köşe sayısı eşittir.', 'Her çokgende kaç kenar varsa o kadar köşe vardır.'],
    ['Üçgenin köşegeni yoktur.', 'Üçgende her köşe diğer iki köşeye komşudur; köşegen çizilemez.'],
    ['Dik açılı ikizkenar üçgen çizilebilir.', 'Örnek: açıları 90°, 45°, 45° olan üçgen.'],
    ['Kare bir düzgün çokgendir.', 'Karenin bütün kenarları ve bütün açıları eşittir.'],
    ['Bir dörtgenin 2 köşegeni vardır.', 'Dörtgende karşılıklı köşeler birleşir: 2 köşegen.'],
    ['Eşkenar üçgen bir düzgün çokgendir.', 'Üç kenarı eşittir ve bütün açıları 60°’dir.'],
    ['Geniş açılı ikizkenar üçgen çizilebilir.', 'Örnek: açıları 100°, 40°, 40° olan üçgen.'],
    ['Beşgenin bir köşesinden 2 köşegen çizilebilir.', '5 − 3 = 2 köşegen.']
  ];
  const COKGEN_YANLIS = [
    ['Her dikdörtgen düzgün çokgendir.', 'Dikdörtgenin açıları eşittir ama kenarlarının hepsi eşit olmayabilir.'],
    ['Geniş açılı eşkenar üçgen çizilebilir.', 'Eşkenar üçgenin bütün açıları 60°’dir, geniş açısı olamaz.'],
    ['Bir dörtgenin 4 köşegeni vardır.', 'Dörtgenin 2 köşegeni vardır; 4 olan kenar ve köşe sayısıdır.'],
    ['Bir üçgenin iki iç açısı dik açı olabilir.', '90° + 90° = 180° eder, üçüncü açıya yer kalmaz.'],
    ['Kenarları eşit olan her dörtgen düzgün çokgendir.', 'Açıları da eşit olmalıdır; eğik duran eşkenar dörtgen düzgün değildir.'],
    ['Dik açılı eşkenar üçgen çizilebilir.', 'Eşkenar üçgenin bütün açıları 60°’dir, 90° olamaz.'],
    ['Beşgenin bir köşesinden 3 köşegen çizilebilir.', '5 − 3 = 2 köşegen çizilebilir.']
  ];
  function ifadeSorusu(on, DOGRU, YANLIS, konu) {
    const dogruMu = Math.random() < .5, [d, neden] = sec(dogruMu ? DOGRU : YANLIS), diger = secN(dogruMu ? YANLIS : DOGRU, 3).map(x => x[0]);
    return sik(`${konu}-${dogruMu}-${d}`, `${on}Aşağıdakilerden hangisi <u>${dogruMu ? 'doğrudur' : 'yanlıştır'}</u>?`, d, diger, neden);
  }
  const GEREKCE = [
    ['Bir üçgenin iki iç açısı dik açı olabilir.', 'İki dik açı 180° eder, üçüncü açıya yer kalmaz.', ['Üçgenin yalnız dar açıları olur.', 'Dik açı yalnız dörtgenlerde bulunur.', 'Üçgenin iç açıları toplamı 90°’dir.']],
    ['Bir üçgenin iki iç açısı geniş açı olabilir.', 'İki geniş açının toplamı 180°’yi geçer.', ['Üçgende geniş açı hiç bulunmaz.', 'Geniş açı 90°’den küçüktür.', 'Üçgenin iç açıları toplamı 360°’dir.']],
    ['Geniş açılı eşkenar üçgen çizilebilir.', 'Eşkenar üçgenin bütün açıları 60°’dir.', ['Eşkenar üçgenin açıları birbirinden farklıdır.', 'Eşkenar üçgenin bir açısı 90°’dir.', 'Geniş açılı üçgen hiç çizilemez.']],
    ['Her dikdörtgen düzgün çokgendir.', 'Dikdörtgenin kenarlarının hepsi eşit olmayabilir.', ['Dikdörtgenin açıları eşit değildir.', 'Dikdörtgen çokgen değildir.', 'Düzgün çokgenin en az 5 kenarı olur.']],
    ['Kenarları eşit olan her dörtgen düzgün çokgendir.', 'Düzgün çokgenin açıları da eşit olmalıdır.', ['Dörtgenler düzgün çokgen olamaz.', 'Düzgün çokgenin kenarları farklı olur.', 'Kenarları eşit dörtgen çizilemez.']],
    ['Üçgenin 3 köşegeni vardır.', 'Üçgende bütün köşeler birbirine komşudur.', ['Üçgenin köşesi yoktur.', 'Üçgenin yalnız 1 köşegeni vardır.', 'Köşegen, komşu iki köşeyi birleştirir.']]
  ];
  const UCGEN_ACI = [[50, 80], [35, 55], [110, 35], [60, 60], [45, 45], [40, 30], [70, 50], [20, 140], [70, 40], [65, 25], [100, 40], [50, 60], [30, 60], [120, 30], [80, 20], [40, 80], [75, 30], [25, 35],
    [55, 70], [65, 50], [25, 130], [15, 75], [10, 80], [20, 70], [35, 75], [15, 150], [105, 45], [95, 40], [55, 65], [45, 85], [115, 25], [10, 160], [25, 75], [80, 55], [100, 25], [65, 65], [75, 75], [30, 30], [40, 75], [130, 20]];
  const aciAdi = m => m > 90 ? 'Geniş açılı' : m === 90 ? 'Dik açılı' : 'Dar açılı';
  const duzgunNoktalar = (n, R) => Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (n === 4 ? Math.PI / 4 : 0) + i * 2 * Math.PI / n; return [Math.cos(a) * R, Math.sin(a) * R]; });

  const cokgen = {
    orta: [
      function kosegenSay() {
        const n = r(5, 8), h = sec(HARFLER);
        return sayi(`kosegenSay-${n}-${h[0]}`, `Şekildeki çokgenin <b>${h[0]}</b> köşesinden kaç köşegen çizilebilir?`, n - 3, `${n} köşe var. ${h[0]} köşesi kendisine ve 2 komşusuna köşegen çizemez: ${n} − 3 = ${n - 3}.`, { sekil: harfliCokgen(n, h) });
      },
      function kosegenHangisi() {
        const n = r(5, 7), h = sec(HARFLER), kenar = [], kosegen = [];
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) (j - i === 1 || j - i === n - 1 ? kenar : kosegen).push(`[${h[i]}${h[j]}]`);
        const sor = Math.random() < .5, c = sec(sor ? kosegen : kenar);
        return sik(`kosegenHangisi-${n}-${c}-${sor}`, `Aşağıdakilerden hangisi şekildeki çokgenin bir <u>${sor ? 'köşegenidir' : 'kenarıdır'}</u>?`, c, secN(sor ? kenar : kosegen, 3), sor ? `${c} komşu olmayan iki köşeyi birleştirir: köşegendir.` : `${c} komşu iki köşeyi birleştirir: kenardır.`, { sekil: harfliCokgen(n, h) });
      },
      function cokgenIfade() { return ifadeSorusu('', COKGEN_DOGRU, COKGEN_YANLIS, 'cokgenIfade'); },
      function duzgunMu() {
        const S = ['Düzgün çokgendir.', 'Değildir: kenarları eşit ama açıları eşit değil.', 'Değildir: açıları eşit ama kenarları eşit değil.', 'Değildir: kenarları da açıları da eşit değil.'];
        const tur = r(0, 5), a = r(2, 9), b = a + r(1, 4), d = sec([60, 70, 80]), rad = d * Math.PI / 180, cm = x => `${x} cm`;
        const egik = (w, h) => [[0, 0], [w, 0], [w + h * Math.cos(rad), -h * Math.sin(rad)], [h * Math.cos(rad), -h * Math.sin(rad)]], eAci = [d, 180 - d, d, 180 - d].map(x => x + '°');
        const n = [4, 4, 4, 3, 4, 5][tur], ic = { 3: 60, 4: 90, 5: 108 }[n] + '°';
        const [cevap, sekil] = tur === 0 ? [S[1], olculuCokgen(egik(110, 110), Array(4).fill(cm(a)), eAci)]
          : tur === 1 ? [S[2], olculuCokgen([[0, 0], [150, 0], [150, 92], [0, 92]], [cm(b), cm(a), cm(b), cm(a)], Array(4).fill('90°'))]
          : tur === 2 ? [S[3], olculuCokgen(egik(150, 96), [cm(b), cm(a), cm(b), cm(a)], eAci)]
          : [S[0], olculuCokgen(duzgunNoktalar(n, n === 3 ? 82 : 76), Array(n).fill(cm(a)), Array(n).fill(ic))];
        return { ...sik(`duzgunMu-${tur}-${a}-${tur === 1 || tur === 2 ? b : ''}`, 'Şekildeki çokgen düzgün çokgen midir?', cevap, [], 'Düzgün çokgenin <u>hem</u> bütün kenarları <u>hem</u> bütün açıları eşittir.', { sekil }), siklar: S };
      },
      function cokgenAdi() {
        const n = r(5, 9);
        return sik(`cokgenAdi-${n}`, `Kenar ve köşe sayılarının toplamı <b>${2 * n}</b> olan çokgen hangisidir?`, COKGEN_AD[n], secN(Object.keys(COKGEN_AD).filter(x => +x !== n && Math.abs(x - n) <= 3), 3).map(x => COKGEN_AD[x]), `Kenar ve köşe sayısı eşittir: ${2 * n} ÷ 2 = ${n}. Çokgen ${COKGEN_AD[n].toLocaleLowerCase('tr-TR')}dir.`);
      },
      function ikizkenarAci() {   // MEB: ikizkenar üçgende açılar, iç açılar toplamı 180°
        const tepe = r(2, 16) * 10, taban = (180 - tepe) / 2;
        if (Math.random() < .5) return sayi(`ikizkenarAci-t-${taban}`, `Bir ikizkenar üçgende eşit kenarlara bakan açılardan biri <b>${taban}°</b>’dir. Üçgenin üçüncü açısı kaç derecedir?`, tepe, `Eşit kenarlara bakan açılar eşittir: ${taban}° + ${taban}° = ${2 * taban}°. Üçüncü açı: 180° − ${2 * taban}° = ${tepe}°.`, { birim: '°' });
        return sayi(`ikizkenarAci-${tepe}`, `Bir ikizkenar üçgende eşit kenarların arasındaki açı <b>${tepe}°</b>’dir. Eşit kenarlara bakan açılardan biri kaç derecedir?`, taban, `Kalan iki açı: 180° − ${tepe}° = ${180 - tepe}°. Bu iki açı eşittir: ${180 - tepe}° ÷ 2 = ${taban}°.`, { birim: '°' });
      }
    ],
    zor: [
      function ucgenCesidi() {
        const [a, b] = karistir(sec(UCGEN_ACI)), c = 180 - a - b, ad = (x, y, z) => `${aciAdi(Math.max(x, y, z))} ${cesit(x, y, z).split(' ')[0].toLocaleLowerCase('tr-TR')}`;
        const hepsi = ['Dar açılı ikizkenar', 'Dar açılı çeşitkenar', 'Dar açılı eşkenar', 'Dik açılı ikizkenar', 'Dik açılı çeşitkenar', 'Geniş açılı ikizkenar', 'Geniş açılı çeşitkenar'], d = ad(a, b, c);
        return sik(`ucgenCesidi-${Math.min(a, b)}-${Math.max(a, b)}`, `İki iç açısı <b>${a}°</b> ve <b>${b}°</b> olan üçgen, açılarına ve kenarlarına göre hangisidir?`, d, secN(hepsi.filter(x => x !== d), 3), `Üçüncü açı: 180° − ${a + b}° = ${c}°. Açılar ${a}°, ${b}°, ${c}°: ${d.toLocaleLowerCase('tr-TR')} üçgen.`);
      },
      function kosegenToplam() {
        const n = r(4, 6), t = n * (n - 3) / 2;
        return sayi(`kosegenToplam-${n}`, `Kenar ve köşe sayılarının toplamı <b>${2 * n}</b> olan çokgenin <u>toplam</u> kaç köşegeni vardır?`, t, `${2 * n} ÷ 2 = ${n}: ${COKGEN_AD[n].toLocaleLowerCase('tr-TR')}. Her köşeden ${n - 3} köşegen çıkar, her biri iki kez sayılır: ${n} × ${n - 3} ÷ 2 = ${t}.`);
      },
      function cokgenGerekce() {
        const [iddia, d, y] = sec(GEREKCE), ad = sec(AD);
        return sik(`cokgenGerekce-${iddia}`, `${ad}, “${iddia}” diyor. Bu sözün neden yanlış olduğunu hangisi açıklar?`, d, y, d);
      }
    ]
  };

  /* ================= 2. ÇEMBERDEN ÜÇGENE ================= */
  const kesisir = (a, b, d) => d > Math.abs(a - b) && d < a + b;
  // üçgen çeşidi eşit olasılıkla: [1. yarıçap, 2. yarıçap, merkezler arası]
  function cemberUclu(enAz, enCok, tur = r(0, 2)) {
    for (;;) {
      const a = r(enAz, enCok), b = r(enAz, enCok), d = r(enAz, enCok + 3);
      if (kesisir(a, b, d) && cesit(a, b, d) === CESIT[tur]) return [a, b, d];
    }
  }
  const CEMBER_CIFT = [2, 3].flatMap(a => [2, 3].flatMap(b => [2, 3, 4].map(d => [a, b, d]))).filter(x => kesisir(...x));
  const CEMBER_ON = 'İki noktada kesişen iki çemberin merkezleri ile kesişim noktalarından biri birleştirilip üçgen çiziliyor. ';
  const CEMBER_DOGRU = [
    ['Yarıçapları farklı iki çemberle ikizkenar üçgen elde edilebilir.', 'Merkezler arası uzaklık yarıçaplardan birine eşitse üçgen ikizkenar olur (3 cm, 6 cm, 6 cm).'],
    ['Yarıçapları farklı iki çemberle eşkenar üçgen elde edilemez.', 'Üçgenin iki kenarı yarıçaplardır; yarıçaplar farklıysa üç kenar eşit olamaz.'],
    ['Birbirinin merkezinden geçen iki eş çemberle eşkenar üçgen elde edilir.', 'Üç kenar da yarıçapa eşittir.'],
    ['Eşkenar üçgen, pergel ve ölçüsüz cetvelle inşa edilebilir.', 'Birbirinin merkezinden geçen iki eş çember yeterlidir; ölçmeye gerek yoktur.']
  ];
  const CEMBER_YANLIS = [
    ['Yarıçapları eşit olan her çember çiftiyle eşkenar üçgen elde edilir.', 'Merkezler arası uzaklık da yarıçapa eşit olmalıdır; değilse üçgen ikizkenar olur.'],
    ['Eşkenar üçgen inşa etmek için ölçülü cetvel gereklidir.', 'Pergel ve ölçüsüz cetvel yeterlidir.'],
    ['Yarıçapları eşit iki çemberle çeşitkenar üçgen elde edilebilir.', 'İki kenar yarıçaptır ve eşittir; üçgen çeşitkenar olamaz.'],
    ['Yarıçapları farklı iki çemberle her zaman çeşitkenar üçgen elde edilir.', 'Merkezler arası uzaklık yarıçaplardan birine eşitse üçgen ikizkenar olur.']
  ];
  const SAHNE = [
    ['Parktaki A ve B fıskiyeleri', 'uzağa su atıyor. Suladıkları bölgelerin sınırlarının kesiştiği K noktasına fidan dikiliyor.', 'Fıskiyelerin', 'm', [6, 12]],
    ['Dağdaki A ve B telsizleri', 'uzağa yayın yapıyor. Yayın sınırlarının kesiştiği K noktasına kamp kuruluyor.', 'Telsizlerin', 'km', [4, 10]],
    ['A ve B deniz fenerleri', 'uzağa ışık veriyor. Işık sınırlarının kesiştiği K noktasında bir tekne var.', 'Fenerlerin', 'km', [5, 12]]
  ];
  // ölçüleri üstüne yazılacak şekil: üçgen ne çok basık ne çok dar
  function sekilUclu(enAz, enCok, tur) { for (;;) { const u = cemberUclu(enAz, enCok, tur), [a, b, d] = u; if (d >= .7 * Math.max(a, b) && d <= .82 * (a + b) && Math.min(a, b) >= .55 * Math.max(a, b)) return u; } }
  const CEMBER_NEDEN = [   // [verilen bilgi, sonuç, neden, çizilebilecek [yarıçap, yarıçap, uzaklık]]
    ['A ve B merkezli çemberler <u>eştir</u>.', 'İkizkenardır: |AK| = |BK|', '|AK| ve |BK| eş çemberlerin yarıçaplarıdır.', [[5, 5, 7], [5, 5, 8], [4, 4, 6], [6, 6, 8]]],
    ['A merkezli çember <u>B noktasından</u> geçiyor.', 'İkizkenardır: |AB| = |AK|', '|AB| ve |AK|, A merkezli çemberin yarıçaplarıdır.', [[5, 3, 5], [6, 4, 6], [4, 6, 4], [7, 5, 7]]],
    ['B merkezli çember <u>A noktasından</u> geçiyor.', 'İkizkenardır: |AB| = |BK|', '|AB| ve |BK|, B merkezli çemberin yarıçaplarıdır.', [[3, 5, 5], [4, 6, 6], [6, 4, 4], [5, 7, 7]]],
    ['A ve B merkezli eş çemberler <u>birbirinin merkezinden</u> geçiyor.', 'Eşkenardır: |AB| = |AK| = |BK|', 'Üç kenar da eş çemberlerin yarıçapıdır.', [[5, 5, 5]]]
  ];
  const cember = {
    orta: [
      function cemberTablo() {
        const [a, b, d] = cemberUclu(3, 10);
        return cesitSik(`cemberTablo-${a}-${b}-${d}`, 'İki noktada kesişen çemberlerin merkezleri ile bir kesişim noktası birleştiriliyor. Oluşan üçgen kenarlarına göre hangisidir?', a, b, d, cesitNeden(a, b, d, 'cm'), { sekil: tablo(['1. yarıçap', '2. yarıçap', 'Merkezler arası'], [[a, b, d].map(x => x + ' cm')]) });
      },
      function cemberKareli() {
        const [a, b, d] = cemberUclu(2, 3);
        return cesitSik(`cemberKareli-${a}-${b}-${d}`, 'Birim kareli zemindeki <b>ABK</b> üçgeni kenarlarına göre hangisidir?', a, b, d, 'Kareleri say: |AK| ve |BK| yarıçaptır. ' + cesitNeden(a, b, d, 'br'), { sekil: cemberler([[0, a], [d, b]], [[0, 1]], { kareli: true }) });
      },
      function cemberKenar() {   // kenarın yarıçap olduğunu şekilden çıkarır
        const es = Math.random() < .5, n = r(4, 12), [a, b, d] = es ? [n, n, Math.round(1.4 * n)] : sekilUclu(4, 12, 2), k = es || Math.random() < .5 ? 'BK' : 'AK', c = k === 'AK' ? a : b;
        return sayi(`cemberKenar-${a}-${b}-${d}-${k}`, es ? '<u>Eş</u> çemberlerin merkezleri A ve B’dir. Şekle göre <b>|BK|</b> kaç santimetredir?' : `A ve B merkezli çemberler K noktasında kesişiyor. Şekle göre <b>|${k}|</b> kaç santimetredir?`, c,
          es ? `Eş çemberlerin yarıçapları eşittir: |BK| = |AD| = ${a} cm.` : `Aynı çemberin yarıçapları eşittir: |${k}| = |${k === 'AK' ? 'AD' : 'BE'}| = ${c} cm.`, { birim: 'cm', sekil: cemberler([[0, a], [d, b]], [[0, 1]], { yaricap: [a + ' cm', es ? '' : b + ' cm'] }) });
      },
      function cemberIfade() { return ifadeSorusu(CEMBER_ON, CEMBER_DOGRU, CEMBER_YANLIS, 'cemberIfade'); },
      function cemberSahne() {
        const [kim, ne, ara, br, sinir] = sec(SAHNE), [a, b, d] = sekilUclu(...sinir, r(0, 2));
        return cesitSik(`cemberSahne-${br}-${a}-${b}-${d}`, `${kim} sırasıyla <b>${a} ${br}</b> ve <b>${b} ${br}</b> ${ne} ${ara} arası şekilde yazılı. ABK üçgeni kenarlarına göre hangisidir?`, a, b, d, cesitNeden(a, b, d, br), { sekil: cemberler([[0, a], [d, b]], [[0, 1]], { olcu: `${d} ${br}` }) });
      }
    ],
    zor: [
      function cemberCap() {   // bir kenar çaptan, ikisi şekilden
        const [a, b, d] = sekilUclu(4, 10, r(0, 2)), i = r(0, 1), y = [a, b][i], kenar = [a + ' cm', b + ' cm']; kenar[i] = '';
        return cesitSik(`cemberCap-${a}-${b}-${d}-${i}`, `${'AB'[i]} merkezli çemberin <u>çapı</u> <b>${2 * y} cm</b>’dir. Diğer ölçüler şekilde yazılı. ABK üçgeni kenarlarına göre hangisidir?`, a, b, d, `Yarıçap, çapın yarısıdır: |${'AB'[i]}K| = ${y} cm. ${cesitNeden(a, b, d, 'cm')}`, { sekil: cemberler([[0, a], [d, b]], [[0, 1]], { olcu: d + ' cm', kenar }) });
      },
      function cemberSec() {   // şekle bakıp kare sayarak çözülür
        const esit = Math.random() < .5, hedef = CESIT[esit ? 0 : 2], c = sec(CEMBER_CIFT.filter(x => cesit(...x) === hedef));
        let y; do y = secN(CEMBER_CIFT.filter(x => cesit(...x) !== hedef), 3); while (!y.some(([a, b]) => (a === b) === esit));   // çeldirici: yarıçap ilişkisi aynı, üçgen farklı
        const k = karistir([c, ...y]), h = 'ABCD'[k.indexOf(c)];
        return { ...sik(`cemberSec-${k.map(x => x.join('')).join('-')}-${esit}`, `Her çember çiftinin merkezleri ile bir kesişim noktası birleştirilirse hangisinde <u>${hedef.toLocaleLowerCase('tr-TR')}</u> oluşur?`, h, [], `Kareleri say: iki kenar yarıçap, üçüncü kenar merkezler arası uzaklıktır. ${h}: ${cesitNeden(...c, 'br')}`, { sekil: kareliCemberler(k) }), siklar: ['A', 'B', 'C', 'D'] };
      },
      function ikizkenarUzaklik() {
        const a = r(4, 9), b = a + r(2, 3), d = sec([a, b]), y = [];
        for (let x = b - a + 1; x < a + b; x++) if (x !== a && x !== b) y.push(x);
        return sik(`ikizkenarUzaklik-${a}-${b}-${d}`, `Yarıçapları <b>${a} cm</b> ve <b>${b} cm</b> olan iki çember kesişiyor. Merkezler ile bir kesişim noktasının oluşturduğu üçgenin <u>ikizkenar</u> olması için merkezler arası uzaklık hangisi olabilir?`, `${d} cm`, secN(y, 3).map(x => `${x} cm`), `İki kenar ${a} cm ve ${b} cm. İkizkenar olması için üçüncü kenar bunlardan birine eşit olmalı: ${d} cm.`);
      },
      function cemberAdim() {
        const ad = sec(AD), [A, B, C] = sec([['A', 'B', 'C'], ['K', 'L', 'M'], ['D', 'E', 'F'], ['P', 'R', 'S']]);
        return sira(`cemberAdim-${A}`, `${ad}, pergel ve ölçüsüz cetvelle [${A}${B}] üzerine <u>eşkenar üçgen</u> inşa edecek. ${A} merkezli çemberle başladığına göre adımları sıraya koy.`,
          [`${A} merkezli, ${B}’den geçen çemberi çiz.`, `${B} merkezli, ${A}’${A === 'A' ? 'dan' : 'den'} geçen çemberi çiz.`, `Çemberlerin bir kesişim noktasına ${C} adını ver.`, `${A}, ${B} ve ${C} noktalarını birleştir.`],
          `Önce iki çember, sonra kesişim noktası ${C}, en son kenarlar. Üç kenar da yarıçapa eşittir.`);
      },
      function ucCember() {
        for (;;) {
          const [a, b, d] = cemberUclu(2, 3), c = r(2, 3), e = r(2, 4);
          if (!kesisir(b, c, e) || d + e > 8) continue;
          const ilk = Math.random() < .5, [x, y, z] = ilk ? [a, b, d] : [b, c, e], ad = ilk ? 'ABK' : 'BCL';
          return cesitSik(`ucCember-${a}-${b}-${c}-${d}-${e}-${ad}`, `A, B ve C merkezli çemberler birim kareli zemine çizilmiştir. <b>${ad}</b> üçgeni kenarlarına göre hangisidir?`, x, y, z, cesitNeden(x, y, z, 'br'), { sekil: cemberler([[0, a], [d, b], [d + e, c]], [[0, 1], [1, 2]], { kareli: true }) });
        }
      },
      function cemberNeden() {   // ölçü yok: hangi kenarların yarıçap olduğundan çeşidi bulur
        const [bilgi, cevap, neden, olculer] = sec(CEMBER_NEDEN), [a, b, d] = sec(olculer);
        return { ...sik(`cemberNeden-${a}-${b}-${d}`, `${bilgi} ABK üçgeni için hangisi doğrudur?`, cevap, [], neden, { sekil: cemberler([[0, a], [d, b]], [[0, 1]]) }), siklar: CEMBER_NEDEN.map(x => x[1]) };
      }
    ]
  };

  /* ================= 3. ÇOK BASAMAKLI SAYILAR ================= */
  // Yazılıda takılınan yer araya giren sıfırlardır: gruplar bilerek sıfırlı seçilir.
  const sifirliGrup = () => sec([() => r(1, 9), () => r(1, 9) * 10, () => r(1, 9) * 100, () => r(11, 98), () => r(1, 9) * 100 + r(1, 9), () => r(1, 9) * 100 + r(1, 9) * 10])();
  const grupBoz = g => { const b = String(g).padStart(3, '0').split(''), s = new Set(); [[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].forEach(d => { const v = +d.map(i => b[i]).join(''); if (v !== g && v > 0) s.add(v); }); return [...s]; };
  const cozumle = n => String(n).split('').map((d, i, a) => [+d, 10 ** (a.length - 1 - i)]).filter(x => x[0]);
  const carpimli = n => cozumle(n).map(([d, b]) => `(${d} × ${Y(b)})`).join(' + ');
  const LIK = { 1: 'birlik', 10: 'onluk', 100: 'yüzlük', 1000: 'binlik', 1e4: 'on binlik', 1e5: 'yüz binlik', 1e6: 'milyonluk', 1e7: 'on milyonluk', 1e8: 'yüz milyonluk', 1e9: 'milyarlık', 1e10: 'on milyarlık' };
  const seyrekSayi = (enCok, adet) => secN([...Array(enCok).keys()], adet - 1).concat(enCok).reduce((t, b) => t + r(1, 9) * 10 ** b, 0);   // en büyük basamağı 10^enCok
  const BOLUK_IPUCU = [
    ['üç basamaklı en büyük çift sayı', 998], ['üç basamaklı en büyük sayı', 999], ['üç basamaklı en küçük sayı', 100], ['rakamları farklı üç basamaklı en küçük sayı', 102],
    ['rakamları farklı üç basamaklı en büyük sayı', 987], ['iki basamaklı en küçük sayı', 10], ['iki basamaklı en büyük sayı', 99], ['iki basamaklı en büyük çift sayı', 98],
    ['rakamları farklı iki basamaklı en büyük sayı', 98], ['bir basamaklı en büyük sayı', 9], ['üç basamaklı en küçük tek sayı', 101], ['iki basamaklı en küçük tek sayı', 11]
  ];
  function kartSayisi(rakam, istek) {   // rakam: farklı rakamlar; istek: 'enBuyuk' | 'enKucuk' | 'enBuyukTek' | 'enKucukCift' | {birler} | {altinda}
    const art = [...rakam].sort((a, b) => a - b), aza = [...art].reverse(), sayiYap = a => +a.join('');
    const kucuk = (d, son = []) => { const q = [...d]; const i = q.findIndex(x => x > 0); q.unshift(q.splice(i, 1)[0]); return sayiYap([...q, ...son]); };
    if (istek === 'enBuyuk') return sayiYap(aza);
    if (istek === 'enKucuk') return kucuk(art);
    if (istek === 'enBuyukTek') { const t = art.find(x => x % 2); return sayiYap([...aza.filter(x => x !== t), t]); }
    if (istek === 'enKucukCift') return Math.min(...art.filter(x => x % 2 === 0).map(c => kucuk(art.filter(x => x !== c), [c])));
    if (istek.birler !== undefined) return kucuk(art.filter(x => x !== istek.birler), [istek.birler]);
    const ilk = aza.find(x => x < istek.altinda); return sayiYap([ilk, ...aza.filter(x => x !== ilk)]);
  }
  const sayilar = {
    orta: [
      function okunusSec() {
        const g = [r(0, 1) ? r(1, 9) : r(11, 99), sifirliGrup(), sifirliGrup()], n = birlestir(0, ...g), y = new Set();
        while (y.size < 3) { const q = [...g], i = r(1, 2); q[i] = sec(grupBoz(q[i]).concat(sifirliGrup())); const v = birlestir(0, ...q); if (v !== n) y.add(v); }
        return sik(`okunusSec-${n}`, `<b class="sayi">${Y(n)}</b> sayısının okunuşu hangisidir?`, okunus(n), [...y].map(okunus), `Bölüklere ayır: ${g[0]} milyon, ${g[1]} bin, ${g[2]}. Okunuşu: ${okunus(n)}.`);
      },
      function sayiYaz() {
        const n = birlestir(0, r(0, 1) ? r(1, 9) : r(11, 300), sifirliGrup(), sifirliGrup());
        return sayi(`sayiYaz-${n}`, `“<b>${okunus(n)}</b>” sayısını rakamla yaz.`, n, `Milyonlardan sonra her bölük 3 basamaktır; eksik yerlere 0 yazılır: ${Y(n)}.`);
      },
      function karsilastir() {
        const s = new Set(); let dogru;
        const cift = () => { const a = birlestir(0, r(1, 99), r(100, 999), r(0, 9) * 100), g = bolukler(a), i = r(2, 3); g[i] = sec(grupBoz(g[i]).concat(sifirliGrup())); return sec([[a, birlestir(...g)], [birlestir(...g), a], [r(91, 99) * 1e5 + r(1, 9) * 1e3, r(10, 12) * 1e6 + r(1, 9) * 1e3]]); };
        while (s.size < 4) { const [a, b] = cift(); if (a === b) continue; const d = a > b ? '>' : '<', t = s.size === 0; const m = `${Y(a)} ${t ? d : d === '>' ? '<' : '>'} ${Y(b)}`; if (t) dogru = m; s.add(m); }
        return sik(`karsilastir-${dogru}`, 'Aşağıdaki karşılaştırmalardan hangisi <u>doğrudur</u>?', dogru, [...s].filter(x => x !== dogru), `Önce basamak sayısına, sonra soldan başlayarak bölüklere bak: ${dogru}.`);
      },
      function basamakAdi() {
        const n = birlestir(sec([0, 0, r(1, 9)]), r(100, 999), r(100, 999), r(100, 999)), s = String(n), b = r(3, s.length - 1), i = s.length - 1 - b;
        const alti = [...s].map((c, j) => (j === i ? `<u>${c}</u>` : c) + ((s.length - 1 - j) % 3 === 0 && j < s.length - 1 ? '\u00a0' : '')).join('');
        return sik(`basamakAdi-${n}-${b}`, `<b class="sayi">${alti}</b><br>Altı çizili rakam hangi basamaktadır?`, BASAMAK[b], secN([b - 3, b - 2, b - 1, b + 1, b + 2, b + 3].filter(x => x >= 0 && x < 12), 3).map(x => BASAMAK[x]), `Sağdan say: ${s[i]} rakamı ${BASAMAK[b]} basamağındadır.`);
      },
      function basamakDegeri() {
        const n = birlestir(0, r(100, 999), r(100, 999), r(100, 999)), s = String(n), uygun = [3, 4, 5, 6, 7, 8].filter(b => s[8 - b] !== '0'), b = sec(uygun), i = 8 - b, d = +s[i];
        const alti = [...s].map((c, j) => (j === i ? `<u>${c}</u>` : c) + (j === 2 || j === 5 ? '\u00a0' : '')).join('');
        return sayi(`basamakDegeri-${n}-${b}`, `<b class="sayi">${alti}</b><br>Altı çizili rakamın <u>basamak değeri</u> kaçtır?`, d * 10 ** b, `${d} rakamı ${BASAMAK[b]} basamağında: ${d} × ${Y(10 ** b)} = ${Y(d * 10 ** b)}.`);
      },
      function abakusOku() {
        const n = birlestir(0, sec([r(1, 9), r(1, 9) * 10, r(1, 5) * 100 + r(1, 5)]), r(1, 6) * 100 + r(0, 6) * 10 + r(0, 6), r(0, 6) * 100 + r(1, 6) * 10 + r(0, 6));
        return sayi(`abakusOku-${n}`, 'Abaküste gösterilen sayıyı rakamla yaz.', n, `Boş çubuk 0 demektir: ${Y(n)}.`, { sekil: abakus(n) });
      },
      function likToplam() {
        const n = seyrekSayi(r(6, 7), 4);
        return sayi(`likToplam-${n}`, `<b>${cozumle(n).map(([d, b]) => `${d} ${LIK[b]}`).join(' + ')}</b><br>Çözümlenmiş hâli verilen sayıyı yaz.`, n, `Olmayan basamaklara 0 yaz: ${Y(n)}.`);
      },
      function buyuktenKucuge() {
        const b = r(11, 98), k = secN([r(400, 409), r(410, 449), r(450, 499), r(40, 49), r(4, 9)], 3), a = k.map(x => birlestir(0, b, x, r(0, 9) * 100 + r(1, 9) * 10)).concat(birlestir(0, sec([b - 1, b + 1, 9]), r(900, 999), r(100, 999))).sort((x, y) => y - x);
        return sira(`buyuktenKucuge-${a.join('-')}`, 'Sayıları <u>büyükten küçüğe</u> doğru sırala.', a.map(Y), `Önce milyonlar, sonra binler bölüğünü karşılaştır: ${a.map(Y).join(' > ')}.`);
      }
    ],
    zor: [
      function milyarYaz() {
        const n = birlestir(r(1, 99), sec([0, sifirliGrup()]), sifirliGrup(), sec([0, sifirliGrup()]));
        return sayi(`milyarYaz-${n}`, `“<b>${okunus(n)}</b>” sayısını rakamla yaz.`, n, `Okunmayan bölüğe 000 yazılır: ${Y(n)}.`);
      },
      function bolukTablo() {
        const g = [r(1, 99), sifirliGrup(), sifirliGrup(), sifirliGrup()], bos = r(1, 2); g[bos] = 0; const n = birlestir(...g);
        return sayi(`bolukTablo-${n}`, 'Bölüklerindeki sayılar verilen doğal sayıyı yaz.', n, `Boş bölüğe 000, eksik basamaklara 0 yaz: ${Y(n)}.`, { sekil: tablo(['Milyarlar', 'Milyonlar', 'Binler', 'Birler'], [g.map(x => x || 'yok')]) });
      },
      function ayniRakam() {
        const d = r(2, 8), [a, b] = secN([1, 2, 3, 4, 5, 6, 7, 8], 2).sort((x, y) => y - x), h = Array.from({ length: 9 }, (_, i) => 8 - i === a || 8 - i === b ? d : (() => { let x; do x = r(i ? 0 : 1, 9); while (x === d); return x; })()), n = +h.join('');
        return sayi(`ayniRakam-${n}-${d}`, `<b class="sayi">${Y(n)}</b><br>Bu sayıdaki <b>${d}</b> rakamlarının basamak değerleri toplamı kaçtır?`, d * 10 ** a + d * 10 ** b, `${Y(d * 10 ** a)} + ${Y(d * 10 ** b)} = ${Y(d * 10 ** a + d * 10 ** b)}.`);
      },
      function cozumlemeSec() {
        const n = seyrekSayi(r(6, 8), 3), c = cozumle(n), y = new Set();
        while (y.size < 3) { const q = c.map(x => [...x]), i = r(0, 2); q[i][1] *= sec([10, .1, 100, .01]); const v = q.reduce((t, [d, b]) => t + d * b, 0); if (q[i][1] >= 1 && v !== n && new Set(q.map(x => x[1])).size === 3) y.add(carpimli(Math.round(v))); }
        return sik(`cozumlemeSec-${n}`, `<b class="sayi">${Y(n)}</b> sayısının çözümlenmiş hâli hangisidir?`, carpimli(n), [...y], `${c.map(([d, b]) => `${d} rakamı ${BASAMAK[Math.round(Math.log10(b))]}`).join(', ')} basamağındadır.`);
      },
      function carpimToplam() {
        const n = seyrekSayi(r(8, 9), 4);
        return sayi(`carpimToplam-${n}`, `<b>${carpimli(n)}</b><br>Çözümlenmiş hâli verilen sayıyı yaz.`, n, `Olmayan basamaklara 0 yaz: ${Y(n)}.`);
      },
      function kartlar() {
        let k; do k = secN([1, 2, 3, 4, 5, 6, 7, 8, 9], 6).concat(0); while (!k.some(x => x % 2));
        const m = [...k].sort((a, b) => b - a), t = sec(k.filter(x => x > 0)), u = m[1];
        const [istek, metin, ipucu] = sec([['enBuyuk', 'en büyük', 'Büyük rakamdan küçüğe diz'], ['enKucuk', 'en küçük', 'Başa 0 gelmez; en küçük rakamı başa, 0’ı ikinci sıraya koy'], ['enBuyukTek', 'en büyük tek', 'Birler basamağına en küçük tek rakamı ayır, kalanı büyükten küçüğe diz'],
          ['enKucukCift', 'en küçük çift', 'Birler basamağında çift rakam olmalı; baştaki rakamları küçük tut'], [{ birler: t }, `birler basamağı ${t} olan en küçük`, `Sona ${t} koy, kalanları küçükten büyüğe diz (0 başa gelmez)`], [{ altinda: u }, `${Y(u * 1e6)} sayısından küçük en büyük`, `Milyonlar basamağına ${u} rakamından küçük en büyük rakamı, sonra kalanları büyükten küçüğe koy`]]);
        const c = kartSayisi(k, istek), kk = karistir(k);
        return sayi(`kartlar-${m.join('')}-${metin}`, `Kartlardaki rakamların her birini bir kez kullanarak yazılabilecek <b>${metin}</b> 7 basamaklı sayı kaçtır?`, c, `${ipucu}: ${Y(c)}.`, { sekil: `<div class="kartlar">${kk.map(x => `<span>${x}</span>`).join('')}</div>`, veri: { rakam: k, istek } });
      },
      function benKimim() {
        const a = sec(BOLUK_IPUCU), b = sec(BOLUK_IPUCU.filter(x => x[1] !== a[1])), c = sec(BOLUK_IPUCU.filter(x => x[1] !== a[1] && x[1] !== b[1])), n = birlestir(0, a[1], b[1], c[1]);
        return sayi(`benKimim-${n}-${a[0]}`, `<b>Ben kimim?</b><br>Milyonlar bölüğüm: ${a[0]}.<br>Binler bölüğüm: ${b[0]}.<br>Birler bölüğüm: ${c[0]}.`, n, `Milyonlar ${a[1]}, binler ${String(b[1]).padStart(3, '0')}, birler ${String(c[1]).padStart(3, '0')}: ${Y(n)}.`);
      },
      function bolukDegistir() {
        let g; do g = [r(100, 999), sifirliGrup(), r(100, 999)]; while (g[0] === g[2]);
        const n = birlestir(0, ...g), c = birlestir(0, g[2], g[1], g[0]);
        return sayi(`bolukDegistir-${n}`, `${sec(AD)}, <b class="sayi">${Y(n)}</b> sayısının milyonlar bölüğü ile birler bölüğünün yerini değiştiriyor. Yeni sayı kaçtır?`, c, `Binler bölüğü yerinde kalır: ${Y(c)}.`);
      },
      function abakusEkle() {
        const n = birlestir(0, r(1, 5) * 10, r(1, 5) * 100 + r(1, 5), r(1, 5) * 100 + r(1, 5)), a = r(1, 4), b = r(1, 4), c = n + a * 1e6 + b * 10;
        return sayi(`abakusEkle-${n}-${a}-${b}`, `Abaküsün <b>milyonlar</b> basamağına ${a}, <b>onlar</b> basamağına ${b} boncuk eklenirse hangi sayı oluşur?`, c, `Abaküste ${Y(n)} var. Milyonlar ${a}, onlar ${b} artar: ${Y(c)}.`, { sekil: abakus(n) });
      },
      function kosulluSayi() {   // MEB: rakamlar birer kez, bölükler verilmiş, en büyük / en küçük sayı
        const r7 = secN([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 7), m = sec(r7.filter(x => x)), kalan = r7.filter(x => x !== m), bin = secN(kalan, 3), bir = kalan.filter(x => !bin.includes(x)), buyuk = Math.random() < .5;
        const n = +(`${m}${bin.join('')}` + [...bir].sort((a, b) => buyuk ? b - a : a - b).join(''));
        return sayi(`kosulluSayi-${[...r7].sort().join('')}-${m}-${bin.join('')}-${buyuk}`, `<b>${[...r7].sort((a, b) => a - b).join(', ')}</b> rakamlarının her biri birer kez kullanılarak yedi basamaklı bir sayı yazılacak. Sayının milyonlar bölüğünde <b>${m}</b>, binler bölüğünde <b>${bin.join('')}</b> olacak. Yazılabilecek <u>en ${buyuk ? 'büyük' : 'küçük'}</u> sayı kaçtır?`, n,
          `Milyonlar bölüğünde ${m}, binler bölüğünde ${bin.join('')} var. Kalan ${bir.join(', ')} rakamları birler bölüğüne ${buyuk ? 'büyükten küçüğe' : 'küçükten büyüğe'} yazılır: ${Y(n)} (${okunus(n)}).`);
      }
    ]
  };

  /* ================= 4. DOĞAL SAYI PROBLEMLERİ ================= */
  const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const saat = dk => `${String(Math.floor(dk / 60) % 24).padStart(2, '0')}.${String(dk % 60).padStart(2, '0')}`;
  const TL = n => `${Y(n)} TL`;
  function otobus() {
    const k = sec([20, 25, 30, 40, 50]), tam = r(3, 6), kalan = r(1, k / 5 - 1) * 5, kisi = tam * k + kalan, ogretmen = 10;
    return { k, tam, kalan, kisi, ogretmen, metin: `Bir okulun <b>${kisi - ogretmen}</b> öğrencisi ve <b>${ogretmen}</b> öğretmeni, <b>${k}</b> kişilik otobüslerle geziye gidecek.` };
  }
  function pompalar(toplam) {
    for (;;) { const p = [1, 2, 3].map(() => r(2, 10) * 5), s = toplam - p[0] - p[1] - p[2]; const h = [...p, s]; if (s >= 10 && s <= 60 && new Set(h).size === 4) return h; }
  }
  const pompaTablo = p => tablo(['Pompa', 'A', 'B', 'C', 'D'], [['1 dakikada (L)', ...p]]);
  function dersler(n) {
    const bas = r(13, 17) * 60 + sec([0, 15, 30, 45]), d = secN([30, 35, 40, 45, 50], n), mola = sec([5, 10]), ders = d.reduce((a, b) => a + b, 0), topMola = mola * (n - 1), son = bas + ders + topMola;
    const ad = sec(AD), isim = secN(['Matematik', 'Türkçe', 'İngilizce', 'Fen Bilimleri'], n), liste = d.map((x, i) => `${x} dakika ${isim[i]}`);
    const y = [...new Set([son - topMola, son + mola, son - topMola + 60, son + 10, son - 15, son + 30])].filter(x => x !== son);
    return sik(`dersler-${bas}-${d}-${mola}`, `${ad}, saat <b>${saat(bas)}</b> olunca çalışmaya başlıyor. Sırasıyla ${liste.slice(0, -1).join(', ')} ve ${liste.at(-1)} çalışıyor. Dersler arasında <b>${mola}</b> dakika mola veriyor. Çalışması saat kaçta biter?`,
      saat(son), y.slice(0, 3).map(saat), `Ders: ${d.join(' + ')} = ${ders} dk. Mola: ${n - 1} × ${mola} = ${topMola} dk. Toplam ${ders + topMola} dk = ${Math.floor((ders + topMola) / 60)} saat ${(ders + topMola) % 60} dk. Bitiş: ${saat(son)}.`);
  }
  function urunler() {
    const u = secN([['Projeksiyon', 30, 60], ['Yazıcı', 15, 40], ['Tablet', 20, 50], ['Kamera', 20, 45], ['Hoparlör', 10, 25]], 3);
    return u.map(([ad, a, b]) => { const x = r(a, b) * 100; return [ad, x, x + sec([-3, -2, -1, 1, 2, 3]) * 100]; });
  }
  const urunTablo = u => tablo(['Ürün', 'A marka', 'B marka'], u.map(([ad, a, b]) => [ad, TL(a), TL(b)]));
  const problem = {
    orta: [
      function kutuluIslem() {
        const tur = r(0, 4), a = r(11, 79) * 100;
        if (tur === 0) { const t = Math.ceil((a + 500) / 1000) * 1000 + r(0, 3) * 1000; return sayi(`kutulu+${a}-${t}`, `<b class="sayi">□ + ${Y(a)} = ${Y(t)}</b><br>□ yerine hangi sayı gelmelidir?`, t - a, `□ = ${Y(t)} − ${Y(a)} = ${Y(t - a)}.`); }
        if (tur === 1) { const b = r(11, 59) * 100; return sayi(`kutulu-${a}-${b}`, `<b class="sayi">□ − ${Y(a)} = ${Y(b)}</b><br>□ yerine hangi sayı gelmelidir?`, a + b, `□ = ${Y(b)} + ${Y(a)} = ${Y(a + b)}.`); }
        if (tur === 2) { const t = Math.ceil((a + 500) / 1000) * 1000 + r(0, 2) * 1000; return sayi(`kutulu--${a}-${t}`, `<b class="sayi">${Y(t)} − □ = ${Y(a)}</b><br>□ yerine hangi sayı gelmelidir?`, t - a, `□ = ${Y(t)} − ${Y(a)} = ${Y(t - a)}.`); }
        if (tur === 3) { const k = sec([12, 15, 20, 25, 30]), c = r(4, 12); return sayi(`kutulux${k}-${c}`, `<b class="sayi">□ × ${k} = ${Y(k * c)}</b><br>□ yerine hangi sayı gelmelidir?`, c, `□ = ${Y(k * c)} ÷ ${k} = ${c}.`); }
        const c = r(3, 9) * 10, s = r(3, 9) * 10; return sayi(`kutulu/${c}-${s}`, `<b class="sayi">${Y(c * s)} ÷ □ = ${s}</b><br>□ yerine hangi sayı gelmelidir?`, c, `□ = ${Y(c * s)} ÷ ${s} = ${c}.`);
      },
      function dortSinif() {
        const a = r(11, 29) * 100, b = r(4, 5) * 1000 - a, c = r(10, 25) * 100, t = Math.ceil((a + b + c) / 1000) * 1000 + r(1, 3) * 1000, s = a + b + c;
        return sayi(`dortSinif-${a}-${b}-${c}-${t}`, `Dört sınıf yardım kampanyası için para topluyor. İlk üç sınıf <b>${TL(a)}</b>, <b>${TL(b)}</b> ve <b>${TL(c)}</b> topladı. Dört sınıfın toplamı <b>${TL(t)}</b>’yi geçmediğine göre dördüncü sınıf en fazla kaç TL toplamıştır?`, t - s, `İlk üç sınıf: ${Y(a)} + ${Y(b)} + ${Y(c)} = ${Y(s)}. ${Y(t)} − ${Y(s)} = ${TL(t - s)}.`, { birim: 'TL' });
      },
      function otobusSay() {
        const o = otobus();
        return sayi(`otobusSay-${o.kisi}-${o.k}`, `${o.metin} En az kaç otobüs gerekir?`, o.tam + 1, `Toplam ${o.kisi} kişi. ${o.tam} otobüs ${o.tam * o.k} kişi alır, ${o.kalan} kişi kalır: 1 otobüs daha, ${o.tam + 1} otobüs.`, { birim: 'otobüs' });
      },
      function enHizliPompa() {
        const p = pompalar(sec([100, 120, 130, 150])), e = Math.max(...p), t = sec([4, 6, 8, 10, 20]);
        return sayi(`enHizliPompa-${p}-${t}`, `Tabloda dört pompanın 1 dakikada boşalttığı su verilmiştir. <u>En hızlı</u> pompa <b>${Y(e * t)} L</b> suyu tek başına kaç dakikada boşaltır?`, t, `En hızlı pompa 1 dakikada ${e} L boşaltır: ${Y(e * t)} ÷ ${e} = ${t} dakika.`, { birim: 'dk', sekil: pompaTablo(p) });
      },
      function ikiDers() { return dersler(2); },
      function enUygun() {
        const u = urunler(), m = u.map(x => Math.min(x[1], x[2])), t = m[0] + m[1] + m[2];
        return sayi(`enUygun-${u}`, 'Okul her üründen bir tane alacak. Her üründe <u>ucuz</u> olan markayı seçerse toplam kaç TL öder?', t, `Ucuz olanlar: ${m.map(Y).join(' + ')} = ${TL(t)}.`, { birim: 'TL', sekil: urunTablo(u) });
      },
      function taksit() {
        const m = sec([200, 250, 300, 400, 500]), q = r(4, 9), k = r(1, m / 50 - 1) * 50, d = m * q + k;
        return sayi(`taksit-${d}-${m}`, `Bir aile <b>${TL(d)}</b> borcunu ayda en fazla <b>${TL(m)}</b> ödeyerek bitirecek. Borç en kısa sürede kaç ayda biter?`, q + 1, `${q} ayda ${TL(m * q)} ödenir, ${TL(k)} kalır. 1 ay daha gerekir: ${q + 1} ay.`, { birim: 'ay' });
      },
      function agacKurtar() {   // MEB: geri dönüşüm, haftalık atık kâğıt
        const k = sec([12, 15, 16, 18, 20, 24, 25]), m = r(3, 12), h = r(4, 12), w = k * m, a = r(Math.ceil(w * .3), Math.floor(w * .45)), b = w - a;
        return sayi(`agacKurtar-${a}-${b}-${k}-${h}`, `Geri dönüşüm kampanyasında sınıflardan biri her hafta <b>${a} kg</b>, öteki <b>${b} kg</b> atık kâğıt topluyor. Her <b>${k} kg</b> atık kâğıt, bir ağacın kesilmesini önlüyor. İki sınıf <b>${h} haftada</b> kaç ağacın kesilmesini önler?`, m * h,
          `Bir haftada ${a} + ${b} = ${w} kg. ${h} haftada ${w} × ${h} = ${Y(w * h)} kg. ${Y(w * h)} ÷ ${k} = ${m * h} ağaç.`, { birim: 'ağaç' });
      },
      function albumSayfa() {   // MEB: bölüm ve kalanı yorumlama
        const p = r(6, 12), q = r(12, 60), k = r(1, p - 1), F = p * q + k, tur = r(0, 2), ad = sec(AD);
        const [soru, c, son] = [['Albümün kaç sayfası <u>tamamen dolar</u>?', q, `Tamamen dolan ${q} sayfa.`], ['Fotoğraf konan <u>son sayfada</u> kaç fotoğraf olur?', k, `Son sayfada ${k} fotoğraf olur.`], ['Fotoğraflar için <u>toplam</u> kaç sayfa kullanılır?', q + 1, `Kalan ${k} fotoğrafa 1 sayfa daha: ${q + 1} sayfa.`]][tur];
        return sayi(`albumSayfa-${F}-${p}-${tur}`, `${ad}, <b>${F}</b> fotoğrafı albüme yerleştiriyor. Albümün her sayfasına <b>${p}</b> fotoğraf sığıyor ve sayfalar sırayla dolduruluyor. ${soru}`, c, `${F} ÷ ${p} = ${q}, kalan ${k}. ${son}`);
      }
    ],
    zor: [
      function bosKoltuk() {
        const o = otobus(), b = o.tam + 1;
        return sayi(`bosKoltuk-${o.kisi}-${o.k}`, `${o.metin} En az sayıda otobüs kullanılırsa toplam kaç koltuk <u>boş</u> kalır?`, b * o.k - o.kisi, `${o.kisi} kişi için ${b} otobüs gerekir: ${b} × ${o.k} = ${b * o.k} koltuk. ${b * o.k} − ${o.kisi} = ${b * o.k - o.kisi} koltuk boş.`, { birim: 'koltuk' });
      },
      function butceEksik() {
        const u = urunler(), s = u.map(() => sec([1, 2])), t = u.reduce((x, y, i) => x + y[s[i]], 0), e = r(2, 9) * 100, b = t - e;
        return sayi(`butceEksik-${u}-${s}-${b}`, `Okulun <b>${TL(b)}</b> parası var. ${u.map((x, i) => `${'AB'[s[i] - 1]} marka ${x[0].toLocaleLowerCase('tr-TR')}`).join(', ').replace(/, ([^,]*)$/, ' ve $1')} almak için kaç TL <u>daha</u> gerekir?`, e, `Toplam: ${u.map((x, i) => Y(x[s[i]])).join(' + ')} = ${TL(t)}. ${Y(t)} − ${Y(b)} = ${TL(e)}.`, { birim: 'TL', sekil: urunTablo(u) });
      },
      function bitki() {
        const [p, q, s] = secN([10, 20, 30, 40, 50], 3).sort((a, b) => a - b), k = sec([5, 10]), n = r(5, 25), art = p > 10 ? sec([0, 10]) : 0, t = k * (p + q + s) + n * p + art, ad = secN(['Lavanta', 'Biberiye', 'Gül', 'Papatya', 'Menekşe'], 3);
        return sayi(`bitki-${p}-${q}-${s}-${k}-${t}`, `Okul <b>${TL(t)}</b> ile tablodaki bitkilerden alacak. Her çeşitten en az <b>${k}</b> tane alınacağına göre en fazla kaç bitki alınabilir?`, 3 * k + n, `Her çeşitten ${k}: ${k} × ${p + q + s} = ${TL(k * (p + q + s))}, ${3 * k} bitki. Kalan ${TL(n * p + art)} ile en ucuzundan (${p} TL) ${n} tane daha: ${3 * k + n} bitki.`, { birim: 'bitki', sekil: tablo(['Bitki', ...ad], [['1 tanesi', ...[p, q, s].map(TL)]]) });
      },
      function aralikAyi() {
        const m = sec([200, 300, 400, 500]), x = m + r(1, 9) * 100, ilk = Math.ceil(8 * m / 1000) * 1000 + r(0, 2) * 500, son = ilk + 3 * m + x, ad = sec(AD);
        return sayi(`aralikAyi-${m}-${ilk}-${son}`, `${ad}, bir yıl boyunca <u>her ay en az</u> <b>${TL(m)}</b> biriktirdi. İlk sekiz ayda toplam <b>${TL(ilk)}</b>, yıl sonunda toplam <b>${TL(son)}</b> parası oldu. Aralık ayında en fazla kaç TL biriktirmiş olabilir?`, x, `Son dört ay: ${Y(son)} − ${Y(ilk)} = ${TL(son - ilk)}. Eylül, ekim, kasım en az 3 × ${m} = ${TL(3 * m)}. Aralık en fazla ${TL(x)}.`, { birim: 'TL' });
      },
      function birliktePompa() {
        const s = sec([100, 120, 150]), p = pompalar(s), t = sec([5, 6, 10, 20, 30]);
        return sayi(`birliktePompa-${p}-${t}`, `Dört pompanın 1 dakikada boşalttığı su verilmiştir. Pompalar <u>birlikte</u> çalışırsa <b>${Y(s * t)} L</b> suyu kaç dakikada boşaltır?`, t, `1 dakikada: ${p.join(' + ')} = ${s} L. ${Y(s * t)} ÷ ${s} = ${t} dakika.`, { birim: 'dk', sekil: pompaTablo(p) });
      },
      function ucDers() { return dersler(3); },
      function dogumTarihi() {
        const g = r(1, 13), a = r(1, 12), y = r(2013, 2021), dg = r(2, 15), da = r(2, 11), t = a + da, by = 2026 - y - (t > 12 ? 1 : 0), bg = g + dg, ba = t > 12 ? t - 12 : t, ad = sec(AD), yaz = (gg, aa, yy) => `${gg} ${AY[aa - 1]} ${yy}`;
        const d = yaz(g, a, y);
        const yanlis = [yaz(g, a, y + 1), yaz(g, a, y - 1), yaz(g, a % 12 + 1, y), yaz(g + 2, a, y)];
        return sik(`dogumTarihi-${bg}-${ba}-${by}-${da}-${dg}`, `${ad}, <b>${yaz(bg, ba, 2026)}</b> tarihinde <b>${by} yaş ${da} ay ${dg} günlük</b> oluyor. ${ad} hangi tarihte doğmuştur? (1 ay = 30 gün)`, d, secN(yanlis, 3),
          `Gün: ${bg} − ${dg} = ${g}. Ay: ${t > 12 ? `${ba} aydan ${da} ay çıkmaz, 1 yıl boz: ${t} − ${da}` : `${ba} − ${da}`} = ${a}. Yıl: ${t > 12 ? 2025 : 2026} − ${by} = ${y}.`);
      },
      function depoSu() {   // MEB: depoya giren ve çıkan su
        const g = r(10, 30), e = r(8, 40) * 5, h = e + r(4, 30) * 5, har = g * (h - e), B = Math.ceil(har / 100) * 100 + r(2, 30) * 100, c = B - har;
        return sayi(`depoSu-${B}-${e}-${h}-${g}`, `Bir seranın su deposunda <b>${Y(B)} L</b> su var. Yağmur suyu toplayıcı depoya her gün <b>${e} L</b> su ekliyor, damla sulama sistemi depodan her gün <b>${h} L</b> su harcıyor. <b>${g} gün</b> sonra depoda kaç litre su kalır?`, c,
          `Eklenen: ${e} × ${g} = ${Y(e * g)} L. Harcanan: ${h} × ${g} = ${Y(h * g)} L. ${Y(B)} + ${Y(e * g)} − ${Y(h * g)} = ${Y(c)} L.`, { birim: 'L' });
      },
      function yaziciSure() {   // MEB: geçen süre, dakikaya çevirme, bölme
        const d = sec([12, 15, 16, 18, 20, 24, 25, 30, 35, 40]), n = r(4, 12), bas = r(8, 12) * 60 + r(0, 11) * 5, T = n * d, son = bas + T;
        return sayi(`yaziciSure-${bas}-${d}-${n}`, `Bir 3B yazıcı özdeş satranç piyonlarını birer birer basıyor. Bir piyonun basımı <b>${d} dakika</b> sürüyor. Yazıcı saat <b>${saat(bas)}</b> olunca çalışmaya başlıyor, aralıksız çalışıp saat <b>${saat(son)}</b> olunca işini bitiriyor. Kaç piyon basılmıştır?`, n,
          `Geçen süre: ${saat(son)} − ${saat(bas)} = ${Math.floor(T / 60)} saat${T % 60 ? ` ${T % 60} dakika` : ''} = ${T} dakika. ${T} ÷ ${d} = ${n} piyon.`, { birim: 'piyon' });
      }
    ]
  };

  /* ================= 5. DİKDÖRTGENİN ÇEVRESİ ================= */
  const dikdortgen = {
    orta: [
      function kenarBul() {
        if (Math.random() < .3) { const a = r(4, 25); return sayi(`kenarBul-kare-${a}`, 'Şekildeki <u>karenin</u> çevre uzunluğu verilmiştir. “?” ile gösterilen kenar kaç santimetredir?', a, `Karenin 4 kenarı eşittir: ${4 * a} ÷ 4 = ${a} cm.`, { birim: 'cm', sekil: dikdortgenSekil(`Ç = ${4 * a} cm`, '', '?', true) }); }
        const k = r(3, 15), u = k + r(2, 12);
        return sayi(`kenarBul-${k}-${u}`, 'Şekildeki dikdörtgenin çevre uzunluğu verilmiştir. “?” ile gösterilen kenar kaç santimetredir?', u, `Kısa + uzun kenar: ${2 * (k + u)} ÷ 2 = ${k + u} cm. ${k + u} − ${k} = ${u} cm.`, { birim: 'cm', sekil: dikdortgenSekil(`Ç = ${2 * (k + u)} cm`, `${k} cm`, '?') });
      },
      function kenarOlamaz() {
        const s = r(9, 20), c = secN(Array.from({ length: Math.floor(s / 2) }, (_, i) => i + 1), 3), yaz = (a, b) => `${a} cm ve ${b} cm`, k = r(2, Math.floor(s / 2)), y = sec([yaz(k, 2 * s - k), yaz(k, s - k + 1), yaz(k, s - k + 2)]);
        return sik(`kenarOlamaz-${s}-${y}`, `Çevre uzunluğu <b>${2 * s} cm</b> olan bir dikdörtgenin kenar uzunlukları hangisi <u>olamaz</u>?`, y, c.map(a => yaz(a, s - a)), `Kısa ve uzun kenarın toplamı çevrenin yarısıdır: ${2 * s} ÷ 2 = ${s} cm. ${y} toplamı ${s} etmez.`);
      },
      function cevreOlamaz() {
        const t = r(5, 24) * 2 + 1;
        return sik(`cevreOlamaz-${t}`, 'Kenar uzunlukları santimetre cinsinden <u>doğal sayı</u> olan bir dikdörtgenin çevre uzunluğu hangisi <u>olamaz</u>?', `${t} cm`, secN([t - 5, t - 3, t - 1, t + 1, t + 3, t + 5], 3).map(x => `${x} cm`), `Çevre, iki kenarın toplamının 2 katıdır; çift sayı olur. ${t} tek sayıdır.`);
      },
      function kareliSec() {
        const hepsi = []; for (let w = 1; w <= 7; w++) for (let h = 1; h <= 4; h++) hepsi.push([w, h]);
        const d = sec(hepsi.filter(([w, h]) => w + h >= 5 && w + h <= 9)), y = secN(hepsi.filter(([w, h]) => w + h !== d[0] + d[1] && Math.abs(w + h - d[0] - d[1]) <= 2), 3), k = karistir([d, ...y]), i = k.indexOf(d);
        return { ...sik(`kareliSec-${k}`, `Birim kareli zemindeki dikdörtgenlerden hangisinin çevre uzunluğu <b>${2 * (d[0] + d[1])} br</b>’dir?`, 'ABCD'[i], [], `Kısa + uzun kenar ${d[0] + d[1]} br olmalı. ${'ABCD'[i]}: ${d[0]} + ${d[1]} = ${d[0] + d[1]}.`, { sekil: kareliDikdortgenler(k) }), siklar: ['A', 'B', 'C', 'D'], veri: k };
      }
    ],
    zor: [
      function kacDikdortgen() {
        const s = r(7, 15), en = Math.random() < .5 ? 1 : r(2, 3), n = Math.floor(s / 2) - en + 1, l = Array.from({ length: n }, (_, i) => `${en + i} ve ${s - en - i}`);
        return sayi(`kacDikdortgen-${s}-${en}`, `Kenar uzunlukları santimetre cinsinden doğal sayı, çevre uzunluğu <b>${2 * s} cm</b>${en > 1 ? ` ve kısa kenarı en az <b>${en} cm</b>` : ''} olan kaç farklı dikdörtgen vardır? (Kare de bir dikdörtgendir.)`, n, `Kısa + uzun kenar: ${2 * s} ÷ 2 = ${s} cm. Kenarlar: ${l.join(', ')}. ${n} dikdörtgen.`);
      },
      function farkliKenar() {
        const k = r(4, 20), f = r(1, 6) * 2, s = 2 * k + f, u = Math.random() < .5;
        return sayi(`farkliKenar-${k}-${f}-${u}`, `Bir çiftçi, dikdörtgen bahçesinin etrafını bir sıra telle çevirmek için <b>${2 * s} m</b> tel kullandı. Uzun kenar kısa kenardan <b>${f} m</b> fazla olduğuna göre <u>${u ? 'uzun' : 'kısa'}</u> kenar kaç metredir?`, u ? k + f : k, `Kısa + uzun kenar: ${2 * s} ÷ 2 = ${s} m. ${s} − ${f} = ${2 * k}, ${2 * k} ÷ 2 = ${k} m kısa kenar${u ? `; uzun kenar ${k} + ${f} = ${k + f} m` : ''}.`, { birim: 'm' });
      },
      function katKenar() {
        const k = r(3, 12), c = r(2, 4), s = k * (c + 1), u = Math.random() < .5;
        return sayi(`katKenar-${k}-${c}-${u}`, `Çevre uzunluğu <b>${2 * s} cm</b> olan dikdörtgenin uzun kenarı, kısa kenarının <b>${c} katıdır</b>. <u>${u ? 'Uzun' : 'Kısa'}</u> kenar kaç santimetredir?`, u ? k * c : k, `Kısa + uzun kenar: ${2 * s} ÷ 2 = ${s} cm. Toplam ${c + 1} kat: ${s} ÷ ${c + 1} = ${k} cm kısa kenar${u ? `; uzun kenar ${k} × ${c} = ${k * c} cm` : ''}.`, { birim: 'cm' });
      },
      function cevreGerekce() {
        const t = r(5, 20) * 2 + 1, ad = sec(AD);
        return sik(`cevreGerekce-${t}`, `${ad}, “Kenar uzunlukları doğal sayı ve çevre uzunluğu <b>${t} cm</b> olan bir dikdörtgen çizdim.” diyor. Hangisi doğrudur?`, 'Doğru olamaz. Çevre uzunluğu çift sayı olmalıdır.', [`Doğru olabilir. Kenarlar ${Math.floor(t / 4)} cm ve ${t - Math.floor(t / 4)} cm olur.`, 'Doğru olamaz. Çevre uzunluğu 10’un katı olmalıdır.', `Doğru olabilir. ${t} sayısı bir doğal sayıdır.`], `Kısa + uzun kenar: ${t} ÷ 2 = ${(t - 1) / 2},5 cm. İki doğal sayının toplamı bu olamaz; çevre çift sayı olmalıdır.`);
      },
      function kenarAralik() {   // MEB: kısa kenar aralıkta, uzun kenarın alabileceği değerler
        const a = r(2, 5), b = a + r(2, 4), s = 2 * b + r(1, 6), az = Math.random() < .5, c = az ? s - b : s - a;
        return sayi(`kenarAralik-${s}-${a}-${b}-${az}`, `Kenar uzunlukları santimetre cinsinden doğal sayı olan bir dikdörtgenin çevre uzunluğu <b>${2 * s} cm</b>. Kısa kenarı en az <b>${a} cm</b>, en çok <b>${b} cm</b> olacak. Uzun kenarı <u>en ${az ? 'az' : 'çok'}</u> kaç santimetre olabilir?`, c,
          `Kısa + uzun kenar: ${2 * s} ÷ 2 = ${s} cm. Kısa kenar ${b} cm olursa uzun kenar ${s - b} cm, ${a} cm olursa ${s - a} cm olur. En ${az ? 'az' : 'çok'} ${c} cm.`, { birim: 'cm' });
      }
    ]
  };

  const HAVUZ = { cokgen, cember, sayi: sayilar, problem, dikdortgen };

  // Grup modunda soru tipinin zorluğuna göre puanı: 10 bakıp tanıma, 20 tek adım, 30 iki adım ya da gerekçe, 40 çok adım, 50 en zor. Yeni soru tipi buraya da yazılır (testi var).
  const PUAN = {
    10: 'kosegenHangisi duzgunMu cemberTablo cemberKenar okunusSec karsilastir basamakAdi kareliSec',
    20: 'kosegenSay cokgenIfade cokgenAdi cemberKareli cemberIfade cemberSahne sayiYaz basamakDegeri abakusOku likToplam buyuktenKucuge kutuluIslem enHizliPompa enUygun kenarBul kenarOlamaz cevreOlamaz',
    30: 'ikizkenarAci ucgenCesidi cokgenGerekce cemberCap ikizkenarUzaklik cemberAdim cemberNeden milyarYaz bolukTablo cozumlemeSec carpimToplam bolukDegistir abakusEkle dortSinif otobusSay ikiDers taksit agacKurtar albumSayfa butceEksik cevreGerekce',
    40: 'cemberSec ucCember ayniRakam kartlar bosKoltuk birliktePompa ucDers dogumTarihi yaziciSure farkliKenar katKenar kenarAralik',
    50: 'kosegenToplam benKimim kosulluSayi bitki aralikAyi depoSu kacDikdortgen'
  };

  // Soru seçimi (üç sınıfta ortak). DENEME: bir tırmanışın [konu, zorluk] planı; GRUP: konu başına soru sayısı; PUAN: grup puanı → soru tipleri.
  function uretici(HAVUZ, DENEME, GRUP, PUAN) {
    const puan = Object.fromEntries(Object.entries(PUAN).flatMap(([p, tipler]) => tipler.split(' ').map(t => [t, +p])));
    // son: görülen anahtarlar, eskiden yeniye (cihazın hatırladıkları). kalipSon: bu oyunda kullanılan kalıplar. zorluk boşsa ikisinden biri.
    // En uzun süredir sorulmayan kalıptan görülmemiş bir soru verir; kalıp tükendiyse sıradakine geçer, hepsi tükendiyse en eski soruyu tekrarlar.
    function soruUret(konu, zorluk, son = [], kalipSon = []) {
      const yer = new Map(son.map((a, i) => [a, i])), kalipYer = new Map(son.map((a, i) => [a.split('|')[0], i]));
      const aday = karistir((zorluk ? [zorluk] : ['orta', 'zor']).flatMap(z => HAVUZ[konu][z].map(f => ({ f, z, sira: (kalipYer.get(f.name) ?? -1) + (kalipSon.includes(f.name) ? 1e6 : 0) })))).sort((a, b) => a.sira - b.sira);
      let en = null;
      for (const { f, z } of aday) for (let i = 0; i < 80; i++) {
        const s = f(), anahtar = `${f.name}|${s.anahtar}`, y = yer.get(anahtar) ?? -1;
        if (!en || y < en.y) en = { y, s: { ...s, anahtar, konu, zorluk: z, kalip: f.name, puan: puan[f.name] } };
        if (y < 0) { kalipSon.push(f.name); return en.s; }
      }
      kalipSon.push(en.s.kalip); return en.s;
    }
    function setUret(plan, son) {
      const kalip = [], gorulen = [...son];
      return plan.map(([k, z]) => { const s = soruUret(k, z, gorulen, kalip); gorulen.push(s.anahtar); return s; });
    }
    return { soruUret, denemeUret: (son = []) => setUret(DENEME, son), grupUret: (son = []) => setUret(Object.entries(GRUP).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => [k, i % 2 ? 'zor' : 'orta'])), son) };
  }
  // Bir tırmanış = gerçek yazılının dağılımı (1-2-2-2-1)
  const DENEME = [['cokgen', null], ['cember', 'orta'], ['cember', 'zor'], ['sayi', 'orta'], ['sayi', 'zor'], ['problem', 'orta'], ['problem', 'zor'], ['dikdortgen', null]];
  const tam = uretici(HAVUZ, DENEME, { cokgen: 3, cember: 5, sayi: 6, problem: 5, dikdortgen: 3 }, PUAN), soruUret = tam.soruUret;
  // Dikdörtgenin çevresi 30 Aralık 2026 Çarşamba günü açılır, bireysel ve grup (kullanıcı istedi); o güne kadar yerine önceki konulardan soru gelir.
  const CEVRE_ACILIS = new Date(2026, 11, 30).getTime(), konuAcik = (k, t = Date.now()) => k !== 'dikdortgen' || t >= CEVRE_ACILIS;
  const kume = t => konuAcik('dikdortgen', t) ? tam : uretici(HAVUZ, [...DENEME.slice(0, -1), [sec(['cokgen', 'cember', 'sayi', 'problem']), null]], { cokgen: 4, cember: 5, sayi: 7, problem: 6 }, PUAN);
  const denemeUret = (son, t) => kume(t).denemeUret(son), grupUret = (son, t) => kume(t).grupUret(son);

  function cevapDogruMu(s, v) {
    if (s.tip === 'sayi') return sayiOku(v) === s.cevap;
    if (s.tip === 'sira') return Array.isArray(v) && v.length === s.cevap.length && v.every((x, i) => x === s.cevap[i]);
    return v === s.cevap;
  }
  const cevapYaz = s => s.tip === 'sayi' ? Y(s.cevap) + (s.birim ? ' ' + s.birim : '') : s.cevap;

  const ZirveSoru = { KONULAR, HAVUZ, Y, sayiOku, okunus, kartSayisi, soruUret, denemeUret, grupUret, konuAcik, CEVRE_ACILIS, cevapDogruMu, cevapYaz,
    yardim: { r, sec, karistir, secN, AD, sayi, sik, sira, tablo, svg, yazi, nokta, izgara, ifadeSorusu, uretici, MUREKKEP, DOLGU, KIRMIZI } };   // soru6.js kullanır
  if (typeof module !== 'undefined' && module.exports) module.exports = ZirveSoru;
  else globalThis.ZirveSoru = ZirveSoru;
})();
