// Kış Şenliği (20 Aralık 2026 – 28 Şubat 2027, SENLIK_BAS/SENLIK_BITIS ortak/karakter.js): okul bahçesine eklenen etkinlikler.
// 4 İşlem 1 Kelime (5) ve Matematik Dünyası (6) bahce.js'ten SONRA yükler; bahçe kurulunca senlikKur, her karede senlikAdim çağrılır.
//  - Kış Takvimi: bahçeye günün ilk girişinde "jeton topla" ekranı gelir (oyun oynamak gerekmez, öğretmene de çıkar). Art arda gelinen günler seri olur, jeton her gün ikiye katlanır (hafta sonu, 1 Ocak ve yarıyıl tatili seriyi bozmaz).
//  - Haftalık yapı yarışması (YAPILAR): her hafta şubeler yeni bir şey inşa eder (Kardan Kale, İglo, Yıldız Gözlemevi, Rüzgâr Değirmeni, Keşif Balonu, Saat Kulesi, Dönme Dolap, Uzay Roketi); yarıyıl tatilinde yarışma yok; o hafta şubede oynanan her oyun bir blok.
//    Bitiren şubede herkese sıraya göre jeton (ilk 1000, ikinci 500, sonrakiler 200; 5 ve 6. sınıf ayrı yarışır) ve "Kutla" düğmesi; yapısı 7 Mart'a (KIS_BITIS) kadar bahçesinde kalır.
//    Bitmeyen yapı bir hafta daha durur (yapiDevam): şube o haftanın yapısını bitirince oynanan oyunlar yarım yapıya da sayılır, kaldığı yerden tamamlar ve ödülünü alır; o hafta da bitmezse kalkar.
//  - Kar Hazinesi: her gün kar yığınlarında 3 sandık; bulan soruyu çözer, doğruysa jeton.
//  - Havai Fişek: FISEK_FIYAT jetona fırlatılır, bahçedeki herkes gökte adını ve seçtiği yazıyı görür.
//  - Çam Ağacı (Kış Çamı): meydandaki çam şubenin çamıdır; az süsle başlar, yanına gelen jetonuyla süs takar (SUS_FIYAT), şubedeki herkes görür.
// Kayıtlar dolaba yazılır: {islem: 'odul', tur: 'takvim'|'hazine'|'kale' (haftalık yapı, anahtar = yapının id'si, ayrıca sube ve sira), anahtar, miktar}, {islem: 'kazan', esya}, {islem: 'fisek', mesaj}, {islem: 'susle', sus}, {islem: 'kutla', sube, yapi}.
// Sayfa ayrıca şunları tanımlar: bahceKim(ad) kişi anahtarı, bahceSube(ad), bahceSubeler() (şube -> öğrenci sayısı),
//   bahceSubeAdlari(şube) -> şubenin öğrenci adları, bahceOyunlar(bas) -> [{kim, sube, ts}], bahceBakiye(), bahceHarca(miktar, kayit), bahceSinifNo (5 ya da 6: yapı hedefi KALE_KISI).
// Saf hesaplar (takvim serisi, ödül, kale ilerlemesi, hazine yeri) DOM'a dokunmaz; ortak/kis_senlik.test.js dener.

const KALE_KISI = {5: 3, 6: 6};   // şube hedefi: öğrenci başına oyun, sınıfa göre (sayfanın bahceSinifNo'su); 5'lerde her oyun 6'lardakinin 2 katı ilerletir (kullanıcı 1 Ocak 2027'de istedi, önce ikisi de 10'du); oynanan her oyun sayılır
const TAKVIM_JETON = 10, HAZINE_JETON = 20, TAKVIM_ESYA = 'evcil_tilki';
// Kayıtta yazının sırası (mesaj) durur; yalnız son 60 sn'nin fişeği gösterilir. "Mutlu yıllar!" sonda kalır: yarıyıl tatilinden sonra seçilemez.
const FISEK_YAZI = ['Herkese karlı selamlar! ❄️', 'Kar topu gibi büyüyoruz, haydi oyuna!', 'Matematik kar tanesi gibi: her soru ayrı güzel!', 'Blok blok, oyun oyun inşa ediyoruz!',
  'Soruları çözdük, kardan adam bile alkışlıyor! ⛄', 'Hesap tamam, kar topu hazır!', 'Bu kışın şampiyonu bizim şube! 🏆', 'Mutlu yıllar!'];

const gunAnahtar = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const gunBasi = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
function takvimGunleri(){ const g = []; for (const d = new Date(SENLIK_BAS); d.getTime() < SENLIK_BITIS; d.setDate(d.getDate() + 1)) g.push(gunAnahtar(d.getTime())); return g; }
// Takvim penceresinde yalnız içinde bulunulan ay görünür (şenlik 10 hafta; hepsi ekrana sığmaz).
function takvimAyi(bugun){ const g = takvimGunleri(), l = g.filter(k => k.startsWith(bugun.slice(0, 7))); return l.length ? l : g.filter(k => k.startsWith(g[0].slice(0, 7))); }
// Hafta sonu, 1 Ocak ve yarıyıl tatili: kutu açılabilir ama açılmasa seri bozulmaz.
const izinliGun = k => { const [y, m, d] = k.split('-').map(Number), t = new Date(y, m - 1, d), g = t.getDay(); return g === 0 || g === 6 || k.endsWith('-01-01') || (t >= TATIL_BAS && t < TATIL_BITIS); };
// Seri: bugünden (bugün dahil, açıldıysa) geriye art arda açılan gün sayısı; açılmamış izinli gün atlanır.
function takvimSeri(acilan, bugun){
  const g = takvimGunleri(); let i = g.indexOf(bugun), n = 0;
  if (i < 0) return 0;
  if (!acilan.has(bugun)) i--;
  for (; i >= 0; i--) { if (acilan.has(g[i])) n++; else if (!izinliGun(g[i])) break; }
  return n;
}
// Günlük giriş ödülü (seri bugünü de sayar): her gün bir öncekinin iki katı (10, 20, 40 ... 640), 7. gün Kar Tilkisi de gelir; 8. gün yeniden 10'dan başlar.
const takvimGun = seri => (seri - 1) % 7 + 1;
function takvimOdul(seri, esyaVar){
  const g = takvimGun(seri); return {jeton: TAKVIM_JETON * 2 ** (g - 1), esya: g === 7 && !esyaVar ? TAKVIM_ESYA : null};
}
// Haftalık yapılar. Yeni hafta = yeni satır (bas dahil, bitis hariç; id değişmez: ödül kayıtları ona bağlı). yer, ayak: taban noktası (sahanın oranı); oradaki çam çizilmez.
// kat (isteğe bağlı): ödül o hafta içinde bitiren şubelerde bu kadar katı; girişte duyurulur (haftaBilgi).
const YAPILAR = [
  {id: 'kale', bas: SENLIK_BAS, bitis: new Date(2026, 11, 28).getTime(), yer: .945, ayak: .235, boy: 1, ikon: '🏰', dugme: 'Kaleler', ad: 'Kardan Kale', sahip: 'Kalesi', baslik: 'Şube Kardan Kaleleri',
    ciz: e => kaleSvg(e), yalin: 'kale', iye: 'kalesi', yonelme: 'kaleye', belirtme: 'kalesini', biz: 'Kalemizi', blok: 'kar bloğu', son: 'tepesine bayrak çekilir', tamam: 'Kaleniz tamamlandı!', tamamYazi: 'Şubenizin kardan kalesi bitti, tepesinde bayrağımız dalgalanıyor.'},
  {id: 'iglo', kat: 2.5, bas: new Date(2026, 11, 28).getTime(), bitis: new Date(2027, 0, 4).getTime(), yer: .055, ayak: .235, boy: .9, ikon: '🧊', dugme: 'İglolar', ad: 'İglo', sahip: 'İglosu', baslik: 'Şube İgloları',
    ciz: e => igloSvg(e), yalin: 'iglo', iye: 'iglosu', yonelme: 'igloya', belirtme: 'iglosunu', biz: 'İglomuzu', blok: 'kar bloğu', son: 'penguenler gelir, içinde ışıklar yanar', tamam: 'İglonuz tamamlandı!', tamamYazi: 'Şubenizin iglosu bitti, içinde sıcacık ışıklar yanıyor.'},
  {id: 'gozlemevi', bas: new Date(2027, 0, 4).getTime(), bitis: new Date(2027, 0, 11).getTime(), yer: .76, ayak: .49, boy: 1, ikon: '🔭', dugme: 'Gözlemevleri', ad: 'Yıldız Gözlemevi', sahip: 'Gözlemevi', baslik: 'Şube Yıldız Gözlemevleri',
    ciz: e => gozlemSvg(e), yalin: 'gözlemevi', iye: 'gözlemevi', yonelme: 'gözlemevine', belirtme: 'gözlemevini', biz: 'Gözlemevimizi', blok: 'buz bloğu', son: 'teleskobu gökyüzüne açılır', tamam: 'Gözlemeviniz tamamlandı!', tamamYazi: 'Şubenizin Yıldız Gözlemevi bitti, teleskobu gökyüzüne açıldı.'},
  {id: 'degirmen', bas: new Date(2027, 0, 11).getTime(), bitis: new Date(2027, 0, 18).getTime(), yer: .765, ayak: .955, boy: 1.2, ikon: '🌬️', dugme: 'Değirmenler', ad: 'Rüzgâr Değirmeni', sahip: 'Değirmeni', baslik: 'Şube Rüzgâr Değirmenleri',
    ciz: e => degirmenSvg(e), yalin: 'değirmen', iye: 'değirmeni', yonelme: 'değirmene', belirtme: 'değirmenini', biz: 'Değirmenimizi', blok: 'kar bloğu', son: 'kanatları dönmeye başlar', tamam: 'Değirmeniniz tamamlandı!', tamamYazi: 'Şubenizin Rüzgâr Değirmeni bitti, kanatları dönüyor.'},
  {id: 'balon', bas: new Date(2027, 0, 18).getTime(), bitis: TATIL_BAS, yer: .572, ayak: .955, boy: 1.3, ikon: '🎈', dugme: 'Balonlar', ad: 'Keşif Balonu', sahip: 'Balonu', baslik: 'Şube Keşif Balonları',
    ciz: e => balonSvg(e), yalin: 'balon', iye: 'balonu', yonelme: 'balona', belirtme: 'balonunu', biz: 'Balonumuzu', blok: 'parça', son: 'ateşi yanar ve havalanır', tamam: 'Balonunuz tamamlandı!', tamamYazi: 'Şubenizin Keşif Balonu bitti, bahçenin üstünde süzülüyor.'},
  {id: 'saat', bas: TATIL_BITIS, bitis: new Date(2027, 1, 15).getTime(), yer: .31, ayak: .955, boy: 1.35, ikon: '🕰️', dugme: 'Saat Kuleleri', ad: 'Saat Kulesi', sahip: 'Saat Kulesi', baslik: 'Şube Saat Kuleleri',
    ciz: e => saatSvg(e), yalin: 'saat kulesi', iye: 'saat kulesi', yonelme: 'saat kulesine', belirtme: "Saat Kulesi'ni", biz: 'Saat Kulemizi', blok: 'buz bloğu', son: 'saati çalışmaya başlar', tamam: 'Saat Kuleniz tamamlandı!', tamamYazi: 'Şubenizin Saat Kulesi bitti, saati çalışıyor.'},
  {id: 'dolap', bas: new Date(2027, 1, 15).getTime(), bitis: new Date(2027, 1, 22).getTime(), yer: .25, ayak: .49, boy: 1.1, ikon: '🎡', dugme: 'Dönme Dolaplar', ad: 'Dönme Dolap', sahip: 'Dönme Dolabı', baslik: 'Şube Dönme Dolapları',
    ciz: e => dolapSvg(e), yalin: 'dönme dolap', iye: 'dönme dolabı', yonelme: 'dönme dolaba', belirtme: 'dönme dolabını', biz: 'Dönme Dolabımızı', blok: 'parça', son: 'ışıkları yanar ve dönmeye başlar', tamam: 'Dönme Dolabınız tamamlandı!', tamamYazi: 'Şubenizin Dönme Dolabı bitti, ışıl ışıl dönüyor.'},
  {id: 'roket', bas: new Date(2027, 1, 22).getTime(), bitis: SENLIK_BITIS, yer: .035, ayak: .6, boy: 1.4, ikon: '🚀', dugme: 'Roketler', ad: 'Uzay Roketi', sahip: 'Roketi', baslik: 'Şube Uzay Roketleri',
    ciz: e => roketSvg(e), yalin: 'roket', iye: 'roketi', yonelme: 'rokete', belirtme: 'roketini', biz: 'Roketimizi', blok: 'parça', son: 'motorları ateşlenir', tamam: 'Roketiniz tamamlandı!', tamamYazi: 'Şubenizin Uzay Roketi bitti, motorları ateşlendi.'}
];
const yapiAktif = (y, t = Date.now()) => t >= y.bas && t < y.bitis;
const yapiSimdi = (t = Date.now()) => YAPILAR.filter(y => t >= y.bas).pop() || YAPILAR[0];   // bu haftanın yapısı; yarışma yoksa en son yapılan
const yapiOdul = (sira, kat = 1) => (sira === 1 ? 1000 : sira === 2 ? 500 : 200) * kat;   // en çoğu ODUL_TAVAN.kale (karakter.js)
const yapiKat = (y, t = Date.now()) => y.kat && t < y.bitis ? y.kat : 1;   // t: şubenin bitirdiği an; hafta geçtikten sonra bitirene normal ödül
const katYazi = kat => String(kat).replace('.', ',') + ' katı';
const odulYazi = kat => `İlk bitiren şubede herkese <b>${yapiOdul(1, kat)} jeton</b>, ikincide <b>${yapiOdul(2, kat)}</b>, sonra bitirenlerde <b>${yapiOdul(3, kat)}</b>!`;
// İlerleme: şube -> {sayi, hedef, oran, sira, an}. oyunlar: [{kim, sube, ts}], subeler: Map(şube -> öğrenci sayısı). sira: hedefi dolduran oyunun saatine (an) göre bitirme sırası (bitmemişse 0, an Infinity).
// bitiren: ödülü alınmış şube -> sırası; mevcut sonradan artsa ya da puanlar silinse de yapısı tam, sırası aynı kalır.
// uzatma: şube -> [bas, bitis); bu aralıkta oynananlar da sayılır (geçen haftanın yarım yapısı, şube bu haftanınkini bitirince kaldığı yerden sürer). kisi: öğrenci başına oyun (KALE_KISI).
// Hedef değişince hesap kayıtlardan yeniden yapılır: geçmiş haftalar da yeni hedefle ölçülür, ödülü alınmış şubenin sırası kayıttan gelir.
function kaleIlerleme(oyunlar, subeler, y = YAPILAR[0], bitiren = new Map(), uzatma = new Map(), kisi = KALE_KISI[6]){
  const m = new Map(), ts = new Map();
  subeler.forEach((boy, c) => { m.set(c, {sayi: 0, hedef: Math.ceil(Math.max(1, boy) * kisi), oran: 0, sira: bitiren.get(c) || 0, an: Infinity}); ts.set(c, []); });
  oyunlar.forEach(o => {
    const u = uzatma.get(o.sube);
    if (!m.has(o.sube) || !(o.ts >= y.bas && o.ts < y.bitis || u && o.ts >= u[0] && o.ts < u[1])) return;
    m.get(o.sube).sayi++; ts.get(o.sube).push(o.ts);
  });
  m.forEach((v, c) => { v.oran = bitiren.has(c) ? 1 : Math.min(1, v.sayi / v.hedef); v.an = ts.get(c).sort((a, b) => a - b)[v.hedef - 1] ?? Infinity; });
  const dolu = new Set([...m.values()].map(v => v.sira)); let s = 1;
  [...m].filter(([, v]) => v.oran >= 1 && !v.sira).sort((a, b) => a[1].an - b[1].an || a[0].localeCompare(b[0], 'tr'))
    .forEach(([, v]) => { while (dolu.has(s)) s++; v.sira = s++; });
  return m;
}
const kaleEvre = oran => Math.min(10, Math.floor(oran * 10 + 1e-9));
// Kar hazinesi yerleri: kişiye ve güne göre her gün aynı 3 yer (ayak hizası, sahanın oranı); kar yığınlarının dibi.
const HAZINE_YER = [[.15, .975], [.45, .975], [.66, .978], [.9, .975], [.265, .59], [.735, .59], [.33, .258], [.66, .258]];
function hazineYerleri(kim, gun){
  let h = 2166136261; for (const c of kim + '|' + gun) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  const r = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
  return HAZINE_YER.map((p, i) => [r(), i]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, i]) => i);
}

