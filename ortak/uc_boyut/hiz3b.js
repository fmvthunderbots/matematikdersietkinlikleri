// 3B bahçenin hız ayarı: kareler yavaşlarsa çözünürlüğü düşürür, hızlanınca geri yükseltir. Sahneye dokunmaz, yalnız sayı hesaplar (test: hiz3b.test.js).
// hizAyari(en, gercek) -> {oran, kare(ms), yeni()}. gercek(): bir kareyi çizip bitirme süresi (ms). kare() döner: '' | 'yavas' (öğrenciye 2B düğmesi hatırlatılır) | 'birak' (oynanamıyor, 2B açılsın).
const PENCERE = 2000, EN_AZ = 8;   // her karar en az 2 saniyenin ortancasıyla: tek tük takılma (yeni kılık, sekme değişimi) sayılmaz
const HIZLI = 20, YAVAS = 36;      // ms. Pil tasarrufu ekranı 30 kareye (33 ms) sabitler; o yavaşlık değildir, görüntü bozulmaz
const TAKILIR = 70, OYNANMAZ = 160;

export function hizAyari(en, gercek = () => Infinity, alt = .6){
  let oran = en, tavan = en, l = [], sure = 0, atla = 2, hizli = 0, kotu = 0, bas = null, kilit = false, denendi = false;
  function karar(m){
    if (m <= YAVAS) {
      kotu = 0; bas = null; denendi = false; hizli = m < HIZLI && oran < tavan ? hizli + 1 : 0;
      if (hizli >= 3) { hizli = 0; denendi = true; oran = Math.min(tavan, oran * 1.25); }
      return '';
    }
    if (gercek() < m / 2) { kotu = 0; return ''; }   // kare çabuk çiziliyor ama tarayıcı seyrek istiyor (pencere arkada, örtülü): yavaşlık bizden değil
    hizli = 0; if (denendi) { denendi = false; tavan = oran / 1.25; }   // yükseltince yavaşladıysa bir daha deneme
    if (bas && oran <= bas.oran * .65 && m > bas.m * .9) { oran = bas.oran; bas = null; kilit = true; }   // işe yaramadı: ağır olan işlemci, görüntü boşuna bulanık kalmasın
    else if (!kilit && oran > alt) { bas = bas || {oran, m}; oran = Math.max(alt, oran * Math.min(.85, Math.max(.6, Math.sqrt(30 / m)))); return ''; }
    if (m > OYNANMAZ && ++kotu >= 5) return 'birak';
    if (m <= OYNANMAZ) kotu = 0;
    return m > TAKILIR ? 'yavas' : '';
  }
  return {
    get oran(){ return oran; },
    yeni(){ l = []; sure = 0; atla = 2; },   // bahçe yeni açıldı: ilk saniyelerde karakterler kurulur, ölçülmez
    kare(f){ l.push(f); sure += f; if (sure < PENCERE || l.length < EN_AZ) return ''; const m = l.sort((a, b) => a - b)[l.length >> 1]; l = []; sure = 0; if (atla > 0) { atla--; return ''; } return karar(m); }
  };
}
