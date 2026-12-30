// 3B okul bahçesi: 2B bahçenin (ortak/bahce.js, kis_senlik.js, bahce_online.js) üç boyutlu görünümü.
// Oyunların kuralları, sorular, jeton, şenlik ve çevrimiçi 2B kodunda kalır; bu dosya yerleşim tablolarını 3B bahçeye çevirir (yerlesim), her karede `bahce` nesnesini okuyup sahneyi çizer.
// Ölçü: 2B kodun birimi (px) burada sanal; 1 m = PX birim, karakter eni b = 38 birim. x_m = X0 + x / PX, z_m = y / PX.
// ortak/bahce_3b.js yükler: ac(saha) -> {gorunum(3B mi), bagla(B)}. Klasik betiklerin genel adları (bahce, ALAN, tuslar, ON...) doğrudan okunur.
import * as THREE from './three.min.js';
import {karakter3B} from './karakter3b.js';
import {okulKur, kaydirakY, KAR_KUME} from './okul3b.js';
import {gokKur} from './gok3b.js';
import {yapi3B, cam3B, sandik3B, evcil3B} from './yapilar3b.js';
import * as Y from './yerlesim3b.js';
import {hizAyari} from './hiz3b.js';
import {Yigin} from './yigin3b.js';
import {Toplu, tuval, sadelestir, aciFark, LEKE, KUTU, KURE, KONI, RENKLI, YAZI, HAFIF, bolum} from './arac3b.js';

const {PX, X0, GEN, DER} = Y, PI = Math.PI, W = Math.round(GEN * PX), H = Math.round(DER * PX);
const mx = x => X0 + x / PX, mz = y => y / PX, px = x => (x - X0) * PX, py = z => z * PX, ox = x => (x - X0) / GEN, oy = z => z / DER;
const dokunmatik = matchMedia('(pointer: coarse)').matches, sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sinir = (v, a, b) => Math.min(b, Math.max(a, v)), ras = (a, b) => a + Math.random() * (b - a);
const YAPI_VAR = typeof YAPILAR !== 'undefined';

/* ----- Yerleşim tabloları: 2B <-> 3B ----- */
const TABLO = {ALAN, BOLGE, GEZI_YOL, KANTIN, KANTIN_KAPI, OYUNCU_SINIR, KARDAN_YER, KIZAK, YER, ...(YAPI_VAR ? {HAZINE_YER} : {})};
const DUZ = JSON.parse(JSON.stringify(TABLO)), DUZ_YAPI = YAPI_VAR ? YAPILAR.map(y => [y.yer, y.ayak]) : [];
const kare4 = ([a, b, c, d]) => [ox(a), oy(b), ox(c), oy(d)], nokta = ([a, b]) => [ox(a), oy(b)], her = (o, f) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]));
const UC = {
  ALAN: her(Y.ALAN, kare4), BOLGE: her(Y.BOLGE, kare4), GEZI_YOL: Y.GEZI_YOL.map(kare4), KANTIN: kare4(Y.KANTIN), KANTIN_KAPI: nokta(Y.KANTIN_KAPI), OYUNCU_SINIR: kare4(Y.SINIR), KARDAN_YER: Y.KARDAN_YER.map(nokta),
  KIZAK: {...her(Y.KIZAK, nokta), cikSure: 4.4, kaySure: 2.6}, HAZINE_YER: Y.HAZINE.map(nokta),
  YER: {cam: nokta(Y.CAM), dogus: nokta(Y.DOGUS), okulKapi: nokta(Y.OKUL_KAPI), kardanAdam: nokta([-7.6, 13]), aydin: nokta([13.29, 5.15]), guvenlik: nokta([-32.8, 42]), ust: .025, pay: .02, payKendi: .01, soruPay: .004, kapiR: 1, kardanR: 1.7, camR: 2.5, yapiR: 2.9, yassi: 1, yapiAlt: .1, sandikR: .9, serbest: kare4([-31.3, .8, 31.2, 39.2])}
};
const doldur = (h, k) => { if (Array.isArray(h)) { h.length = 0; k.forEach(v => h.push(Array.isArray(v) ? v.slice() : v)); } else for (const a in k) if (Array.isArray(h[a])) doldur(h[a], k[a]); else h[a] = k[a]; };
function yerlesim(uc){
  for (const a in TABLO) doldur(TABLO[a], (uc ? UC : DUZ)[a]);
  if (YAPI_VAR) YAPILAR.forEach((y, i) => { [y.yer, y.ayak] = uc ? nokta(Y.YAPI[y.id]) : DUZ_YAPI[i]; });
}
// Çevrimiçi: kayıtta 2B'deki yer durur (2B görünümdeki arkadaş doğru alanda görsün). Alan içinde orantılı, dışarıda bilinen noktalara uzaklıkla ağırlıklı kaydırma.
// 3B'deki tam yer aynı sayının 4-7. basamaklarında taşınır: 2B üç basamak yazar, yani son basamaklar 0 ise karşıdaki 2B'dedir.
const esler = (() => { const l = []; for (const k in DUZ.ALAN) { const a = DUZ.ALAN[k], b = UC.ALAN[k]; [[0, 1], [2, 1], [0, 3], [2, 3]].forEach(([i, j]) => l.push([a[i], a[j], b[i], b[j]])); } [['cam'], ['dogus'], ['okulKapi']].forEach(([k]) => l.push([...DUZ.YER[k], ...UC.YER[k]])); l.push([...DUZ.KANTIN_KAPI, ...UC.KANTIN_KAPI]); return l; })();
function cevir(x, y, uce){
  const A = uce ? DUZ.ALAN : UC.ALAN, C = uce ? UC.ALAN : DUZ.ALAN;
  for (const k in A) { const [a, b, c, d] = A[k]; if (x >= a && x <= c && y >= b && y <= d) { const [e, f, g, h] = C[k]; return [e + (x - a) / (c - a) * (g - e), f + (y - b) / (d - b) * (h - f)]; } }
  let t = 0, dx = 0, dy = 0; for (const [a, b, c, d] of esler) { const [kx, ky, vx, vy] = uce ? [a, b, c, d] : [c, d, a, b], w = 1 / (((x - kx) ** 2 + (y - ky) ** 2) ** 1.5 + 1e-6); t += w; dx += w * (vx - kx); dy += w * (vy - ky); }
  return [sinir(x + dx / t, 0, .999), sinir(y + dy / t, 0, .999)];
}
export function yaz3B(x, y){ const [a, b] = cevir(x, y, false), g = (d, u) => +(Math.floor(d * 1000) / 1000 + Math.max(1, Math.min(9999, Math.round(u * 9999))) / 1e7).toFixed(7); return [g(a, x), g(b, y)]; }
export function oku3B(x, y){ const c = v => { const n = Math.round(v * 1e7), q = n % 10000; return [(n - q) / 1e7, q / 9999]; }, [a, p] = c(x), [b, q] = c(y); return p && q ? [p, q] : cevir(a, b, true); }
// Sınama: 3B -> 3B tam yer; 3B -> 2B ve 2B -> 3B aynı alanda kalır
for (const k in UC.ALAN) { const or = a => [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2], ic = ([x, y], a) => x >= a[0] && x <= a[2] && y >= a[1] && y <= a[3], p = or(UC.ALAN[k]), q = yaz3B(...p), g = oku3B(...q); console.assert(Math.hypot(g[0] - p[0], g[1] - p[1]) < 2e-4 && ic(q, DUZ.ALAN[k]) && ic(oku3B(...or(DUZ.ALAN[k]).map(v => +v.toFixed(3))), UC.ALAN[k]) && q.every(v => v >= 0 && v <= 1), 'bahce3b: çevrimiçi yer çevrimi', k); }

