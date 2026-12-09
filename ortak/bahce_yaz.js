// Kış öncesi okul bahçesi: sayfalar 1 Mart 2027'den sonra ortak/bahce.js (kış) yerine bunu yükler (KIS_BITIS, ortak/karakter.js).
// Okul bahçesi: 4 İşlem 1 Kelime (5) ve Matematik Dünyası (6) ortak kullanır. Sayfanın ana <script>'inden SONRA yüklenir
// (yüklenince #saha, #bhSoru, #btnAyril düğmelerine bağlanır). Bahçede değişiklik iki sınıfa birden yansır.
// Elemanların adı bh- ile başlar: oyunun kendi .soru / .ipucu kutularıyla çakışmasın.
// Sayfa şunları tanımlar: $, esc, avatar, ogretmen(ad) ({etiket}), oyuncu, aktifEkran, kisaAd, rasgele, sinirla, sesTik, sesJeton,
//   bahceAdlari() -> bahçedeki arkadaşların adları (oyuncu ve öğretmenler hariç), bahceGiy(ad) -> giyim nesnesi,
//   bahcePuan() -> (ad => sayı) kalabalıkta kim önce çıksın, bahceRozet(ad) -> ad etiketinin yanına HTML, kantinAc() -> kantine girince.
// Sayfa bahçeyi bahceKur(true) ile açar, bahceDur() ile kapatır, kantinden dönünce bahceSurdur() çağırır.
// Alanlar sahanın oranı [x0, y0, x1, y1]. Diğer öğrenciler kendi kendine oynar;
// oyuncunun karakterini öğrenci yürütür, bir oyuna katılınca o oyunun yapay zekâsı onu da oynatır.
// Düzen: okul kapısından inen dikey yol ile ortadaki yatay yol bahçeyi dörde böler; sol üst park, sağ üst voleybol ve köşede kantin,
// altta futbol ve basket. Her alana yoldan gidilir.
const ALAN = {gezi: [.03, .25, .46, .5], voleybol: [.55, .26, .75, .49], futbol: [.03, .57, .455, .97], basket: [.545, .57, .97, .97]};
const KAPASITE = {futbol: 8, voleybol: 4, basket: 5, gezi: 99}, BAHCE_EN_COK = 20, SIRA_AKT = ['futbol', 'gezi', 'voleybol', 'basket', 'futbol', 'gezi', 'voleybol', 'basket', 'gezi', 'futbol'];
const PARK_ROL = ['sal0', 'gez', 'tah0', 'tah1', 'kay', 'gez', 'sal1', 'gez'];
const YOL_DIKEY = [.47, .25, .53, 1], YOL_YATAY = [0, .505, 1, .555];
const GEZI_YOL = [[.03, .235, .97, .25], [.48, .27, .52, .97], [.03, .515, .97, .545]];   // kaldırım, dikey yol, yatay yol
const KANTIN = [.803, .34, .887, .44], KANTIN_KAPI = [.845, .48];   // kulübe gövdesi (geçilmez) ve önündeki giriş
const OYUNCU_SINIR = [.02, .235, .98, .99];
// Matematik Kralı ve Kraliçesi: aksesuarla benzeyenlerden ayrılsın diye arkada nabız gibi altın ışık, önde yükselen yıldızcıklar
const KRALIYET = new Set(['ins_kral', 'ins_kralice']);
const kraliyet = giy => KRALIYET.has(giy.karakter) ? ['<i class="kr-isik"></i>', '<i class="kr-yildiz">' + '<b>✦</b>'.repeat(5) + '</i>'] : ['', ''];
document.head.insertAdjacentHTML('beforeend', `<style>
.ogr .kr-isik{position:absolute;left:-35%;right:-35%;top:-12%;bottom:-18%;border-radius:50%;pointer-events:none;
  background:radial-gradient(closest-side,rgba(255,236,140,.95),rgba(255,200,50,.6) 45%,rgba(255,190,40,.2) 65%,transparent 75%);animation:krIsik 2.2s ease-in-out infinite}
.ogr .kr-isik ~ svg{filter:drop-shadow(0 0 4px #fde047) drop-shadow(0 0 10px rgba(250,204,21,.8))}
@keyframes krIsik{50%{transform:scale(1.18);opacity:.75}}
.ogr .kr-yildiz{position:absolute;inset:0;pointer-events:none}
.ogr .kr-yildiz b{position:absolute;bottom:10%;color:#fef08a;font-size:17px;line-height:1;text-shadow:0 0 6px #facc15,0 0 2px #fff;opacity:0;animation:krYildiz 2.4s ease-out infinite}
.ogr .kr-yildiz b:nth-child(1){left:2%}.ogr .kr-yildiz b:nth-child(2){left:24%;animation-delay:.5s;font-size:12px}
.ogr .kr-yildiz b:nth-child(3){left:48%;animation-delay:1s}.ogr .kr-yildiz b:nth-child(4){left:72%;animation-delay:1.5s;font-size:12px}
.ogr .kr-yildiz b:nth-child(5){left:92%;animation-delay:1.9s}
@keyframes krYildiz{0%{bottom:10%;opacity:0;transform:scale(.4)}20%{opacity:1}100%{bottom:105%;opacity:0;transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.ogr .kr-isik,.ogr .kr-yildiz b{animation:none}.ogr .kr-yildiz{display:none}}
</style>`);
// Oyuncu için katılınabilir yerler: sahalar ve park aletleri
const BOLGE = {salincak: [.065, .3, .175, .47], kaydirak: [.18, .3, .28, .45], tahterevalli: [.28, .37, .39, .47]};
const SORU = {basket: ['🏀', 'Basket oynamak ister misin?'], voleybol: ['🏐', 'Voleybol oynamak ister misin?'], futbol: ['⚽', 'Futbol oynamak ister misin?'],
  salincak: ['🛝', 'Salıncakta sallanmak ister misin?'], kaydirak: ['🛝', 'Kaydıraktan kaymak ister misin?'], tahterevalli: ['⚖️', 'Tahterevalliye binmek ister misin?']};
