// Karakterlerin gövde, kol ve bacaklarını tek çizimde toplar: 24 öğrenci ~250 yerine 1 çizim, görüntü aynı. Parçalar sahnede yalnız konumları için kalır (katman 31'i kamera görmez).
import * as THREE from './three.min.js';
import {Toplu, RENKLI} from './arac3b.js';

const BIRIM = new THREE.Matrix4(), BEYAZ = '#ffffff';
const uygun = m => m.isMesh && m.material.type === 'MeshLambertMaterial' && !m.material.map && !m.material.transparent && m.material.side === THREE.FrontSide && !m.material.emissive.getHex();
export class Yigin {
  constructor(sahne){ this.kose = 150000; this.dizi = 700000; this.adet = 320; const b = this.b = new THREE.BatchedMesh(this.adet, this.kose, this.dizi, RENKLI); b.sortObjects = false; b.frustumCulled = false; sahne.add(b); }
  // k: karakter3B sonucu; döner: parça listesi (guncelle ve sil bunu ister). Eldeki eşya kendi malzemesiyle ayrı çizilir.
  ekle(k){
    const l = [], gez = o => { if (o.isGroup && k.oynar.has(o)) return; if (uygun(o)) l.push(o); o.children.forEach(gez); }; gez(k.grup);
    return l.map(m => { const T = new Toplu().matris(m.geometry, m.material.vertexColors ? BEYAZ : m.material.color, BIRIM), g = T.geometri(); g.deleteAttribute('uv'); this.yer(g.attributes.position.count, g.index.count); m.layers.set(31); const geo = this.b.addGeometry(g); return {m, geo, n: this.b.addInstance(geo)}; });
  }
  yer(kose, dizi){ const b = this.b, dolu = () => b.unusedVertexCount < kose || b.unusedIndexCount < dizi;
    if (dolu()) b.optimize(); if (dolu()) b.setGeometrySize(this.kose = Math.ceil(this.kose * 1.5) + kose, this.dizi = Math.ceil(this.dizi * 1.5) + dizi);
    if (b.instanceCount >= this.adet) b.setInstanceCount(this.adet *= 2); }
  guncelle(grup, l){ if (grup.visible) grup.updateMatrixWorld(); l.forEach(({m, n}) => { this.b.setVisibleAt(n, grup.visible); if (grup.visible) this.b.setMatrixAt(n, m.matrixWorld); }); }
  sil(l){ l.forEach(p => this.b.deleteGeometry(p.geo)); }   // örneği de siler
}
