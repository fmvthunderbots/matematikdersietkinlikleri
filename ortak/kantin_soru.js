// Kantinin kapısında Aydın Abi'nin matematik sorusu. 4 İşlem 1 Kelime (5) ve Matematik Dünyası (6) karakter.js ve pencere.js'ten SONRA yükler; sayfanın kantinAc'ı kantinciSor(sinif)'ı bekler.
// Günde bir soru: doğru cevap KANTIN_JETON kazandırır, yanlış cevap da günün hakkını bitirir. İstemeyen çözmeden kantine girer, hakkı durur.
// Kayıt dolapta {islem: 'odul', tur: 'kantin', anahtar: gün, miktar}: 6. sınıfta jeton bu kayıttan sayılır (jeton.js), 5. sınıfta bahceOdul kumbaraya yatırır.
// Sayfa şunları tanımlar: dolap, oyuncu, dolapYaz, bahceOdul, ogretmen, sesJeton, sesYanlis.
const KANTIN_JETON = ODUL_TAVAN.kantin;
const KANTIN_KESIR = [[1, 2, 'yarısı'], [1, 3, 'üçte biri'], [1, 4, 'dörtte biri'], [1, 5, 'beşte biri'], [2, 3, 'üçte ikisi'], [3, 4, 'dörtte üçü'], [2, 5, 'beşte ikisi'], [3, 5, 'beşte üçü'], [5, 6, 'altıda beşi'], [3, 8, 'sekizde üçü']];
const KANTIN_PAKET = [['4’lü', '6’lı', 12], ['6’lı', '8’li', 24], ['6’lı', '9’lu', 18], ['8’li', '12’li', 24], ['4’lü', '10’lu', 20], ['10’lu', '15’li', 30], ['9’lu', '12’li', 36]];
const tl = n => String(n).replace('.', ',') + (n % 1 ? '0' : '');   // 12.5 -> 12,50

// {metin, cevap, secenek}: kantinde geçen problem, cevabı doğal sayı; 4 seçenekten biri doğru
function kantinSoru(sinif, r = Math.random){
  const s = (a, b) => a + Math.floor(r() * (b - a + 1)), sec = l => l[s(0, l.length - 1)];
  const kesir = l => { const [p, q, ad] = sec(l), n = q * s(4, 9); return [`Tepside ${n} kurabiye vardı, ${ad} satıldı. Tepside kaç kurabiye kaldı?`, n - n / q * p]; };
  const artan = (a, b, k) => { const n = k * s(a, b) + s(1, k - 1); return [`Aydın Abi ${n} bardağı ${k} bardak alan kutulara diziyor. Kutuları doldurunca kaç bardak artar?`, n % k]; };
  const BES = [
    () => { const a = s(15, 25), b = s(10, 20), n = s(2, 4), m = s(2, 3); return [`Bir simit ${a} TL, bir ayran ${b} TL. ${n} simit ve ${m} ayran alan bir öğrenci kaç TL öder?`, a * n + b * m]; },
    () => { const f = s(30, 45), n = s(2, 4); return [`Tanesi ${f} TL olan tosttan ${n} tane alıp 200 TL veren bir öğrenci kaç TL para üstü alır?`, 200 - f * n]; },
    () => { const q = s(3, 6), k = q * s(3, 5), c = s(2, 5); return [`Bir kolide ${k} meyve suyu var. ${c} koli meyve suyu ${q} rafa eşit dizilirse her rafta kaç meyve suyu olur?`, k * c / q]; },
    () => { const b = s(25, 60), c = s(25, 60), k = s(15, 60); return [`Kantinde sabah ${b + c + k} poğaça vardı. İlk teneffüste ${b}, ikinci teneffüste ${c} poğaça satıldı. Geriye kaç poğaça kaldı?`, k]; },
    () => { const g = s(35, 95); return [`Kantinde günde ${g} sandviç satılıyor. 5 okul gününde kaç sandviç satılır?`, 5 * g]; },
    () => kesir(KANTIN_KESIR.slice(0, 4)), () => artan(6, 12, sec([5, 6, 8]))
  ];
  const ALTI = [
    () => { const a = s(2, 5), b = a + s(1, 4), k = s(3, 6); return [`${a} limonla ${b} bardak limonata yapılıyor. Aynı tarifle ${a * k} limondan kaç bardak limonata çıkar?`, b * k]; },
    () => { const f = sec([7.5, 12.5, 17.5, 22.5]), n = 2 * s(2, 6); return [`Bir kurabiye ${tl(f)} TL. ${n} kurabiye kaç TL eder?`, f * n]; },
    () => { const [a, b, k] = sec(KANTIN_PAKET); return [`Simitler ${a}, ayranlar ${b} paketlerde geliyor. Simit ve ayran sayısının eşit olması için her birinden en az kaç tane alınmalıdır?`, k]; },
    () => { const f = s(35, 60), g = s(10, 20), n = s(3, 5), m = s(3, 6); return [`Tanesi ${f} TL olan ${n} tost ve tanesi ${g} TL olan ${m} çay alınıyor. 500 TL verilirse para üstü kaç TL olur?`, 500 - f * n - g * m]; },
    () => { const f = 2 * s(15, 30), k = s(1, 4) + .5; return [`Mandalinanın kilogramı ${f} TL. ${String(k).replace('.', ',')} kilogram mandalina kaç TL eder?`, f * k]; },
    () => kesir(KANTIN_KESIR.slice(4)), () => artan(12, 25, sec([6, 8, 9]))
  ];
  const [metin, cevap] = sec(sinif === 6 ? ALTI : BES)();
  return {metin, cevap, secenek: soruSecenek(cevap, r)};
}

async function kantinciSor(sinif){
  const g = new Date(), gun = `${g.getFullYear()}-${g.getMonth() + 1}-${g.getDate()}`, og = ogretmen(oyuncu);
  if (dolap.some(r => r && r.name === oyuncu && r.islem === 'odul' && r.tur === 'kantin' && r.anahtar === gun)) return;
  const q = kantinSoru(sinif), ikon = avatar({karakter: 'ogr_aydin', arka: ''});
  const c = await pencere({ikon, baslik: 'Aydın Abi soruyor', metin: `${q.metin}<br><small>Doğru bilirsen <b>${KANTIN_JETON} jeton</b> kazanırsın. Günde bir hakkın var.</small>`,
    dugmeler: [{yazi: 'Çözmeden kantine gir', deger: null, genis: true}].concat(q.secenek.map(v => ({yazi: String(v), deger: v})))});
  if (c === null) return;
  const dogru = c === q.cevap;
  dolapYaz({islem: 'odul', tur: 'kantin', anahtar: gun, miktar: dogru && !og ? KANTIN_JETON : 0});   // yanlışta da kayıt: günün hakkı biter
  const son = {dugmeler: [{yazi: 'Kantine gir', tur: 'ana', deger: true}], ikon};
  if (!dogru) { sesYanlis(); await pencere({...son, baslik: 'Olmadı, ama üzülme!', metin: `Doğru cevap <b>${q.cevap}</b> olacaktı. Yarın yeni bir soru sorarım.`}); return; }
  sesJeton(); if (!og) bahceOdul(KANTIN_JETON, 'kantin');
  await pencere({...son, baslik: 'Aferin, doğru!', metin: og ? og.misafir ? 'Harikasın!' : 'Harikasınız öğretmenim!' : `<b>${KANTIN_JETON} jeton</b> kazandın. Yarın yeni bir soru sorarım.`});
}