/* ----- Yardımcı görseller ----- */
function etiket(yazi, {zemin = 'rgba(27,33,64,.86)', renk = '#fff', boy = .27, kenar = '', nokta: nk = ''} = {}){   // yazi '\n' ile iki satır olabilir (uzun söz)
  const c = document.createElement('canvas'), g = c.getContext('2d'), f = `800 44px ${YAZI}`, sat = yazi.split('\n'), ek = (sat.length - 1) * 50; g.font = f; const w = Math.ceil(Math.max(...sat.map(s => g.measureText(s).width))) + 44 + (nk ? 34 : 0); c.width = Math.min(1024, w); c.height = 68 + ek; boy *= c.height / 68;
  g.fillStyle = zemin; g.beginPath(); g.roundRect(3, 3, c.width - 6, 62 + ek, 24); g.fill(); if (kenar) { g.strokeStyle = kenar; g.lineWidth = 5; g.stroke(); } if (nk) { g.fillStyle = nk; g.beginPath(); g.arc(34, 34, 11, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); }
  g.font = f; g.fillStyle = renk; g.textBaseline = 'middle'; if (sat[1]) g.textAlign = 'center'; sat.forEach((s, i) => g.fillText(s, sat[1] ? c.width / 2 : 22 + (nk ? 34 : 0), 37 + i * 50, c.width - 44)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: t, transparent: true, depthWrite: false, fog: false})); s.renderOrder = 6; s.userData = {en: c.width / c.height * boy, boy, yazi}; s.scale.set(s.userData.en, boy, 1); return s;
}
const etiketSil = s => { if (!s) return; if (s.parent) s.parent.remove(s); s.material.map.dispose(); s.material.dispose(); };
// Parçacıklar: kıvılcım, konfeti, kar tozu
class Parcaciklar {
  constructor(sahne, n, mat, yercekimi, sonum){ this.n = n; this.i = 0; this.g = yercekimi; this.s = sonum; this.p = new Float32Array(n * 3).fill(-999); this.v = new Float32Array(n * 3); this.c = new Float32Array(n * 3); this.c0 = new Float32Array(n * 3); this.o = new Float32Array(n); this.om = new Float32Array(n).fill(1); this.canli = 0;
    this.geo = new THREE.BufferGeometry(); this.geo.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); this.geo.setAttribute('color', new THREE.BufferAttribute(this.c, 3)); this.ag = new THREE.Points(this.geo, new THREE.PointsMaterial(Object.assign({vertexColors: true, transparent: true, depthWrite: false, fog: false}, mat))); this.ag.frustumCulled = false; this.ag.visible = false; sahne.add(this.ag); }
  at(x, y, z, vx, vy, vz, omur, renk){ const i = this.i = (this.i + 1) % this.n; this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3); R.set(renk); this.c0.set([R.r, R.g, R.b], i * 3); this.o[i] = this.om[i] = omur; this.ag.visible = true; }
  adim(dt, yanip = false){ if (!this.ag.visible) return; const k = Math.pow(this.s, dt); let n = 0; for (let i = 0; i < this.n; i++) { if (this.o[i] <= 0) continue; this.o[i] -= dt; const j = i * 3; if (this.o[i] <= 0) { this.p[j + 1] = -999; continue; } n++; this.v[j + 1] -= this.g * dt; for (let a = 0; a < 3; a++) { this.v[j + a] *= k; this.p[j + a] += this.v[j + a] * dt; } const f = yanip ? Math.min(1, this.o[i] / this.om[i] * 1.6) * (this.o[i] < .5 ? .6 + .4 * Math.sin(this.o[i] * 60 + i) : 1) : 1; for (let a = 0; a < 3; a++) this.c[j + a] = this.c0[j + a] * f; } this.geo.attributes.position.needsUpdate = this.geo.attributes.color.needsUpdate = true; this.ag.visible = n > 0; }
}
const R = new THREE.Color(), V3 = new THREE.Vector3();
const KIZAK_GEO = (() => { const T = new Toplu(); [-.2, .2].forEach(x => { T.cubuk([x, .05, .45], [x, .05, -.42], .022, '#8a5a30'); T.cubuk([x, .05, -.42], [x, .24, -.58], .022, '#8a5a30'); [-.25, .28].forEach(z => T.cubuk([x, .05, z], [x, .2, z], .018, '#8a5a30')); }); for (let i = 0; i < 4; i++) T.kutu(-.25 + i * .13, .2, -.45, -.14 + i * .13, .235, .45, '#dc2626'); T.cubuk([-.2, .24, -.58], [.2, .24, -.58], .02, '#facc15'); return T.geometri(); })();
const TOP_CIZ = {
  futbol: (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); g.fillStyle = '#1f2937'; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc((i + (j % 2) * .5) * w / 5, (j + .5) * w / 4, w * .05, 0, 7); g.fill(); } },
  basket: (g, w) => { g.fillStyle = '#ee7b22'; g.fillRect(0, 0, w, w); g.strokeStyle = '#5b2408'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, w / 2); g.lineTo(w, w / 2); [0, .25, .5, .75].forEach(k => { g.moveTo(k * w, 0); g.lineTo(k * w, w); }); g.stroke(); },
  voleybol: (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#facc15' : '#2563eb'; g.fillRect(i * w / 6, 0, w / 12, w); } }
};

