// Gökyüzü, güneş ve gölge: ılık, açık bir kış öğleden sonrası. gokKur(sahne, gölge) -> {gunes, kubbe, gece(k, kizil)}
// gece: 0 gündüz .. 1 gece (yıldızlar, ay); kizil: gün doğumu ve batımının turuncusu 0..1. shortcut: güneş gökte yer değiştirmez (gölgeler durağan), geceleyin aynı yerde ay durur; gölgelerin de dönmesi istenirse gölge haritası dakikada bir yenilenmeli.
import * as THREE from './three.min.js';
import {tuval, tohumlu, LEKE} from './arac3b.js';

export function gokKur(sahne, golge = true){
  const r = tohumlu(5);
  const doku = tuval(2048, 1024, (g, w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h * .53); q.addColorStop(0, '#3f86cf'); q.addColorStop(.45, '#83b7e6'); q.addColorStop(.8, '#cbe0f0'); q.addColorStop(1, '#f6e9d6'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    const gx = w * .3, gy = h * .36, a = g.createRadialGradient(gx, gy, 0, gx, gy, 420); a.addColorStop(0, 'rgba(255,240,205,.95)'); a.addColorStop(.1, 'rgba(255,236,198,.6)'); a.addColorStop(1, 'rgba(255,236,198,0)'); g.fillStyle = a; g.fillRect(0, 0, w, h * .53);
    // Yumuşak bulut kümeleri; dikişte kesilmesin diye karşı kenara da çizilir
    for (let k = 0; k < 17; k++) { const cx = r(0, w), cy = h * r(.2, .47), en = r(90, 250) * (cy / h + .35), n = 26;
      for (const ox of [-w, 0, w]) { const q2 = tohumlu(k + 90); for (let i = 0; i < n; i++) { const t = q2(-1, 1), R = en * (.16 + .2 * (1 - t * t)) * q2(.6, 1.1), x = cx + ox + t * en, y = cy - (1 - t * t) * en * .12 * q2(-.2, 1.3); if (x < -300 || x > w + 300) continue; const b = g.createRadialGradient(x, y - R * .2, 0, x, y, R); b.addColorStop(0, 'rgba(255,253,250,.5)'); b.addColorStop(.6, 'rgba(255,251,246,.22)'); b.addColorStop(1, 'rgba(255,250,245,0)'); g.fillStyle = b; g.fillRect(x - R, y - R, 2 * R, 2 * R); } } }
    g.fillStyle = '#f1ece6'; g.fillRect(0, h * .53, w, h);
  });
  const kubbe = new THREE.Mesh(new THREE.SphereGeometry(300, 40, 24), new THREE.MeshBasicMaterial({map: doku, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false})); kubbe.renderOrder = -10; kubbe.rotation.y = .25; sahne.add(kubbe);
  sahne.fog = new THREE.Fog('#e6e8ea', 55, 190);
  const yayik = new THREE.HemisphereLight('#dfeaff', '#e8dccb', 2.15); sahne.add(yayik);
  const gunes = new THREE.DirectionalLight('#ffe3b6', 2.5); gunes.position.set(-36, 44, 66); gunes.target.position.set(0, 0, 18); sahne.add(gunes, gunes.target);
  if (golge) { gunes.castShadow = true; gunes.shadow.mapSize.set(4096, 4096); Object.assign(gunes.shadow.camera, {left: -46, right: 46, top: 40, bottom: -34, near: 10, far: 150}); gunes.shadow.bias = -.0005; gunes.shadow.normalBias = .05; gunes.shadow.radius = 3; gunes.shadow.autoUpdate = false; gunes.shadow.needsUpdate = true; }
  const ak = new THREE.Color('#ffffff'), lacivert = new THREE.Color('#26325f'), sis = new THREE.Color('#e6e8ea'), sisG = new THREE.Color('#2d3760');
  const turuncu = new THREE.Color('#ff9f68'), gunR = new THREE.Color('#ffe3b6'), gunK = new THREE.Color('#ff9a4d'), ayR = new THREE.Color('#a9bcff'), yayR = new THREE.Color('#dfeaff'), yayG = new THREE.Color('#8ea2e6'), yerR = new THREE.Color('#e8dccb'), yerG = new THREE.Color('#7f8fc4');
  // Yıldızlar ve ay kubbeyle birlikte kamerayı izler
  const yp = []; for (let i = 0; i < 900; i++) { const y = r(.06, 1), a = r(0, Math.PI * 2), q = Math.sqrt(1 - y * y); yp.push(Math.cos(a) * q * 290, y * 290, Math.sin(a) * q * 290); }
  const yg = new THREE.BufferGeometry(); yg.setAttribute('position', new THREE.Float32BufferAttribute(yp, 3)); yg.setAttribute('color', new THREE.Float32BufferAttribute(yp.map((_, i) => .45 + .55 * Math.abs(Math.sin(Math.floor(i / 3) * 7.3))), 3));
  const yildiz = new THREE.Points(yg, new THREE.PointsMaterial({size: 2.4, sizeAttenuation: false, map: LEKE, vertexColors: true, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending})); yildiz.renderOrder = -9; kubbe.add(yildiz);
  const ay = new THREE.Sprite(new THREE.SpriteMaterial({map: tuval(256, 256, (g, w) => { const m = w / 2, h = g.createRadialGradient(m, m, 40, m, m, m); h.addColorStop(0, 'rgba(210,222,255,.55)'); h.addColorStop(1, 'rgba(210,222,255,0)'); g.fillStyle = h; g.fillRect(0, 0, w, w); g.fillStyle = '#f4f1e4'; g.beginPath(); g.arc(m, m, 46, 0, 7); g.fill(); g.fillStyle = 'rgba(170,172,180,.45)'; [[-14, -12, 11], [12, -18, 7], [8, 12, 13], [-18, 16, 7], [24, 4, 6]].forEach(([x, y, R]) => { g.beginPath(); g.arc(m + x, m + y, R, 0, 7); g.fill(); }); }), transparent: true, depthWrite: false, fog: false, toneMapped: false}));
  { const a = .3 * Math.PI * 2, t = .33 * Math.PI; ay.position.set(-Math.cos(a) * Math.sin(t), Math.cos(t), Math.sin(a) * Math.sin(t)).multiplyScalar(280); ay.scale.setScalar(62); ay.renderOrder = -8; kubbe.add(ay); }
  return {gunes, kubbe, gece(k, kizil = 0){
    kubbe.material.color.lerpColors(ak, lacivert, k).lerp(turuncu, kizil * .5 * (1 - k * .55)); sahne.fog.color.lerpColors(sis, sisG, k).lerp(turuncu, kizil * .35 * (1 - k * .6));
    yayik.intensity = 2.15 - 1.1 * k; yayik.color.lerpColors(yayR, yayG, k); yayik.groundColor.lerpColors(yerR, yerG, k); gunes.intensity = 2.5 - 1.95 * k; gunes.color.lerpColors(gunR, gunK, kizil).lerp(ayR, k);
    const g = Math.max(0, k - .35) / .65; yildiz.visible = ay.visible = g > 0; yildiz.material.opacity = g; ay.material.opacity = g;
  }};
}
