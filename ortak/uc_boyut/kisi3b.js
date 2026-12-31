// Karakterin çevresindeki ortak görseller: ad etiketi, söz balonu, kral ve kraliçenin ışıltısı. 3B okul bahçesi (bahce3b.js) ve okulun içi (ic3b.js) kullanır.
import * as THREE from './three.min.js';
import {tuval, YAZI, geriCiz} from './arac3b.js';

const PI = Math.PI;
export function etiket(yazi, {zemin = 'rgba(27,33,64,.86)', renk = '#fff', boy = .27, kenar = '', nokta: nk = ''} = {}){   // yazi '\n' ile iki satır olabilir (uzun söz)
  const c = document.createElement('canvas'), g = c.getContext('2d'), f = `800 44px ${YAZI}`, sat = yazi.split('\n'), ek = (sat.length - 1) * 50; g.font = f; const w = Math.ceil(Math.max(...sat.map(s => g.measureText(s).width))) + 44 + (nk ? 34 : 0); c.width = Math.min(1024, w); c.height = 68 + ek; boy *= c.height / 68;
  const yaz = () => { g.fillStyle = zemin; g.beginPath(); g.roundRect(3, 3, c.width - 6, 62 + ek, 24); g.fill(); if (kenar) { g.strokeStyle = kenar; g.lineWidth = 5; g.stroke(); } if (nk) { g.fillStyle = nk; g.beginPath(); g.arc(34, 34, 11, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); }
  g.font = f; g.fillStyle = renk; g.textBaseline = 'middle'; if (sat[1]) g.textAlign = 'center'; sat.forEach((s, i) => g.fillText(s, sat[1] ? c.width / 2 : 22 + (nk ? 34 : 0), 37 + i * 50, c.width - 44)); }; yaz(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; geriCiz(c, yaz, t);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: t, transparent: true, depthWrite: false, fog: false})); s.renderOrder = 6; s.userData = {en: c.width / c.height * boy, boy, yazi}; s.scale.set(s.userData.en, boy, 1); return s;
}
export const etiketSil = s => { if (!s) return; if (s.parent) s.parent.remove(s); s.material.map.dispose(); s.material.dispose(); };
const ikiSatir = y => { if (y.length < 30) return y; const o = y.length / 2, i = [...y].reduce((e, h, k) => h === ' ' && Math.abs(k - o) < Math.abs(e - o) ? k : e, -99); return i < 0 ? y : y.slice(0, i) + '\n' + y.slice(i + 1); };
// Söz balonu: uzun söz iki satır, yalnız emoji büyük
export function balon(yazi){ const s = etiket(ikiSatir(yazi), {zemin: '#ffffff', renk: '#0f172a', boy: /\p{L}/u.test(yazi) ? .36 : .55, kenar: '#93c5fd'}); s.renderOrder = 8; return s; }
// Kral ve kraliçenin ışıltısı (2B'deki kr-isik, kr-yildiz): altın hale ve yükselen yıldızlar. Eklemeli karışım (Additive) gündüz karda görünmez, onun için düz karışım.
const HALE = tuval(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); [[0, .95, '255,232,120'], [.4, .75, '255,205,50'], [.65, .32, '255,190,40'], [.85, .08, '255,190,40'], [1, 0, '255,190,40']].forEach(([k, a, c]) => r.addColorStop(k, `rgba(${c},${a})`)); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const PIRILTI = tuval(64, 64, (g, w) => { g.translate(w / 2, w / 2); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, R = i % 2 ? 6 : 26; g.lineTo(Math.cos(a) * R, Math.sin(a) * R); } g.closePath(); g.shadowColor = '#f59e0b'; g.shadowBlur = 8; g.fillStyle = '#fff3a3'; g.fill(); g.strokeStyle = '#f59e0b'; g.lineWidth = 2; g.stroke(); });
// giy kral ya da kraliçe ise ışıltıyı gruba ekler; isikAdim her karede oynatır
export const isikKur = (giy, grup) => typeof KRALIYET !== 'undefined' && KRALIYET.has(giy.karakter) ? [0, 1, 2, 3, 4, 5].map(i => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: i ? PIRILTI : HALE, transparent: true, depthWrite: false, toneMapped: false})); s.scale.setScalar(i % 2 ? .34 : .24); s.position.y = .85; grup.add(s); return s; }) : null;
export const isikAdim = (isik, t) => isik.forEach((s, i) => { if (i) { const a = t * 1.1 + i * PI * .4, p = (t * .38 + i / 5) % 1; s.position.set(Math.cos(a) * .62, .15 + 1.7 * p, Math.sin(a) * .62); s.material.opacity = Math.min(1, 1.6 * Math.sin(p * PI)); } else { const n = 1 + .09 * Math.sin(t * 2.86); s.scale.set(2.1 * n, 2.6 * n, 1); } });
