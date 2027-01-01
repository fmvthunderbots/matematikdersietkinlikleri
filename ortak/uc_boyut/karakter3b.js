// Öğrencinin karakteri üç boyutlu: 3B okul bahçesi (bahce3b.js) ve okul_3b denemesi kullanır.
// Gövde, baş, kol ve bacaklar basit parçalar; renkler ortak/karakter.js'teki karakterden ve seçilen renkten gelir.
// Yüz (gözler, ağız, gözlük) 2B çizimden kesilip başa yapıştırılır: gövde rengindeki pikseller saydam yapılır, geriye yüz kalır.
// Eldeki eşya (esya3b.js), şapka, atkı-kolye ve pelerin (giysi3b.js) 3B model; modeli olmayan eşya ve şapka kameraya dönük resim, pelerin sırtta düz levha, kolye göğüste levha.
// ortak/karakter.js'in genel adlarını kullanır: ESYA, KARAKTER_CIZ, VARSAYILAN, govde, gorunumCoz, GOZLUK_YERI, KRAL_PELERIN.
import * as THREE from './three.min.js';
import {KUCUK, RENKLI, geriCiz} from './arac3b.js';
import {elEsyasi, KENDI_EL, MODELLI} from './esya3b.js';
import {giysi, giysiVar, KENDI_SAPKA, KENDI_YAKA, ACIK_SAPKA} from './giysi3b.js';

const KOYU = '#1b2140';
const matlar = {};
const mat = renk => matlar[renk] || (matlar[renk] = new THREE.MeshLambertMaterial({color: renk}));
const KURE = new THREE.SphereGeometry(1, 20, 14), KONI = new THREE.ConeGeometry(1, 1, 12), SILINDIR = new THREE.CylinderGeometry(1, 1, 1, 10);
const KOL = new THREE.CapsuleGeometry(1, 1, 4, 10);   // bacak
const KAPSUL = {}, kapsul = (r, h) => KAPSUL[r + ',' + h] || (KAPSUL[r + ',' + h] = new THREE.CapsuleGeometry(r, h, 4, 12));   // h: düz kısım; boy h + 2r
const koyu = renk => '#' + new THREE.Color(renk).multiplyScalar(.8).getHexString();
const GOLGE = new THREE.Mesh(new THREE.CircleGeometry(.38, 24), new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: .16, depthWrite: false}));
GOLGE.rotation.x = -Math.PI / 2; GOLGE.position.y = .015;

const srgb = h => { h = h.length === 4 ? '#' + [...h.slice(1)].map(x => x + x).join('') : h; return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); };
const karis = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.min(1, Math.max(0, t)));

