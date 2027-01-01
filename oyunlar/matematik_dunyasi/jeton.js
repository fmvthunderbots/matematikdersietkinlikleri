// Matematik Dünyası: 6. sınıf oyunlarının puanlarından jeton, kantin dolabı ve şifre hesabı.
// ortak/karakter.js'ten sonra yüklenir (ESYA, VARSAYILAN, CIKARILABILIR). Saf fonksiyonlar; jeton.test.js dener.

// Okul yılı başı: daha eski kayıtlar sayılmaz. Her eylül güncellenir.
const YIL_BAS = Date.parse('2026-09-01T00:00:00+03:00');

// Tipik puan = 2026-12-02'deki medyan; tipik bir oyun 100 jeton eder. Yeni 6. sınıf oyunu = yeni satır.
// tur: 'her' her kayıt sayılır, 'rekor' kişi başı en yüksek tek kayıt, 'zeka' her modda kişinin rekoru.
const OYUNLAR = [
  {dugum: 'scores_carpanlar', tipik: 795, tur: 'her'},
  {dugum: 'scores_bolunebilme', tipik: 250, tur: 'her'},
  {dugum: 'scores_asalfirtina', tipik: 305, tur: 'her'},
  {dugum: 'scores_asalkutup', tipik: 850, tur: 'her', yeni: [Date.parse('2027-01-01T18:00:00+03:00'), 2500]},   // puanlar yükseldi, her oyun 300 tavanındaydı; yeni tipik yalnız bu tarihten sonraki oyunlara (kullanıcı 1 Ocak 2027)
  {dugum: 'scores_olasilikfabrikasi', tipik: 200, tur: 'her'},
  {dugum: 'scores_cumhuriyetmesalesi', tipik: 64, tur: 'her'},
  {dugum: 'scores_yaziliarenasi_6', tipik: 6814, tur: 'her'},
  {dugum: 'scores_ondalik_madeni', tipik: 101, tur: 'her'},
  {dugum: 'scores_mercan_hiz', tipik: 173, tur: 'her'},
  {dugum: 'scores_kesir_ninjasi', tipik: 500, tur: 'her', tavan: 400},
  {dugum: 'scores_zamanyolculari', tipik: 700, tur: 'her'},
  {dugum: 'scores_ondalik_rallisi', tipik: 500, tur: 'her', tavan: 400},
  {dugum: 'scores_yazili_zirvesi_6', tipik: 800, tur: 'her'},   // tahmin: yeni oyun, medyanı yok
  {dugum: 'meb_perilikosk_top10', tipik: 4250, tur: 'rekor'},
  {dugum: 'zeka_skor_grade_6', tipik: 2000, tur: 'zeka'},
];
const JETON_TAVAN = 300;

const adNormal = s => String(s || '').trim().replace(/\s+/g, ' ').toLocaleUpperCase('tr-TR');
const kayitAd = r => r.name || r.adSoyad || r.fullName;
const kayitPuan = r => typeof r.score === 'number' ? r.score : r.puan;
const kayitZaman = r => +(r.timestamp ?? r.ts ?? r.date) || 0;
const puanJeton = (puan, tipik, tavan = JETON_TAVAN) => Math.min(tavan, Math.round(100 * puan / tipik));
const tipikOf = (o, ts = Date.now()) => o.yeni && ts >= o.yeni[0] ? o.yeni[1] : o.tipik;   // kaydın zamanındaki tipik puan

// Oyun sonunda gösterilen jeton: bu kaydın toplama eklediği. onceki = rekor/zeka türünde kişinin önceki en iyi puanı.
// Oyun listede yoksa null. ortak/jeton_bilgi.js kullanır.
function oyunJetonu(dugum, puan, onceki = 0){
  const o = OYUNLAR.find(x => x.dugum === dugum); if (!o) return null;
  const j = puanJeton(puan, tipikOf(o), o.tavan);
  return o.tur === 'her' ? j : Math.max(0, j - puanJeton(onceki, tipikOf(o), o.tavan));
}

// veri: {düğüm adı: Firebase'den okunan ham değer}; liste: adNormal'lenmiş 6. sınıf adları. Döner: Map(normAd -> jeton)
function jetonKazanilan(veri, liste){
  const top = new Map(), ekle = (n, j) => top.set(n, (top.get(n) || 0) + j);
  const gecerli = r => r && typeof r === 'object' && typeof kayitPuan(r) === 'number' && kayitZaman(r) >= YIL_BAS && liste.has(adNormal(kayitAd(r)));
  OYUNLAR.forEach(o => {
    const {dugum, tipik, tur, tavan} = o;
    const d = veri[dugum]; if (!d || typeof d !== 'object') return;
    const kayitlar = tur === 'zeka' ? Object.values(d).flatMap(mod => Object.values(mod || {})) : Object.values(d);
    if (tur === 'rekor') {
      const enIyi = new Map();
      kayitlar.filter(gecerli).forEach(r => { const n = adNormal(kayitAd(r)); enIyi.set(n, Math.max(enIyi.get(n) || 0, kayitPuan(r))); });
      enIyi.forEach((p, n) => ekle(n, puanJeton(p, tipik, tavan)));
    } else kayitlar.filter(gecerli).forEach(r => ekle(adNormal(kayitAd(r)), puanJeton(kayitPuan(r), tipikOf(o, kayitZaman(r)), tavan)));
  });
  return top;
}

