// Okulun dışı: ortaokul cephesi, yemekhane kanadı, saat kulesi, yol, çit, adalar; hepsi kış hâliyle. Fotoğraflar yalnız yerleşim, ölçü ve renk için kullanıldı.
// Durağan parçalar malzemesine göre birkaç ağda toplanır (Toplu). okulKur(sahne) -> {engel, daire, guncelle(t), susle(yb, kemer), gece(k)}.
import * as THREE from './three.min.js';
import {Toplu, tohumlu, tuval, sigdir, yumusak, YAZI, LEKE, KUTU, bolum} from './arac3b.js';
import * as Y from './yerlesim3b.js';
import {bustKur} from './bust3b.js';

const KAR = '#fbfdff', BEJ = '#cfae86', BEJ2 = '#e2c4a6', PIL = '#eff1f0', GRI = '#97a4a1', GRI2 = '#c8cecb', MURDUM = '#ab7873', CERCEVE = '#39404a', DIREK = '#3c444e';
const KAR_YAPRAK = new THREE.Color(1.6, 1.64, 1.7), r = tohumlu(11);   // yaprak dokusu koyulttuğu için dallardaki kar daha parlak
const benek = (g, w, h, n, renkler, a, b) => { for (let i = 0; i < n; i++) { g.fillStyle = renkler[(r() * renkler.length) | 0]; g.beginPath(); g.ellipse(r(0, w), r(0, h), r(a, b), r(a, b) * r(.5, 1), r(0, 3), 0, 7); g.fill(); } };
// Kenarda kesilmeyen lekeler (döşenen dokular için): kenara taşan leke karşı kenarda da çizilir
const lekeler = (g, w, n, renkler, a, b) => { for (let i = 0; i < n; i++) { const x = r(0, w), y = r(0, w), rx = r(a, b), ry = rx * r(.4, 1), d = r(0, 3); g.fillStyle = renkler[(r() * renkler.length) | 0];
  for (const ox of [0, x < w / 2 ? w : -w]) for (const oy of [0, y < w / 2 ? w : -w]) { g.beginPath(); g.ellipse(x + ox, y + oy, rx, ry, d, 0, 7); g.fill(); } } };

/* ----- Dokular ----- */
const KAR_DOKU = tuval(512, 512, (g, w) => { g.fillStyle = '#f3f7fc'; g.fillRect(0, 0, w, w); g.filter = 'blur(9px)';
  lekeler(g, w, 60, ['rgba(196,213,234,.35)', 'rgba(255,255,255,.9)', 'rgba(210,223,240,.4)'], 14, 60); g.filter = 'none';
  lekeler(g, w, 900, ['rgba(255,255,255,.9)', 'rgba(176,198,224,.28)'], .6, 1.8); }, {tekrar: [1, 1]});
const DUZ_DOKU = tuval(256, 256, (g, w) => { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, w); lekeler(g, w, 1500, ['rgba(0,0,0,.05)', 'rgba(255,255,255,.35)', 'rgba(0,0,0,.035)'], .6, 2.6); g.filter = 'blur(12px)'; lekeler(g, w, 14, ['rgba(0,0,0,.05)', 'rgba(255,255,255,.2)'], 14, 40); }, {tekrar: [1, 1]});
// Bahçenin yeşil boyalı, yer yer aşınmış beton zemini
const ZEMIN_DOKU = tuval(1024, 1024, (g, w) => { g.fillStyle = '#a3bcb0'; g.fillRect(0, 0, w, w);
  g.filter = 'blur(16px)'; lekeler(g, w, 60, ['rgba(118,148,132,.4)', 'rgba(186,204,194,.45)', 'rgba(108,134,122,.25)'], 26, 110); g.filter = 'blur(1.5px)';
  lekeler(g, w, 240, ['rgba(110,134,122,.35)', 'rgba(124,136,132,.3)', 'rgba(190,206,198,.4)'], 3, 16); g.filter = 'none';
  lekeler(g, w, 3000, ['rgba(50,70,62,.22)', 'rgba(210,224,216,.25)'], .5, 1.8);
  g.strokeStyle = 'rgba(58,76,68,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 512); g.lineTo(w, 512); g.moveTo(512, 0); g.lineTo(512, w); g.stroke();
  g.filter = 'blur(9px)'; lekeler(g, w, 12, ['rgba(255,255,255,.4)'], 14, 46); g.filter = 'none'; lekeler(g, w, 900, ['rgba(255,255,255,.55)'], .8, 2.4); }, {tekrar: [1, 1]});
// Yaprak dokusu: çitler, çalılar, manolyalar
const YAPRAK_DOKU = tuval(512, 512, (g, w) => { g.fillStyle = '#8f978c'; g.fillRect(0, 0, w, w); lekeler(g, w, 1500, ['rgba(255,255,255,.55)', 'rgba(60,72,58,.5)', 'rgba(225,235,215,.6)', 'rgba(120,130,112,.7)'], 5, 13); lekeler(g, w, 700, ['rgba(255,255,255,.65)', 'rgba(40,52,40,.45)'], 2, 6); }, {tekrar: [.9, .9]});
const ASFALT = tuval(512, 512, (g, w) => { g.fillStyle = '#6b727b'; g.fillRect(0, 0, w, w); lekeler(g, w, 2600, ['rgba(255,255,255,.1)', 'rgba(0,0,0,.14)'], .6, 2.2); g.filter = 'blur(14px)'; lekeler(g, w, 14, ['rgba(255,255,255,.1)', 'rgba(40,46,54,.16)'], 20, 70); }, {tekrar: [1, 1]});
// Sahaya serpilmiş kar: kenarlarda çok, ortada az
function karSerp(g, w, h, yog = 1){
  g.filter = 'blur(6px)';
  for (let i = 0; i < 120 * yog; i++) { const k = r() < .5, u = Math.pow(r(), 2.6) * .5 * (r() < .5 ? 1 : -1), a = k ? r(0, w) : (u < 0 ? w + u * w : u * w), b = k ? (u < 0 ? h + u * h : u * h) : r(0, h); g.fillStyle = `rgba(250,252,255,${r(.35, .85)})`; g.beginPath(); g.ellipse(a, b, r(8, 30), r(6, 22), r(0, 3), 0, 7); g.fill(); }
  g.filter = 'none'; for (let i = 0; i < 1100 * yog; i++) { g.fillStyle = `rgba(255,255,255,${r(.3, .9)})`; g.beginPath(); g.arc(r(0, w), r(0, h), r(.6, 2.4), 0, 7); g.fill(); }
}
const saha = (en, boy, ciz) => tuval(1024, Math.round(1024 * boy / en), (g, w, h) => { const m = w / en; ciz(g, w, h, m); });
const cizgi = (g, m, kalin = .07) => { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = kalin * m; };

// Okul meşalesi (duvardaki gümüş amblem): beş alev, tabak ve sap
export function mesale(g, x, y, s, renk, yil){
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = renk;
  [[-38, 12, 34, -8], [-20, 2, 52, -5], [0, 0, 62, 0], [20, 2, 52, 5], [38, 12, 34, 8]].forEach(([dx, dy, b, e]) => { g.beginPath(); g.moveTo(dx * .7, 14); g.bezierCurveTo(dx - 13 + e, dy - 8, dx + 11 + e, -b * .55, dx + e * 1.6, -b + dy); g.bezierCurveTo(dx + 17 + e, -b * .5 + dy, dx + 11, -4, dx * .7 + 5, 14); g.fill(); });
  g.beginPath(); g.moveTo(-46, 20); g.lineTo(46, 20); g.quadraticCurveTo(38, 46, 10, 50); g.lineTo(-10, 50); g.quadraticCurveTo(-38, 46, -46, 20); g.fill();
  g.beginPath(); g.moveTo(-8, 52); g.lineTo(8, 52); g.lineTo(5, 84); g.lineTo(-5, 84); g.fill();
  if (yil) { g.fillStyle = yil; g.font = `800 20px ${YAZI}`; g.textAlign = 'center'; g.fillText('1885', 0, 41); }
  g.restore();
}
export function bayrakCiz(g, w, h){   // Türk bayrağı: yükseklik G, en 1,5G (2B bahçedeki ölçüler)
  const G = h; g.fillStyle = '#e30a17'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.arc(.5 * G, .5 * G, .25 * G, 0, 7); g.fill(); g.fillStyle = '#e30a17'; g.beginPath(); g.arc(.5625 * G, .5 * G, .2 * G, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI + i * Math.PI / 5, q = (i % 2 ? .382 : 1) * .125 * G; g.lineTo(.7312 * G + q * Math.cos(a), .5 * G + q * Math.sin(a)); } g.fill();
}
export const bayrakDoku = () => tuval(384, 256, bayrakCiz);

