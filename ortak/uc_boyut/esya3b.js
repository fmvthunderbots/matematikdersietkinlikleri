// Okulu Gez 3B: eldeki eşyaların 3B modelleri. Yalnız karakter3b.js kullanır.
// Model kendi ekseninde kurulur: (0, 0, 0) yumruğun ortası (tutulan yer), +y yukarı, -z karakterin önü, -x dışarısı (eşya sol elde).
// Boylar gerçek eşyanın ~1,75 katı (karakterin eli gerçek elin o kadar büyük); renkler ortak/karakter.js'teki 2B çizimden.
// Modeli olmayan eşyada elEsyasi null döner; karakter3b.js o zaman 2B resmi gösterir.
import * as THREE from './three.min.js';
import {geriCiz} from './arac3b.js';

// Kolun duruşu: omuz ileri, dirsek bükümü (radyan) ve yürürken sallanma payı.
const KALDIR = {omuz: .28, dirsek: 1.3, salla: .12}, ONDE = {omuz: .32, dirsek: 1.0, salla: .12},
  YANDA = {omuz: .05, dirsek: .3, salla: .45}, ASAGI = {omuz: .15, dirsek: .45, salla: .3};
// Öğretmenlerin ve kralın kendi eşyası (2B çizimde ELDE(...) içinde).
export const KENDI_EL = {ins_kral: 'kral_asa', ins_kralice: 'kral_asa', ogr_yesim: 'kitap', ogr_derya: 'dosya', ogr_meryem: 'cetvel_sari', ogr_dilara: 'defter'};

const matlar = {};
const mat = (renk, parlak = 0) => matlar[renk + parlak] || (matlar[renk + parlak] = parlak
  ? new THREE.MeshPhongMaterial({color: renk, shininess: parlak, specular: '#4a4a4a'}) : new THREE.MeshLambertMaterial({color: renk}));
const P = (renk, parlak = 60) => mat(renk, parlak);   // parlak yüzey: metal, plastik, cam
const Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const v2 = a => a.map(([x, y]) => new THREE.Vector2(x, y));

function cetvel({kutu}, renk, cizgi){
  kutu(.055, .45, .006, P(renk, 30), 0, .12, 0);
  for (let i = 0; i < 18; i++) { const u = i % 2 ? .012 : .022; kutu(u, .0022, .0015, cizgi, .0275 - u / 2, -.09 + i * .024, -.0035); }   // önde, 2B'deki gibi sol kenardan çentik
  return {tutus: KALDIR, duru: [-.15, 0, .3]};
}
// Kitap ve defter yanda taşınır: sırt yumrukta, kapak dışarı ve biraz öne bakar.
function kitap({kutu, grupla, parca, don}, renk, kalin, cizgiler, kenar, halkali){
  const k = grupla(.06, -.09, 0);
  [-1, 1].forEach(z => kutu(.15, .21, .004, P(renk, 30), 0, 0, z * kalin / 2, k));
  kutu(.008, .21, kalin + .004, P(kenar || renk, 30), -.071, 0, 0, k);
  kutu(.142, .2, kalin - .003, '#f8fafc', .003, 0, 0, k);   // sayfalar
  cizgiler.forEach(([y, w]) => kutu(w, .009, .0012, '#ffffff', 0, y, -kalin / 2 - .0026, k));
  if (halkali) for (let y = -.09; y <= .091; y += .0225) don(parca(new THREE.TorusGeometry(.011, .0018, 4, 12), P('#94a3b8', 80), -.073, y, 0, k), Math.PI / 2);
  return {tutus: YANDA, duru: [0, 1.1, 0]};
}