// 4 İşlem 1 Kelime'deki dolapDurum mantığı + okul yılı süzgeci + harcanan jeton (fiyat kayıttan değil ESYA'dan).
// Zamdan (FIYAT_ZAM_TS) önceki alım eski fiyattan sayılır.
// ogretmenKar verilirse (öğretmen): dolabında her şey var, satın almadan giyer; kendi karakteriyle başlar, başkasını giyip geri dönebilir.
// ogretmenKar: öğretmenin ya da misafir öğrencinin kendi karakteri; hepsi: dükkândaki her şey onda (öğretmen).
function dolapDurumu(dolap, ad, ogretmenKar, hepsi = !!ogretmenKar){
  const n = adNormal(ad), sahip = new Set(ESYA_LISTE.filter(e => !e.fiyat || hepsi).map(e => e.id)), giy = Object.assign({}, VARSAYILAN);
  if (ogretmenKar) { sahip.add(ogretmenKar); giy.karakter = ogretmenKar; }
  let harcanan = 0, odul = 0, sus = [];   // sus: çam süsü kayıtları (iade bunlardan hesaplanır, karakter.js camIadesi)
  const odulGun = new Set();   // kardan adam jetonu günde bir kez, miktar kayıttan değil NOEL_JETON'dan
  const odulAnahtar = new Set();   // şenlik ödülü (takvim, hazine, kale): her (tur, anahtar) bir kez, miktar ODUL_TAVAN'la sınırlı
  dolap.filter(r => r && adNormal(r.name) === n && kayitZaman(r) >= YIL_BAS).sort((a, b) => a.ts - b.ts).forEach(r => {
    if (r.islem === 'al' && ESYA[r.esya]) { if (!sahip.has(r.esya)) harcanan += (kayitZaman(r) < FIYAT_ZAM_TS ? ESYA[r.esya].eskiFiyat : ESYA[r.esya].fiyat) || 0; sahip.add(r.esya); }
    else if (r.islem === 'hediye') {   // kardan adam: süs (jeton harcatmaz) ve günlük jeton ödülü
      if (ESYA[r.esya]) sahip.add(r.esya);
      const g = new Date(r.ts).toDateString(); if (!odulGun.has(g)) { odulGun.add(g); odul += NOEL_JETON; }
    }
    else if (r.islem === 'kazan' && ESYA[r.esya]) sahip.add(r.esya);   // ödülle gelen eşya (Kış Takvimi)
    else if (r.islem === 'odul' && r.tur === 'camiade' && typeof r.miktar === 'number') {   // çam kalktı: süslere harcananın yarısı, bir kez
      if (!odulAnahtar.has('camiade')) { odulAnahtar.add('camiade'); odul += Math.max(0, Math.min(r.miktar, camIadesi(sus))); }
    }
    else if (r.islem === 'odul' && ODUL_TAVAN[r.tur] && typeof r.miktar === 'number') {
      const k = r.tur + '|' + r.anahtar; if (!odulAnahtar.has(k)) { odulAnahtar.add(k); odul += Math.max(0, Math.min(ODUL_TAVAN[r.tur], r.miktar)); }
    }
    else if (r.islem === 'fisek') harcanan += FISEK_FIYAT;
    else if (r.islem === 'susle' && SUS_FIYAT[r.sus]) { harcanan += SUS_FIYAT[r.sus]; sus.push(r); }
    else if (r.islem === 'dev' && ESYA[r.esya] && ESYA[r.esya].kat === r.kat) harcanan += devFiyat(r.esya);   // dev kardan adama süs
    else if (r.islem === 'giy' && ESYA[r.esya] && sahip.has(r.esya)) giy[ESYA[r.esya].kat] = r.esya;
    else if (r.islem === 'cikar' && CIKARILABILIR(r.kat)) delete giy[r.kat];
    else if (r.islem === 'gorunum') giy.gorunum = {cins: r.cins === 'kiz' ? 'kiz' : 'erkek', ten: +r.ten || 0, sac: +r.sac || 0, bicim: +r.bicim || 0};
  });
  return {sahip, giy, harcanan, odul};
}

// Adın bu okul yılındaki ilk şifre kaydı geçerli; sonradan yazılan (başkasının) kayıt yok sayılır.
// İstisna: öğretmenin Ayarlar'dan yazdığı kayıt ({sifirlayan: öğretmen adı}) öncekileri geçer. yetkili(ad) öğretmeni tanır.
function sifreOzetiIlk(sifreler, ad, yetkili = () => false){
  const n = adNormal(ad);
  return sifreler.filter(r => r && adNormal(r.name) === n && kayitZaman(r) >= YIL_BAS).sort((a, b) => a.ts - b.ts)
    .reduce((oz, r) => !oz || (r.sifirlayan && yetkili(r.sifirlayan)) ? r.ozet : oz, undefined);
}

// Ad normalleştirilerek özetlenir: listede adın yazımı sonradan düzeltilse de şifre tutar.
async function pinOzet(ad, pin){
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(adNormal(ad) + '|' + pin));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