// SVG'yi tuvale çizer; bitti(g, w, h) çizimden sonra tuvali değiştirebilir.
function svgDoku(svg, w, h, bitti){
  w = Math.max(1, Math.round(w * KUCUK)); h = Math.max(1, Math.round(h * KUCUK));   // telefonda yarı boyut (arac3b.js HAFIF)
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const img = new Image();
  const yaz = () => { if (!img.naturalWidth) return; const g = c.getContext('2d', {willReadFrequently: !!bitti}); g.drawImage(img, 0, 0, w, h); if (bitti) bitti(g, w, h); };   // bitti tuvali okur (getImageData)
  img.onload = () => { yaz(); t.needsUpdate = true; }; geriCiz(c, yaz, t);
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return t;
}
const kirp = (ic, x, y, w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="none">${ic}</svg>`;
// Satırın beklenen gövde rengine yakın pikselleri saydam yapar (renkY: satırın 0-1 konumu -> [r,g,b]).
function anahtarla(g, w, h, renkY){
  const d = g.getImageData(0, 0, w, h), p = d.data;
  for (let y = 0; y < h; y++) {
    const k = renkY((y + .5) / h);
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, f = Math.max(Math.abs(p[i] - k[0]), Math.abs(p[i + 1] - k[1]), Math.abs(p[i + 2] - k[2]));
      p[i + 3] = Math.min(p[i + 3], Math.max(0, (f - 16) * 9));
    }
  }
  g.putImageData(d, 0, 0);
}
// Yukarıdan aşağı c -> c2 renk geçişi (2B çizimdeki url(#gk) gibi): köşe renkleriyle.
// Yana taranmış kısa saç: tek parça, yanlar kısa, önü ve tepesi kabarık; tutamlar ayrıktan yana ve geriye akar. f = 0 ön, t = tepeden aşağı açı.
function taramaliSac(R, renk){
  const N = 88, M = 26, p = [], c = [], ix = [], koyu = new THREE.Color(renk), acik = new THREE.Color(renk).lerp(new THREE.Color('#8a6a55'), .24), q = new THREE.Color(), yum = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  const SINIR = [[0, .95], [.62, .98], [.95, 1.14], [1.12, 1.52], [1.3, 1.6], [1.47, 1.3], [1.78, 1.3], [2.05, 1.72], [Math.PI, 1.95]];   // saçın alt kenarı: alın, şakak, favori, kulak üstü, ense
  const kenar = f => { f = Math.abs(f); const i = Math.max(1, SINIR.findIndex(k => k[0] >= f - 1e-6)), [f0, t0] = SINIR[i - 1], [f1, t1] = SINIR[i]; return t0 + (t1 - t0) * yum((f - f0) / (f1 - f0)); };
  const nokta = (f, t, k) => { const x = Math.sin(f) * Math.sin(t), y = Math.cos(t), z = -Math.cos(f) * Math.sin(t), ust = yum((y - .22) / .5), s = x * .42 + z * .9 + .16 * x * x, tel = Math.abs(Math.sin(s * 10.5 + .5)) * .7 + Math.abs(Math.sin(s * 24 + 1.1)) * .3, ayrik = Math.exp(-(((x - .5) / .055) ** 2)) * yum((.35 - z) / .5) * ust;
    const kal = .045 + ust * (.13 + .1 * yum((.1 - z) / .8) - .09 * x) * (.72 + .28 * tel) + .008 * tel - .1 * ayrik, r = R * (1 + Math.max(.02, kal) * k); p.push(x * r, y * r, z * r); q.copy(koyu).lerp(acik, (.12 + .88 * tel ** 3) * (.35 + .65 * ust) * (1 - .8 * ayrik)); c.push(q.r, q.g, q.b); };
  nokta(0, 0, 1);
  for (let j = 1; j <= M + 2; j++) for (let i = 0; i < N; i++) { const f = i / N * Math.PI * 2 - Math.PI, T = kenar(f) + .03 * Math.sin(f * 9 + 1) * Math.max(0, Math.cos(f)); nokta(f, j <= M ? T * j / M : T + (j === M + 1 ? .03 : 0), j <= M ? 1 : j === M + 1 ? .5 : -.25); }
  const no = (j, i) => 1 + (j - 1) * N + i % N; for (let i = 0; i < N; i++) { ix.push(0, no(1, i + 1), no(1, i)); for (let j = 1; j < M + 2; j++) ix.push(no(j, i), no(j, i + 1), no(j + 1, i), no(j, i + 1), no(j + 1, i + 1), no(j + 1, i)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
function gecisli(geo, c, c2){
  const a = new THREE.Color(c), b = new THREE.Color(c2), p = geo.attributes.position, renk = new Float32Array(p.count * 3), r = new THREE.Color();
  geo.computeBoundingBox(); const y0 = geo.boundingBox.max.y, y1 = geo.boundingBox.min.y;
  for (let i = 0; i < p.count; i++) { r.copy(a).lerp(b, (y0 - p.getY(i)) / (y0 - y1)); renk.set([r.r, r.g, r.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(renk, 3));
  return new THREE.MeshLambertMaterial({vertexColors: true});
}

console.assert(ESYA_LISTE.filter(e => e.kat === 'el').every(e => MODELLI.includes(e.id)) && Object.values(KENDI_EL).every(a => MODELLI.includes(a)), 'okul_3b: 3B modeli olmayan el eşyası var (esya3b.js)');

console.assert(ESYA_LISTE.filter(e => /^(sapka|yaka|pelerin)$/.test(e.kat)).every(e => giysiVar(e.kat, e.id)), 'okul_3b: 3B modeli olmayan giysi var (giysi3b.js)');

export function karakter3B(giy){
  const g = Object.assign({}, VARSAYILAN, giy);
  const k = ESYA[g.karakter] && KARAKTER_CIZ[g.karakter] ? ESYA[g.karakter] : ESYA.kar_damla, id = k.id;
  const r = g.renk && g.renk !== 'renk_mavi' && ESYA[g.renk] ? ESYA[g.renk] : k;   // "Kendi Rengi": karakterin kendi rengi
  const c = r.c, c2 = r.c2;
  const L = kat => g[kat] && ESYA[g[kat]] && ESYA[g[kat]].svg || '';
  const ciz = govde(id, g.renk, g.gorunum), defs = (ciz.match(/<defs>[\s\S]*?<\/defs>/) || [''])[0];
  const kendi = kat => (ciz.match(new RegExp(`<!--${kat}-->([\\s\\S]*?)<!--/${kat}-->`)) || ['', ''])[1];
  const yuzCiz = ciz.replace(/<!--(sapka|el|yaka)-->[\s\S]*?<!--\/\1-->/g, '').replace('<circle cx="134" cy="80" r="6" fill="#ef476f"/>', '');   // at kuyruğunun tokası 3B'de arkada, yüzde leke yapmasın
  const gy = GOZLUK_YERI[id], gozluk = gy && L('gozluk') ? `<g transform="${gy}">${L('gozluk')}</g>` : L('gozluk');
  const kaynak = KARAKTER_CIZ[id].toString();   // insan karakterlerinin kostüm renkleri çizimdeki INSAN(...) çağrısından okunur
  const kost = a => (kaynak.match(new RegExp(a + ": '(#[0-9a-fA-F]{3,6})'")) || [])[1];

  const grup = new THREE.Group(), atilacak = [], kollar = [], bacaklar = [], resimler = [];
  const golge = GOLGE.clone(); grup.add(golge);
  const ekle = (m, ust = grup) => { ust.add(m); return m; };
  const yeni = x => { atilacak.push(x); return x; };
  const top = (renk, x, y, z, sx, sy, sz, rx = 0, rz = 0, ust = grup) => {
    const m = ekle(new THREE.Mesh(KURE, typeof renk === 'string' ? mat(renk) : renk), ust); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, 0, rz); return m; };
  const koni = (renk, rr, h, x, y, z, rx = 0, rz = 0) => {
    const m = ekle(new THREE.Mesh(KONI, mat(renk))); m.position.set(x, y, z); m.scale.set(rr, h, rr); m.rotation.set(rx, 0, rz); return m; };
  const cubuk = (renk, rr, h, x, y, z, rx = 0, rz = 0) => {
    const m = ekle(new THREE.Mesh(SILINDIR, mat(renk))); m.position.set(x, y, z); m.scale.set(rr, h, rr); m.rotation.set(rx, 0, rz); return m; };
  const cift = f => [1, -1].forEach(f);
  const pivot = (x, y, z) => { const p = ekle(new THREE.Group()); p.position.set(x, y, z); return p; };
  // Kol: omuzdan sarkar, dirsekten bükülür; s = yan (+1: +x). {p: omuz, dir: dirsek, el, s} döndürür.
  // el rengi verilirse kol ağzı, el ve başparmak; verilmezse (hayvan) yuvarlak pati.
  const kol = (s, x, y, rr, boy, renk, el, elR) => {
    const p = pivot(s * x, y, 0), ic = ekle(new THREE.Group(), p), L = boy / 2; ic.rotation.z = s * .14;
    top(renk, 0, -rr * .15, 0, rr * 1.04, rr * 1.04, rr * 1.04, 0, 0, ic);   // omuz
    ekle(new THREE.Mesh(kapsul(rr, L), mat(renk)), ic).position.y = -L / 2;
    const dir = ekle(new THREE.Group(), ic); dir.position.y = -L;
    ekle(new THREE.Mesh(kapsul(rr * .92, L), mat(renk)), dir).position.y = -L / 2;
    const k = {p, dir, s}; kollar.push(k);
    if (el) {
      const agiz = ekle(new THREE.Mesh(yeni(new THREE.TorusGeometry(rr * .88, rr * .26, 6, 16)), mat(koyu(renk))), dir); agiz.position.y = -L - rr * .35; agiz.rotation.x = Math.PI / 2;
      k.el = top(el, 0, -L - rr - elR * .55, 0, elR, elR * 1.05, elR * .9, 0, 0, dir);
      top(el, -s * elR * .55, -L - rr - elR * .4, -elR * .5, elR * .36, elR * .5, elR * .36, 0, 0, dir);   // başparmak: öne ve gövdeye doğru
    } else k.el = top(renk, 0, -L - rr * .4, 0, rr * 1.15, rr * 1.15, rr * 1.15, 0, 0, dir);
    return k;
  };
  // Eldeki eşya: 3B modeli varsa elin içine konur, kol eşyaya göre duruş alır; yoksa false (2B resim gösterilir).
  const elAd = L('el') ? g.el : kendi('el') ? KENDI_EL[id] : '';
  const esya = elAd ? elEsyasi(elAd, yeni, (svg, x0, y0, w, h) => yeni(svgDoku(kirp(svg, x0, y0, w, h), 256, Math.round(256 * h / w)))) : null;
  let tutan = null;
  const tut = (k, olcek = 1) => {
    if (!esya) return false;
    tutan = ekle(new THREE.Group(), k ? k.dir : grup); tutan.add(esya.g); esya.g.scale.setScalar(olcek);
    if (k) { tutan.position.copy(k.el.position); k.tutus = esya.tutus; }
    return true;
  };
  const yerel = o => { const ust = o.parent, yer = o.position.clone(); return () => { grup.updateMatrixWorld(); return grup.worldToLocal(ust.localToWorld(yer.clone())); }; };   // el parçası birleştirilse de (sadelestir) yeri bilinir
  // Yüz: 2B çizimin [x0..x0+w] x [y0..y0+h] kısmı, kürenin önüne (phi 3π/2 ± yarim, theta t1..t2) yapıştırılır.
  const yuz = (x0, y0, w, h, yarim, t1, t2, renkY, yer) => {
    const doku = yeni(svgDoku(kirp(yuzCiz + (id === 'kar_kurbaga' ? '' : gozluk), x0, y0, w, h), 256, Math.round(256 * h / w), (gg, ww, hh) => anahtarla(gg, ww, hh, renkY)));
    const m = new THREE.Mesh(yeni(new THREE.SphereGeometry(1.012, 32, 16, Math.PI * 1.5 - yarim, yarim * 2, t1, t2 - t1)),
      yeni(new THREE.MeshLambertMaterial({map: doku, transparent: true, depthWrite: false})));
    m.position.copy(yer.position); m.scale.copy(yer.scale); m.renderOrder = 1; return ekle(m);
  };
  // Kameraya dönük resim: svg'nin [x0..x0+w] x [y0..y0+h] kısmı; (ax, ay) noktası nerede()'ye, kameraya yakin m yaklaştırılarak.
  const resim = (svg, x0, y0, w, h, ax, ay, olcek, nerede, yakin) => {
    if (!svg) return;
    const s = ekle(new THREE.Sprite(yeni(new THREE.SpriteMaterial({map: yeni(svgDoku(kirp(defs + svg, x0, y0, w, h), 256, Math.round(256 * h / w))), alphaTest: .1}))));
    s.scale.set(w * olcek, h * olcek, 1); s.center.set((ax - x0) / w, 1 - (ay - y0) / h);
    resimler.push({s, nerede, yakin});
  };
  // Düz levha (pelerin, kolye): svg'nin bir kısmı, (ax, ay) noktası (x, y, z)'ye; arka: sırtta (iki yüzlü), değilse önde -z'ye bakar.
  const levha = (svg, x0, y0, w, h, ax, ay, sx, sy, x, y, z, arka) => {
    if (!svg) return;
    const m = ekle(new THREE.Mesh(yeni(new THREE.PlaneGeometry(w * sx, h * sy)),
      yeni(new THREE.MeshLambertMaterial({map: yeni(svgDoku(kirp(defs + svg, x0, y0, w, h), 256, Math.round(256 * h / w))), alphaTest: .1, side: arka ? THREE.DoubleSide : THREE.FrontSide}))));
    m.position.set(x + (x0 + w / 2 - ax) * sx * (arka ? 1 : -1), y - (y0 + h / 2 - ay) * sy, z);
    if (!arka) m.rotation.y = Math.PI;
  };

  // Giysi: 3B modeli varsa gövdeye oturur ve true döner; yoksa çağıran 2B resmi gösterir.
  const giysiler = [], giydir = (kat, tur, kendiAd = '') => { const ad = L(kat) ? g[kat] : kendiAd, s = ad && giysi(kat, ad, tur, yeni, id); if (!s) return false; ekle(s.g); giysiler.push(s); return true; };

  const insan = /^(ins|ogr)_/.test(id) || id === 'kar_kurabiye', kardan = id === 'kar_kardanadam', kurabiye = id === 'kar_kurabiye';
  if (insan || kardan) {
    // İnsan, kurabiye adam ve kardan adam: baş 2B çizimde (100, 100) merkezli 38 yarıçaplı daire.
    const ogr = kaynak.match(/cins: '(\w+)', ten: (\d), sac: '?(#?\w+)'?, bicim: '?(\w+)/);   // sac: sıra ya da '#renk' (görevlinin gri saçı)
    const gor = gorunumCoz(id.startsWith('ogr_') && ogr ? {cins: ogr[1], ten: +ogr[2], sac: isNaN(ogr[3]) ? ogr[3] : +ogr[3], bicim: ogr[4]} : g.gorunum || k.gor);
    const R = kardan ? .3 : .25, bY = kardan ? .84 : 1.16, ol = R / 38, ten = insan && !kurabiye ? gor.ten : c;
    let bas;
    if (kurabiye || kardan) { const bg = yeni(new THREE.SphereGeometry(1, 24, 16)); bas = top(yeni(gecisli(bg, c, c2)), 0, bY, 0, R, R, R); bas.geometry = bg; }
    else bas = top(ten, 0, bY, 0, R, R, R);
    const tenRGB = srgb(ten), renkY = ten === c ? v => karis(srgb(c), srgb(c2), (79.5 + v * 48.5 - 62) / 76) : () => tenRGB;
    yuz(64, 79.5, 72, 48.5, 1.25, 1.0, 2.4, renkY, bas);
    if (kardan) {
      const kg = yeni(new THREE.SphereGeometry(1, 24, 16)), alt = top(yeni(gecisli(kg, c, c2)), 0, .36, 0, .34, .34, .34); alt.geometry = kg;
      cift(s => { cubuk('#6b4226', .025, .5, s * .48, .62, 0, 0, s * -.9); bacaklar.push({p: top(c2, s * .13, .05, -.06, .13, .07, .15), s, ayak: true}); });
      if (!L('yaka')) { const atki = ekle(new THREE.Mesh(yeni(new THREE.TorusGeometry(.24, .055, 8, 20)), mat('#dc2626'))); atki.position.y = .6; atki.rotation.x = Math.PI / 2;
        top('#dc2626', .12, .45, -.24, .06, .14, .03); }
      if (!giydir('sapka', 'kardan')) resim(L('sapka') || kendi('sapka'), 30, 0, 140, 130, 100, 62, ol, () => new THREE.Vector3(0, bY + R, 0), R);
      if (tut(null)) { tutan.position.set(-.66, .78, 0); tutan.quaternion.copy(esya.duru); }   // sol çubuk kolun ucu
      else resim(L('el'), 120, 50, 80, 150, 152, 170, ol, () => new THREE.Vector3(-.62, .82, 0), .08);
      if (!giydir('yaka', 'kardan')) levha(L('yaka'), 50, 120, 100, 80, 100, 140, ol, ol, 0, .58, -.31, false);
      if (!giydir('pelerin', 'kardan')) levha(L('pelerin'), 0, 50, 200, 160, 100, 92, .0075, .0075, 0, .62, .3, true);
    } else {
      const kolR = kost('kol') || (kurabiye ? c : c2), alt = kost('alt') || (kurabiye ? c : '#1e3a8a'), eldiven = kost('eldiven') || ten;
      const govdeGeo = yeni(new THREE.CapsuleGeometry(.19, .14, 6, 16));
      top(yeni(gecisli(govdeGeo, c, c2)), 0, .73, 0, 1.12, 1, .8).geometry = govdeGeo;
      cift(s => {
        const p = pivot(s * .1, .5, 0), m = ekle(new THREE.Mesh(KOL, mat(alt)), p);
        m.scale.set(.085, .3, .085); m.position.y = -.24;
        top(kurabiye ? c2 : '#334155', 0, -.45, -.03, .09, .06, .13, 0, 0, p);
        bacaklar.push({p, s});
      });
      kol(1, .25, .9, .065, .24, kolR, eldiven, .075);   // omuz gövdeye değer (önce .29, .93: kol havada duruyordu, kullanıcı 1 Ocak 2027)
      const elSol = kol(-1, .25, .9, .065, .24, kolR, eldiven, .075);
      if (!kurabiye) cift(s => id === 'ins_elf' ? koni(ten, .05, .16, s * .27, 1.2, 0, 0, s * -1.1) : top(ten, s * .245, 1.13, 0, .05, .06, .04));
      // Saç: üst kapak + arka yarım küre; biçime göre ek parçalar. Ninja: saç yerine başlık.
      const sacGizli = /saclarGizli: true/.test(kaynak), h = sacGizli ? kolR : gor.h;
      const kapak = (t, phiL = Math.PI * 2, rr = 1.06) => { ekle(new THREE.Mesh(yeni(new THREE.SphereGeometry(R * rr, 28, 14, ...(phiL < 4 ? [-.45, phiL + .9] : [0, phiL]), 0, t)), mat(h))).position.y = bY; };
      const kask = id === 'ins_astronot' && !L('sapka'), sapkaAd = kask ? '' : (L('sapka') ? g.sapka : KENDI_SAPKA[id] || '').replace('sapka_', ''), ortulu = sapkaAd && !ACIK_SAPKA.has(sapkaAd);   // örten şapkanın altından saç fırlamaz
      if (!kurabiye) {
        if (gor.sac === 'taramali' && !ortulu) ekle(new THREE.Mesh(yeni(taramaliSac(R, h)), RENKLI)).position.y = bY;
        else { kapak(1.03); kapak(sacGizli ? 1.9 : gor.sac === 'gurbukle' ? 2.1 : /uzun|^bukleli|omuzda|kisabukle/.test(gor.sac) ? 1.75 : 1.55, Math.PI, 1.05); }
        if (gor.sac === 'dikenli' && !ortulu) for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; koni(h, .05, .15, Math.cos(a) * .12, bY + R * .98, Math.sin(a) * .12 - .02, Math.sin(a) * .6, -Math.cos(a) * .6); }
        if (gor.sac === 'kivircik') for (let i = 0; i < 14; i++) { const a = i * 2.4, t = .25 + (i % 3) * .3; if (!ortulu) top(h, -Math.cos(a) * Math.sin(t) * R * 1.03, bY + Math.cos(t) * R * 1.03, Math.sin(a) * Math.sin(t) * R * 1.03, .075, .075, .075); }
        if (gor.sac === 'atkuyrugu') { top(h, 0, bY + .08, .3, .07, .2, .07, .5); top('#ef476f', 0, bY + .2, .26, .045, .045, .045); }
        if (gor.sac === 'orgu') cift(s => { for (let i = 0; i < 5; i++) top(h, s * .19, bY - .08 - i * .08, .12, .055, .05, .055); top('#ffd166', s * .19, bY - .5, .12, .035, .035, .035); });
        if (gor.sac === 'uzun') top(h, 0, bY - .22, .17, .24, .3, .08);
        if (gor.sac === 'omuzda') {   // sırtta uzun, bir yanı omuzdan öne iner (2B'de solda, 3B'de +x)
          top(h, 0, bY - .24, .17, .25, .33, .08);
          top(h, 0, bY - .05, .09, .22, .2, .18);
          top(h, .222, bY - .03, -.05, .05, .15, .1); top(h, .222, bY - .17, -.11, .058, .22, .075, -.12); top(h, .205, bY - .34, -.155, .066, .17, .055, .05);
          top(h, -.235, bY - .06, -.02, .04, .2, .08);
        }
        if (gor.sac === 'kisabukle') for (let i = 0; i < 24; i++) { const a = i * 2.4, t = .12 + (i % 6) * .17; if (!ortulu) top(h, -Math.cos(a) * Math.sin(t) * R * 1.05, bY + Math.cos(t) * R * 1.05, Math.sin(a) * Math.sin(t) * R * 1.05, .06, .05, .06); }
        if (gor.sac === 'gurbukle') [4, 7, 10, 12, 12, 11].forEach((n, s) => { for (let i = 0; i < n; i++) {   // kabarık bukleler: önde kâküle, yanlarda ve arkada enseye kadar
          const a = (i + (s % 2) / 2) / n * Math.PI * 2, t = .2 + s * .36 + (i % 2) * .06, z = Math.sin(a) * Math.sin(t); if (z < 0 && t > (z < -.5 ? .95 : 1.75) || ortulu && t < 1.2) continue;
          top(h, -Math.cos(a) * Math.sin(t) * R * 1.1, bY + Math.cos(t) * R * 1.1, z * R * 1.1, .076 + (i % 3) * .006, .068, .076);
        } });
        if (gor.sac === 'bukleli') {   // toplu saç: alında hafif bukleler, arkada tokalı kıvırcık kuyruk
          for (let i = 0; i < 5; i++) { const a = (i + 1) / 6 * Math.PI; top(h, Math.cos(a) * .2, bY + .145 + Math.sin(a) * .03, -Math.sin(a) * .155, .06, .045, .05); }
          cift(s => top(h, s * .212, bY + .09, -.03, .045, .09, .1));
          top('#60a5fa', 0, bY + .1, .27, .05, .05, .05); top(h, 0, bY - .1, .33, .085, .2, .075, .12);
          for (let i = 0; i < 10; i++) { const a = i * 2.4, y = i / 9; top(h, Math.cos(a) * .06, bY + .05 - y * .3, .33 + Math.sin(a) * .05, .055, .065, .055); }
        }
      }
      if (kask) {
        top(yeni(new THREE.MeshLambertMaterial({color: '#bae6fd', transparent: true, opacity: .22, depthWrite: false})), 0, bY, 0, .33, .33, .33).renderOrder = 2;
        const yaka = ekle(new THREE.Mesh(yeni(new THREE.TorusGeometry(.2, .04, 8, 20)), mat('#e2e8f0'))); yaka.position.y = .93; yaka.rotation.x = Math.PI / 2;
        top('#cbd5e1', 0, .76, .19, .16, .2, .08);
      }
      if (!kask && !giydir('sapka', 'insan', KENDI_SAPKA[id])) resim(L('sapka') || kendi('sapka'), 30, 0, 140, 130, 100, 62, ol, () => new THREE.Vector3(0, bY + R, 0), R);
      if (!tut(elSol)) resim(L('el') || kendi('el'), 120, 50, 80, 150, 152, 172, ol, yerel(elSol.el), .35);   // pelerinin önünde kalsın
      if (!giydir('yaka', 'insan', KENDI_YAKA[id])) levha(L('yaka') || kendi('yaka'), 60, 130, 80, 70, 100, 150, ol, ol, 0, .84, -.165, false);
      if (!giydir('pelerin', 'insan', /^ins_kral/.test(id) ? 'kral' : '')) levha(L('pelerin') || (/^ins_kral/.test(id) ? KRAL_PELERIN : ''), 0, 50, 200, 165, 100, 100, .0072, .0116, 0, L('pelerin') ? bY : bY + .25, .19, true);   // kral pelerini 2B'de omuzdan (y 140) başlar
    }
  } else {
    // Hayvanlar ve diğerleri: yumurta gövde; 2B çizimde gövde (100, 125) merkezli 48 x 63.
    const A = .34, B = .5, C = .31, y0 = .6, PANDA = '#2b2f3a';
    const geo = yeni(new THREE.SphereGeometry(1, 28, 18)), gv = top(yeni(gecisli(geo, c, c2)), 0, y0, 0, A, B, C); gv.geometry = geo;
    const t1 = id === 'kar_kurbaga' ? 1.2 : .75, Y1 = 125 - 63 * Math.cos(t1), Y2 = 125 - 63 * Math.cos(2);   // kurbağanın gözleri ayrı (3B)
    yuz(60, Y1, 80, Y2 - Y1, 1, t1, 2, v => karis(srgb(c), srgb(c2), (Y1 + v * (Y2 - Y1) - 62) / 126), gv);
    const uzuv = id === 'kar_panda' ? PANDA : c2;
    const ayakR = {kar_penguen: '#f59e0b', kar_baykus: '#e09f3e', kar_yesilkus: '#f59e0b', kar_papagan: '#64748b'}[id] || uzuv;
    cift(s => bacaklar.push({p: top(ayakR, s * .15, .07, -.05, .12, .07, .15), s, ayak: true}));
    kol(1, .31, .7, .075, .15, uzuv);
    const elSol = kol(-1, .31, .7, .075, .15, uzuv);
    const ek = {
      kar_kedi: () => { cift(s => koni(c2, .085, .2, s * .19, 1.06, 0, 0, s * -.35)); top(c2, 0, .48, .35, .06, .25, .06, .6); },
      kar_tilki: () => { cift(s => koni(c, .1, .26, s * .19, 1.08, 0, 0, s * -.3)); top(c, 0, .42, .4, .13, .3, .13, .9); top('#ffffff', 0, .6, .63, .09, .1, .09, .9); },
      kar_kopek: () => { cift(s => top(c2, s * .33, .86, 0, .07, .17, .06, 0, s * .3)); top(c2, 0, .45, .33, .05, .16, .05, .8); },
      kar_tavsan: () => { cift(s => { top(c, s * .12, 1.22, 0, .075, .22, .05, 0, s * -.15); top('#ffb3c6', s * .12, 1.22, -.035, .04, .16, .02, 0, s * -.15); }); top('#ffffff', 0, .4, .32, .09, .09, .09); },
      kar_ayi: () => cift(s => { top(c, s * .23, 1.0, 0, .1, .1, .07); top(c2, s * .23, 1.0, -.04, .055, .055, .04); }),
      kar_panda: () => cift(s => top(PANDA, s * .23, 1.0, 0, .1, .1, .07)),
      kar_unicorn: () => { koni('#facc15', .06, .3, 0, 1.2, -.08, -.25); cift(s => koni(c, .06, .13, s * .2, 1.04, 0, 0, s * -.3));
        [['#c084fc', 1.04, .12], ['#f472b6', .92, .25], ['#60a5fa', .76, .31]].forEach(([m, y, z]) => top(m, 0, y, z, .09, .09, .09)); },
      kar_ejderha: () => { cift(s => koni('#facc15', .05, .16, s * .16, 1.08, 0, 0, s * -.3)); koni(c2, .1, .4, 0, .3, .42, 1.4);
        const kg = yeni(new THREE.ShapeGeometry(new THREE.Shape([[0, 0], [.5, .32], [.42, 0], [.56, -.14], [0, -.26]].map(([x, y]) => new THREE.Vector2(x, y)))));
        const km = yeni(new THREE.MeshLambertMaterial({color: c2, side: THREE.DoubleSide}));
        cift(s => { const m = ekle(new THREE.Mesh(kg, km)); m.position.set(s * .12, .8, .28); m.scale.x = s; m.rotation.y = s * -.5; }); },
      kar_robot: () => { cubuk('#5b6b8c', .02, .18, 0, 1.18, 0); top('#ffd166', 0, 1.28, 0, .05, .05, .05); cift(s => top('#ffd166', s * .34, .78, 0, .05, .05, .05)); },
      kar_baykus: () => cift(s => koni(c2, .07, .16, s * .21, 1.06, 0, 0, s * -.45)),
      kar_yesilkus: () => cift(s => koni(c, .07, .18, s * .23, 1.05, 0, 0, s * -.5)),
      kar_papagan: () => { top(c2, 0, 1.13, .02, .05, .12, .05, .3); top(c2, 0, 1.12, .1, .045, .1, .045, .8); top(c2, 0, .35, .36, .07, .28, .03, .7); },
      kar_uzayli: () => cift(s => { cubuk(c2, .015, .22, s * .17, 1.12, 0, 0, s * -.5); top('#ffd166', s * .23, 1.22, 0, .05, .05, .05); }),
      kar_dinozor: () => { [.5, .9, 1.3, 1.7].forEach(a => koni('#ffd166', .06, .13, 0, y0 + (B + .03) * Math.cos(a), (C + .03) * Math.sin(a), a)); koni(c2, .12, .4, 0, .3, .4, 1.6); },
      kar_kurbaga: () => cift(s => { top(c, s * .16, 1.02, -.05, .12, .11, .11); top('#ffffff', s * .16, 1.05, -.14, .075, .075, .04); top(KOYU, s * .16, 1.05, -.175, .04, .04, .02); }),
      kar_rengeyik: () => cift(s => { cubuk('#8b5a2b', .022, .3, s * .17, 1.2, 0, 0, s * -.4); cubuk('#8b5a2b', .02, .14, s * .27, 1.25, 0, 0, s * .6); top(c2, s * .33, .95, 0, .12, .05, .05, 0, s * .4); })
    }[id];
    if (ek) ek();
    if (id === 'kar_kurbaga') levha(gozluk, 40, 50, 120, 70, 100, 84, .0068, .0068, 0, 1.05, -.2, false);   // gözleri 3B, gözlük önlerine
    const ol = .0075;
    if (!giydir('sapka', 'hayvan')) resim(L('sapka') || kendi('sapka'), 30, 0, 140, 130, 100, 62, ol, () => new THREE.Vector3(0, y0 + B, 0), .2);
    if (!tut(elSol, .85)) resim(L('el') || kendi('el'), 120, 50, 80, 150, 152, 160, ol, yerel(elSol.el), .35);
    if (!giydir('yaka', 'hayvan')) levha(L('yaka') || kendi('yaka'), 50, 125, 100, 80, 100, 150, ol, ol, 0, y0 - 25 / 63 * B, -(C * .92 + .015), false);
    if (!giydir('pelerin', 'hayvan')) levha(L('pelerin'), 0, 50, 200, 160, 100, 92, ol, ol, 0, y0 + 33 / 63 * B, C + .03, true);
  }

  const kamYerel = new THREE.Vector3(), yon = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  return {
    grup,
    golge,
    oynar: new Set([...bacaklar.filter(b => b.ayak).map(b => b.p), tutan, ...giysiler.map(s => s.oynar)].filter(Boolean)),   // tek ağda birleştirilmeyecek parçalar
    sag: (k => k && {el: k.dir, y: k.el.position.y})(kollar.find(k => k.s === 1)),   // boş el: kâğıt tutar (ic3b.js); kardan adamda yok
    oturY: insan ? .47 : .12,   // otururken yere değil oturağa gelen yer
    // faz: adım evresi, guc: 0 duruyor .. 1 yürüyor; kamera: resimleri başın/elin önüne almak için. otur: salıncak, kızak; at: kar topu atışı 0..1; sevinc: kollar havada
    poz(faz, guc, kamera, {otur = false, at = null, sevinc = false} = {}){
      const sn = Math.sin(faz) * guc;
      // Kol öne sallanırken dirsek bükülür; eşya tutan kol eşyanın duruşunda kalır, az sallanır.
      kollar.forEach(({p, dir, s, tutus: t}) => {
        p.rotation.x = (t ? t.omuz : 0) + sn * s * (t ? t.salla : .75);
        dir.rotation.x = t ? t.dirsek : .12 + Math.max(0, sn * s) * .55;
        if (otur && !t) { p.rotation.x = 1; dir.rotation.x = .4; }
        if (sevinc && !t) { p.rotation.x = 2.7 + Math.sin(faz * 1.5) * .25; dir.rotation.x = .2; }
        if (at !== null && s === 1) { p.rotation.x = at < .5 ? at * 5.4 : 2.7 - (at - .5) * 4.4; dir.rotation.x = .35; }
      });
      bacaklar.forEach(b => {
        if (otur) { if (b.ayak) b.p.position.set(b.p.position.x, .13, -.2); else b.p.rotation.x = 1.35; }
        else if (b.ayak) { b.p.position.z = -.05 + sn * .09 * b.s; b.p.position.y = .07 + Math.max(0, sn * b.s) * .05; }
        else b.p.rotation.x = -sn * .6 * b.s;
      });
      if (tutan && tutan.parent !== grup) {   // eşya kol ne yapsa da gövdeye göre aynı duruşta
        tutan.parent.getWorldQuaternion(q1).invert(); grup.getWorldQuaternion(q2); tutan.quaternion.copy(q1).multiply(q2).multiply(esya.duru);
      }
      if (esya && esya.anim) esya.anim(performance.now() / 1000);
      giysiler.forEach(s => s.anim && s.anim(performance.now() / 1000));
      grup.updateMatrixWorld();
      kamYerel.copy(kamera.position); grup.worldToLocal(kamYerel);
      resimler.forEach(({s, nerede, yakin}) => { const p = nerede(); s.position.copy(p).add(yon.copy(kamYerel).sub(p).normalize().multiplyScalar(yakin)); });
    },
    sil(){ atilacak.forEach(x => x.dispose()); }
  };
}
