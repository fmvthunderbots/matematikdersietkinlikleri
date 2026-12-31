// Şapka, atkı-kolye ve pelerin modelleri (ESYA'daki sapka_, yaka_, pel_). Yalnız karakter3b.js kullanır; renkler ortak/karakter.js'teki 2B çizimden.
// Şapka: başın yarıçapı 1, merkezi (0, 0, 0), önü -z. Boyuna takılanlar ve pelerin: metreyle, GOVDE'deki gövdenin yüzeyine oturur.
// Hepsi düz renk Lambert: karakterle birlikte tek çizimde toplanır (yigin3b.js). Modeli olmayan eşyada null döner, 2B resim gösterilir.
import * as THREE from './three.min.js';
import {araclar} from './esya3b.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), kok = v => Math.sqrt(Math.max(0, v)), PI = Math.PI;
// boyun: atkının yüksekliği; yuzey(y): o yükseklikte gövdenin [yarı genişliği, yarı derinliği]; orta: en geniş yer (altında kumaş düz sarkar); etek: pelerinin alt ucu; bas, R: şapkanın oturduğu baş
const yumurta = (y0, a, b, c) => y => { const q = kok(1 - ((y - y0) / b) ** 2); return [a * q, c * q]; };
export const GOVDE = {
  insan: {boyun: .925, orta: .73, etek: .16, kuyruk: .3, bas: [0, 1.16, 0], R: .25, yuzey: y => { const r = kok(.0361 - Math.max(0, Math.abs(y - .73) - .07) ** 2); return [r * 1.12, r * .8]; }},
  kardan: {boyun: .6, orta: .36, etek: .1, kuyruk: .26, bas: [0, .84, 0], R: .3, yuzey: yumurta(.36, .34, .34, .34)},
  hayvan: {boyun: .385, orta: .6, etek: .13, kuyruk: .2, omuz: .84, bas: [0, .84, 0], R: .27, yuzey: yumurta(.6, .34, .5, .31)}
};

// Ortak parçalar: araclar'a ek olarak kubbe, torna, halka, boru, örgü, süs yerleştirme.
function terzi(g, yeni){
  const a = araclar(g, yeni);
  const kubbe = (r, t, renk, y = 0, ust) => a.parca(new THREE.SphereGeometry(r, 26, 10, 0, PI * 2, 0, t), renk, 0, y, 0, ust);
  const torna = (p, renk, n = 28, ust) => a.parca(new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n), renk, 0, 0, 0, ust);   // aşağıdan yukarı
  const halka = (R, tup, renk, y = 0, ust) => a.don(a.parca(new THREE.TorusGeometry(R, tup, 8, 32), renk, 0, y, 0, ust), PI / 2);
  // Noktalardan geçen, kalınlığı değişen boru
  const boru = (nok, kal, renk, {n = 9, adim = 14, kapali = false, ust} = {}) => {
    const e = new THREE.CatmullRomCurve3(nok.map(p => V(...p)), kapali), f = e.computeFrenetFrames(adim, kapali), p = [], ix = [], c = V(), k = [].concat(kal);
    for (let i = 0; i <= adim; i++) {
      e.getPoint(i / adim, c); const u = i / adim * (k.length - 1), u0 = Math.min(k.length - 1, Math.floor(u)), q = k[u0] + ((k[u0 + 1] ?? k[u0]) - k[u0]) * (u - u0);
      for (let j = 0; j < n; j++) { const s = j / n * PI * 2, x = Math.cos(s) * q, y = Math.sin(s) * q, N = f.normals[i], B = f.binormals[i]; p.push(c.x + N.x * x + B.x * y, c.y + N.y * x + B.y * y, c.z + N.z * x + B.z * y); }
      if (i) for (let j = 0; j < n; j++) { const j1 = (j + 1) % n, A = (i - 1) * n + j, B = (i - 1) * n + j1, C = i * n + j, D = i * n + j1; ix.push(A, B, C, B, D, C); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(ix); geo.computeVertexNormals(); return a.parca(geo, renk, 0, 0, 0, ust);
  };
  // Örgü şerit: yatay halkanın bir dilimi (a0..a0+boy), fitilli
  const orgu = (rx, rz, tup, renk, a0 = 0, boy = PI * 2, fitil = 40, ust) => {
    const n = Math.max(3, Math.round(fitil * 2 * boy / (PI * 2))), geo = new THREE.TorusGeometry(1, 1, 8, n, boy), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const j = Math.floor(i / (n + 1)), s = i % (n + 1), u = a0 + s / n * boy, w = j / 8 * PI * 2, t = tup * (s % 2 ? 1 : .91);
      p.setXYZ(i, Math.sin(u) * (rx + Math.cos(w) * t), Math.sin(w) * t * 1.15, Math.cos(u) * (rz + Math.cos(w) * t)); }
    geo.computeVertexNormals(); return a.parca(geo, renk, 0, 0, 0, ust);
  };
  // Parçayı başın çevresine diker: aci 0 = ön, r uzaklık, egim: tepesi içe yatar
  const dik = (m, aci, r, y, egim = 0) => { m.position.set(Math.sin(aci) * r, y, -Math.cos(aci) * r); m.rotation.set(egim, -aci, 0, 'YXZ'); return m; };
  const yildizTak = (R, renk, aci, r, y, egim, kalin = .04) => dik(a.kabart(a.yildiz(R, R * .44), kalin, renk, 0, 0, 0, null, .01), aci, r, y, egim);
  const ponpon = (r, renk, x, y, z) => { for (let i = 0; i < 9; i++) { const u = i * 2.4, h = 1 - i / 4; a.parca(new THREE.SphereGeometry(r * .62, 9, 7), renk, x + Math.cos(u) * kok(1 - h * h) * r * .45, y + h * r * .45, z + Math.sin(u) * kok(1 - h * h) * r * .45); } };
  const buk = (m, f) => { const p = m.geometry.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); f(v); p.setXYZ(i, v.x, v.y, v.z); } m.geometry.computeVertexNormals(); return m; };   // köşeleri taşır
  return Object.assign(a, {kubbe, torna, halka, boru, orgu, dik, yildizTak, ponpon, buk});
}