/* ----- Bitki parçaları ----- */
const kabarik = (ayrinti, oran, tohum) => { const p = new THREE.IcosahedronGeometry(1, ayrinti).attributes.position, q = tohumlu(tohum), m = new Map(), poz = [], idx = [];
  for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], k = v.map(e => e.toFixed(3)).join(); if (!m.has(k)) { const s = 1 + q(-oran, oran); m.set(k, poz.length / 3); poz.push(...v.map(e => e * s)); } idx.push(m.get(k)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
const YAPRAK = [1, 2, 3, 4].map(i => kabarik(1, .17, i)), KUMELER = [5, 6, 7].map(i => kabarik(1, .1, i));
export const KAR_KUME = KUMELER;
const karKume = (T, x, z, R, h, y = 0) => T.ekle(KUMELER[(r() * 3) | 0], KAR, x, y, z, R, h, R * r(.7, 1.1), 0, r(0, 6));
function manolya(T, L, x, z, h){
  T.ekle(SIL, '#5d4a3c', x, h * .16, z, .11, h * .36, .11); [[-.5, .3], [.45, -.2], [.1, .5]].forEach(([a, b]) => T.cubuk([x, h * .22, z], [x + a * h * .3, h * .5, z + b * h * .3], .05, '#5d4a3c'));
  for (let i = 0; i < 58; i++) { const a = i * 2.4, t = i / 58, y = h * (.28 + t * .7), R = h * .33 * Math.sin(Math.PI * (.14 + t * .82)) * r(.5, 1.08);
    L.ekle(YAPRAK[i % 4], ['#558058', '#64935f', '#4b7350', '#749d63'][i % 4], x + Math.cos(a) * R, y, z + Math.sin(a) * R, h * r(.085, .13), h * r(.06, .09), h * r(.085, .13), r(-.4, .4), r(0, 6), r(-.4, .4), KAR_YAPRAK); }
}
const SIL = new THREE.CylinderGeometry(1, 1.15, 1, 9);
function ciplak(T, x, z, h, renk = '#6e5a4c', y = 0){   // kışın yapraksız ağaç; dalların üstünde kar
  const dal = (a, yon, L, k, n) => { const b = [a[0] + yon[0] * L, a[1] + yon[1] * L, a[2] + yon[2] * L]; T.cubuk(a, b, k, renk); if (k > .02) T.cubuk([a[0], a[1] + k, a[2]], [b[0], b[1] + k, b[2]], k * .55, KAR);
    if (n) for (let i = 0; i < (n > 2 ? 4 : 3); i++) { const u = r(0, 6.3), s = r(.45, .85), v = [yon[0] * .55 + Math.cos(u) * s, yon[1] * .7 + r(.1, .5), yon[2] * .55 + Math.sin(u) * s], q = Math.hypot(...v), t = r(.6, 1); dal([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], v.map(e => e / q), L * r(.5, .72), k * .58, n - 1); } };
  dal([x, y, z], [r(-.06, .06), 1, r(-.06, .06)], h * .36, h * .018, 3);
}
function servi(T, x, z, y, h, R){ T.ekle(YAPRAK[(r() * 4) | 0], '#628f63', x, y + h * .5, z, R, h * .54, R, 0, r(0, 6), 0, KAR_YAPRAK); }
export function cam(T, x, z, h, renk = '#2f6444', y = 0){   // çam: sarkık dallı katlar, uçları karlı
  T.ekle(SIL, '#6b4a33', x, y + h * .08, z, h * .035, h * .18, h * .035); const kat = Math.max(4, Math.round(h * 1.1));
  for (let k = 0; k < kat; k++) { const t = k / kat, R = h * .31 * (1 - t * .9), y0 = y + h * (.13 + t * .74), H = h * .3 * (1 - t * .45); T.ekle(katGeo(k), renk, x, y0, z, R, H, R, 0, k * 1.3); }
}
const KATLAR = []; // dal uçları girintili çıkıntılı koni; uçlara doğru kar ağırlığı artar (Toplu bunu beyaza çevirir)
export function katGeo(i){ i %= 3; if (KATLAR[i]) return KATLAR[i];
  const N = 26, q = tohumlu(40 + i), poz = [], ren = [], kar = [], idx = [], halka = [[.0, 1, .72], [.42, .5, .8], [.74, .17, .95], [1, -.08, 1]];
  halka.forEach(([R, y, parlak], h) => { for (let k = 0; k <= N; k++) { const a = k / N * Math.PI * 2, uc = h === 3 ? (k % 2 ? 1 : .76) * (1 + (k % N ? q(-.05, .05) : 0)) : 1, yy = h === 3 && !(k % 2) ? .05 : y; poz.push(Math.cos(a) * R * uc, yy, Math.sin(a) * R * uc); ren.push(parlak, parlak, parlak); kar.push(h === 3 ? (k % 2 ? .95 : .75) : h === 2 ? .12 : 0); } });
  for (let h = 0; h < 3; h++) for (let k = 0; k < N; k++) { const a = h * (N + 1) + k, b = a + N + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const alt = poz.length / 3; poz.push(0, .12, 0); ren.push(.45, .45, .45); kar.push(0); for (let k = 0; k <= N; k++) { const a = 3 * (N + 1) + k; poz.push(poz[a * 3], poz[a * 3 + 1], poz[a * 3 + 2]); ren.push(.5, .5, .5); kar.push(.1); if (k) idx.push(alt, alt + k, alt + k + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(ren, 3)); g.setAttribute('kar', new THREE.Float32BufferAttribute(kar, 1)); g.setIndex(idx); g.computeVertexNormals(); return KATLAR[i] = g; }

/* ----- Araçlar: yan profilden kalınlaştırılmış gövde ----- */
const profil = n => { const s = new THREE.Shape(); n.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); return s; };
const kalin = (s, d, pah) => { const g = new THREE.ExtrudeGeometry(s, {depth: d - pah * 2, bevelEnabled: true, bevelThickness: pah, bevelSize: pah, bevelSegments: 2, curveSegments: 6}); g.translate(0, 0, -d / 2 + pah); return g; };
function arac(T, x, z, ry, renk, minibus){
  const g = minibus ? kalin(profil([[-2.9, .45], [2.7, .45], [2.85, 1.05], [2.2, 1.4], [1.6, 2.45], [-2.8, 2.5], [-2.95, 1]]), 2, .1) : kalin(profil([[-2.05, .4], [2, .4], [2.1, .95], [1.1, 1.12], [.5, 1.6], [-1.7, 1.62], [-2.1, 1]]), 1.8, .1);
  const c = minibus ? kalin(profil([[-2.6, 1.45], [1.9, 1.45], [1.5, 2.25], [-2.6, 2.28]]), 2.06, .02) : kalin(profil([[-1.75, 1.08], [.95, 1.12], [.45, 1.5], [-1.55, 1.52]]), 1.86, .02), y0 = .02;
  T.ekle(g, renk, x, y0, z, 1, 1, 1, 0, ry, 0, KAR); T.ekle(c, '#2a323c', x, y0, z, 1, 1, 1, 0, ry);
  const L = minibus ? 1.85 : 1.3, W = minibus ? .95 : .85, cs = Math.cos(ry), sn = Math.sin(ry);
  [[-L, -W], [-L, W], [L, -W], [L, W]].forEach(([a, b]) => T.ekle(SIL, '#23272e', x + a * cs + b * sn, .36, z - a * sn + b * cs, .36, .26, .36, Math.PI / 2, 0, ry));
  if (minibus) T.ekle(KUTU, '#94a3b8', x, .95, z, 5.7, .22, 2.04, 0, ry);
}

/* ----- Kurulum ----- */
export function okulKur(sahne, {golge = true} = {}){
  const engel = [], daire = [], T = new Toplu(), P = new Toplu(), L = new Toplu(), canli = [], G = new THREE.Group(); sahne.add(G);
  const DUZ = new THREE.MeshLambertMaterial({vertexColors: true, map: DUZ_DOKU}), KARM = new THREE.MeshLambertMaterial({map: KAR_DOKU});
  const engelKutu = (x0, z0, x1, z1, h = 2) => engel.push([x0, z0, x1, z1, h]), engelDaire = (x, z, R, h = 2) => daire.push([x, z, R, h]);
  const duzlem = (doku, w, h, x, y, z, ry = 0, rx = 0, ek = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), ek.mat || new THREE.MeshLambertMaterial(Object.assign({map: doku}, ek))); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); m.receiveShadow = golge && !ek.transparent; G.add(m); return m; };
  const yer = (doku, [x0, z0, x1, z1], y, ek) => duzlem(doku, x1 - x0, z1 - z0, (x0 + x1) / 2, y, (z0 + z1) / 2, 0, -Math.PI / 2, ek);

  bolum('okul Zemin'); /* Zemin: kar örtüsü, küreklenmiş yeşil zemin, sahalar */
  const karG = new THREE.PlaneGeometry(260, 200); karG.attributes.uv.array.forEach((v, i, a) => { a[i] = v * (i % 2 ? 40 : 52); });
  const karY = new THREE.Mesh(karG, KARM); karY.rotation.x = -Math.PI / 2; karY.position.set(0, 0, 20); karY.receiveShadow = golge; G.add(karY);
  const maske = tuval(2048, 1408, (g, w, h) => {   // 32 birim = 1 m, z -2'den başlar
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.filter = 'blur(4px)';
    const s = 32, X = x => (x - Y.X0) * s, Z = z => (z + 2) * s, dolu = (x0, z0, x1, z1) => { g.fillRect(X(x0), Z(z0), (x1 - x0) * s, (z1 - z0) * s);
      for (let i = 0; i < ((x1 - x0) + (z1 - z0)) * 3; i++) { const yan = r() < (x1 - x0) / (x1 - x0 + z1 - z0), a = yan ? r(x0, x1) : (r() < .5 ? x0 : x1), b = yan ? (r() < .5 ? z0 : z1) : r(z0, z1); g.beginPath(); g.ellipse(X(a), Z(b), r(5, 17), r(5, 15), 0, 0, 7); g.fill(); } };
    dolu(-31.5, -1.5, 31.5, 5); dolu(-10.9, 4, -5.1, 19); dolu(-5.2, 19, 2.6, 34.4); dolu(-24.4, 18.2, 31, 20); dolu(-24, 32.7, 18, 34.6); dolu(11, 5, 14, 8); dolu(-24.6, 33.8, -21.8, 42);
    g.beginPath(); g.arc(X(Y.CAM[0]), Z(Y.CAM[1]), 5.4 * s, 0, 7); g.fill(); for (let i = 0; i < 90; i++) { const a = r(0, 6.3); g.beginPath(); g.arc(X(Y.CAM[0] + Math.cos(a) * 5.4), Z(Y.CAM[1] + Math.sin(a) * 5.4), r(6, 20), 0, 7); g.fill(); }
    g.filter = 'none'; g.fillStyle = 'rgba(0,0,0,.55)'; for (let i = 0; i < 420; i++) { g.beginPath(); g.ellipse(r(0, w), r(0, h), r(2, 13), r(2, 7), r(0, 3), 0, 7); g.fill(); }
  }, {renk: false});
  const zg = new THREE.PlaneGeometry(64, 44), uv = zg.attributes.uv; zg.setAttribute('uv1', uv.clone()); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 64 / 6, uv.getY(i) * 44 / 6);
  maske.channel = 1; const zem = new THREE.Mesh(zg, new THREE.MeshLambertMaterial({map: ZEMIN_DOKU, alphaMap: maske, transparent: true, depthWrite: false})); zem.rotation.x = -Math.PI / 2; zem.position.set(0, .012, 20); zem.receiveShadow = golge; zem.renderOrder = -3; G.add(zem);
  // Cephenin önündeki sarı çizgi
  [[[-20, 4.5], [17.6, 4.5]], [[-20, 4.5], [-22.4, 6.8]]].forEach(([a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = duzlem(null, L, .13, (a[0] + b[0]) / 2, .02, (a[1] + b[1]) / 2, 0, -Math.PI / 2, {color: '#f2b51d'}); m.rotation.set(-Math.PI / 2, 0, -Math.atan2(b[1] - a[1], b[0] - a[0])); });
  const [bx0, bz0, bx1, bz1] = Y.ALAN.basket;
  yer(saha(bx1 - bx0 + 1, bz1 - bz0 + 1, (g, w, h, m) => { g.fillStyle = '#bf5144'; g.fillRect(0, 0, w, h); g.filter = 'blur(8px)'; benek(g, w, h, 60, ['rgba(150,52,44,.35)', 'rgba(214,110,96,.35)'], 20, 90); g.filter = 'none'; benek(g, w, h, 2500, ['rgba(80,20,16,.18)', 'rgba(255,220,210,.18)'], .6, 2);
    cizgi(g, m); g.strokeRect(.5 * m, .5 * m, w - m, h - m); const cy = h * .45, sag = w - .5 * m; g.strokeRect(sag - 4.4 * m, cy - 1.8 * m, 4.4 * m, 3.6 * m); g.beginPath(); g.arc(sag - 4.4 * m, cy, 1.8 * m, Math.PI / 2, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(sag - 1.2 * m, cy, 5.8 * m, Math.PI / 2, Math.PI * 1.5); g.moveTo(sag, cy - 5.8 * m); g.lineTo(sag - 1.2 * m, cy - 5.8 * m); g.moveTo(sag, cy + 5.8 * m); g.lineTo(sag - 1.2 * m, cy + 5.8 * m); g.stroke();
    karSerp(g, w, h, .8); }), [bx0 - .5, bz0 - .5, bx1 + .5, bz1 + .5], .02);
  const [vx0, vz0, vx1, vz1] = Y.ALAN.voleybol;
  yer(saha(vx1 - vx0, vz1 - vz0, (g, w, h, m) => { g.fillStyle = '#2b7f86'; g.fillRect(0, 0, w, h); g.fillStyle = '#3fa3a0'; g.fillRect(.6 * m, .6 * m, w - 1.2 * m, h - 1.2 * m); benek(g, w, h, 1500, ['rgba(0,0,0,.08)', 'rgba(255,255,255,.12)'], .6, 2.4);
    cizgi(g, m); g.strokeRect(.6 * m, .6 * m, w - 1.2 * m, h - 1.2 * m); [-1.6, 0, 1.6].forEach(d => { g.beginPath(); g.moveTo(w / 2 + d * m, .6 * m); g.lineTo(w / 2 + d * m, h - .6 * m); g.stroke(); }); karSerp(g, w, h, .8); }), Y.ALAN.voleybol, .02);
  const [fx0, fz0, fx1, fz1] = Y.ALAN.futbol;
  yer(saha(fx1 - fx0 + 1, fz1 - fz0 + 1, (g, w, h, m) => { for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#4f9259' : '#5ba365'; g.fillRect(i * w / 10, 0, w / 10 + 1, h); } benek(g, w, h, 5000, ['rgba(20,60,26,.22)', 'rgba(170,215,150,.2)'], .5, 1.8);
    cizgi(g, m, .08); const kh = (fz1 - fz0) * .1625, my = h / 2; g.strokeRect(.5 * m, .5 * m, w - m, h - m); g.beginPath(); g.moveTo(w / 2, .5 * m); g.lineTo(w / 2, h - .5 * m); g.stroke(); g.beginPath(); g.arc(w / 2, my, 1.8 * m, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, my, .14 * m, 0, 7); g.fill();
    [.5 * m, w - 2.8 * m].forEach(x => g.strokeRect(x, my - (kh + 1.2) * m, 2.3 * m, (kh + 1.2) * 2 * m)); karSerp(g, w, h, 1.1); }), [fx0 - .5, fz0 - .5, fx1 + .5, fz1 + .5], .02);
  yer(saha(12.5, 8, (g, w, h) => { g.fillStyle = '#d08a6b'; g.fillRect(0, 0, w, h); benek(g, w, h, 5000, ['rgba(120,60,40,.25)', 'rgba(255,220,200,.25)'], .6, 2.2); karSerp(g, w, h, 1.4); }), Y.ALAN.gezi, .02);
  // Çiğnenmiş kar: kar topu alanı ve kardan adam bahçesi (kenarları yumuşak)
  ['kartopu', 'kardan'].forEach(k => { const [a, b, c, d] = Y.ALAN[k];
    yer(tuval(1024, 1024, (g, w, h) => { g.filter = 'blur(26px)'; g.fillStyle = 'rgba(214,226,242,.95)'; g.beginPath(); g.roundRect(60, 60, w - 120, h - 120, 90); g.fill(); g.filter = 'blur(2px)';
      for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(158,182,212,${r(.12, .34)})`; g.beginPath(); g.ellipse(r(90, w - 90), r(90, h - 90), r(6, 11), r(11, 19), r(0, 3), 0, 7); g.fill(); } }), [a - .3, b - .3, c + .3, d + .3], .014, {transparent: true, depthWrite: false}).renderOrder = -2; });
  // Buz pateni pisti
  const [px0, pz0, px1, pz1] = Y.ALAN.paten, pcx = (px0 + px1) / 2, pcz = (pz0 + pz1) / 2, prx = (px1 - px0) / 2, prz = (pz1 - pz0) / 2;
  const buz = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshPhongMaterial({shininess: 160, specular: '#dff1ff', map: tuval(1024, 1024, (g, w) => { const q = g.createRadialGradient(w * .42, w * .38, 40, w / 2, w / 2, w * .52); q.addColorStop(0, '#f1faff'); q.addColorStop(.55, '#c2e5f8'); q.addColorStop(1, '#8fc8e8'); g.fillStyle = q; g.fillRect(0, 0, w, w);
    g.filter = 'blur(18px)'; benek(g, w, w, 30, ['rgba(255,255,255,.35)', 'rgba(120,180,215,.25)'], 20, 100); g.filter = 'none'; g.lineCap = 'round';
    for (let i = 0; i < 170; i++) { g.strokeStyle = `rgba(255,255,255,${r(.2, .75)})`; g.lineWidth = r(.8, 2.4); g.beginPath(); const a = r(0, 6.3), R = r(.3, .92) * w / 2; g.arc(w / 2 + r(-30, 30), w / 2 + r(-30, 30), R, a, a + r(.15, .9)); g.stroke(); } })}));
  buz.rotation.x = -Math.PI / 2; buz.scale.set(prx, prz, 1); buz.position.set(pcx, .03, pcz); buz.receiveShadow = golge; G.add(buz);
  for (let i = 0; i < 84; i++) { const a = i / 84 * Math.PI * 2; if (Math.abs(Math.sin(a) + 1) < .02) continue; karKume(T, pcx + Math.cos(a) * (prx + .12), pcz + Math.sin(a) * (prz + .12), r(.3, .44), r(.16, .28)); }
  // Kızak tepesi
  const tg = new THREE.PlaneGeometry(8.6, 17, 36, 62); tg.rotateX(-Math.PI / 2); tg.translate(-28.9, 0, 28.6); const tp = tg.attributes.position;
  for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), z = tp.getZ(i), h = Y.tepeY(x, z); let y = h - .02; if (h > .05) y += Math.sin(x * 3.1 + z * 1.7) * .02 + r(-.012, .012) - .1 * Math.exp(-(((x + 29.3) / .42) ** 2)) * (z > 24.6 ? 1 : 0); tp.setY(i, y); }
  tg.computeVertexNormals(); const tu = tg.attributes.uv; for (let i = 0; i < tu.count; i++) tu.setXY(i, tp.getX(i) / 5, tp.getZ(i) / 5);
  const tepe = new THREE.Mesh(tg, KARM); tepe.castShadow = tepe.receiveShadow = golge; G.add(tepe);
  for (let i = 0; i < 13; i++) { const z = 25.2 + i * .68, y = Y.tepeY(-27, z); T.kutu(-27.5, y - .12, z - .12, -26.5, y + .05, z + .12, '#a77b50', KAR); }   // yamaçta ahşap basamaklar
  [-27.7, -26.3].forEach(x => { for (let i = 0; i < 5; i++) { const z = 25 + i * 2.1; T.silindir(x, Y.tepeY(x, z) - .1, z, .035, .95, '#8a6240'); } for (let i = 0; i < 4; i++) { const a = 25 + i * 2.1, b = a + 2.1; T.cubuk([x, Y.tepeY(x, a) + .8, a], [x, Y.tepeY(x, b) + .8, b], .025, '#c8553d'); } });

  bolum('okul Ortaokul'); /* Ortaokul cephesi (z = 0) */
  const pencereler = {p: [], u: [], i: []};   // camlar tek ağda; doku: solda ışıklı sınıf, sağda gökyüzü yansıması
  const camLevha = (nok, isik) => { const b = pencereler.p.length / 3; nok.forEach(q => pencereler.p.push(...q)); const u0 = isik ? 0 : .5; pencereler.u.push(u0, 0, u0 + .5, 0, u0 + .5, 1, u0, 1); pencereler.i.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  // Güneye bakan pencere: koyu çerçeve, dikey ve yatay kayıtlar
  function pencereG(x0, y0, x1, y1, z, dik, yat, isik){ P.kutu(x0 - .07, y0 - .07, z - .02, x1 + .07, y1 + .07, z + .05, CERCEVE); const n = dik.length + 1, xs = [x0, ...dik.map(k => x0 + (x1 - x0) * k), x1], ys = [y0, ...yat.map(k => y0 + (y1 - y0) * k), y1];
    for (let a = 0; a < n; a++) for (let b = 0; b < ys.length - 1; b++) camLevha([[xs[a] + .04, ys[b] + .04, z + .06], [xs[a + 1] - .04, ys[b] + .04, z + .06], [xs[a + 1] - .04, ys[b + 1] - .04, z + .06], [xs[a] + .04, ys[b + 1] - .04, z + .06]], isik); }
  // Batıya bakan pencere (yemekhane kanadı, x sabit)
  function pencereB(z0, y0, z1, y1, x, dik, yat, isik){ P.kutu(x - .05, y0 - .07, z0 - .07, x + .02, y1 + .07, z1 + .07, CERCEVE); const zs = [z0, ...dik.map(k => z0 + (z1 - z0) * k), z1], ys = [y0, ...yat.map(k => y0 + (y1 - y0) * k), y1];
    for (let a = 0; a < zs.length - 1; a++) for (let b = 0; b < ys.length - 1; b++) camLevha([[x - .06, ys[b] + .04, zs[a] + .04], [x - .06, ys[b] + .04, zs[a + 1] - .04], [x - .06, ys[b + 1] - .04, zs[a + 1] - .04], [x - .06, ys[b + 1] - .04, zs[a] + .04]], isik); }
  T.kutu(-20.5, 0, -8, -12.6, 7, -1.6, BEJ); T.kutu(-12.6, 0, -8, 33, 7, 0, BEJ);
  for (const [a, b] of [[-19.9, -12.7]]) for (const y of [2, 3.6, 5.2]) T.kutu(a, y, -1.6, b, y + .05, -1.57, '#a88660');
  pencereG(-17.2, .1, -14.9, 2.7, -1.6, [.5], [.42], true); pencereG(-17.2, 3.9, -14.9, 6.2, -1.6, [.5], [.45], false);
  // Giriş bloku: bej sütunlar arasında iki kat cam
  T.kutu(-12.7, 0, -.4, -11, 7, .5, BEJ); T.kutu(-5, 0, -.4, -3.2, 7, .5, BEJ); T.kutu(-11, 6.25, -.4, -5, 7, .5, BEJ);
  const holDoku = tuval(1024, 1024, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#8fb2cc'); q.addColorStop(.3, '#c9b78f'); q.addColorStop(.62, '#e7cc92'); q.addColorStop(1, '#c4ab7e'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2b4c9b'; g.fillRect(0, 610, 215, 414); g.fillStyle = '#3d63b8'; g.fillRect(140, 610, 26, 414); g.fillStyle = '#b98d57'; g.fillRect(830, 640, 194, 384); g.fillStyle = '#f4d98c'; for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(850 + (i % 3) * 62, 690 + j * 100, 13, 0, 7); g.fill(); g.fillRect(847 + (i % 3) * 62, 695 + j * 100, 6, 34); }
    g.fillStyle = 'rgba(120,96,64,.4)'; g.fillRect(215, 560, 615, 12); g.fillStyle = 'rgba(255,250,225,.98)'; for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) { g.beginPath(); g.ellipse(330 + j * 78 + (i - 3) * (j - 2.5) * 8, 300 + i * 42, 5 + i * .8, 3 + i * .4, 0, 0, 7); g.fill(); }
    const y = g.createLinearGradient(0, 860, 0, h); y.addColorStop(0, 'rgba(245,235,210,0)'); y.addColorStop(1, 'rgba(240,232,214,.9)'); g.fillStyle = y; g.fillRect(0, 860, w, 164);
    g.fillStyle = 'rgba(225,238,248,.34)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(430, 0); g.lineTo(120, h); g.lineTo(0, h); g.fill(); g.beginPath(); g.moveTo(620, 0); g.lineTo(760, 0); g.lineTo(470, h); g.lineTo(330, h); g.fill(); });
  const holMat = duzlem(holDoku, 6, 6.2, -8, 3.1, .1, 0, 0, {emissive: '#ffffff', emissiveMap: holDoku, emissiveIntensity: .35}).material;
  [-11, -9, -7, -5].forEach(x => P.kutu(x - .06, 0, .08, x + .06, 6.25, .26, CERCEVE)); [0, 2.72, 3.9, 5.1, 6.2].forEach(y => P.kutu(-11, y - .05, .08, -5, y + .05, .26, CERCEVE)); P.kutu(-8.05, 0, .1, -7.95, 2.7, .3, CERCEVE); [-8.2, -7.8].forEach(x => P.silindir(x, .7, .34, .025, 1.3, '#cbd5e1'));
  duzlem(tuval(1024, 96, (g, w, h) => { g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; sigdir(g, 'FMV ISPARTAKULE IŞIK ORTAOKULU', w - 20, 66); g.fillText('FMV ISPARTAKULE IŞIK ORTAOKULU', w / 2, h / 2 + 4); }), 6.4, .6, -8, 6.63, .52, 0, 0, {transparent: true, alphaTest: .15});
  duzlem(tuval(256, 384, (g) => mesale(g, 128, 175, 1.9, '#f4f6f7', '#3c444e')), .95, 1.42, -11.85, 3.1, .52, 0, 0, {transparent: true, alphaTest: .2});
  duzlem(tuval(256, 128, (g, w, h) => { g.fillStyle = '#f4f6f7'; g.font = `800 92px ${YAZI}`; g.textBaseline = 'middle'; g.fillText('141.', 10, h / 2); g.font = `800 44px ${YAZI}`; g.fillText('YIL', 178, h / 2 + 24); }), 1.25, .62, -4.1, 3.95, .52, 0, 0, {transparent: true, alphaTest: .2});
  duzlem(tuval(256, 256, (g, w) => { g.fillStyle = '#1d6fb8'; g.beginPath(); g.roundRect(0, 0, w, w, 26); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(14, 14, w - 28, w - 28, 18); g.fill(); g.fillStyle = '#334155'; g.textAlign = 'center'; [['İSTANBUL - AVCILAR', 22, 96], ['FMV ÖZEL ISPARTAKULE', 21, 136], ['IŞIK ORTAOKULU', 24, 172]].forEach(([s, b, y]) => { sigdir(g, s, 206, b, 700); g.fillText(s, w / 2, y); }); }), .8, .8, -4.1, 3.05, .53);
  duzlem(tuval(256, 256, (g, w) => { g.fillStyle = '#f29a2e'; g.beginPath(); g.roundRect(0, 0, w, w, 20); g.fill(); g.fillStyle = '#1f2937'; g.textAlign = 'center'; g.font = `800 130px ${YAZI}`; g.fillText('D', w / 2, 132); g.font = `800 62px ${YAZI}`; g.fillText('BLOK', w / 2, 212); }), .8, .8, -4.1, 2.12, .53);
  for (const x of [-12.2, -3.9]) { T.kutu(x - .75, 0, .75, x + .75, .72, 1.45, '#6b4a3e'); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) T.kutu(x + s * .7 - .06, .06 + i * .16, 1.45, x + s * .7 + .06, .15 + i * .16, 1.47, i % 2 ? '#f6c21c' : '#1f2937'); for (let i = 0; i < 9; i++) L.ekle(YAPRAK[i % 4], i % 3 ? '#5f9160' : '#e0cd5a', x - .55 + (i % 5) * .27, .86 + (i % 2) * .14, 1.1 + (i % 3 - 1) * .16, .24, .2, .24, 0, i, 0, KAR_YAPRAK); engelKutu(x - .75, .4, x + .75, 1.45, 1); }
  // Beyaz sütunlu pencere bölmeleri
  for (let i = 0; i < 6; i++) { const x = -3 + i * 6; if (x > 30) break;
    [x + .1, x + 3.1].forEach(a => T.kutu(a, 0, -.1, a + .72, 7, .42, PIL)); pencereG(x + .95, .12, x + 2.98, 2.75, .02, [.5], [.42], i % 2 === 0); pencereG(x + .95, 3.95, x + 2.98, 6.35, .02, [.5], [.45], i % 3 !== 0); T.kutu(x + .82, 2.85, 0, x + 3.1, 3.85, .06, BEJ2);
    [1.6, 3.2, 4.8].forEach(y => T.kutu(x + 3.85, y, 0, x + 6.08, y + .05, .03, '#a88660')); T.silindir(x + 5.2, 0, .14, .07, 7, '#ad8c66'); }
  // Kırmızı ışıklı saat (gerçek saati gösterir)
  const saatC = document.createElement('canvas'); saatC.width = 256; saatC.height = 96; const saatT = new THREE.CanvasTexture(saatC); saatT.colorSpace = THREE.SRGBColorSpace; let saatD = -1;
  canli.push(() => { const d = new Date(), k = d.getHours() * 60 + d.getMinutes(); if (k === saatD) return; saatD = k; const g = saatC.getContext('2d'); g.fillStyle = '#160a0a'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#ff4433'; g.font = '700 74px "Courier New",monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), 128, 52); saatT.needsUpdate = true; });
  P.kutu(4.4, 3.05, .06, 5.6, 3.55, .2, '#1f1414'); duzlem(saatT, 1.1, .41, 5, 3.3, .215, 0, 0, {mat: new THREE.MeshBasicMaterial({map: saatT})});

  bolum('okul Saksılı'); /* Saksılı teras, üst kat, çatı ve tabela */
  const teras = (x0, x1, z0, z1, kenarlar) => { T.kutu(x0, 7, z0, x1, 8.35, z1, GRI); T.kutu(x0 + .05, 6.96, z0 + .05, x1 - .05, 7, z1 - .05, GRI2);
    kenarlar.forEach(([a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), yx = (b[0] - a[0]) / L, yz = (b[1] - a[1]) / L, n = Math.round(L / .82), dik = Math.abs(yz) > .5;
      [8.45, 9.32].forEach(y => P.cubuk([a[0], y, a[1]], [b[0], y, b[1]], .03, CERCEVE)); for (let i = 0; i <= L / .22; i++) P.cubuk([a[0] + yx * i * .22, 8.35, a[1] + yz * i * .22], [a[0] + yx * i * .22, 9.32, a[1] + yz * i * .22], .011, CERCEVE);
      for (let i = 0; i < n; i++) { const t = (i + .5) * L / n, x = a[0] + yx * t, z = a[1] + yz * t, w = dik ? .13 : .27, d = dik ? .27 : .13; T.kutu(x - w, 9.36, z - d, x + w, 9.6, z + d, '#d9e6e0'); T.ekle(KUMELER[i % 3], KAR, x, 9.6, z, w * 1.05, .09, d * 1.1); if (i % 2) T.ekle(YAPRAK[i % 4], '#6d9a5c', x, 9.66, z, .12, .1, .1, 0, i, 0, KAR); }
      T.cubuk([a[0], 8.37, a[1]], [b[0], 8.37, b[1]], .13, KAR);
      for (let i = 0; i < L * 1.5; i++) { const t = r(0, L), h = r(.14, .62); T.ekle(KONI8, '#e6f4fd', a[0] + yx * t + (dik ? -.02 : 0), 7 - h / 2, a[1] + yz * t + (dik ? 0 : .02), .035, h, .035, Math.PI); } }); };
  const KONI8 = new THREE.ConeGeometry(1, 1, 6);
  teras(-31.5, 33, -3, 4.2, [[[-31.4, 4.1], [28, 4.1]]]);
  for (const x of [-20, -12.5, -3.5, 2.4, 8.3, 14.2, 20.1, 26]) { T.kutu(x - .14, 6.35, .3, x + .14, 7, 3.6, GRI2); }
  T.kutu(-28, 8.35, -8, 40, 11.3, -1, MURDUM); for (let x = -25; x < 30; x += 3.4) { P.kutu(x, 8.5, -1, x + 1.5, 10.6, -.95, CERCEVE); camLevha([[x + .08, 8.6, -.93], [x + 1.42, 8.6, -.93], [x + 1.42, 10.5, -.93], [x + .08, 10.5, -.93]], r() < .55); }
  for (let x = -26; x < 32; x += 6.4) P.silindir(x, 8.35, 3.1, .1, 2.95, '#3d4a5c');
  T.kutu(-30, 11.3, -9, 34, 12.05, 3.7, GRI); T.kutu(-28, 12.05, -8, 33, 12.75, 2.2, '#e8e6df'); T.kutu(-30.1, 12.05, -9, 34, 12.2, 3.8, KAR); T.kutu(-28.1, 12.75, -8, 33, 12.98, 2.3, KAR); for (let x = -29.6; x < 28; x += 1.15) karKume(T, x, 3.5, r(.6, .95), r(.18, .32), 12.12);
  const logoIm = new Image(), tabC = document.createElement('canvas'); tabC.width = 2048; tabC.height = 256; const tabT = new THREE.CanvasTexture(tabC); tabT.colorSpace = THREE.SRGBColorSpace; tabT.anisotropy = 8;
  const tabCiz = () => { const g = tabC.getContext('2d'), w = 2048, h = 256; g.clearRect(0, 0, w, h); for (let i = 0; i < 11; i++) { g.fillStyle = '#fbfcfd'; g.fillRect(0, 14 + i * 21, w, 14); g.fillStyle = 'rgba(80,96,120,.35)'; g.fillRect(0, 28 + i * 21, w, 2); }
    g.fillStyle = '#2a4f9e'; g.font = `800 178px ${YAZI}`; g.textBaseline = 'middle'; g.textAlign = 'right'; g.fillText('FMV', 455, 138); g.textAlign = 'left'; sigdir(g, 'IŞIK OKULLARI', 1230, 178); g.fillText('IŞIK OKULLARI', 745, 138);
    g.beginPath(); g.arc(600, 128, 124, 0, 7); g.fillStyle = '#2a4f9e'; g.fill(); if (logoIm.complete && logoIm.naturalWidth) { g.save(); g.beginPath(); g.arc(600, 128, 121, 0, 7); g.clip(); g.drawImage(logoIm, 600 - 126, 2, 252, 252); g.restore(); } tabT.needsUpdate = true; };
  logoIm.onload = tabCiz; logoIm.src = new URL('../../oyunlar/dort_islem_bir_kelime/okul_logo.jpg', import.meta.url).href; tabCiz(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(tabCiz);
  duzlem(tabT, 25, 3.1, -1.5, 14.65, 1.6, 0, 0, {transparent: true, alphaTest: .3, side: THREE.DoubleSide}); for (let x = -13; x < 11; x += 4) P.cubuk([x, 12.8, -.4], [x, 16, 1.45], .06, '#7b8794'); T.kutu(-14, 16.2, 1.45, 11, 16.38, 1.72, KAR);
  
  bolum('okul Yemekhane'); /* Yemekhane kanadı (doğu, batıya bakar) ve saat kulesi */
  T.kutu(32, 0, -2, 46, 3.9, 20, BEJ); T.kutu(32.6, 3.9, -2, 46, 7, 20, '#8d7560'); [1.3, 2.6].forEach(y => T.kutu(31.96, y, 0, 32, y + .05, 20, '#a88660')); T.kutu(31.9, 3.75, -2, 32.7, 4.02, 20.1, BEJ2);
  pencereB(.6, .1, 2.4, 2.7, 32, [.5], [.6], true); pencereB(3.8, .15, 9.6, 2.7, 32, [.166, .333, .5, .666, .833], [.42], true); pencereB(11, .15, 17.4, 2.7, 32, [.166, .333, .5, .666, .833], [.42], true);
  [-.2, 4.9, 10.2, 15.4, 19.7].forEach(z => T.kutu(31.95, 3.9, z - .22, 32.6, 7, z + .22, BEJ)); [4.12, 4.95].forEach(y => P.cubuk([32.1, y, 0], [32.1, y, 19.7], .03, CERCEVE)); for (let z = .3; z < 19.6; z += .24) P.cubuk([32.1, 4.02, z], [32.1, 4.95, z], .011, CERCEVE); for (let z = .8; z < 19.4; z += .8) T.kutu(31.98, 4.98, z - .25, 32.22, 5.16, z + .25, '#6f675f', KAR);
  teras(28, 46, 4.2, 21.6, [[[28.1, 4.2], [28.1, 21.5]], [[28.1, 21.5], [46, 21.5]]]); [2, 9, 16.5].forEach(z => T.kutu(28.6, 6.4, z - .14, 32.4, 7, z + .14, GRI2));
  T.kutu(34, 8.35, -2, 46, 11.3, 19, MURDUM); for (let z = 5; z < 18; z += 3.2) { P.kutu(33.94, 8.6, z, 34, 10.6, z + 1.7, CERCEVE); camLevha([[33.93, 8.7, z + .08], [33.93, 8.7, z + 1.62], [33.93, 10.5, z + 1.62], [33.93, 10.5, z + .08]], true); } [6, 12, 18.6].forEach(z => P.silindir(30, 8.35, z, .1, 2.95, '#3d4a5c'));
  T.kutu(29.2, 11.3, 3.6, 46, 12.05, 21, GRI); T.kutu(29.1, 12.05, 3.6, 46, 12.22, 21.1, KAR); for (let z = 4; z < 21; z += 1.15) karKume(T, 29.5, z, r(.6, .95), r(.18, .32), 12.12);
  T.kutu(31, 0, -11, 37, 21, -5, BEJ2); [31, 36.2].forEach(x => T.kutu(x - .1, 0, -5.1, x + .9, 21.2, -4.88, PIL)); T.kutu(30.7, 21, -11.3, 37.3, 21.7, -4.7, PIL, KAR); T.kutu(32, 13, -5, 36.2, 13.2, -4.85, PIL);
  // Kulenin çatısı: gerçeğindeki gibi lacivert çıtalı piramit; içi dolu, çünkü boş bırakılınca uzaktan karıncalanıyor
  const LACI = '#24356f', TEPE = [34, 27.4, -8], KOSE = [[30.9, 21.7, -4.9], [37.1, 21.7, -4.9], [37.1, 21.7, -11.1], [30.9, 21.7, -11.1]], ara = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  P.ekle(new THREE.ConeGeometry(4.3, 5.5, 4), '#3d57ab', 34, 24.45, -8, 1, 1, 1, 0, Math.PI / 4);
  KOSE.forEach((a, i) => { const b = KOSE[(i + 1) % 4]; P.cubuk(a, TEPE, .15, LACI); for (let k = 0; k < 10; k++) P.cubuk(ara(a, TEPE, k / 10), ara(b, TEPE, k / 10), k ? .09 : .16, LACI);
    [.25, .5, .75].forEach(u => P.cubuk(ara(a, b, u), u < .5 ? ara(a, TEPE, 2 * u) : ara(b, TEPE, 2 - 2 * u), .07, LACI)); });
  const kad = tuval(256, 256, (g, w) => { g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = '#2a3a5c'; g.stroke(); for (let i = 0; i < 12; i++) { g.save(); g.translate(128, 128); g.rotate(i * Math.PI / 6); g.fillStyle = '#2a3a5c'; g.fillRect(-4, -110, 8, i % 3 ? 14 : 26); g.restore(); } [[-52, 11, 300 / 57.3], [-86, 7, 60 / 57.3]].forEach(([L, k, a]) => { g.save(); g.translate(128, 128); g.rotate(a); g.fillStyle = '#1f2937'; g.fillRect(-k / 2, L, k, -L + 12); g.restore(); }); });
  duzlem(kad, 3.6, 3.6, 34, 18, -4.84, 0, 0, {transparent: true, alphaTest: .5}); duzlem(tuval(256, 96, (g, w, h) => { g.fillStyle = '#2a4f9e'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `800 74px ${YAZI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FMV', w / 2, h / 2 + 5); }), 3, 1.12, 34, 14.9, -4.84);

  bolum('okul Batıdaki'); /* Batıdaki dış merdiven */
  T.kutu(-31.8, 0, -3, -30.4, 7, 1.2, BEJ2); T.kutu(-23.4, 0, -3, -22, 7, 1, BEJ2); T.kutu(-31, 3.3, -3, -20.5, 4.4, 1.6, GRI);
  for (let i = 0; i < 11; i++) { T.kutu(-30.4, i * .3, 4.6 - i * .42, -26, (i + 1) * .3, 5.02 - i * .42, '#b8b2aa'); T.kutu(-30.4, (i + 1) * .3, 4.62 - i * .42, -26, (i + 1) * .3 + .05, 4.95 - i * .42, KAR); }
  [-30.5, -25.9].forEach(x => { const s = profil([[0, 0], [.5, 0], [5.1, 3.3], [5.1, 4.1], [0, .75]]), g = new THREE.ExtrudeGeometry(s, {depth: .16, bevelEnabled: false}); T.ekle(g, GRI, x - .08, 0, 5.1, 1, 1, 1, 0, Math.PI / 2); for (let i = 0; i < 16; i++) { const z = 5 - i * .3, y = .75 + i * .215; P.cubuk([x, y, z], [x, y + .75, z], .014, CERCEVE); } P.cubuk([x, 1.5, 5], [x, 4.75, .4], .03, CERCEVE); });
  engelKutu(-31.8, 0, -25.6, 5.3, 4);

  bolum('okul Potalar'); /* Potalar: beyaz tekerlekli, gövdesi mavi ve siyah minderli */
  const pota = (x, z, minder) => { T.kutu(x - .1, .12, z - .75, x + 1.2, .5, z + .75, '#f3f5f6', KAR); T.kutu(x - .12, .4, z - .76, x - .08, .5, z + .76, '#f6c21c'); T.kutu(x - .22, .5, z - .55, x - .02, 1.9, z + .55, minder); [-.6, .6].forEach(d => { P.cubuk([x + 1.1, .4, z + d], [x + .2, 3.1, z + d * .7], .05, '#f3f5f6'); P.cubuk([x, .4, z + d], [x + .1, 3, z + d * .7], .05, '#f3f5f6'); P.cubuk([x + .15, 3.05, z + d * .7], [x - 1.05, 3.35, z + d * .5], .05, '#f3f5f6'); P.cubuk([x + .15, 2.4, z + d * .7], [x - 1.05, 2.85, z + d * .5], .04, '#f3f5f6'); [.1, 1.05].forEach(t => T.ekle(SIL, '#1f2937', x + t, .1, z + d, .1, .08, .1, Math.PI / 2)); });
    P.kutu(x - 1.12, 2.7, z - .92, x - 1.08, 2.76, z + .92, '#fff'); P.kutu(x - 1.12, 3.74, z - .92, x - 1.08, 3.8, z + .92, '#fff'); [-.92, .86].forEach(d => P.kutu(x - 1.12, 2.7, z + d, x - 1.08, 3.8, z + d + .06, '#fff')); T.kutu(x - 1.16, 3.8, z - .94, x - 1.02, 3.9, z + .94, KAR);
    const c = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.05), new THREE.MeshLambertMaterial({map: tuval(256, 150, (g, w, h) => { g.fillStyle = 'rgba(225,240,250,.45)'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 9; g.strokeRect(86, 60, 84, 66); }), transparent: true, side: THREE.DoubleSide, depthWrite: false})); c.position.set(x - 1.1, 3.24, z); c.rotation.y = -Math.PI / 2; G.add(c);
    P.ekle(new THREE.TorusGeometry(.24, .022, 8, 24), '#f05a28', x - 1.4, 3.02, z, 1, 1, 1, Math.PI / 2); const file = new THREE.Mesh(new THREE.CylinderGeometry(.24, .15, .42, 14, 3, true), new THREE.MeshBasicMaterial({color: '#fff', wireframe: true, transparent: true, opacity: .8})); file.position.set(x - 1.4, 2.8, z); G.add(file); engelKutu(x - .2, z - .75, x + 1.2, z + .75, 3); };
  const potaZ = bz0 + .45 * (bz1 - bz0); pota(bx1 - .9, potaZ, '#2449a8'); pota(bx1 - .9, bz1 - 1.6, '#23272e');
  bolum('okul Voleybol'); /* Voleybol filesi */
  const vx = (vx0 + vx1) / 2; [vz0 + .2, vz1 - .2].forEach(z => { P.silindir(vx, 0, z, .06, 2.2, '#e2e8f0'); T.silindir(vx, 0, z, .16, .7, '#2449a8'); }); P.kutu(vx - .02, 1.98, vz0 + .2, vx + .02, 2.06, vz1 - .2, '#ffffff'); T.kutu(vx - .05, 2.06, vz0 + .3, vx + .05, 2.12, vz1 - .3, KAR);
  const agT = (rx, ry) => tuval(64, 64, (g, w) => { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 5; g.strokeRect(0, 0, w, w); }, {tekrar: [rx, ry]});
  duzlem(agT(46, 6), vz1 - vz0 - .4, .95, vx, 1.52, (vz0 + vz1) / 2, Math.PI / 2, 0, {transparent: true, side: THREE.DoubleSide, depthWrite: false}); engelKutu(vx - .08, vz0, vx + .08, vz1, 1);
  bolum('okul Kaleler'); /* Kaleler */
  const kh = (fz1 - fz0) * .1625, fmz = (fz0 + fz1) / 2; [[fx0, -1], [fx1, 1]].forEach(([x, s]) => { const d = x + s * .95; [-kh, kh].forEach(k => { P.silindir(x, 0, fmz + k, .055, 1.75, '#fff'); P.cubuk([x, 1.72, fmz + k], [d, .05, fmz + k], .03, '#e2e8f0'); }); P.cubuk([x, 1.75, fmz - kh], [x, 1.75, fmz + kh], .055, '#fff'); T.cubuk([x, 1.81, fmz - kh], [x, 1.81, fmz + kh], .05, KAR); P.cubuk([d, .04, fmz - kh], [d, .04, fmz + kh], .03, '#e2e8f0');
    const n = duzlem(agT(16, 9), kh * 2, 1.95, x + s * .47, .88, fmz, 0, 0, {transparent: true, side: THREE.DoubleSide, depthWrite: false}); n.rotation.set(0, s * Math.PI / 2, 0); n.rotateX(-.5 * 1); engelKutu(Math.min(x, d), fmz - kh, Math.max(x, d), fmz + kh, 1); });
  bolum('okul Park'); /* Park: salıncak iskeleti, kaydırak (hareketli parçalar bahce3b.js'te) */
  const S = Y.PARK.sal, sx0 = S.x[0] - 1.05, sx1 = S.x[1] + 1.05; [sx0, sx1].forEach(x => { [-1, 1].forEach(d => { T.cubuk([x, S.ust + .05, S.z], [x, 0, S.z + d * 1.05], .06, '#d63b3b'); engelDaire(x, S.z + d * 1.05, .15, 1); }); }); T.cubuk([sx0 - .1, S.ust + .06, S.z], [sx1 + .1, S.ust + .06, S.z], .07, '#2563eb'); T.cubuk([sx0, S.ust + .14, S.z], [sx1, S.ust + .14, S.z], .055, KAR);
  const K = Y.PARK.kay, kz = K.dip[1]; T.kutu(K.tepe[0] - .1, K.yuk - .1, kz - .5, K.tepe[0] + .85, K.yuk, kz + .5, '#2563eb'); [[-.05, -.45], [-.05, .45], [.8, -.45], [.8, .45]].forEach(([a, b]) => T.silindir(K.tepe[0] + a, 0, kz + b, .05, 2.75, '#facc15')); T.ekle(new THREE.ConeGeometry(.95, .7, 4), '#d63b3b', K.tepe[0] + .37, 3.05, kz, 1, 1, 1, 0, Math.PI / 4, 0, KAR);
  [-.36, .36].forEach(d => P.cubuk([K.dip[0] - .1, 0, kz + d], [K.tepe[0] - .05, K.yuk + .1, kz + d], .035, '#e2e8f0')); for (let i = 1; i < 7; i++) { const t = i / 7; P.cubuk([K.dip[0] - .1 + t * (K.tepe[0] - K.dip[0] + .05), t * K.yuk, kz - .36], [K.dip[0] - .1 + t * (K.tepe[0] - K.dip[0] + .05), t * K.yuk, kz + .36], .028, '#94a3b8'); }
  { const sh = [], n = 14; for (let i = 0; i <= n; i++) { const t = i / n; sh.push([K.tepe[0] + .8 + t * (K.son[0] - K.tepe[0] - .8), kaydirakY(t)]); } for (let i = 0; i < n; i++) { const [a, ya] = sh[i], [b, yb] = sh[i + 1], L = Math.hypot(b - a, yb - ya), e = Math.atan2(yb - ya, b - a); P.ekle(KUTU, '#f59e0b', (a + b) / 2, (ya + yb) / 2 - .03, kz, L + .03, .05, .78, 0, 0, e); [-.4, .4].forEach(d => P.ekle(KUTU, '#ea7a0b', (a + b) / 2, (ya + yb) / 2 + .1, kz + d, L + .03, .26, .05, 0, 0, e)); } }
  engelKutu(K.dip[0] + .1, kz - .5, K.son[0] - .3, kz + .5, 2); T.ekle(new THREE.ConeGeometry(.3, .62, 4), '#475569', Y.PARK.tah.x, .3, Y.PARK.tah.z, 1, 1, 1, 0, Math.PI / 4); engelKutu(Y.PARK.tah.x - 1.9, Y.PARK.tah.z - .22, Y.PARK.tah.x + 1.9, Y.PARK.tah.z + .22, 1);
  bolum('okul Kar'); /* Kar topu duvarları */
  const [kx0, kz0, kx1, kz1] = Y.ALAN.kartopu; [[.35, .16], [.75, -.16]].forEach(([k, d]) => { const z = kz0 + k * (kz1 - kz0) + d; for (let x = kx0 + 1; x < kx1 - .9; x += .62) for (let s = 0; s < 2; s++) T.ekle(KUTU, s ? '#f4f9ff' : '#e4eef9', x + s * .3 + r(-.02, .02), .2 + s * .36, z, .58, .34, .38, 0, r(-.06, .06)); for (let x = kx0 + .8; x < kx1 - .8; x += .7) karKume(T, x, z, r(.28, .4), r(.1, .18), .72); engelKutu(kx0 + .7, z - .2, kx1 - .7, z + .2, .8); });
  [[kx0 + .9, kz0 + 1.2], [kx1 - .9, kz0 + 1.2], [kx0 + .9, kz1 - .9], [kx1 - .9, kz1 - .9], [Y.ALAN.kardan[2] - .9, Y.ALAN.kardan[1] + 1]].forEach(([x, z]) => { [[0, 0], [.27, .05], [-.25, .08], [.05, .27], [0, -.26]].forEach(([a, b]) => T.ekle(KUMELER[0], '#fff', x + a, .13, z + b, .14, .14, .14)); [[.1, .1], [-.1, .02], [.05, -.12]].forEach(([a, b]) => T.ekle(KUMELER[1], '#fff', x + a, .34, z + b, .14, .14, .14)); });

  bolum('okul Kantin'); /* Kantin kulübesi: ahşap, çizgili tente, karlı çatı */
  const [cx0, cz0, cx1, cz1] = Y.KANTIN, ccx = (cx0 + cx1) / 2, CK = .72;   // CK: çatı payı (iki tahta sırası); kantincinin adı tentenin altına sığsın
  for (let i = 0; i < 9; i++) { const y = i * .36; T.kutu(cx0, y, cz0, cx1, y + .34, cz0 + .12, i % 2 ? '#b57b47' : '#c08650'); [cx0, cx1 - .12].forEach(x => T.kutu(x, y, cz0, x + .12, y + .34, cz1, i % 2 ? '#b57b47' : '#c08650')); if (y < 1) T.kutu(cx0, y, cz1 - .12, cx1, y + .34, cz1, i % 2 ? '#b57b47' : '#c08650'); }
  [cx0, cx1 - .16].forEach(x => T.kutu(x, 0, cz1 - .16, x + .16, 2.55 + CK, cz1 + .02, '#8a5a30')); T.kutu(cx0 - .1, 1.06, cz1 - .35, cx1 + .1, 1.16, cz1 + .28, '#f0dcb8'); T.kutu(cx0 + .1, .05, cz0 + .14, cx1 - .1, 2.5 + CK, cz0 + .2, '#5b3d22'); [1.5, 1.95].forEach(y => T.kutu(cx0 + .3, y, cz0 + .2, cx1 - .3, y + .05, cz0 + .55, '#d8a86c'));
  const URUN = ['#f472b6', '#facc15', '#60a5fa', '#34d399', '#fb923c', '#a78bfa', '#ef4444']; for (let i = 0; i < 13; i++) [1.55, 2].forEach((y, k) => T.kutu(cx0 + .4 + i * .27, y, cz0 + .26, cx0 + .58 + i * .27, y + .2 + ((i * 7 + k) % 3) * .05, cz0 + .42, URUN[(i + k * 3) % 7])); for (let i = 0; i < 7; i++) { T.ekle(SIL, URUN[i], cx0 + .5 + i * .53, 1.25, cz1 - .02, .09, .18, .09); T.ekle(KUMELER[0], '#fff8ec', cx0 + .5 + i * .53, 1.37, cz1 - .02, .09, .06, .09); }
  for (let i = 0; i < 10; i++) { const w = (cx1 - cx0 + .5) / 10, x = cx0 - .25 + i * w; T.ekle(KUTU, i % 2 ? '#ffffff' : '#e23b3b', x + w / 2, 2.5 + CK, cz1 + .4, w, .05, 1.05, .42); T.ekle(SIL, i % 2 ? '#ffffff' : '#e23b3b', x + w / 2, 2.26 + CK, cz1 + .89, w / 2, .03, .16, Math.PI / 2); } T.kutu(cx0 - .3, 2.52 + CK, cz0 - .25, cx1 + .3, 2.68 + CK, cz1 + .05, '#8a5a30'); for (let x = cx0; x < cx1 + .2; x += .55) for (let z = cz0; z < cz1; z += .6) karKume(T, x, z, r(.45, .6), r(.2, .3), 2.68 + CK);
  const kT = tuval(512, 128, (g, w, h) => { g.fillStyle = '#1e3a8a'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 26); g.fill(); g.strokeStyle = '#fde68a'; g.lineWidth = 7; g.stroke(); g.fillStyle = '#ffe9a8'; g.shadowColor = '#fbbf24'; g.shadowBlur = 18; g.font = `800 84px ${YAZI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KANTİN', w / 2, h / 2 + 6); }); T.kutu(ccx - 1.5, 2.75 + CK, cz1 - .1, ccx + 1.5, 3.5 + CK, cz1 + .02, '#1e3a8a'); const kanMat = duzlem(kT, 3, .75, ccx, 3.12 + CK, cz1 + .04, 0, 0, {emissive: '#ffffff', emissiveMap: kT, emissiveIntensity: .45}).material; for (let x = ccx - 1.4; x < ccx + 1.5; x += .4) karKume(T, x, cz1 - .04, .3, .12, 3.5 + CK);
  engelKutu(cx0 - .1, cz0 - .1, cx1 + .1, cz1 + .3, 3 + CK);
  /* Jeton Bankası: ayaklı bankamatik, parlak ekran ve tabela */
  const [ba, bz] = Y.BANKA, bT = tuval(256, 192, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#38bdf8'); q.addColorStop(1, '#0c4a6e'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#fbbf24'; g.strokeStyle = '#b45309'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, 74, 44, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = `800 30px ${YAZI}`; g.textAlign = 'center'; g.fillText('Jeton gönder', w / 2, 164); });
  const bS = tuval(512, 112, (g, w, h) => { g.fillStyle = '#1e3a8a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fde68a'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#ffe9a8'; g.font = `800 56px ${YAZI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('JETON BANKASI', w / 2, h / 2 + 4); });
  T.kutu(ba - .5, 0, bz - .3, ba + .5, 1.02, bz + .3, '#1d4ed8'); T.kutu(ba - .5, 1.02, bz - .3, ba + .5, 2.05, bz + .12, '#2563eb'); T.kutu(ba - .44, 1.0, bz + .12, ba + .44, 1.1, bz + .42, '#cbd5e1'); T.kutu(ba - .4, 1.2, bz + .1, ba + .4, 1.86, bz + .15, '#0f172a');
  for (let i = 0; i < 12; i++) T.kutu(ba - .34 + (i % 3) * .13, 1.1, bz + .16 + Math.floor(i / 3) * .06, ba - .24 + (i % 3) * .13, 1.12, bz + .2 + Math.floor(i / 3) * .06, i === 9 ? '#e11d48' : i === 11 ? '#16a34a' : '#f8fafc');
  T.kutu(ba + .12, 1.1, bz + .2, ba + .36, 1.13, bz + .24, '#0f172a'); T.kutu(ba - .3, .62, bz + .3, ba + .3, .72, bz + .32, '#0f172a'); T.kutu(ba - .5, .2, bz + .3, ba + .5, .28, bz + .31, '#facc15');
  T.kutu(ba - .95, 2.08, bz - .26, ba + .95, 2.52, bz + .2, '#1e3a8a'); for (let x = ba - .8; x < ba + .9; x += .4) karKume(T, x, bz - .03, .32, .14, 2.52); [ba - .4, ba + .4].forEach(x => T.kutu(x - .04, 2.05, bz - .1, x + .04, 2.1, bz, '#8a5a30'));
  const isikli = (doku, w, h, y, z) => duzlem(doku, w, h, ba, y, z, 0, 0, {emissive: '#ffffff', emissiveMap: doku, emissiveIntensity: .6}); isikli(bT, .74, .58, 1.53, bz + .16); isikli(bS, 1.84, .4, 2.3, bz + .21); engelKutu(ba - .55, bz - .35, ba + .55, bz + .45, 2.5);

  bolum('okul Çevre'); /* Çevre: banklar, adalar, lambalar, yol, çit, bayrak direkleri, güvenlik, araçlar */
  const bank = (x, z, ry = 0, kar = true) => { const B = new Toplu(); [-.85, .85].forEach(a => { B.kutu(a - .03, 0, -.25, a + .03, .42, -.19, '#22282f'); B.kutu(a - .03, 0, .19, a + .03, .62, .25, '#22282f'); B.kutu(a - .03, .38, -.27, a + .03, .44, .28, '#22282f'); B.kutu(a - .03, .4, -.3, a + .03, .95, -.24, '#22282f'); B.kutu(a - .03, .6, -.28, a + .03, .65, .26, '#22282f'); }); for (let i = 0; i < 4; i++) B.kutu(-.95, .44, -.2 + i * .12, .95, .47, -.11 + i * .12, '#4a5259'); for (let i = 0; i < 3; i++) B.kutu(-.95, .58 + i * .13, -.3, .95, .67 + i * .13, -.27, '#4a5259'); if (kar) { B.ekle(KUMELER[0], KAR, .1, .48, .02, .8, .07, .2); B.ekle(KUMELER[1], KAR, -.3, .97, -.28, .6, .05, .06); }
    T.matris(B.geometri(), '#ffffff', new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1))); if (Math.abs(Math.sin(ry)) < .5) engelKutu(x - .95, z - .32, x + .95, z + .3, 1); else engelKutu(x - .32, z - .95, x + .32, z + .95, 1); };
  bank(1.9, .75, 0, false); bank(7.9, .75, 0, false); bank(16.6, .75, 0, false); bank(31.2, 3, -Math.PI / 2, false);
  const lambalar = []; const lamba = (x, z, yon = 1) => { lambalar.push([x + yon * .75, z]); P.silindir(x, 0, z, .07, 4.6, DIREK); P.kutu(x - .1, 4.55, z - .08, x + yon * 1.15, 4.66, z + .08, DIREK); T.kutu(x - .1, 4.66, z - .09, x + yon * 1.15, 4.76, z + .09, KAR); P.kutu(x + yon * .4, 4.5, z - .07, x + yon * 1.1, 4.55, z + .07, '#fff3c4'); engelDaire(x, z, .16, 4);
    T.ekle(new THREE.TorusGeometry(.27, .085, 8, 18), '#2f7a45', x, 3.1, z + .1, 1, 1, 1, 0, 0, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; T.ekle(KUMELER[1], i % 2 ? '#f6c21c' : '#d92d2d', x + Math.cos(a) * .27, 3.1 + Math.sin(a) * .27, z + .19, .045, .045, .045); } T.ekle(KUTU, '#d92d2d', x, 2.8, z + .19, .2, .1, .04); };
  Y.ADA.forEach(([a, b, c, d], i) => { T.kutu(a, 0, b, c, .2, b + .22, '#eef1f2', KAR); T.kutu(a, 0, d - .22, c, .2, d, '#eef1f2', KAR); T.kutu(a, 0, b, a + .22, .2, d, '#eef1f2', KAR); T.kutu(c - .22, 0, b, c, .2, d, '#eef1f2', KAR); T.kutu(a + .2, 0, b + .2, c - .2, .14, d - .2, '#6a5646'); for (let k = 0; k < 30; k++) karKume(T, r(a + .5, c - .5), r(b + .5, d - .5), r(.4, .9), r(.1, .22), .12);
    manolya(T, L, (a + c) / 2 + .4, (b + d) / 2 + .5, 5.2); bank((a + c) / 2 - 1.1, b + .5, Math.PI); bank((a + c) / 2 + 1.1, b + .5, Math.PI); L.ekle(YAPRAK[i], '#5f9160', a + .9, .5, b + .8, .42, .42, .42, 0, 0, 0, KAR_YAPRAK); L.ekle(YAPRAK[i + 1], '#a56a50', c - .9, .4, b + .9, .4, .32, .4, 0, 1, 0, KAR_YAPRAK); lamba(a + .6, d - .8); engelKutu(a, b, c, d, .5); });
  lamba(-11.4, 19.2); lamba(3.4, 19.4); lamba(18, 20, 1);
  // Duba dizisi ve yol
  const duba = (x, z) => { T.kutu(x - .16, 0, z - .16, x + .16, .06, z + .16, '#23272e'); for (let i = 0; i < 6; i++) T.silindir(x, .06 + i * .16, z, .05, .16, i % 2 ? '#fff' : '#e4483a'); T.ekle(KUMELER[0], KAR, x, 1.02, z, .07, .05, .07); };
  [-1.4, 0, 3, 13.4, 16.6, 20, 23.4, 27, 30.4].forEach(x => duba(x, 40.2)); 
  yer(ASFALT, [-60, 40.8, 70, 47.2], .008).geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = v * (i % 2 ? 1.6 : 32); }); ASFALT.needsUpdate = true;
  for (let x = -20; x < 60; x += 2.2) T.kutu(x, 0, 47.2, x + 1.1, .16, 47.55, '#f2c230', KAR), T.kutu(x + 1.1, 0, 47.2, x + 2.2, .16, 47.55, '#f7f7f4', KAR); for (let x = -58; x < 66; x += 1.5) { karKume(T, x, 47.9, r(.6, 1), r(.25, .5)); if (x < -25 || x > -20) karKume(T, x, 40.55, r(.4, .8), r(.12, .26)); }
  const citle = (x0, x1, z, h, y = 0) => { const L = x1 - x0, g = new THREE.BoxGeometry(L, h, 1.5, Math.ceil(L / .5), Math.ceil(h / .5), 3), p = g.attributes.position, m = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(2)).join(); if (!m.has(k)) m.set(k, [r(-.12, .12), r(-.12, .12), r(-.14, .14)]); const o = m.get(k); p.setXYZ(i, p.getX(i) + o[0], p.getY(i) + o[1], p.getZ(i) + o[2]); } g.computeVertexNormals(); return g; };
  T.kutu(-19, 0, 48.2, 62, .85, 48.5, '#cfae88', KAR); L.ekle(citle(0, 82, 0, 3.4), '#6d9a66', 22, 1.9, 49.6, 1, 1, 1, 0, 0, 0, KAR_YAPRAK); for (let x = -18; x < 62; x += 2.6) { P.silindir(x, .8, 48.35, .04, 1.7, '#2b3238'); } [1.3, 2.4].forEach(y => P.cubuk([-19, y, 48.35], [62, y, 48.35], .025, '#2b3238')); for (let x = -18; x < 62; x += 1.3) karKume(T, x, 49.6, r(.7, 1.05), r(.2, .36), 3.55);
  for (let i = 0; i < 26; i++) { const x = -46 + i * 4.6 + r(-1.5, 1.5), z = r(54, 66); i % 3 ? cam(T, x, z, r(5, 9), ['#2f6444', '#38704c', '#2a5a40'][i % 3]) : ciplak(T, x, z, r(7, 10)); }
  [[-15, 58], [8, 56], [30, 58], [50, 56]].forEach(([x, z]) => { P.silindir(x, 0, z, .1, 10, '#707a86'); P.kutu(x - .6, 9.9, z - .1, x + .6, 10, z + .1, '#707a86'); });
  // Güneybatı: okul kapısı ve güvenlik kulübesi
  P.cubuk([-30.6, .95, 44], [-20.6, .95, 44], .05, '#ffffff'); for (let i = 0; i < 8; i++) P.kutu(-30 + i * 1.25, .89, 43.94, -29.4 + i * 1.25, 1.01, 44.06, '#e4483a'); T.kutu(-20.7, 0, 43.7, -20.2, 1.15, 44.3, '#4b5563', KAR); for (let x = -31; x < -19.6; x += .28) P.cubuk([x, .1, 48.2], [x, 1.7, 48.2], .018, '#2b3238'); [.2, 1.7].forEach(y => P.cubuk([-31, y, 48.2], [-19.6, y, 48.2], .035, '#2b3238'));
  T.kutu(-36, 0, 40.6, -33.6, 2.7, 43.4, '#f4f6f7'); T.kutu(-36.2, 2.7, 40.4, -33.4, 2.85, 43.6, '#dfe4e7', KAR); pencereB(41, 1, 42.4, 2, -33.6 + .02, [.5], [], true); camLevha([[-33.58, 1, 42.4], [-33.58, 1, 41], [-33.58, 2, 41], [-33.58, 2, 42.4]], true);
  T.ekle(new THREE.CylinderGeometry(2.6, 2.6, 4.4, 18, 1, true, -.62, 1.24), '#e8ecee', -35.6, 0, 37.8, 1, 1, 1, Math.PI / 2, 0, Math.PI); [[-34.6, 36], [-34.6, 39.6]].forEach(([x, z]) => P.silindir(x, 0, z, .05, 2.4, '#eef1f2')); T.kutu(-37, 2.45, 35.7, -34.2, 2.55, 39.9, '#eef1f2', KAR); bank(-36, 37, Math.PI / 2); bank(-36, 38.9, Math.PI / 2);
  // Batı kenarı: sarı yapraklı alçak çalılar, bayrak direkleri, anıt, arkada araçlar ve servili çit
  T.kutu(-32.6, 0, 6.5, -32.3, .2, 20.4, '#eef1f2', KAR); T.kutu(-34.6, 0, 6.5, -34.3, .2, 20.4, '#eef1f2', KAR); T.kutu(-34.4, 0, 6.5, -32.4, .12, 20.4, '#6a5646', KAR); for (let z = 6.9; z < 20.3; z += .52) L.ekle(YAPRAK[(z * 4 | 0) % 4], r() < .6 ? '#e6d25c' : '#86ad63', -32.95 + r(-.1, .1), .34, z, .34, .3, .34, 0, z, 0, KAR_YAPRAK);
  [15.2, 17.4, 19.6].forEach(z => { P.silindir(-33.7, 0, z, .07, 11.5, '#6d7884'); P.ekle(KUMELER[0], '#f2c230', -33.7, 11.6, z, .12, .12, .12); });
  T.kutu(-34.6, .1, 10.2, -33.6, 1.85, 12, '#23262b'); const kitabe = tuval(512, 256, (g, w, h) => { g.fillStyle = '#e9ecef'; g.beginPath(); g.roundRect(0, 0, w, h, 30); g.fill(); g.fillStyle = '#1f2937'; g.textAlign = 'center'; g.font = 'italic 700 33px Georgia,serif'; ['“Cumhuriyeti biz kurduk,', 'onu yükseltecek ve', 'yaşatacak olan sizlersiniz.”'].forEach((s, i) => g.fillText(s, w / 2, 66 + i * 48)); g.font = 'italic 700 32px Georgia,serif'; g.fillText('K. Atatürk', w - 130, 222); }); duzlem(kitabe, 1.3, .65, -33.58, 1.15, 11.1, Math.PI / 2);
  P.kutu(-34.42, 1.85, 10.78, -33.78, 1.93, 11.42, '#15181c'); T.kutu(-34.44, 1.93, 10.83, -34.36, 2.78, 11.37, '#8d9399'); const bust = bustKur(); bust.grup.position.set(-34.08, 1.93, 11.1); bust.grup.rotation.y = Math.PI / 2; bust.grup.scale.setScalar(1.75); G.add(bust.grup);   // Atatürk büstü
  arac(T, -38.4, 12.2, Math.PI / 2 + .02, '#f0a92e'); arac(T, -38.4, 18.4, Math.PI / 2, '#f5cf2b'); arac(T, 25, 44, Math.PI, '#f7f8f9', true);
  { const g = citle(0, 58, 0, 3.8); L.ekle(g, '#66925f', -43, 1.9, 22, 1, 1, 1, 0, Math.PI / 2, 0, KAR_YAPRAK); for (let z = -5; z < 50; z += 1.4) karKume(T, -43, z, r(.7, 1), r(.2, .34), 3.75); for (let z = -4; z < 50; z += 2.7) servi(L, -45.4, z, 3, r(2.6, 3.6), r(.8, 1.05)); [[2, 9], [14, 10], [27, 9], [39, 10]].forEach(([z, h]) => ciplak(T, -47.5, z, h, '#75604f', 2)); }
  for (let z = -6; z < 48; z += 1.6) karKume(T, -41.4, z, r(.5, .9), r(.2, .4));
  // Uzaktaki apartmanlar (kuzeybatı) ve doğu
  const apt = tuval(256, 512, (g, w, h) => { g.fillStyle = '#d9cbb8'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) { g.fillStyle = '#cf9a5e'; g.fillRect(0, y * 32 + 26, w, 6); g.fillStyle = '#fff'; g.fillRect(0, y * 32 + 24, w, 2.5); for (let x = 0; x < 8; x++) { g.fillStyle = r() < .3 ? '#f3dca0' : '#8fa3b5'; g.fillRect(x * 32 + 6, y * 32 + 6, 20, 15); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x * 32 + 15, y * 32 + 6, 2, 15); } } });
  const apM = new THREE.MeshLambertMaterial({map: apt}); [[-52, -26, 20, 46, 16], [-30, -44, 18, 52, 16], [-64, 2, 14, 38, 24]].forEach(([x, z, w, h, d]) => { const m = new THREE.Mesh(KUTU, apM); m.scale.set(w, h, d); m.position.set(x, h / 2, z); G.add(m); T.kutu(x - w / 2 - .3, h, z - d / 2 - .3, x + w / 2 + .3, h + .7, z + d / 2 + .3, KAR); });
  for (let i = 0; i < 12; i++) cam(T, 52 + r(0, 14), 2 + i * 4 + r(-1, 1), r(5, 9), '#38704c'); for (let i = 0; i < 10; i++) ciplak(T, r(49, 53), 24 + i * 2.6, r(5, 7));
  // Küreklenmiş yolların ve sahaların kenarındaki kar öbekleri
  const kenar = (x0, z0, x1, z1, a = .26, b = .46) => { const L = Math.hypot(x1 - x0, z1 - z0); for (let i = 0; i < L / .5; i++) { const t = r(); karKume(T, x0 + (x1 - x0) * t + r(-.12, .12), z0 + (z1 - z0) * t + r(-.12, .12), r(a, b), r(.08, .2)); } };
  [[-24.6, 5.5, -11.2, 5.5], [-4.8, 5.6, 10, 5.6], [-11.2, 5.5, -11.2, 8.2], [-4.8, 5.6, -4.8, 11.6], [bx0 - .7, bz0, bx0 - .7, bz1], [bx0, bz1 + .7, bx1, bz1 + .7], [vx0, vz0 - .3, vx1, vz0 - .3], [vx0 - .3, vz0, vx0 - .3, vz1], [vx0, vz1 + .3, vx1, vz1 + .3], [fx0, fz0 - .7, fx1, fz0 - .7], [fx0, fz1 + .7, fx1, fz1 + .7], [fx1 + .8, fz0, fx1 + .8, fmz - kh - .3], [fx1 + .8, fmz + kh + .3, fx1 + .8, fz1], [19, 30.5, 31.5, 30.5], [18.8, 30.8, 18.8, 38.8], [3, 20.6, 3, 21.8], [-24, 34.9, -10, 34.9], [11.6, 34.9, 18, 34.9]].forEach(k => kenar(...k));
  Y.HAZINE.forEach(([x, z]) => { karKume(T, x - .4, z - .5, .75, .42); karKume(T, x + .45, z - .55, .6, .32); karKume(T, x, z - .8, .8, .5); });
  // Yön tabelaları: her etkinliğin girişinde
  const tabela = (x, z, ikon, yazi, ry = 0) => { T.silindir(x, 0, z, .055, 1.75, '#8a5a30'); const d = tuval(384, 128, (g, w, h) => { g.fillStyle = '#b07a45'; g.beginPath(); g.roundRect(2, 2, w - 4, h - 4, 18); g.fill(); g.strokeStyle = '#7c4f28'; g.lineWidth = 7; g.stroke(); g.fillStyle = '#fff8e7'; g.textBaseline = 'middle'; g.font = `62px "Segoe UI Emoji",${YAZI}`; g.fillText(ikon, 18, h / 2 + 4); sigdir(g, yazi, w - 122, 52); g.fillText(yazi, 104, h / 2 + 5); });
    [0, Math.PI].forEach(a => duzlem(d, 1.35, .45, x + Math.sin(ry + a) * .075, 1.62, z + Math.cos(ry + a) * .075, ry + a)); const m = new THREE.Matrix4().compose(new THREE.Vector3(x, 1.62, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1.36, .46, .11)); T.matris(KUTU, '#9a6737', m); karKume(T, x, z, .5, .1, 1.86); engelDaire(x, z, .12, 1); };
  tabela(-12.4, 18.1, '❄️', 'KAR TOPU'); tabela(-6.2, 20.2, '⚽', 'FUTBOL'); tabela(5.6, 18, '⛄', 'KARDAN ADAM'); tabela(4.2, 21.4, '⛸️', 'BUZ PATENİ'); tabela(17.9, 18.2, '🏀', 'BASKETBOL'); tabela(18.9, 21.6, '🏐', 'VOLEYBOL'); tabela(18.4, 33.4, '🛝', 'PARK', -Math.PI / 2); tabela(-24.7, 35.4, '🛷', 'KIZAK', Math.PI / 2 * .4);

  bolum('okul Işıklar'); /* Işıklar: çatı ve teras zincirleri, pist direkleri, kantin, kemer */
  const isik = [], RENK = ['#ff5a4d', '#ffd23f', '#4ade80', '#5aa9ff', '#ff8ad1'];
  const zincir = (a, b, sark, grup, ara = .55, tek) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(3, Math.round(L / ara)); let o = a; for (let i = 0; i <= n; i++) { const t = i / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sark * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; if (i) grup.tel.cubuk(o, p, .009, '#27303a'); o = p; grup.isik.push([p[0], p[1] - .05, p[2], tek || RENK[isik.length++ % 5], i % 4]); } };
  const hep = {tel: new Toplu(), isik: []}, ybG = {tel: new Toplu(), isik: []}, kemG = {tel: new Toplu(), isik: []};
  for (let x = -31; x < 27; x += 5.8) zincir([x, 8.05, 4.28], [x + 5.8, 8.05, 4.28], .55, ybG); for (let z = 4.4; z < 21; z += 5.6) zincir([27.96, 8.05, z], [27.96, 8.05, z + 5.6], .5, ybG); for (let x = -29.8; x < 28; x += 7.2) zincir([x, 11.6, 3.78], [x + 7.2, 11.6, 3.78], .6, ybG);
  { const n = 8, d = Array.from({length: n}, (_, i) => { const a = (i + .5) / n * Math.PI * 2; return [pcx + Math.cos(a) * (prx + .55), 3.1, pcz + Math.sin(a) * (prz + .55)]; }); d.forEach(([x, y, z], i) => { T.silindir(x, 0, z, .05, 3.15, '#8a5a30'); engelDaire(x, z, .12, 3); zincir([x, y, z], d[(i + 1) % n], .5, hep, .5, '#ffd98a'); }); }
  zincir([cx0 - .25, 2.32 + CK, cz1 + .92], [cx1 + .25, 2.32 + CK, cz1 + .92], .05, hep, .35);
  // Kemer: şeker çubuğu direkler, kırmızı pankart
  const kem = new THREE.Group(), [mx, mz] = Y.KEMER, kT2 = new Toplu(), SEKER = tuval(64, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#dc2626'; for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64 - 64); g.lineTo(w, i * 64 - 32); g.lineTo(0, i * 64 + 32); g.fill(); } }, {tekrar: [1, 5]});
  [-2.9, 2.9].forEach(d => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, 4.3, 16), new THREE.MeshLambertMaterial({map: SEKER})); c.position.set(mx + d, 2.15, mz); c.castShadow = golge; kem.add(c); kT2.ekle(KUMELER[0], '#facc15', mx + d, 4.45, mz, .24, .24, .24); kT2.ekle(KUMELER[1], KAR, mx + d, .1, mz, .55, .25, .5); engelDaire(mx + d, mz, .22, 4); });
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 1.15, 28, 1, true, -.43, .86), new THREE.MeshLambertMaterial({side: THREE.DoubleSide})); pan.rotation.x = 0; pan.position.set(mx, 4.05, mz - 6.55); kem.add(pan); const arkaPan = pan.clone(); arkaPan.scale.set(.996, 1, .996); arkaPan.material = pan.material.clone(); kem.add(arkaPan);
  for (let i = 0; i <= 40; i++) { const a = -.44 + i / 40 * .88; kT2.ekle(YAPRAK[i % 4], '#2f7a45', mx + Math.sin(a) * 7, 4.66, mz - 6.55 + Math.cos(a) * 7, .16, .13, .16, i, i, 0, KAR); kemG.isik.push([mx + Math.sin(a) * 7.02, 4.66 + (i % 2 ? .1 : -.06), mz - 6.4 + Math.cos(a) * 7.02, RENK[i % 5], i % 4]); }
  const kemA = kT2.ag(DUZ, golge); kem.add(kemA); sahne.add(kem); let kemYazi = '';
  const kemerYaz = y => { if (y === kemYazi) return; kemYazi = y; [pan, arkaPan].forEach((p, k) => { if (p.material.map) p.material.map.dispose(); p.material.side = k ? THREE.BackSide : THREE.FrontSide; p.material.map = tuval(1024, 192, (g, w, h) => { g.fillStyle = '#b91c1c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#facc15'; g.lineWidth = 12; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; sigdir(g, y, w - 160, 128); if (k) { g.translate(w, 0); g.scale(-1, 1); } g.fillText(y, w / 2, h / 2 + 8); g.font = `64px "Segoe UI Emoji",${YAZI}`; g.fillText('❄️', 66, h / 2 + 4); g.fillText('❄️', w - 66, h / 2 + 4); }); p.material.needsUpdate = true; }); };

  const BEYAZ_NOKTA = tuval(32, 32, (g, w) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 2, 0, 7); g.fill(); });
  const isikKur = (l, ust) => { if (!l.isik.length) return; if (l.tel.p.length) ust.add(l.tel.ag(DUZ, false)); const g = new THREE.BufferGeometry(), c = new THREE.Color(), n = l.isik.length, taban = new Float32Array(n * 3); g.setAttribute('position', new THREE.Float32BufferAttribute(l.isik.flatMap(k => k.slice(0, 3)), 3)); l.isik.forEach((k, i) => { c.set(k[3]); taban.set([c.r, c.g, c.b], i * 3); }); const renk = new THREE.BufferAttribute(taban.slice(), 3); g.setAttribute('color', renk);
    ust.add(new THREE.Points(g, new THREE.PointsMaterial({size: .15, map: BEYAZ_NOKTA, vertexColors: true, alphaTest: .4, transparent: true, fog: false}))); const h = new THREE.Points(g, new THREE.PointsMaterial({size: .62, map: LEKE, vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: .8, fog: false})); ust.add(h);
    let son = 0; canli.push(t => { if (t - son < .12 || !ust.visible) return; son = t; for (let i = 0; i < n; i++) { const p = .5 + .5 * Math.max(-.6, Math.sin(t * 2.6 + l.isik[i][4] * 1.57)); for (let k = 0; k < 3; k++) renk.array[i * 3 + k] = taban[i * 3 + k] * (.3 + p); } renk.needsUpdate = true; }); };
  const ybGrup = new THREE.Group(); sahne.add(ybGrup); isikKur(hep, G); isikKur(ybG, ybGrup); isikKur(kemG, kem);

  // Bayrak dalgalanır
  const bg = new THREE.PlaneGeometry(2.7, 1.8, 16, 6), by = new THREE.Mesh(bg, new THREE.MeshLambertMaterial({map: bayrakDoku(), side: THREE.DoubleSide})); bg.translate(1.35, 0, 0); by.position.set(-33.62, 10.4, 17.4); by.castShadow = false; G.add(by); const ilk = bg.attributes.position.array.slice();
  canli.push(t => { const a = bg.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const x = ilk[i]; a[i + 2] = Math.sin(x * 2.1 - t * 3.4) * .16 * x / 2.7; a[i + 1] = ilk[i + 1] - x * .05 + Math.sin(x * 1.5 - t * 2.7) * .04 * x; } bg.attributes.position.needsUpdate = true; bg.computeVertexNormals(); });

  // Camlar
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(pencereler.p, 3)); cg.setAttribute('uv', new THREE.Float32BufferAttribute(pencereler.u, 2)); cg.setIndex(pencereler.i); cg.computeVertexNormals();
  const cd = tuval(512, 256, (g, w, h) => { let q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#d8c08e'); q.addColorStop(.5, '#f1d596'); q.addColorStop(1, '#a98d62'); g.fillStyle = q; g.fillRect(0, 0, 256, h); g.fillStyle = 'rgba(120,88,52,.45)'; g.fillRect(0, 178, 256, 20); [30, 120, 200].forEach(x => { g.fillRect(x, 150, 34, 60); }); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(110, 0); g.lineTo(0, 200); g.fill();
    q = g.createLinearGradient(0, 0, 60, h); q.addColorStop(0, '#c3d9ea'); q.addColorStop(.45, '#7f9bb2'); q.addColorStop(1, '#4b6076'); g.fillStyle = q; g.fillRect(256, 0, 256, h); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(330, 0); g.lineTo(420, 0); g.lineTo(330, h); g.lineTo(256, h); g.lineTo(256, 180); g.fill(); });
  // Gece: camlar, hol ve kantin parlar; lambaların altına sarı ışık düşer (gerçek ışık değil, yere serilen leke: yavaş bilgisayarda da akıcı)
  const isikYer = [...lambalar.map(([x, z]) => [x, z, 4.6, 5.2]), [ccx, cz1 + 1.6, 4.4, 3.4], [-8, 4.2, 6.5, 4.6]], IM = new THREE.Matrix4(), isikMat = new THREE.MeshBasicMaterial({map: LEKE, color: '#ffb45a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2});
  const yerIsik = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), isikMat, isikYer.length); isikYer.forEach(([x, z, a, b], i) => yerIsik.setMatrixAt(i, IM.makeScale(a, 1, b).setPosition(x, Y.tepeY(x, z) + .06, z))); yerIsik.frustumCulled = false; G.add(yerIsik);
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(lambalar.flatMap(([x, z]) => [x, 4.48, z]), 3)); const hale = new THREE.Points(hg, new THREE.PointsMaterial({size: 3, map: LEKE, color: '#ffd08a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false})); hale.frustumCulled = false; G.add(hale);
  const gece = k => { camMat.emissiveIntensity = .16 + .84 * k; holMat.emissiveIntensity = .35 + .6 * k; kanMat.emissiveIntensity = .45 + .55 * k; yerIsik.visible = hale.visible = k > .02; isikMat.opacity = k * .62; hale.material.opacity = k * .9; bust.gece(k); };
  const camMat = new THREE.MeshPhongMaterial({map: cd, shininess: 120, specular: '#8fa6b8', emissive: '#ffffff', emissiveMap: cd, emissiveIntensity: .16, side: THREE.DoubleSide}); G.add(new THREE.Mesh(cg, camMat));

  G.add(L.ag(new THREE.MeshLambertMaterial({vertexColors: true, map: YAPRAK_DOKU}), golge)); G.add(T.ag(DUZ, golge)); G.add(P.ag(new THREE.MeshPhongMaterial({vertexColors: true, shininess: 60, specular: '#59626e'}), golge));
  engelKutu(Y.CAM[0] - .01, Y.CAM[1] - .01, Y.CAM[0] + .01, Y.CAM[1] + .01, 0);
  gece(0);
  return {engel, daire, gece, guncelle: t => canli.forEach(f => f(t)), susle: (yb, kemer, yazi) => { ybGrup.visible = yb; kem.visible = kemer; if (kemer) kemerYaz(yazi); }};
}
// Kaydırağın yüzeyi: t 0 (tepe) .. 1 (yer)
export const kaydirakY = t => .16 + (Y.PARK.kay.yuk - .2) * (1 - yumusak(-.1, 1.02, t));
