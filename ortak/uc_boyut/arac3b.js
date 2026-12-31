// 3B okul bahçesinin ortak araçları: durağan parçaları tek ağda toplayan Toplu, tuval dokuları, tohumlu rastgelelik.
import * as THREE from './three.min.js';

// Aynı tohum aynı sahneyi verir: ağaçlar, kar öbekleri her açılışta aynı yerde durur.
export function tohumlu(n = 7){ let a = n >>> 0; return (x = 0, y = 1) => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return x + (y - x) * (((t ^ (t >>> 14)) >>> 0) / 4294967296); }; }
export const yumusak = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const aciFark = a => Math.atan2(Math.sin(a), Math.cos(a));
export const YAZI = '"Baloo 2","Segoe UI",Arial,sans-serif';
// Telefon ve tablet (ya da az bellekli cihaz): tuval dokuları yarı boyutta çizilir, ekran kartı belleği dörtte bire iner. Tam boyutta telefonda sekme bellek yetmeyip kapanıyordu.
export const HAFIF = matchMedia('(pointer: coarse)').matches || (navigator.deviceMemory || 8) <= 4;
export const KUCUK = HAFIF ? .5 : 1;
// Telefonda çökme izi: kurulan son bölüm, tuval ve ağ localStorage bahce_3b_ayrinti'ye yazılır; sayfa çökerse ortak/bahce_3b.js scores_tani3b'ye yollar
let izNo = 0, izBolum = '';
const izle = s => { if (HAFIF) try { localStorage.setItem('bahce_3b_ayrinti', s.slice(0, 90)); } catch (_) {} };
export const bolum = b => { izBolum = b; izle(b); };
// Ekran kartı sıfırlanınca tarayıcı 2B tuvallerin içini siler, sonra contextrestored gönderir: yeniden çizip dokuyu tazele.
// Tuvali işlemcide tutmak (willReadFrequently) silinmeyi önlüyordu ama 3B bahçenin ilk karesini 14 sn'den 45 sn'ye çıkardı (2026-12-31).
export const geriCiz = (c, yaz, t) => c.addEventListener('contextrestored', () => { yaz(); t.needsUpdate = true; });

