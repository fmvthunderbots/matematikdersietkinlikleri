// Bahçede günün saati: güneşin İstanbul'daki yüksekliğinden havanın karanlığını ve ufkun kızıllığını bulur. bahce.js (2B) ve uc_boyut/bahce3b.js kullanır.
// Deneme: adrese ?saat=20 (ya da ?saat=17.5) eklenince bahçe o saatte açılır.
const GUNES_YER = {enlem: 41.05, boylam: 29};
// Güneşin ufuktan yüksekliği (derece); ms: Date.now(). Saat dilimi ve yaz saati ayarından etkilenmez.
function gunesAcisi(ms){
  const r = Math.PI / 180, n = ms / 864e5 - 10957.5, g = (357.528 + .9856003 * n) * r, b = (280.46 + .9856474 * n + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * r, e = 23.439 * r;
  const sag = Math.atan2(Math.cos(e) * Math.sin(b), Math.cos(b)), dik = Math.asin(Math.sin(e) * Math.sin(b)), saat = (280.46062 + 360.98564737 * n + GUNES_YER.boylam) * r - sag, en = GUNES_YER.enlem * r;
  return Math.asin(Math.sin(en) * Math.sin(dik) + Math.cos(en) * Math.cos(dik) * Math.cos(saat)) / r;
}
// {gece: 0 gündüz .. 1 gece, kizil: 0 .. 1 gün doğumu ve batımı}
function havaIsigi(ms){
  const a = gunesAcisi(ms), t = Math.min(1, Math.max(0, (6 - a) / 13));
  return {gece: t * t * (3 - 2 * t), kizil: Math.max(0, 1 - Math.abs(a - 1.5) / 7)};
}
function bahceSaati(){
  const s = typeof location === 'undefined' ? NaN : parseFloat(new URLSearchParams(location.search).get('saat')); if (!(s >= 0 && s < 24)) return Date.now();
  const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime() + s * 36e5;
}
