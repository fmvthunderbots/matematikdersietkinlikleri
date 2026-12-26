// Grup oyunlarının şans kartları (ilk kullanan: Yazılı Zirvesi). Oyun kartın adını, resmini, yazısını ve p'sini verir; puanı burası hesaplar. Deneme: node --test ortak/
// tur: puan (±p) | gec (bir üstteki takımın p önüne) | kanca (seçilen rakipten p alır) | degis (seçilen rakiple yer değiştirir) | ters (birinci ile sonuncu yer değiştirir)
//      cig (en öndeki p kaybeder) | herkes (rakipler p kaybeder) | risk (güvenli +20 ya da yarı yarıya +p / −p/2) | x2 (sıradaki doğru 2 kat; oyunun kendisi uygular)
(function () {
  const GUVENLI = 20, TESELLI = 30;   // teselli: kart kimsenin puanını değiştiremezse (ör. zaten öndeyken helikopter) açan takım alır
  const rakipler = (puan, no, uygun) => puan.map((p, i) => i).filter(i => i !== no && uygun(puan[i]));

  // Takımın seçeceği şey: rakibin sırası ya da 'guvenli' / 'riskli' / 'kalsin'. Seçim yoksa boş liste.
  function secenekler(kart, puan, no) {
    if (kart.tur === 'risk') return ['guvenli', 'riskli'];
    if (kart.tur === 'kanca') return rakipler(puan, no, p => p > 0);
    if (kart.tur === 'degis') { const r = rakipler(puan, no, p => p !== puan[no]); return r.length ? [...r, 'kalsin'] : r; }
    return [];
  }

  // puan: takımların puanları, no: kartı açan takım, secim: secenekler'den biri, sans: 0-1 arası rastgele sayı. {puan: yeni puanlar, teselli: kart boşa çıktı mı} döner; puan 0'ın altına inmez.
  function sonuc(kart, puan, no, secim, sans = Math.random()) {
    const y = puan.slice(), en = Math.max(...puan), ekle = (i, p) => { y[i] = Math.max(0, y[i] + p); }, takas = (i, j) => { [y[i], y[j]] = [y[j], y[i]]; };
    if (kart.tur === 'puan') { ekle(no, kart.p); return { puan: y, teselli: false }; }
    if (kart.tur === 'risk') { ekle(no, secim !== 'riskli' ? GUVENLI : sans < .5 ? kart.p : -kart.p / 2); return { puan: y, teselli: false }; }
    if (kart.tur === 'x2' || secim === 'kalsin') return { puan: y, teselli: false };
    if (kart.tur === 'gec') { const ust = puan.filter(p => p > puan[no]); if (ust.length) y[no] = Math.min(...ust) + kart.p; }
    if (kart.tur === 'kanca' && secim !== undefined) { const al = Math.min(kart.p, puan[secim]); y[secim] -= al; y[no] += al; }
    if (kart.tur === 'degis' && secim !== undefined) takas(no, secim);
    if (kart.tur === 'ters') takas(puan.indexOf(en), puan.lastIndexOf(Math.min(...puan)));
    if (kart.tur === 'cig') puan.forEach((p, i) => { if (p === en) ekle(i, -kart.p); });
    if (kart.tur === 'herkes') puan.forEach((_, i) => { if (i !== no) ekle(i, -kart.p); });
    const teselli = y.every((p, i) => p === puan[i]); if (teselli) y[no] += TESELLI;
    return { puan: y, teselli };
  }

  const karistir = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Açılış sırası: ilk `ilk` ve son `son` hamle hep soru (herkes 0'dayken kart boşa gitmesin, oyunu son anda kart değil bilgi belirlesin), kartlar aradadır.
  function diz(sorular, kartlar, ilk, son) {
    const s = karistir(sorular);
    return [...s.slice(0, ilk), ...karistir([...s.slice(ilk, s.length - son), ...kartlar]), ...s.slice(s.length - son)];
  }

  const GrupSans = { secenekler, sonuc, diz, karistir, GUVENLI, TESELLI };
  if (typeof module !== 'undefined' && module.exports) module.exports = GrupSans;
  else globalThis.GrupSans = GrupSans;
})();
