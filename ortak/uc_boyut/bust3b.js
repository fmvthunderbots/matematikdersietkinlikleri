// Atatürk büstü: altın baş, kravatlı yakalık. Küre ağı, yüzün kabartmalarıyla (kaş, göz, burun, elmacık, çene, geriye taranmış saç) yoğrulur; ölçüler santimetre, bakış +z.
// bustKur() -> {grup, gece(k)}; grup 1 birim = 1 m, tabanı y = 0.
import * as THREE from './three.min.js';
import {tuval, yumusak} from './arac3b.js';

const can = (d, s) => Math.exp(-d * d / (s * s)), sinir = (v, a, b) => Math.min(b, Math.max(a, v));
// Altın parıltısı ışıktan bağımsız okunsun diye matcap: yüz her açıdan seçilir
const ALTIN = tuval(256, 256, (g, w) => { g.fillStyle = '#5a3a08'; g.fillRect(0, 0, w, w); const daire = (x, y, r, l) => { const q = g.createRadialGradient(x, y, 0, x, y, r); l.forEach(([t, c]) => q.addColorStop(t, c)); g.fillStyle = q; g.fillRect(0, 0, w, w); };
  daire(104, 88, 172, [[0, '#ffe9a0'], [.22, '#f3c64e'], [.5, '#cf9320'], [.78, '#8a5a10'], [1, '#4d3107']]); daire(92, 66, 46, [[0, 'rgba(255,252,226,.95)'], [.4, 'rgba(255,244,190,.45)'], [1, 'rgba(255,240,180,0)']]); daire(206, 196, 62, [[0, 'rgba(255,205,110,.5)'], [1, 'rgba(255,205,110,0)']]); });