// Kış Çamı (viewBox 64x100, bahce.js CAM_SVG). Süssüz başlar. Süs yuvaları ağacın içinde, aralarında en az 7,5 birim (süsler çakışmaz);
// doldurma sırası altın oranla dağılır, ağaç dengeli dolar. Işık zinciri her katta bir, tepe yıldızı şubede bir kez.
// Ağaç dolunca yeni süs en eski süsün yuvasına geçer, ötekiler yerinde kalır. Fiyatlar SUS_FIYAT (ortak/karakter.js).
const CAM_YUVA = (() => { const yuva = [];
  for (let yy = 16; yy <= 85; yy += 7.5) {
    const yarim = Math.max(...[0, 1, 2].map(i => { const yb = 86 - 24 * i, ya = yb - 40; return yy >= ya && yy <= yb ? (32 - 8 * i) * (yy - ya) / 40 : 0; })) - 4.5;
    const n = Math.floor(Math.max(0, yarim) * 2 / 9) + 1, bas = 32 - (n - 1) * 4.5;
    for (let k = 0; k < n; k++) yuva.push([+(bas + k * 9).toFixed(1), yy]);
  } return yuva; })();
const CAM_SIRA = CAM_YUVA.map((_, i) => i).sort((a, b) => (a * .618034) % 1 - (b * .618034) % 1);
const CAM_ZINCIR = 3, ZINCIRLI = ['zincir'], TEPE = 'yildiz';
// süs kayıtları (eskiden yeniye) -> {yer: [[tür, yuva, sıra]], zincir: kaç zincir, yildiz}
function camYerlesim(kayit){
  const sus = kayit.filter(r => r.sus !== TEPE && !ZINCIRLI.includes(r.sus)), N = CAM_YUVA.length, bas = Math.max(0, sus.length - N);
  return {yer: sus.slice(bas).map((r, j) => [r.sus, CAM_SIRA[(bas + j) % N], bas + j]),
    zincir: Math.min(CAM_ZINCIR, kayit.filter(r => ZINCIRLI.includes(r.sus)).length), yildiz: kayit.some(r => r.sus === TEPE)};
}
// Çam sayfasındaki ad listesi: şubenin bütün öğrencileri ve süs takan herkes, alfabetik; sus: taktıkları (yeniden eskiye)
function camKatilim(adlar, kayit, kim = a => a){
  const m = new Map(adlar.map(ad => [kim(ad), {ad, sus: []}]));
  kayit.forEach(r => { const k = kim(r.name); if (!m.has(k)) m.set(k, {ad: r.name, sus: []}); m.get(k).sus.unshift(r.sus); });
  return [...m.values()].sort((a, z) => a.ad.localeCompare(z.ad, 'tr'));
}

/* ----- Bahçe (tarayıcı) ----- */
// Kale çizimi: 100x100, taban y=96. Evre 0 temel; her evrede yeni parça; 10'da tepede Türk bayrağı.
function kaleSvg(e){
  const blok = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="url(#knBuz)" stroke="#5b86b0" stroke-width="1.1"/>` +
    Array.from({length: Math.floor(h / 6)}, (_, i) => `<path d="M${x} ${y + (i + 1) * 6} H${x + w}" stroke="#9dbbd8" stroke-width=".8"/>`).join('');
  const dis = (x, y, w) => Array.from({length: Math.floor(w / 6)}, (_, i) => `<rect x="${x + i * 6 + .5}" y="${y - 4}" width="4" height="4.5" rx=".8" fill="#eef6fd" stroke="#94b8d6" stroke-width=".7"/>`).join('');
  const flama = (x, y, c) => `<path d="M${x} ${y} V${y - 12}" stroke="#64748b" stroke-width="1.2"/><path d="M${x} ${y - 12} L${x + 9} ${y - 9} L${x} ${y - 6}Z" fill="${c}"/>`;
  let s = '<defs><linearGradient id="knBuz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#bfdbfe"/></linearGradient></defs>';
  s += '<ellipse cx="50" cy="96" rx="46" ry="4" fill="#334155" opacity=".18"/>';
  if (e < 1) return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${s}<path d="M22 96 Q30 80 44 84 Q52 76 62 86 Q74 82 80 96Z" fill="#fff" stroke="#dbe4ef"/>${blok(36, 86, 12, 10)}${blok(50, 88, 10, 8)}
    <path d="M70 96 V78" stroke="#92400e" stroke-width="2"/><rect x="62" y="70" width="20" height="10" rx="2" fill="#fde68a" stroke="#92400e"/><path d="M66 75 h12" stroke="#92400e" stroke-width="1.4"/></svg>`;
  s += blok(8, 86, 84, 10);
  if (e >= 6) s += blok(38, 30, 24, 40) + (e >= 7 ? dis(38, 30, 24) : '') + (e >= 8 ? '<rect x="46" y="40" width="8" height="10" rx="4" fill="#fde047" stroke="#b45309" stroke-width=".8"/>' : '');
  if (e >= 4) s += blok(6, 46, 20, 40) + (e >= 7 ? dis(6, 46, 20) : '') + (e >= 8 ? '<rect x="12" y="56" width="7" height="9" rx="3.5" fill="#fde047" stroke="#b45309" stroke-width=".8"/>' : '');
  if (e >= 5) s += blok(74, 46, 20, 40) + (e >= 7 ? dis(74, 46, 20) : '') + (e >= 8 ? '<rect x="81" y="56" width="7" height="9" rx="3.5" fill="#fde047" stroke="#b45309" stroke-width=".8"/>' : '');
  if (e >= 2) s += blok(24, e >= 3 ? 62 : 74, 52, e >= 3 ? 24 : 12) + (e >= 7 ? dis(24, 62, 52) : '');
  if (e >= 3) s += `<path d="M42 86 V76 Q50 66 58 76 V86Z" fill="${e >= 8 ? '#92400e' : '#334155'}"/>` + (e >= 8 ? '<path d="M50 70 V86 M43 80 H57" stroke="#78350f" stroke-width="1"/><circle cx="54" cy="80" r="1" fill="#facc15"/>' : '');
  if (e >= 9) s += flama(16, 42, '#e30a17') + flama(84, 42, '#e30a17');
  if (e >= 10) { const G = 12, px = 50, py = 6;
    s += `<circle cx="50" cy="16" r="16" fill="#fde68a" opacity=".35" class="bh-parilti"/><path d="M${px} 30 V${py}" stroke="#64748b" stroke-width="1.6"/><circle cx="${px}" cy="${py - 1}" r="1.6" fill="#facc15"/>
      <g transform="translate(${px + 1} ${py})"><rect width="${1.5 * G}" height="${G}" fill="#e30a17"/><circle cx="${.5 * G}" cy="${.5 * G}" r="${.25 * G}" fill="#fff"/><circle cx="${.5625 * G}" cy="${.5 * G}" r="${.2 * G}" fill="#e30a17"/>
      <polygon points="${yildizNok(.7312 * G, .5 * G, .125 * G)}" fill="#fff"/></g>`; }
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
// Gözlemevi, değirmen, balon ve iglonun ortak parçaları: renk geçişi, yapım alanı (evre 0), tuğlalı duvar.
const gecis = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const yapiKutu = (h, s) => `<svg viewBox="0 0 100 ${h}" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="${h - 4}" rx="42" ry="4" fill="#334155" opacity=".18"/>${s}</svg>`;
const santiye = (h, renk) => { const t = h - 4; return yapiKutu(h, `<path d="M14 ${t} Q24 ${t - 18} 40 ${t - 12} Q50 ${t - 22} 62 ${t - 11} Q76 ${t - 16} 84 ${t}Z" fill="#fff" stroke="#dbe4ef"/><rect x="30" y="${t - 12}" width="14" height="12" rx="1.5" fill="#e0f2fe" stroke="#5b86b0"/><rect x="46" y="${t - 9}" width="12" height="9" rx="1.5" fill="${renk}" stroke="#5b86b0"/>
  <path d="M74 ${t} V${t - 22}" stroke="#92400e" stroke-width="2"/><rect x="63" y="${t - 31}" width="22" height="11" rx="2" fill="#fde68a" stroke="#92400e"/><path d="M67 ${t - 25.5} h14" stroke="#92400e" stroke-width="1.4"/>`); };
const duvar = (x, y, w, h, renk) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${renk}" stroke="#5b86b0" stroke-width="1.1"/><path d="M${x} ${y + h / 2} H${x + w} M${x + w * .25} ${y} v${h / 2} M${x + w * .75} ${y} v${h / 2} M${x + w * .5} ${y + h / 2} v${h / 2}" stroke="#9dbbd8" stroke-width=".8"/>`;
const isikliPencere = (x, y) => `<rect x="${x - 3}" y="${y - 5}" width="6" height="9" rx="3" fill="#fde047" stroke="#b45309" stroke-width=".8"/>`;
// Yatay bant: a'dan (alt) b'ye (üst) yarı eni en(y) olan yuvarlak dilim (kubbe, balon)
const bant = (a, b, en, renk) => { const n = 8, ys = Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n), p = y => Math.max(0, en(y));
  return `<path d="M${ys.map(y => `${(50 - p(y)).toFixed(1)} ${y.toFixed(1)}`).join(' L')} L${ys.reverse().map(y => `${(50 + p(y)).toFixed(1)} ${y.toFixed(1)}`).join(' L')}Z" fill="${renk}" stroke="#475569" stroke-width=".9" stroke-linejoin="round"/>`; };