let bahce = null;
function bolgeBul(fx, fy){
  for (const k of ['basket', 'voleybol', 'futbol']) { const [x0, y0, x1, y1] = ALAN[k]; if (fx > x0 && fx < x1 && fy > y0 + .02 && fy < y1) return k; }
  for (const [k, [x0, y0, x1, y1]] of Object.entries(BOLGE)) if (fx > x0 && fx < x1 && fy > y0 && fy < y1) return k;
  return null;
}
function zeminSvg(W, H){
  const X = f => f * W, Y = f => f * H, [fx0, fy0, fx1, fy1] = ALAN.futbol, [bx0, by0, bx1, by1] = ALAN.basket, [vx0, vy0, vx1, vy1] = ALAN.voleybol;
  // Okul logosu (meşale): yuvarlak kırpılır; kapının üstünde büyük, kapı kanatlarında küçük
  let lgNo = 0;
  const logo = (cx, cy, r) => { const id = 'bhLogo' + lgNo++;
    return `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r + 1.5}" fill="#e2e8f0"/><image href="../dort_islem_bir_kelime/okul_logo.jpg" x="${cx - r / .49 / 2}" y="${cy - r / .49 / 2}" width="${r / .49}" height="${r / .49}" clip-path="url(#${id})"/>`; };
  const kutu = (x0, y0, x1, y1, ek = '') => `<rect x="${X(x0)}" y="${Y(y0)}" width="${X(x1 - x0)}" height="${Y(y1 - y0)}" ${ek}/>`;
  const pencere = [[.2, .42], [.58, .8]].map(([p, q]) => [.097, .148].map(y => Array.from({length: 5}, (_, i) =>
    kutu(p + i * (q - p) / 5 + .007, y, p + (i + 1) * (q - p) / 5 - .007, y + .034, 'rx="2" fill="url(#bhCam)" stroke="#94a3b8" stroke-width="1.5"')).join('')).join('')).join('');
  const agac = (x, y, s) => `<ellipse cx="${X(x)}" cy="${Y(y) + s}" rx="${s * .9}" ry="${s * .28}" fill="#000" opacity=".15"/><rect x="${X(x) - 3}" y="${Y(y)}" width="6" height="${s}" fill="#7a4b2c"/>
    <circle cx="${X(x)}" cy="${Y(y) - s * .15}" r="${s}" fill="#2b8a3e"/><circle cx="${X(x) - s * .35}" cy="${Y(y) - s * .45}" r="${s * .55}" fill="#40c057"/><circle cx="${X(x) - s * .45}" cy="${Y(y) - s * .6}" r="${s * .2}" fill="#8ce99a" opacity=".7"/>`;
  const cicek = (x, y) => `<ellipse cx="${X(x)}" cy="${Y(y)}" rx="${X(.035)}" ry="${Y(.012)}" fill="#7c4a2d"/>` + [-.022, -.008, .008, .022].map((d, i) =>
    `<circle cx="${X(x + d)}" cy="${Y(y) - 3}" r="3.5" fill="${['#f43f5e', '#facc15', '#f43f5e', '#a855f7'][i]}"/>`).join('');
  // Türk bayrağı: yükseklik G, en 1,5G; hilal merkezi gönderden G/2, iç daire 0,0625G sağda; yıldız hilalin ağzında, bir ucu gönder yönünde.
  const G = Math.max(18, Math.min(Y(.075), 44)), px = X(.115), py = Y(.012);
  const yildiz = (cx, cy, rr) => Array.from({length: 10}, (_, i) => { const a = Math.PI + i * Math.PI / 5, q = i % 2 ? rr * .382 : rr; return `${cx + q * Math.cos(a)},${cy + q * Math.sin(a)}`; }).join(' ');
  const bez = `M0 0 H${1.5 * G} Q${1.42 * G} ${G * .5} ${1.5 * G} ${G} H0Z`;
  const bayrak = `<rect x="${px - 2}" y="${py - 2}" width="4" height="${Y(.235) - py}" rx="2" fill="#94a3b8"/><circle cx="${px}" cy="${py - 3}" r="3.5" fill="#facc15"/>
    <g transform="translate(${px + 2} ${py})"><path d="${bez}" fill="#e30a17"/>
    <circle cx="${.5 * G}" cy="${.5 * G}" r="${.25 * G}" fill="#fff"/><circle cx="${.5625 * G}" cy="${.5 * G}" r="${.2 * G}" fill="#e30a17"/>
    <polygon points="${yildiz(.7312 * G, .5 * G, .125 * G)}" fill="#fff"/><path d="${bez}" fill="url(#bhBayrak)"/></g>`;
  // Yazlık kantin kulübesi: ahşap gövde, çizgili dalgalı tente, tabela, tezgâhta renkli ürünler, önünde paspas
  // Kulübe bu kutuya çizilir, sonra alt-ortasından KANTIN kutusuna küçültülür (karakterlere göre devasa durmasın); paspas küçülmez.
  const [kx0, ky0, kx1, ky1] = [.78, .285, .91, .44], ks = (KANTIN[2] - KANTIN[0]) / (kx1 - kx0), kw = kx1 - kx0, serit = 8, sw = (kw + .02) / serit, tY0 = ky0 - .005, tY1 = ky0 + .05;
  const tente = Array.from({length: serit}, (_, i) => { const a = kx0 - .01 + i * sw;
    return `<path d="M${X(a)} ${Y(tY0)} H${X(a + sw)} L${X(a + sw)} ${Y(tY1)} Q${X(a + sw / 2)} ${Y(tY1 + .025)} ${X(a)} ${Y(tY1)} Z" fill="${i % 2 ? '#fff' : '#ef4444'}"/>`; }).join('');
  const urunler = ['#f472b6', '#facc15', '#60a5fa', '#34d399', '#fb923c', '#a78bfa'].map((c, i) =>
    `<circle cx="${X(kx0 + .02 + i * (kw - .04) / 5)}" cy="${Y(ky1 - .075)}" r="${Math.min(X(.008), Y(.014))}" fill="${c}"/>`).join('');
  const kfs = Math.min(Y(.028), X(kw) / 5.2);
  const kantin = `<g transform="translate(${X(KANTIN_KAPI[0])} ${Y(ky1)}) scale(${ks}) translate(${-X(KANTIN_KAPI[0])} ${-Y(ky1)})"><ellipse cx="${X((kx0 + kx1) / 2)}" cy="${Y(ky1) + 2}" rx="${X(kw * .62)}" ry="${Y(.02)}" fill="#000" opacity=".18"/>
    ${kutu(kx0, ky0 + .03, kx1, ky1, 'rx="6" fill="url(#bhAhsap)" stroke="#7c4a1d" stroke-width="2"')}
    ${[.33, .66].map(f => `<path d="M${X(kx0)} ${Y(ky0 + .03 + (ky1 - ky0 - .03) * f)} H${X(kx1)}" stroke="#9a6434" stroke-width="1.5" opacity=".6"/>`).join('')}
    ${kutu(kx0 + .012, ky0 + .062, kx1 - .012, ky1 - .055, 'rx="4" fill="#3b2a1a"')}
    <path d="M${X(kx0 + .012)} ${Y(ky0 + .062)} h${X(kw - .024)}" stroke="#fde68a" stroke-width="2" opacity=".5"/>
    ${urunler}${kutu(kx0 - .006, ky1 - .058, kx1 + .006, ky1 - .04, 'rx="3" fill="#f5e6c8" stroke="#c8a774" stroke-width="1.5"')}
    ${tente}<path d="M${X(kx0 - .01)} ${Y(tY0)} H${X(kx1 + .01)}" stroke="#991b1b" stroke-width="3"/>
    ${kutu(kx0 + .005, ky0 - .045, kx1 - .005, ky0 - .006, 'rx="8" fill="#1d4ed8" stroke="#fde68a" stroke-width="2"')}
    <text x="${X((kx0 + kx1) / 2)}" y="${Y(ky0 - .0255) + kfs * .36}" text-anchor="middle" font-size="${kfs}" font-weight="800" fill="#fff" letter-spacing="1.5" font-family="Baloo 2,sans-serif">KANTİN</text></g>
    <ellipse cx="${X(KANTIN_KAPI[0])}" cy="${Y(ky1 + .025)}" rx="${X(.032)}" ry="${Y(.014)}" fill="#b45309" opacity=".85"/>
    <ellipse cx="${X(KANTIN_KAPI[0])}" cy="${Y(ky1 + .025)}" rx="${X(.024)}" ry="${Y(.009)}" fill="none" stroke="#fde68a" stroke-width="1.5" stroke-dasharray="3 3"/>`;
  // Taş yollar: kenarı koyu çizgili; ortada yuvarlak meydan, kantin kapısına kısa patika
  const yol = ([a, b, c, d]) => kutu(a, b, c, d, 'fill="url(#bhTas)"') + `<path d="M${X(a)} ${Y(b)} H${X(c)} M${X(a)} ${Y(d)} H${X(c)} M${X(a)} ${Y(b)} V${Y(d)} M${X(c)} ${Y(b)} V${Y(d)}" stroke="#b9a88a" stroke-width="2" opacity=".8"/>`;
  const meydanR = Math.min(X(.07), Y(.07));
  const yollar = yol(YOL_DIKEY) + yol(YOL_YATAY) + yol([KANTIN_KAPI[0] - .03, KANTIN[3] - .01, KANTIN_KAPI[0] + .03, YOL_YATAY[1]]) +
    kutu(YOL_DIKEY[0] + .002, YOL_YATAY[1] + .002, YOL_DIKEY[2] - .002, YOL_YATAY[3] - .002, 'fill="url(#bhTas)"') +
    `<circle cx="${X(.5)}" cy="${Y(.53)}" r="${meydanR}" fill="url(#bhTas)" stroke="#b9a88a" stroke-width="2"/><circle cx="${X(.5)}" cy="${Y(.53)}" r="${meydanR * .55}" fill="none" stroke="#cfc1a6" stroke-width="3"/>`;
  // Şemsiyeli masa (kantinin sağında)
  const sx = X(.945), sy = Y(.43), su = Math.min(X(.022), Y(.04));
  const semsiye = `<ellipse cx="${sx}" cy="${sy + su * .55}" rx="${su * 1.1}" ry="${su * .3}" fill="#000" opacity=".15"/><rect x="${sx - su * .7}" y="${sy}" width="${su * 1.4}" height="${su * .45}" rx="${su * .2}" fill="#facc15"/>
    <rect x="${sx - 1.5}" y="${sy - su * 1.3}" width="3" height="${su * 1.5}" fill="#94a3b8"/><path d="M${sx - su * 1.2} ${sy - su * 1.1} Q${sx} ${sy - su * 2.3} ${sx + su * 1.2} ${sy - su * 1.1} Z" fill="#14b8a6"/>
    <path d="M${sx - su * .45} ${sy - su * 1.1} Q${sx} ${sy - su * 2.25} ${sx + su * .45} ${sy - su * 1.1} Z" fill="#fff" opacity=".5"/>`;
  const fs = Math.min(Y(.027), X(.44) / 14), fm = (fx0 + fx1) / 2;
  return `<svg class="zemin" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><defs>
    <linearGradient id="bhGok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6bb8f2"/><stop offset="1" stop-color="#dff2ff"/></linearGradient>
    <linearGradient id="bhDuvar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffefb"/><stop offset="1" stop-color="#e2ddd2"/></linearGradient>
    <linearGradient id="bhKule" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e11d2e"/><stop offset="1" stop-color="#b91c1c"/></linearGradient>
    <linearGradient id="bhCam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0f2fe"/><stop offset=".5" stop-color="#7dd3fc"/><stop offset="1" stop-color="#38bdf8"/></linearGradient>
    <linearGradient id="bhAhsap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0a96d"/><stop offset="1" stop-color="#a8682f"/></linearGradient>
    <linearGradient id="bhBayrak" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".55" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient>
    <pattern id="bhCim" width="${X(.1)}" height="10" patternUnits="userSpaceOnUse"><rect width="${X(.05)}" height="10" fill="#8bd173"/><rect x="${X(.05)}" width="${X(.05)}" height="10" fill="#80c868"/></pattern>
    <pattern id="bhSaha" x="${X(fx0)}" width="${X((fx1 - fx0) / 5)}" height="10" patternUnits="userSpaceOnUse"><rect width="${X((fx1 - fx0) / 10)}" height="10" fill="#3f9b4a"/><rect x="${X((fx1 - fx0) / 10)}" width="${X((fx1 - fx0) / 10)}" height="10" fill="#48a853"/></pattern>
    <pattern id="bhTas" width="22" height="12" patternUnits="userSpaceOnUse"><rect width="22" height="12" fill="#e7dcc6"/><path d="M0 11.5 H22 M11 0 V6 M0 6 H22 M21.5 6 V12" stroke="#cfc1a6" stroke-width="1"/></pattern>
    <pattern id="bhAg" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0 L5 5 M5 0 L0 5" stroke="#fff" stroke-width=".8" opacity=".8"/></pattern>
    <filter id="bhGolge" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity=".25"/></filter>
  </defs>
    <rect width="${W}" height="${Y(.24)}" fill="url(#bhGok)"/>
    <ellipse cx="${X(.29)}" cy="${Y(.02)}" rx="${X(.05)}" ry="${Y(.014)}" fill="#fff" opacity=".85"/><ellipse cx="${X(.7)}" cy="${Y(.018)}" rx="${X(.06)}" ry="${Y(.013)}" fill="#fff" opacity=".8"/>
    <g filter="url(#bhGolge)">${kutu(.19, .045, .81, .205, 'fill="url(#bhDuvar)"')}</g>${kutu(.18, .035, .82, .05, 'rx="3" fill="#334155"')}
    ${kutu(.19, .19, .81, .205, 'fill="#cbd5e1"')}${pencere}
    ${kutu(.425, .015, .575, .205, 'fill="url(#bhKule)"')}${kutu(.415, .008, .585, .022, 'rx="3" fill="#7f1d1d"')}
    ${kutu(.27, .05, .73, .086, 'rx="7" fill="#1d2f7a" stroke="#facc15" stroke-width="2"')}
    <text x="${X(.5)}" y="${Y(.068) + fs * .36}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="#fff" letter-spacing="1" class="tabela" font-family="Baloo 2,sans-serif">FMV ISPARTAKULE IŞIK ORTAOKULU</text>
    ${kutu(.465, .125, .535, .205, 'fill="url(#bhCam)" stroke="#f8fafc" stroke-width="3"')}<path d="M${X(.5)} ${Y(.125)} V${Y(.205)}" stroke="#f8fafc" stroke-width="2"/>
    ${logo(X(.5), Y(.106), Math.min(Y(.017), X(.03)))}${logo(X(.4825), Y(.16), Math.min(Y(.011), X(.012)))}${logo(X(.5175), Y(.16), Math.min(Y(.011), X(.012)))}
    ${kutu(.45, .205, .55, .215, 'fill="#cbd5e1"')}${kutu(.44, .215, .56, .225, 'fill="#e2e8f0"')}
    ${kutu(0, .225, 1, .25, 'fill="url(#bhTas)"')}${kutu(0, .25, 1, 1, 'fill="url(#bhCim)"')}
    ${kutu(.19, .2, .44, .222, 'rx="9" fill="#2f9e44"')}${kutu(.56, .2, .81, .222, 'rx="9" fill="#2f9e44"')}
    ${bayrak}${agac(.04, .12, Y(.05))}${agac(.955, .12, Y(.05))}${yollar}
    <g filter="url(#bhGolge)">${kutu(fx0 - .012, fy0 - .016, fx1 + .012, fy1 + .016, 'rx="12" fill="#2f7d3a"')}</g>
    ${kutu(fx0, fy0, fx1, fy1, 'fill="url(#bhSaha)" stroke="#fff" stroke-width="3"')}
    <path d="M${X(fm)} ${Y(fy0)} V${Y(fy1)}" stroke="#fff" stroke-width="3"/><circle cx="${X(fm)}" cy="${Y((fy0 + fy1) / 2)}" r="${Math.min(Y(.07), X(.06))}" fill="none" stroke="#fff" stroke-width="3"/>
    <circle cx="${X(fm)}" cy="${Y((fy0 + fy1) / 2)}" r="3.5" fill="#fff"/>
    ${kutu(fx0, .655, fx0 + .055, .875, 'fill="none" stroke="#fff" stroke-width="2.5"')}${kutu(fx1 - .055, .655, fx1, .875, 'fill="none" stroke="#fff" stroke-width="2.5"')}
    ${kutu(fx0 - .014, .7, fx0, .83, 'fill="url(#bhAg)" stroke="#fff" stroke-width="3"')}${kutu(fx1, .7, fx1 + .014, .83, 'fill="url(#bhAg)" stroke="#fff" stroke-width="3"')}
    <g filter="url(#bhGolge)">${kutu(bx0 - .012, by0 - .016, bx1 + .012, by1 + .016, 'rx="12" fill="#1e3a8a"')}</g>
    ${kutu(bx0, by0, bx1, by1, 'fill="#e0894c" stroke="#fff" stroke-width="3"')}
    ${kutu(.885, .69, bx1, .84, 'fill="#2563eb" stroke="#fff" stroke-width="2.5"')}<circle cx="${X(.885)}" cy="${Y(.765)}" r="${Math.min(Y(.075), X(.05))}" fill="none" stroke="#fff" stroke-width="2.5"/>
    <path d="M${X(bx1)} ${Y(.62)} A${X(.15)} ${Y(.145)} 0 0 0 ${X(bx1)} ${Y(.91)}" fill="none" stroke="#fff" stroke-width="3"/>
    <path d="M${X(bx0)} ${Y(.69)} A${X(.05)} ${Y(.075)} 0 0 1 ${X(bx0)} ${Y(.84)}" fill="none" stroke="#fff" stroke-width="3"/>
    <rect x="${X(.955)}" y="${Y(.58)}" width="6" height="${Y(.19)}" rx="2" fill="#334155"/><rect x="${X(.932)}" y="${Y(.555)}" width="${X(.034)}" height="${Y(.065)}" rx="2" fill="#fff" stroke="#334155" stroke-width="2"/>
    <rect x="${X(.942)}" y="${Y(.575)}" width="${X(.014)}" height="${Y(.025)}" fill="none" stroke="#ef4444" stroke-width="1.5"/>
    <ellipse cx="${X(.93)}" cy="${Y(.625)}" rx="${X(.014)}" ry="4" fill="none" stroke="#ef4444" stroke-width="3"/>
    <g filter="url(#bhGolge)">${kutu(vx0 - .012, vy0 - .014, vx1 + .012, vy1 + .014, 'rx="12" fill="#e6c27d"')}</g>
    ${kutu(vx0 + .015, vy0 + .012, vx1 - .015, vy1 - .008, 'fill="#f3d79f" stroke="#fff" stroke-width="3"')}
    <rect x="${X((vx0 + vx1) / 2) - 3}" y="${Y(vy0) - 12}" width="6" height="${Y(vy1 - vy0) + 12}" rx="2" fill="#334155"/>
    <path d="M${X((vx0 + vx1) / 2)} ${Y(vy0) - 4} V${Y(vy1) - 4}" stroke="#fff" stroke-width="9" stroke-dasharray="3 3" opacity=".75"/>
    ${kutu(.05, .29, .43, .485, 'rx="16" fill="#f2a98b"')}${kutu(.06, .3, .42, .475, 'rx="12" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 5" opacity=".7"')}
    <path d="M${X(.08)} ${Y(.33)} h${X(.08)} M${X(.08)} ${Y(.33)} l${X(.02)} ${Y(.12)} M${X(.16)} ${Y(.33)} l-${X(.02)} ${Y(.12)}" stroke="#dc2626" stroke-width="5" stroke-linecap="round"/>
    <path d="M${X(.325)} ${Y(.42)} l-7 ${Y(.05)} h14z" fill="#475569"/>
    <path d="M${X(.2)} ${Y(.31)} v${Y(.07)} M${X(.215)} ${Y(.31)} v${Y(.07)}" stroke="#475569" stroke-width="3"/><path d="M${X(.215)} ${Y(.315)} Q${X(.25)} ${Y(.32)} ${X(.27)} ${Y(.375)}" stroke="#3b82f6" stroke-width="7" fill="none" stroke-linecap="round"/>
    ${kantin}${semsiye}
    ${cicek(.5, .535)}${cicek(.04, .535)}${cicek(.96, .535)}
  </svg>`;
}
// Güneş ışığı ve kenar gölgesi: karakterlerin de üstünde, tıklamayı geçirir.
const isikSvg = (W, H) => `<svg class="isik" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><defs>
  <radialGradient id="bhGunes" cx=".12" cy="0" r=".9"><stop offset="0" stop-color="#fff7d6" stop-opacity=".38"/><stop offset=".45" stop-color="#fff7d6" stop-opacity=".08"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></radialGradient>
  <radialGradient id="bhKenar" cx=".5" cy=".5" r=".75"><stop offset=".65" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0b1533" stop-opacity=".28"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#bhGunes)"/><rect width="${W}" height="${H}" fill="url(#bhKenar)"/></svg>`;