/* ----- Sahne ----- */
export function ac(saha, {vazgec}){
  const tuvalEl = document.createElement('canvas'); tuvalEl.className = 'uc3b uc-tuval'; tuvalEl.setAttribute('aria-label', 'Üç boyutlu okul bahçesi'); let kopma = 0, kopT = 0;
  // Ekran kartı bağlantısı uykudan dönünce ya da sürücü yenilenince kopabilir: tarayıcı geri verirse kaldığı yerden sürer, 8 saniyede gelmezse ya da sık sık koparsa 2B açılır
  const kopBekle = () => { clearTimeout(kopT); kopT = setTimeout(() => document.hidden ? kopBekle() : vazgec('Üç boyutlu görünüm kapandı.'), 8000); };
  tuvalEl.addEventListener('webglcontextlost', e => { e.preventDefault(); if (++kopma > 3) vazgec('Üç boyutlu görünüm kapandı.'); else kopBekle(); });
  tuvalEl.addEventListener('webglcontextrestored', () => { clearTimeout(kopT); gok.gunes.shadow.needsUpdate = true; hiz.yeni(); });
  // Telefon ve tablette (HAFIF) kenar yumuşatma ve gölge haritası yok, çözünürlük düşük: Samsung S25'te bahçe ilk kareleri çizerken sekme çöktü (2026-12-28)
  bolum('kur ekran kartı'); const ren = new THREE.WebGLRenderer({canvas: tuvalEl, antialias: !HAFIF, powerPreference: 'high-performance'});
  ren.shadowMap.enabled = !HAFIF; ren.shadowMap.type = THREE.PCFShadowMap; ren.toneMapping = THREE.NeutralToneMapping;
  const piksel = new Uint8Array(4), hiz = hizAyari(Math.min(devicePixelRatio || 1, HAFIF ? 1.25 : dokunmatik ? 1.5 : 1.75), () => { const g = ren.getContext(), t = performance.now(); ren.render(sahne, kam); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, piksel); return performance.now() - t; });   // piksel okumak kartın bitirmesini bekletir
  bolum('kur gök'); const sahne = new THREE.Scene(), kam = new THREE.PerspectiveCamera(55, 1, .15, 620), gok = gokKur(sahne, true), okul = okulKur(sahne); if (HAFIF) gok.gunes.shadow.mapSize.set(1024, 1024);   // 4096'lık gölge haritası tek başına 64 MB
  // Telefonda karakterler toplanmaz (BatchedMesh çoklu çizim Adreno ekran kartlarında çökme yapabiliyor; S25 karakterler kurulurken çöktü): her parça kendi çizimi
  const yigin = HAFIF ? {ekle: () => [], guncelle(){}, sil(){}} : new Yigin(sahne);
  // Çökme izi: ilk 900 karede her kare çizilmeden önce 'kare/kurulan kişi' yazılır; sayfa çökerse ortak/bahce_3b.js bir dahaki açılışta mesajda gösterir
  const AYRINTI = 'bahce_3b_ayrinti'; let kareNo = 0, kurulan = 0; bolum('kur sahne');
  let acik = false, B = null, kisiler = new Map(), hayvanlar = new Map(), uzaklar = new Map(), kizaklar = new Map(), adamlar = [], yapilar = [], sandiklar = new Map(), cemberler = [], noel = null, gorevli = [], olcu = '';

  // Park aletlerinin hareketli parçaları
  const SAL = Y.PARK.sal, salincak = SAL.x.map(x => { const g = new THREE.Group(), T = new Toplu(); [-.24, .24].forEach(d => T.cubuk([d, 0, 0], [d, -SAL.ip, 0], .014, '#475569')); T.kutu(-.3, -SAL.ip - .05, -.15, .3, -SAL.ip, .15, '#facc15'); g.add(T.ag(RENKLI, false)); g.position.set(x, SAL.ust, SAL.z); sahne.add(g); return g; });
  const TH = Y.PARK.tah, tahta = (() => { const g = new THREE.Group(), T = new Toplu(); T.kutu(-TH.kol, -.05, -.15, TH.kol, .04, .15, '#22c55e'); [-1, 1].forEach(s => { T.cubuk([s * (TH.kol - .55), .04, 0], [s * (TH.kol - .55), .34, 0], .025, '#e2e8f0'); T.cubuk([s * (TH.kol - .55), .34, -.16], [s * (TH.kol - .55), .34, .16], .025, '#e2e8f0'); T.kutu(s * (TH.kol - .22) - .17, .04, -.17, s * (TH.kol - .22) + .17, .075, .17, '#dc2626'); }); g.add(T.ag(RENKLI, false)); g.position.set(TH.x, TH.orta, TH.z); sahne.add(g); return g; })();
  const toplar = her({futbol: .14, basket: .15, voleybol: .14}, r => { const m = new THREE.Mesh(KURE, null); m.scale.setScalar(r); m.visible = false; sahne.add(m); return m; }); for (const k in toplar) toplar[k].material = new THREE.MeshLambertMaterial({map: tuval(128, 128, TOP_CIZ[k])});
  // Ayak altı gölgeleri (gölge haritası durağan, yalnız binayı ve ağaçları kapsar)
  const golge = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), new THREE.MeshBasicMaterial({map: LEKE, color: '#0b1a33', transparent: true, opacity: .62, depthWrite: false}), 140), gM = new THREE.Matrix4(); golge.frustumCulled = false; golge.count = 0; sahne.add(golge);
  const golgele = (x, z, r) => { if (golge.count < 140) golge.setMatrixAt(golge.count++, gM.makeScale(r, 1, r).setPosition(x, Y.tepeY(x, z) + .045, z)); };
  const karTopu = Array.from({length: 8}, () => { const m = new THREE.Mesh(KURE, new THREE.MeshLambertMaterial({color: '#fff'})); m.scale.setScalar(.1); m.visible = false; sahne.add(m); return m; });
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .95), new THREE.MeshLambertMaterial({map: tuval(256, 128, (g, w, h) => { g.fillStyle = '#b91c1c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fde68a'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); })})); m.rotation.x = -PI / 2; m.position.set(Y.KANTIN_KAPI[0], .03, Y.KANTIN_KAPI[1]); sahne.add(m); }   // kantin paspası
  const halka = new THREE.Mesh(new THREE.RingGeometry(.4, .54, 40), new THREE.MeshBasicMaterial({color: '#ffd23f', transparent: true, opacity: .9, depthWrite: false})); halka.rotation.x = -PI / 2; sahne.add(halka);
  const varis = new THREE.Mesh(new THREE.RingGeometry(.2, .3, 28), new THREE.MeshBasicMaterial({color: '#fff', transparent: true, opacity: .9, depthWrite: false})); varis.rotation.x = -PI / 2; varis.visible = false; sahne.add(varis);
  bolum('kur çam'); const cam = cam3B(); cam.grup.position.set(Y.CAM[0], 0, Y.CAM[1]); sahne.add(cam.grup); let camEt = null;
  bolum('kur parçacık'); const kivilcim = new Parcaciklar(sahne, 4200, {size: 1.05, map: LEKE, blending: THREE.AdditiveBlending}, 2.6, .32), konfeti = new Parcaciklar(sahne, 900, {size: .13}, 1.1, .35), toz = new Parcaciklar(sahne, 260, {size: .42, map: LEKE, opacity: .85}, 2, .25);
  let roketler = [], bakis = 0, gokT = 0, gokK = 0, hava = {gece: 0, kizil: 0}, havaT = 0;   // hava: günün saati (gunes.js), dakikada bir yenilenir
  // Kar yağışı kamerayla gezen bir kutuda; taneler kutudan çıkınca karşı yüzden girer
  const KN = Math.round((dokunmatik ? 650 : 1300) * (sakin ? .25 : 1)), KK = [30, 15, 30], karP = new Float32Array(KN * 3).map((_, i) => Math.random() * KK[i % 3]), karV = new Float32Array(KN).map(() => ras(.7, 1.6) * (sakin ? .4 : 1)), karG = new THREE.BufferGeometry(); karG.setAttribute('position', new THREE.BufferAttribute(karP, 3)); const karA = new THREE.Points(karG, new THREE.PointsMaterial({size: .085, map: LEKE, color: '#fff', transparent: true, depthWrite: false, fog: false})); karA.frustumCulled = false; sahne.add(karA);
  function karAdim(dt, t){ const m = [kam.position.x - KK[0] / 2, Math.max(0, kam.position.y - KK[1] / 2), kam.position.z - KK[2] / 2]; for (let i = 0; i < KN; i++) { const j = i * 3; karP[j + 1] -= karV[i] * dt; karP[j] += Math.sin(t * .8 + i) * .35 * dt; for (let a = 0; a < 3; a++) { const u = (karP[j + a] - m[a]) % KK[a]; karP[j + a] = m[a] + (u < 0 ? u + KK[a] : u); } } karG.attributes.position.needsUpdate = true; }

  /* Çarpışma */
  const carp = (x, z, r, h = .5) => { for (const [a, b, c, d, e] of okul.engel) if (e >= h && x > a - r && x < c + r && z > b - r && z < d + r) return true; for (const l of [okul.daire, cemberler]) for (const [a, b, c, e] of l) if (e >= h && (x - a) ** 2 + (z - b) ** 2 < (r + c) ** 2) return true; return false; };
  // İçine girdiği engelden en yakın kenara iter; döner: itildi mi
  function it(o, r){ let x = mx(o.x), z = mz(o.y), k = false;
    for (const [a, b, c, d, e] of okul.engel) if (e >= .5 && x > a - r && x < c + r && z > b - r && z < d + r) { const u = [x - a + r, c + r - x, z - b + r, d + r - z], m = u.indexOf(Math.min(...u)); if (m === 0) x = a - r; else if (m === 1) x = c + r; else if (m === 2) z = b - r; else z = d + r; k = true; }
    for (const l of [okul.daire, cemberler]) for (const [a, b, c, e] of l) { const dx = x - a, dz = z - b, m = Math.hypot(dx, dz) || .01; if (e >= .5 && m < r + c) { const s = (r + c) / m, y = .012; x = a + dx * s - dz * y; z = b + dz * s + dx * y; k = true; } }   // yanından kayarak dolansın
    if (k) { o.x = px(x); o.y = py(z); } return k; }

  /* Kişiler */
  function kisiYap(o, giy, ad, {boy = 1, ...ek} = {}){ const v = {o, giy, x: mx(o.x), z: mz(o.y), yon: ras(-PI, PI), faz: ras(0, 6), guc: 0, k: null, boy, hiz: 0, ad: ad ? etiket(ad, ek) : null, balon: null}; if (v.ad) sahne.add(v.ad); return v; }
  // Kral ve kraliçenin ışıltısı (2B'deki kr-isik, kr-yildiz): altın hale ve yükselen yıldızlar. Eklemeli karışım (Additive) gündüz karda görünmez, onun için düz karışım.
  const HALE = tuval(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); [[0, .95, '255,232,120'], [.4, .75, '255,205,50'], [.65, .32, '255,190,40'], [.85, .08, '255,190,40'], [1, 0, '255,190,40']].forEach(([k, a, c]) => r.addColorStop(k, `rgba(${c},${a})`)); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const PIRILTI = tuval(64, 64, (g, w) => { g.translate(w / 2, w / 2); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, R = i % 2 ? 6 : 26; g.lineTo(Math.cos(a) * R, Math.sin(a) * R); } g.closePath(); g.shadowColor = '#f59e0b'; g.shadowBlur = 8; g.fillStyle = '#fff3a3'; g.fill(); g.strokeStyle = '#f59e0b'; g.lineWidth = 2; g.stroke(); });
  function kisiKur(v){ kurulan++; const k = v.k = karakter3B(v.giy); k.grup.remove(k.golge); sadelestir(k.grup, k.oynar); v.parca = yigin.ekle(k); if (typeof KRALIYET !== 'undefined' && KRALIYET.has(v.giy.karakter)) { v.isik = [0, 1, 2, 3, 4, 5].map(i => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: i ? PIRILTI : HALE, transparent: true, depthWrite: false, toneMapped: false})); s.scale.setScalar(i % 2 ? .34 : .24); s.position.y = .85; k.grup.add(s); return s; }); } sahne.add(k.grup); }
  function kisiSil(v){ etiketSil(v.ad); etiketSil(v.balon); if (v.k) { yigin.sil(v.parca); sahne.remove(v.k.grup); v.k.grup.traverse(m => { if (m.userData.toplu) m.geometry.dispose(); }); v.k.sil(); } }
  function kisiCiz(v, d, dt, t){   // d: {x, y, z, yon, rx, rz, otur, egil, at, sevinc, gor}
    v.gor = d.gor !== false; const uz = Math.hypot(v.x - kam.position.x, v.z - kam.position.z); v.uzak = uz;
    if (d.yon !== undefined) v.yon += aciFark(d.yon - v.yon) * Math.min(1, dt * (d.ani ? 60 : 9));
    if (v.k) { const g = v.k.grup; g.visible = v.gor; if (v.gor) { const zip = d.sevinc && !d.otur ? Math.abs(Math.sin(t * 7 + v.faz0)) * .38 : 0, s = v.boy; g.position.set(d.x ?? v.x, (d.y || 0) + zip, d.z ?? v.z); g.rotation.set(d.rx || 0, v.yon, d.rz || 0, 'YXZ'); g.scale.set(s, s * (1 - .26 * (v.egil = (v.egil || 0) + ((d.egil ? 1 : 0) - (v.egil || 0)) * Math.min(1, dt * 12))), s);
      if (uz < 26 || (v.say = (v.say || 0) + 1) % 4 === 0) v.k.poz(d.sevinc ? t * 5 : v.faz, v.guc, kam, d); if (v.isik) v.isik.forEach((s, i) => { if (i) { const a = t * 1.1 + i * PI * .4, p = (t * .38 + i / 5) % 1; s.position.set(Math.cos(a) * .62, .15 + 1.7 * p, Math.sin(a) * .62); s.material.opacity = Math.min(1, 1.6 * Math.sin(p * PI)); } else { const n = 1 + .09 * Math.sin(t * 2.86); s.scale.set(2.1 * n, 2.6 * n, 1); } }); } }
    const bas = (d.y || 0) + (v.k ? 1.62 : 1.2) * v.boy * (d.egil ? .8 : 1) - (d.otur ? .1 : v.o.ic ? .15 : 0), ol = v.o.ic ? 1.4 : sinir(uz / 7, .85, 2.4);   // kantincinin adı sabit boyda: uzaktan da başıyla tentenin arasına sığar
    if (v.gor) golgele(d.x ?? v.x, d.z ?? v.z, .62 * v.boy);
    if (v.ad) { v.ad.visible = v.gor && uz < 30 && (uz > 2.2 || v.o === B.P); v.ad.position.set(d.x ?? v.x, bas + .12 * ol, d.z ?? v.z); v.ad.scale.set(v.ad.userData.en * ol, v.ad.userData.boy * ol, 1); v.ad.material.opacity = sinir((30 - uz) / 8, 0, 1); }
    if (v.balon) { v.balon.position.set(d.x ?? v.x, bas + (.34 + v.balon.userData.boy / 2) * ol, d.z ?? v.z); v.balon.scale.set(v.balon.userData.en * ol, v.balon.userData.boy * ol, 1); }
  }
  // Konumdan hız, yürüyüş evresi ve yön
  function yuru(v, x, z, dt){ const dx = x - v.x, dz = z - v.z, m = Math.hypot(dx, dz); v.x = x; v.z = z; if (m > 2.5 || dt <= 0) { v.hiz = 0; return; } v.hiz += (m / dt - v.hiz) * Math.min(1, dt * 10); v.guc += (sinir(v.hiz / 1.8, 0, 1) - v.guc) * Math.min(1, dt * 10); v.faz += dt * (2 + v.hiz * 3.4) * (v.guc > .05 ? 1 : 0); return v.hiz > .35 && m > .001 ? Math.atan2(-dx, -dz) : undefined; }
  const yonel = (v, x, z) => Math.atan2(-(x - v.x), -(z - v.z));
  const ikiSatir = y => { if (y.length < 30) return y; const o = y.length / 2, i = [...y].reduce((e, h, k) => h === ' ' && Math.abs(k - o) < Math.abs(e - o) ? k : e, -99); return i < 0 ? y : y.slice(0, i) + '\n' + y.slice(i + 1); };
  function balonla(v, b, now){ const y = b && now < b.bitis ? b.yazi : ''; if (v.balonYazi === y) return; v.balonYazi = y; etiketSil(v.balon); v.balon = null; if (y) { v.balon = etiket(ikiSatir(y), {zemin: '#ffffff', renk: '#0f172a', boy: /\p{L}/u.test(y) ? .36 : .55, kenar: '#93c5fd'}); v.balon.renderOrder = 8; sahne.add(v.balon); } }

  function ogrenciDurum(o, v, dt, t, sevinc){
    const x = mx(o.x), z = mz(o.y), h = Y.tepeY(x, z), yon = yuru(v, x, z, dt);
    if (o.uc) { v.guc = 0; return {...o.uc, otur: o.uc.otur !== false, sevinc}; }
    const d = {yon, y: h, gor: !o.el.classList.contains('bo-gizli'), egil: o.el.classList.contains('egil'), sevinc};
    if (o.cikis || o.giris) { return d; }
    if (o.akt === 'paten' && o.pa != null) { v.guc = .3; v.faz += dt * 2.5; d.rz = -.1; if (o.spin > 0) { d.yon = v.yon + dt * 11; d.ani = true; } }
    else if (o.akt === 'kartopu' && o.kt) { if (yon === undefined || v.hiz < .6) d.yon = o.takim ? 0 : PI; if (o.kt.d === 'kalk') d.at = sinir(.5 - o.kt.s / .6, 0, .5); else if (o.kt.d === 'at') d.at = sinir(.5 + (.5 - o.kt.s) * 1.4, .5, 1); if (o.vur > 0) d.rz = Math.sin(o.vur * 40) * .22; if (d.at >= .9) d.at = null; }
    else if (o.akt === 'kardan' && o.ksp >= 0 && B.kis.adam[o.ksp] && v.hiz < .5) { const a = B.kis.adam[o.ksp]; d.yon = yonel(v, mx(a.x), mz(a.y)); if (B.kis.adam[o.ksp].evre < 4) { v.guc = .35; v.faz += dt * 6; } }
    else if (o.akt === 'kizak' && o.kz) { const kd = o.kz.d; if (kd === 'kay' || kd === 'sira') { const e = kd === 'kay' ? 1 : 0, eg = Math.atan((Y.tepeY(x, z + .25) - Y.tepeY(x, z - .25)) / .5); d.yon = PI; d.rx = eg; d.otur = true; d.egil = false; d.y = h + .24 - (v.k ? v.k.oturY : .3) * v.boy + (e ? .02 * Math.sin(t * 40) : 0); v.guc = 0; } }
    else if (['futbol', 'basket', 'voleybol'].includes(o.akt) && v.hiz < .5 && B.toplar[o.akt]) { const p = B.toplar[o.akt]; d.yon = yonel(v, mx(p.x), mz(p.y)); if (o.akt !== 'futbol' && p.ucus && p.ucus.alan === o && p.ucus.t > .75) d.sevinc = true; }
    return d;
  }

  /* 2B kodun yerine geçen parçalar (yalnız 3B açıkken) */
  const gec = (ad, f) => { const asil = window[ad]; if (typeof asil !== 'function') return; window[ad] = (...a) => acik ? f(asil, ...a) : asil(...a); };
  gec('bahceOlcu', () => [W, H]); gec('zeminSvg', () => '');
  gec('potaYeri', () => { const [, z0, x1, z1] = Y.ALAN.basket, z = z0 + .45 * (z1 - z0), x = x1 - .9 - 1.4; return {x: px(x), yer: py(z), ust: py(z), hx: px(x), hy: py(z)}; });
  gec('engelde', (_, b, x, y) => carp(mx(x), mz(y), .32));
  gec('ayrilYer', (_, o, w, h, eski) => { const e = {basket: [17.1, 13, -PI / 2], voleybol: [18.4, 25, -PI / 2], futbol: [-4.9, 27, PI / 2], kartopu: [-10.6, 13, PI / 2], kardan: [4.6, 13.2, PI / 2 * -1], paten: [3.5, 26, -PI / 2], kizak: [-24.4, 33.9, PI / 2], salincak: [18.1, 34.4, -PI / 2], kaydirak: [18.1, 34.4, -PI / 2], tahterevalli: [18.1, 36.4, -PI / 2]}[eski]; if (e) { o.x = px(e[0]); o.y = py(e[1]); yon = e[2]; } });
  gec('puf', (_, b, x, y) => { const h = Y.tepeY(mx(x), mz(y)); for (let i = 0; i < 14; i++) toz.at(mx(x) + ras(-.2, .2), h + ras(.3, .8), mz(y) + .5 + ras(-.2, .2), ras(-1.6, 1.6), ras(.3, 2.4), ras(-1.6, 1.6), ras(.4, .8), '#ffffff'); });
  gec('parkAdim', (_, b, now, dt) => parkAdim3(b, now, dt)); gec('evcilAdim', () => {}); gec('oyuncuYuru', (_, b, o, dt) => oyuncuAdim(b, o, dt)); gec('karYag', (_, b, now, dt) => kare(b, now, dt)); gec('fisekAdim', (_, b, dt) => fisek3(b, dt));
  gec('onYer', (_, x, y) => yaz3B(x, y)); gec('onOku', (_, x, y) => oku3B(x, y));
  gec('camCiz', (asil, b) => { asil(b); if (b === B) camYenile(b); }); gec('yapiCiz', (asil, b) => { asil(b); yapiYenile(b); });
  gec('oyuncuAvatarYenile', asil => { asil(); if (bahce && B === bahce && kisiler.has(B.P)) { kisiSil(kisiler.get(B.P)); kisiler.delete(B.P); } });

  function parkAdim3(b, now, dt){
    const P = b.park, t = now / 1000, K = Y.PARK.kay; b.ogr.forEach(o => { o.uc = null; });
    P.sal.forEach((s, i) => { const o = s.o; if (o) { if ((o.salT += dt) > o.salSure) { o.salT = 0; o.salSure = ras(5, 9); o.hedefA = ras(.25, .65); } o.salA += (o.hedefA - o.salA) * Math.min(1, dt * .6); }
      const th = o ? o.salA * Math.sin(t * 2.2 + i * 1.7) : Math.sin(t * .9 + i * 2) * .05; salincak[i].rotation.x = th; if (!o) return; const v = kisiler.get(o), c = Math.cos(th), sn = Math.sin(th), L = SAL.ip + oturma(v), x = SAL.x[i]; o.sabit = true; o.x = px(x); o.y = py(SAL.z - sn * SAL.ip); o.don = 0; o.uc = {x, y: SAL.ust - c * L, z: SAL.z - sn * L, rx: th, yon: 0}; });
    const fi = Math.sin(t * 1.5) * .3 * (P.tah.sol || P.tah.sag ? 1 : 0) + (P.tah.sol || P.tah.sag ? 0 : .3); tahta.rotation.z = fi;
    [[P.tah.sol, -1], [P.tah.sag, 1]].forEach(([o, k]) => { if (!o) return; const v = kisiler.get(o), r = k * (TH.kol - .22), x = TH.x + Math.cos(fi) * r, y = TH.orta + Math.sin(fi) * r + .07 - oturma(v); o.sabit = true; o.x = px(x); o.y = py(TH.z); o.don = 0; o.uc = {x, y, z: TH.z, yon: k * PI / 2, rx: -k * fi}; });
    b.ogr.filter(o => o.rol === 'kay').forEach(o => {
      if (o.kd === 'git') { o.tx = px(K.dip[0] - .55); o.ty = py(K.dip[1]); if (Math.hypot(o.x - o.tx, o.y - o.ty) < 16 && (o.bekle -= dt) <= 0) o.kd = 'sira'; }
      if (o.kd === 'sira' && !P.merdiven) { P.merdiven = o; o.kd = 'tirman'; o.k = 0; } else if (o.kd === 'sira') { o.tx = px(K.dip[0] - 1.1); o.ty = py(K.dip[1] + .5); }
      const v = kisiler.get(o), z = K.dip[1];
      if (o.kd === 'tirman') { o.k += dt / 1.9; const s = Math.min(1, o.k), y = Math.min(1, s * 1.15) * K.yuk, x = K.dip[0] - .25 + s * (K.tepe[0] + .5 - K.dip[0] + .25); o.sabit = true; o.x = px(x); o.y = py(z); if (v) v.faz += dt * 9; o.uc = {x, y, z, yon: -PI / 2, otur: false}; if (s >= 1) { o.kd = 'kay'; o.k = 0; } }
      else if (o.kd === 'kay') { o.k += dt / 1.3; const s = Math.min(1, o.k * o.k), x0 = K.tepe[0] + .7, x = x0 + s * (K.son[0] - x0), e = Math.atan((kaydirakY(s + .05) - kaydirakY(s - .05)) / (.1 * (K.son[0] - x0))); o.sabit = true; o.x = px(x); o.y = py(z); o.uc = {x, y: kaydirakY(s) + .02 - oturma(v), z, yon: -PI / 2, rx: e}; if (o.k >= 1) { P.merdiven = null; o.kd = 'dolas'; o.sabit = false; o.uc = null; o.vx = o.vy = 0; o.x = px(K.son[0] + .4); o.tx = px(ras(22, 30)); o.ty = py(ras(34.4, 35.1)); o.bekle = ras(1, 3); } }
      else if (o.kd === 'dolas' && Math.hypot(o.x - o.tx, o.y - o.ty) < 16 && (o.bekle -= dt) <= 0) { o.kd = 'git'; o.bekle = 0; }
    });
  }
  const oturma = v => v && v.k ? v.k.oturY * v.boy : .4;

  /* Oyuncu: ok tuşları (ileri/geri, dön), fareyle ya da parmakla sürükleyince kamera döner, yere dokununca oraya yürür, dokunmatikte teker */
  let yon = 0, kamYon = 0, kamEg = .3, kamD = 18, kamHedef = dokunmatik ? 5.6 : 5, suruklendi = false, elle = false; const isaret = new Map(), joy = {x: 0, y: 0, id: null};
  function oyuncuAdim(b, o, dt){
    let ileri = 0, don = 0; tuslar.forEach(k => { don -= YON[k][0]; ileri -= YON[k][1]; }); let hx = 0, hz = 0, hizli = 1;
    if (joy.id !== null && Math.hypot(joy.x, joy.y) > .18) { const a = kamYon + Math.atan2(-joy.x, -joy.y); yon += aciFark(a - yon) * Math.min(1, dt * 10); hizli = Math.min(1, Math.hypot(joy.x, joy.y)); hx = -Math.sin(yon); hz = -Math.cos(yon); b.hedef = null; const f = aciFark(yon - kamYon); if (Math.abs(f) < 2.3) kamYon += f * Math.min(1, dt * 1.1); }
    else if (ileri || don) { if (suruklendi && ileri > 0) yon = kamYon; if (ileri) suruklendi = false; yon += don * 2.3 * dt; if (ileri) { hizli = ileri > 0 ? 1 : .55; hx = -Math.sin(yon) * ileri; hz = -Math.cos(yon) * ileri; } if (!suruklendi) kamYon += aciFark(yon - kamYon) * Math.min(1, dt * 5); }
    else if (b.hedef) { const ex = b.hedef[0] - o.x, ez = b.hedef[1] - o.y, d = Math.hypot(ex, ez); if (d > 8) { hx = ex / d; hz = ez / d; yon += aciFark(Math.atan2(-hx, -hz) - yon) * Math.min(1, dt * 9); hizli = Math.min(1, d / 40 + .25); if (!isaret.size) { const f = aciFark(yon - kamYon); if (Math.abs(f) < 2.5) kamYon += f * Math.min(1, dt * 1.2); } } else b.hedef = null; }
    if (kosu) hizli *= KOSU_HIZ; const yum = 1 - Math.pow(.002, dt); o.vx += (hx * o.hiz * hizli - o.vx) * yum; o.vy += (hz * o.hiz * hizli - o.vy) * yum;
    it(o, .31); const [x0, y0, x1, y1] = OYUNCU_SINIR, nx = sinir(o.x + o.vx * dt, x0 * W, x1 * W), ny = sinir(o.y + o.vy * dt, y0 * H, y1 * H); let takil = 0;
    if (!engelde(b, nx, o.y)) o.x = nx; else { o.vx = 0; takil++; } if (!engelde(b, o.x, ny)) o.y = ny; else { o.vy = 0; takil++; }
    // Dokunulan yere giderken engele takıldıysa yanından dolanır; yarım saniyede ilerleyemezse durur
    if (b.hedef && takil) { o.takil = (o.takil || 0) + dt; const s = o.kenar || (o.kenar = Math.random() < .5 ? 1 : -1), u = o.hiz * .8 * dt, [ax, ay] = [o.x - hz * s * u, o.y + hx * s * u]; if (!engelde(b, ax, ay)) { o.x = ax; o.y = ay; } if (o.takil > 1.6) { b.hedef = null; o.takil = 0; o.kenar = 0; } } else if (!b.hedef) { o.takil = 0; o.kenar = 0; }
    o.sola = o.vx < 0; return oyuncuYer(b, o);
  }
  const isin = new THREE.Raycaster(), fare = new THREE.Vector2(), yerD = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  tuvalEl.addEventListener('pointerdown', e => { e.stopPropagation(); isaret.set(e.pointerId, {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), kay: false}); try { tuvalEl.setPointerCapture(e.pointerId); } catch (_) {} if (isaret.size === 2) for (const p of isaret.values()) p.kay = true; });
  tuvalEl.addEventListener('pointermove', e => { const p = isaret.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > 9) p.kay = true;
    if (isaret.size === 2) { const [a, b] = [...isaret.values()], q = Math.hypot(a.x - b.x, a.y - b.y); p.x = e.clientX; p.y = e.clientY; const n = Math.hypot(a.x - b.x, a.y - b.y); if (q > 0 && n > 0) kamHedef = sinir(kamHedef * q / n, 2.6, 13); return; }
    p.x = e.clientX; p.y = e.clientY; if (p.kay) { kamYon = aciFark(kamYon - dx * .0055); kamEg = sinir(kamEg + dy * .004, .04, 1.2); suruklendi = true; } });
  ['pointerup', 'pointercancel'].forEach(n => tuvalEl.addEventListener(n, e => { const p = isaret.get(e.pointerId); isaret.delete(e.pointerId); if (!p || p.kay || n === 'pointercancel' || !B || B.P.katildi || performance.now() - p.t > 600) return;
    const k = tuvalEl.getBoundingClientRect(); fare.set((e.clientX - k.left) / k.width * 2 - 1, 1 - (e.clientY - k.top) / k.height * 2); isin.setFromCamera(fare, kam); if (!isin.ray.intersectPlane(yerD, V3)) return; const [x0, z0, x1, z1] = Y.SINIR, x = sinir(V3.x, x0, x1), z = sinir(V3.z, z0, z1); B.hedef = [px(x), py(z)]; kosu = ciftBas('yer', e.timeStamp); B.P.takil = B.P.kenar = 0; varis.position.set(x, .05 + Y.tepeY(x, z), z); varis.visible = true; }));
  tuvalEl.addEventListener('wheel', e => { e.preventDefault(); kamHedef = sinir(kamHedef * Math.exp(e.deltaY * .0012), 2.6, 13); }, {passive: false});
  const joyEl = document.createElement('div'); joyEl.className = 'uc3b uc-joy'; joyEl.setAttribute('aria-hidden', 'true'); joyEl.innerHTML = '<i></i>';
  const joyG = e => { const r = joyEl.getBoundingClientRect(), q = r.width / 2; let x = (e.clientX - r.left - q) / q, y = (e.clientY - r.top - q) / q; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } joy.x = x; joy.y = y; joyEl.firstChild.style.transform = `translate(${x * q * .6}px,${y * q * .6}px)`; };
  joyEl.addEventListener('pointerdown', e => { e.stopPropagation(); joy.id = e.pointerId; kosu = ciftBas('teker', e.timeStamp); try { joyEl.setPointerCapture(e.pointerId); } catch (_) {} joyG(e); }); joyEl.addEventListener('pointermove', e => { if (e.pointerId === joy.id) joyG(e); }); ['pointerup', 'pointercancel'].forEach(n => joyEl.addEventListener(n, e => { if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; joyEl.firstChild.style.transform = ''; } }));

  /* Küçük harita: neyin nerede olduğu ve sen */
  const har = document.createElement('canvas'); har.className = 'uc3b uc-harita'; har.width = 320; har.height = 200; har.setAttribute('aria-hidden', 'true'); const hg = har.getContext('2d'); let harZ = null, harT = 0;
  function haritaZemin(){ harZ = document.createElement('canvas'); harZ.width = 320; harZ.height = 200; const g = harZ.getContext('2d'), s = 5, X = x => (x - X0) * s, k = (r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(X(r[0]), r[1] * s, (r[2] - r[0]) * s, (r[3] - r[1]) * s, 6); g.fill(); }; g.fillStyle = '#eef4fb'; g.fillRect(0, 0, 320, 200); g.fillStyle = '#a9bfb4'; g.fillRect(0, 0, 320, 24); [[-10.6, 4, -5.4, 19], [-5.2, 12, 2.6, 34.4], [-24, 18.2, 31, 20], [-24, 32.7, 18, 34.6]].forEach(r => k(r, '#a9bfb4')); k([-32, 0, 32, .9], '#b8936a');
    const A = Y.ALAN; k(A.basket, '#c25a4c'); k(A.voleybol, '#3fa3a0'); k(A.gezi, '#d9977a'); k(A.futbol, '#58a064'); k(A.kartopu, '#cfdcec'); k(A.kardan, '#cfdcec'); k(A.kizak, '#ffffff'); g.fillStyle = '#a5d8f2'; g.beginPath(); g.ellipse(X((A.paten[0] + A.paten[2]) / 2), (A.paten[1] + A.paten[3]) / 2 * s, 32, 25, 0, 0, 7); g.fill(); k(Y.KANTIN, '#b57b47');
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `22px "Segoe UI Emoji",${YAZI}`; const or = r => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]; [['🏀', ...or(A.basket)], ['🏐', ...or(A.voleybol)], ['🛝', ...or(A.gezi)], ['⚽', ...or(A.futbol)], ['❄️', ...or(A.kartopu)], ['⛄', ...or(A.kardan)], ['⛸️', ...or(A.paten)], ['🛷', ...or(A.kizak)], ['🍪', ...or(Y.KANTIN)], ['🌲', ...Y.CAM], ['🏫', -8, 2]].forEach(([e, x, z]) => g.fillText(e, X(x), z * s)); yapilar.forEach(y => g.fillText(y.o.y.ikon, X(y.x), y.z * s)); }
  function haritaCiz(){ if (!harZ) haritaZemin(); hg.drawImage(harZ, 0, 0); const n = (x, z, c, r) => { hg.fillStyle = c; hg.beginPath(); hg.arc((x - X0) * 5, z * 5, r, 0, 7); hg.fill(); }; sandiklar.forEach(s => n(s.grup.position.x, s.grup.position.z, '#f59e0b', 0)); uzaklar.forEach(v => n(v.x, v.z, '#16a34a', 5)); if (noel) n(noel.x, noel.z, '#0369a1', 5); const x = (mx(B.P.x) - X0) * 5, z = mz(B.P.y) * 5; hg.save(); hg.translate(x, z); hg.rotate(-kamYon); hg.fillStyle = 'rgba(37,99,235,.25)'; hg.beginPath(); hg.moveTo(0, 0); hg.lineTo(-22, -40); hg.lineTo(22, -40); hg.fill(); hg.restore(); hg.save(); hg.translate(x, z); hg.rotate(-yon); hg.fillStyle = '#dc2626'; hg.strokeStyle = '#fff'; hg.lineWidth = 3; hg.beginPath(); hg.moveTo(0, -12); hg.lineTo(9, 9); hg.lineTo(0, 4); hg.lineTo(-9, 9); hg.closePath(); hg.stroke(); hg.fill(); hg.restore(); }

  /* Şenlik: çam, yapılar, sandıklar, fişek */
  function camYenile(b){ if (!YAPI_VAR) return; const senlik = b.sen, k = senlik ? camKayit() : []; cam.sus(senlik ? camYerlesim(k) : {yer: [], zincir: b.yb ? 3 : 0, yildiz: b.yb}); etiketSil(camEt); camEt = null; if (senlik && senlik.cam) { const y = senlik.cam.querySelector('.bh-kale-ad'); if (y) { camEt = etiket(y.textContent.trim(), {boy: .4, zemin: 'rgba(20,83,45,.9)', kenar: '#fde68a'}); camEt.position.set(Y.CAM[0], 1, Y.CAM[1] + 2.75); sahne.add(camEt); } } }
  function yapiYenile(b){ (b.yapi || []).forEach(o => { const d = yapiDurum(o.y); o.evre3 = d.ben ? kaleEvre(d.ben.oran) : 3; }); if (b === B) yapilariKur(); }
  function yapilariKur(){
    const l = B.yapi || []; yapilar = yapilar.filter(y => { if (l.includes(y.o) && y.yapi.evre === y.o.evre3 && y.yazi === yapiYazi(y.o)) return true; sahne.remove(y.yapi.grup); y.yapi.sil(); etiketSil(y.et); return false; });
    l.forEach(o => { if (yapilar.some(y => y.o === o)) return; const [x, z, r] = Y.YAPI[o.y.id], y3 = yapi3B(o.y.id, o.evre3 ?? 3), yazi = yapiYazi(o), et = etiket(yazi, {boy: .4, zemin: 'rgba(30,58,138,.9)', kenar: '#bae6fd'}); y3.grup.position.set(x, 0, z); y3.grup.rotation.y = x < -25 ? PI / 2 : z > 33 ? PI : 0; const a = y3.grup.rotation.y; et.position.set(x + Math.sin(a) * (r + .7), 2.05, z + Math.cos(a) * (r + .7)); sahne.add(y3.grup, et); yapilar.push({o, yapi: y3, et, x, z, yazi}); }); harZ = null;
    cemberler = [[...Y.CAM, 1.75, 4], ...l.map(o => [Y.YAPI[o.y.id][0], Y.YAPI[o.y.id][1], Y.YAPI[o.y.id][2], 3])];
  }
  const yapiYazi = o => { const e = o.el.querySelector('.bh-kale-ad'); return e ? e.textContent.trim() : o.y.ad; };
  function fisek3(b, dt){ const S = b.sen; if (S.fisekSure > 0) S.fisekSure -= dt;
    S.roket.splice(0).forEach(r => { const a = kamYon + ras(-.62, .62), u = ras(24, 40), y = ras(12, 20); roketler.push({x: kam.position.x - Math.sin(a) * u, y: 1, z: kam.position.z - Math.cos(a) * u, h: y, v: ras(13, 18), gec: r.gec, renk: r.renk}); });
    S.parca.splice(0).forEach(p => { if (p.kagit) konfeti.at(kam.position.x + ras(-9, 9), kam.position.y + ras(1, 11), kam.position.z + ras(-9, 9), ras(-.6, .6), ras(-1.2, 0), ras(-.6, .6), ras(5, 9), p.renk); }); }
  function roketAdim(dt){
    roketler = roketler.filter(r => { if ((r.gec -= dt) > 0) return true; r.y += r.v * dt; kivilcim.at(r.x + ras(-.08, .08), r.y, r.z + ras(-.08, .08), ras(-.4, .4), -2, ras(-.4, .4), .55, '#ffe9b0'); if (r.y < r.h) return true;
      const c2 = Math.random() < .5 ? '#ffffff' : r.renk, n = dokunmatik ? 130 : 210; for (let i = 0; i < n; i++) { const u = ras(-1, 1), a = ras(0, 2 * PI), q = Math.sqrt(1 - u * u), g = ras(9, 11.5) * (i % 5 ? 1 : .5); kivilcim.at(r.x, r.y, r.z, Math.cos(a) * q * g, u * g + 1, Math.sin(a) * q * g, ras(1.3, 2.2), i % 4 ? r.renk : c2); } return false; });
    bakis += ((B.sen && B.sen.fisekSure > 0 ? 1 : 0) - bakis) * Math.min(1, dt * 1.6); if ((havaT -= dt) <= 0) { havaT = 60; if (typeof havaIsigi === 'function') hava = havaIsigi(bahceSaati()); } gokT = sinir(gokT + (B.gokBak ? dt : -dt) / 1.6, 0, 1); gokK = gokT * gokT * (3 - 2 * gokT);   // geri sayım (yeni_yil.js): kamera göğe döner, gece olur
    { const g = Math.max(hava.gece, bakis, gokK); gok.gece(g, hava.kizil * (1 - gokK)); okul.gece(Math.max(hava.gece, gokK)); karA.material.color.setScalar(1 - .4 * g); } kivilcim.adim(dt, true); konfeti.adim(dt); toz.adim(dt);
  }
  let gol = null; function golBak(dt){ const g = saha.querySelector('.golyazi'); if (g) { g.remove(); const [a, b, c, d] = Y.ALAN.futbol, x = (a + c) / 2, z = (b + d) / 2; if (gol) etiketSil(gol.s); gol = {s: etiket('GOL! ⚽', {boy: 1.5, zemin: 'rgba(22,101,52,.9)', kenar: '#fde047', renk: '#fde047'}), t: 1.6}; gol.s.position.set(x, 3, z); sahne.add(gol.s); if (!sakin) for (let i = 0; i < 70; i++) konfeti.at(x + ras(-3, 3), ras(2, 4), z + ras(-2, 2), ras(-2.5, 2.5), ras(1, 5), ras(-2.5, 2.5), ras(1.5, 3), ['#ffd23f', '#ff5a4d', '#5aa9ff', '#4ade80'][i % 4]); } if (gol && (gol.t -= dt) <= 0) { etiketSil(gol.s); gol = null; } }

  /* Kardan adamlar: 1-3 kar topu, 4 süslü */
  function adamCiz(a, i){ let g = adamlar[i]; const anah = a.evre + '|' + (a.evre >= 4 ? JSON.stringify([a.sus && a.sus.sapka, a.sus && a.sus.gozluk, a.sus && a.sus.yaka, a.ad]) : ''); if (!g || g.anah !== anah) { if (g) { sahne.remove(g.g); etiketSil(g.et); if (g.k) g.k.sil(); } g = adamlar[i] = {anah, g: new THREE.Group(), top: []}; g.g.position.set(mx(a.x), 0, mz(a.y)); sahne.add(g.g);
      if (a.evre >= 4) { g.k = karakter3B({karakter: 'kar_kardanadam', sapka: a.sus && a.sus.sapka || '', gozluk: a.sus && a.sus.gozluk || '', yaka: a.sus && a.sus.yaka || ''}); g.k.grup.scale.setScalar(1.3); g.k.grup.rotation.y = PI + (i - 1) * .3; g.g.add(g.k.grup); if (a.ad) { g.et = etiket(a.ad, {boy: .26, zemin: 'rgba(3,105,161,.9)'}); g.et.position.set(mx(a.x), 1.95, mz(a.y)); sahne.add(g.et); } }
      else [[.46, .4], [.34, 1.03], [.25, 1.5]].forEach(([r, y], k) => { const m = new THREE.Mesh(KAR_KUME[k], new THREE.MeshLambertMaterial({color: '#fbfdff'})); m.userData = {r, y}; g.g.add(m); g.top.push(m); }); }
    g.top.forEach((m, k) => { const s = k < a.evre ? 1 : k === a.evre && a.p > 0 ? .25 + .75 * a.p : 0; m.visible = s > 0; if (s) { m.scale.setScalar(m.userData.r * s); m.position.y = m.userData.y - m.userData.r * (1 - s); m.rotation.y = a.p * 5; } }); if (g.k) g.k.poz(0, 0, kam); }

  /* Her kare: 2B adımın sonunda çağrılır */
  let sonKare = 0, uyardi = false;
  function kare(b, now, dt){
    if (b !== B) bagla(b); golge.count = 0; const t = now / 1000, P = b.P, sevinc = saha.classList.contains('sn-kutla'); saha.parentElement.classList.toggle('uc-oyunda', !!P.katildi);
    // Engellerin içinden geçilmez; takılan birkaç saniye serbest geçer (ör. kar duvarının arkasına giden)
    const gezen = [...b.ogr.filter(o => !o.ben && !o.sabit), ...(b.noel ? [b.noel] : [])]; gezen.forEach(o => { if (o.serbest3 > 0) { o.serbest3 -= dt; return; } if (it(o, o.akt === 'kartopu' ? .2 : .28)) { if ((o.sikis = (o.sikis || 0) + dt) > 1.2) { o.serbest3 = 1.3; o.sikis = 0; } } else o.sikis = Math.max(0, (o.sikis || 0) - dt * .5); });
    // Kişiler: yeni gelen eklenir, giden silinir; karakterler birer birer kurulur (açılış takılmasın)
    b.ogr.forEach(o => { if (!kisiler.has(o)) { const ad = o.el.querySelector('.ad'), v = kisiYap(o, bahceGiy(o.ad), ad ? ad.textContent.trim() : '', {boy: o.ben ? (ogretmen(oyuncu) ? 1.22 : 1.1) : 1, ...(o.ben ? {zemin: '#ffd166', renk: '#422006'} : {})}); v.faz0 = ras(0, 3); kisiler.set(o, v); } });
    kisiler.forEach((v, o) => { if (!b.ogr.includes(o)) { kisiSil(v); kisiler.delete(o); } });
    if (typeof ON !== 'undefined') { ON.uzak.forEach((u, k) => { if (u.px === undefined) return; if (!uzaklar.has(k)) { const o = {x: u.px, y: u.py}, ad = u.el && u.el.querySelector('.ad'); uzaklar.set(k, kisiYap(o, bahceGiy(u.ad), ad ? ad.textContent.trim() : onKisa(u.ad), {zemin: 'rgba(20,83,45,.92)', nokta: '#22c55e'})); } }); uzaklar.forEach((v, k) => { if (!ON.uzak.has(k)) { kisiSil(v); uzaklar.delete(k); } }); }
    if (b.gorevli && !gorevli.length) gorevli = b.gorevli.map(o => Object.assign(kisiYap(o, o.giy, o.ad, {zemin: '#334155', boy: 1.3}), {yon: o.yon, faz0: 0}));
    if (b.noel && !noel) { noel = kisiYap(b.noel, {karakter: 'kar_kardanadam'}, '⛄ Kardan Adam', {boy: 1.2, zemin: '#0369a1'}); noel.faz0 = 0; }
    const bas = performance.now(); [kisiler.get(P), ...[noel, ...gorevli, ...uzaklar.values(), ...kisiler.values()].filter(Boolean).sort((a, c) => Math.hypot(a.x - mx(P.x), a.z - mz(P.y)) - Math.hypot(c.x - mx(P.x), c.z - mz(P.y)))].forEach(v => { if (v && !v.k && performance.now() - bas < 7) kisiKur(v); });
    // Oyuncu
    const vp = kisiler.get(P), dp = ogrenciDurum(P, vp, dt, t, sevinc); if (!P.katildi) { dp.yon = yon; dp.ani = true; vp.kos = (vp.kos || 0) + ((kosu && vp.hiz > 4 ? 1 : 0) - (vp.kos || 0)) * Math.min(1, dt * 8); if (vp.kos > .01) dp.rx = -.17 * vp.kos; } else if (dp.yon !== undefined) yon = dp.yon; kisiCiz(vp, dp, dt, t); if (typeof ON !== 'undefined') balonla(vp, ON.balon, now);
    halka.position.set(vp.x, (dp.otur ? Y.tepeY(vp.x, vp.z) : dp.y || 0) + .05, vp.z); halka.scale.setScalar(1 + Math.sin(t * 4) * .06); varis.visible = varis.visible && !!b.hedef; varis.scale.setScalar(1 + Math.sin(t * 8) * .15);
    kisiler.forEach((v, o) => { if (o !== P) kisiCiz(v, ogrenciDurum(o, v, dt, t, sevinc), dt, t); });
    uzaklar.forEach((v, k) => { const u = ON.uzak.get(k); v.o.x = u.px; v.o.y = u.py; const x = mx(u.px), z = mz(u.py), y = yuru(v, x, z, dt); v.faz0 = v.faz0 || 0; kisiCiz(v, {yon: y, y: Y.tepeY(x, z), sevinc}, dt, t); balonla(v, u.balon, now); });
    if (noel) { const n = b.noel, y = yuru(noel, mx(n.x), mz(n.y), dt), yakin = Math.hypot(noel.x - vp.x, noel.z - vp.z) < 2.4; kisiCiz(noel, {yon: yakin ? yonel(noel, vp.x, vp.z) : y, y: Math.abs(Math.sin(noel.faz)) * .1 * noel.guc, rz: Math.sin(noel.faz) * .06 * noel.guc, sevinc}, dt, t); }
    // Evcil hayvanlar sahibinin arkasında
    b.ogr.forEach(o => { const id = o.el.dataset.evcil || '', v = kisiler.get(o); let e = hayvanlar.get(o); if (e && e.id !== id) { sahne.remove(e.h.grup); hayvanlar.delete(o); e = null; } if (!id || !v) return; if (!e) { e = {id, h: evcil3B(id), x: v.x + .6, z: v.z + .6, yon: 0, faz: ras(0, 6), hiz: 0}; sahne.add(e.h.grup); hayvanlar.set(o, e); }
      const tx = v.x + Math.sin(v.yon) * .75 + Math.cos(v.yon) * .45, tz = v.z + Math.cos(v.yon) * .75 - Math.sin(v.yon) * .45, dx = tx - e.x, dz = tz - e.z, m = Math.hypot(dx, dz), k = Math.min(1, dt * 3.4) * (m > .12 ? 1 : 0); e.x += dx * k; e.z += dz * k; e.hiz += (sinir(m * 1.6, 0, 1) * (m > .12 ? 1 : 0) - e.hiz) * Math.min(1, dt * 8); e.faz += dt * (3 + e.hiz * 12); if (m > .15) e.yon += aciFark(Math.atan2(-dx, -dz) - e.yon) * Math.min(1, dt * 7); const g = e.h.grup; g.visible = v.gor; if (v.gor) golgele(e.x, e.z, .4); g.position.set(e.x, Y.tepeY(e.x, e.z) + e.h.poz(e.faz, e.hiz), e.z); g.rotation.y = e.yon; });
    hayvanlar.forEach((e, o) => { if (!b.ogr.includes(o)) { sahne.remove(e.h.grup); hayvanlar.delete(o); } });
    // Kızaklar
    const kz = b.kis.kizak.el; kz.forEach((_, o) => { const v = kisiler.get(o); if (!v || !o.kz) return; let m = kizaklar.get(o); if (!m) { m = new THREE.Mesh(KIZAK_GEO, RENKLI); sahne.add(m); kizaklar.set(o, m); } const ot = o.kz.d === 'kay' || o.kz.d === 'sira', y0 = ot ? PI : v.yon, g = ot ? 0 : 1, x = v.x + Math.sin(y0) * g, z = v.z + Math.cos(y0) * g, fx = -Math.sin(y0), fz = -Math.cos(y0); m.position.set(x, Y.tepeY(x, z) + .02, z); m.rotation.set(Math.atan((Y.tepeY(x + fx * .25, z + fz * .25) - Y.tepeY(x - fx * .25, z - fz * .25)) / .5), y0, 0, 'YXZ'); if (o.kz.d === 'kay' && Math.random() < .7) toz.at(x + ras(-.3, .3), m.position.y + .1, z - .4, ras(-1, 1), ras(.5, 1.6), ras(-1.5, 0), .5, '#fff'); }); kizaklar.forEach((m, o) => { if (!kz.has(o)) { sahne.remove(m); kizaklar.delete(o); } });
    // Toplar
    for (const k in toplar) { const p = b.toplar[k], m = toplar[k]; m.visible = !!p; if (!p) continue; let x = mx(p.x), z = mz(p.y), y = m.scale.x + .02; const u = p.ucus, s = u ? Math.min(1, u.t) : 0;
      if (k === 'futbol') { m.rotation.x += p.vy / PX * dt / .14; m.rotation.z -= p.vx / PX * dt / .14; } else if (u) { y = u.pota ? 1.3 + 1.78 * s + 4 * s * (1 - s) * 1.5 : u.yuk === 0 ? 3.02 - 2.85 * s * s : 1.25 + (p.h || 0) / PX; m.rotation.x += dt * 5; } else if (p.sahip) { const v = kisiler.get(p.sahip); if (v) { x = v.x - Math.sin(v.yon) * .42 + Math.cos(v.yon) * .16; z = v.z - Math.cos(v.yon) * .42 - Math.sin(v.yon) * .16; } y = k === 'basket' ? .2 + (p.h || 0) / PX * 1.6 : 1.15; } m.position.set(x, y, z); golgele(x, z, .26); }
    // Uçan kar topları: 2B'de yükseklik y'ye katılmıştı, burada ayrılır
    karTopu.forEach((m, i) => { const k = b.kis.toplar[i]; m.visible = !!k; if (!k) return; const s = Math.min(1, k.t), z0 = mz(k.y0 + b.b * .8), z1 = mz(k.y1 + b.b * (k.h ? .6 : .4)); m.position.set(mx(k.x0 + (k.x1 - k.x0) * s), 1.35 + ((k.h ? .85 : .5) - 1.35) * s + 4 * s * (1 - s) * k.yuk / PX, z0 + (z1 - z0) * s); });
    b.kis.adam.forEach(adamCiz); golBak(dt);
    // Hazine sandıkları
    if (b.sen) { b.sen.sandik.forEach(z => { if (!sandiklar.has(z)) { const s = sandik3B(); s.grup.position.set(mx(z.x), 0, mz(z.y)); s.grup.rotation.y = ras(-.4, .4); sahne.add(s.grup); sandiklar.set(z, s); } }); sandiklar.forEach((s, z) => { if (!b.sen.sandik.includes(z)) { sahne.remove(s.grup); sandiklar.delete(z); } else s.guncelle(t); }); }
    golge.instanceMatrix.needsUpdate = true; cam.guncelle(t); yapilar.forEach(y => y.yapi.guncelle(t)); okul.guncelle(t); roketAdim(dt); kamera(dt, vp, dp); karAdim(dt, t);
    [camEt, ...yapilar.map(y => y.et), ...adamlar.map(a => a.et)].forEach(e => { if (e) e.visible = kam.position.distanceTo(e.position) > 2.6; });   // burnunun dibindeki etiket ekranı kaplamasın
    if ((harT -= dt) <= 0) { harT = .1; haritaCiz(); } const w = saha.clientWidth, h = saha.clientHeight, a = w + 'x' + h + 'x' + hiz.oran; if (a !== olcu && w && h) { olcu = a; ren.setPixelRatio(hiz.oran); ren.setSize(w, h, false); kam.aspect = w / h; kam.fov = w < h ? 66 : 55; kam.updateProjectionMatrix(); }
    gorevli.forEach(v => kisiCiz(v, {sevinc, y: v.o.ic ? .45 : 0}, dt, t));   // kantinci kulübenin yüksek tabanında: tezgâhın üstünden belden yukarısı görünür
    [noel, ...gorevli, ...uzaklar.values(), ...kisiler.values()].forEach(v => { if (v && v.k) yigin.guncelle(v.k.grup, v.parca); });
    if (kareNo < 900) try { localStorage.setItem(AYRINTI, ++kareNo + '/' + kurulan); } catch (_) {}
    ren.render(sahne, kam); hizOlc(now);
  }
  const GE = new THREE.Euler();
  function kamera(dt, v, d){
    const P = B.P, kat = !!P.katildi, uz = kat ? Math.max(kamHedef, 6.4) : kamHedef, bx = d.x ?? v.x, bz = d.z ?? v.z, by = Math.max(Y.tepeY(bx, bz), (d.y || 0)) + 1.3;
    const eg = kat ? Math.max(kamEg, .38) : kamEg, fx = -Math.sin(kamYon) * Math.cos(eg), fy = -Math.sin(eg), fz = -Math.cos(kamYon) * Math.cos(eg); let en = uz;
    for (let s = .4; s <= uz; s += .2) { const x = bx - fx * s, y = by - fy * s, z = bz - fz * s; if (z < .7 || x > 31.6 || x < -41 || z > 47 || y < Y.tepeY(x, z) + .25 || carp(x, z, .2, y)) { en = Math.max(.6, s - .3); break; } }
    kamD += (en - kamD) * Math.min(1, dt * (en < kamD - .05 && kamD < 14 ? 14 : 2.2)); const s = kamD; kam.position.set(bx - fx * s, by - fy * s, bz - fz * s); kam.position.z = Math.max(.6, kam.position.z); V3.set(bx - Math.sin(kamYon) * 1.2, by + .1 + bakis * 2.6, bz - Math.cos(kamYon) * 1.2); kam.lookAt(V3); if (v.k) v.k.grup.visible = v.k.grup.visible && s > .9;
    if (gokK > 0) { kam.position.lerp(V3.set(bx, by + .9, bz + .8), gokK); GE.setFromQuaternion(kam.quaternion, 'YXZ'); GE.y += aciFark(PI - GE.y) * gokK; GE.x += (.54 - GE.x) * gokK; kam.quaternion.setFromEuler(GE); if (v.k && gokK > .4) v.k.grup.visible = false; }   // güneye: okulun binası göğü kapatmaz, ay solda kalır
    gok.kubbe.position.set(kam.position.x, 0, kam.position.z);
  }
  // Yavaş cihaz: önce çözünürlük düşer (hiz3b.js), sonra 2B düğmesi hatırlatılır; 2B kendiliğinden yalnız oynanamayacak kadar yavaşsa açılır
  function hizOlc(now){ const f = now - sonKare; sonKare = now; if (document.hidden || f > 1000 || f <= 0) return; const s = hiz.kare(f); if (s === 'birak') vazgec('Bu cihazda üç boyutlu bahçe yavaş çalıştı.'); else if (s && !uyardi) { uyardi = true; bildir('Bahçe takılıyorsa sağ alttaki “Tepeden gör” düğmesine basabilirsin.', 'iyi'); } }

  function temizle(){ kisiler.forEach(kisiSil); uzaklar.forEach(kisiSil); if (noel) kisiSil(noel); gorevli.forEach(kisiSil); gorevli = []; hayvanlar.forEach(e => sahne.remove(e.h.grup)); kizaklar.forEach(m => sahne.remove(m)); sandiklar.forEach(s => sahne.remove(s.grup)); adamlar.forEach(a => { sahne.remove(a.g); etiketSil(a.et); if (a.k) a.k.sil(); }); yapilar.forEach(y => { sahne.remove(y.yapi.grup); y.yapi.sil(); etiketSil(y.et); }); kisiler = new Map(); uzaklar = new Map(); hayvanlar = new Map(); kizaklar = new Map(); sandiklar = new Map(); adamlar = []; yapilar = []; noel = null; roketler = []; if (gol) etiketSil(gol.s); gol = null; }
  // Yeni kurulan bahçe nesnesine bağlan (bahceKur sonrası)
  function bagla(b, ilk){
    temizle(); B = b; b.ekran = (x, y) => { V3.set(mx(x), 1.35, mz(y)).applyMatrix4(kam.matrixWorldInverse); if (V3.z > -.3) return [saha.clientWidth / 2, saha.clientHeight * .7]; const u = -V3.z; V3.applyMatrix4(kam.projectionMatrix); return [(V3.x + 1) / 2 * saha.clientWidth + saha.clientHeight * .5 / u, (1 - V3.y) / 2 * saha.clientHeight]; };   // kardan adamın yanındaki kutu (noelSorYer)
    saha.append(tuvalEl, har); if (dokunmatik) saha.append(joyEl); if (ilk) { yon = kamYon = 0; kamEg = .3; kamD = sakin ? kamHedef : 17; suruklendi = false; } hiz.yeni();
    const senlik = !!b.sn, kemer = !!b.yb || senlik; okul.susle(!!b.yb, kemer, typeof TATIL_BAS !== 'undefined' && Date.now() >= TATIL_BAS ? 'KIŞ ŞENLİĞİ' : 'MUTLU YILLAR'); if (YAPI_VAR) { (b.yapi || []).forEach(o => { const d = yapiDurum(o.y); o.evre3 = d.ben ? kaleEvre(d.ben.oran) : 3; }); yapilariKur(); } else cemberler = [[...Y.CAM, 1.75, 4]]; camYenile(b); gok.gunes.shadow.needsUpdate = true;
  }
  bolum('kur bitti');
  return {
    gorunum(uc){ if (uc === acik) return; acik = uc; yerlesim(uc); if (!uc) { temizle(); [tuvalEl, har, joyEl].forEach(e => e.remove()); } },
    bagla, deney: {sahne, kam, ren, git(x, z, y = 0){ B.P.x = px(x); B.P.y = py(z); yon = kamYon = y; }, kamera: (y, e, d) => { kamYon = y; kamEg = e; kamHedef = kamD = d; }, get B(){ return B; }}
  };
}