// Yıldız Gözlemevi: 100x100. Evre 1 zemin, 2-3 duvar, 4 kapı, 5 pencereler, 6 saçak, 7-8 kubbe, 9 kubbe yarığı, 10 teleskop ve yıldızlar.
function gozlemSvg(e){
  if (e < 1) return santiye(100, '#a78bfa');
  const en = y => Math.sqrt(Math.max(0, 28 * 28 - (55 - y) ** 2));
  let s = `<defs>${gecis('gzBuz', '#ffffff', '#cfe3fb')}${gecis('gzMor', '#a78bfa', '#6d28d9')}</defs>` + duvar(14, 88, 72, 8, 'url(#gzBuz)');
  if (e >= 2) s += duvar(22, 74, 56, 14, 'url(#gzBuz)');
  if (e >= 3) s += duvar(22, 60, 56, 14, 'url(#gzBuz)');
  if (e >= 4) s += '<path d="M43 88 V77 Q50 68 57 77 V88Z" fill="#5b21b6" stroke="#4c1d95"/><circle cx="54" cy="82" r="1" fill="#facc15"/>';
  if (e >= 5) s += isikliPencere(31, 73) + isikliPencere(69, 73);
  if (e >= 7) s += bant(55, 41, en, 'url(#gzMor)');
  if (e >= 8) s += bant(41, 27, en, 'url(#gzMor)');
  if (e >= 9) s += '<path d="M53 55 V28 Q61 29 67 36 V55Z" fill="#1e1b4b" stroke="#312e81"/>';
  if (e >= 6) s += '<rect x="18" y="55" width="64" height="5" rx="2" fill="#ede9fe" stroke="#6d28d9" stroke-width="1"/>';
  if (e >= 10) s += '<g transform="rotate(38 60 46)"><rect x="55" y="20" width="10" height="27" rx="2" fill="#e2e8f0" stroke="#334155"/><rect x="53" y="14" width="14" height="8" rx="2" fill="#facc15" stroke="#a16207"/></g>' +
    [[14, 16, 5], [34, 9, 3.5], [58, 7, 4], [92, 8, 5], [24, 34, 3]].map(([x, y, r], i) => `<polygon class="sn-yan" style="animation-delay:${i * .3}s" points="${yildizNok(x, y, r)}" fill="#fde047" stroke="#ca8a04" stroke-width=".5" transform="rotate(180 ${x} ${y})"/>`).join('');
  return yapiKutu(100, s);
}
// Rüzgâr Değirmeni: 100x120. Evre 1 zemin, 2-5 katlar, 6 kapı ve pencereler, 7 çatı, 8 mil ve iki kanat, 9 dört kanat, 10 kanatlar döner.
function degirmenSvg(e){
  if (e < 1) return santiye(120, '#5eead4');
  const g = y => 14 + (y - 46) * 12 / 62;
  const kat = (a, b, r) => `<path d="M${50 - g(a)} ${a} L${50 - g(b)} ${b} H${50 + g(b)} L${50 + g(a)} ${a}Z" fill="${r}" stroke="#5b86b0" stroke-width="1.1"/><path d="M${50 - g((a + b) / 2)} ${(a + b) / 2} H${50 + g((a + b) / 2)}" stroke="#7ea6cb" stroke-width=".7"/>`;
  const kanat = a => `<g transform="rotate(${a} 50 42)"><path d="M50 42 V6" stroke="#92400e" stroke-width="2.2"/><rect x="50.8" y="7" width="9" height="25" fill="#fff" stroke="#92400e" stroke-width=".9"/><path d="M50.8 13.2 h9 M50.8 19.5 h9 M50.8 25.8 h9 M55.3 7 v25" stroke="#d6a77a" stroke-width=".7"/></g>`;
  let s = `<defs>${gecis('dgBuz', '#ffffff', '#cfe3fb')}${gecis('dgYesil', '#99f6e4', '#2dd4bf')}</defs>` + duvar(18, 108, 64, 8, 'url(#dgBuz)');
  if (e >= 2) s += kat(108, 92, 'url(#dgBuz)');
  if (e >= 3) s += kat(92, 77, 'url(#dgYesil)');
  if (e >= 4) s += kat(77, 61, 'url(#dgBuz)');
  if (e >= 5) s += kat(61, 46, 'url(#dgYesil)');
  if (e >= 6) s += '<path d="M43 108 V97 Q50 88 57 97 V108Z" fill="#92400e" stroke="#78350f"/><circle cx="54" cy="102" r="1" fill="#facc15"/>' + isikliPencere(50, 80) + isikliPencere(50, 64);
  if (e >= 7) s += '<path d="M33 47 Q36 26 50 25 Q64 26 67 47Z" fill="#f59e0b" stroke="#b45309" stroke-width="1.1"/><path d="M38 42 Q41 31 50 30" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/>';
  if (e >= 8) s += `<g${e >= 10 ? ' class="sn-kanat"' : ''}>${(e >= 9 ? [45, 135, 225, 315] : [45, 225]).map(kanat).join('')}</g><circle cx="50" cy="42" r="4" fill="#facc15" stroke="#92400e" stroke-width="1.2"/>`;
  return yapiKutu(120, s);
}
// Keşif Balonu: 100x130. Evre 1 kalkış pisti, 2 sepet, 3 halatlar ve ocak, 4-8 balonun dilimleri, 9 yıldız süsü, 10 ateş yanar ve havalanır.
function balonSvg(e){
  if (e < 1) return santiye(130, '#fb923c');
  const en = y => y <= 66 ? Math.sqrt(Math.max(0, 34 * 34 - (y - 46) ** 2)) : 27.5 - (y - 66) * .925;
  let b = '';
  if (e >= 3) b += '<path d="M42 103 L41 86 M58 103 L59 86 M47 103 L47 86 M53 103 L53 86" stroke="#78350f" stroke-width="1"/><rect x="45.5" y="92" width="9" height="4" rx="1" fill="#94a3b8" stroke="#475569" stroke-width=".7"/>';
  if (e >= 10) b += '<path class="sn-yan" d="M50 78 Q56 86 53 92 H47 Q44 86 50 78Z" fill="#fde047" stroke="#f97316" stroke-width="1.4"/>';
  [[86, 72], [72, 57], [57, 42], [42, 27], [27, 12]].forEach(([a, u], i) => { if (e >= 4 + i) b += bant(a, u, en, ['#f97316', '#fde047', '#3b82f6', '#fde047', '#f97316'][i]); });
  if (e >= 8) b += '<path d="M50 12 V86 M50 12 Q22 46 45 86 M50 12 Q78 46 55 86" stroke="#475569" stroke-width=".7" fill="none" opacity=".55"/>';
  if (e >= 9) b += [[50, 50, 7], [30, 49.5, 4], [70, 49.5, 4]].map(([x, y, r]) => `<polygon points="${yildizNok(x, y, r)}" fill="#fff" stroke="#1e3a8a" stroke-width=".6" transform="rotate(180 ${x} ${y})"/>`).join('');
  if (e >= 2) b += '<rect x="40" y="102" width="20" height="14" rx="3" fill="#b45309" stroke="#78350f" stroke-width="1.1"/><path d="M40 107 H60 M40 111.5 H60 M45 102 V116 M50 102 V116 M55 102 V116" stroke="#fcd34d" stroke-width=".7" opacity=".7"/><rect x="39" y="100.5" width="22" height="3" rx="1.5" fill="#92400e"/>';
  return yapiKutu(130, `<defs>${gecis('blBuz', '#ffffff', '#cfe3fb')}</defs>` + duvar(22, 117, 56, 9, 'url(#blBuz)') + `<g${e >= 10 ? ' class="sn-ucan"' : ''}>${b}</g>`);
}
// İglo: 100x90, taban y=86. Evre 1 kar zemini ve ilk bloklar, 2-6 kubbenin kar blokları (alttan üste), 7 giriş tüneli, 8 buz pencereler ve tepede kar, 9 penguenler, 10 içeride ışıklar yanar, tepede kar tanesi parlar.
function igloSvg(e){
  if (e < 1) return santiye(90, '#93c5fd');
  const en = y => Math.sqrt(Math.max(0, 40 * 40 - (86 - y) ** 2)), sicak = e >= 10;
  const kat = (a, b, i) => bant(a, b, en, 'url(#igBuz)') + Array.from({length: 10}, (_, k) => 50 + (k - 4.5) * 9 + (i % 2 ? 4.5 : 0)).filter(x => Math.abs(x - 50) < en(b) - 2)
    .map(x => `<path d="M${x.toFixed(1)} ${a - .6} V${b + .6}" stroke="#9dbbd8" stroke-width=".8"/>`).join('');
  const peng = (x, s) => `<g transform="translate(${x} 88) scale(${s})"><ellipse cx="0" cy="-7" rx="5" ry="7" fill="#1e293b"/><ellipse cx="-4.6" cy="-6" rx="1.6" ry="4" fill="#0f172a" transform="rotate(15 -4.6 -6)"/><ellipse cx="4.6" cy="-6" rx="1.6" ry="4" fill="#0f172a" transform="rotate(-15 4.6 -6)"/>` +
    '<ellipse cx="0" cy="-4.4" rx="3.3" ry="4.2" fill="#fff"/><ellipse cx="0" cy="-10" rx="3.2" ry="2.6" fill="#fff"/><circle cx="-1.2" cy="-10.4" r=".75" fill="#0f172a"/><circle cx="1.2" cy="-10.4" r=".75" fill="#0f172a"/><path d="M-1.1 -9.2 L0 -7.6 L1.1 -9.2Z" fill="#f59e0b"/><path d="M-3 0 h2.4 M.6 0 h2.4" stroke="#f59e0b" stroke-width="1.3" stroke-linecap="round"/></g>';
  let s = `<defs>${gecis('igBuz', '#ffffff', '#cfe3fb')}</defs><path d="M2 88 Q6 80 18 82 Q50 77 82 82 Q94 80 98 88Z" fill="#fff" stroke="#dbe4ef"/>`;
  if (e === 1) s += '<rect x="30" y="78" width="13" height="8" rx="1.5" fill="url(#igBuz)" stroke="#5b86b0"/><rect x="46" y="80" width="11" height="6" rx="1.5" fill="url(#igBuz)" stroke="#5b86b0"/><rect x="59" y="79" width="12" height="7" rx="1.5" fill="url(#igBuz)" stroke="#5b86b0"/>';
  [[86, 76], [76, 66], [66, 57], [57, 50], [50, 46]].forEach(([a, b], i) => { if (e >= 2 + i) s += kat(a, b, i); });
  if (e >= 8) s += [25, 75].map(x => `<circle cx="${x}" cy="68" r="4.2" fill="${sicak ? '#fde68a' : '#bae6fd'}" stroke="#5b86b0" stroke-width="1"/><path d="M${x - 2.4} 66.6 Q${x - 1} 64.8 ${x + 1} 65" stroke="#fff" stroke-width="1" fill="none"/>`).join('') +
    '<path d="M31 53 Q37 44 50 44 Q63 44 69 53 Q62 49.6 56 51 Q52 48.6 48 50.6 Q42 48.4 37 51.4 Q34 50.6 31 53Z" fill="#fff" stroke="#b9d3ea" stroke-width=".7" stroke-linejoin="round"/>';
  if (e >= 7) s += '<path d="M33 86 V75 Q33 63 50 63 Q67 63 67 75 V86Z" fill="url(#igBuz)" stroke="#5b86b0" stroke-width="1.1"/><path d="M33 75 H67 M42 63.6 V75 M58 63.6 V75 M37 75 V86 M63 75 V86" stroke="#9dbbd8" stroke-width=".8"/>' +
    (sicak ? '<circle cx="50" cy="79" r="13" fill="#fde68a" opacity=".45" class="bh-parilti"/>' : '') + `<path d="M41 86 V77 Q41 69.5 50 69.5 Q59 69.5 59 77 V86Z" fill="${sicak ? '#fbbf24' : '#1e3a5f'}" stroke="#334155" stroke-width=".9"/>`;
  if (e >= 9) s += peng(82, 1) + peng(90, .8);
  if (sicak) s += '<circle cx="50" cy="35" r="9" fill="#fff" opacity=".5" class="bh-parilti"/><path class="sn-yan" d="M50 28.5 V41.5 M44.4 31.8 L55.6 38.2 M55.6 31.8 L44.4 38.2" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/>';
  return yapiKutu(90, s);
}
// Saat Kulesi: 100x135. Evre 1 zemin, 2-4 katlar, 5 kapı ve pencere, 6 saat odası, 7 saat yüzü, 8 çatı, 9 saat çizgileri ve alem, 10 akrep ile yelkovan döner.
function saatSvg(e){
  if (e < 1) return santiye(135, '#fb7185');
  const kat = (y, renk) => `<rect x="32" y="${y}" width="36" height="20" fill="${renk}" stroke="#5b86b0" stroke-width="1.1"/><path d="M32 ${y + 10} H68 M41 ${y} v10 M59 ${y} v10 M50 ${y + 10} v10" stroke="#9dbbd8" stroke-width=".8"/>`;
  let s = `<defs>${gecis('stBuz', '#ffffff', '#cfe3fb')}${gecis('stGul', '#fda4af', '#e11d48')}</defs>` + duvar(20, 122, 60, 9, 'url(#stBuz)');
  if (e >= 2) s += kat(102, 'url(#stBuz)');
  if (e >= 3) s += kat(82, 'url(#stGul)');
  if (e >= 4) s += kat(62, 'url(#stBuz)');
  if (e >= 5) s += '<path d="M43 122 V110 Q50 101 57 110 V122Z" fill="#92400e" stroke="#78350f"/><circle cx="54" cy="115" r="1" fill="#facc15"/>' + isikliPencere(50, 93) + isikliPencere(50, 73);
  if (e >= 6) s += '<rect x="27" y="28" width="46" height="34" rx="2" fill="url(#stGul)" stroke="#9f1239" stroke-width="1.1"/><rect x="25" y="59" width="50" height="4" rx="1.5" fill="#fff" stroke="#5b86b0" stroke-width=".9"/>';
  if (e >= 7) s += '<circle cx="50" cy="44" r="14" fill="#fffbeb" stroke="#facc15" stroke-width="2.4"/>';
  if (e >= 8) s += '<path d="M23 28 L50 4 L77 28Z" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="1.1"/><path d="M27 26.5 L50 6 L73 26.5" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  if (e >= 9) s += Array.from({length: 12}, (_, i) => `<path d="M50 32.5 V${i % 3 ? 34.5 : 36}" stroke="#7c2d12" stroke-width="${i % 3 ? .8 : 1.6}" transform="rotate(${i * 30} 50 44)"/>`).join('') + '<path d="M50 5 V-3" stroke="#a16207" stroke-width="1.2"/><circle cx="50" cy="-3" r="2" fill="#facc15" stroke="#a16207" stroke-width=".6"/>';
  if (e >= 10) s += '<circle cx="50" cy="44" r="17" fill="#fde68a" opacity=".35" class="bh-parilti"/><path class="sn-akrep" d="M50 44 V37" stroke="#1f2937" stroke-width="2.4" stroke-linecap="round"/><path class="sn-yelkovan" d="M50 44 V33.5" stroke="#1f2937" stroke-width="1.5" stroke-linecap="round"/><circle cx="50" cy="44" r="1.7" fill="#e11d48"/>';
  return yapiKutu(135, s);
}
// Dönme Dolap: 100x110. Evre 1 zemin, 2-3 ayaklar, 4 göbek, 5 kollar, 6 iç çember, 7 dış çember, 8 dört kabin, 9 sekiz kabin, 10 ışıklar yanar ve döner (kabinler dik kalır).
function dolapSvg(e){
  if (e < 1) return santiye(110, '#f472b6');
  const aci = i => i * Math.PI / 4, nok = (r, i) => [50 + r * Math.sin(aci(i)), 47 - r * Math.cos(aci(i))].map(v => +v.toFixed(1)), don = e >= 10;
  const renk = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#14b8a6', '#facc15'];
  let c = '', s = `<defs>${gecis('ddBuz', '#ffffff', '#cfe3fb')}</defs>` + duvar(16, 98, 68, 8, 'url(#ddBuz)');
  if (e >= 2) s += '<path d="M50 47 L28 98" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>';
  if (e >= 3) s += '<path d="M50 47 L72 98 M36 80 H64" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>';
  if (e >= 5) c += Array.from({length: 8}, (_, i) => `<path d="M50 47 L${nok(36, i).join(' ')}" stroke="#94a3b8" stroke-width="1.6"/>`).join('');
  if (e >= 6) c += '<circle cx="50" cy="47" r="20" fill="none" stroke="#60a5fa" stroke-width="1.8"/>';
  if (e >= 7) c += '<circle cx="50" cy="47" r="36" fill="none" stroke="#2563eb" stroke-width="3"/>';
  if (don) c += Array.from({length: 16}, (_, i) => { const a = (i + .5) * Math.PI / 8; return `<circle class="sn-yan" ${gecik(i)} cx="${(50 + 36 * Math.sin(a)).toFixed(1)}" cy="${(47 - 36 * Math.cos(a)).toFixed(1)}" r="1.7" fill="#fde047"/>`; }).join('');
  if (e >= 8) c += [0, 2, 4, 6, 1, 3, 5, 7].slice(0, e >= 9 ? 8 : 4).map(i => { const [x, y] = nok(36, i);
    return `<g${don ? ` class="sn-kabin" style="transform-origin:${x}px ${y}px"` : ''}><path d="M${x - 5} ${y + 3} Q${x} ${y - 4} ${x + 5} ${y + 3}Z" fill="${renk[i]}" stroke="#334155" stroke-width=".7"/><rect x="${x - 5}" y="${y + 3}" width="10" height="3" fill="#e0f2fe" stroke="#334155" stroke-width=".5"/><path d="M${x - 5} ${y + 6} H${x + 5} L${x + 3.6} ${y + 10} H${x - 3.6}Z" fill="${renk[i]}" stroke="#334155" stroke-width=".7"/></g>`; }).join('');
  s += `<g${don ? ' class="sn-carkdon"' : ''}>${c}</g>`;
  if (e >= 4) s += '<circle cx="50" cy="47" r="5.5" fill="#facc15" stroke="#a16207" stroke-width="1.4"/><circle cx="50" cy="47" r="2" fill="#fff"/>';
  return yapiKutu(110, s);
}
// Uzay Roketi: 100x140. Evre 1 fırlatma pisti, 2 motor, 3-5 gövde, 6 kanatçıklar, 7 pencere, 8 burun, 9 bayrak ve kule, 10 motorlar ateşlenir ve yükselir.
function roketSvg(e){
  if (e < 1) return santiye(140, '#f87171');
  const govde = (y, renk) => `<rect x="36" y="${y}" width="28" height="22" fill="${renk}" stroke="#475569" stroke-width="1.1"/><path d="M36 ${y + 11} H64" stroke="#94a3b8" stroke-width=".6"/>`;
  let r = '', s = `<defs>${gecis('rkBuz', '#ffffff', '#cfe3fb')}${gecis('rkGri', '#ffffff', '#cbd5e1')}${gecis('rkKir', '#f87171', '#b91c1c')}</defs>` + duvar(18, 127, 64, 9, 'url(#rkBuz)');
  if (e >= 9) s += '<path d="M16 127 V44 M24 127 V44 M16 44 H24 M16 58 L24 72 M16 72 L24 86 M16 86 L24 100 M16 100 L24 114 M24 62 H36 M24 92 H36" stroke="#64748b" stroke-width="1.6" fill="none"/><circle class="sn-yan" cx="20" cy="41" r="2.6" fill="#ef4444"/>';
  if (e >= 10) r += '<path class="sn-yan" d="M40 114 Q37 126 50 136 Q63 126 60 114Z" fill="#f97316"/><path d="M44 114 Q43 122 50 129 Q57 122 56 114Z" fill="#fde047"/>';
  if (e >= 2) r += '<path d="M41 106 H59 L63 115 H37Z" fill="#475569" stroke="#1e293b" stroke-width="1"/>';
  if (e >= 6) r += '<path d="M36 80 L22 104 V112 L36 104Z M64 80 L78 104 V112 L64 104Z" fill="url(#rkKir)" stroke="#7f1d1d" stroke-width="1"/>';
  if (e >= 3) r += govde(84, 'url(#rkGri)');
  if (e >= 4) r += govde(62, 'url(#rkKir)');
  if (e >= 5) r += govde(40, 'url(#rkGri)');
  if (e >= 7) r += '<circle cx="50" cy="51" r="7.5" fill="#7dd3fc" stroke="#facc15" stroke-width="2.4"/><path d="M46 49 Q48 46 51 46" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
  if (e >= 8) r += '<path d="M36 40 Q38 18 50 7 Q62 18 64 40Z" fill="url(#rkKir)" stroke="#7f1d1d" stroke-width="1.1"/><path d="M41 34 Q43 22 49 15" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7" stroke-linecap="round"/>';
  if (e >= 9) { const G = 9, x = 43.5, y = 90; r += `<rect x="${x}" y="${y}" width="${1.5 * G}" height="${G}" fill="#e30a17"/><circle cx="${x + .5 * G}" cy="${y + .5 * G}" r="${.25 * G}" fill="#fff"/><circle cx="${x + .5625 * G}" cy="${y + .5 * G}" r="${.2 * G}" fill="#e30a17"/><polygon points="${yildizNok(x + .7312 * G, y + .5 * G, .125 * G)}" fill="#fff"/>`; }
  return yapiKutu(140, s + `<g${e >= 10 ? ' class="sn-ucan"' : ''}>${r}</g>`);
}
const SANDIK_SVG = `<svg viewBox="0 0 40 30" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="12" width="20" height="13" rx="2" fill="#b45309" stroke="#78350f" stroke-width="1.2"/>
  <path d="M10 16 H30" stroke="#fbbf24" stroke-width="2"/><rect x="18" y="14" width="4" height="5" rx="1" fill="#fde047"/>
  <path d="M2 29 Q6 16 16 22 Q22 14 28 22 Q36 18 38 29Z" fill="#fff" stroke="#dbe4ef"/><circle class="bh-parilti" cx="31" cy="9" r="3.4" fill="#fde047"/><path d="M31 3 V15 M25 9 H37" stroke="#fef9c3" stroke-width="1.2" class="bh-parilti"/></svg>`;

