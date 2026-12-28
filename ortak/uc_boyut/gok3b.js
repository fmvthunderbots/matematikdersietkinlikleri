// Gökyüzü, güneş ve gölge: ılık, açık bir kış öğleden sonrası. gokKur(sahne, gölge) -> {gunes, kubbe, gece(k)}; gece: 0 gündüz .. 1 alacakaranlık (havai fişek görünsün)
import * as THREE from './three.min.js';
import {tuval, tohumlu} from './arac3b.js';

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
  return {gunes, kubbe, gece(k){ kubbe.material.color.lerpColors(ak, lacivert, k); sahne.fog.color.lerpColors(sis, sisG, k); yayik.intensity = 2.15 - 1.25 * k; gunes.intensity = 2.5 - 2.2 * k; }};
}
