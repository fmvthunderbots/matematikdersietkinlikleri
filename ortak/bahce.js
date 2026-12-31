// Okul bahçesi: 4 İşlem 1 Kelime (5) ve Matematik Dünyası (6) ortak kullanır. Sayfanın ana <script>'inden SONRA yüklenir
// (yüklenince #saha, #bhSoru, #btnAyril düğmelerine bağlanır). Bahçede değişiklik iki sınıfa birden yansır.
// Elemanların adı bh- ile başlar: oyunun kendi .soru / .ipucu kutularıyla çakışmasın.
// Sayfa şunları tanımlar: $, esc, avatar, ogretmen(ad) ({etiket}), hoca(ad) (misafir olmayan öğretmen mi), oyuncu, aktifEkran, kisaAd, rasgele, sinirla, sesTik, sesJeton,
//   bahceAdlari() -> bahçedeki arkadaşların adları (oyuncu ve öğretmenler hariç), bahceGiy(ad) -> giyim nesnesi,
//   bahcePuan() -> (ad => sayı) kalabalıkta kim önce çıksın, bahceRozet(ad) -> ad etiketinin yanına HTML, kantinAc() -> kantine girince.
// Sayfa bahçeyi bahceKur(true) ile açar, bahceDur() ile kapatır, kantinden dönünce bahceSurdur() çağırır.
// Alanlar sahanın oranı [x0, y0, x1, y1]. Diğer öğrenciler kendi kendine oynar;
// oyuncunun karakterini öğrenci yürütür, bir oyuna katılınca o oyunun yapay zekâsı onu da oynatır.
// Kış teması: karlı zemin, kar yağışı, yolların kesiştiği meydanda yılbaşı ağacı.
// Düzen: okul kapısından inen dikey yol ile ortadaki yatay yol bahçeyi dörde böler. Üstte park, kar topu, voleybol, kantin;
// altta futbol, kardan adam bahçesi, buz pateni pisti, basket. Alanların arası boş kar; gezilir.
const ALAN = {gezi: [.03, .29, .25, .47], kartopu: [.27, .28, .43, .48], voleybol: [.57, .29, .72, .47],
  futbol: [.04, .62, .29, .93], kardan: [.32, .63, .45, .92], paten: [.56, .63, .75, .93], basket: [.8, .62, .96, .93],
  kizak: [.895, .27, .985, .475]};   // kızak tepesi: kantinin sağında, sol yamaçtan çıkılır, ön yüzden kayılır
const KAPASITE = {futbol: 6, voleybol: 4, basket: 4, kartopu: 6, kardan: 4, paten: 6, kizak: 3, gezi: 99}, BAHCE_EN_COK = 30;
const SIRA_AKT = ['futbol', 'paten', 'gezi', 'kizak', 'kartopu', 'kardan', 'voleybol', 'gezi', 'basket'];
const KENDI = new Set(['futbol', 'kartopu', 'kardan', 'paten', 'kizak']);   // hedefini kendi oyunu seçer, rastgele dolaşmaz
const PARK_ROL = ['sal0', 'gez', 'tah0', 'tah1', 'kay', 'gez', 'sal1', 'gez'];
const YOL_DIKEY = [.47, .25, .53, 1], YOL_YATAY = [0, .505, 1, .555];
const GEZI_YOL = [[.03, .235, .97, .25], [.48, .27, .52, .97], [.03, .515, .97, .545], [.03, .565, .97, .605], [.03, .945, .97, .985]];   // kaldırım, yollar, boş şeritler
const KANTIN = [.803, .34, .887, .44], KANTIN_KAPI = [.845, .48];   // kulübe gövdesi (geçilmez) ve önündeki giriş
const BANKA = [.746, .36, .782, .425];   // Jeton Bankası bankamatiğinin ayak bastığı yer (yalnız 2B; 3B'deki yeri yerlesim3b.js)
const OYUNCU_SINIR = [.02, .235, .98, .99];
// Park eskiden [.05,.29,.43,.485] kutusuna göre ölçülmüştü; o ölçüler yeni park kutusuna (ALAN.gezi) oranla taşınır.
const PK_S = [.579, .923], PKX = x => ALAN.gezi[0] + (x - .05) * PK_S[0], PKY = y => ALAN.gezi[1] + (y - .29) * PK_S[1];
const KARDAN_YER = [[.36, .72], [.41, .8], [.36, .885]];   // kardan adamların yeri (ayak hizası); ilki oyuncunun, diğer ikisi arkadaşlarının süslediği
// Kızak tepesi (sahanın oranı): yamaç dibi, tırmanılan tepe yanı, kayışın başı ve sonu
const KIZAK = {dip: [.905, .468], yan: [.93, .318], tepe: [.945, .305], alt: [.95, .468], cikSure: 2.6, kaySure: 1.1};
// Tek noktalar (sahanın oranı), alan içi üst paylar ve yaklaşma uzaklıkları (*R: karakter eni b cinsinden).
// Bu tabloları ve ALAN, KANTIN, GEZI_YOL... tablolarını 3B görünüm (ortak/uc_boyut/bahce3b.js) kendi yerleşimiyle değiştirir; oyunların kuralları aynı kalır.
const YER = {cam: [.5, .56], dogus: [.42, .53], okulKapi: [.5, .21], kardanAdam: [.5, .76], aydin: [.865, .417], guvenlik: [.57, .255], ust: .07, pay: .05, payKendi: .02, soruPay: .02,
  kapiR: .55, kardanR: .9, camR: 1.3, yapiR: 1.4, yapiAlt: .035, sandikR: .7, yassi: 1.4, serbest: [.02, .16, .98, .99]};