const SUS_AD = {isik: 'Sarı ışık', isikr: 'Renkli ışık', zincir: 'Işık zinciri', top: 'Kırmızı top', topm: 'Mavi top', gumus: 'Gümüş top', topa: 'Altın top',
  kar: 'Kar tanesi', sarkit: 'Buz sarkıtı', kozalak: 'Kozalak', kalp: 'Kalp', ykucuk: 'Küçük yıldız', kurdele: 'Kurdele', fener: 'Fener', bayrak: 'Bayrak', yildiz: 'Tepe yıldızı'};
const yildizYol = (x, y, r, ic = .42) => Array.from({length: 10}, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * ic : r; return `${(x + q * Math.cos(a)).toFixed(2)},${(y + q * Math.sin(a)).toFixed(2)}`; }).join(' ');
const gecik = i => `style="animation-delay:-${(i * .53 % 1.6).toFixed(2)}s"`;
const top3 = (x, y, renk, kenar = '#fff') => `<circle cx="${x}" cy="${y}" r="3.2" fill="${renk}" stroke="${kenar}" stroke-width=".6"/><circle cx="${x - 1}" cy="${y - 1}" r=".9" fill="#fff" opacity=".75"/>`;
function susCiz(t, x, y, i){
  switch (t) {
    case 'isik': return `<g class="sn-yan" ${gecik(i)}><circle cx="${x}" cy="${y}" r="3.6" fill="#fde68a" opacity=".5"/><circle cx="${x}" cy="${y}" r="1.9" fill="#fef08a"/></g>`;
    case 'isikr': return `<circle class="sn-yan" ${gecik(i)} cx="${x}" cy="${y}" r="3.6" fill="#fff" opacity=".35"/><circle class="sn-renk" ${gecik(i)} cx="${x}" cy="${y}" r="2.1" fill="#f87171"/>`;
    case 'top': return top3(x, y, '#ef4444');
    case 'topm': return top3(x, y, '#3b82f6');
    case 'gumus': return top3(x, y, '#cbd5e1', '#64748b');
    case 'topa': return `<circle class="sn-yan" ${gecik(i)} cx="${x}" cy="${y}" r="4.2" fill="#fde68a" opacity=".35"/>` + top3(x, y, '#f59e0b', '#fde68a');
    case 'kar': return `<path d="M${x} ${y - 3.4} V${y + 3.4} M${x - 2.9} ${y - 1.7} L${x + 2.9} ${y + 1.7} M${x - 2.9} ${y + 1.7} L${x + 2.9} ${y - 1.7}" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>`;
    case 'sarkit': return `<path d="M${x - 2.4} ${y - 3} H${x + 2.4} L${x + .6} ${y + 1.5} L${x} ${y + 3.8} L${x - .6} ${y + 1.5}Z" fill="#e0f2fe" stroke="#7dd3fc" stroke-width=".6"/>`;
    case 'kozalak': return `<ellipse cx="${x}" cy="${y + .4}" rx="2.3" ry="3.3" fill="#92400e"/><path d="M${x - 2} ${y - .8} Q${x} ${y + .4} ${x + 2} ${y - .8} M${x - 2.1} ${y + 1.2} Q${x} ${y + 2.4} ${x + 2.1} ${y + 1.2}" stroke="#d97706" stroke-width=".6" fill="none"/>`;
    case 'kalp': return `<path d="M${x} ${y + 3} C${x - 4.4} ${y} ${x - 3} ${y - 3.6} ${x} ${y - 1.4} C${x + 3} ${y - 3.6} ${x + 4.4} ${y} ${x} ${y + 3}Z" fill="#ec4899" stroke="#fff" stroke-width=".5"/>`;
    case 'ykucuk': return `<polygon points="${yildizYol(x, y, 3.6)}" fill="#fde047" stroke="#ca8a04" stroke-width=".5"/>`;
    case 'kurdele': return `<path d="M${x} ${y} L${x - 3.6} ${y - 2.2} V${y + 2.2}Z M${x} ${y} L${x + 3.6} ${y - 2.2} V${y + 2.2}Z M${x} ${y} L${x - 1.6} ${y + 3.6} M${x} ${y} L${x + 1.6} ${y + 3.6}" fill="#e11d48" stroke="#e11d48" stroke-width=".8" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="1" fill="#fda4af"/>`;
    case 'fener': return `<rect x="${x - .8}" y="${y - 4.4}" width="1.6" height="1.4" fill="#fde047"/><rect x="${x - 2.2}" y="${y - 3}" width="4.4" height="5.6" rx="1.3" fill="#dc2626" stroke="#fde047" stroke-width=".7"/><rect class="sn-yan" ${gecik(i)} x="${x - 1}" y="${y - 1.6}" width="2" height="2.8" rx=".6" fill="#fef08a"/>`;
    case 'bayrak': { const G = 4.2, bx = x - .3 * G, by = y - .75 * G;
      return `<path d="M${bx} ${by - .6} V${by + 2.4 * G}" stroke="#64748b" stroke-width=".6"/><rect x="${bx}" y="${by}" width="${1.5 * G}" height="${G}" fill="#e30a17"/><circle cx="${bx + .5 * G}" cy="${by + .5 * G}" r="${.25 * G}" fill="#fff"/><circle cx="${bx + .5625 * G}" cy="${by + .5 * G}" r="${.2 * G}" fill="#e30a17"/><polygon points="${yildizNok(bx + .7312 * G, by + .5 * G, .125 * G)}" fill="#fff"/>`; }
  }
  return '';
}
// Işık zinciri: katın üstünden sarkan kavis, üstünde sırayla yanıp sönen ampuller (süslerin arkasında çizilir)
function zincirCiz(k){
  const yb = 86 - 24 * k, w = (32 - 8 * k) * .72, y0 = yb - 15, renk = ['#f87171', '#fde047', '#4ade80', '#60a5fa', '#f472b6'];
  const nok = t => [32 - w + 2 * w * t, y0 + 6 * 4 * t * (1 - t) - 2 * t];
  let s = `<path d="M${nok(0)} Q32 ${y0 + 12 - 1} ${nok(1)}" stroke="#334155" stroke-width=".5" fill="none" opacity=".7"/>`;
  for (let i = 0; i <= 6; i++) { const [x, y] = nok(i / 6); s += `<circle class="sn-yan" ${gecik(i + k * 3)} cx="${x.toFixed(1)}" cy="${(y + 1).toFixed(1)}" r="1.4" fill="${renk[(i + k) % 5]}"/>`; }
  return s;
}
const tepeYildiz = () => `<circle class="sn-yan" cx="32" cy="3" r="8.5" fill="#fde68a" opacity=".4"/><polygon points="${yildizYol(32, 3, 6.6, .4)}" fill="#facc15" stroke="#b45309" stroke-width=".6"/>`;
function camSvg(kayit){
  const {yer, zincir, yildiz} = camYerlesim(kayit);
  return CAM_SVG.replace('</svg>', Array.from({length: zincir}, (_, k) => zincirCiz(k)).join('') +
    yer.map(([t, y, i]) => susCiz(t, CAM_YUVA[y][0], CAM_YUVA[y][1], i)).join('') + (yildiz ? tepeYildiz() : '') + '</svg>');
}
const susIkon = t => `<svg viewBox="${t === 'zincir' ? '8 52 48 22' : t === 'yildiz' ? '24 -5 16 16' : '-5 -5 10 10'}" width="20" height="18" aria-hidden="true">${t === 'zincir' ? zincirCiz(0) : t === 'yildiz' ? tepeYildiz() : susCiz(t, 0, 0, 0)}</svg>`;
// Öğretmen bahçede kendi şubelerinin hepsini görür, girişte sorulmaz; çama ya da yapıya bakarken hangi şubeninkini göreceğini seçer (subeyeBak). Öğrenci kendi şubesini görür.
let senlikSecim = '';
const ogrSubeleri = () => { const og = ogretmen(oyuncu); if (!og) return []; const l = og.senlik || og.siniflar; return l && l.length ? l.slice() : [...bahceSubeler().keys()].sort(); };   // senlik: öğretmenin şenlikte seçeceği şubeler (tek şube: sorulmaz)
const cokSubeli = () => ogrSubeleri().length > 1;
function benimSube(){
  if (!ogretmen(oyuncu)) return bahceSube(oyuncu);
  const l = ogrSubeleri(), kayitli = localStorage.getItem('senlik_sube_' + oyuncu);
  if (!l.includes(senlikSecim)) senlikSecim = l.includes(kayitli) ? kayitli : l[0] || bahceSube(oyuncu);
  return senlikSecim;
}
const kayitSube = r => ogretmen(r.name) && r.sube ? r.sube : bahceSube(r.name);
const camKayit = () => { const c = benimSube(); return dolap.filter(r => r && r.islem === 'susle' && SUS_FIYAT[r.sus] && kayitSube(r) === c).sort((a, z) => a.ts - z.ts); };
const camEtiket = () => { const c = benimSube(); return `<span class="bh-kale-ad">🌲 ${c ? esc(c) + ' ' : ''}Çam Ağacı</span>`; };
function camCiz(B){ const k = camKayit(); B.sen.camSay = k.length; B.sen.cam.innerHTML = camSvg(k) + camEtiket(); }
function camAdlar(kayit){
  const l = camKatilim(bahceSubeAdlari(benimSube()), kayit, bahceKim), say = {}; l.forEach(({ad}) => say[kisaAd(ad)] = (say[kisaAd(ad)] || 0) + 1);
  const yaz = ad => ogretmen(ad) ? ogretmen(ad).etiket : say[kisaAd(ad)] > 1 ? ad : kisaAd(ad);   // kısa adı aynı olanlar tam adıyla
  return `<span class="sn-adlar" role="list">${l.map(({ad, sus}) => `<span role="listitem" class="${bahceKim(ad) === bahceKim(oyuncu) ? 'ben' : ''}"><b>${esc(yaz(ad))}</b>` +
    (sus.length ? sus.slice(0, 3).map(susIkon).join('') + (sus.length > 3 ? `<i>+${sus.length - 3}</i>` : '') : '<u></u>') + '</span>').join('')}</span>`;
}
async function camAc(B){
  if (penAcik()) return; oyuncuyuDurdur(B);
  const og = ogretmen(oyuncu), bedava = hoca(oyuncu), kayit = camKayit(), yildizVar = kayit.some(r => r.sus === TEPE);
  const tur = Object.keys(SUS_AD).filter(k => SUS_FIYAT[k] && (k !== TEPE || !yildizVar));
  let sec = tur[0];
  const cevap = pencere({ikon: '🌲', baslik: `${benimSube() || 'Şube'} Çam Ağacı`, metin: `<span class="sn-cam-sayfa"><span class="sn-cam-buyuk">${camSvg(kayit)}</span>${camAdlar(kayit)}</span>` +
    (kayit.length ? 'Şubenin çamını birlikte süsleyin!' : 'Çam henüz süssüz. İlk süsü sen tak!') + ' İstersen jetonunla bir süs al, şubedeki herkes ağaçta görsün.' +
    `<span class="sn-yazi sn-sus">${tur.map(k => `<button type="button" data-s="${k}" aria-pressed="${k === sec}">${susIkon(k)}${SUS_AD[k]} <i>${SUS_FIYAT[k]}</i></button>`).join('')}</span>` +
    (yildizVar ? '' : '<small>Tepe yıldızı en tepeye bir kez takılır; şubede ilk takan sen ol!</small>'),
    dugmeler: [{yazi: 'Vazgeç', deger: false}, ...BASKA_SUBE(), {yazi: 'Süsü tak', tur: 'ana', deger: true}]});
  document.querySelectorAll('.pen .sn-yazi button').forEach(d => d.onclick = () => { sec = d.dataset.s; sesTik(); document.querySelectorAll('.pen .sn-yazi button').forEach(x => x.setAttribute('aria-pressed', x === d)); });
  const c = await cevap; if (!c || bahce !== B) return;
  if (c === 'sube') return subeyeBak(B);
  const fiyat = SUS_FIYAT[sec];
  if (!bedava && bahceBakiye() < fiyat) { bildir(`${SUS_AD[sec]} ${fiyat} jeton; jetonun yetmiyor. Oyun oynayıp jeton topla!`, 'kotu'); return; }
  if (sec === TEPE && camKayit().some(r => r.sus === TEPE)) { bildir('Tepe yıldızı az önce takıldı!', 'kotu'); return; }
  bahceHarca(bedava ? 0 : fiyat, og ? {islem: 'susle', sus: sec, sube: benimSube()} : {islem: 'susle', sus: sec});
  camCiz(B); sesJeton(); puf(B, YER.cam[0] * B.W, (YER.cam[1] - .12) * B.H);
  const daha = await pencere({ikon: '🌲', baslik: 'Süs takıldı!', metin: `<span class="bh-ks-on sn-cam-on">${camSvg(camKayit())}</span>${SUS_AD[sec]} şubenin çamında. Teşekkürler!`,
    dugmeler: [{yazi: 'Tamam', deger: false}, {yazi: 'Bir süs daha', tur: 'ana', deger: true}]});
  if (daha && bahce === B) camAc(B);
}
const BASKA_SUBE = tur => cokSubeli() ? [{yazi: 'Başka sınıf', deger: 'sube', tur}] : [];
// Çam ağacını (y yoksa) ya da yapıyı açar; birden çok şubesi olan öğretmene önce hangi sınıfınki diye sorar.
async function subeyeBak(B, y){
  if (penAcik()) return;
  const ac = b => y ? yapilarAc(b, y) : camAc(b), su = benimSube(); if (!cokSubeli()) return ac(B);
  oyuncuyuDurdur(B);
  const cevap = pencere({ikon: y ? y.ikon : '🌲', baslik: `Hangi sınıfın ${y ? y.belirtme : 'çam ağacını'} görmek istersin?`,
    dugmeler: [{yazi: 'Vazgeç', deger: false}, ...ogrSubeleri().map(x => ({yazi: x, tur: x === su ? 'ana' : '', deger: x}))]});
  const dz = [...document.querySelectorAll('.pen-dug')].pop(); if (dz) dz.classList.add('sn-sube-dug');   // 6-A gibi adlar iki satıra bölünmesin
  const c = await cevap;
  if (!c || bahce !== B) return;
  senlikSecim = c; localStorage.setItem('senlik_sube_' + oyuncu, c);
  if (c !== su) await bahceKur(false);   // çam, kazanılmış yapılar ve köşedeki çamlar şubeye göre değişir
  if (bahce && bahce.sen) ac(bahce);
}