const taclar = ({buk, kure, halka, dik, parca, boru}, {altin, koyu, uc, n, r, dip, tepe, taslar}) => {   // sivri uçlu, taşlı taç
  const S = n * 8;
  [1, -1].forEach(yuz => { const geo = new THREE.CylinderGeometry(r * (yuz > 0 ? 1.06 : 1.01), r * (yuz > 0 ? 1 : .95), 1, S, 1, true);
    if (yuz < 0) { const ix = geo.index; for (let i = 0; i < ix.count; i += 3) { const q = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, q); } }
    buk(parca(geo, yuz > 0 ? altin : koyu), v => { const f = Math.abs(((Math.atan2(v.x, -v.z) / (PI * 2) * n) % 1 + 1) % 1 - .5) * 2; v.y = v.y > 0 ? dip + .28 + (tepe - dip - .28) * f ** 1.3 : dip; }); });
  halka(r * 1.01, .07, koyu, dip); halka(r * 1.03, .035, koyu, dip + .24);
  for (let i = 0; i < n; i++) { const u = i / n * PI * 2; kure(.085, uc, Math.sin(u) * r * 1.04, tepe + .04, -Math.cos(u) * r * 1.04); dik(kure(.09, taslar[i % taslar.length], 0, 0, 0), u, r * 1.04, dip + .13); }
};