const MODEL = {
  el_kalem: ({silindir, koni, don}) => {
    silindir(.015, .26, P('#ffbe0b', 40), 0, .04, 0, null, .015, 6);   // altıgen gövde
    silindir(.0155, .025, P('#cbd5e1', 90), 0, .1825, 0);
    silindir(.015, .03, P('#ff6b9a', 10), 0, .21, 0);
    don(koni(.015, .045, '#f4d6a0', 0, -.1125, 0, null, 6), Math.PI);
    don(koni(.0048, .0144, '#333333', 0, -.1278, 0), Math.PI);
    return {tutus: KALDIR, duru: [-.2, 0, .35]};
  },
  el_cetvel: a => cetvel(a, '#ffd166', '#8a5a00'),
  cetvel_sari: a => cetvel(a, '#facc15', '#a16207'),
  el_balon: ({parca, koni, kure, grupla, saydam}) => {
    const s = grupla(), uc = new THREE.Vector3(-.12, .62, -.04);   // ipin ucu yumrukta, balon başın yanında
    parca(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, .02, 0), new THREE.Vector3(-.01, .35, 0), uc), 12, .0022, 5), '#64748b', 0, 0, 0, s);
    koni(.016, .024, '#c9184a', uc.x, uc.y + .008, uc.z, s, 10);
    kure(1, P('#ef476f', 90), uc.x, uc.y + .19, uc.z, s).scale.set(.14, .17, .14);
    kure(1, saydam('#ffffff', .45), uc.x + .043, uc.y + .255, uc.z - .118, s).scale.set(.022, .04, .012);
    return {tutus: ASAGI, duru: [0, 0, 0], anim: t => { s.rotation.z = Math.sin(t * 1.2) * .07; s.rotation.x = Math.sin(t * .8 + 1) * .05; }};
  },
  el_bayrak: ({silindir, kure, ekle, yeni, doku}) => {
    silindir(.0075, .64, P('#94a3b8', 80), 0, .19, 0);
    kure(.015, P('#facc15', 90), 0, .52, 0);
    // Bez: 2B çizimdeki bayrak; gönder tarafı direkte (iki yüzü de doğru okunur, rüzgârda dalgalanır).
    const geo = yeni(new THREE.PlaneGeometry(.27, .18, 14, 5)); geo.rotateY(Math.PI); geo.translate(-.135 - .007, .41, 0);
    const ilk = geo.attributes.position.array.slice();
    ekle(new THREE.Mesh(geo, yeni(new THREE.MeshLambertMaterial({map: doku(ESYA.el_bayrak.svg, 162, 72, 36, 24), side: THREE.DoubleSide}))));
    return {tutus: KALDIR, duru: [-.08, 0, .12], anim: t => {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = ilk[i * 3] + .007; p.setZ(i, Math.sin(x * 26 + t * 7) * .022 * (-x / .27)); }
      p.needsUpdate = true; geo.computeVertexNormals();
    }};
  },
  el_asa: ({silindir, kure, kabart, yildiz, yeni}) => {
    silindir(.0055, .38, P('#7c3aed', 60), 0, .11, 0, null, .008);   // uca doğru incelir
    kure(.009, P('#facc15', 90), 0, .3, 0);
    const y = kabart(yildiz(.048, .02), .012, P('#ffd166', 90), 0, .345, 0);
    const isik = yeni(new THREE.MeshBasicMaterial({color: '#fff7b0'})), isiklar = [0, 1, 2].map(() => kure(.007, isik, 0, .345, 0));
    return {tutus: KALDIR, duru: [-.25, 0, .25], anim: t => {
      y.rotation.y = t * 1.6;
      isiklar.forEach((m, i) => { const a = t * 2.2 + i * 2.1; m.position.set(Math.cos(a) * .075, .345 + Math.sin(a * 1.3) * .03, Math.sin(a) * .075); m.scale.setScalar(.6 + .5 * Math.abs(Math.sin(t * 5 + i))); });
    }};
  },
  el_dondurma: ({parca, kure, cubuk, don, tuval, dokulu}) => {
    const kulah = tuval(64, 64, (c, w, h) => { c.fillStyle = '#f59e0b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c2780a'; c.lineWidth = 3;
      for (let i = -64; i < 128; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 64, 64); c.moveTo(i + 64, 0); c.lineTo(i, 64); c.stroke(); } }, [3, 2]);
    don(parca(new THREE.ConeGeometry(.058, .2, 20), dokulu(kulah), 0, -.01, 0), Math.PI);
    kure(.06, P('#f9a8d4', 30), 0, .115, 0);
    don(parca(new THREE.TorusGeometry(.055, .012, 8, 20), P('#f9a8d4', 30), 0, .088, 0), Math.PI / 2);   // külahın ağzına taşan dondurma
    kure(.049, P('#a7f3d0', 30), 0, .19, 0);
    kure(.015, P('#ef4444', 100), .005, .247, 0);
    cubuk([.005, .258, 0], [.016, .284, .005], .002, '#65a30d');
    return {tutus: KALDIR, duru: [-.15, 0, .05]};
  },
  el_top: ({parca, grupla, ekle, yeni}) => {
    const b = grupla(0, .135, -.03);   // top avucun üstünde
    parca(new THREE.SphereGeometry(.12, 32, 20), P('#ffffff', 30), 0, 0, 0, b);
    const fi = (1 + Math.sqrt(5)) / 2, yama = yeni(new THREE.SphereGeometry(.1212, 5, 3, 0, Math.PI * 2, 0, .36));   // 12 siyah beşgen
    [[0, 1, fi], [0, -1, fi], [0, 1, -fi], [0, -1, -fi], [1, fi, 0], [-1, fi, 0], [1, -fi, 0], [-1, -fi, 0], [fi, 0, 1], [-fi, 0, 1], [fi, 0, -1], [-fi, 0, -1]].forEach(v => {
      ekle(new THREE.Mesh(yama, P('#1f2937', 30)), b).quaternion.setFromUnitVectors(Y, new THREE.Vector3(...v).normalize()); });
    b.rotation.set(.4, .3, 0);
    return {tutus: ONDE, duru: [0, 0, 0]};
  },
  el_aciolcer: ({parca, kutu, cubuk, grupla, saydam}) => {
    const k = grupla(-.13, .02, 0), R = .15, mavi = P('#0284c7', 40);   // tabanın ucu yumrukta, yay dışarı doğru
    const s = new THREE.Shape(); s.moveTo(R, 0); s.absarc(0, 0, R, 0, Math.PI, false); s.lineTo(R, 0);
    parca(new THREE.ExtrudeGeometry(s, {depth: .004, bevelEnabled: false, curveSegments: 32}), saydam('#bae6fd', .6), 0, 0, -.002, k).renderOrder = 3;
    parca(new THREE.TorusGeometry(R, .0032, 5, 36, Math.PI), mavi, 0, 0, 0, k);
    parca(new THREE.TorusGeometry(R * .72, .0016, 4, 30, Math.PI), mavi, 0, 0, 0, k);
    kutu(2 * R, .006, .007, mavi, 0, 0, 0, k);
    for (let i = 1; i < 18; i++) { const a = i * Math.PI / 18, u = i % 3 ? .014 : .028; kutu(u, .0018, .0055, '#0369a1', Math.cos(a) * (R - u / 2), Math.sin(a) * (R - u / 2), 0, k).rotation.z = a; }
    [Math.PI / 2, .72, Math.PI - .72].forEach(a => cubuk([0, 0, 0], [Math.cos(a) * R * .72, Math.sin(a) * R * .72, 0], .0012, mavi, k));
    return {tutus: KALDIR, duru: [-.1, 0, 0]};
  },
  el_pergel: ({silindir, cubuk, koni, don}) => {
    const metal = P('#94a3b8', 80), h = .09, sol = [-.045, h - .3, 0], sag = [.045, h - .3, 0];   // menteşe yumruğun üstünde
    silindir(.0065, .05, P('#64748b', 40), 0, h + .035, 0);
    don(silindir(.017, .014, P('#64748b', 60), 0, h, 0), Math.PI / 2);
    cubuk([0, h, 0], sol, .0055, metal); cubuk([0, h, 0], sag, .0055, metal);
    cubuk(sol, [sol[0] - .002, sol[1] - .03, 0], .0022, '#334155');   // iğne
    cubuk([sag[0] - .005, sag[1] + .035, 0], sag, .0085, P('#ffbe0b', 40));   // kalem ucu
    don(koni(.004, .014, '#333333', sag[0], sag[1] - .007, 0), Math.PI);
    return {tutus: KALDIR, duru: [-.1, 0, .1]};
  },
  el_hesap: ({kabart, yuvarlak, kutu, grupla, ekle, yeni, tuval, dokulu}) => {
    const k = grupla(0, .085, -.02);
    kabart(yuvarlak(.13, .19, .016), .016, P('#334155', 40), 0, 0, 0, k, .004);
    const ekran = tuval(128, 48, (c, w, h) => { c.fillStyle = '#a7f3d0'; c.fillRect(0, 0, w, h); c.fillStyle = '#14532d'; c.font = 'bold 34px monospace';
      c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText('3,14', w - 8, h / 2 + 2); });
    kutu(.1, .038, .003, dokulu(ekran), 0, .055, -.0125, k);
    const tus = yeni(new THREE.BoxGeometry(.022, .015, .006));
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) ekle(new THREE.Mesh(tus, P(c === 3 ? '#f97316' : '#cbd5e1', 40)), k).position.set(.042 - c * .028, .006 - r * .026, -.012);
    return {tutus: ONDE, duru: [.6, .25, 0]};
  },
  el_teleskop: ({silindir, grupla}) => {
    const k = grupla(); k.rotation.x = -1.0;   // ileri ve biraz yukarı bakar
    silindir(.02, .2, P('#3b82f6', 60), 0, .05, 0, k);
    silindir(.026, .07, P('#1e3a8a', 60), 0, .17, 0, k);
    silindir(.022, .003, P('#93c5fd', 120), 0, .2055, 0, k);   // mercek
    silindir(.013, .07, P('#1e3a8a', 60), 0, -.085, 0, k);
    [.135, -.05].forEach(y => silindir(.0225, .012, P('#facc15', 90), 0, y, 0, k));
    return {tutus: ONDE, duru: [0, 0, .12]};
  },
  el_roket: ({parca, kure, silindir, koni, kabart, grupla, don, yeni}) => {
    parca(new THREE.LatheGeometry(v2([[0, .2], [.012, .186], [.025, .155], [.033, .11], [.036, .05], [.036, -.06], [.031, -.08], [0, -.08]]), 28), P('#e5e7eb', 60));
    kure(.014, P('#38bdf8', 120), 0, .085, -.03).scale.z = .55;
    parca(new THREE.TorusGeometry(.0145, .003, 6, 18), P('#64748b', 60), 0, .085, -.0325);
    silindir(.0365, .012, P('#ef4444', 50), 0, -.065, 0);
    const kanat = new THREE.Shape(v2([[0, 0], [.04, -.05], [.042, -.09], [0, -.06]]));
    for (let i = 0; i < 3; i++) kabart(kanat, .005, P('#ef4444', 50), .03, -.02, 0, grupla(), 0).parent.rotation.y = i * Math.PI * 2 / 3 + Math.PI / 2;
    const alev = grupla(0, -.08, 0);
    don(koni(.022, .07, yeni(new THREE.MeshBasicMaterial({color: '#f97316', transparent: true, opacity: .9})), 0, -.035, 0, alev), Math.PI);
    don(koni(.012, .045, yeni(new THREE.MeshBasicMaterial({color: '#fde047'})), 0, -.024, 0, alev), Math.PI);
    return {tutus: KALDIR, duru: [-.2, 0, .35], anim: t => alev.scale.set(1, .75 + .35 * Math.abs(Math.sin(t * 23)), 1)};
  },
  el_kupa: ({parca, silindir, don}) => {
    const altin = P('#ffd166', 90), koyu = P('#d4a017', 80), b = .045;   // sap yumrukta, kupa yukarıda
    parca(new THREE.LatheGeometry(v2([[.004, .03], [.02, .033], [.042, .05], [.058, .085], [.066, .125], [.07, .155], [.064, .155], [.059, .126], [.051, .088], [.036, .058], [0, .05]].map(([x, y]) => [x, y + b])), 32), altin);
    silindir(.011, .17, koyu, 0, -.005, 0);
    silindir(.042, .022, '#8a5a00', 0, -.096, 0, null, .048);
    [1, -1].forEach(s => don(parca(new THREE.TorusGeometry(.03, .006, 8, 16, Math.PI), koyu, s * .064, .108 + b, 0), 0, 0, -s * Math.PI / 2));
    return {tutus: KALDIR, duru: [-.1, 0, 0]};
  },
  el_rubik: ({kabart, yuvarlak, grupla, ekle, yeni}) => {
    const k = grupla(0, .115, -.02), a = .12, t = .038, tas = yeni(new THREE.BoxGeometry(.034, .034, .003));
    kabart(yuvarlak(a - .008, a - .008, .008), a - .008, P('#1f2937', 40), 0, 0, 0, k, .004);
    const R = ['#ef4444', '#facc15', '#3b82f6', '#f97316', '#22c55e', '#ffffff'];
    const yuzler = [[[0, 0, -1], ['#ef4444', '#facc15', '#3b82f6', '#f97316', '#ef4444', '#22c55e', '#facc15', '#ffffff', '#3b82f6']],   // ön: 2B'deki gibi
      [[0, 1, 0], Array(9).fill('#f8fafc')], [[-1, 0, 0], Array(9).fill('#16a34a')],
      [[1, 0, 0], [0, 2, 1, 3, 0, 5, 2, 1, 3]], [[0, 0, 1], [1, 3, 0, 2, 2, 4, 5, 0, 3]], [[0, -1, 0], [3, 1, 4, 0, 1, 2, 4, 3, 0]]];
    yuzler.forEach(([n, renkler]) => {
      const N = new THREE.Vector3(...n), U = Math.abs(n[1]) ? new THREE.Vector3(-1, 0, 0) : new THREE.Vector3().crossVectors(Y, N), V = Math.abs(n[1]) ? new THREE.Vector3(0, 0, 1) : Y;
      renkler.forEach((r, i) => { const m = ekle(new THREE.Mesh(tas, P(typeof r === 'number' ? R[r] : r, 50)), k);
        m.position.copy(N).multiplyScalar(a / 2 + .0015).addScaledVector(U, (i % 3 - 1) * t).addScaledVector(V, (1 - Math.floor(i / 3)) * t); m.quaternion.setFromUnitVectors(Z, N); });
    });
    k.rotation.set(-.35, -.6, 0);   // ön, üst ve yeşil yan görünsün
    return {tutus: ONDE, duru: [0, 0, 0]};
  },
  el_lego: ({kutu, grupla, ekle, yeni}) => {
    const k = grupla(0, .1, -.02), kir = P('#ef4444', 70), cik = yeni(new THREE.CylinderGeometry(.0155, .0155, .018, 18));
    kutu(.2, .072, .1, kir, 0, 0, 0, k);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) ekle(new THREE.Mesh(cik, kir), k).position.set(-.075 + i * .05, .045, -.025 + j * .05);
    k.rotation.set(-.2, -.35, .12);
    return {tutus: ONDE, duru: [0, 0, 0]};
  },
  el_kumanda: ({kabart, kutu, kure, silindir, grupla, don}) => {
    const S = .0048, p = (x, y) => [-(x - 169) * S, -(y - 148) * S], s = new THREE.Shape(), q = (a, b, c, d) => s.quadraticCurveTo(...p(a, b), ...p(c, d));
    s.moveTo(...p(146, 140)); q(146, 128, 158, 128); s.lineTo(...p(180, 128)); q(192, 128, 192, 140); s.lineTo(...p(196, 160)); q(197, 170, 188, 168);
    s.lineTo(...p(180, 158)); s.lineTo(...p(158, 158)); s.lineTo(...p(150, 168)); q(141, 170, 142, 160); s.closePath();   // 2B çizimin dış çizgisi
    const k = grupla(-.105, .075, 0), on = -.024;   // sol tutamak yumrukta
    kabart(s, .03, P('#334155', 40), 0, 0, 0, k, .008);
    kutu(.03, .01, .006, '#e2e8f0', ...p(157, 141), on, k); kutu(.01, .03, .006, '#e2e8f0', ...p(157, 141), on, k);
    [[182, 136, '#22c55e'], [188, 142, '#ef4444'], [176, 142, '#3b82f6'], [182, 148, '#facc15']].forEach(([x, y, r]) => { kure(.0085, P(r, 90), ...p(x, y), on, k).scale.z = .5; });
    [[163, 149], [175, 149]].forEach(([x, y]) => { don(silindir(.011, .012, '#0f172a', ...p(x, y), on, k), Math.PI / 2); don(silindir(.0095, .003, P('#64748b', 40), ...p(x, y), on - .007, k), Math.PI / 2); });
    return {tutus: ONDE, duru: [.9, 0, 0]};
  },
  el_lego_robot: ({kabart, yuvarlak, kutu, kure, silindir, grupla, don}) => {
    const k = grupla(0, .13, -.02);
    kabart(yuvarlak(.17, .145, .022), .085, P('#f8fafc', 50), 0, 0, 0, k, .008);
    kutu(.108, .072, .004, P('#1e293b', 80), 0, .02, -.051, k);
    ['gyyg', 'yygy', 'ygyy'].forEach((satir, r) => [...satir].forEach((c, i) => { kure(.0065, P(c === 'y' ? '#facc15' : '#475569', 60), .036 - i * .024, .042 - r * .022, -.053, k).scale.z = .4; }));
    don(silindir(.013, .006, P('#facc15', 60), 0, -.045, -.051, k), Math.PI / 2);
    [1, -1].forEach(s => { don(silindir(.045, .03, P('#1f2937', 15), s * .1, -.07, 0, k, .045, 24), 0, 0, Math.PI / 2); don(silindir(.018, .034, P('#facc15', 60), s * .1, -.07, 0, k), 0, 0, Math.PI / 2); });
    kutu(.022, .12, .022, P('#facc15', 60), -.088, .1, 0, k);
    return {tutus: ONDE, duru: [.15, -.3, 0]};
  },
  el_hediye: ({kutu, kure, parca, grupla, don}) => {
    const k = grupla(0, .11, -.02), sari = P('#facc15', 60);
    kutu(.17, .14, .17, P('#dc2626', 30), 0, 0, 0, k); kutu(.186, .04, .186, P('#ef4444', 30), 0, .085, 0, k);
    kutu(.03, .142, .172, sari, 0, 0, 0, k); kutu(.172, .142, .03, sari, 0, 0, 0, k);
    kutu(.03, .042, .188, sari, 0, .085, 0, k); kutu(.188, .042, .03, sari, 0, .085, 0, k);
    [1, -1].forEach(s => don(parca(new THREE.TorusGeometry(.032, .009, 8, 18), sari, s * .03, .13, 0, k), 0, s * .5, s * -.6).scale.set(1, .7, 1));
    kure(.016, sari, 0, .112, 0, k);
    return {tutus: ONDE, duru: [0, .45, 0]};
  },
  el_baston: ({parca, kure, tuval, dokulu}) => {
    const yol = new THREE.CatmullRomCurve3([[0, -.2], [0, 0], [0, .15], [-.012, .2], [-.045, .224], [-.08, .2], [-.093, .16], [-.09, .14]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
    const serit = tuval(128, 32, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#dc2626';   // eğik şerit: sarmal olur
      for (let x = -32; x < w + 32; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 14, 0); c.lineTo(x + 46, h); c.lineTo(x + 32, h); c.fill(); } }, [6, 1]);
    parca(new THREE.TubeGeometry(yol, 64, .013, 12), dokulu(serit, 80));
    kure(.013, P('#ffffff', 80), 0, -.2, 0); kure(.013, P('#dc2626', 80), -.09, .14, 0);
    return {tutus: KALDIR, duru: [-.1, 0, .1]};
  },
  el_karkure: ({silindir, kure, koni, parca, grupla, saydam}) => {
    const k = grupla(0, .045, -.02);
    silindir(.052, .034, P('#92400e', 40), 0, 0, 0, k, .058, 24);
    silindir(.066, .014, P('#78350f', 40), 0, -.022, 0, k, .068, 24);
    parca(new THREE.SphereGeometry(.058, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#ffffff', 0, .017, 0, k).scale.y = .35;
    koni(.024, .065, '#16a34a', 0, .065, 0, k, 12);
    kure(.007, P('#facc15', 90), 0, .1, 0, k);
    const kar = Array.from({length: 12}, (_, i) => ({m: kure(.0035, '#ffffff', 0, 0, 0, k), a: i * 2.4, r: .015 + (i % 4) * .011, f: i / 12}));
    parca(new THREE.SphereGeometry(.076, 28, 20), saydam('#e0f2fe', .28, 120), 0, .085, 0, k).renderOrder = 2;
    return {tutus: ONDE, duru: [0, 0, 0], anim: t => kar.forEach(({m, a, r, f}) => {
      const y = ((f - t * .12) % 1 + 1) % 1; m.position.set(Math.cos(a + t * .3) * r, .03 + y * .1, Math.sin(a + t * .3) * r); })};
  },
  kral_asa: ({silindir, kure, kabart, yildiz}) => {
    const altin = P('#facc15', 90);
    silindir(.009, .52, P('#b45309', 50), 0, .1, 0);
    [-.1, .3].forEach(y => silindir(.013, .02, altin, 0, y, 0));
    kure(.042, altin, 0, .38, 0); kure(.013, altin, 0, .432, 0);
    [-1, 1].forEach(z => kabart(yildiz(.026, .011), .006, P('#ef4444', 60), 0, .38, z * .04));
    return {tutus: KALDIR, duru: [-.1, 0, .12]};
  },
  kitap: a => kitap(a, '#2563eb', .035, [[.04, .09], [.015, .09]]),
  defter: a => kitap(a, '#10b981', .02, [[.04, .095], [.018, .095], [-.004, .065]], '#065f46', true),
  dosya: ({kutu, grupla}) => {
    const k = grupla(.08, -.1, 0);   // panonun köşesi yumrukta
    kutu(.19, .25, .006, P('#f59e0b', 30), 0, 0, 0, k);
    kutu(.165, .2, .0012, '#ffffff', 0, -.015, -.0035, k);
    [.05, .025, 0, -.025, -.05, -.075].forEach((y, i) => kutu(i % 3 === 2 ? .08 : .12, .005, .0008, '#cbd5e1', 0, y, -.0045, k));
    kutu(.07, .028, .014, P('#94a3b8', 80), 0, .118, -.004, k);
    return {tutus: YANDA, duru: [0, 1.1, 0]};
  }
};
export const MODELLI = Object.keys(MODEL);

// g grubuna parça ekleyen araçlar (giysi3b.js de kullanır). yeni(x): atılacaklara ekler. doku(svg, x0, y0, w, h): svg'nin bir kısmından doku.
export function araclar(g, yeni, doku){
  const ekle = (m, ust) => { (ust || g).add(m); return m; };
  const parca = (geo, renk, x = 0, y = 0, z = 0, ust) => { const m = ekle(new THREE.Mesh(yeni(geo), typeof renk === 'string' ? mat(renk) : renk), ust); m.position.set(x, y, z); return m; };
  return {ekle, parca, yeni, doku,
    don: (m, rx = 0, ry = 0, rz = 0) => { m.rotation.set(rx, ry, rz); return m; },
    kutu: (w, h, d, renk, x, y, z, ust) => parca(new THREE.BoxGeometry(w, h, d), renk, x, y, z, ust),
    silindir: (r, h, renk, x, y, z, ust, r2 = r, n = 16) => parca(new THREE.CylinderGeometry(r, r2, h, n), renk, x, y, z, ust),
    kure: (r, renk, x, y, z, ust) => parca(new THREE.SphereGeometry(r, 20, 14), renk, x, y, z, ust),
    koni: (r, h, renk, x, y, z, ust, n = 16) => parca(new THREE.ConeGeometry(r, h, n), renk, x, y, z, ust),
    // a'dan b'ye çubuk
    cubuk: (p1, p2, r, renk, ust) => { const A = new THREE.Vector3(...p1), d = new THREE.Vector3(...p2).sub(A);
      const m = parca(new THREE.CylinderGeometry(r, r, d.length(), 10), renk, 0, 0, 0, ust); m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(Y, d.normalize()); return m; },
    grupla: (x = 0, y = 0, z = 0, ust) => { const k = ekle(new THREE.Group(), ust); k.position.set(x, y, z); return k; },
    yildiz: (R, r) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const u = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(u) * q, Math.sin(u) * q); } return s; },
    // Şekli z boyunca kalınlaştırır (ortası z = 0), kenarlar pahlı.
    kabart: (sekil, derin, renk, x, y, z, ust, pah = derin * .3) => { const geo = new THREE.ExtrudeGeometry(sekil, {depth: derin, bevelEnabled: pah > 0, bevelThickness: pah, bevelSize: pah, bevelSegments: 2, curveSegments: 10});
      geo.translate(0, 0, -derin / 2); return parca(geo, renk, x, y, z, ust); },
    yuvarlak: (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
      s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; },
    tuval: (w, h, ciz, tekrar) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); ciz(g, w, h);
      const t = yeni(new THREE.CanvasTexture(c)); geriCiz(c, () => ciz(g, w, h), t); t.colorSpace = THREE.SRGBColorSpace; if (tekrar) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...tekrar); } return t; },
    dokulu: (map, parlak = 0) => yeni(parlak ? new THREE.MeshPhongMaterial({map, shininess: parlak, specular: '#555555'}) : new THREE.MeshLambertMaterial({map})),
    saydam: (renk, opak, parlak = 100) => yeni(new THREE.MeshPhongMaterial({color: renk, transparent: true, opacity: opak, shininess: parlak, specular: '#ffffff', depthWrite: false, side: THREE.DoubleSide}))
  };
}
// ad: ESYA id'si ya da KENDI_EL değeri. {g, tutus, duru (gövdeye göre dönüş), anim(t)} döndürür.
export function elEsyasi(ad, yeni, doku){
  const kur = MODEL[ad]; if (!kur) return null;
  const g = new THREE.Group(), s = kur(araclar(g, yeni, doku));
  return {g, tutus: s.tutus, duru: new THREE.Quaternion().setFromEuler(new THREE.Euler(...s.duru)), anim: s.anim};
}