let fisekGorulen = Date.now() - 15000;   // bahçe yeniden kurulsa da aynı fişek iki kez gösterilmez
const SENLIK_STIL = `
.bahce-ic h2:has(+ .sn-dug){margin-right:0}
.sn-dug{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-right:auto}
.sn-dug button{display:flex;align-items:center;gap:5px;padding:6px 13px;border:2px solid rgba(255,255,255,.85);border-radius:999px;background:linear-gradient(180deg,#1e40af,#1e3a8a);color:#fff;
  font:800 13px/1.1 system-ui,sans-serif;box-shadow:0 3px 10px rgba(15,23,42,.35);cursor:pointer;position:relative}
.sn-dug button b{font-size:16px;line-height:1}
.sn-dug button.yanson::after{content:'';position:absolute;right:-3px;top:-3px;width:12px;height:12px;border-radius:50%;background:#ef4444;border:2px solid #fff;animation:snNabiz 1.2s infinite}
@keyframes snNabiz{50%{transform:scale(1.35)}}
.bh-kale-ad{position:absolute;left:50%;bottom:100%;transform:translateX(-50%);white-space:nowrap;font:800 10px/1.3 system-ui,sans-serif;color:#fff;background:#1d4ed8;padding:1px 7px;border-radius:8px;box-shadow:0 2px 6px rgba(0,0,0,.25)}
.sn-takvim{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin:8px 0}
.sn-takvim i{font-style:normal;font-size:.7rem;color:#93c5fd;font-weight:900}
.sn-takvim span{display:grid;place-items:center;aspect-ratio:1;border-radius:9px;background:rgba(255,255,255,.08);font:800 .85rem system-ui,sans-serif;color:#cbd5e1;position:relative}
.sn-takvim span.izin{background:rgba(255,255,255,.03);color:#64748b}
.sn-takvim span.acik{background:linear-gradient(180deg,#34d399,#059669);color:#fff}
.sn-takvim span.acik::after{content:'✓';position:absolute;right:2px;top:0;font-size:.6rem}
.sn-takvim span.bugun{outline:3px solid #fde68a;color:#fff;background:#1d4ed8;animation:snNabiz 1.4s infinite}
.sn-takvim span.bugun.acik{animation:none;background:linear-gradient(180deg,#34d399,#059669)}
.sn-takvim span.bos{background:transparent}
.sn-gunler{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin:4px 0 12px}
.sn-gunler>span{position:relative;display:grid;gap:1px;padding:7px 1px;border-radius:11px;background:rgba(255,255,255,.08);color:#cbd5e1;line-height:1.15}
.sn-gunler i{font-style:normal;font-size:.62rem;font-weight:800;white-space:nowrap}.sn-gunler b{font-size:1.02rem}
.sn-gunler .acik{background:linear-gradient(180deg,#34d399,#059669);color:#fff}.sn-gunler .acik b{color:#fff}.sn-gunler .acik::after{content:'✓';position:absolute;right:3px;top:-7px;font-size:.8rem;font-weight:900}
.sn-gunler .bugun{background:#1d4ed8;color:#fff;outline:3px solid #fde68a;animation:snNabiz 1.4s infinite}
.sn-gunler em{position:absolute;right:-3px;bottom:-9px;font-style:normal;font-size:1rem}
.sn-not{display:block;margin-top:8px;font-size:.84rem;line-height:1.4;opacity:.9}
.sn-seri{display:block;margin-top:4px;color:#fde68a;font-weight:900}
.sn-sube{display:grid;grid-template-columns:3.4em 1fr 3.2em;align-items:center;gap:8px;margin:6px 0;text-align:left;font-weight:800}
.sn-sube.ben{color:#fde68a}
.sn-sube u{text-decoration:none;display:block;height:12px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden}
.sn-sube u b{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#60a5fa,#a5f3fc)}
.sn-sube.tam u b{background:linear-gradient(90deg,#fbbf24,#fde68a)}
.sn-yazi{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:8px}
.sn-yazi button{padding:6px 12px;border-radius:999px;border:2px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font:800 .85rem system-ui,sans-serif;cursor:pointer}
.sn-sube-dug{flex-wrap:wrap;justify-content:center}.sn-sube-dug .btn{flex:1 0 64px;white-space:nowrap;padding-left:8px;padding-right:8px}
.sn-sus button{display:inline-flex;align-items:center;gap:4px;padding:4px 10px}.sn-sus button i{font-style:normal;color:#fde68a;font-weight:900}.sn-sus button[aria-pressed="true"] i{color:#92400e}
@keyframes snYan{0%,100%{opacity:1}50%{opacity:.2}}
@keyframes snRenk{0%,100%{fill:#f87171}25%{fill:#fde047}50%{fill:#4ade80}75%{fill:#60a5fa}}
.sn-yan{animation:snYan 1.6s ease-in-out infinite}.sn-renk{animation:snRenk 3.2s linear infinite}
.sn-yazi button[aria-pressed="true"]{background:#fde68a;color:#422006;border-color:#fde68a}
.bh-ks-on.sn-cam-on{width:96px;height:150px}
.pen:has(.sn-cam-sayfa){width:min(1000px,100%);gap:8px;padding:18px 24px}.pen:has(.sn-cam-sayfa) .pen-ikon{display:none}.pen:has(.sn-cam-sayfa) p{width:100%;font-size:.95rem}
.pen:has(.sn-cam-sayfa) .pen-dug{position:sticky;bottom:-19px;padding:8px 0;margin:0;background:#121c45;z-index:1}
.sn-cam-sayfa{display:grid;grid-template-columns:minmax(200px,3fr) 7fr;gap:18px;align-items:center;margin-bottom:8px}
.sn-cam-buyuk{display:block;height:min(46vh,380px)}.sn-cam-buyuk svg{width:100%;height:100%;overflow:visible}
.sn-adlar{display:grid;grid-template-columns:repeat(auto-fill,minmax(185px,1fr));gap:5px}
.sn-adlar>span{display:flex;align-items:center;gap:2px;min-height:30px;padding:3px 9px;border-radius:10px;background:rgba(255,255,255,.08);text-align:left;color:#fff;font:800 .88rem/1.2 system-ui,sans-serif}
.pen .sn-adlar b{flex:1;min-width:0;overflow-wrap:anywhere;color:inherit}.sn-adlar svg{flex:none}.sn-adlar i{font-style:normal;font-size:.75rem;color:#fde68a}
.sn-adlar u{width:14px;height:14px;border-radius:50%;border:2px dashed rgba(255,255,255,.3)}
.sn-adlar .ben{background:rgba(253,230,138,.14);box-shadow:inset 0 0 0 2px #fde68a;color:#fde68a}
.sn-adlar .sn-yan,.sn-adlar .sn-renk{animation:none}
@media (max-width:767px){.pen:has(.sn-cam-sayfa){padding:14px 12px}.pen:has(.sn-cam-sayfa) .pen-dug{bottom:-15px}.sn-cam-sayfa{grid-template-columns:1fr;gap:12px}.sn-cam-buyuk{height:210px;margin-top:8px}.sn-adlar{grid-template-columns:repeat(auto-fill,minmax(145px,1fr))}.sn-adlar>span{gap:0;padding:3px 6px;font-size:.8rem}.sn-adlar svg{width:14px;height:14px}}
.bh-kale .bh-kale-ad{bottom:auto;top:100%;left:auto;right:4px;transform:none;margin-top:2px}
.bh-kale.bh-sol .bh-kale-ad{right:auto;left:4px}
.bh-kale.bh-orta .bh-kale-ad{left:50%;right:auto;transform:translateX(-50%)}
.sn-kanat{transform-origin:50px 42px;animation:snDon 9s linear infinite}
@keyframes snDon{to{transform:rotate(360deg)}}
.sn-akrep,.sn-yelkovan{transform-origin:50px 44px;animation:snDon 96s linear infinite}.sn-yelkovan{animation-duration:8s}
.sn-carkdon{transform-origin:50px 47px;animation:snDon 24s linear infinite}.sn-kabin{animation:snDon 24s linear infinite reverse}
.sn-ucan{animation:snUcan 4s ease-in-out infinite alternate}
@keyframes snUcan{from{transform:translateY(-2px)}to{transform:translateY(-10px)}}
.saha>canvas.sn-fisek{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5002}
.sn-mesaj{position:absolute;left:50%;top:8%;transform:translateX(-50%);z-index:5003;max-width:70%;padding:8px 18px;border-radius:999px;background:rgba(15,23,42,.78);color:#fde68a;
  font:900 15px/1.3 system-ui,sans-serif;text-align:center;border:2px solid #fde68a;pointer-events:none;animation:snMesaj 5.5s ease forwards}
@keyframes snMesaj{0%{opacity:0;transform:translate(-50%,10px)}10%,80%{opacity:1;transform:translate(-50%,0)}100%{opacity:0}}
.saha.sn-kutla .ogr{animation:snZipla .4s ease-out infinite alternate}.saha.sn-kutla .ogr:nth-child(3n){animation-delay:-.15s}.saha.sn-kutla .ogr:nth-child(3n+1){animation-delay:-.3s}
@keyframes snZipla{to{translate:0 -30%}}
@media (max-width:767px){.bh-orta .bh-kale-ad span{display:none}.sn-dug{gap:5px}.sn-dug button{padding:4px 9px;font-size:11px}.sn-mesaj{font-size:12px}}
@media (max-width:1100px),(max-height:560px){.sn-dug button span{display:none}.sn-dug button{padding:4px 9px}.sn-dug button b{font-size:17px}}
@media (prefers-reduced-motion:reduce){.sn-dug button.yanson::after,.sn-takvim span.bugun,.sn-gunler .bugun,.sn-yan,.sn-renk,.sn-kanat,.sn-akrep,.sn-yelkovan,.sn-carkdon,.sn-kabin,.sn-ucan,.saha.sn-kutla .ogr{animation:none}}`;
if (typeof document !== 'undefined') document.head.insertAdjacentHTML('beforeend', `<style>${SENLIK_STIL}</style>`);