// Küre ağı: önde (yüzde) sık, arkada seyrek; yer(e, a) -> [x, y, z, koyuluk]
function yogur(sutun, satir, yer){
  const p = [], c = [], i = [];
  for (let s = 0; s <= satir; s++) for (let k = 0; k <= sutun; k++) { const t = k / sutun * 2 * Math.PI - Math.PI, [x, y, z, g = 1] = yer((s / satir - .5) * Math.PI, t - .55 * Math.sin(t)); p.push(x, y, z); c.push(g, g, g); if (s < satir && k < sutun) { const n = s * (sutun + 1) + k; const u = n + sutun + 1; if (k < sutun / 2) i.push(n, n + 1, u, n + 1, u + 1, u); else i.push(n, n + 1, u + 1, n, u + 1, u); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(i); g.computeVertexNormals();
  const n = g.attributes.normal; for (let s = 0; s <= satir; s++) { const a = s * (sutun + 1), b = a + sutun; const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }   // arkadaki dikiş görünmesin
  return g;
}
// Saç çizgisi (yükseklik): alında açık, şakaklarda geri, kulak önünde kısa favori, ensede aşağıda
const cizgi = aci => 8.3 - .55 * can(aci, .3) + .55 * can(aci - .66, .26) - 7.4 * yumusak(.8, 1.36, aci) + 3.4 * yumusak(1.56, 1.74, aci) - 9.6 * yumusak(1.78, 2.3, aci);
function bas(e, a){
  const s = Math.sin(e), c = Math.pow(Math.cos(e), s < 0 ? .74 : .8), alt = sinir(-s, 0, 1); let y = s * (s < 0 ? 12 : 11.6);
  let x = Math.sin(a) * c * (7.6 - 2.7 * Math.pow(alt, 1.7)), z = Math.cos(a) * c * (Math.cos(a) > 0 ? 9 : 10.2 - 3.4 * alt), g = 1;
  const m = Math.abs(x), on = yumusak(-.05, .45, Math.cos(a)), yan = Math.sign(x) || 1; let d = 0;
  // Alın geniş ve dik; kaş kemeri, dışa doğru yükselen gür kaşlar
  d += .75 * can(y - 5.5, 3.6) * can(x, 5.5); const kas = 1.95 + .27 * sinir(m - 1.2, 0, 3) - .7 * Math.max(0, m - 4.2); d += .75 * can(y - 1.9, 1.05) * can(m - 2.8, 2.6); const kasK = can(y - kas, .42) * yumusak(.7, 1.3, m) * (1 - yumusak(4.7, 5.6, m)); d += .62 * kasK; g -= .42 * kasK;
  // Göz çukuru, göz yuvarı, kapak ve bakış
  d -= 1.5 * can(y - .45, .95) * can(m - 2.95, 1.75); d += .95 * can(y - .35, .62) * can(m - 3, 1.12); const kapak = can(y - (.85 - .09 * (m - 3) ** 2), .16) * can(m - 3, 1.35); d += .26 * kapak; g -= .62 * can(y - (.62 - .1 * (m - 3) ** 2), .15) * can(m - 3, 1.3); g -= .75 * can(Math.hypot(m - 2.95, y - .3), .45); d -= .18 * can(Math.hypot(m - 2.95, y - .3), .3); g -= .22 * can(y + .2, .15) * can(m - 3, 1.1); d -= .3 * can(y + 1, .3) * can(m - 2.8, 1.2);
  // Burun: düz sırt, belirgin uç ve kanatlar
  const b = sinir((2 - y) / 5.4, 0, 1), altB = yumusak(-4.15, -3.35, y); d += (.5 + 2.35 * Math.pow(b, 1.15)) * can(x, .82 + .5 * b) * altB * (1 - yumusak(1.6, 3.2, y)); d += .95 * can(m - 1.15, .62) * can(y + 3.05, .72) * altB; g -= .4 * can(m - .75, .4) * can(y + 3.95, .28); g -= .2 * can(m - 1.95, .3) * can(y + 3, .7);
  // Elmacıklar, avurtlar, burun yanı çizgisi
  d += 1.05 * can(m - 4.6, 1.6) * can(y + 1.3, 1.3); d -= .6 * can(m - 4.6, 1.7) * can(y + 5.2, 2.2); const cx = m - (1.75 + .42 * (-3.2 - y)); d -= .2 * can(cx, .45) * yumusak(-7, -6, y) * (1 - yumusak(-3.6, -3, y)); g -= .07 * can(cx, .4) * yumusak(-7, -6, y) * (1 - yumusak(-3.6, -3, y));
  // Ağız: ince, kapalı dudaklar; çene
  d += .95 * can(y + 5.9, 1.5) * can(x, 2.8); d += .32 * can(y + 5.35, .36) * can(x, 1.75); d += .42 * can(y + 6.4, .42) * can(x, 1.5); const agiz = can(y + 5.9 - .035 * m * m, .22) * can(x, 2.1); d -= .6 * agiz; g -= .5 * agiz; d -= .2 * can(x, .35) * can(y + 4.6, .5); d -= .55 * can(y + 7.6, .6) * can(x, 1.9); d += 1.55 * can(y + 9.6, 1.6) * can(x, 1.9); d -= .22 * can(x, .3) * can(y + 9.3, .9);
  z += d * on;
  // Çene köşesi ve şakak
  x += yan * (.5 * can(y + 6.4, 2.4) * can(Math.cos(a) - .42, .38) - .55 * can(y - 2.6, 2) * can(Math.cos(a) - .5, .3));
  // Saç: açık alın, şakakta geriye çekilen çizgi, geriye taranmış teller, kısa favori
  const aci = Math.abs(a), egim = (cizgi(aci + .03) - cizgi(aci - .03)) / .06 / 8.5, uz = (y - cizgi(aci)) / Math.hypot(1, egim);
  const sac = yumusak(-.45, .65, uz), tel = Math.sin(a * 21 + Math.sin(y * .5 + a * 3) * 1.3) * .5 + Math.sin(a * 37 + y * .4) * .25, kab = sac * (.55 + .5 * can(y - 9, 3) + .13 * tel); const L = Math.hypot(x, y, z) || 1; x += x / L * kab; y += y / L * kab * .9; z += z / L * kab; g -= sac * (.16 + .13 * (tel + .3)); g -= .16 * can(uz, .4);
  return [x, y, z, sinir(g, .25, 1)];
}
// Omuz ve göğüs: ceket yakası, gömlek, kravat
function govde(e, a){
  const s = Math.sin(e), c = Math.pow(Math.cos(e), .7), y = Math.max(-6.5, s * 8), x = Math.sin(a) * c * 15 * (y < 0 ? 1 - .055 * y * y / 6.5 : 1); let z = Math.cos(a) * c * (Math.cos(a) > 0 ? 7.6 : 6), g = 1; const m = Math.abs(x), on = yumusak(.05, .45, Math.cos(a));
  const v = (m - .5 - .62 * (y + 6.5)) * .85, dis = v - 2.9 + .12 * (y - 1), yaka = yumusak(-.4, .4, v) * (1 - yumusak(-.4, .4, dis)); z += on * (.8 * yaka + .4 * yumusak(-.4, .4, v)); g -= on * (.38 * can(v, .5) + .3 * can(dis, .5));
  const kd = m - .95 - .05 * (5 - y), kr = 1 - yumusak(-.3, .3, kd); if (v < .4) { z += on * .7 * kr * (1 - yumusak(-.4, .4, v)); g -= on * .28 * can(kd, .4) * (1 - yumusak(-.4, .4, v)); }
  return [x, y, z, sinir(g, .3, 1)];
}
export function bustKur(){
  const grup = new THREE.Group(), ic = new THREE.Group(), altin = new THREE.MeshMatcapMaterial({matcap: ALTIN, vertexColors: true, side: THREE.DoubleSide}), koy = (g, x = 0, y = 0, z = 0) => { if (!g.attributes.color) g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); const m = new THREE.Mesh(g, altin); m.position.set(x, y, z); m.castShadow = true; ic.add(m); return m; };
  koy(yogur(132, 120, bas), 0, 28.2, 1);
  [-1, 1].forEach(s => { const k = koy(new THREE.TorusGeometry(1.9, .55, 8, 20, 4.9), s * 7.35, 27.8, -.4); k.scale.set(.75 * s, 1.5, 1); k.rotation.y = s * 1.2; koy(new THREE.SphereGeometry(1, 12, 10), s * 7, 27.4, -.3).scale.set(.7, 2.5, 1.5); });
  koy(new THREE.CylinderGeometry(4.7, 5.6, 10, 28), 0, 16, -.8).rotation.x = .1;
  // Gömlek yakası: önde açılan iki kanat, kravat düğümü
  koy(new THREE.CylinderGeometry(5.5, 6.5, 3.6, 36, 1, true, .4, Math.PI * 2 - .8), 0, 14.2, -.3).rotation.x = .14;
  const kanat = new THREE.Shape([[.1, .3], [3.6, 2.4], [4, -1], [1.7, -3.3]].map(q => new THREE.Vector2(...q)));
  [-1, 1].forEach(s => { const k = koy(new THREE.ExtrudeGeometry(kanat, {depth: .35, bevelSize: .15, bevelThickness: .15, bevelSegments: 2}), s * .75, 14.9, 6); k.scale.x = s; k.rotation.set(-.3, s * .45, 0); }); koy(new THREE.CylinderGeometry(1.2, .85, 2.3, 8), 0, 13.6, 6.5).rotation.x = -.25;
  koy(yogur(120, 64, govde), 0, 6.5, 0);
  ic.scale.setScalar(.01); grup.add(ic);
  return {grup, gece: k => altin.color.setScalar(1 - .45 * k)};
}