// Başın üstünden geçen, alt kenarda biten kemer
const yay = (t, R, tup, renk) => { const g = new THREE.TorusGeometry(R, tup, 6, 26, PI - .5); g.rotateZ(.25); return t.parca(g, renk); };
const SAPKA = {
  kep: t => { const {kubbe, halka, parca, kure, don} = t, K = '#ef233c', D = '#a4161a';
    kubbe(1.13, 1.3, K); halka(1.1, .045, D, .3); kure(.09, D, 0, 1.14, 0);
    [0, 1, 2].forEach(i => don(yay(t, 1.128, .014, D), 0, i * PI / 3, 0));   // dikişler
    const s = parca(new THREE.SphereGeometry(1, 24, 10), D, 0, .3, -1.02); s.scale.set(.86, .09, .78); s.rotation.x = -.42; },
  bere: t => { const {kubbe, orgu, ponpon} = t; kubbe(1.13, 1.3, '#7b2cbf'); orgu(1.07, 1.07, .15, '#5a189a').position.y = .36; ponpon(.27, '#e0aaff', 0, 1.24, 0); },
  kisbere: t => { const {kubbe, orgu, ponpon, halka} = t; kubbe(1.13, 1.3, '#16a34a'); [[.62, .95], [.9, .69]].forEach(([y, r]) => halka(r, .06, '#ffffff', y)); orgu(1.07, 1.07, .16, '#dc2626').position.y = .36; ponpon(.27, '#ffffff', 0, 1.24, 0); },
  parti: t => { const {koni, halka, ponpon, boru} = t; koni(.6, 1.5, '#06d6a0', 0, 1.6, 0, null, 24); [[1.02, .53], [1.42, .37], [1.82, .21]].forEach(([y, r]) => halka(r, .05, '#ffffff', y)); ponpon(.18, '#ef476f', 0, 2.34, 0); halka(.6, .035, '#ef476f', .86); },
  kulaklik: t => { const {parca, cift = [1, -1], silindir, don} = t; parca(new THREE.TorusGeometry(1.17, .075, 8, 30, PI), '#374151'); parca(new THREE.TorusGeometry(1.12, .06, 8, 20, PI * .5), '#4b5563').rotation.z = PI * .25;
    [1, -1].forEach(s => { don(silindir(.33, .2, '#ef476f', s * 1.2, -.08, 0, null, .33, 20), 0, 0, PI / 2); don(silindir(.29, .12, '#1f2937', s * 1.08, -.08, 0, null, .29, 20), 0, 0, PI / 2); don(silindir(.15, .03, '#ffd6e0', s * 1.31, -.08, 0, null, .15, 16), 0, 0, PI / 2); }); },
  silindir: t => { const {torna, halka, buk} = t; torna([[.92, .5], [.86, 1], [.94, 1.78], [.9, 1.84], [0, 1.86]], '#1f2937'); torna([[.935, .56], [.9, .8]], '#e63946');
    buk(torna([[.9, .5], [1.38, .5], [1.42, .53], [1.38, .56], [.9, .56]], '#111827'), v => { v.y += .13 * (v.x / 1.4) ** 2; }); },
  mezuniyet: t => { const {kubbe, kutu, silindir, boru, don, halka, koni} = t; kubbe(1.12, 1.25, '#1d3557'); halka(1.08, .05, '#16294a', .36);
    don(kutu(1.95, .07, 1.95, '#274c77', 0, 1.16, 0), 0, PI / 4, 0); silindir(.09, .06, '#ffd166', 0, 1.22, 0);
    boru([[0, 1.24, 0], [-.6, 1.23, -.3], [-1.02, 1.2, -.34], [-1.08, .95, -.36], [-1.08, .62, -.36]], .025, '#ffd166'); koni(.09, .3, '#ffd166', -1.08, .5, -.36); },
  asci: t => { const {torna, parca, kubbe} = t; torna([[.96, .42], [.94, 1.05]], '#f8fafc'); for (let i = 0; i < 16; i++) t.dik(t.kutu(.03, .6, .03, '#e2e8f0', 0, 0, 0), i / 16 * PI * 2, .95, .74);
    for (let i = 0; i < 7; i++) { const u = i / 7 * PI * 2; const m = parca(new THREE.SphereGeometry(.48, 14, 10), '#ffffff', Math.sin(u) * .72, 1.32, Math.cos(u) * .72); m.scale.y = .9; } parca(new THREE.SphereGeometry(.82, 18, 12), '#ffffff', 0, 1.42, 0).scale.y = .72; },
  korsan: t => { const {kubbe, boru, kabart, kure, cubuk, buk} = t; kubbe(1.12, 1.35, '#1f2937');
    const s = new THREE.Shape(); s.moveTo(-1.6, .42); s.quadraticCurveTo(-1.05, .95, -.62, 1.2); s.quadraticCurveTo(0, 1.68, .62, 1.2); s.quadraticCurveTo(1.05, .95, 1.6, .42); s.quadraticCurveTo(0, .18, -1.6, .42);
    [-1, 1].forEach(z => { buk(kabart(s, .06, '#1f2937', 0, 0, 0, null, .02), v => { v.z += z * (1.18 - .42 * v.x * v.x) - z * .22 * (v.y - .3); });
      boru([[-1.6, .42], [-1.05, .9], [-.62, 1.2], [0, 1.43], [.62, 1.2], [1.05, .9], [1.6, .42]].map(([x, y]) => [x, y, z * (1.2 - .42 * x * x) - z * .22 * (y - .3)]), .045, '#facc15', {n: 6, adim: 20}); });
    kure(.19, '#ffffff', 0, .92, -1.1); kure(.13, '#ffffff', 0, .76, -1.12); [-1, 1].forEach(q => { kure(.05, '#1f2937', q * .075, .92, -1.28); cubuk([-.32, .62 + q * .09, -1.16], [.32, .62 - q * .09, -1.16], .04, '#ffffff'); }); },
  kovboy: t => { const {torna, buk} = t; buk(torna([[.98, .4], [.9, .95], [.74, 1.28], [.5, 1.36], [0, 1.36]], '#b45309'), v => { v.y -= .26 * Math.exp(-((v.x / .22) ** 2)) * Math.max(0, v.y - .9) / .46; v.x *= .94; }); torna([[.985, .46], [.955, .66]], '#451a03');
    buk(torna([[.9, .4], [1.7, .4], [1.76, .43], [1.7, .46], [.9, .46]], '#92400e', 36), v => { v.y += .42 * Math.max(0, Math.abs(v.x) / 1.7 - .35) ** 1.6 * 1.9 - .06 * Math.abs(v.z); }); },
  cicek: t => { const {boru, grupla, parca, dik, kure} = t, l = [...Array(24)].map((_, i) => { const u = i / 24 * PI * 2; return [Math.sin(u) * 1.09, .42 + Math.sin(i * 2) * .03, Math.cos(u) * 1.09]; }); boru(l, .06, '#22c55e', {kapali: true, adim: 48, n: 6});
    for (let i = 0; i < 11; i++) { const u = i / 11 * PI * 2, k = grupla(0, 0, 0), c = ['#fb7185', '#a78bfa', '#facc15', '#f472b6'][i % 4]; dik(k, u, 1.15, .44 + (i % 2) * .05, .25);
      for (let j = 0; j < 5; j++) { const w = j / 5 * PI * 2, m = parca(new THREE.SphereGeometry(.105, 7, 5), c, Math.cos(w) * .12, Math.sin(w) * .12, 0, k); m.scale.z = .45; } kure(.07, '#fde047', 0, 0, -.05, k);
      const y = parca(new THREE.SphereGeometry(.1, 6, 4), '#16a34a', .24, -.02, .02, k); y.scale.set(1, .5, .25); } },
  sihirbaz: t => { const {torna, buk, yildizTak, halka} = t, eg = v => { const q = Math.max(0, v.y - .9); v.x += .1 * q * q; v.z += .12 * q * q; };
    buk(torna([[1.02, .42], [.9, .7], [.62, 1.35], [.34, 2], [.12, 2.55], [0, 2.75]], '#4338ca'), eg); torna([[1.035, .5], [.955, .68]], '#facc15');
    buk(torna([[.98, .42], [1.6, .38], [1.66, .41], [1.6, .45], [.98, .48]], '#3730a3', 32), v => { v.y += .07 * Math.sin(Math.atan2(v.x, v.z) * 3) * (Math.hypot(v.x, v.z) > 1.2); });
    [[0, 1.12, .2], [1.1, .95, .13], [-1.0, 1.45, .13], [2.2, 1.3, .17], [-2.1, 1, .14], [PI, 1.7, .12], [.5, 1.75, .1]].forEach(([u, y, R]) => { const r = .9 - (y - .7) * .43 + .02, q = Math.max(0, y - .9), m = yildizTak(R, '#fde047', u, r, y, .41); m.position.x += .1 * q * q; m.position.z += .12 * q * q; }); },
  tac: t => taclar(t, {altin: '#ffd166', koyu: '#d4a017', uc: '#fff1c2', n: 7, r: .98, dip: .45, tepe: 1.35, taslar: ['#e63946', '#3a86ff', '#06d6a0']}),
  pervane: t => { const {kubbe, parca, don, halka, silindir, kure, grupla} = t; kubbe(1.13, 1.35, '#3b82f6'); halka(1.1, .05, '#facc15', .26);
    [0, 1].forEach(i => { yay(t, 1.1, .13, '#facc15').rotation.y = i * PI / 2 + PI / 4; }); silindir(.035, .32, '#64748b', 0, 1.3, 0);
    const d = grupla(0, 1.46, 0); [1, -1].forEach(s => { const m = parca(new THREE.SphereGeometry(1, 12, 8), s > 0 ? '#ef4444' : '#22c55e', s * .4, 0, 0, d); m.scale.set(.4, .03, .12); m.rotation.x = s * .3; }); kure(.09, '#facc15', 0, 0, 0, d);
    return {oynar: d, anim: z => { d.rotation.y = z * 7; }}; },
  lego: t => { const {kabart, yuvarlak, silindir, don} = t; don(kabart(yuvarlak(2, 1.9, .06), .7, '#facc15', 0, .85, 0, null, .035), PI / 2); [-.55, 0, .55].forEach(x => [-.5, .5].forEach(z => { silindir(.21, .2, '#facc15', x, 1.32, z, null, .21, 20); silindir(.17, .02, '#fde047', x, 1.425, z, null, .17, 20); })); },
  elfkep: t => { const {boru, halka, koni, kure, ponpon} = t, P = [[0, .92, .02], [-.02, 1.4, .02], [-.28, 1.92, .03], [-.78, 2.02, .04], [-1.06, 1.68, .04], [-1.1, 1.36, .04]], n = 12, e = new THREE.CatmullRomCurve3(P.map(p => V(...p))), k = u => .55 - .45 * u ** .8;   // saçın üstünde küçük çizgili şapka, ucu yana kıvrık
    for (let i = 0; i < n; i++) boru([0, .5, 1].map(q => e.getPoint(Math.min(1, (i + q * 1.06) / n)).toArray()), [k(i / n), k(Math.min(1, (i + 1) / n))], i % 2 ? '#dc2626' : '#15803d', {n: 14, adim: 2});
    halka(.58, .1, '#22a45a', .98); for (let i = 0; i < 9; i++) { const u = i / 9 * PI * 2, x = Math.sin(u), z = -Math.cos(u), m = koni(.17, .34, '#22a45a', 0, 0, 0, null, 8); t.dik(m, u, .66, 1.12, -.35); kure(.06, '#facc15', x * .74, 1.31, z * .74); } ponpon(.17, '#ffffff', -1.1, 1.22, .04); },
  noel: t => { const {boru, orgu, ponpon, parca} = t; boru([[0, .2, 0], [0, .75, .02], [.12, 1.3, .08], [.62, 1.6, .16], [1.15, 1.25, .2], [1.32, .7, .16]], [1.12, 1.0, .66, .4, .2, .08], '#dc2626', {n: 22, adim: 22});
    t.halka(1.06, .19, '#ffffff', .36); for (let i = 0; i < 26; i++) { const u = i / 26 * PI * 2; parca(new THREE.SphereGeometry(.17, 7, 5), '#ffffff', Math.sin(u) * 1.12, .36 + (i % 2 ? .06 : -.05), Math.cos(u) * 1.12); } ponpon(.24, '#ffffff', 1.34, .6, .16); },
  geyik: t => { const {parca, boru, kure} = t, A = '#a16207'; parca(new THREE.TorusGeometry(1.12, .075, 8, 30, PI), '#7c2d12');
    [1, -1].forEach(s => { boru([[s * .5, .98, 0], [s * .72, 1.4, -.03], [s * .98, 1.72, 0], [s * 1.08, 2.15, .04]], [.1, .095, .085, .03, 0], A, {n: 8}); boru([[s * .66, 1.3, -.02], [s * .46, 1.6, -.08], [s * .44, 1.88, -.06]], [.075, .06, .02, 0], A, {n: 7, adim: 8}); boru([[s * .92, 1.64, 0], [s * 1.26, 1.74, -.02], [s * 1.42, 1.98, 0]], [.075, .06, .02, 0], A, {n: 7, adim: 8});
      const y = parca(new THREE.SphereGeometry(.2, 8, 5), '#16a34a', s * .24, 1.2, -.04); y.scale.set(1, .45, .3); y.rotation.z = s * .5; kure(.085, '#dc2626', s * .08, 1.24, -.08); }); },
  // Karakterlerin kendi başlıkları
  ressam: t => { const m = t.parca(new THREE.SphereGeometry(1, 26, 14), '#be123c', .14, .72, .06); m.scale.set(1.28, .36, 1.24); m.rotation.z = -.16; t.halka(.98, .07, '#9f1239', .45); t.don(t.silindir(.04, .2, '#be123c', .2, 1.12, .06), 0, 0, -.2); },
  itfaiye: t => { const {kubbe, torna, buk, kabart, parca, don} = t; kubbe(1.15, 1.4, '#dc2626'); [-1, 0, 1].forEach(i => { yay(t, 1.16, .045, '#b91c1c').rotation.y = PI / 2 + i * .5; });
    buk(torna([[1.05, .24], [1.42, .18], [1.46, .22], [1.4, .27], [1.05, .32]], '#b91c1c', 32), v => { if (v.z > .8) { v.z *= 1.18; v.y -= .12; } }); const s = new THREE.Shape(); s.moveTo(-.27, .3); s.lineTo(.27, .3); s.lineTo(.27, -.08); s.quadraticCurveTo(.2, -.3, 0, -.38); s.quadraticCurveTo(-.2, -.3, -.27, -.08); s.closePath(); t.dik(kabart(s, .06, '#facc15', 0, 0, 0, null, .02), 0, 1.09, .72, .5); },
  pilot: (t, tepe = '#1e3a8a', rozet = '#facc15') => { const {torna, buk, kure, parca, kabart, yildiz, dik} = t; torna([[1.08, .3], [1.09, .52]], '#111827'); buk(torna([[1.09, .52], [1.34, .86], [1.3, .98], [.8, 1.04], [0, 1.06]], tepe, 30), v => { v.y += Math.max(0, -v.z) * .14 * (v.y > .7); });
    const s = parca(new THREE.SphereGeometry(1, 24, 10), '#0b1220', 0, .3, -.98); s.scale.set(.8, .06, .5); s.rotation.x = -.3; dik(kabart(yildiz(.17, .09), .05, rozet, 0, 0, 0), 0, 1.24, .8, -.3); [-1, 1].forEach(q => { const k = parca(new THREE.SphereGeometry(1, 10, 6), rozet, q * .28, .78, -1.17); k.scale.set(.17, .045, .03); k.rotation.y = q * .2; }); },
  guvenlik: t => SAPKA.pilot(t, '#1f2937', '#cbd5e1'),   // özel güvenlik: koyu kep, gümüş rozet
  kral: t => { taclar(t, {altin: '#facc15', koyu: '#b45309', uc: '#fde68a', n: 8, r: 1, dip: .4, tepe: 1.5, taslar: ['#ef4444', '#3b82f6', '#22c55e', '#a855f7']}); t.kubbe(.94, 1.2, '#b91c1c', .1); },
  kralice: t => { taclar(t, {altin: '#facc15', koyu: '#b45309', uc: '#f0abfc', n: 9, r: .96, dip: .42, tepe: 1.22, taslar: ['#7c3aed', '#a5f3fc', '#f0abfc']}); const m = t.parca(new THREE.OctahedronGeometry(.17), '#a5f3fc', 0, 1.42, -1.0); m.scale.set(.75, 1.2, .5); t.dik(t.kure(.17, '#7c3aed', 0, 0, 0), 0, 1.02, .68); },
  elf: t => { const {boru, kure, orgu} = t; boru([[0, .2, 0], [0, .8, .02], [.1, 1.4, .1], [.5, 1.95, .22], [1.05, 2.15, .3]], [1.12, .98, .66, .32, .05], '#16a34a', {n: 22, adim: 20}); orgu(1.08, 1.08, .13, '#dc2626').position.y = .34; kure(.15, '#facc15', 1.1, 2.15, .3); }
};
export const KENDI_SAPKA = {ins_ressam: 'ressam', ins_itfaiyeci: 'itfaiye', ins_pilot: 'pilot', ogr_guvenlik: 'guvenlik', ins_kral: 'kral', ins_kralice: 'kralice', ins_elf: 'elf'};
export const ACIK_SAPKA = new Set(['elfkep', 'parti', 'kulaklik', 'cicek', 'tac', 'geyik', 'kralice']);   // saçı örtmeyenler