const benimKayitlar = islem => dolap.filter(r => r && r.name === oyuncu && r.islem === islem);
const odulAlindi = (tur, anahtar) => benimKayitlar('odul').some(r => r.tur === tur && r.anahtar === anahtar);
const takvimAcilan = () => new Set(benimKayitlar('odul').filter(r => r.tur === 'takvim').map(r => r.anahtar));
// Dolap gelmeden (5. sınıfta sayfa açılırken) bugün toplanmış mı bilinmez. Öğretmen de toplar: jetonu sınırsız, ekranı ve seriyi görmesi için.
const takvimAcilir = () => senlikMi() && (!db || dolap.length > 0) && !takvimAcilan().has(gunAnahtar());
const penAcik = () => !!document.querySelector('.pen-arka');
function oyuncuyuDurdur(B){ tuslar.clear(); B.hedef = null; B.P.vx = B.P.vy = 0; }
function odulVer(tur, anahtar, miktar, ek){
  dolapYaz(Object.assign({islem: 'odul', tur, anahtar, miktar}, ek));
  if (miktar > 0 && !hoca(oyuncu)) bahceOdul(miktar, 'senlik');
}

function senlikKur(B, ilk){
  const {W, H, b} = B, saha = $('saha'), kw = Math.min(b * 3, .1 * W);
  B.yapi = yapiGorunen().map(y => { const kose = y.ayak < .3, w = kose ? kw : kw * .8;   // orta yerler dar
    return {y, yakin: true, el: B.dekor('bh-kale' + (y.yer < .1 ? ' bh-sol' : !kose ? ' bh-orta' : ''), y.yer * W, y.ayak * H, w, w * y.boy, '')}; });
  yapiCiz(B);
  if (!B.sn) {   // şenlik bitti: 7 Mart'a kadar yalnız kazanılmış yapılar durur; son hafta alınamamış ödüller girişte verilir
    if (ilk) setTimeout(async () => { if (bahce !== B || penAcik()) return; for (const o of B.yapi.filter(odulVar)) await yapiOdulAl(B, o.y); }, 1200);
    return;
  }
  const cam = B.dekor('bh-cam', YER.cam[0] * W, YER.cam[1] * H, b * 2.6, b * 4.06, '');
  B.sen = {cam, camYakin: true, camSay: 0, sandik: [], sandikYakin: -1, fisekCv: null, parca: [], roket: [], fisekSure: 0, kontrol: 1.6, adlar: new Set(bahceAdlari())};
  camCiz(B);
  // Kar hazinesi: bugünün sandıkları; açılmış olanlar görünmez
  const gun = gunAnahtar();
  hazineYerleri(bahceKim(oyuncu), gun).forEach((i, n) => {
    if (odulAlindi('hazine', gun + '#' + n)) return;
    const [x, y] = HAZINE_YER[i], el = B.dekor('bh-sandik', x * W, y * H + b * .05, b * .75, b * .56, SANDIK_SVG);
    B.sen.sandik.push({n, x: x * W, y: y * H, el});
  });
  const d = document.createElement('div'), yp = yapiSimdi(); d.className = 'sn-dug';
  d.innerHTML = '<button type="button" data-sn="takvim" title="Kış Takvimi"><b>📅</b><span>Kış Takvimi</span></button>' + `<button type="button" data-sn="kale" title="${yp.baslik}"><b>${yp.ikon}</b><span>${yp.dugme}</span></button>` + '<button type="button" data-sn="fisek" title="Havai Fişek"><b>🎆</b><span>Havai Fişek</span></button>';
  d.addEventListener('pointerdown', e => e.stopPropagation());   // düğmeye basmak oyuncuyu yürütmesin
  d.querySelector('[data-sn="takvim"]').onclick = () => takvimAcilir() ? takvimTopla(B) : takvimAc(B);
  d.querySelector('[data-sn="kale"]').onclick = () => subeyeBak(B, yapiSimdi());
  d.querySelector('[data-sn="fisek"]').onclick = () => fisekAl(B);
  if (typeof yeniYilDugme === 'function') yeniYilDugme(d);   // geri sayım ve müzik (yeni_yil.js)
  // düğmeler bahçenin üstünde, başlığın yanında: sahadaki hiçbir şeyin önünü kapatmasın
  document.querySelectorAll('.sn-dug').forEach(e => e.remove());
  const baslik = saha.closest('.bahce-ic') && saha.closest('.bahce-ic').querySelector('h2');
  if (baslik) baslik.after(d); else saha.appendChild(d);
  B.sen.dug = d;
  if (bahceOlcu()[0] !== W || bahceOlcu()[1] !== H) requestAnimationFrame(() => { if (bahce === B) bahceKur(false); });   // düğmeler başlığı uzattıysa bahçe yeni boyuta göre kurulsun
  isaretYenile(B);
  const cv = document.createElement('canvas'); cv.className = 'sn-fisek'; cv.width = W; cv.height = H; saha.appendChild(cv); B.sen.fisekCv = cv;
  if (ilk) bilgiSirada = false;
  if (ilk) setTimeout(async () => { try { let G = bahce; if (!G || !G.sen || penAcik()) return;   // bahçe bu arada yeniden kurulmuş olabilir
    await takvimTopla(G); G = bahce; if (!G || !G.sen || penAcik()) return;
    if (odulBekleyen(G)) await yapiOdulAl(G, odulBekleyen(G).y); } finally { bilgiSirada = true; } }, 1200);   // haftanın bilgisi en son gelir (senlikAdim)
}
// Girişte bilgi (kişi başı günde bir, bu cihazda; öğretmene de): haftanın ödülü katlıysa o, yoksa geçen haftanın yapısını bitirmemiş şubeye o.
let bilgiSirada = false;   // girişteki öbür pencereler (günlük jeton, ödül) bitti
function haftaBilgi(B){
  if (!bilgiSirada || (db && !dolap.length)) return; bilgiSirada = false;   // dolap gelmeden kimin neyi bitirdiği bilinmez
  const k = 'senlik_bilgi_' + oyuncu + '_' + gunAnahtar(); if (localStorage.getItem(k)) return;
  const kt = YAPILAR.find(y => yapiAktif(y) && y.kat), kd = kt && yapiDurum(kt), bek = devamBekleyen();
  if (!bek && (!kt || kd.bitti)) return;
  localStorage.setItem(k, '1'); oyuncuyuDurdur(B);
  if (kt && !kd.bitti) return pencere({ikon: kt.ikon, baslik: `${kt.ad} ödülü bu hafta ${katYazi(kt.kat)}!`,
    metin: `Yalnız bu haftaya özel. ${odulYazi(kt.kat)}<small class="sn-not">${kd.ben ? `${esc(kd.sube)} ${kt.sahip}: %${Math.floor(kd.ben.oran * 100)}. ` : ''}Şubende oynanan her oyun bir ${kt.blok} ekler. Son gün <b>${gunYazi(kt.bitis - 1)}</b>.${yarimNot(kt)}</small>`});
  const [y, d] = bek;
  pencere({ikon: y.ikon, baslik: d.acik ? `${y.ad}: devam zamanı!` : `${y.ad} yarım kaldı, ama bitmedi!`, metin: devamYazi(y, d)});
}
function isaretYenile(B){ const t = B.sen && B.sen.dug && B.sen.dug.querySelector('[data-sn="takvim"]'); if (t) t.classList.toggle('yanson', takvimAcilir()); }
const yapiSonraki = y => YAPILAR[YAPILAR.indexOf(y) + 1];
// Geçen haftanın yapısı: bu hafta da bahçede durur; şube bu haftanınkini bitirince oynanan oyunlar ona da sayılır.
const yapiDevam = y => !yapiAktif(y) && !!yapiSonraki(y) && yapiAktif(yapiSonraki(y));
// an: şube -> yapıyı bitirdiği an (hedefi dolduran oyun ya da ödül kaydı, hangisi önceyse). uzat: sonraki yapıyı bitirenlere uzatma (yalnız bir adım).
function yapiDurum(y, uzat = true){
  const bitiren = new Map(), kayitTs = new Map();
  dolap.filter(r => r && r.islem === 'odul' && r.tur === 'kale' && r.anahtar === y.id).sort((a, b) => a.ts - b.ts)
    .forEach(r => { const c = r.sube || bahceSube(r.name); if (!bitiren.get(c)) bitiren.set(c, r.sira > 0 ? r.sira : 0); if (!kayitTs.has(c)) kayitTs.set(c, r.ts); });
  const s = yapiSonraki(y), uzatma = new Map();
  if (uzat && s && Date.now() >= s.bas) yapiDurum(s, false).an.forEach((t, c) => uzatma.set(c, [t + 1, s.bitis]));
  const ilerleme = kaleIlerleme(bahceOyunlar(y.bas), bahceSubeler(), y, bitiren, uzatma, KALE_KISI[bahceSinifNo]), sube = benimSube(), ben = ilerleme.get(sube), an = new Map();
  ilerleme.forEach((v, c) => { const t = Math.min(v.an, kayitTs.get(c) ?? Infinity); if (t < Infinity) an.set(c, t); });
  return {ilerleme, sube, ben, bitti: !!ben && ben.oran >= 1, an, acik: uzatma.has(sube)};   // acik: şubenin uzatması başladı
}
// Bahçede duran yapılar: bu hafta yapılan, geçen haftadan kalan ve şubenin bitirdikleri. bahce.js oradaki çamı buna göre çizmez.
const yapiGorunen = () => YAPILAR.filter(y => yapiAktif(y) || yapiDevam(y) || (Date.now() >= y.bas && yapiDurum(y).bitti));
function yapiCiz(B){
  B.yapi.forEach(o => {
    const {y} = o, {sube, ben, bitti, acik} = yapiDurum(y), kilit = !bitti && yapiDevam(y) && !acik; o.bitti = bitti;
    o.el.innerHTML = y.ciz(ben ? kaleEvre(ben.oran) : 3) + `<span class="bh-kale-ad">${bitti ? '🏆' : kilit ? '🔒' : y.ikon} ${ben ? `${esc(sube)} <span>${y.sahip}</span>${bitti ? '' : ` · %${Math.floor(ben.oran * 100)}`}` : y.ad}</span>`;
  });
}
// Yarım kalan yapının bilgisi: önce bu haftanın yapısı bitecek, sonra kaldığı yerden sürer (d = yapiDurum(y)).
function devamYazi(y, d){
  const s = yapiSonraki(y), yuzde = `%${Math.floor((d.ben ? d.ben.oran : 0) * 100)}`, son = gunYazi(s.bitis - 1);
  return d.acik ? `${s.ikon} ${s.ad} bitti, aferin! Şimdi şubende oynanan her oyun ${y.yonelme} bir ${y.blok} ekliyor; ${y.yalin} kaldığınız yerden sürüyor (${yuzde}). Son gün <b>${son}</b>. Bitince ${y.son}, ödülünü de alırsınız!`
    : `Şubenizin ${y.iye} geçen hafta yarım kaldı (${yuzde}). Üzülmeyin, kaldığınız yerden tamamlayabilirsiniz! Önce bu haftanın yapısını (${s.ikon} ${s.ad}) bitirin; ondan sonra oynanan her oyun ${y.yonelme} bir ${y.blok} ekler. Son gün <b>${son}</b>. Bitirirseniz ödülünü de alırsınız!`;
}
const devamBekleyen = () => YAPILAR.filter(yapiDevam).map(y => [y, yapiDurum(y)]).find(([, d]) => d.ben && !d.bitti);
const odulVar = o => o.bitti && !ogretmen(oyuncu) && !odulAlindi('kale', o.y.id);
const odulBekleyen = B => B.yapi.find(odulVar);
async function yapiOdulAl(B, y){
  oyuncuyuDurdur(B);
  const {sube, ben: {sira}, an} = yapiDurum(y), jeton = yapiOdul(sira, yapiKat(y, an.get(sube)));
  odulVer('kale', y.id, jeton, {sube, sira}); sesJeton();
  const c = await pencere({ikon: y.ikon, baslik: y.tamam, metin: `${y.tamamYazi} ${sira === 1 ? 'İlk bitiren şube siz oldunuz!' : `Şubeler arasında ${sira}. oldunuz!`} Sana <b>${jeton} jeton</b>. Bu ${y.yalin} kış boyunca bahçenizde kalacak.`, dugmeler: B.sen ? KUTLA_DUGME('Sonra') : undefined});
  if (c) kutla(y);
}
// Kutlama: havai fişek, konfeti, herkes zıplar. Şubenin bahçedeki öbür ekranları kayıttan görür; kişi başı dakikada en çok bir kayıt yazılır (veritabanı şişmesin).
const KUTLA_DUGME = kapat => [{yazi: kapat, deger: false}, {yazi: '🎉 Kutla!', tur: 'ana', deger: true}];
const gosteriGorunur = (r, sube, adlar) => r.islem === 'fisek' ? r.name === oyuncu || adlar.has(r.name) : r.islem === 'kutla' && !!sube && kayitSube(r) === sube;
function kutla(y){
  const B = bahce; if (!B || !B.sen) return;   // pencere açıkken bahçe yeniden kurulmuş olabilir
  if (!benimKayitlar('kutla').some(r => r.ts > Date.now() - 60000)) { const kayit = {islem: 'kutla', sube: benimSube(), yapi: y.id}; dolapYaz(kayit); fisekGorulen = Math.max(fisekGorulen, kayit.ts); }
  kutlaGoster(B, oyuncu, y); [523, 659, 784, 1047, 784, 1047].forEach((n, i) => nota(n, i * .13, .35, 'triangle', .1));
}
let kutlaSay = 0;
function kutlaGoster(B, ad, y, sube = benimSube()){
  const S = B.sen, {W, H} = B, saha = $('saha');
  fisekGoster(B, ad, `${y.biz} bitirdik, yaşasın ${sube}!`, 12);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && S.parca.length < 1500) for (let i = 0; i < 140; i++) S.parca.push({x: W * Math.random(), y: -H * 1.6 * Math.random(), vx: W * (.06 * Math.random() - .03), vy: H * .2, o: 1, sol: .13, kagit: true, renk: FISEK_RENK[i % FISEK_RENK.length]});
  S.fisekSure = 8; saha.classList.add('sn-kutla'); clearTimeout(kutlaSay); kutlaSay = setTimeout(() => saha.classList.remove('sn-kutla'), 8000);
}
const gunYazi = t => new Date(t).toLocaleDateString('tr-TR', {day: 'numeric', month: 'long', weekday: 'long'});
// Geçen haftanın yapısı yarımsa y'nin (bu haftanınki) penceresine eklenen not
function yarimNot(y){
  const once = YAPILAR[YAPILAR.indexOf(y) - 1], od = once && yapiDevam(once) && yapiDurum(once);
  return od && od.ben && !od.bitti ? `<br>🔁 ${od.acik ? `Şimdi oynanan oyunlar ${once.yonelme} gidiyor, ${once.ad} kaldığınız yerden sürüyor (%${Math.floor(od.ben.oran * 100)}).`
    : `Geçen haftanın ${once.ikon} ${once.ad} yapısı yarım kaldı (%${Math.floor(od.ben.oran * 100)}): ${y.ad} bitince kaldığınız yerden sürer.`}` : '';
}
async function yapilarAc(B, y){
  if (penAcik()) return; oyuncuyuDurdur(B);
  const d = yapiDurum(y), {ilerleme, sube, bitti} = d, sonraki = yapiSonraki(y);
  const sira = [...ilerleme.entries()].sort((a, c) => (a[1].sira || 99) - (c[1].sira || 99) || c[1].oran - a[1].oran || a[0].localeCompare(c[0], 'tr'));
  const satir = sira.map(([c, v]) => `<span class="sn-sube${c === sube ? ' ben' : ''}${v.oran >= 1 ? ' tam' : ''}"><span>${esc(c)}</span><u><b style="width:${Math.max(3, v.oran * 100)}%"></b></u><span>${v.oran >= 1 ? ['🥇', '🥈'][v.sira - 1] || '✅' : '%' + Math.floor(v.oran * 100)}</span></span>`).join('');
  const kural = yapiAktif(y) ? `Şubende oynanan her oyun ${y.yonelme} bir ${y.blok} ekler, oynadığın bütün oyunlar sayılır. Son gün <b>${gunYazi(y.bitis - 1)}</b>. Bitince ${y.son}, ${y.yalin} kış boyunca bahçende kalır. ${yapiKat(y) > 1 ? `<b>Bu haftaya özel ödül ${katYazi(y.kat)}:</b> ` : ''}${odulYazi(yapiKat(y))}${yarimNot(y)}`
    : yapiDevam(y) && d.ben && !bitti ? devamYazi(y, d) : `Bu yarışma ${gunYazi(y.bitis - 1)} günü bitti. Bitiren şubelerin ${y.iye} kış boyunca bahçesinde kalır.`;
  const c = await pencere({ikon: bitti ? '🏆' : y.ikon, baslik: bitti ? `${sube} ${y.belirtme} bitirdi!` : y.baslik, metin: (satir || 'Şube listesi henüz gelmedi.') +
    `<small>${kural}${sonraki && Date.now() < sonraki.bas ? ` Sıradaki yarışma <b>${gunYazi(sonraki.bas)}</b> başlıyor: ${sonraki.ikon} ${sonraki.ad}.` : ''}</small>`, dugmeler: bitti ? [...KUTLA_DUGME('Tamam'), ...BASKA_SUBE()] : cokSubeli() ? [{yazi: 'Tamam', deger: false}, ...BASKA_SUBE('ana')] : undefined});
  if (c === 'sube') { if (bahce === B) subeyeBak(B, y); } else if (c && bitti) kutla(y);
}
// Yedi günün jetonları: toplananlar ✓, bugünkü parlar
const takvimSira = (gun, alindi) => `<span class="sn-gunler">${[1, 2, 3, 4, 5, 6, 7].map(g => `<span class="${g < gun || alindi && g === gun ? 'acik' : g === gun ? 'bugun' : ''}"><i>${g}. gün</i><b>${takvimOdul(g).jeton}</b>${g === 7 ? '<em>🦊</em>' : ''}</span>`).join('')}</span>`;
const takvimYarin = seri => gunAnahtar() === takvimGunleri().pop() ? 'Kış Takvimi bugün bitiyor.'
  : takvimGun(seri) === 7 ? `Yarın yeni yedi gün <b>${TAKVIM_JETON} jeton</b> ile başlar.` : `Yarın da gelirsen <b>${takvimOdul(seri + 1).jeton} jeton</b> alırsın.`;