export function tuval(w, h, ciz, {tekrar, renk = true} = {}){
  izle(`${izBolum} tuval${++izNo} ${w}x${h}`); const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * KUCUK)); c.height = Math.max(1, Math.round(h * KUCUK));
  const g = c.getContext('2d'), yaz = () => { g.setTransform(c.width / w, 0, 0, c.height / h, 0, 0); ciz(g, w, h); }; yaz();   // çizim kodu tam boyut ölçüsüyle çalışır
  const t = new THREE.CanvasTexture(c); if (renk) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; geriCiz(c, yaz, t);
  if (tekrar) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(tekrar[0], tekrar[1]); }
  return t;
}
// Bulanık lekeler: filtre her fill'de ayrı uygulanınca ekran kartı tuvali saniyelerce boyuyor (okul zemini tek başına 8 sn, 2026-12-31).
// Şekiller kenar payı olan boş tuvale filtresiz çizilir, sonuç tek seferde bulanıklaşır; görüntü aynı. Bulanıklık yarıçapı tuvalin ölçeğinden etkilenmez (piksel).
export function bulanik(g, px, ciz){
  const m = g.getTransform(), p = Math.ceil(px * 3), c = document.createElement('canvas'); c.width = g.canvas.width + 2 * p; c.height = g.canvas.height + 2 * p;
  const k = c.getContext('2d'); k.setTransform(m.a, m.b, m.c, m.d, m.e + p, m.f + p); k.fillStyle = g.fillStyle; ciz(k);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${px}px)`; g.drawImage(c, -p, -p); g.restore();
}
export function sigdir(g, metin, enCok, boy, kalin = 800){ do { g.font = `${kalin} ${boy}px ${YAZI}`; boy -= 1; } while (g.measureText(metin).width > enCok && boy > 8); }

const M = new THREE.Matrix4(), N = new THREE.Matrix3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), R1 = new THREE.Color(), R2 = new THREE.Color();
export const KUTU = new THREE.BoxGeometry(1, 1, 1), SILINDIR = new THREE.CylinderGeometry(1, 1, 1, 12), KURE = new THREE.SphereGeometry(1, 16, 11), KONI = new THREE.ConeGeometry(1, 1, 14);
// Durağan parçaları tek ağda birleştirir (yüzlerce parça tek çizim). Doku koordinatı dünya konumundan gelir; kar: yukarı bakan yüzeyler bu renge döner.
export class Toplu {
  constructor(){ this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; }
  ekle(geo, renk, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0, kar = null){
    M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz)); return this.matris(geo, renk, M, kar);
  }
  matris(geo, renk, m, kar = null){
    N.getNormalMatrix(m); const bas = this.p.length / 3, p = geo.attributes.position, n = geo.attributes.normal, vc = geo.attributes.color, ka = geo.attributes.kar;
    R1.set(renk); R2.set(kar || '#fbfdff');
    for (let k = 0; k < p.count; k++) {
      V.fromBufferAttribute(p, k).applyMatrix4(m); this.p.push(V.x, V.y, V.z); const {x, y, z} = V;
      V.fromBufferAttribute(n, k).applyMatrix3(N).normalize(); this.n.push(V.x, V.y, V.z);
      const ax = Math.abs(V.x), ay = Math.abs(V.y), az = Math.abs(V.z);
      if (ay > ax && ay > az) this.u.push(x / 2, z / 2); else if (ax > az) this.u.push(z / 2, y / 2); else this.u.push(x / 2, y / 2);
      const t = ka ? ka.getX(k) : kar ? yumusak(.3, .62, V.y) : 0, r = vc ? [vc.getX(k), vc.getY(k), vc.getZ(k)] : [1, 1, 1];
      this.c.push(R1.r * r[0] * (1 - t) + R2.r * t, R1.g * r[1] * (1 - t) + R2.g * t, R1.b * r[2] * (1 - t) + R2.b * t);
    }
    if (geo.index) for (let k = 0; k < geo.index.count; k++) this.i.push(bas + geo.index.getX(k)); else for (let k = 0; k < p.count; k++) this.i.push(bas + k);
    return this;
  }
  kutu(x0, y0, z0, x1, y1, z1, renk, kar){ return this.ekle(KUTU, renk, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, 0, 0, 0, kar); }
  silindir(x, y0, z, r, h, renk, kar){ return this.ekle(SILINDIR, renk, x, y0 + h / 2, z, r, h, r, 0, 0, 0, kar); }
  // a'dan b'ye çubuk
  cubuk(a, b, r, renk){ const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length();
    M.compose(A.addScaledVector(d, .5), Q.setFromUnitVectors(V.set(0, 1, 0), d.normalize()), S.set(r, L, r)); return this.matris(SILINDIR, renk, M); }
  geometri(){
    izle(`${izBolum} ag${++izNo} ${this.p.length / 3}`); const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i);
    return g;
  }
  ag(mat, golge = true){ const m = new THREE.Mesh(this.geometri(), mat); m.castShadow = m.receiveShadow = golge; return m; }
}
// Gezici nesnelerin parçaları için ortak renkli malzeme (köşe renkli).
export const RENKLI = new THREE.MeshLambertMaterial({vertexColors: true});
export const PARLAK = new THREE.MeshPhongMaterial({vertexColors: true, shininess: 70, specular: '#8a94a0'});
// Bir grubun altındaki düz renkli ağları (kol, bacak gibi dönen gruplar ayrı kalarak) grup başına tek ağa indirir: 30 öğrenci ~1500 yerine ~300 çizim.
export function sadelestir(g, oynar = new Set()){
  [...g.children].forEach(c => { if (!c.isMesh && !c.isSprite && !oynar.has(c)) sadelestir(c, oynar); });
  const l = g.children.filter(c => c.isMesh && !oynar.has(c) && !c.children.length && c.visible && !c.renderOrder && c.material.type !== 'MeshBasicMaterial' && !c.material.map && !c.material.transparent && c.material.side === THREE.FrontSide);
  if (l.length < 2) return;
  const t = new Toplu();
  l.forEach(c => { c.updateMatrix(); t.matris(c.geometry, c.material.vertexColors ? '#ffffff' : c.material.color, c.matrix); g.remove(c); });
  const m = new THREE.Mesh(t.geometri(), RENKLI); m.userData.toplu = true; g.add(m);
}
// Yumuşak ışık lekesi: ampul halesi, kar tanesi, fişek kıvılcımı
export const LEKE = tuval(64, 64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.75)'); r.addColorStop(.6, 'rgba(255,255,255,.18)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
export function svgDokusu(svg, w, h){
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * KUCUK)); c.height = Math.max(1, Math.round(h * KUCUK)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const im = new Image(), yaz = () => { if (im.naturalWidth) c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); }; im.onload = () => { yaz(); t.needsUpdate = true; }; geriCiz(c, yaz, t);
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return t;
}