// Boyuna takılanlar. B: GOVDE. on(x, y): gövdenin önünde (x, y) noktasının z'si (altta düz sarkar).
const YAKA = (() => {
  const on = (B, x, y) => { const [rx, rz] = B.yuzey(y < B.orta ? B.orta : y); return -rz * kok(1 - (x / rx) ** 2); };
  // Atkı: boyun çevresinde iki kat örgü, düğüm ve önden sarkan püsküllü iki uç
  const atki = (t, B, renkler, serit) => {
    const {orgu, kutu, parca, buk} = t, [rx, rz] = B.yuzey(B.boyun), tup = .042, R = [rx + .022, rz + .022], n = 18;
    for (let i = 0; i < n; i++) orgu(R[0], R[1], tup, renkler[i % renkler.length], i / n * PI * 2, PI * 2 / n, 54).position.y = B.boyun;
    const alt = orgu(R[0] + .012, R[1] + .012, tup * .8, renkler[0], 0, PI * 2, 54); alt.position.y = B.boyun - .05; alt.rotation.x = .1;
    const dx = -.075, uc = (x, boy, z0) => {   // gövdeye yaslanan sarkan uç
      const m = Math.round(boy / .035), h = boy / m;
      for (let i = 0; i < m; i++) buk(kutu(.085, h, .022, serit && i % serit[1] === serit[1] - 1 ? serit[0] : renkler[0], 0, 0, 0), v => { const y = B.boyun - .05 - i * h + v.y - h / 2, X = x + v.x; v.set(X, y, on(B, X, y) - .022 - z0 + v.z); });
      for (let i = 0; i < 6; i++) { const X = x - .035 + i * .014, y = B.boyun - .05 - boy; kutu(.007, .04, .009, serit ? serit[0] : renkler[0], X, y - .018, on(B, X, y) - .022 - z0); }
    };
    uc(dx, B.kuyruk, .012); uc(dx + .05, B.kuyruk * .7, 0);
    const d = parca(new THREE.SphereGeometry(1, 14, 10), renkler[0], dx + .015, B.boyun - .03, on(B, dx, B.boyun - .03) - .05); d.scale.set(.05, .05, .03);
  };
  // Zincir ya da kurdele: enseden dolanır, önde V yapar. Döner: önde en alt nokta [y, z]
  const zincir = (t, B, dus, kal, renk) => {
    const l = [...Array(28)].map((_, i) => { const u = i / 28 * PI * 2, f = ((1 - Math.cos(u)) / 2) ** 3, y = B.boyun + .035 - dus * f, [rx, rz] = B.yuzey(y); return [Math.sin(u) * (rx + kal + .004), y, Math.cos(u) * (rz + kal + .004)]; });
    t.boru(l, kal, renk, {kapali: true, adim: 56, n: 6}); return [l[14][1], l[14][2]];
  };
  const pi = (t, k, renk, o) => { t.kutu(.075 * o, .012 * o, .008, renk, 0, .02 * o, 0, k); [-1, 1].forEach(s => t.don(t.kutu(.012 * o, .055 * o, .008, renk, s * .018 * o, -.008 * o, 0, k), 0, 0, s * .06)); };
  const madalyon = (t, B, y, z, r, dis, ic) => { const k = t.grupla(0, y - r, z - .012); k.rotation.x = .12; t.don(t.silindir(r, .016, dis, 0, 0, 0, k, r, 26), PI / 2); t.don(t.silindir(r * .8, .01, ic, 0, 0, -.006, k, r * .8, 26), PI / 2); const on = t.grupla(0, 0, -.013, k); return on; };
  return {
    papyon: (t, B) => { const y = B.boyun - .015, z = on(B, 0, y) - .035, [rx, rz] = B.yuzey(B.boyun); t.halka(1, .06, '#a4161a', B.boyun).scale.set(rx + .008, rz + .008, .2);
      [1, -1].forEach(s => { const m = t.parca(new THREE.SphereGeometry(1, 16, 12), '#ef233c', s * .07, y, z); t.buk(m, v => { const q = (v.x * s + 1) / 2; v.y *= .35 + q * .75; v.z *= .6 + .4 * q; v.y += Math.sin(v.y * 7) * .03; }); m.scale.set(.068, .058, .028); m.rotation.y = s * .22; });
      const d = t.parca(new THREE.SphereGeometry(1, 12, 10), '#a4161a', 0, y, z - .012); d.scale.set(.026, .032, .026); },
    kravat: (t, B, [r1, r2, r3] = ['#2563eb', '#3a86ff', '#bfdbfe']) => { const [rx, rz] = B.yuzey(B.boyun), y0 = B.boyun - .01, L = B.kuyruk * .95; t.halka(1, .06, r1, B.boyun).scale.set(rx + .006, rz + .006, .18);
      const s = new THREE.Shape(); [[-.02, 0], [.02, 0], [.045, -L * .82], [0, -L], [-.045, -L * .82]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath();
      const oturt = (v, d) => { v.z += on(B, v.x, y0 + v.y - .03) - d; v.y += y0 - .03; };
      const N = 12; for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, w = q => q < .84 ? .02 + .027 * q / .84 : .047 * (1 - q) / .16, geo = new THREE.BoxGeometry(1, L / N, .012); t.buk(t.parca(geo, i % 4 === 2 ? r3 : r2, 0, 0, 0), v => { const ust = v.y > 0; v.x *= 2 * w(ust ? a : b); v.y = -(ust ? a : b) * L; oturt(v, .016); }); }
      const d = t.parca(new THREE.CylinderGeometry(.034, .022, .05, 4), r1 === '#2563eb' ? '#1d4ed8' : r1, 0, y0 - .02, on(B, 0, y0 - .02) - .022); d.rotation.y = PI / 4; d.scale.z = .7; },
    atki: (t, B) => atki(t, B, ['#f77f00', '#f77f00', '#fcbf49'], ['#fcbf49', 4]),
    kisatki: (t, B) => atki(t, B, ['#dc2626', '#16a34a'], ['#16a34a', 3]),
    pi: (t, B) => { const [y, z] = zincir(t, B, .16, .007, '#d4a017'); pi(t, madalyon(t, B, y, z, .062, '#d4a017', '#ffffff'), '#7c3aed', 1.15); },
    kral: (t, B) => { const [y, z] = zincir(t, B, .17, .011, '#facc15'); pi(t, madalyon(t, B, y, z, .062, '#b45309', '#facc15'), '#7c2d12', 1.15); },
    kalp: (t, B) => { const [y, z] = zincir(t, B, .15, .006, '#fbbf24'), s = new THREE.Shape(); s.moveTo(0, -.05); s.bezierCurveTo(-.075, .005, -.05, .062, 0, .028); s.bezierCurveTo(.05, .062, .075, .005, 0, -.05); t.kabart(s, .018, '#ef4444', 0, y - .035, z - .014, null, .009); },
    rozet: (t, B) => { const x = -.085, y = B.boyun - (B.omuz ? -.02 : .14), z = on(B, x, y), k = t.grupla(x, y, z - .008); k.rotation.y = .42; t.don(t.silindir(.052, .018, '#d97706', 0, 0, 0, k, .052, 24), PI / 2); t.don(t.silindir(.043, .012, '#facc15', 0, 0, -.006, k, .043, 24), PI / 2); t.kabart(t.yildiz(.032, .014), .008, '#ffffff', 0, 0, -.015, k, .002); },
    madalya: (t, B) => { const [y, z] = zincir(t, B, .17, .013, '#e63946'), k = madalyon(t, B, y + .01, z, .068, '#d4a017', '#ffd166'); t.kutu(.013, .06, .008, '#8a5a00', 0, 0, 0, k); t.kutu(.034, .011, .008, '#8a5a00', 0, -.027, 0, k); t.don(t.kutu(.022, .01, .008, '#8a5a00', .009, .024, 0, k), 0, 0, .7); },
    mont: (t, B) => { [.52, .61, .7, .79, .87].forEach((y, i) => { const [rx, rz] = B.yuzey(y); t.halka(1, .32, i % 2 ? '#1e3a5f' : '#22426b', y).scale.set(rx + .012, rz + .012, .17); }); const [rx, rz] = B.yuzey(B.boyun); t.halka(1, .4, '#22426b', B.boyun - .01).scale.set(rx + .02, rz + .02, .14); },   // şişme mont (Aydın Abi)
    takim: (t, B) => {   // siyah takım, beyaz gömlek, gri-mor kravat, yakada rozet (Hakan Öğretmen)
      const ust = B.boyun - .005, alt = .66, en = y => .1 * (y - alt) / (ust - alt) + .004;
      t.buk(t.parca(new THREE.PlaneGeometry(2, 1, 8, 10), '#ffffff', 0, 0, 0), v => { const y = alt + (v.y + .5) * (ust - alt); v.x *= -en(y); v.z = on(B, v.x, y) - .004; v.y = y; });
      [1, -1].forEach(s => { t.boru([0, .33, .66, 1].map(k => { const y = alt + k * (ust - alt), x = s * (en(y) + .012); return [x, y, on(B, x, y) - .006]; }), [.008, .02, .026, .016], '#0b0d12', {adim: 12, n: 7}); });
      YAKA.kravat(t, B, ['#5b5870', '#6d6a86', '#7f7c98']); const [rx, rz] = B.yuzey(B.boyun); t.halka(1, .1, '#ffffff', B.boyun + .008).scale.set(rx + .003, rz + .003, .2);
      const x = -.105, y = .85; t.kure(.011, '#d4a017', x, y, on(B, x, y) - .02); },
    kazak: (t, B) => {   // örgü kazak bandı ve üstünden çıkan haki gömlek yakası (Batıkan Öğretmen)
      const [rx, rz] = B.yuzey(B.boyun), [ax, az] = B.yuzey(.6); t.halka(1, .12, '#262d1d', B.boyun - .02).scale.set(rx + .012, rz + .012, .17); t.halka(1, .1, '#85825f', B.boyun + .014).scale.set(rx, rz, .2); t.halka(1, .09, '#262d1d', .6).scale.set(ax + .004, az + .004, .16);
      [1, -1].forEach(s => { const f = new THREE.Shape(); f.moveTo(s * .006, .008); f.lineTo(s * .088, .022); f.lineTo(s * .07, -.05); f.closePath(); t.buk(t.kabart(f, .012, '#85825f', 0, 0, 0, null, .003), v => { const y = B.boyun + v.y; v.z = on(B, v.x, Math.min(y, B.boyun)) - .03 + v.z; v.y = y; }); }); t.kure(.008, '#d6d2b8', 0, B.boyun - .035, on(B, 0, B.boyun - .035) - .02); },
    cingirak: (t, B) => { const [y, z] = zincir(t, B, .12, .012, '#dc2626'); [-1, 0, 1].forEach(s => { const x = s * .062, Y = y - .028 + Math.abs(s) * .014, Z = z - .012 + Math.abs(s) * .012; t.kure(.029, '#facc15', x, Y, Z); t.don(t.parca(new THREE.TorusGeometry(.0295, .003, 5, 18), '#ca8a04', x, Y, Z), PI / 2); t.kutu(.005, .02, .008, '#78350f', x, Y - .016, Z - .024); });
      [1, -1].forEach(s => { const m = t.parca(new THREE.SphereGeometry(1, 10, 7), '#16a34a', s * .03, y + .018, z - .016); m.scale.set(.032, .017, .012); m.rotation.z = s * .35; }); }
  };
})();
export const KENDI_YAKA = {ins_kral: 'kral', ins_kralice: 'kral', ogr_aydin: 'mont', ogr_hakan: 'takim', ogr_batikan: 'kazak'};