function bahceOlcu(){ const saha = $('saha'); return [saha.clientWidth, saha.clientHeight]; }
function ayrilYer(o, W, H){ o.y = .53 * H; o.x = sinirla(o.x, .03 * W, .97 * W); }   // alanın kenarındaki yola çıkar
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
.saha .ogr .ad{font-size:9px;padding:0 5px;border-radius:6px}
.saha .ogr.oyuncu .ad{font-size:11px;padding:1px 8px}
.saha .ogr.noel .ad{background:#0369a1}
.saha .ogr.gorevli .ad{background:#334155}
.ogr.egil svg{transform:scaleY(.72)}
.ogr.sola.egil svg{transform:scaleX(-1) scaleY(.72)}
.saha>canvas.bh-kar{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4999}
.bh-dekor{position:absolute;left:0;top:0;pointer-events:none}
.bh-dekor svg{width:100%;height:100%;display:block;overflow:visible}
.bh-kardan svg{transform-origin:50% 100%}
.bh-kardan .bh-kad{position:absolute;left:50%;top:100%;transform:translateX(-50%);white-space:nowrap;font:800 9px/1.3 system-ui,sans-serif;color:#fff;background:#0369a1;padding:0 5px;border-radius:6px}
.bh-kizak{position:absolute;left:0;top:0;pointer-events:none}
.bh-ks-on{display:block;width:86px;height:128px;margin:0 auto 6px}.bh-ks-on svg{width:100%;height:100%}
.bh-ks{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:8px 0}.bh-ks b{width:100%;font-size:.9rem;color:#fde68a}
.bh-ks button{padding:6px 12px;border-radius:999px;border:2px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font:800 .85rem system-ui,sans-serif;cursor:pointer}
.bh-ks button[aria-pressed="true"]{background:#fde68a;color:#422006;border-color:#fde68a}
.bh-kizak svg,.bh-evcil svg{width:100%;height:100%;display:block;overflow:visible}
.bh-evcil{position:absolute;left:0;top:0;pointer-events:none}
.bh-evcil.sola svg{transform:scaleX(-1)}
.bh-kardan.bh-pop svg{animation:bhPop .45s ease-out}
@keyframes bhPop{0%{transform:scale(.6)}60%{transform:scale(1.12)}100%{transform:scale(1)}}
.bh-kt{position:absolute;left:0;top:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 55%,#cbd5e1);box-shadow:0 1px 2px rgba(15,23,42,.4);pointer-events:none;z-index:4990}
.bh-puf{position:absolute;border-radius:50%;background:radial-gradient(closest-side,#fff,rgba(255,255,255,.75) 50%,transparent);pointer-events:none;z-index:4991;animation:bhPuf .45s ease-out forwards}
@keyframes bhPuf{from{transform:scale(.3);opacity:1}to{transform:scale(1.5);opacity:0}}
.bh-ampul{animation:bhAmpul 1.4s ease-in-out infinite}
@keyframes bhAmpul{50%{opacity:.3}}
.bh-parilti{animation:bhParilti 2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes bhParilti{50%{opacity:.3;transform:scale(1.3)}}
@media (prefers-reduced-motion:reduce){.ogr .kr-isik,.ogr .kr-yildiz b,.bh-ampul,.bh-parilti,.bh-kardan.bh-pop svg{animation:none}.ogr .kr-yildiz{display:none}}
</style>`);
// Oyuncu için katılınabilir yerler: sahalar ve park aletleri
const BOLGE = {salincak: [PKX(.065), PKY(.3), PKX(.175), PKY(.47)], kaydirak: [PKX(.18), PKY(.3), PKX(.28), PKY(.45)], tahterevalli: [PKX(.28), PKY(.37), PKX(.39), PKY(.47)], okul: [.46, .2, .54, .262], banka: [.722, .345, .802, .485]};   // banka: bankamatiğin önü ve yanları, sorusuz açılır; okul: kapının önü (okul_ici.js)
const SORU = {basket: ['🏀', 'Basket oynamak ister misin?'], voleybol: ['🏐', 'Voleybol oynamak ister misin?'], futbol: ['⚽', 'Futbol oynamak ister misin?'],
  kartopu: ['❄️', 'Kar topu oynamak ister misin?'], kardan: ['⛄', 'Kardan adam yapmak ister misin?'], paten: ['⛸️', 'Buz pateni yapmak ister misin?'],
  kizak: ['🛷', 'Kızakla kaymak ister misin?'],
  salincak: ['🛝', 'Salıncakta sallanmak ister misin?'], kaydirak: ['🛝', 'Kaydıraktan kaymak ister misin?'], tahterevalli: ['⚖️', 'Tahterevalliye binmek ister misin?'], okul: ['🏫', 'Okula girmek ister misin?']};
let bahce = null;
function bolgeBul(fx, fy){
  for (const k of ['basket', 'voleybol', 'futbol', 'kartopu', 'kardan', 'paten', 'kizak']) { const [x0, y0, x1, y1] = ALAN[k]; if (fx > x0 && fx < x1 && fy > y0 + YER.soruPay && fy < y1) return k; }
  for (const [k, [x0, y0, x1, y1]] of Object.entries(BOLGE)) if (fx > x0 && fx < x1 && fy > y0 && fy < y1) return k;
  return null;
}
const yildizNok = (cx, cy, rr) => Array.from({length: 10}, (_, i) => { const a = Math.PI + i * Math.PI / 5, q = i % 2 ? rr * .382 : rr; return `${cx + q * Math.cos(a)},${cy + q * Math.sin(a)}`; }).join(' ');
// Basket potası: direk sahanın sağ kenarında; pota yüksekliği karakter boyuna göre
function potaYeri(W, H, b){
  const [, by0, bx1, by1] = ALAN.basket, x = bx1 * W - b * .2, yer = (by0 + .45 * (by1 - by0)) * H, ust = yer - b * 2.1;
  return {x, yer, ust, hx: x - b * .32, hy: ust + b * .42};
}
// Buz pateni pisti: alanın içine oturan elips
function pistYeri(W, H){ const [x0, y0, x1, y1] = ALAN.paten; return {cx: (x0 + x1) / 2 * W, cy: (y0 + y1) / 2 * H, rx: (x1 - x0) / 2 * W - 6, ry: (y1 - y0) / 2 * H - 6}; }
function zeminSvg(W, H, b, camYeri = () => true){
  const X = f => f * W, Y = f => f * H, [fx0, fy0, fx1, fy1] = ALAN.futbol, [bx0, by0, bx1, by1] = ALAN.basket, [vx0, vy0, vx1, vy1] = ALAN.voleybol;
  // Okul logosu (meşale): yuvarlak kırpılır; kapının üstünde büyük, kapı kanatlarında küçük
  let lgNo = 0;
  const logo = (cx, cy, r) => { const id = 'bhLogo' + lgNo++;
    return `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r + 1.5}" fill="#e2e8f0"/><image href="../dort_islem_bir_kelime/okul_logo.jpg" x="${cx - r / .49 / 2}" y="${cy - r / .49 / 2}" width="${r / .49}" height="${r / .49}" clip-path="url(#${id})"/>`; };
  const kutu = (x0, y0, x1, y1, ek = '') => `<rect x="${X(x0)}" y="${Y(y0)}" width="${X(x1 - x0)}" height="${Y(y1 - y0)}" ${ek}/>`;
  const pencere = [[.2, .42], [.58, .8]].map(([p, q]) => [.097, .148].map(y => Array.from({length: 5}, (_, i) =>
    kutu(p + i * (q - p) / 5 + .007, y, p + (i + 1) * (q - p) / 5 - .007, y + .034, 'rx="2" fill="url(#bhCam)" stroke="#94a3b8" stroke-width="1.5"')).join('')).join('')).join('');
  // Karlı çam (taban ortası x,y; boy h piksel)
  const cam = (x, y, h) => `<ellipse cx="${x}" cy="${y}" rx="${h * .3}" ry="${h * .05}" fill="#475569" opacity=".2"/><rect x="${x - h * .035}" y="${y - h * .14}" width="${h * .07}" height="${h * .14}" fill="#6b4226"/>` +
    [0, 1, 2].map(i => { const yb = y - h * (.12 + .24 * i), hw = h * (.32 - .08 * i), ya = yb - h * .4;
      return `<path d="M${x - hw} ${yb} L${x} ${ya} L${x + hw} ${yb} Q${x} ${yb - h * .06} ${x - hw} ${yb}Z" fill="${i % 2 ? '#1d6b40' : '#17603a'}"/>` +
        `<path d="M${x - hw} ${yb} Q${x} ${yb - h * .07} ${x + hw} ${yb}" stroke="#f8fafc" stroke-width="${h * .03}" fill="none" stroke-linecap="round"/>`; }).join('') +
    `<path d="M${x - h * .07} ${y - h * .82} L${x} ${y - h} L${x + h * .07} ${y - h * .82} Q${x} ${y - h * .86} ${x - h * .07} ${y - h * .82}Z" fill="#fff"/>`;
  const yigin = (fx, fy, r) => `<ellipse cx="${X(fx)}" cy="${Y(fy) + r * .15}" rx="${r * 1.3}" ry="${r * .3}" fill="#94a3b8" opacity=".2"/><path d="M${X(fx) - r * 1.2} ${Y(fy)} Q${X(fx) - r * .7} ${Y(fy) - r * .9} ${X(fx)} ${Y(fy) - r * .6} Q${X(fx) + r * .6} ${Y(fy) - r * 1.1} ${X(fx) + r * 1.2} ${Y(fy)}Z" fill="#fff" stroke="#dbe4ef" stroke-width="1"/>`;
  // Türk bayrağı: yükseklik G, en 1,5G; hilal merkezi gönderden G/2, iç daire 0,0625G sağda; yıldız hilalin ağzında, bir ucu gönder yönünde.
  const G = Math.max(18, Math.min(Y(.075), 44)), px = X(.115), py = Y(.012);
  const bez = `M0 0 H${1.5 * G} Q${1.42 * G} ${G * .5} ${1.5 * G} ${G} H0Z`;
  const bayrak = `<rect x="${px - 2}" y="${py - 2}" width="4" height="${Y(.235) - py}" rx="2" fill="#94a3b8"/><circle cx="${px}" cy="${py - 3}" r="3.5" fill="#facc15"/>
    <g transform="translate(${px + 2} ${py})"><path d="${bez}" fill="#e30a17"/>
    <circle cx="${.5 * G}" cy="${.5 * G}" r="${.25 * G}" fill="#fff"/><circle cx="${.5625 * G}" cy="${.5 * G}" r="${.2 * G}" fill="#e30a17"/>
    <polygon points="${yildizNok(.7312 * G, .5 * G, .125 * G)}" fill="#fff"/><path d="${bez}" fill="url(#bhBayrak)"/></g>`;
  // Çatıdan sarkan yılbaşı ışıkları: her sarkmada üç ampul, sırayla yanıp söner
  const renk = ['#ef4444', '#facc15', '#22c55e', '#3b82f6'];
  let isikYol = `M${X(.19)} ${Y(.05)}`, ampul = '';
  for (let i = 0; i < 10; i++) {
    const a = .19 + i * .062, c = a + .031, e = a + .062; isikYol += ` Q${X(c)} ${Y(.07)} ${X(e)} ${Y(.05)}`;
    [.25, .5, .75].forEach((t, j) => { const u = 1 - t, x = u * u * a + 2 * u * t * c + t * t * e, y = u * u * .05 + 2 * u * t * .07 + t * t * .05;
      ampul += `<circle class="bh-ampul" cx="${X(x)}" cy="${Y(y) + 2}" r="${Math.max(2.2, Math.min(Y(.006), 4))}" fill="${renk[(i * 3 + j) % 4]}" style="animation-delay:${((i * 3 + j) % 5) * .28}s"/>`; });
  }
  const catiIsik = `<path d="${isikYol}" stroke="#1f2937" stroke-width="1.2" fill="none"/>${ampul}`;
  // Yazlık kantin kulübesi: ahşap gövde, çizgili dalgalı tente (üstü karlı), tabela, tezgâhta renkli ürünler, önünde paspas
  // Kulübe bu kutuya çizilir, sonra alt-ortasından KANTIN kutusuna küçültülür (karakterlere göre devasa durmasın); paspas küçülmez.
  const [kx0, ky0, kx1, ky1] = [.78, .253, .91, .44], ks = (KANTIN[2] - KANTIN[0]) / (kx1 - kx0), kw = kx1 - kx0, serit = 8, sw = (kw + .02) / serit, tY0 = ky0 - .005, tY1 = ky0 + .028;
  const tente = Array.from({length: serit}, (_, i) => { const a = kx0 - .01 + i * sw;
    return `<path d="M${X(a)} ${Y(tY0)} H${X(a + sw)} L${X(a + sw)} ${Y(tY1)} Q${X(a + sw / 2)} ${Y(tY1 + .02)} ${X(a)} ${Y(tY1)} Z" fill="${i % 2 ? '#fff' : '#ef4444'}"/>`; }).join('');
  const urunler = ['#f472b6', '#facc15', '#60a5fa', '#34d399', '#fb923c', '#a78bfa'].map((c, i) =>
    `<circle cx="${X(kx0 + .02 + i * (kw - .04) / 5)}" cy="${Y(ky1 - .075)}" r="${Math.min(X(.008), Y(.014))}" fill="${c}"/>`).join('');
  const kantin = `<g transform="translate(${X(KANTIN_KAPI[0])} ${Y(ky1)}) scale(${ks}) translate(${-X(KANTIN_KAPI[0])} ${-Y(ky1)})"><ellipse cx="${X((kx0 + kx1) / 2)}" cy="${Y(ky1) + 2}" rx="${X(kw * .62)}" ry="${Y(.02)}" fill="#000" opacity=".18"/>
    ${kutu(kx0, ky0 + .03, kx1, ky1, 'rx="6" fill="url(#bhAhsap)" stroke="#7c4a1d" stroke-width="2"')}
    ${[.33, .66].map(f => `<path d="M${X(kx0)} ${Y(ky0 + .03 + (ky1 - ky0 - .03) * f)} H${X(kx1)}" stroke="#9a6434" stroke-width="1.5" opacity=".6"/>`).join('')}
    ${kutu(kx0 + .012, ky0 + .062, kx1 - .012, ky1 - .055, 'rx="4" fill="#3b2a1a"')}
    <path d="M${X(kx0 + .012)} ${Y(ky0 + .062)} h${X(kw - .024)}" stroke="#fde68a" stroke-width="2" opacity=".5"/>
    ${urunler}${kutu(kx0 - .006, ky1 - .058, kx1 + .006, ky1 - .04, 'rx="3" fill="#f5e6c8" stroke="#c8a774" stroke-width="1.5"')}
    ${tente}<path d="M${X(kx0 - .01)} ${Y(tY0)} H${X(kx1 + .01)}" stroke="#991b1b" stroke-width="3"/>${kutu(kx0 - .013, tY0 - .009, kx1 + .013, tY0 + .004, 'rx="4" fill="#fff"')}
    ${kutu(kx0 - .004, ky0 - .062, kx1 + .004, ky0 - .006, 'rx="8" fill="#1e3a8a" stroke="#fde68a" stroke-width="2"')}${kutu(kx0 - .002, ky0 - .069, kx1 + .002, ky0 - .056, 'rx="5" fill="#fff"')}
    ${ampulYazi('KANTİN', X((kx0 + kx1) / 2), Y(ky0 - .033), X(kw + .008) * .88, Y(.056) * .74)}</g>
    <ellipse cx="${X(KANTIN_KAPI[0])}" cy="${Y(ky1 + .025)}" rx="${X(.032)}" ry="${Y(.014)}" fill="#b45309" opacity=".85"/>
    <ellipse cx="${X(KANTIN_KAPI[0])}" cy="${Y(ky1 + .025)}" rx="${X(.024)}" ry="${Y(.009)}" fill="none" stroke="#fde68a" stroke-width="1.5" stroke-dasharray="3 3"/>`;
  // Jeton Bankası: kantinin solunda ayaklı bankamatik
  const [ax0, , ax1, ay1] = BANKA, aw = X(ax1 - ax0), ax = X(ax0), ayt = Y(ay1) - aw * 2.5, ap = (x, y, w, h, ek) => `<rect x="${ax + x * aw}" y="${ayt + y * aw}" width="${w * aw}" height="${h * aw}" ${ek}/>`;
  const banka = `<ellipse cx="${ax + aw / 2}" cy="${Y(ay1)}" rx="${aw * .72}" ry="${aw * .16}" fill="#000" opacity=".18"/>${ap(0, .5, 1, 2, 'rx="4" fill="#1d4ed8" stroke="#172554" stroke-width="1.5"')}${ap(.12, .66, .76, .62, 'rx="3" fill="#7dd3fc" stroke="#0f172a" stroke-width="2"')}
    <circle cx="${ax + aw * .5}" cy="${ayt + aw * .97}" r="${aw * .19}" fill="#fbbf24" stroke="#b45309" stroke-width="1.5"/>${ap(.12, 1.4, .44, .34, 'rx="2" fill="#e2e8f0"')}${ap(.64, 1.42, .24, .07, 'fill="#0f172a"')}${ap(.64, 1.6, .24, .07, 'fill="#facc15"')}${ap(.12, 1.92, .76, .14, 'rx="2" fill="#0f172a"')}
    ${ap(-.42, -.02, 1.84, .5, 'rx="5" fill="#1e3a8a" stroke="#fde68a" stroke-width="2"')}${ap(-.4, -.12, 1.8, .16, 'rx="4" fill="#fff"')}<text x="${ax + aw / 2}" y="${ayt + aw * .36}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="${aw * .34}" fill="#ffe9a8" textLength="${aw * 1.6}" lengthAdjust="spacingAndGlyphs">JETON BANKASI</text>`;
  // Taş yollar (kar küreklenmiş, kenarlarında kar); ortada yuvarlak meydan, kantin kapısına kısa patika
  const yol = ([a, c, e, d]) => kutu(a, c, e, d, 'fill="url(#bhTas)"') + `<path d="M${X(a)} ${Y(c)} H${X(e)} M${X(a)} ${Y(d)} H${X(e)} M${X(a)} ${Y(c)} V${Y(d)} M${X(e)} ${Y(c)} V${Y(d)}" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
  const meydanR = Math.min(X(.07), Y(.07));
  const yollar = yol(YOL_DIKEY) + yol(YOL_YATAY) + yol([KANTIN_KAPI[0] - .03, KANTIN[3] - .01, KANTIN_KAPI[0] + .03, YOL_YATAY[1]]) +
    kutu(YOL_DIKEY[0] + .002, YOL_YATAY[1] + .002, YOL_DIKEY[2] - .002, YOL_YATAY[3] - .002, 'fill="url(#bhTas)"') +
    `<circle cx="${X(.5)}" cy="${Y(.53)}" r="${meydanR}" fill="url(#bhTas)" stroke="#fff" stroke-width="3"/><circle cx="${X(.5)}" cy="${Y(.53)}" r="${meydanR * .55}" fill="none" stroke="#cdbfa6" stroke-width="3"/>`;
  // Yol başındaki kemer: şeker çubuğu direkler, kavisli "KIŞ ŞENLİĞİ" pankartı
  // Pankart kar topu ve voleybol alanlarının arasına sığar; yazı orta çizgide, textLength ile her yazı tipinde pankartın içinde kalır.
  const kfs2 = Math.min(Y(.02), X(.108) / 10.5), kemerYol = `M${X(.442)} ${Y(.29)} Q${X(.5)} ${Y(.271)} ${X(.558)} ${Y(.29)}`;
  const kemer = [.445, .555].map(f => `<path d="M${X(f)} ${Y(.245)} V${Y(.318)}" stroke="#fff" stroke-width="5"/><path d="M${X(f)} ${Y(.245)} V${Y(.318)}" stroke="#dc2626" stroke-width="5" stroke-dasharray="4 4"/><circle cx="${X(f)}" cy="${Y(.243)}" r="4" fill="#facc15"/>`).join('') +
    `<path d="M${X(.437)} ${Y(.268)} Q${X(.5)} ${Y(.248)} ${X(.563)} ${Y(.268)} L${X(.563)} ${Y(.298)} Q${X(.5)} ${Y(.278)} ${X(.437)} ${Y(.298)}Z" fill="#b91c1c" stroke="#facc15" stroke-width="2"/>
    <path id="bhKemerYol" d="${kemerYol}" fill="none"/><text font-size="${kfs2}" font-weight="800" fill="#fff" letter-spacing=".5" font-family="Baloo 2,sans-serif"><textPath href="#bhKemerYol" startOffset="50%" text-anchor="middle" textLength="${X(.108)}" lengthAdjust="spacingAndGlyphs">${Date.now() < TATIL_BAS ? 'MUTLU YILLAR' : 'KIŞ ŞENLİĞİ'}</textPath></text>`;
  // Buz pateni pisti: kar seddi, buz, paten izleri, parıltı
  const R = pistYeri(W, H);
  const pist = `<ellipse cx="${R.cx}" cy="${R.cy + 3}" rx="${R.rx + 9}" ry="${R.ry + 8}" fill="#fff" filter="url(#bhGolge)"/>
    <ellipse cx="${R.cx}" cy="${R.cy}" rx="${R.rx}" ry="${R.ry}" fill="url(#bhBuz)" stroke="#7dd3fc" stroke-width="2"/>
    ${[.45, .62, .8].map((k, i) => `<ellipse cx="${R.cx}" cy="${R.cy}" rx="${R.rx * k}" ry="${R.ry * k}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".55" stroke-dasharray="${30 + i * 14} ${18 + i * 9}"/>`).join('')}
    <ellipse cx="${R.cx - R.rx * .35}" cy="${R.cy - R.ry * .45}" rx="${R.rx * .3}" ry="${R.ry * .12}" fill="#fff" opacity=".45" transform="rotate(-12 ${R.cx - R.rx * .35} ${R.cy - R.ry * .45})"/>`;
  // Kar topu alanı ve kardan adam bahçesi: çiğnenmiş kar, kesik kenar, köşede kartopu yığınları
  const alanKar = (k, renk) => { const [a, c, e, d] = ALAN[k]; return kutu(a, c, e, d, `rx="12" fill="${renk}"`) + kutu(a + .006, c + .01, e - .006, d - .01, 'rx="9" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 5"'); };
  const toplarYigin = (fx, fy) => { const r = Math.max(2.5, b * .07), x = X(fx), y = Y(fy); return [[-r * 1.05, 0], [r * 1.05, 0], [0, -r * 1.6]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r}" fill="#fff" stroke="#cbd5e1" stroke-width=".8"/>`).join(''); };
  // Basket: pota, tahta ve direk; boya alanı potanın önünde
  const Pt = potaYeri(W, H, b), bw = bx1 - bx0, bh = by1 - by0, pmy = Pt.yer / H;
  const basket = `<g filter="url(#bhGolge)">${kutu(bx0 - .01, by0 - .014, bx1 + .01, by1 + .014, 'rx="10" fill="#1e3a8a"')}</g>
    ${kutu(bx0, by0, bx1, by1, 'fill="#e0894c" stroke="#fff" stroke-width="2.5"')}${kutu(bx0, by0, bx1, by1, 'fill="url(#bhSerp)"')}
    ${kutu(bx1 - .28 * bw, pmy - .19 * bh, bx1, pmy + .19 * bh, 'fill="#2563eb" stroke="#fff" stroke-width="2"')}
    <circle cx="${X(bx1 - .28 * bw)}" cy="${Pt.yer}" r="${Math.min(Y(.19 * bh), X(.2 * bw))}" fill="none" stroke="#fff" stroke-width="2"/>
    <path d="M${X(bx1)} ${Y(pmy - .37 * bh)} A${X(.62 * bw)} ${Y(.37 * bh)} 0 0 0 ${X(bx1)} ${Y(pmy + .37 * bh)}" fill="none" stroke="#fff" stroke-width="2.5"/>
    <path d="M${X(bx0)} ${Y(pmy - .19 * bh)} A${X(.12 * bw)} ${Y(.19 * bh)} 0 0 1 ${X(bx0)} ${Y(pmy + .19 * bh)}" fill="none" stroke="#fff" stroke-width="2.5"/>
    <rect x="${Pt.x - 2.5}" y="${Pt.ust}" width="5" height="${Pt.yer - Pt.ust}" rx="2" fill="#334155"/>
    <rect x="${Pt.x - b * .55}" y="${Pt.ust - b * .08}" width="${b * .67}" height="${b * .46}" rx="2" fill="#fff" stroke="#334155" stroke-width="2"/>
    <rect x="${Pt.x - b * .32}" y="${Pt.ust + b * .1}" width="${b * .26}" height="${b * .18}" fill="none" stroke="#ef4444" stroke-width="1.5"/>
    <rect x="${Pt.x - b * .56}" y="${Pt.ust - b * .14}" width="${b * .69}" height="${b * .08}" rx="2" fill="#fff"/>
    <ellipse cx="${Pt.hx}" cy="${Pt.hy}" rx="${b * .2}" ry="${Math.max(2.5, b * .06)}" fill="none" stroke="#ef4444" stroke-width="2.5"/>`;
  // Futbol: kaleler ve ceza alanları sahaya oranla
  const fw = fx1 - fx0, fh = fy1 - fy0, fm = (fx0 + fx1) / 2, fmy = (fy0 + fy1) / 2;
  const futbol = `<g filter="url(#bhGolge)">${kutu(fx0 - .01, fy0 - .014, fx1 + .01, fy1 + .014, 'rx="10" fill="#f8fafc"')}</g>
    ${kutu(fx0, fy0, fx1, fy1, 'fill="url(#bhSaha)" stroke="#fff" stroke-width="2.5"')}${kutu(fx0, fy0, fx1, fy1, 'fill="url(#bhSerp)"')}
    <path d="M${X(fm)} ${Y(fy0)} V${Y(fy1)}" stroke="#fff" stroke-width="2.5"/><circle cx="${X(fm)}" cy="${Y(fmy)}" r="${Math.min(Y(fh * .2), X(fw * .14))}" fill="none" stroke="#fff" stroke-width="2.5"/>
    <circle cx="${X(fm)}" cy="${Y(fmy)}" r="3" fill="#fff"/>
    ${kutu(fx0, fmy - fh * .275, fx0 + fw * .13, fmy + fh * .275, 'fill="none" stroke="#fff" stroke-width="2"')}${kutu(fx1 - fw * .13, fmy - fh * .275, fx1, fmy + fh * .275, 'fill="none" stroke="#fff" stroke-width="2"')}
    ${kutu(fx0 - .012, fmy - fh * .1625, fx0, fmy + fh * .1625, 'fill="url(#bhAg)" stroke="#fff" stroke-width="2.5"')}${kutu(fx1, fmy - fh * .1625, fx1 + .012, fmy + fh * .1625, 'fill="url(#bhAg)" stroke="#fff" stroke-width="2.5"')}`;
  // Park: eski ölçüler PKX/PKY ile yeni kutuya taşınır
  const PX = f => X(PKX(f)), PY = f => Y(PKY(f));
  const park = `${kutu(...ALAN.gezi, 'rx="14" fill="#f2a98b" stroke="#fff" stroke-width="3"')}${kutu(ALAN.gezi[0] + .006, ALAN.gezi[1] + .01, ALAN.gezi[2] - .006, ALAN.gezi[3] - .01, 'rx="10" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 5" opacity=".7"')}
    <path d="M${PX(.08)} ${PY(.33)} H${PX(.16)} M${PX(.08)} ${PY(.33)} L${PX(.1)} ${PY(.45)} M${PX(.16)} ${PY(.33)} L${PX(.14)} ${PY(.45)}" stroke="#dc2626" stroke-width="4" stroke-linecap="round"/>
    <path d="M${PX(.078)} ${PY(.33) - 3} H${PX(.162)}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <path d="M${PX(.325)} ${PY(.42)} L${PX(.325) - 6} ${PY(.47)} H${PX(.325) + 6}Z" fill="#475569"/>
    <path d="M${PX(.2)} ${PY(.31)} V${PY(.38)} M${PX(.215)} ${PY(.31)} V${PY(.38)}" stroke="#475569" stroke-width="2.5"/>
    <path d="M${PX(.215)} ${PY(.315)} Q${PX(.25)} ${PY(.32)} ${PX(.27)} ${PY(.375)}" stroke="#3b82f6" stroke-width="${Math.max(4, b * .13)}" fill="none" stroke-linecap="round"/>`;
  // Kızak tepesi: karlı tümsek, ön yüzde kızak izi, sol yamaçta basamaklar
  const [zx0, zy0, zx1, zy1] = ALAN.kizak, zt = KIZAK.tepe;
  const tepe = `<path d="M${X(zx0)} ${Y(zy1)} Q${X(zx0 + .012)} ${Y(zy0 + .05)} ${X(zt[0])} ${Y(zt[1] - .012)} Q${X(zx1 - .008)} ${Y(zy0 + .04)} ${X(zx1)} ${Y(zy1)}Z" fill="#fff" stroke="#dbe4ef" stroke-width="1.5" filter="url(#bhGolge)"/>
    <path d="M${X(zx0 + .04)} ${Y(zy1)} Q${X(zx0 + .03)} ${Y(zy0 + .12)} ${X(zt[0] - .006)} ${Y(zt[1] + .005)}" stroke="#e2e8f0" stroke-width="${Math.max(6, b * .3)}" fill="none" opacity=".8"/>
    ${[KIZAK.tepe[0] - .009, KIZAK.tepe[0] + .009].map(x => `<path d="M${X(x)} ${Y(zt[1] + .01)} L${X(x + .005)} ${Y(zy1 - .004)}" stroke="#bae6fd" stroke-width="2.2" stroke-linecap="round"/>`).join('')}
    ${Array.from({length: 6}, (_, i) => { const t = (i + .5) / 6, x = KIZAK.dip[0] + (KIZAK.yan[0] - KIZAK.dip[0]) * t, y = KIZAK.dip[1] + (KIZAK.yan[1] - KIZAK.dip[1]) * t;
      return `<path d="M${X(x) - 5} ${Y(y)} h10" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>`; }).join('')}`;
  const fs = Math.min(Y(.027), X(.44) / 14);
  return `<svg class="zemin" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><defs>
    <linearGradient id="bhGok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93b4d8"/><stop offset="1" stop-color="#eaf2fb"/></linearGradient>
    <linearGradient id="bhDuvar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffefb"/><stop offset="1" stop-color="#e2ddd2"/></linearGradient>
    <linearGradient id="bhKule" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e11d2e"/><stop offset="1" stop-color="#b91c1c"/></linearGradient>
    <linearGradient id="bhCam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fef9c3"/><stop offset=".5" stop-color="#fde68a"/><stop offset="1" stop-color="#fbbf24"/></linearGradient>
    <linearGradient id="bhAhsap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0a96d"/><stop offset="1" stop-color="#a8682f"/></linearGradient>
    <linearGradient id="bhBayrak" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".55" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient>
    <radialGradient id="bhBuz" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#f0f9ff"/><stop offset=".6" stop-color="#bae6fd"/><stop offset="1" stop-color="#7dd3fc"/></radialGradient>
    <pattern id="bhKarZ" width="140" height="80" patternUnits="userSpaceOnUse"><rect width="140" height="80" fill="#f3f7fc"/><ellipse cx="34" cy="22" rx="30" ry="6" fill="#e7eef7"/><ellipse cx="104" cy="60" rx="34" ry="7" fill="#e9f0f8"/>
      <circle cx="78" cy="16" r="1.3" fill="#fff"/><circle cx="14" cy="54" r="1" fill="#c9dcf0"/><circle cx="122" cy="28" r="1" fill="#c9dcf0"/><circle cx="60" cy="70" r="1.1" fill="#d6e4f3"/></pattern>
    <pattern id="bhSaha" x="${X(fx0)}" width="${X(fw / 5)}" height="10" patternUnits="userSpaceOnUse"><rect width="${X(fw / 10)}" height="10" fill="#4f9a5a"/><rect x="${X(fw / 10)}" width="${X(fw / 10)}" height="10" fill="#58a663"/></pattern>
    <pattern id="bhSerp" width="46" height="34" patternUnits="userSpaceOnUse"><circle cx="6" cy="7" r="1.4" fill="#fff" opacity=".8"/><circle cx="28" cy="22" r="1.1" fill="#fff" opacity=".7"/><circle cx="38" cy="5" r=".9" fill="#fff" opacity=".7"/><circle cx="16" cy="29" r="1" fill="#fff" opacity=".6"/></pattern>
    <pattern id="bhTas" width="22" height="12" patternUnits="userSpaceOnUse"><rect width="22" height="12" fill="#ddd5c6"/><path d="M0 11.5 H22 M11 0 V6 M0 6 H22 M21.5 6 V12" stroke="#c4b69e" stroke-width="1"/></pattern>
    <pattern id="bhAg" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0 L5 5 M5 0 L0 5" stroke="#fff" stroke-width=".8" opacity=".8"/></pattern>
    <filter id="bhGolge" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#1e3a5f" flood-opacity=".22"/></filter>
  </defs>
    <rect width="${W}" height="${Y(.24)}" fill="url(#bhGok)"/>
    <path d="M0 ${Y(.24)} L0 ${Y(.15)} L${X(.06)} ${Y(.1)} L${X(.12)} ${Y(.16)} L${X(.17)} ${Y(.13)} L${X(.22)} ${Y(.24)}Z M${X(.78)} ${Y(.24)} L${X(.84)} ${Y(.14)} L${X(.9)} ${Y(.18)} L${X(.95)} ${Y(.09)} L${W} ${Y(.14)} L${W} ${Y(.24)}Z" fill="#c3d3e6"/>
    <path d="M${X(.04)} ${Y(.117)} L${X(.06)} ${Y(.1)} L${X(.085)} ${Y(.123)} L${X(.07)} ${Y(.12)} L${X(.06)} ${Y(.128)} Z M${X(.93)} ${Y(.11)} L${X(.95)} ${Y(.09)} L${X(.975)} ${Y(.105)} L${X(.96)} ${Y(.104)} L${X(.95)} ${Y(.113)} Z" fill="#fff"/>
    <ellipse cx="${X(.29)}" cy="${Y(.02)}" rx="${X(.05)}" ry="${Y(.014)}" fill="#f8fafc" opacity=".9"/><ellipse cx="${X(.7)}" cy="${Y(.018)}" rx="${X(.06)}" ry="${Y(.013)}" fill="#f1f5f9" opacity=".85"/>
    <g filter="url(#bhGolge)">${kutu(.19, .045, .81, .205, 'fill="url(#bhDuvar)"')}</g>${kutu(.18, .035, .82, .05, 'rx="3" fill="#334155"')}
    ${kutu(.177, .026, .823, .04, 'rx="6" fill="#fff"')}${Array.from({length: 16}, (_, i) => `<circle cx="${X(.2 + i * .04)}" cy="${Y(.04)}" r="${Math.max(2, Y(.005))}" fill="#fff"/>`).join('')}
    ${kutu(.19, .19, .81, .205, 'fill="#cbd5e1"')}${pencere}
    ${kutu(.425, .015, .575, .205, 'fill="url(#bhKule)"')}${kutu(.415, .008, .585, .022, 'rx="3" fill="#7f1d1d"')}${kutu(.412, .0, .588, .013, 'rx="4" fill="#fff"')}
    ${kutu(.27, .05, .73, .086, 'rx="7" fill="#1d2f7a" stroke="#facc15" stroke-width="2"')}
    <text x="${X(.5)}" y="${Y(.068) + fs * .36}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="#fff" letter-spacing="1" class="tabela" font-family="Baloo 2,sans-serif">FMV ISPARTAKULE IŞIK ORTAOKULU</text>
    ${yilbasiMi() ? catiIsik : ''}
    ${kutu(.465, .125, .535, .205, 'fill="url(#bhCam)" stroke="#f8fafc" stroke-width="3"')}<path d="M${X(.5)} ${Y(.125)} V${Y(.205)}" stroke="#f8fafc" stroke-width="2"/>
    <circle cx="${X(.5)}" cy="${Y(.106)}" r="${Math.min(Y(.017), X(.03)) + 5}" fill="none" stroke="#15803d" stroke-width="5" stroke-dasharray="4 2"/>
    ${logo(X(.5), Y(.106), Math.min(Y(.017), X(.03)))}${logo(X(.4825), Y(.16), Math.min(Y(.011), X(.012)))}${logo(X(.5175), Y(.16), Math.min(Y(.011), X(.012)))}
    <path d="M${X(.5) - 6} ${Y(.106) + Math.min(Y(.017), X(.03)) + 8} l6 -4 l6 4 l-6 2z" fill="#dc2626"/>
    ${kutu(.45, .205, .55, .215, 'fill="#cbd5e1"')}${kutu(.44, .215, .56, .225, 'fill="#e2e8f0"')}
    ${kutu(0, .225, 1, .25, 'fill="url(#bhTas)"')}${kutu(0, .25, 1, 1, 'fill="url(#bhKarZ)"')}
    ${kutu(.19, .2, .44, .222, 'rx="9" fill="#2f9e44"')}${kutu(.56, .2, .81, .222, 'rx="9" fill="#2f9e44"')}
    ${kutu(.19, .196, .44, .207, 'rx="6" fill="#fff"')}${kutu(.56, .196, .81, .207, 'rx="6" fill="#fff"')}
    ${bayrak}${[.045, .955].filter(x => camYeri(x, .222)).map(x => cam(X(x), Y(.222), Y(.19))).join('')}${yollar}${yilbasiMi() || senlikMi() ? kemer : ''}
    ${futbol}${basket}
    <g filter="url(#bhGolge)">${kutu(vx0 - .01, vy0 - .014, vx1 + .01, vy1 + .014, 'rx="10" fill="#0f766e"')}</g>
    ${kutu(vx0 + .012, vy0 + .012, vx1 - .012, vy1 - .008, 'fill="#2dd4bf" stroke="#fff" stroke-width="2.5"')}${kutu(vx0 + .012, vy0 + .012, vx1 - .012, vy1 - .008, 'fill="url(#bhSerp)"')}
    <rect x="${X((vx0 + vx1) / 2) - 2.5}" y="${Y(vy0) - b * .25}" width="5" height="${Y(vy1 - vy0) + b * .25}" rx="2" fill="#334155"/>
    <path d="M${X((vx0 + vx1) / 2)} ${Y(vy0) - b * .1} V${Y(vy1) - 4}" stroke="#fff" stroke-width="${Math.max(5, b * .16)}" stroke-dasharray="3 3" opacity=".8"/>
    ${park}${pist}${alanKar('kartopu', '#e3ecf7')}${alanKar('kardan', '#e8eff8')}
    ${toplarYigin(ALAN.kartopu[0] + .02, ALAN.kartopu[1] + .2)}${toplarYigin(ALAN.kartopu[2] - .02, ALAN.kartopu[1] + .2)}${toplarYigin(ALAN.kardan[2] - .02, ALAN.kardan[1] + .04)}
    ${kantin}${banka}${tepe}
    ${yigin(.15, .975, b * .4)}${yigin(.45, .975, b * .3)}${yigin(.66, .978, b * .38)}${yigin(.9, .975, b * .34)}${yigin(.265, .59, b * .3)}${yigin(.735, .59, b * .3)}
  </svg>`;
}
// Ayakta duran süsler (ağaç, çam, fener, bank, kar duvarı, kardan adam): ayrı eleman; ayak hizasına göre önde/arkada görünür
const AGAC_SVG = (() => {
  const top = (x, y, c) => `<circle cx="${x}" cy="${y}" r="2.7" fill="${c}"/><circle cx="${x - .8}" cy="${y - .9}" r=".8" fill="#fff" opacity=".8"/>`;
  const ampul = (x, y, c, d) => `<circle class="bh-ampul" cx="${x}" cy="${y}" r="1.5" fill="${c}" style="animation-delay:${d}s"/>`;
  return `<svg viewBox="0 0 70 100" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="35" cy="95" rx="33" ry="4.5" fill="#334155" opacity=".22"/><rect x="31" y="80" width="8" height="12" fill="#7c4a1d"/>
    <path d="M3 84 Q35 92 67 84 L35 46Z" fill="#14532d"/><path d="M8 64 Q35 71 62 64 L35 28Z" fill="#166534"/><path d="M14 44 Q35 50 56 44 L35 11Z" fill="#15803d"/>
    <path d="M3 84 Q35 92 67 84 M8 64 Q35 71 62 64 M14 44 Q35 50 56 44" stroke="#f1f5f9" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M30 20 L35 11 L40 20 Q35 18 30 20Z" fill="#fff"/>
    <path d="M9 79 Q35 87 61 73 M15 59 Q35 65 55 53 M20 39 Q35 44 50 34" stroke="#facc15" stroke-width="1.6" fill="none"/>
    ${top(14, 76, '#ef4444')}${top(31, 82, '#3b82f6')}${top(49, 78, '#facc15')}${top(59, 80, '#ef4444')}${top(22, 60, '#facc15')}${top(40, 62, '#ef4444')}
    ${top(52, 58, '#3b82f6')}${top(26, 42, '#3b82f6')}${top(44, 40, '#facc15')}${top(35, 27, '#ef4444')}
    ${ampul(22, 70, '#fde047', 0)}${ampul(44, 70, '#f472b6', .5)}${ampul(30, 52, '#60a5fa', .9)}${ampul(47, 49, '#fde047', .3)}${ampul(30, 34, '#f472b6', .7)}${ampul(40, 22, '#fde047', 1.1)}${ampul(18, 82, '#60a5fa', .2)}${ampul(53, 66, '#fde047', .6)}
    <circle class="bh-parilti" cx="35" cy="9" r="7.5" fill="#fde68a" opacity=".6"/><polygon points="${yildizNok(35, 9, 7)}" fill="#facc15" stroke="#f59e0b" stroke-width=".8" transform="rotate(180 35 9)"/>
    <rect x="5" y="84" width="16" height="11" rx="1" fill="#dc2626"/><rect x="12" y="84" width="2.2" height="11" fill="#facc15"/><rect x="5" y="88.5" width="16" height="2" fill="#facc15"/>
    <path d="M13 84 q-4.5 -4.5 -5.5 0 M13 84 q4.5 -4.5 5.5 0" stroke="#facc15" stroke-width="1.6" fill="none"/>
    <rect x="48" y="86" width="17" height="9" rx="1" fill="#2563eb"/><rect x="55.5" y="86" width="2" height="9" fill="#fff"/><rect x="48" y="89.5" width="17" height="2" fill="#fff"/>
    <rect x="25" y="89" width="11" height="7" rx="1" fill="#16a34a"/><rect x="29.5" y="89" width="2" height="7" fill="#fde047"/>
  </svg>`;
})();
const CAM_SVG = (() => { const h = 100, x = 32, y = 100;
  return `<svg viewBox="0 0 64 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="${x}" cy="${y - 3}" rx="${h * .3}" ry="${h * .05}" fill="#475569" opacity=".2"/><rect x="${x - 3.5}" y="${y - 16}" width="7" height="14" fill="#6b4226"/>` +
    [0, 1, 2].map(i => { const yb = y - h * (.12 + .24 * i) - 2, hw = h * (.32 - .08 * i), ya = yb - h * .4;
      return `<path d="M${x - hw} ${yb} L${x} ${ya} L${x + hw} ${yb} Q${x} ${yb - 6} ${x - hw} ${yb}Z" fill="${i % 2 ? '#1d6b40' : '#17603a'}"/><path d="M${x - hw} ${yb} Q${x} ${yb - 7} ${x + hw} ${yb}" stroke="#f8fafc" stroke-width="3" fill="none" stroke-linecap="round"/>`; }).join('') +
    `<path d="M${x - 7} 18 L${x} 0 L${x + 7} 18 Q${x} 14 ${x - 7} 18Z" fill="#fff"/></svg>`; })();
const FENER_SVG = `<svg viewBox="0 0 20 60" xmlns="http://www.w3.org/2000/svg"><ellipse cx="10" cy="58" rx="6" ry="1.6" fill="#334155" opacity=".25"/><rect x="8.5" y="10" width="3" height="48" fill="#334155"/><rect x="6" y="55" width="8" height="3" rx="1" fill="#334155"/>
  <circle cx="10" cy="7" r="9" fill="#fde68a" opacity=".3" class="bh-parilti"/><rect x="5" y="2" width="10" height="10" rx="2" fill="#fde68a" stroke="#334155" stroke-width="1.6"/><rect x="4" y="0" width="12" height="3" rx="1.5" fill="#fff"/>
  <circle cx="10" cy="27" r="4.6" fill="none" stroke="#15803d" stroke-width="2.6" stroke-dasharray="2 1"/><path d="M7.5 31.5 l2.5 -2 l2.5 2 l-2.5 1z" fill="#dc2626"/></svg>`;
const BANK_SVG = `<svg viewBox="0 0 50 26" xmlns="http://www.w3.org/2000/svg"><ellipse cx="25" cy="24.5" rx="23" ry="2" fill="#334155" opacity=".18"/><rect x="6" y="14" width="3" height="11" fill="#475569"/><rect x="41" y="14" width="3" height="11" fill="#475569"/>
  <rect x="2" y="4" width="46" height="4" rx="1.5" fill="#92400e"/><rect x="2" y="12" width="46" height="4" rx="1.5" fill="#92400e"/><rect x="1" y="1.5" width="48" height="3.2" rx="1.6" fill="#fff"/><rect x="1" y="9.6" width="48" height="3.2" rx="1.6" fill="#fff"/></svg>`;
const DUVAR_SVG = `<svg viewBox="0 0 100 30" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="26" width="98" height="4" rx="2" fill="#94a3b8" opacity=".3"/>
  <path d="M2 29 L2 12 Q10 6 20 10 Q30 5 40 9 Q50 4 60 9 Q70 5 80 10 Q90 6 98 12 L98 29Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
  <path d="M2 20 H98 M20 11 V20 M50 9 V20 M80 10 V20 M35 20 V29 M65 20 V29" stroke="#dbe4ef" stroke-width="1.2" fill="none"/><path d="M6 11 Q20 7 34 9" stroke="#fff" stroke-width="2" fill="none"/></svg>`;
// sus: {sapka, gozluk, yaka} eşya kimlikleri; bitmiş adama giydirilir (avatar ölçüsü kardan adamın başına küçültülür, kendi şapka/atkısı kalkar).
let susNo = 0;
function kardanSvg(e, sus){
  const S = e >= 4 && sus ? ['yaka', 'gozluk', 'sapka'].filter(k => sus[k] && ESYA[sus[k]] && ESYA[sus[k]].kat === k) : [];
  let s = '<ellipse cx="30" cy="81" rx="20" ry="3.5" fill="#64748b" opacity=".22"/>';
  if (!e) return `<svg viewBox="0 -6 60 90" xmlns="http://www.w3.org/2000/svg">${s}<ellipse cx="30" cy="77" rx="15" ry="6" fill="#fff" stroke="#cbd5e1"/><circle cx="23" cy="74" r="4.5" fill="#fff" stroke="#dbe4ef"/></svg>`;
  if (e >= 4) s += '<path d="M15 44 L3 35 M6 37.5 L2 38 M45 44 L57 34 M54 36.5 L58 36" stroke="#6b4226" stroke-width="2.2" stroke-linecap="round"/>';
  s += '<circle cx="30" cy="63" r="17" fill="#fff" stroke="#cbd5e1" stroke-width="1.2"/><path d="M17 68 Q30 77 43 68" stroke="#dbe4ef" stroke-width="3" fill="none"/>';
  if (e >= 2) s += '<circle cx="30" cy="39" r="12.5" fill="#fff" stroke="#cbd5e1" stroke-width="1.2"/>';
  if (e >= 3) s += '<circle cx="30" cy="35" r="1.6" fill="#1f2937"/><circle cx="30" cy="42" r="1.6" fill="#1f2937"/><circle cx="30" cy="20" r="9.5" fill="#fff" stroke="#cbd5e1" stroke-width="1.2"/>' +
    '<circle cx="26.8" cy="18" r="1.3" fill="#1f2937"/><circle cx="33.2" cy="18" r="1.3" fill="#1f2937"/><path d="M30 20 L41 22 L30 23.5Z" fill="#f97316"/>' +
    '<circle cx="26" cy="24.5" r=".8" fill="#1f2937"/><circle cx="28.5" cy="25.8" r=".8" fill="#1f2937"/><circle cx="31.5" cy="25.8" r=".8" fill="#1f2937"/><circle cx="34" cy="24.5" r=".8" fill="#1f2937"/>';
  if (e >= 4 && !S.includes('yaka')) s += '<path d="M20 28 Q30 33 40 28 L40.5 31.5 Q30 36 19.5 31.5Z" fill="#dc2626"/><path d="M34 31 l3 9 l4.5 -1.5 l-2.5 -8.5Z" fill="#dc2626"/><path d="M35 34 l4 -1 M36 37 l4 -1" stroke="#fff" stroke-width="1"/>';
  if (e >= 4 && !S.includes('sapka')) s += '<rect x="19" y="9" width="22" height="3" rx="1.2" fill="#1f2937"/><rect x="23" y="0" width="14" height="10" rx="1" fill="#1f2937"/><rect x="23" y="6" width="14" height="2.2" fill="#dc2626"/>';
  if (S.length) { const n = ++susNo;
    s += '<g transform="translate(30 20.5) scale(.2) translate(-100 -118)">' + S.map(k => ESYA[sus[k]].svg).join('').replace(/id="([^"]+)"/g, `id="$1_k${n}"`).replace(/url\(#([^)]+)\)/g, `url(#$1_k${n})`) + '</g>'; }
  return `<svg viewBox="0 -6 60 90" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
// Soğuk kış ışığı ve kenar gölgesi: karakterlerin de üstünde, tıklamayı geçirir.
const isikSvg = (W, H) => `<svg class="isik" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><defs>
  <radialGradient id="bhGunes" cx=".15" cy="0" r=".9"><stop offset="0" stop-color="#f0f7ff" stop-opacity=".35"/><stop offset=".5" stop-color="#e0efff" stop-opacity=".08"/><stop offset="1" stop-color="#e0efff" stop-opacity="0"/></radialGradient>
  <radialGradient id="bhKenar" cx=".5" cy=".5" r=".75"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1e3a5f" stop-opacity=".3"/></radialGradient></defs>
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
// Kar topu: iki takım arka arkaya kar duvarının ardında; arka takım duvarın arkasında, ön takım duvarın önünde durur.
function kartopuSira(B, takim){ const {H, b} = B, K = B.kis.kt, y = takim ? K.duvar[1] + b * .35 : K.duvar[0] - b * .28, [x0, , x1] = ALAN.kartopu;
  return [x0 + .02, y / H - .004, x1 - .02, y / H + .004]; }
const kardanIc = a => kardanSvg(a.evre, a.sus) + (a.ad && a.evre >= 4 ? `<span class="bh-kad">${esc(a.ad)}</span>` : '');
function kardanCiz(a){ a.el.innerHTML = kardanIc(a); a.el.classList.remove('bh-pop'); void a.el.offsetWidth; a.el.classList.add('bh-pop'); }
// Süslenmiş kardan adamlar: dolaptaki son {islem: 'kardan'} kaydı. İlk yer oyuncunun, diğerleri bahçedeki arkadaşlarından rastgele.
function kardanSusleri(adlar){
  const son = new Map();
  dolap.forEach(r => { if (r && r.islem === 'kardan' && r.name && (!son.has(r.name) || son.get(r.name).ts < r.ts)) son.set(r.name, r); });
  const ark = adlar.filter(ad => son.has(ad) && ad !== oyuncu).sort(() => Math.random() - .5);
  return [son.has(oyuncu) ? [oyuncu, son.get(oyuncu)] : null, ...ark.slice(0, 2).map(ad => [ad, son.get(ad)])];
}
// Kendi kardan adamını süsle: dolabındaki şapka, gözlük ve atkılar takılır; seçim kayda geçer ({islem: 'kardan'}), arkadaşları da görür.
async function kardanSusle(){
  const B = bahce; if (!B || B.P.katildi !== 'kardan' || document.querySelector('.pen-arka')) return;
  const sahip = bahceSahip(oyuncu), eski = (kardanSusleri([])[0] || [])[1] || {}, sec = {};
  const RAF = [['sapka', 'Şapka'], ['gozluk', 'Gözlük'], ['yaka', 'Atkı ve Kolye']].map(([k, ad]) => [k, ad, ESYA_LISTE.filter(e => e.kat === k && sahip.has(e.id))]);
  RAF.forEach(([k]) => { sec[k] = sahip.has(eski[k]) ? eski[k] : ''; });
  tuslar.clear(); B.hedef = null;
  if (!RAF.some(r => r[2].length)) { await pencere({ikon: '⛄', baslik: 'Kardan adamını süsle', metin: 'Dolabında şapka, gözlük ya da atkı yok. Kantinden alınca kardan adamına takabilirsin!'}); return; }
  const dug = (k, id, ad) => `<button type="button" data-k="${k}" data-id="${id}" aria-pressed="${sec[k] === id}">${esc(ad)}</button>`;
  const metin = `<span class="bh-ks-on" id="bhKsOn">${kardanSvg(4, sec)}</span>` + RAF.filter(r => r[2].length).map(([k, ad, l]) =>
    `<span class="bh-ks"><b>${ad}</b>${dug(k, '', 'Yok')}${l.map(e => dug(k, e.id, e.ad)).join('')}</span>`).join('');
  const cevap = pencere({ikon: '⛄', baslik: 'Kardan adamını süsle', metin, dugmeler: [{yazi: 'Vazgeç', deger: false}, {yazi: 'Kaydet', tur: 'ana', deger: true}]});
  document.querySelectorAll('.pen .bh-ks button').forEach(d => d.onclick = () => {
    sec[d.dataset.k] = d.dataset.id; sesTik();
    document.querySelectorAll(`.pen .bh-ks button[data-k="${d.dataset.k}"]`).forEach(x => x.setAttribute('aria-pressed', x === d));
    $('bhKsOn').innerHTML = kardanSvg(4, sec);
  });
  if (!(await cevap) || bahce !== B) return;
  dolapYaz({islem: 'kardan', sapka: sec.sapka || '', gozluk: sec.gozluk || '', yaka: sec.yaka || ''});
  kardanSuslerYenile(B); sesJeton(); bildir('⛄ Kardan adamın hazır! Arkadaşların da görecek.', 'iyi');
}
function kardanSuslerYenile(B){
  const sus = kardanSusleri(bahceAdlari());
  B.kis.adam.forEach((a, i) => { const z = sus[i]; a.sus = z ? z[1] : null; a.ad = z ? (z[0] === oyuncu ? 'Senin' : kisaAd(z[0])) : ''; if (a.evre >= 4) kardanCiz(a); });
}
const pistNokta = (B, a, r) => { const R = B.kis.pist; return [R.cx + Math.cos(a) * r * R.rx, R.cy + Math.sin(a) * r * R.ry]; };
let oyuncuKonum = null;   // yeniden kurulumda (ekran döndürme) oyuncu aynı yerde kalsın: oran
function bahceKur(ilk){
  if (bahce && bahce.P) oyuncuKonum = [bahce.P.x / bahce.W, bahce.P.y / bahce.H];
  if (ilk) oyuncuKonum = null;
  bahceDur(); soruKapat(); $('btnAyril').classList.add('gizli');
  const saha = $('saha'), [W, H] = bahceOlcu(), adlar = bahceAdlari();
  // Karakterler küçük: bahçeye daha çok etkinlik ve boş alan sığsın
  const yb = yilbasiMi();
  const b = Math.max(24, Math.min(38, W / 31, H / 15.5)), say = {futbol: 0, voleybol: 0, basket: 0, gezi: 0, kartopu: 0, kardan: 0, paten: 0, kizak: 0};
  const yapilar = typeof yapiGorunen === 'function' ? yapiGorunen() : [], camYeri = (x, y) => !yapilar.some(p => Math.abs(p.yer - x) < .05 && Math.abs(p.ayak - y) < .08);   // şubenin yapısının (ortak/kis_senlik.js) durduğu yere çam çizilmez
  saha.innerHTML = zeminSvg(W, H, b, camYeri);
  const tb = saha.querySelector('.tabela'), tbMax = W * .43;   // tabela yazısı doğal genişlikte; sığmazsa daralt
  if (tb && tb.getComputedTextLength() > tbMax) { tb.setAttribute('textLength', tbMax); tb.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
  const dekor = (cls, x, y, w, h, svg) => { const el = document.createElement('div'); el.className = 'bh-dekor ' + cls;
    el.style.cssText = `width:${w}px;height:${h}px;transform:translate(${x - w / 2}px,${y - h}px);z-index:${Math.round(y)}`; el.innerHTML = svg; saha.appendChild(el); return el; };
  if (senlikMi() && typeof senlikKur === 'function') {}   // şenlikte meydandaki çamı ortak/kis_senlik.js çizer
  else if (yb) dekor('bh-agac', .5 * W, .553 * H, b * 2.5, b * 3.57, AGAC_SVG);   // ağaç küçülmesin
  else dekor('', .5 * W, .553 * H, b * 2.2, b * 3.4, CAM_SVG);   // yılbaşı bitince meydanda süssüz çam
  [[.26, .49, 1.6], [.31, .985, 1.5], [.775, .985, 1.5], [.012, .61, 1.4], [.988, .61, 1.4]].filter(([x, y]) => camYeri(x, y)).forEach(([x, y, h]) => dekor('', x * W, y * H, b * h * .64, b * h, CAM_SVG));
  [[.445, .5], [.555, .5], [.2, .585], [.8, .585]].forEach(([x, y]) => dekor('', x * W, y * H, b * .42, b * 1.26, FENER_SVG));
  [[.1, .6], [.9, .6], [.72, .6]].forEach(([x, y]) => dekor('', x * W, y * H, b * 1.1, b * .57, BANK_SVG));
  const [kx0, ky0, kx1, ky1] = ALAN.kartopu, kw = (kx1 - kx0 - .03) * W, kcx = (kx0 + kx1) / 2 * W;
  const kis = {pist: pistYeri(W, H), kt: {duvar: [.35, .75].map(k => (ky0 + k * (ky1 - ky0)) * H)}, toplar: [], adam: []};
  dekor('', kcx, kis.kt.duvar[0], kw, b * .75, DUVAR_SVG); dekor('', kcx, kis.kt.duvar[1], kw, b * .6, DUVAR_SVG);
  kis.kt.x0 = (kx0 + .03) * W; kis.kt.x1 = (kx1 - .03) * W;
  const t0 = performance.now() / 1000;
  const sus = kardanSusleri(adlar);
  kis.adam = KARDAN_YER.map(([x, y], i) => { const z = sus[i], a = {x: x * W, y: y * H, evre: [4, 2, 0][i], p: 0, erime: t0 + rasgele(15, 30), sus: z ? z[1] : null, ad: z ? (z[0] === oyuncu ? 'Senin' : kisaAd(z[0])) : '',
    el: dekor('bh-kardan', x * W, y * H, b * 1.05, b * 1.57, '')}; a.el.innerHTML = kardanIc(a); return a; });
  kis.kizak = {kayan: null, el: new Map()}; kis.evcil = new Map();
  // Kar yağışı: tanecikler tuvalde; hareket azaltma isteyene az ve yavaş
  const cv = document.createElement('canvas'); cv.className = 'bh-kar'; cv.width = W; cv.height = H;
  const az = matchMedia('(prefers-reduced-motion: reduce)').matches, n = Math.round(Math.min(170, W * H / 5500) * (az ? .25 : 1));
  kis.kar = {ctx: cv.getContext('2d'), tane: Array.from({length: n}, () => { const r = rasgele(.8, 2.6); return {x: rasgele(0, W), y: rasgele(0, H), r, vy: r * rasgele(14, 22) * (az ? .4 : 1), vx: rasgele(-6, 6), f: rasgele(.6, 1.6), ph: rasgele(0, 6.3)}; })};
  // Kalabalıksa puanı yüksek olanlar bahçede başlar (eşitler karışık), geri kalanlar içeride sıra bekler.
  const puan = bahcePuan(), kar = adlar.map(ad => [ad, puan(ad) + Math.random()]).sort((a, c) => c[1] - a[1]).map(x => x[0]);
  const icerde = kar.slice(BAHCE_EN_COK);
  const yap = ad => {
    const el = document.createElement('div');
    el.className = 'ogr'; el.style.width = b + 'px';
    const giy = bahceGiy(ad), [arkasi, onu] = kraliyet(giy);
    el.innerHTML = `<span class="ad">${esc(kisaAd(ad))}${bahceRozet(ad)}</span>` + arkasi + avatar(Object.assign({}, giy, {arka: '', evcil: ''})) + onu;
    el.dataset.evcil = evcilVar(giy.evcil) ? giy.evcil : '';   // evcil hayvan ayrı yürür (evcilAdim)
    saha.appendChild(el); return el;
  };
  const B0 = {W, H, b, kis};   // kartopuSira ve pistNokta için
  const ogr = kar.slice(0, BAHCE_EN_COK).sort(() => Math.random() - .5).map((ad, i) => {
    let akt = SIRA_AKT[i % SIRA_AKT.length]; if (say[akt] >= KAPASITE[akt]) akt = 'gezi'; say[akt]++;
    const [x0, y0, x1, y1] = ALAN[akt], el = yap(ad), takim = say[akt] % 2;
    // Futbol ve voleybolda her takım kendi yarısında durur (takım 0 solda, sağ kaleye hücum eder).
    let ex0 = x0 + .015, ex1 = x1 - .015;
    if (akt === 'futbol' || akt === 'voleybol') { const m = (x0 + x1) / 2; if (takim) ex0 = m + .03; else ex1 = m - .03; }
    const ev = akt === 'kartopu' ? kartopuSira(B0, takim) : [ex0, y0 + YER.ust, ex1, y1 - .01];
    let x = rasgele(ev[0], ev[2]) * W, y = rasgele(ev[1], ev[3]) * H;
    if (akt === 'paten') [x, y] = pistNokta(B0, rasgele(0, 6.3), rasgele(.4, .82));
    return {ad, el, akt, takim, ev, evX: x, evY: y, x, y, vx: 0, vy: 0, tx: x, ty: y, bekle: rasgele(0, 3), hiz: rasgele(2, 2.75) * b, kos: 1, kesik: 0, gel: Math.random()};
  });
  const gz = ogr.filter(o => o.akt === 'gezi');
  gz.forEach((o, i) => { o.rol = PARK_ROL[i] || 'gez'; });
  const tah = gz.filter(o => o.rol.startsWith('tah')); if (tah.length === 1) tah[0].rol = 'gez';   // tahterevalli iki kişilik
  const tekSal = .046 * PK_S[0] * W < b * .6;
  if (tekSal) gz.filter(o => o.rol === 'sal1').forEach(o => o.rol = 'gez');           // dar ekranda tek salıncak
  gz.forEach(o => {
    o.el.style.transformOrigin = '50% 100%';
    if (o.rol === 'gez') { const y = GEZI_YOL[Math.floor(Math.random() * GEZI_YOL.length)]; o.ev = y; o.x = rasgele(y[0], y[2]) * W; o.y = rasgele(y[1], y[3]) * H; o.tx = o.x; o.ty = o.y; }
    if (o.rol === 'kay') { o.kd = 'git'; o.bekle = rasgele(0, 2); }
    if (o.rol.startsWith('sal')) { o.salA = 0; o.hedefA = rasgele(.3, .6); o.salT = 0; o.salSure = rasgele(5, 9); }
  });
  const ow = Math.max(5, b * .25);
  saha.insertAdjacentHTML('beforeend', `<svg class="park" xmlns="http://www.w3.org/2000/svg"><path class="z0" stroke="#334155" stroke-width="1.4" fill="none"/><path class="o0" stroke="#facc15" stroke-width="4" stroke-linecap="round"/><path class="z1" stroke="#334155" stroke-width="1.4" fill="none"/><path class="o1" stroke="#facc15" stroke-width="4" stroke-linecap="round"/><path class="tt" stroke="#facc15" stroke-width="${Math.max(5, b * .15)}" stroke-linecap="round"/></svg>`);
  const pk = saha.querySelector('.park');
  const park = {
    sal: [[.097, 0], [.143, 1]].map(([x, i]) => ({px: PKX(x) * W, py: PKY(.33) * H, L: .084 * PK_S[1] * H, w: ow, z: pk.querySelector('.z' + i), ot: pk.querySelector('.o' + i), o: gz.find(o => o.rol === 'sal' + i)})),
    tah: {px: PKX(.325) * W, py: PKY(.42) * H, hx: .075 * PK_S[0] * W, hy: -.04 * PK_S[1] * H, el: pk.querySelector('.tt'), sol: gz.find(o => o.rol === 'tah0'), sag: gz.find(o => o.rol === 'tah1')},
    merdiven: null, tekSal
  };
  // Oyuncu: kendi karakteri biraz büyük, ayağının altında parlayan halka
  const og = ogretmen(oyuncu), bb = b * (og ? 1.25 : 1.12), el = document.createElement('div');
  el.className = 'ogr oyuncu'; el.style.width = bb + 'px'; el.style.transformOrigin = '50% 100%';
  saha.appendChild(el);
  const [px0, py0] = oyuncuKonum || YER.dogus;   // ilk giriş: meydanın yanı
  const P = {ad: oyuncu, el, ben: true, akt: 'oyuncu', bb, x: px0 * W, y: py0 * H, vx: 0, vy: 0, tx: px0 * W, ty: py0 * H, hiz: b * 3.6, kos: 1, kesik: 0, bekle: 0, katildi: null, bolge: null, reddedilen: null};
  ogr.push(P);
  // Yılbaşında kardan adam yollarda dolaşır; yanına gelen öğrenciye soru sorar (noelKonus).
  let noel = null;
  if (yb) {
    const el = document.createElement('div'), nb = b * 1.15;
    el.className = 'ogr noel'; el.style.width = nb + 'px'; el.style.transformOrigin = '50% 100%';
    el.innerHTML = '<span class="ad">⛄ Kardan Adam</span>' + avatar({karakter: 'kar_kardanadam', arka: ''});
    saha.appendChild(el);
    noel = {el, bb: nb, x: YER.kardanAdam[0] * W, y: YER.kardanAdam[1] * H, tx: YER.kardanAdam[0] * W, ty: YER.kardanAdam[1] * H, hiz: b * 1.3, dur: 1, yakin: false};
  }
  // Kantinci Aydın Abi ve kapıdaki güvenlik görevlisi yerinde durur (3B'de de çizilir; yon: 3B'de baktığı yön)
  const gb = b * 1.3, gorevli = [['aydin', 'Aydın Abi', 'ogr_aydin', Math.PI, true], ['guvenlik', 'Güvenlik', 'ogr_guvenlik', -Math.PI / 2]].map(([yer, ad, karakter, yon, ic]) => {
    const el = document.createElement('div'), o = {el, ad, giy: {karakter}, yon, ic, x: YER[yer][0] * W, y: YER[yer][1] * H};
    el.className = 'ogr gorevli'; el.style.width = gb + 'px'; el.innerHTML = `<span class="ad">${ad}</span>` + avatar({karakter, arka: ''});
    if (ic) { el.style.clipPath = 'inset(-60px -60px 50% -60px)'; el.firstChild.style.marginBottom = '-9px'; }   // tezgâhın arkasında: belden aşağısı görünmez; adı başıyla tentenin arasında
    el.style.transform = `translate(${o.x - gb / 2}px, ${o.y - gb * 1.1}px)`; el.style.zIndex = Math.round(o.y); saha.appendChild(el); return o; });
  const toplar = {}, s = b * .28;
  bahce = {W, H, b, s, ogr, toplar, park, kis, pota: potaYeri(W, H, b), icerde, yap, P, hedef: null, kapidaydi: true, degis: rasgele(8, 12), son: performance.now(), raf: 0, noel, gorevli, yb, sn: senlikMi(), saat: 60, dekor};
  if (typeof havaIsigi === 'function') { bahce.hava = document.createElement('div'); bahce.hava.style.cssText = 'position:absolute;inset:0;z-index:4900;pointer-events:none;background:#101a4a;mix-blend-mode:multiply'; saha.appendChild(bahce.hava); havaYenile(bahce); }
  oyuncuAvatarYenile();
  ['futbol', 'basket', 'voleybol'].forEach(k => { if (say[k]) topEkle(bahce, k); });
  saha.appendChild(cv);
  saha.insertAdjacentHTML('beforeend', isikSvg(W, H));
  if (!adlar.length) saha.insertAdjacentHTML('beforeend', '<div class="bh-ipucu" style="bottom:auto;top:12px">Bahçe şimdilik sakin. Arkadaşların oynadıkça burası dolacak!</div>');
  if (typeof senlikKur === 'function') senlikKur(bahce, ilk);   // şenlik bitince yalnız kazanılmış yapıları çizer
  if (ilk) { const ip = document.createElement('div'); ip.className = 'bh-ipucu'; ip.textContent = matchMedia('(pointer: coarse)').matches ? 'Gitmek istediğin yere dokun, art arda dokununca koşarsın' : 'Ok tuşları ya da WASD ile yürü ya da yere tıkla. Art arda basınca koşarsın'; saha.appendChild(ip); setTimeout(() => { ip.style.opacity = 0; setTimeout(() => ip.remove(), 700); }, 4500); }
  bahce.raf = requestAnimationFrame(bahceAdim);
}
function oyuncuAvatarYenile(){
  if (!bahce) return;
  const og = ogretmen(oyuncu);
  const giy = bahceGiy(oyuncu), [arkasi, onu] = kraliyet(giy);
  bahce.P.el.innerHTML = `<span class="ad">${og ? esc(og.etiket) : 'Sen'}</span><i class="halka"></i>` + arkasi + avatar(Object.assign({}, giy, {arka: '', evcil: ''})) + onu;
  bahce.P.el.dataset.evcil = evcilVar(giy.evcil) ? giy.evcil : '';
}
function bahceDur(){ if (bahce) { cancelAnimationFrame(bahce.raf); noelSorKapat(bahce); } bahce = null; }
// Kantinden dönünce bahçe kaldığı yerden sürer; ekran boyutu değiştiyse yeniden kurulur.
function bahceSurdur(){
  const [W, H] = bahceOlcu();
  if (!bahce || W !== bahce.W || H !== bahce.H) return requestAnimationFrame(() => bahceKur(false));
  oyuncuAvatarYenile(); kardanSuslerYenile(bahce);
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
  // Kaydırak (eski ölçüyle): merdiven dibi (.207,.39), tepe (.209,.322); kayma eğrisi (.215,.315) -> (.25,.32) -> (.275,.385)
  const dip = [PKX(.207) * W, PKY(.39) * H], tepe = [PKX(.209) * W, PKY(.322) * H];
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
      o.x = PKX(u * u * .215 + 2 * u * s * .25 + s * s * .275) * W; o.y = PKY(u * u * .315 + 2 * u * s * .32 + s * s * .385) * H + b * .1; o.don = 25 * s;
      if (o.k >= 1) { P.merdiven = null; o.kd = 'dolas'; o.sabit = false; o.don = 0; o.vx = o.vy = 0; o.tx = PKX(rasgele(.17, .23)) * W; o.ty = PKY(rasgele(.43, .475)) * H; o.bekle = rasgele(1, 3); }
    } else if (o.kd === 'dolas' && Math.hypot(o.x - o.tx, o.y - o.ty) < 10 && (o.bekle -= dt) <= 0) { o.kd = 'git'; o.bekle = 0; }
  });
}
function puf(B, x, y){ const el = document.createElement('i'), r = B.b * .3; el.className = 'bh-puf'; el.style.cssText = `width:${r * 2}px;height:${r * 2}px;left:${x - r}px;top:${y - r}px`; $('saha').appendChild(el); setTimeout(() => el.remove(), 500); }
function kartopuAt(B, o, oy){
  const {b} = B, K = B.kis.kt, rakip = oy.filter(p => p.takim !== o.takim), h = rakip[Math.floor(Math.random() * rakip.length)];
  const isabet = h && Math.random() < .5, x1 = isabet ? h.x : rasgele(K.x0, K.x1), y1 = isabet ? h.y - b * .6 : K.duvar[1 - o.takim] - b * (o.takim ? .35 : .45);
  o.sola = x1 < o.x;
  const el = document.createElement('i'), r = Math.max(3, b * .08); el.className = 'bh-kt'; el.style.width = el.style.height = r * 2 + 'px'; $('saha').appendChild(el);
  B.kis.toplar.push({el, r, x0: o.x + (o.sola ? -1 : 1) * b * .2, y0: o.y - b * .8, x1, y1, t: 0, sure: rasgele(.55, .8), yuk: b * rasgele(.5, .9), h: isabet ? h : null});
}
const KIZAK_SVG = '<svg viewBox="0 0 40 16" xmlns="http://www.w3.org/2000/svg"><path d="M3 12 H33 Q38 12 38 6" stroke="#78350f" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
  '<path d="M9 9 V12 M27 9 V12" stroke="#78350f" stroke-width="2"/><rect x="5" y="4" width="26" height="6" rx="2" fill="#dc2626" stroke="#991b1b" stroke-width="1"/><path d="M8 7 H28" stroke="#fca5a5" stroke-width="1"/></svg>';
// Kış etkinlikleri: buz pateni, kar topu, kardan adam, kızak; evcil hayvanlar; en sonda kar yağışı.
function kisAdim(B, now, dt){
  const {W, H, b} = B, K = B.kis, t = now / 1000, grup = k => B.ogr.filter(o => o.akt === k && !o.cikis && !o.giris);
  // Buz pateni: pistin elipsinde saat yönünde kayarlar, gidiş yönüne hafif eğilir, arada bir kendi etrafında döner.
  const R = K.pist;
  grup('paten').forEach(o => {
    if (o.pa == null) { const ux = (o.x - R.cx) / R.rx, uy = (o.y - R.cy) / R.ry; o.pa = Math.atan2(uy, ux); o.pr = sinirla(Math.hypot(ux, uy), .3, .85); o.prH = rasgele(.38, .82); o.pw = rasgele(.45, .8); o.spin = 0; }
    if (Math.random() < dt * .12) o.prH = rasgele(.38, .82);
    o.pr += (o.prH - o.pr) * Math.min(1, dt * .8); o.pa += dt * o.pw;
    o.x = R.cx + Math.cos(o.pa) * o.pr * R.rx; o.y = R.cy + Math.sin(o.pa) * o.pr * R.ry; o.sabit = true;
    if (o.spin > 0) { o.spin -= dt; o.sola = Math.floor(o.spin * 9) % 2 === 0; o.don = 0; }
    else { if (Math.random() < dt * .05) o.spin = 1; o.sola = Math.sin(o.pa) > 0; o.don = o.sola ? -6 : 6; }
  });
  // Kar topu: duvarın ardında eğilip top yapar, kalkıp karşı takımdan birine atar; vurulan sarsılır, ıska duvara çarpar.
  const kt = grup('kartopu');
  kt.forEach(o => {
    if (!o.kt) o.kt = {d: 'egil', s: rasgele(.3, 2.5)};
    if (o.vur > 0) { o.vur -= dt; o.don = Math.sin(o.vur * 45) * 10; } else o.don = 0;
    if (Math.hypot(o.tx - o.x, o.ty - o.y) > 8) { o.el.classList.remove('egil'); return; }
    if ((o.kt.s -= dt) <= 0) {
      if (o.kt.d === 'egil') { o.kt.d = 'kalk'; o.kt.s = .3; }
      else if (o.kt.d === 'kalk') { kartopuAt(B, o, kt); o.kt.d = 'at'; o.kt.s = .5; }
      else { o.kt.d = 'egil'; o.kt.s = rasgele(1.2, 2.8); if (Math.random() < .4) o.tx = sinirla(o.x + rasgele(-1.3, 1.3) * b, o.ev[0] * W, o.ev[2] * W); }
    }
    o.el.classList.toggle('egil', o.kt.d === 'egil');
  });
  K.toplar = K.toplar.filter(k => {
    k.t += dt / k.sure; const s = Math.min(1, k.t), x = k.x0 + (k.x1 - k.x0) * s, y = k.y0 + (k.y1 - k.y0) * s - 4 * s * (1 - s) * k.yuk;
    if (s < 1) { k.el.style.transform = `translate(${x - k.r}px, ${y - k.r}px)`; return true; }
    k.el.remove(); puf(B, x, y); if (k.h && k.h.akt === 'kartopu') k.h.vur = .35;
    return false;
  });
  // Kardan adam: herkes en az kişinin çalıştığı yarım adama gider; ilk iki kat (gövde) eğilerek yuvarlanır, sonra baş ve süsler.
  // Biten adam bir süre sonra erir, yeniden yapılır.
  const ins = grup('kardan'), A = K.adam;
  A.forEach(a => { a.n = 0; });
  ins.forEach(o => { if (o.ksp != null && o.ksp >= 0 && A[o.ksp].evre < 4) A[o.ksp].n++; });   // null >= 0 da doğru çıkar
  ins.forEach(o => {
    if (o.ksp == null || (o.ksp < 0 ? A.some(a => a.evre < 4) : A[o.ksp].evre >= 4)) {
      const bos = A.map((a, i) => [a, i]).filter(([a]) => a.evre < 4).sort((p, q) => p[0].n - q[0].n || Math.hypot(p[0].x - o.x, p[0].y - o.y) - Math.hypot(q[0].x - o.x, q[0].y - o.y))[0];
      o.ksp = bos ? bos[1] : -1; o.bekle = 0;
      if (bos) { o.kyan = bos[0].n % 2 ? -1 : 1; bos[0].n++; }
    }
    let calis = false;
    if (o.ksp >= 0) {
      const a = A[o.ksp]; o.tx = a.x + o.kyan * b * .7; o.ty = a.y + b * .04;
      if (Math.hypot(o.tx - o.x, o.ty - o.y) < 8) { calis = true; o.sola = o.kyan > 0; a.p += dt / 3.2; }
    } else if (Math.hypot(o.tx - o.x, o.ty - o.y) < 8 && (o.bekle -= dt) <= 0) { o.tx = rasgele(o.ev[0], o.ev[2]) * W; o.ty = rasgele(o.ev[1], o.ev[3]) * H; o.bekle = rasgele(2, 5); }
    o.el.classList.toggle('egil', calis && A[o.ksp].evre < 2);
  });
  A.forEach(a => {
    if (a.p >= 1) { a.p = 0; a.evre++; kardanCiz(a); if (a.evre === 4) a.erime = t + rasgele(35, 50); }
    else if (a.evre === 4 && t > a.erime && ins.length) { a.evre = 0; puf(B, a.x, a.y - b * .5); kardanCiz(a); }
  });
  // Kızak: yamaç dibine yürür, kızağı çekerek tırmanır, tepede sırasını bekler, oturup kayar, dipten yine yamaca döner. Aynı anda bir kişi kayar.
  const Z = K.kizak, kz = grup('kizak'), N = ([x, y]) => [x * W, y * H];
  if (Z.kayan && (Z.kayan.akt !== 'kizak' || Z.kayan.cikis || !B.ogr.includes(Z.kayan))) Z.kayan = null;
  kz.forEach(o => {
    if (!o.kz) o.kz = {d: 'git', k: 0};
    const z = o.kz, [dx, dy] = N(KIZAK.dip), [yx, yy] = N(KIZAK.yan), [px, py] = N(KIZAK.tepe), [ax, ay] = N(KIZAK.alt);
    if (z.d === 'git') { o.tx = dx; o.ty = dy; o.kos = 1; if (Math.hypot(o.x - dx, o.y - dy) < 8) { z.d = 'cik'; z.k = 0; } }
    else if (z.d === 'cik') { z.k += dt / KIZAK.cikSure; const u = Math.min(1, z.k); o.sabit = true; o.sola = false; o.don = -8;
      o.x = dx + (yx - dx) * u; o.y = dy + (yy - dy) * u + Math.sin(z.k * 30) * 1.2; if (u >= 1) { z.d = 'sira'; o.don = 0; } }
    else if (z.d === 'sira') { o.sabit = true; o.x = yx; o.y = yy; o.don = 0; if (!Z.kayan) { Z.kayan = o; z.d = 'kay'; z.k = 0; } }
    else if (z.d === 'kay') { z.k += dt / KIZAK.kaySure; const u = Math.min(1, z.k * z.k); o.sabit = true; o.sola = false; o.don = 0;   // giderek hızlanır
      o.x = px + (ax - px) * u + Math.sin(z.k * 9) * b * .05; o.y = py + (ay - py) * u;
      if (u >= 1) { Z.kayan = null; z.d = 'git'; puf(B, o.x, o.y); } }
    o.el.classList.toggle('egil', z.d === 'kay' || z.d === 'sira');
    let el = Z.el.get(o);
    if (!el) { el = document.createElement('div'); el.className = 'bh-kizak'; el.style.width = b * .9 + 'px'; el.style.height = b * .36 + 'px'; el.innerHTML = KIZAK_SVG; $('saha').appendChild(el); Z.el.set(o, el); }
    const otur = z.d === 'kay' || z.d === 'sira', ki = otur ? 0 : o.sola ? 1 : -1, kx = o.x + ki * b * .55, ky = o.y + (otur ? b * .05 : 0);
    el.style.transform = `translate(${kx - b * .45}px, ${ky - b * .3}px) rotate(${z.d === 'cik' ? -24 : 0}deg) scaleX(${o.sola && !otur ? -1 : 1})`;
    el.style.zIndex = Math.round(o.y) - (otur ? 1 : 0);
  });
  Z.el.forEach((el, o) => { if (!kz.includes(o)) { el.remove(); Z.el.delete(o); } });
  evcilAdim(B, t, dt);
  if (B.sn && typeof senlikAdim === 'function') senlikAdim(B, now, dt);
}
// Evcil hayvan: sahibinin arkasında, biraz gecikmeyle yürür; yürürken hafifçe zıplar.
function evcilAdim(B, t, dt){
  const {b} = B, E = B.kis.evcil;
  B.ogr.forEach(o => {
    const id = o.el.dataset.evcil, e = id && ESYA[id];
    let p = E.get(o);
    if (p && p.id !== id) { p.el.remove(); E.delete(o); p = null; }
    if (!e || !e.ciz) return;
    if (!p) { const el = document.createElement('div'), w = b * (o.ben ? .62 : .55); el.className = 'bh-evcil'; el.style.width = el.style.height = w + 'px';
      el.innerHTML = `<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">${e.ciz}</svg>`; $('saha').appendChild(el);
      p = {el, id, w, x: o.x - b * .6, y: o.y, sola: false}; E.set(o, p); }
    const tx = o.x + (o.sola ? 1 : -1) * b * .6, ty = o.y + b * .04, ex = tx - p.x, ey = ty - p.y, d = Math.hypot(ex, ey), k = Math.min(1, dt * 3.2);
    p.x += ex * k; p.y += ey * k;
    if (Math.abs(ex) > 2) p.sola = ex < 0;
    const zipla = d > 3 ? Math.abs(Math.sin(t * 11 + o.y)) * b * .12 : 0;
    p.el.classList.toggle('sola', p.sola);
    p.el.style.transform = `translate(${p.x - p.w / 2}px, ${p.y - p.w - zipla}px)`; p.el.style.zIndex = Math.round(p.y);
  });
  E.forEach((p, o) => { if (!B.ogr.includes(o)) { p.el.remove(); E.delete(o); } });
}
function karYag(B, now, dt){
  const {W, H} = B, k = B.kis.kar, ctx = k.ctx, t = now / 1000;
  ctx.clearRect(0, 0, W, H); ctx.beginPath();
  for (const p of k.tane) {
    p.y += p.vy * dt; p.x += (p.vx + Math.sin(t * p.f + p.ph) * 12) * dt;
    if (p.y > H + 4) { p.y = -4; p.x = Math.random() * W; }
    if (p.x < -4) p.x = W + 4; else if (p.x > W + 4) p.x = -4;
    ctx.moveTo(p.x + p.r, p.y); ctx.arc(p.x, p.y, p.r, 0, 6.2832);
  }
  ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.fill();
}

/* ----- Oyuncu kontrolü ----- */
const tuslar = new Set();
// Ok basılı tutulursa yürür, art arda basılırsa koşar; yere art arda tıklayınca (dokununca) da koşar. Basmalar kesilince yürüyüşe döner ya da durur.
// Tekere iki kez hızlı dokunup tutunca bırakana kadar koşar. birakilan: iki basış arasında oyuncu durmasın diye basılı sayılan tuş.
const KOSU_HIZ = 1.75, birakilan = new Set(); let kosu = false, kosuSaat = 0, sonBas = {k: '', t: 0};
function ciftBas(k, t){   // t: olayın kendi saati (yavaş bilgisayarda kare takılsa da doğru)
  const ara = k === 'yer' ? 700 : 450, c = k === sonBas.k && t - sonBas.t < ara; sonBas = {k, t};
  if (c) { clearTimeout(kosuSaat); kosuSaat = k === 'teker' ? 0 : setTimeout(kosuBitir, ara); }
  return c;
}
function kosuBitir(){ kosu = false; kosuSaat = 0; birakilan.forEach(k => tuslar.delete(k)); birakilan.clear(); }
const YON = {ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0]};
addEventListener('keydown', e => {
  if (aktifEkran !== 'ekBahce' || document.querySelector('.pen-arka') || !YON[e.code] || e.target.tagName === 'INPUT') return;
  e.preventDefault();
  if (!e.repeat && !(YON[e.code][0] && $('saha').classList.contains('uc'))) {   // 3B'de sağ ve sol yalnız döndürür, koşturmaz
    birakilan.forEach(k => { if (k !== e.code) tuslar.delete(k); }); birakilan.clear();
    kosu = ciftBas(e.code, e.timeStamp) || kosu && tuslar.size > 0;
  }
  tuslar.add(e.code); if (bahce) bahce.hedef = null;
});
addEventListener('keyup', e => { if (kosu && kosuSaat && e.code === sonBas.k) birakilan.add(e.code); else tuslar.delete(e.code); });
addEventListener('blur', () => { tuslar.clear(); kosu = false; });
$('saha').addEventListener('pointerdown', e => {
  if (!bahce || bahce.P.katildi) return;
  const r = $('saha').getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top, {W, H} = bahce, aw = (BANKA[2] - BANKA[0]) * W, ax = BANKA[0] * W, ay = BANKA[3] * H;
  if (x > ax - aw * .45 && x < ax + aw * 1.45 && y > ay - aw * 2.65 && y < ay + 6) bankayaGit(bahce, ax + aw / 2, .46 * H); else bahce.hedef = [x, y];
  kosu = ciftBas('yer', e.timeStamp);
});
// Bankamatiğe tıklayan onun önüne yürür (arkasındaki zemine değil); zaten oradaysa yeniden açılır. 3B tıklaması da bunu kullanır.
function bankayaGit(B, x, y){ B.hedef = Object.assign([x, y], {banka: true}); B.bankada = false; }
// Kantin ve bankamatik gövdesine girilmez; sınırlar sahanın oranı.
function engelde(B, x, y){
  const [k0, k1, k2, k3] = KANTIN, fx = x / B.W, fy = y / B.H;
  return fx > k0 && fx < k2 && fy > k1 && fy < k3 + .01 || fx > BANKA[0] - .006 && fx < BANKA[2] + .006 && fy > BANKA[1] && fy < BANKA[3];
}
function oyuncuYuru(B, o, dt){
  const {W, H, b} = B;
  let dx = 0, dy = 0;
  tuslar.forEach(k => { dx += YON[k][0]; dy += YON[k][1]; });
  if (!dx && !dy && B.hedef) { const ex = B.hedef[0] - o.x, ey = B.hedef[1] - o.y, d = Math.hypot(ex, ey); if (d > 6) { dx = ex / d; dy = ey / d; } else B.hedef = null; }
  const m = Math.hypot(dx, dy) || 1, hh = o.hiz * (kosu ? KOSU_HIZ : 1), yum = 1 - Math.pow(.002, dt);
  o.vx += (dx / m * hh - o.vx) * yum; o.vy += (dy / m * hh - o.vy) * yum;
  const [x0, y0, x1, y1] = OYUNCU_SINIR;
  const nx = sinirla(o.x + o.vx * dt, x0 * W, x1 * W), ny = sinirla(o.y + o.vy * dt, y0 * H, y1 * H);
  // Eksen eksen dene: kulübeye çarpınca yanından kayarak devam eder
  if (!engelde(B, nx, o.y)) o.x = nx; else { o.vx = 0; if (B.hedef) B.hedef = null; }
  if (!engelde(B, o.x, ny)) o.y = ny; else { o.vy = 0; if (B.hedef) B.hedef = null; }
  const v = Math.hypot(o.vx, o.vy);
  if (Math.abs(o.vx) > b * .15) o.sola = o.vx < 0;
  o.el.classList.toggle('yuru', v > b * .2); o.el.classList.toggle('sola', !!o.sola);
  o.el.style.setProperty('--adim', kosu ? '.22s' : '.36s');
  return oyuncuYer(B, o);
}
// Oyuncunun durduğu yer: kantin kapısı (true: içeri girdi) ve katılma sorusu.
function oyuncuYer(B, o){
  const {W, H, b} = B;
  // Kantin girişi: paspasa gelince içeri girer; bir kez çıkmadan tekrar açılmaz.
  const kapi = Math.hypot(o.x - KANTIN_KAPI[0] * W, (o.y - KANTIN_KAPI[1] * H) * 1.4) < b * YER.kapiR;
  if (kapi && !B.kapidaydi && !(B.hedef && B.hedef.banka) && !document.querySelector('.pen-arka')) { B.kapidaydi = true; tuslar.clear(); B.hedef = null; o.vx = o.vy = 0; cancelAnimationFrame(B.raf); B.raf = 0; kantinAc(); return true; }
  if (!kapi) B.kapidaydi = false;
  // Katılınabilir yere girince soru; "hayır" denen yer, oradan çıkılana kadar yeniden sorulmaz.
  const bl = bolgeBul(o.x / W, o.y / H);
  if (bl !== o.bolge) { o.bolge = bl; if (bl !== o.reddedilen) o.reddedilen = null; if (bl && bl !== 'banka' && !o.reddedilen) soruAc(bl); else soruKapat(); }
  // Jeton Bankası (banka.js): yanına gelince kantin gibi doğrudan açılır, uzaklaşmadan ya da yeniden tıklanmadan tekrar açılmaz.
  if (bl !== 'banka') B.bankada = false; else if (!B.bankada && !document.querySelector('.pen-arka')) { B.bankada = true; bankaAc(); return true; }
}
function soruAc(k){ $('bhSoruIkon').textContent = SORU[k][0]; $('bhSoruYazi').textContent = SORU[k][1]; $('bhSoru').classList.remove('gizli'); sesTik(); }
function soruKapat(){ $('bhSoru').classList.add('gizli'); }
// Hava günün saatine göre kararır (gunes.js). 3B görünüm kendi göğünü boyar, bu örtü onda gizlidir.
function havaYenile(B){ B.havaT = 30; B.hava.style.opacity = (havaIsigi(bahceSaati()).gece * .62).toFixed(2); }
// Kardan adam: yollarda yürür, durur; oyuncu yanına gelince durup yanında ✓ ✕ gösterir (noelSor). Uzaklaşınca kapanır, yeniden gelince yine çıkar.
function noelAdim(B, dt){
  const N = B.noel; if (!N) return;
  const dx = N.tx - N.x, dy = N.ty - N.y, d = Math.hypot(dx, dy), yuru = N.dur <= 0 && d > 4;
  if (N.dur > 0) N.dur -= dt;
  else if (yuru) { const v = Math.min(N.hiz, d * 2) * dt; N.x += dx / d * v; N.y += dy / d * v; if (Math.abs(dx) > 2) N.sola = dx < 0; }
  else { const y = GEZI_YOL[Math.floor(Math.random() * GEZI_YOL.length)]; N.tx = rasgele(y[0], y[2]) * B.W; N.ty = rasgele(y[1], y[3]) * B.H; N.dur = rasgele(2, 5); }
  N.el.classList.toggle('yuru', yuru); N.el.classList.toggle('sola', !!N.sola);
  N.el.style.transform = `translate(${N.x - N.bb / 2}px, ${N.y - N.bb * 1.1}px)`; N.el.style.zIndex = Math.round(N.y);
  const P = B.P, yakin = !P.katildi && Math.hypot(P.x - N.x, (P.y - N.y) * YER.yassi) < B.b * YER.kardanR;
  if (yakin && !N.yakin && !document.querySelector('.pen-arka')) noelSor(B);
  N.yakin = yakin;
  if (N.sor) { if (P.katildi || Math.hypot(P.x - N.x, (P.y - N.y) * YER.yassi) > B.b * YER.kardanR * 1.5) noelSorKapat(B); else { N.dur = Math.max(N.dur, .6); noelSorYer(B); } }
}
// Kardan adamın yanındaki küçük kutu: ✓ soruyu açar, ✕ kapatır; öğrenci bu sırada yürüyebilir.
function noelSor(B){
  if (noelSorulduMu()) { bildir('⛄ Bugünkü sorumu sordum. Yarın yeni bir soruyla gelirim!', 'iyi'); return; }
  const k = B.noel.sor = document.createElement('div'); k.className = 'bh-soru bh-noel'; k.setAttribute('role', 'group'); k.setAttribute('aria-label', 'Kardan Adam soru sormak istiyor');
  k.innerHTML = '<b>Sorumu çözer misin?</b><button type="button" class="evet" aria-label="Soruyu çöz">✓</button><button type="button" class="hayir" aria-label="Şimdi değil">✕</button>';
  const [evet, hayir] = k.querySelectorAll('button'); evet.onclick = () => { noelSorKapat(B); noelKonus(B); }; hayir.onclick = () => noelSorKapat(B);
  $('saha').parentElement.appendChild(k); noelSorYer(B); sesTik();
}
function noelSorKapat(B){ const N = B.noel; if (N && N.sor) { N.sor.remove(); N.sor = null; } }
// Kutu kardan adamın sağında durur, sahanın dışına ve sağ üst köşeye (portalın kapatma düğmesi) taşmaz. B.ekran: 3B görünümün verdiği ekran yeri.
function noelSorYer(B){
  const N = B.noel, k = N.sor, s = $('saha'), en = k.offsetWidth, boy = k.offsetHeight, [x, y] = B.ekran ? B.ekran(N.x, N.y) : [N.x + N.bb * .55, N.y - N.bb * .75];
  const sol = Math.min(s.clientWidth - en - 8, Math.max(8, x)), yuk = sol < x ? boy * 1.5 : 0;   // yana sığmıyorsa (telefon) başların üstüne çıkar
  const ust = Math.min(s.clientHeight - boy - 8, Math.max(sol + en > s.clientWidth - 96 ? 96 : 8, y - boy / 2 - yuk));
  k.style.left = s.offsetLeft + sol + 'px'; k.style.top = s.offsetTop + ust + 'px';
}
// Günde bir soru (bu cihazda); doğru cevaba NOEL_JETON jeton ve öğrencide olmayan bir yılbaşı süsü (günde bir, dolapta 'hediye' kaydı). Öğretmene yalnız tebrik.
// shortcut: soru hakkı cihazda tutulur, hediye sınırı tarayıcıda denetlenir; sınıf içi kullanım için yeterli.
const noelSorulduMu = () => !!localStorage.getItem(noelHakki()) || dolap.some(r => r && r.name === oyuncu && r.islem === 'hediye' && new Date(r.ts).toDateString() === new Date().toDateString());
const noelHakki = () => 'noel_' + oyuncu + '_' + new Date().toDateString();
async function noelKonus(B){
  const N = B.noel, P = B.P, og = hoca(oyuncu);
  N.dur = 1e9; tuslar.clear(); B.hedef = null; P.vx = P.vy = 0; P.tx = P.x; P.ty = P.y;
  try {
    const q = noelSoru();
    const c = await pencere({ikon: '⛄', baslik: 'Kardan Adam soruyor', metin: q.metin + '<br><small>Doğru bilirsen sana bir hediyem var. Her gün bir soru!</small>',
      dugmeler: [{yazi: 'Sonra', deger: null}].concat(q.secenek.map(v => ({yazi: String(v), deger: v})))});
    if (c === null) return;   // "Sonra": bugünkü hakkı durur
    localStorage.setItem(noelHakki(), '1');
    if (c !== q.cevap) { sesYanlis(); await pencere({ikon: '⛄', baslik: 'Olmadı, ama üzülme!', metin: `Doğru cevap <b>${q.cevap}</b> olacaktı. Yarın yeni bir soruyla gelirim!`}); return; }
    sesJeton();
    const sahip = bahceSahip(oyuncu), aday = og ? [] : NOEL_HEDIYE.filter(id => !sahip.has(id)), id = aday[Math.floor(Math.random() * aday.length)];
    if (og) { await pencere({ikon: '🎉', baslik: 'Aferin, doğru!', metin: 'Harikasınız öğretmenim!'}); return; }
    const e = id && ESYA[id];
    dolapYaz({islem: 'hediye', esya: e ? id : 'jeton', kat: e ? e.kat : 'jeton'});   // jeton bu kayıttan sayılır (6. sınıf) ya da kumbaraya girer (5. sınıf)
    bahceOdul(NOEL_JETON);
    const jt = `<b>${NOEL_JETON} jeton</b>`;
    if (!e) { await pencere({ikon: '🎉', baslik: 'Aferin, doğru!', metin: `Kardan Adam sana ${jt} hediye etti. Süslerinin hepsi zaten sende!`}); return; }
    const giy = await pencere({ikon: '🎁', baslik: 'Aferin, doğru!', metin: `Kardan Adam sana ${jt} ve <b>${e.ad}</b> hediye etti. Dolabına koydum.`, dugmeler: [{yazi: 'Sonra', deger: false}, {yazi: 'Hemen giy', tur: 'ana', deger: true}]});
    if (giy) { dolapYaz({islem: 'giy', esya: id, kat: e.kat}); oyuncuAvatarYenile(); }
  } finally { N.dur = 1.5; }
}
$('bhHayir').onclick = () => { if (bahce) bahce.P.reddedilen = bahce.P.bolge; soruKapat(); };
$('bhEvet').onclick = () => { if (bahce && bahce.P.bolge) katil(bahce.P.bolge); soruKapat(); };
function katil(k){
  if (k === 'okul') return okulaGir();   // okul_ici.js
  const B = bahce, o = B.P, {W, H} = B, Pk = B.park;
  tuslar.clear(); B.hedef = null; o.vx = o.vy = 0;
  // Yer doluysa oradaki arkadaş kalkıp gezinti yoluna çıkar: bahçedekiler hiç kalkmadığı için yoksa sıra hiç gelmezdi.
  const kalk = n => { if (!n) return; const y = GEZI_YOL[Math.floor(Math.random() * GEZI_YOL.length)];
    Object.assign(n, {rol: 'gez', sabit: false, don: 0, ev: y, tx: rasgele(y[0], y[2]) * W, ty: rasgele(y[1], y[3]) * H, bekle: 0, vx: 0, vy: 0}); };
  const takimSec = () => { const oy = B.ogr.filter(p => p.akt === k && p !== o); return oy.filter(p => p.takim === 0).length <= oy.filter(p => p.takim === 1).length ? 0 : 1; };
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
    Object.assign(o, {akt: 'gezi', rol: 'kay', kd: 'git', bekle: 0, ev: ALAN.gezi, kos: 1, hiz: B.b * 2.4});
  } else if (k === 'kartopu') {
    const takim = takimSec(), ev = kartopuSira(B, takim);
    Object.assign(o, {akt: k, rol: undefined, takim, ev, tx: sinirla(o.x, ev[0] * W, ev[2] * W), ty: (ev[1] + ev[3]) / 2 * H, kt: null, vur: 0, bekle: .5, kos: 1, hiz: B.b * 2.4});
  } else if (k === 'kizak') {
    const [x0, y0, x1, y1] = ALAN[k];
    Object.assign(o, {akt: k, rol: undefined, ev: [x0 + .01, y0 + .05, x1 - .01, y1 - .005], tx: o.x, ty: o.y, kz: null, bekle: 0, kos: 1, hiz: B.b * 2.4});
  } else if (k === 'kardan' || k === 'paten') {
    const [x0, y0, x1, y1] = ALAN[k];
    Object.assign(o, {akt: k, rol: undefined, ev: [x0 + .015, y0 + YER.ust, x1 - .015, y1 - .01], tx: o.x, ty: o.y, ksp: null, pa: null, bekle: 0, kos: 1, hiz: B.b * 2.4});
  } else {
    const [x0, y0, x1, y1] = ALAN[k], m = (x0 + x1) / 2;
    let ex0 = x0 + .015, ex1 = x1 - .015, takim = 0;
    if (k === 'futbol' || k === 'voleybol') { takim = takimSec(); if (takim) ex0 = m + .03; else ex1 = m - .03; }
    const ev = [ex0, y0 + YER.ust, ex1, y1 - .01], x = sinirla(o.x, ev[0] * W, ev[2] * W), y = sinirla(o.y, ev[1] * H, ev[3] * H);
    Object.assign(o, {akt: k, rol: undefined, takim, ev, evX: x, evY: y, tx: x, ty: y, bekle: .5, kos: 1, hiz: B.b * 2.4});
    topEkle(B, k);
  }
  o.katildi = k; soruKapat(); sesJeton();
  if (k === 'kardan') setTimeout(kardanSusle, 400);   // kendi kardan adamını süsleyebilir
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
  if (B.kis.kizak.kayan === o) B.kis.kizak.kayan = null;
  Object.assign(o, {akt: 'oyuncu', rol: undefined, kd: undefined, kt: null, ksp: null, pa: null, kz: null, vur: 0, spin: 0, katildi: null, sabit: false, don: 0, vx: 0, vy: 0, hiz: B.b * 3.6, kos: 1});
  o.el.classList.remove('egil');
  ayrilYer(o, W, H, eski);
  o.bolge = null; o.reddedilen = null; B.kapidaydi = true;   // yola inince kantin kapısındaysa hemen içeri girmesin
  $('btnAyril').classList.add('gizli');
  if (eski) sesTik();
}
$('btnAyril').onclick = ayril;

function bahceAdim(now){
  if (!bahce) return;
  if (aktifEkran !== 'ekBahce') { bahce.raf = 0; return; }
  const B = bahce, {W, H, b} = B, dt = Math.min(.05, (now - B.son) / 1000); B.son = now;
  if ((B.saat -= dt) <= 0) { B.saat = 60; if (yilbasiMi() !== B.yb || senlikMi() !== B.sn) return bahceKur(false); }   // yılbaşı ya da şenlik bitti: süsler kalksın
  // Sıra bekleyen varsa arada bir, en uzun süredir bahçede olan (salıncak/kaydırak/tahterevallide olmayan) öğrenci okula girer,
  // içeriden sıradaki çıkıp onun yerini alır. Böylece herkes bir süre bahçede görünür.
  const kapi = [YER.okulKapi[0] * W, YER.okulKapi[1] * H];
  if (B.icerde.length && (B.degis -= dt) <= 0) {
    B.degis = rasgele(10, 16);
    const aday = B.ogr.filter(o => !o.ben && !o.cikis && !o.giris && (!o.rol || o.rol === 'gez')).sort((a, c) => a.gel - c.gel)[0];
    if (aday) { aday.cikis = true; aday.tx = kapi[0]; aday.ty = kapi[1]; aday.kos = .9; aday.don = 0; aday.el.classList.remove('egil'); Object.values(B.toplar).forEach(tp => { if (tp.sahip === aday) tp.sahip = null; }); }
  }
  B.ogr.filter(o => o.cikis && Math.hypot(o.x - kapi[0], o.y - kapi[1]) < b * .3).forEach(o => {
    o.el.remove(); B.ogr.splice(B.ogr.indexOf(o), 1); B.icerde.push(o.ad);
    Object.values(B.toplar).forEach(tp => { if (tp.sahip === o) tp.sahip = null; if (tp.ucus && tp.ucus.alan === o) tp.ucus.alan = null; });
    const ad = B.icerde.shift(), n = Object.assign({}, o, {ad, el: B.yap(ad), cikis: false, giris: true, x: kapi[0], y: kapi[1], vx: 0, vy: 0, bekle: 1, kos: .9, gel: now / 1000, kesik: 0, kt: null, ksp: null, pa: null, kz: null, vur: 0, spin: 0, don: 0});
    if (n.rol === 'gez') n.ev = GEZI_YOL[Math.floor(Math.random() * GEZI_YOL.length)];
    n.tx = rasgele(n.ev[0], n.ev[2]) * W; n.ty = rasgele(n.ev[1], n.ev[3]) * H; if (n.akt === 'futbol') { n.tx = n.evX; n.ty = n.evY; }
    if (n.akt === 'paten') [n.tx, n.ty] = pistNokta(B, rasgele(0, 6.3), .8);
    n.el.style.transformOrigin = '50% 100%'; B.ogr.splice(B.ogr.indexOf(B.P), 0, n);
  });
  const grup = k => B.ogr.filter(o => o.akt === k && !o.cikis && !o.giris), uzak = (o, p) => Math.hypot(o.x - p.x, o.y - p.y);
  // Futbol: her takımdan topa en yakın oyuncu topun arkasına geçip sürer; kaleye yakınsa şut çeker. Diğerleri mevkisinde topla birlikte kayar.
  const ft = B.toplar.futbol;
  if (ft) {
    const [x0, y0, x1, y1] = ALAN.futbol.map((v, i) => v * (i % 2 ? H : W)), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, kh = (y1 - y0) * .1625;
    ft.x += ft.vx * dt; ft.y += ft.vy * dt;
    const sur = Math.pow(.4, dt); ft.vx *= sur; ft.vy *= sur;   // çim sürtünmesi
    ft.rot += ft.vx * dt / (B.s / 2) * 57.3;
    if (ft.y < y0 + 8 || ft.y > y1 - 4) { ft.vy *= -.6; ft.y = sinirla(ft.y, y0 + 8, y1 - 4); }
    if ((ft.x < x0 + 4 || ft.x > x1 - 4) && Math.abs(ft.y - my) < kh) {   // GOL
      const g = document.createElement('div'); g.className = 'golyazi'; g.textContent = 'GOL!'; g.style.left = mx + 'px'; g.style.top = my + 'px'; $('saha').appendChild(g); setTimeout(() => g.remove(), 1500);
      ft.x = mx; ft.y = my; ft.vx = ft.vy = 0; grup('futbol').forEach(o => { o.x = o.evX; o.y = o.evY; o.vx = o.vy = 0; o.kesik = .8; });
    } else if (ft.x < x0 + 8 || ft.x > x1 - 8) { ft.vx *= -.6; ft.x = sinirla(ft.x, x0 + 8, x1 - 8); }
    const oy = grup('futbol');
    [0, 1].forEach(tk => oy.filter(o => o.takim === tk).sort((a, c) => uzak(a, ft) - uzak(c, ft)).forEach((o, i) => {
      if (i === 0) { o.tx = ft.x + (tk ? 1 : -1) * b * .3; o.ty = ft.y; o.kos = 1.7; }
      else { o.tx = sinirla(o.evX + (ft.x - mx) * .5, x0 + 10, x1 - 10); o.ty = sinirla(o.evY + (ft.y - my) * .3, y0 + b * .5, y1 - 4); o.kos = 1; }
      if (o.kesik <= 0 && uzak(o, ft) < b * .4 && Math.hypot(ft.vx, ft.vy) < b * 1.5) {
        const hx = tk ? x0 : x1, hy = my + rasgele(-.55, .55) * kh, dx = hx - ft.x, dy = hy - ft.y, d = Math.hypot(dx, dy) || 1, sut = Math.abs(dx) < (x1 - x0) * .35;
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
        if (u.pota) ucur(tp, B.pota.hx, B.pota.yer, .45, 0);   // fileden aşağı
        else { tp.bekle = bekleme * rasgele(.6, 1); tp.sahip = u.alan || null; }
      }
    } else if ((tp.bekle -= dt) <= 0) {
      const ag = (ALAN[k][0] + ALAN[k][2]) / 2 * W;
      let alan = oy[Math.floor(Math.random() * oy.length)];
      if (k === 'voleybol') { const karsi = oy.filter(o => (o.x < ag) !== (tp.x < ag)); if (karsi.length) alan = karsi[Math.floor(Math.random() * karsi.length)]; }
      if (k === 'basket' && tp.sahip && Math.random() < .4) { ucur(tp, B.pota.hx, B.pota.hy, 1.1, yay * 1.6); tp.ucus.pota = true; }
      else if (alan) {
        const hx = sinirla(alan.x + rasgele(-.4, .4) * b, alan.ev[0] * W, alan.ev[2] * W), hy = sinirla(alan.y + rasgele(-.3, .3) * b, alan.ev[1] * H, alan.ev[3] * H);
        alan.tx = hx; alan.ty = hy; alan.bekle = 1.5; alan.kos = 1.3;
        ucur(tp, hx + b * .25, hy - b * .25, k === 'voleybol' ? rasgele(1.2, 1.6) : rasgele(.8, 1.1), yay); tp.ucus.alan = alan;
      }
    } else if (tp.sahip) { tp.x = tp.sahip.x + b * .25; tp.y = tp.sahip.y - b * .25; tp.h = k === 'basket' ? Math.abs(Math.sin(now / 220)) * b * .35 : 0; }
  });
  B.ogr.forEach(o => { o.sabit = false; });
  parkAdim(B, now, dt);
  kisAdim(B, now, dt);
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
    const gez = o.rol === 'gez', serbest = gez || o.cikis || o.giris, [x0, y0, x1, y1] = serbest ? YER.serbest : ALAN[o.akt], pay = KENDI.has(o.akt) && o.akt !== 'futbol' ? YER.payKendi : YER.pay;
    o.x = sinirla(o.x + o.vx * dt, x0 * W + 8, x1 * W - 8); o.y = sinirla(o.y + o.vy * dt, (y0 + pay) * H, y1 * H - 2);
    if (o.cikis || o.giris) {}
    else if (gez && d <= 6 && (o.bekle -= dt) <= 0) { o.ev = GEZI_YOL[Math.floor(Math.random() * GEZI_YOL.length)]; o.tx = rasgele(o.ev[0], o.ev[2]) * W; o.ty = rasgele(o.ev[1], o.ev[3]) * H; o.bekle = rasgele(1, 4); o.kos = rasgele(.6, .9); }
    else if (!o.rol && d <= 6 && !KENDI.has(o.akt) && (o.bekle -= dt) <= 0) { o.tx = rasgele(o.ev[0], o.ev[2]) * W; o.ty = rasgele(o.ev[1], o.ev[3]) * H; o.bekle = rasgele(1.5, 4.5); o.kos = rasgele(.7, 1); }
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
  noelAdim(B, dt);
  if (B.hava && (B.havaT -= dt) <= 0) havaYenile(B);
  karYag(B, now, dt);
  B.raf = requestAnimationFrame(bahceAdim);
}
addEventListener('resize', () => { if (aktifEkran !== 'ekBahce' || !bahce) return; const [W, H] = bahceOlcu(); if (W !== bahce.W || H !== bahce.H) bahceKur(false); });