// Bahçeye her günün ilk girişinde kendiliğinden açılır (senlikAdim); toplanınca o gün bir daha çıkmaz.
async function takvimTopla(B){
  if (penAcik() || !takvimAcilir()) return; oyuncuyuDurdur(B);
  const og = hoca(oyuncu), bugun = gunAnahtar(), acilan = takvimAcilan(); acilan.add(bugun);
  const seri = takvimSeri(acilan, bugun), o = takvimOdul(seri, bahceSahip(oyuncu).has(TAKVIM_ESYA));
  await pencere({ikon: '🪙', baslik: seri === 1 ? 'Bugün geldin, jetonun hazır!' : `${seri} gündür geliyorsun!`,
    metin: `${takvimSira(takvimGun(seri))}Her gün gelirsen jetonun <b>ikiye katlanır</b>. ${takvimYarin(seri)}<small class="sn-not">Bir okul günü gelmezsen 1. güne dönersin. Hafta sonu ve tatil seriyi bozmaz.${og ? ' Öğretmen jetonu sınırsızdır; öğrenciler de bu ekranı görür.' : ''}</small>`,
    dugmeler: [{yazi: `🪙 ${o.jeton} jeton topla`, tur: 'ana', deger: true}]});
  if (!takvimAcilir() || gunAnahtar() !== bugun) return;   // öbür sekmede toplandı ya da gece yarısı geçti
  odulVer('takvim', bugun, o.jeton);
  if (o.esya) dolapYaz({islem: 'kazan', esya: o.esya, kat: ESYA[o.esya].kat});
  sesJeton(); if (bahce === B) isaretYenile(B);
  if (!o.esya) return bildir(`${o.jeton} jeton topladın. Yarın yine bekleriz!`, 'iyi');
  const giy = await pencere({ikon: '🦊', baslik: `${seri} gün art arda!`, metin: `<b>${o.jeton} jeton</b> ve <b>${ESYA[o.esya].ad}</b> senin! Kar Tilkisi yalnız Kış Takvimi'nde kazanılır.`,
    dugmeler: [{yazi: 'Sonra', deger: false}, {yazi: 'Yanıma al', tur: 'ana', deger: true}]});
  if (giy) { dolapYaz({islem: 'giy', esya: o.esya, kat: ESYA[o.esya].kat}); oyuncuAvatarYenile(); }
}
async function takvimAc(B){
  if (penAcik()) return; oyuncuyuDurdur(B);
  const bugun = gunAnahtar(), g = takvimAyi(bugun), acilan = takvimAcilan(), seri = takvimSeri(acilan, bugun);
  const [yil, ay, ilk] = g[0].split('-').map(Number), bosluk = (new Date(yil, ay - 1, ilk).getDay() + 6) % 7;   // haftalar pazartesiden başlar
  const hucre = g.map(k => `<span class="${[acilan.has(k) ? 'acik' : '', k === bugun ? 'bugun' : '', izinliGun(k) && !acilan.has(k) ? 'izin' : ''].join(' ')}" title="${k}">${+k.slice(8)}</span>`);
  const izgara = `<span class="sn-takvim">${['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map(x => `<i>${x}</i>`).join('')}${'<span class="bos"></span>'.repeat(bosluk)}${hucre.join('')}</span>`;
  await pencere({ikon: '📅', baslik: `Kış Takvimi · ${new Date(yil, ay - 1, ilk).toLocaleDateString('tr-TR', {month: 'long'})}`,
    metin: `${izgara}<span class="sn-seri">🔥 Serin: ${seri} gün</span>${takvimSira(takvimGun(seri), true)}<small class="sn-not">Bugünün jetonunu topladın. ${takvimYarin(seri)} 7. gün Kar Tilkisi de gelir. Hafta sonu ve tatil seriyi bozmaz.</small>`});
}
async function sandikAc(B, s){
  oyuncuyuDurdur(B);
  const og = hoca(oyuncu), anahtar = gunAnahtar() + '#' + s.n, q = noelSoru();
  const c = await pencere({ikon: '🧰', baslik: 'Kar Hazinesi!', metin: `Kar yığınında bir sandık buldun. Açmak için soruyu çöz:<br>${q.metin}<br><small>Bugün 3 sandık saklı. Her sandığın tek hakkı var.</small>`,
    dugmeler: [{yazi: 'Sonra', deger: null}].concat(q.secenek.map(v => ({yazi: String(v), deger: v})))});
  if (c === null || bahce !== B) return;
  s.el.remove(); B.sen.sandik.splice(B.sen.sandik.indexOf(s), 1); puf(B, s.x, s.y - B.b * .2);
  const dogru = c === q.cevap;
  if (!og) odulVer('hazine', anahtar, dogru ? HAZINE_JETON : 0);   // yanlışta da kayıt: sandığın hakkı biter
  if (!dogru) { sesYanlis(); await pencere({ikon: '🧰', baslik: 'Olmadı!', metin: `Doğru cevap <b>${q.cevap}</b> olacaktı. Bu sandık boş çıktı; ötekileri bul!`}); return; }
  sesJeton();
  bildir(og ? '🧰 Aferin öğretmenim!' : `🧰 Sandıktan ${HAZINE_JETON} jeton çıktı!`, 'iyi');
}
async function fisekAl(B){
  if (penAcik()) return; oyuncuyuDurdur(B);
  if (bahceBakiye() < FISEK_FIYAT) { bildir(`🎆 Havai fişek ${FISEK_FIYAT} jeton. Oyun oynayıp jeton topla!`, 'kotu'); return; }
  let sec = 0;
  const cevap = pencere({ikon: '🎆', baslik: 'Havai Fişek', metin: `Bahçedeki herkes gökte adını ve seçtiğin yazıyı görecek.<span class="sn-yazi">${FISEK_YAZI.map((y, i) => `<button type="button" data-i="${i}" aria-pressed="${i === sec}">${esc(y)}</button>`).slice(0, FISEK_YAZI.length - (Date.now() < TATIL_BAS ? 0 : 1)).join('')}</span>`,   // "Mutlu yıllar!" (sonuncu) tatile kadar
    dugmeler: [{yazi: 'Vazgeç', deger: false}, {yazi: `Fırlat (${FISEK_FIYAT} jeton)`, tur: 'ana', deger: true}]});
  document.querySelectorAll('.pen .sn-yazi button').forEach(d => d.onclick = () => { sec = +d.dataset.i; sesTik(); document.querySelectorAll('.pen .sn-yazi button').forEach(x => x.setAttribute('aria-pressed', x === d)); });
  if (!(await cevap) || bahce !== B) return;
  if (bahceBakiye() < FISEK_FIYAT) { bildir('Jetonun yetmiyor.', 'kotu'); return; }
  const kayit = {islem: 'fisek', mesaj: sec};
  bahceHarca(FISEK_FIYAT, kayit);
  fisekGorulen = Math.max(fisekGorulen, kayit.ts || Date.now());
  fisekGoster(B, oyuncu, FISEK_YAZI[sec]); sesJeton();
}
// Havai fişek gösterisi: gökte roketler yükselip patlar; üstte kimin fırlattığı yazar.
const FISEK_RENK = ['#f87171', '#fde047', '#60a5fa', '#34d399', '#f472b6', '#fb923c', '#ffffff'];
function fisekGoster(B, ad, yazi, adet = 6){
  const {W, H} = B, S = B.sen, og = ad && ogretmen(ad);
  const kim = !ad ? '' : ad === oyuncu ? 'Sen' : og ? og.etiket : kisaAd(ad);
  document.querySelectorAll('.sn-mesaj').forEach(e => e.remove());   // art arda gösteride yazılar üst üste binmesin
  const m = document.createElement('div'); m.className = 'sn-mesaj'; m.textContent = '🎆 ' + (kim ? kim + ': ' : '') + yazi; $('saha').appendChild(m); setTimeout(() => m.remove(), 5600);
  const az = matchMedia('(prefers-reduced-motion: reduce)').matches, renk = FISEK_RENK;
  for (let i = 0; i < (az ? 2 : adet) && S.roket.length < 24; i++) S.roket.push({x: W * (.15 + .7 * Math.random()), y: H * .62, hx: H * (.08 + .22 * Math.random()), v: H * (.9 + .4 * Math.random()), gec: i * .45, renk: renk[Math.floor(Math.random() * renk.length)]});
  S.fisekSure = 6;
}
function fisekAdim(B, dt){
  const S = B.sen, cv = S.fisekCv; if (!cv || S.fisekSure <= 0) return;
  S.fisekSure -= dt;
  const ctx = cv.getContext('2d'), {W, H} = B, g = H * .35;
  ctx.clearRect(0, 0, W, H);
  S.roket = S.roket.filter(r => {
    if ((r.gec -= dt) > 0) return true;
    r.y -= r.v * dt;
    ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.arc(r.x, r.y, 3, 0, 6.28); ctx.fill();
    if (r.y > r.hx) return true;
    for (let i = 0; i < 56; i++) { const a = i / 56 * 6.283, h = H * (.24 + .12 * Math.random()); S.parca.push({x: r.x, y: r.y, vx: Math.cos(a) * h, vy: Math.sin(a) * h, o: 1, renk: r.renk}); }
    return false;
  });
  S.parca = S.parca.filter(p => {
    p.vy += g * dt; p.vx *= Math.pow(.35, dt); p.vy *= Math.pow(.6, dt); p.x += p.vx * dt; p.y += p.vy * dt; p.o -= dt * (p.sol || .55);
    if (p.o <= 0) return false;
    ctx.globalAlpha = p.o; ctx.fillStyle = p.renk;
    if (p.kagit) ctx.fillRect(p.x, p.y, 3 + 4 * Math.abs(Math.sin(p.y * .06)), 8); else { ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, 6.28); ctx.fill(); }
    return true;
  });
  ctx.globalAlpha = 1;
  if (S.fisekSure <= 0) { S.roket = []; S.parca = []; ctx.clearRect(0, 0, W, H); }
}
function senlikAdim(B, now, dt){
  const S = B.sen; if (!S) return;
  fisekAdim(B, dt);
  // Saniyede bir: başkalarının fişeği ve kale kutlaması (dolaba yeni gelen kayıt), takvim işareti
  if ((S.kontrol -= dt) <= 0) {
    S.kontrol = 1;
    const subeler = cokSubeli() ? ogrSubeleri() : [benimSube()], yeni = dolap.filter(r => r && r.ts > fisekGorulen && r.ts > Date.now() - 60000 && subeler.some(c => gosteriGorunur(r, c, S.adlar))).sort((a, c) => a.ts - c.ts);
    if (yeni.length) { const r = yeni[yeni.length - 1]; fisekGorulen = r.ts; if (r.islem === 'kutla') kutlaGoster(B, r.name, YAPILAR.find(y => y.id === r.yapi) || YAPILAR[0], kayitSube(r)); else fisekGoster(B, r.name, FISEK_YAZI[r.mesaj] || FISEK_YAZI[0]); }
    isaretYenile(B); if (!B.P.katildi && !penAcik()) { if (takvimAcilir()) takvimTopla(B); else haftaBilgi(B); }   // günün ilk girişi
    if (camKayit().length !== S.camSay) camCiz(B);   // başkası süs taktı
  }
  const P = B.P; if (P.katildi || penAcik()) return;
  // Yapıya yaklaşınca şubelerin durumu (uzaklaşıp gelince yine); sandığa yaklaşınca soru
  B.yapi.forEach(o => {
    const yakin = P.y < (o.y.ayak + YER.yapiAlt) * B.H && Math.hypot(P.x - o.y.yer * B.W, (P.y - o.y.ayak * B.H) * YER.yassi) < B.b * YER.yapiR;
    if (yakin && !o.yakin) { yapiCiz(B); if (odulVar(o)) yapiOdulAl(B, o.y); else subeyeBak(B, o.y); }
    o.yakin = yakin;
  });
  const camY = Math.hypot(P.x - YER.cam[0] * B.W, (P.y - YER.cam[1] * B.H) * YER.yassi) < B.b * YER.camR;
  if (camY && !S.camYakin) subeyeBak(B);
  S.camYakin = camY;
  const s = S.sandik.find(z => Math.hypot(P.x - z.x, (P.y - z.y) * YER.yassi) < B.b * YER.sandikR);
  if (s && S.sandikYakin !== s.n) sandikAc(B, s);
  S.sandikYakin = s ? s.n : -1;
}