const PELERIN = (() => {
  // Kumaş pelerin: omuzlardan iner, aşağıda açılır ve kıvrılır; dışı ve astarı ayrı renk. sus(nokta): süsleri yüzeye koyar
  const kumas = (t, B, dis, ic, {etek, sus} = {}) => {
    const ust = B.omuz || B.boyun + .01, L = ust - B.etek, YAY = 1.2, NU = 30, NV = 10;
    const nokta = (u, v, ek = 0) => { const y = ust - v * L, [rx, rz] = B.yuzey(y < B.orta ? B.orta : y), a = u * YAY * (1 - .08 * v), d = .02 + .13 * v ** 1.2 + (.006 + .022 * v) * Math.cos(u * 13) + ek;
      return [Math.sin(a) * (rx + d), y - .03 * u * u * (1 - v), Math.cos(a) * (rz + d)]; };
    const p = [], on = [], arka = []; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { p.push(...nokta(i / NU * 2 - 1, j / NV)); if (i && j) { const D = j * (NU + 1) + i, C = D - 1, Bq = D - NU - 1, A = Bq - 1; arka.push(A, C, Bq, C, D, Bq); on.push(A, Bq, C, C, Bq, D); } }
    [[arka, dis], [on, ic]].forEach(([ix, renk]) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(ix); geo.computeVertexNormals(); t.parca(geo, renk); });
    // yaka bandı ve öndeki toka
    const [rx, rz] = B.yuzey(ust), l = [...Array(24)].map((_, i) => { const u = i / 24 * PI * 2; return [Math.sin(u) * (rx + .014), ust + .012 - .05 * ((1 - Math.cos(u)) / 2) ** 2, Math.cos(u) * (rz + .014)]; });
    if (!B.omuz) { t.boru(l, .016, dis, {kapali: true, adim: 40, n: 7}); t.kure(.024, '#facc15', 0, l[12][1], l[12][2] - .012); }
    if (etek) { t.boru([...Array(25)].map((_, i) => nokta(i / 12 - 1, 1)), [.012, .03, .03, .03, .012], etek, {adim: 48, n: 8}); }
    if (sus) sus((m, u, v) => { const A = nokta(u, v, .012), N = nokta(u, v, .1); m.position.set(...A); m.lookAt(V(...N)); return m; });
  };
  const kar = t => R => { const k = t.grupla(); [0, 1, 2].forEach(i => t.don(t.kutu(R * 2, R * .2, .006, '#ffffff', 0, 0, 0, k), 0, 0, i * PI / 3)); return k; };
  const cift = f => [1, -1].forEach(f);
  const sirt = B => { const y = B.omuz ? .66 : B.boyun - .13; return [y, B.yuzey(y)[1]]; };
  // Kanat: sırttan yana ve biraz arkaya açılan grup. s: yan; noktalar yana göre çevrilir (eksi ölçek, birleştirilince yüzleri ters döndürür)
  const kanat = (t, B, s, yay) => { const [y, z] = sirt(B), k = t.grupla(s * .05, y, z + .01); k.rotation.y = -s * yay; return k; };
  const sekil = (l, o, y = 1) => { const s = new THREE.Shape(), c = p => p.map((v, i) => i % 2 ? v * o : v * o * y); s.moveTo(...c(l[0])); l.slice(1).forEach(p => s[p.length > 2 ? 'quadraticCurveTo' : 'lineTo'](...c(p))); return s; };
  return {
    kirmizi: (t, B) => kumas(t, B, '#d62828', '#9d0208'),
    mavi: (t, B) => kumas(t, B, '#1d4ed8', '#1e3a8a', {sus: koy => [[0, .35, .05], [-.45, .55, .035], [.45, .5, .04], [-.15, .75, .035], [.6, .82, .045], [-.7, .86, .04], [.2, .9, .03]].forEach(([u, v, R]) => koy(t.kabart(t.yildiz(R, R * .44), .006, '#fde68a', 0, 0, 0, null, .001), u, v))}),
    altin: (t, B) => kumas(t, B, '#f4b400', '#b07d00', {etek: '#fff1b8', sus: koy => { for (let i = 0; i < 9; i++) koy(t.kabart(t.yildiz(.028, .012), .006, '#fff6c2', 0, 0, 0, null, .001), Math.sin(i * 2.3) * .7, .2 + i * .08); }}),
    kis: (t, B) => kumas(t, B, '#b91c1c', '#7f1d1d', {etek: '#ffffff', sus: koy => [[0, .4, .05], [-.5, .6, .035], [.5, .58, .04], [-.2, .78, .03], [.25, .8, .035]].forEach(([u, v, R]) => koy(kar(t)(R), u, v))}),
    kral: (t, B) => kumas(t, B, '#b91c1c', '#7f1d1d', {etek: '#ffffff', sus: koy => [[0, .5, .045], [-.5, .66, .035], [.5, .66, .035]].forEach(([u, v, R]) => koy(t.kabart(t.yildiz(R, R * .44), .006, '#facc15', 0, 0, 0, null, .001), u, v))}),
    kanat: (t, B) => cift(s => { const k = kanat(t, B, s, .4), kol = new THREE.CatmullRomCurve3([[0, -.02], [.08, .13], [.22, .2], [.38, .17]].map(([x, y]) => V(x, y, 0)));   // melek: üç sıra tüy, uca doğru uzar
      [['#dbe4ee', 10, .15, .17, .012], ['#eef2f7', 9, .11, .12, 0], ['#ffffff', 8, .07, .07, -.012]].forEach(([renk, n, en, ek, z]) => { for (let i = 0; i < n; i++) { const q = i / (n - 1), P = kol.getPoint(q), a = .1 + q * 1.15, L = en + ek * q, m = t.parca(new THREE.SphereGeometry(1, 8, 6), renk, s * (P.x + Math.sin(a) * L * .45), P.y - Math.cos(a) * L * .45, z + .014, k); m.scale.set(.03, L * .56, .01); m.rotation.z = s * a; } });
      t.boru([0, .33, .66, 1].map(q => { const P = kol.getPoint(q); return [P.x * s, P.y, .01]; }), [.02, .026, .022, .012], '#ffffff', {ust: k}); }),
    kelebek: (t, B) => cift(s => { const k = kanat(t, B, s, .4), U = [[0, .02], [.06, .3, .27, .34], [.42, .36, .4, .2], [.38, .06, .02, .0]], A = [[0, 0], [.34, .02, .33, -.12], [.3, -.28, .17, -.27], [.05, -.24, 0, -.02]];
      [U, A].forEach(l => { t.kabart(sekil(l, 1, s), .008, '#be185d', 0, 0, .006, k, .008); [-1, 1].forEach(z => t.kabart(sekil(l, .86, s), .004, '#f472b6', s * .014, l === U ? .02 : -.012, .006 + z * .013, k, .001)); });
      [[.28, .24, .036, '#fde047'], [.17, .17, .022, '#ffffff'], [.2, -.13, .028, '#ffffff'], [.12, -.07, .016, '#fde047']].forEach(([x, y, r, c]) => t.don(t.silindir(r, .042, c, s * x, y, .006, k, r, 16), PI / 2)); }),
    ejderha: (t, B) => cift(s => { const k = kanat(t, B, s, .5), b = l => l.map(([x, y]) => [x * s, y, 0]);
      t.kabart(sekil([[0, .02], [.1, .22, .26, .3], [.44, .28, .52, .16], [.42, .08, .5, -.02], [.4, -.04, .4, -.17], [.3, -.1, .2, -.24], [.12, -.12, 0, -.08]], 1, s), .008, '#16a34a', 0, 0, 0, k, .003);
      t.boru(b([[0, 0], [.12, .19], [.26, .3]]), [.028, .024, .02], '#14532d', {ust: k}); [[.52, .16], [.5, -.02], [.4, -.17], [.2, -.24]].forEach(([x, y]) => t.boru(b([[.26, .3], [.13 + x / 2 + .02, .15 + y / 2 + .02], [x, y]]), [.018, .013, .005], '#14532d', {ust: k, n: 7, adim: 8})); t.don(t.koni(.018, .07, '#facc15', s * .27, .34, 0, k), 0, 0, -s * .3); }),
    jetpack: (t, B) => { const [y, z] = sirt(B); t.kutu(.14, .2, .05, '#64748b', 0, y, z + .03);
      const kemer = (l, kapali) => t.boru(l, .013, '#334155', {n: 6, kapali, adim: 30});
      if (B.omuz) kemer([...Array(24)].map((_, i) => { const u = i / 24 * PI * 2, [rx, rz] = B.yuzey(B.boyun); return [Math.sin(u) * (rx + .008), B.boyun, Math.cos(u) * (rz + .008)]; }), true);   // hayvanın yüzü gövdesinde: kemer belden
      cift(s => { const x = s * .095, Z = z + .085; t.parca(new THREE.CapsuleGeometry(.065, .2, 6, 16), '#cbd5e1', x, y, Z); t.silindir(.0665, .035, '#ef4444', x, y + .06, Z, null, .0665, 18); t.silindir(.0665, .012, '#475569', x, y - .05, Z, null, .0665, 18); t.silindir(.035, .06, '#475569', x, y - .18, Z, null, .055, 16);
        t.don(t.koni(.045, .16, '#f97316', x, y - .28, Z), PI); t.don(t.koni(.025, .11, '#fde047', x, y - .26, Z - .024), PI);
        if (B.omuz) return; const X = .11; let ust = B.boyun; while (B.yuzey(ust)[0] > X) ust += .004;   // omuzdan geçen askı
        kemer([...Array(13)].map((_, i) => { const q = i / 12 * PI, Y = ust - .26 * (1 - Math.sin(q) ** .7), [rx, rz] = B.yuzey(Y); return [X * s, Y + .006, Math.sign(Math.round(Math.cos(q) * 1e6)) * (rz * kok(1 - (X / rx) ** 2) + .008)]; })); }); }
  };
})();

const MODEL = {sapka: SAPKA, yaka: YAKA, pelerin: PELERIN}, ON_EK = {sapka: 'sapka_', yaka: 'yaka_', pelerin: 'pel_'};
export const giysiVar = (kat, ad) => !!MODEL[kat][ad.replace(ON_EK[kat], '')];
// kat: 'sapka' | 'yaka' | 'pelerin'; ad: ESYA id'si ya da KENDI_ adı; tur: GOVDE adı. {g, oynar, anim(t)} ya da null döndürür.
export function giysi(kat, ad, tur, yeni, id){
  const kur = MODEL[kat][ad.replace(ON_EK[kat], '')]; if (!kur) return null;
  const g = new THREE.Group(), B = GOVDE[tur], s = kur(terzi(g, yeni), B) || {};
  if (kat === 'sapka') { const kurbaga = id === 'kar_kurbaga'; g.position.set(...(kurbaga ? [0, .97, .04] : B.bas)); g.scale.setScalar(kurbaga ? .23 : B.R); g.rotation.x = .13; }   // önü hafif kalkık: alın görünür
  return {g, oynar: s.oynar, anim: s.anim};
}