function topSvg(tur){
  if (tur === 'futbol') {   // klasik top: ortada beşgen, kenarlarda yarım beşgenler, dikiş çizgileri
    const P = (cx, cy, r, a0) => Array.from({length: 5}, (_, i) => { const a = (a0 + 72 * i) * Math.PI / 180; return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`; }).join(' ');
    const yon = i => (-54 + 72 * i) * Math.PI / 180, kose = i => (-90 + 72 * i) * Math.PI / 180;
    const dis = [0, 1, 2, 3, 4].map(i => `<polygon points="${P(10 + 8.4 * Math.cos(yon(i)), 10 + 8.4 * Math.sin(yon(i)), 2.9, -54 + 72 * i + 180)}" fill="#1f2937"/>`).join('');
    const dikis = [0, 1, 2, 3, 4].map(i => `<path d="M${10 + 2.9 * Math.cos(kose(i))} ${10 + 2.9 * Math.sin(kose(i))} L${10 + 6.4 * Math.cos(kose(i))} ${10 + 6.4 * Math.sin(kose(i))}" stroke="#9ca3af" stroke-width=".55"/>`).join('');
    return `<svg viewBox="0 0 20 20"><defs><radialGradient id="ftG" cx=".5" cy=".5" r=".55"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#c7ccd4"/></radialGradient><clipPath id="ftK"><circle cx="10" cy="10" r="9"/></clipPath></defs>
      <circle cx="10" cy="10" r="9" fill="url(#ftG)"/><g clip-path="url(#ftK)">${dikis}${dis}<polygon points="${P(10, 10, 3, -90)}" fill="#1f2937"/></g><circle cx="10" cy="10" r="9" fill="none" stroke="#475569" stroke-width=".6"/></svg>`;
  }
  if (tur === 'basket') return '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#f97316" stroke="#7c2d12" stroke-width="1.2"/><path d="M1 10 H19 M10 1 V19 M4 3 Q10 10 4 17 M16 3 Q10 10 16 17" stroke="#7c2d12" stroke-width="1" fill="none"/></svg>';
  return '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#fff" stroke="#1e3a8a" stroke-width="1.2"/><path d="M10 1 Q6 10 10 19 M2 7 Q10 9 18 7 M3 14 Q10 11 17 15" stroke="#facc15" stroke-width="1.6" fill="none"/></svg>';
}
function topEkle(B, k){
  if (B.toplar[k]) return;
  const el = document.createElement('div'); el.className = 'top'; el.style.width = el.style.height = B.s + 'px';
  el.innerHTML = `<i class="golge"></i><div class="top-ic">${topSvg(k)}</div>`; $('saha').appendChild(el);
  const [x0, y0, x1, y1] = ALAN[k];
  B.toplar[k] = {el, ic: el.lastChild, golge: el.firstChild, x: (x0 + x1) / 2 * B.W, y: (y0 + y1) / 2 * B.H + B.b * .3, vx: 0, vy: 0, h: 0, rot: 0, ucus: null, sahip: null, bekle: 1};
}
let oyuncuKonum = null;   // yeniden kurulumda (ekran döndürme) oyuncu aynı yerde kalsın: oran
// ortak/bahce.js ile aynı gece katmanı. Akşam 17.00'den sabah 7.00'ye kadar bahçe kararır. havuz: [x, y, r] aydınlık kalan yerler; yanan: üstte parlayan SVG (pencere, ampul).
const geceMi = (d = new Date()) => d.getHours() >= 17 || d.getHours() < 7;
const geceSvg = (W, H, havuz, yanan) => `<svg class="isik" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><defs>
  <radialGradient id="bhDelik"><stop offset=".3" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <radialGradient id="bhSari"><stop offset="0" stop-color="#fde68a" stop-opacity=".35"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient>
  <filter id="bhParla" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="3"/></filter>
  <mask id="bhGece"><rect width="${W}" height="${H}" fill="#fff"/>${havuz.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#bhDelik)"/>`).join('')}</mask></defs>
  <rect width="${W}" height="${H}" fill="#0b1640" opacity=".6" mask="url(#bhGece)"/>${havuz.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * .8}" fill="url(#bhSari)"/>`).join('')}
  <circle cx="${W * .9}" cy="${H * .045}" r="${Math.min(H * .05, 22)}" fill="#fef9c3" opacity=".35" filter="url(#bhParla)"/><circle cx="${W * .9}" cy="${H * .045}" r="${Math.min(H * .028, 13)}" fill="#fef9c3"/>
  ${[[.03, .04], [.16, .07], [.84, .03], [.96, .08], [.87, .11], [.06, .1]].map(([x, y]) => `<circle cx="${W * x}" cy="${H * y}" r="1.3" fill="#fff"/>`).join('')}
  <g filter="url(#bhParla)">${yanan}</g>${yanan}</svg>`;
function bahceKur(ilk){
  if (bahce && bahce.P) oyuncuKonum = [bahce.P.x / bahce.W, bahce.P.y / bahce.H];
  if (ilk) oyuncuKonum = null;
  bahceDur(); soruKapat(); $('btnAyril').classList.add('gizli');
  const saha = $('saha'), W = saha.clientWidth, H = saha.clientHeight, adlar = bahceAdlari();
  saha.innerHTML = zeminSvg(W, H);
  const tb = saha.querySelector('.tabela'), tbMax = W * .43;   // tabela yazısı doğal genişlikte; sığmazsa daralt
  if (tb && tb.getComputedTextLength() > tbMax) { tb.setAttribute('textLength', tbMax); tb.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
  const b = Math.max(40, Math.min(84, W / 11, H / 6)), say = {futbol: 0, voleybol: 0, basket: 0, gezi: 0};
  // Kalabalıksa puanı yüksek olanlar bahçede başlar (eşitler karışık), geri kalanlar içeride sıra bekler.
  const puan = bahcePuan(), kar = adlar.map(ad => [ad, puan(ad) + Math.random()]).sort((a, c) => c[1] - a[1]).map(x => x[0]);
  const icerde = kar.slice(BAHCE_EN_COK);
  const yap = ad => {
    const el = document.createElement('div');
    el.className = 'ogr'; el.style.width = b + 'px';
    const giy = bahceGiy(ad), [arkasi, onu] = kraliyet(giy);
    el.innerHTML = `<span class="ad">${esc(kisaAd(ad))}${bahceRozet(ad)}</span>` + arkasi + avatar(Object.assign({}, giy, {arka: ''})) + onu;
    saha.appendChild(el); return el;
  };
  const ogr = kar.slice(0, BAHCE_EN_COK).sort(() => Math.random() - .5).map((ad, i) => {
    let akt = SIRA_AKT[i % SIRA_AKT.length]; if (say[akt] >= KAPASITE[akt]) akt = 'gezi'; say[akt]++;
    const [x0, y0, x1, y1] = ALAN[akt], el = yap(ad), takim = say[akt] % 2;
    // Futbol ve voleybolda her takım kendi yarısında durur (takım 0 solda, sağ kaleye hücum eder).
    let ex0 = x0 + .015, ex1 = x1 - .015;
    if (akt === 'futbol' || akt === 'voleybol') { const m = (x0 + x1) / 2; if (takim) ex0 = m + .03; else ex1 = m - .03; }
    const ev = [ex0, y0 + .07, ex1, y1 - .01], x = rasgele(ev[0], ev[2]) * W, y = rasgele(ev[1], ev[3]) * H;
    return {ad, el, akt, takim, ev, evX: x, evY: y, x, y, vx: 0, vy: 0, tx: x, ty: y, bekle: rasgele(0, 3), hiz: rasgele(1.1, 1.5) * b, kos: 1, kesik: 0, gel: Math.random()};
  });
  const gz = ogr.filter(o => o.akt === 'gezi');
  gz.forEach((o, i) => { o.rol = PARK_ROL[i] || 'gez'; });
  const tah = gz.filter(o => o.rol.startsWith('tah')); if (tah.length === 1) tah[0].rol = 'gez';   // tahterevalli iki kişilik
  if (W * .046 < b * .75) gz.filter(o => o.rol === 'sal1').forEach(o => o.rol = 'gez');           // dar ekranda tek salıncak
  gz.forEach(o => {
    o.el.style.transformOrigin = '50% 100%';
    if (o.rol === 'gez') { const y = GEZI_YOL[Math.floor(Math.random() * GEZI_YOL.length)]; o.ev = y; o.x = rasgele(y[0], y[2]) * W; o.y = rasgele(y[1], y[3]) * H; o.tx = o.x; o.ty = o.y; }
    if (o.rol === 'kay') { o.kd = 'git'; o.bekle = rasgele(0, 2); }
    if (o.rol.startsWith('sal')) { o.salA = 0; o.hedefA = rasgele(.3, .6); o.salT = 0; o.salSure = rasgele(5, 9); }
  });
  saha.insertAdjacentHTML('beforeend', '<svg class="park" xmlns="http://www.w3.org/2000/svg"><path class="z0" stroke="#334155" stroke-width="1.6" fill="none"/><path class="o0" stroke="#facc15" stroke-width="5" stroke-linecap="round"/><path class="z1" stroke="#334155" stroke-width="1.6" fill="none"/><path class="o1" stroke="#facc15" stroke-width="5" stroke-linecap="round"/><path class="tt" stroke="#facc15" stroke-width="8" stroke-linecap="round"/></svg>');
  const pk = saha.querySelector('.park'), sw = Math.max(8, W * .013);
  const park = {
    sal: [[.097, 0], [.143, 1]].map(([x, i]) => ({px: x * W, py: .33 * H, L: .084 * H, w: sw, z: pk.querySelector('.z' + i), ot: pk.querySelector('.o' + i), o: gz.find(o => o.rol === 'sal' + i)})),
    tah: {px: .325 * W, py: .42 * H, hx: .075 * W, hy: -.04 * H, el: pk.querySelector('.tt'), sol: gz.find(o => o.rol === 'tah0'), sag: gz.find(o => o.rol === 'tah1')},
    merdiven: null, tekSal: W * .046 < b * .75
  };
  // Oyuncu: kendi karakteri biraz büyük, ayağının altında parlayan halka
  const og = ogretmen(oyuncu), bb = b * (og ? 1.25 : 1.12), el = document.createElement('div');
  el.className = 'ogr oyuncu'; el.style.width = bb + 'px'; el.style.transformOrigin = '50% 100%';
  saha.appendChild(el);
  const [px0, py0] = oyuncuKonum || [.42, .53];   // ilk giriş: meydanın yanı
  const P = {ad: oyuncu, el, ben: true, akt: 'oyuncu', bb, x: px0 * W, y: py0 * H, vx: 0, vy: 0, tx: px0 * W, ty: py0 * H, hiz: b * 1.9, kos: 1, kesik: 0, bekle: 0, katildi: null, bolge: null, reddedilen: null};
  ogr.push(P);
  const toplar = {}, s = b * .28;
  bahce = {W, H, b, s, ogr, toplar, park, icerde, yap, P, hedef: null, kapidaydi: true, degis: rasgele(8, 12), son: performance.now(), raf: 0};
  oyuncuAvatarYenile();
  ['futbol', 'basket', 'voleybol'].forEach(k => { if (say[k]) topEkle(bahce, k); });
  bahce.gece = geceMi(); bahce.saat = 60;
  if (bahce.gece) saha.insertAdjacentHTML('beforeend', geceSvg(W, H, [[.5 * W, .19 * H, b * 2.4], [KANTIN_KAPI[0] * W, .4 * H, b * 2.2]],
    [...saha.querySelectorAll('.zemin rect[fill="url(#bhCam)"]')].map(e => e.outerHTML.replace('url(#bhCam)', '#fde68a')).join('')));   // akşam pencereler sarı yanar
  else saha.insertAdjacentHTML('beforeend', isikSvg(W, H));
  if (!adlar.length) saha.insertAdjacentHTML('beforeend', '<div class="bh-ipucu" style="bottom:auto;top:12px">Bahçe şimdilik sakin. Arkadaşların oynadıkça burası dolacak!</div>');
  if (ilk) { const ip = document.createElement('div'); ip.className = 'bh-ipucu'; ip.textContent = matchMedia('(pointer: coarse)').matches ? 'Gitmek istediğin yere dokun' : 'Ok tuşları ya da WASD ile yürü, istediğin yere tıkla'; saha.appendChild(ip); setTimeout(() => { ip.style.opacity = 0; setTimeout(() => ip.remove(), 700); }, 4500); }
  bahce.raf = requestAnimationFrame(bahceAdim);
}
function oyuncuAvatarYenile(){
  if (!bahce) return;
  const og = ogretmen(oyuncu);
  const giy = bahceGiy(oyuncu), [arkasi, onu] = kraliyet(giy);
  bahce.P.el.innerHTML = `<span class="ad">${og ? esc(og.etiket) : 'Sen'}</span><i class="halka"></i>` + arkasi + avatar(Object.assign({}, giy, {arka: ''})) + onu;
}
function bahceDur(){ if (bahce) cancelAnimationFrame(bahce.raf); bahce = null; }
// Kantinden dönünce bahçe kaldığı yerden sürer; ekran boyutu değiştiyse yeniden kurulur.
function bahceSurdur(){
  const saha = $('saha');
  if (!bahce || saha.clientWidth !== bahce.W || saha.clientHeight !== bahce.H) return requestAnimationFrame(() => bahceKur(false));
  oyuncuAvatarYenile();
  bahce.son = performance.now(); bahce.raf = requestAnimationFrame(bahceAdim);
}
// yukseklik: yayın tepe noktası, karakter boyu (b) cinsinden
function ucur(top, x, y, sure, yukseklik){ top.ucus = {x0: top.x, y0: top.y, x, y, t: 0, sure, yuk: yukseklik}; top.sahip = null; }
// Park: salıncakta sallanma, tahterevallide inip kalkma, kaydırakta merdivene tırmanıp kayma.
function parkAdim(B, now, dt){
  const P = B.park, {W, H, b} = B, t = now / 1000;
  P.sal.forEach((s, i) => {
    const o = s.o;
    if (o) { if ((o.salT += dt) > o.salSure) { o.salT = 0; o.salSure = rasgele(5, 9); o.hedefA = rasgele(.15, .65); } o.salA += (o.hedefA - o.salA) * Math.min(1, dt * .6); }
    const th = o ? o.salA * Math.sin(t * 2.3 + i * 1.7) : 0, sx = s.px + Math.sin(th) * s.L, sy = s.py + Math.cos(th) * s.L, w = s.w / 2;
    s.z.setAttribute('d', `M${s.px - w} ${s.py} L${sx - w} ${sy} M${s.px + w} ${s.py} L${sx + w} ${sy}`);
    s.ot.setAttribute('d', `M${sx - w - 2} ${sy} L${sx + w + 2} ${sy}`);
    if (o) { o.sabit = true; o.x = sx; o.y = sy + b * .14; o.don = -th * 57.3; o.sola = false; }
  });
  const T = P.tah, fi = Math.atan2(T.hy, T.hx) * Math.sin(t * 1.4), L = Math.hypot(T.hx, T.hy), cx = Math.cos(fi) * L, cy = Math.sin(fi) * L;
  T.el.setAttribute('d', `M${T.px - cx} ${T.py - cy} L${T.px + cx} ${T.py + cy}`);
  [[T.sol, -1], [T.sag, 1]].forEach(([o, k]) => { if (!o) return; o.sabit = true; o.x = T.px + k * cx * .82; o.y = T.py + k * cy * .82 + b * .06; o.don = fi * 57.3 * .5; o.sola = k > 0; });
  // Kaydırak: merdiven dibi (.207,.39), tepe (.209,.322); kayma eğrisi (.215,.315) -> (.25,.32) -> (.275,.385)
  const dip = [.207 * W, .39 * H], tepe = [.209 * W, .322 * H];
  B.ogr.filter(o => o.rol === 'kay').forEach(o => {
    if (o.kd === 'git') { o.tx = dip[0] - b * .2; o.ty = dip[1] + b * .1; if (Math.hypot(o.x - o.tx, o.y - o.ty) < 10 && (o.bekle -= dt) <= 0) o.kd = 'sira'; }
    if (o.kd === 'sira' && !P.merdiven) { P.merdiven = o; o.kd = 'tirman'; o.k = 0; }
    else if (o.kd === 'sira') { o.tx = dip[0] - b * .6; o.ty = dip[1] + b * .25; }
    if (o.kd === 'tirman') {
      o.k += dt / 1.5; const s = Math.min(1, o.k); o.sabit = true; o.x = dip[0] + (tepe[0] - dip[0]) * s; o.y = dip[1] + (tepe[1] - dip[1]) * s + Math.sin(o.k * 25) * 1.5; o.don = 0;
      if (s >= 1) { o.kd = 'kay'; o.k = 0; }
    } else if (o.kd === 'kay') {
      o.k += dt / .9; const s = Math.min(1, o.k * o.k), u = 1 - s;   // giderek hızlanır
      o.sabit = true; o.sola = false;
      o.x = (u * u * .215 + 2 * u * s * .25 + s * s * .275) * W; o.y = (u * u * .315 + 2 * u * s * .32 + s * s * .385) * H + b * .1; o.don = 25 * s;
      if (o.k >= 1) { P.merdiven = null; o.kd = 'dolas'; o.sabit = false; o.don = 0; o.vx = o.vy = 0; o.tx = rasgele(.17, .23) * W; o.ty = rasgele(.43, .475) * H; o.bekle = rasgele(1, 3); }
    } else if (o.kd === 'dolas' && Math.hypot(o.x - o.tx, o.y - o.ty) < 10 && (o.bekle -= dt) <= 0) { o.kd = 'git'; o.bekle = 0; }
  });
}

/* ----- Oyuncu kontrolü ----- */
const tuslar = new Set();
const YON = {ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0]};
addEventListener('keydown', e => {
  if (aktifEkran !== 'ekBahce' || document.querySelector('.pen-arka') || !YON[e.code] || e.target.tagName === 'INPUT') return;
  e.preventDefault(); tuslar.add(e.code); if (bahce) bahce.hedef = null;
});
addEventListener('keyup', e => tuslar.delete(e.code));
addEventListener('blur', () => tuslar.clear());
$('saha').addEventListener('pointerdown', e => {
  if (!bahce || bahce.P.katildi) return;
  const r = $('saha').getBoundingClientRect();
  bahce.hedef = [e.clientX - r.left, e.clientY - r.top];
});
// Kantin gövdesine girilmez; sınırlar sahanın oranı.
function engelde(B, x, y){
  const [k0, k1, k2, k3] = KANTIN, fx = x / B.W, fy = y / B.H;
  return fx > k0 && fx < k2 && fy > k1 && fy < k3 + .01;
}
function oyuncuYuru(B, o, dt){
  const {W, H, b} = B;
  let dx = 0, dy = 0;
  tuslar.forEach(k => { dx += YON[k][0]; dy += YON[k][1]; });
  if (!dx && !dy && B.hedef) { const ex = B.hedef[0] - o.x, ey = B.hedef[1] - o.y, d = Math.hypot(ex, ey); if (d > 6) { dx = ex / d; dy = ey / d; } else B.hedef = null; }
  const m = Math.hypot(dx, dy) || 1, hh = o.hiz, yum = 1 - Math.pow(.002, dt);
  o.vx += (dx / m * hh - o.vx) * yum; o.vy += (dy / m * hh - o.vy) * yum;
  const [x0, y0, x1, y1] = OYUNCU_SINIR;
  const nx = sinirla(o.x + o.vx * dt, x0 * W, x1 * W), ny = sinirla(o.y + o.vy * dt, y0 * H, y1 * H);
  // Eksen eksen dene: kulübeye çarpınca yanından kayarak devam eder
  if (!engelde(B, nx, o.y)) o.x = nx; else { o.vx = 0; if (B.hedef) B.hedef = null; }
  if (!engelde(B, o.x, ny)) o.y = ny; else { o.vy = 0; if (B.hedef) B.hedef = null; }
  const v = Math.hypot(o.vx, o.vy);
  if (Math.abs(o.vx) > b * .15) o.sola = o.vx < 0;
  o.el.classList.toggle('yuru', v > b * .2); o.el.classList.toggle('sola', !!o.sola);
  o.el.style.setProperty('--adim', '.36s');
  // Kantin girişi: paspasa gelince içeri girer; bir kez çıkmadan tekrar açılmaz.
  const kapi = Math.hypot(o.x - KANTIN_KAPI[0] * W, (o.y - KANTIN_KAPI[1] * H) * 1.4) < b * .55;
  if (kapi && !B.kapidaydi && !document.querySelector('.pen-arka')) { B.kapidaydi = true; tuslar.clear(); B.hedef = null; o.vx = o.vy = 0; cancelAnimationFrame(B.raf); B.raf = 0; kantinAc(); return true; }
  if (!kapi) B.kapidaydi = false;
  // Katılınabilir yere girince soru; "hayır" denen yer, oradan çıkılana kadar yeniden sorulmaz.
  const bl = bolgeBul(o.x / W, o.y / H);
  if (bl !== o.bolge) { o.bolge = bl; if (bl !== o.reddedilen) o.reddedilen = null; if (bl && !o.reddedilen) soruAc(bl); else soruKapat(); }
}
function soruAc(k){ $('bhSoruIkon').textContent = SORU[k][0]; $('bhSoruYazi').textContent = SORU[k][1]; $('bhSoru').classList.remove('gizli'); sesTik(); }
function soruKapat(){ $('bhSoru').classList.add('gizli'); }
$('bhHayir').onclick = () => { if (bahce) bahce.P.reddedilen = bahce.P.bolge; soruKapat(); };
$('bhEvet').onclick = () => { if (bahce && bahce.P.bolge) katil(bahce.P.bolge); soruKapat(); };
function katil(k){
  const B = bahce, o = B.P, {W, H} = B, Pk = B.park;
  tuslar.clear(); B.hedef = null; o.vx = o.vy = 0;
  // Yer doluysa oradaki arkadaş kalkıp gezinti yoluna çıkar: bahçedekiler hiç kalkmadığı için yoksa sıra hiç gelmezdi.
  const kalk = n => { if (!n) return; const y = GEZI_YOL[Math.floor(Math.random() * GEZI_YOL.length)];
    Object.assign(n, {rol: 'gez', sabit: false, don: 0, ev: y, tx: rasgele(y[0], y[2]) * W, ty: rasgele(y[1], y[3]) * H, bekle: 0, vx: 0, vy: 0}); };
  if (k === 'salincak') {
    let s = Pk.sal.find((s, i) => !s.o && !(i === 1 && Pk.tekSal));
    if (!s) { s = Pk.sal[0]; kalk(s.o); }
    s.o = o; Object.assign(o, {akt: 'gezi', rol: 'sal' + Pk.sal.indexOf(s), salA: 0, hedefA: .5, salT: 0, salSure: 7});
  } else if (k === 'tahterevalli') {
    const T = Pk.tah;
    let yan = !T.sol ? 'sol' : !T.sag ? 'sag' : null;
    if (!yan) { yan = 'sag'; kalk(T.sag); }
    T[yan] = o; Object.assign(o, {akt: 'gezi', rol: yan === 'sol' ? 'tah0' : 'tah1'});
  } else if (k === 'kaydirak') {
    Object.assign(o, {akt: 'gezi', rol: 'kay', kd: 'git', bekle: 0, ev: ALAN.gezi, kos: 1, hiz: B.b * 1.3});
  } else {
    const [x0, y0, x1, y1] = ALAN[k], m = (x0 + x1) / 2, oy = B.ogr.filter(p => p.akt === k && p !== o);
    let ex0 = x0 + .015, ex1 = x1 - .015, takim = 0;
    if (k === 'futbol' || k === 'voleybol') { takim = oy.filter(p => p.takim === 0).length <= oy.filter(p => p.takim === 1).length ? 0 : 1; if (takim) ex0 = m + .03; else ex1 = m - .03; }
    const ev = [ex0, y0 + .07, ex1, y1 - .01], x = sinirla(o.x, ev[0] * W, ev[2] * W), y = sinirla(o.y, ev[1] * H, ev[3] * H);
    Object.assign(o, {akt: k, rol: undefined, takim, ev, evX: x, evY: y, tx: x, ty: y, bekle: .5, kos: 1, hiz: B.b * 1.3});
    topEkle(B, k);
  }
  o.katildi = k; soruKapat(); sesJeton();
  $('btnAyril').classList.remove('gizli');
}
function ayril(){
  const B = bahce; if (!B) return;
  const o = B.P, Pk = B.park, {W, H} = B;
  Pk.sal.forEach(s => { if (s.o === o) s.o = null; });
  if (Pk.tah.sol === o) Pk.tah.sol = null; if (Pk.tah.sag === o) Pk.tah.sag = null;
  if (Pk.merdiven === o) Pk.merdiven = null;
  Object.values(B.toplar).forEach(tp => { if (tp.sahip === o) tp.sahip = null; if (tp.ucus && tp.ucus.alan === o) tp.ucus.alan = null; });
  const eski = o.katildi;
  Object.assign(o, {akt: 'oyuncu', rol: undefined, kd: undefined, katildi: null, sabit: false, don: 0, vx: 0, vy: 0, hiz: B.b * 1.9, kos: 1});
  o.y = .53 * H; o.x = sinirla(o.x, .03 * W, .97 * W);   // alanın kenarındaki yola çıkar
  o.bolge = null; o.reddedilen = null; B.kapidaydi = true;   // yola inince kantin kapısındaysa hemen içeri girmesin
  $('btnAyril').classList.add('gizli');
  if (eski) sesTik();
}
$('btnAyril').onclick = ayril;

function bahceAdim(now){
  if (!bahce) return;
  if (aktifEkran !== 'ekBahce') { bahce.raf = 0; return; }
  const B = bahce, {W, H, b} = B, dt = Math.min(.05, (now - B.son) / 1000); B.son = now;
  if ((B.saat -= dt) <= 0) { B.saat = 60; if (geceMi() !== B.gece) return bahceKur(false); }   // akşam oldu ya da sabah oldu
  // Sıra bekleyen varsa arada bir, en uzun süredir bahçede olan (salıncak/kaydırak/tahterevallide olmayan) öğrenci okula girer,
  // içeriden sıradaki çıkıp onun yerini alır. Böylece herkes bir süre bahçede görünür.
  const kapi = [.5 * W, .21 * H];
  if (B.icerde.length && (B.degis -= dt) <= 0) {
    B.degis = rasgele(10, 16);
    const aday = B.ogr.filter(o => !o.ben && !o.cikis && !o.giris && (!o.rol || o.rol === 'gez')).sort((a, c) => a.gel - c.gel)[0];
    if (aday) { aday.cikis = true; aday.tx = kapi[0]; aday.ty = kapi[1]; aday.kos = .9; Object.values(B.toplar).forEach(tp => { if (tp.sahip === aday) tp.sahip = null; }); }
  }
  B.ogr.filter(o => o.cikis && Math.hypot(o.x - kapi[0], o.y - kapi[1]) < b * .3).forEach(o => {
    o.el.remove(); B.ogr.splice(B.ogr.indexOf(o), 1); B.icerde.push(o.ad);
    Object.values(B.toplar).forEach(tp => { if (tp.sahip === o) tp.sahip = null; if (tp.ucus && tp.ucus.alan === o) tp.ucus.alan = null; });
    const ad = B.icerde.shift(), n = Object.assign({}, o, {ad, el: B.yap(ad), cikis: false, giris: true, x: kapi[0], y: kapi[1], vx: 0, vy: 0, bekle: 1, kos: .9, gel: now / 1000, kesik: 0});
    if (n.rol === 'gez') n.ev = GEZI_YOL[Math.floor(Math.random() * GEZI_YOL.length)];
    n.tx = rasgele(n.ev[0], n.ev[2]) * W; n.ty = rasgele(n.ev[1], n.ev[3]) * H; if (n.akt === 'futbol') { n.tx = n.evX; n.ty = n.evY; }
    n.el.style.transformOrigin = '50% 100%'; B.ogr.splice(B.ogr.indexOf(B.P), 0, n);
  });
  const grup = k => B.ogr.filter(o => o.akt === k && !o.cikis && !o.giris), uzak = (o, p) => Math.hypot(o.x - p.x, o.y - p.y);
  // Futbol: her takımdan topa en yakın oyuncu topun arkasına geçip sürer; kaleye yakınsa şut çeker. Diğerleri mevkisinde topla birlikte kayar.
  const ft = B.toplar.futbol;
  if (ft) {
    const [x0, y0, x1, y1] = ALAN.futbol.map((v, i) => v * (i % 2 ? H : W)), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    ft.x += ft.vx * dt; ft.y += ft.vy * dt;
    const sur = Math.pow(.4, dt); ft.vx *= sur; ft.vy *= sur;   // çim sürtünmesi
    ft.rot += ft.vx * dt / (B.s / 2) * 57.3;
    if (ft.y < y0 + 8 || ft.y > y1 - 4) { ft.vy *= -.6; ft.y = sinirla(ft.y, y0 + 8, y1 - 4); }
    if ((ft.x < x0 + 4 || ft.x > x1 - 4) && ft.y > .7 * H && ft.y < .83 * H) {   // GOL
      const g = document.createElement('div'); g.className = 'golyazi'; g.textContent = 'GOL!'; $('saha').appendChild(g); setTimeout(() => g.remove(), 1500);
      ft.x = mx; ft.y = my; ft.vx = ft.vy = 0; grup('futbol').forEach(o => { o.x = o.evX; o.y = o.evY; o.vx = o.vy = 0; o.kesik = .8; });
    } else if (ft.x < x0 + 8 || ft.x > x1 - 8) { ft.vx *= -.6; ft.x = sinirla(ft.x, x0 + 8, x1 - 8); }
    const oy = grup('futbol');
    [0, 1].forEach(tk => oy.filter(o => o.takim === tk).sort((a, c) => uzak(a, ft) - uzak(c, ft)).forEach((o, i) => {
      if (i === 0) { o.tx = ft.x + (tk ? 1 : -1) * b * .3; o.ty = ft.y; o.kos = 1.7; }
      else { o.tx = sinirla(o.evX + (ft.x - mx) * .5, x0 + 10, x1 - 10); o.ty = sinirla(o.evY + (ft.y - my) * .3, y0 + b * .5, y1 - 4); o.kos = 1; }
      if (o.kesik <= 0 && uzak(o, ft) < b * .4 && Math.hypot(ft.vx, ft.vy) < b * 1.5) {
        const hx = tk ? x0 : x1, hy = rasgele(.73, .8) * H, dx = hx - ft.x, dy = hy - ft.y, d = Math.hypot(dx, dy) || 1, sut = Math.abs(dx) < W * .15;
        const g = sut ? rasgele(6.5, 8.5) * b : rasgele(2.2, 3.5) * b;
        ft.vx = dx / d * g; ft.vy = dy / d * g + (sut ? 0 : rasgele(-.8, .8) * b); o.kesik = .5;
      }
    }));
  }
  // Basketbol ve voleybol: top yay çizerek uçar; basketbolda elde sektirilir, potaya atılınca fileden düşer.
  [['basket', 1.4, 1.5], ['voleybol', 1.1, 2.4]].forEach(([k, bekleme, yay]) => {
    const tp = B.toplar[k]; if (!tp) return;
    const oy = grup(k);
    if (tp.ucus) {
      const u = tp.ucus; u.t += dt / u.sure; const s = Math.min(1, u.t);
      tp.x = u.x0 + (u.x - u.x0) * s; tp.y = u.y0 + (u.y - u.y0) * s; tp.h = 4 * s * (1 - s) * u.yuk * b; tp.rot += dt * 300;
      if (s >= 1) {
        tp.ucus = null; tp.h = 0;
        if (u.pota) ucur(tp, .925 * W, .77 * H, .45, 0);   // fileden aşağı
        else { tp.bekle = bekleme * rasgele(.6, 1); tp.sahip = u.alan || null; }
      }
    } else if ((tp.bekle -= dt) <= 0) {
      const ag = (ALAN[k][0] + ALAN[k][2]) / 2 * W;
      let alan = oy[Math.floor(Math.random() * oy.length)];
      if (k === 'voleybol') { const karsi = oy.filter(o => (o.x < ag) !== (tp.x < ag)); if (karsi.length) alan = karsi[Math.floor(Math.random() * karsi.length)]; }
      if (k === 'basket' && tp.sahip && Math.random() < .4) { ucur(tp, .93 * W, .625 * H, 1.1, yay * 1.6); tp.ucus.pota = true; }
      else if (alan) {
        const hx = sinirla(alan.x + rasgele(-.4, .4) * b, alan.ev[0] * W, alan.ev[2] * W), hy = sinirla(alan.y + rasgele(-.3, .3) * b, alan.ev[1] * H, alan.ev[3] * H);
        alan.tx = hx; alan.ty = hy; alan.bekle = 1.5; alan.kos = 1.3;
        ucur(tp, hx + b * .25, hy - b * .25, k === 'voleybol' ? rasgele(1.2, 1.6) : rasgele(.8, 1.1), yay); tp.ucus.alan = alan;
      }
    } else if (tp.sahip) { tp.x = tp.sahip.x + b * .25; tp.y = tp.sahip.y - b * .25; tp.h = k === 'basket' ? Math.abs(Math.sin(now / 220)) * b * .35 : 0; }
  });
  B.ogr.forEach(o => { o.sabit = false; });
  parkAdim(B, now, dt);
  // Yürüme: hız yumuşakça değişir, hedefe yaklaşınca yavaşlar, arkadaşlarının üstüne binmez.
  const yum = 1 - Math.pow(.03, dt);
  for (const o of B.ogr) {
    o.kesik -= dt;
    const ciz = () => { o.el.style.transform = `translate(${o.x - (o.bb || b) / 2}px, ${o.y - (o.bb || b) * 1.1}px) rotate(${o.don || 0}deg)`; o.el.style.zIndex = Math.round(o.y); };
    if (o.ben && !o.katildi) { if (oyuncuYuru(B, o, dt)) { ciz(); return; } ciz(); continue; }
    if (o.sabit) { o.el.classList.remove('yuru'); o.el.classList.toggle('sola', !!o.sola); ciz(); continue; }
    const dx = o.tx - o.x, dy = o.ty - o.y, d = Math.hypot(dx, dy), hh = d > 4 ? Math.min(o.hiz * o.kos, d * 2) : 0;
    let ix = d ? dx / d * hh : 0, iy = d ? dy / d * hh : 0;
    B.ogr.forEach(p => {
      if (p === o || p.akt !== o.akt || p.sabit) return;
      const ax = o.x - p.x, ay = (o.y - p.y) * 1.6, m = Math.hypot(ax, ay), r0 = b * .7;
      if (m < r0 && m > .01) { const k = (r0 - m) / r0 * o.hiz * 1.4; ix += ax / m * k; iy += ay / m * k; }
    });
    o.vx += (ix - o.vx) * yum; o.vy += (iy - o.vy) * yum;
    if (o.giris && d <= 6) o.giris = false;
    const gez = o.rol === 'gez', serbest = gez || o.cikis || o.giris, [x0, y0, x1, y1] = serbest ? [.02, .16, .98, .99] : ALAN[o.akt];
    o.x = sinirla(o.x + o.vx * dt, x0 * W + 8, x1 * W - 8); o.y = sinirla(o.y + o.vy * dt, (y0 + .05) * H, y1 * H - 2);
    if (o.cikis || o.giris) {}
    else if (gez && d <= 6 && (o.bekle -= dt) <= 0) { o.ev = GEZI_YOL[Math.floor(Math.random() * GEZI_YOL.length)]; o.tx = rasgele(o.ev[0], o.ev[2]) * W; o.ty = rasgele(o.ev[1], o.ev[3]) * H; o.bekle = rasgele(1, 4); o.kos = rasgele(.6, .9); }
    else if (!o.rol && d <= 6 && o.akt !== 'futbol' && (o.bekle -= dt) <= 0) { o.tx = rasgele(o.ev[0], o.ev[2]) * W; o.ty = rasgele(o.ev[1], o.ev[3]) * H; o.bekle = rasgele(1.5, 4.5); o.kos = rasgele(.7, 1); }
    const v = Math.hypot(o.vx, o.vy);
    if (Math.abs(o.vx) > b * .15) o.sola = o.vx < 0;
    o.el.classList.toggle('yuru', v > b * .15); o.el.classList.toggle('sola', !!o.sola);
    o.el.style.setProperty('--adim', (v > o.hiz * 1.2 ? .34 : .52) + 's');
    ciz();
  }
  Object.values(B.toplar).forEach(tp => {
    const s = B.s, h = tp.h || 0;
    tp.el.style.transform = `translate(${tp.x - s / 2}px, ${tp.y - s}px)`; tp.el.style.zIndex = Math.round(tp.y) + 1;
    tp.ic.style.transform = `translateY(${-h}px) rotate(${tp.rot}deg) scale(${1 + h / (b * 10)})`;
    tp.golge.style.transform = `scale(${1 - Math.min(.5, h / (b * 3))})`; tp.golge.style.opacity = 1 - Math.min(.6, h / (b * 3));
  });
  B.raf = requestAnimationFrame(bahceAdim);
}
addEventListener('resize', () => { if (aktifEkran === 'ekBahce' && bahce) bahceKur(false); });
