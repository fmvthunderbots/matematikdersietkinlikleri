// Tanı sayfası: Matematik Dünyası ?yerel=1&tani=1 ile açılınca (ortak/bahce_3b.js yükler) 3B bahçeyi parça parça çizer, sonra karakterlerle tam açar.
// Telefon çökerse "Yeniden Yükle" sayfayı yeniden açar: tanı kaldığı yerden sürer (localStorage bahce_3b_tani), çökerten parçayı yazar ve atlar.
// Sonunda sonuç listesi ekranda kalır; fotoğrafı çekilip gönderilir. Öğrenci akışına dokunmaz, veritabanına yazmaz (?yerel=1 şart).
const ANAHTAR = 'bahce_3b_tani', bekle = ms => new Promise(r => setTimeout(r, ms)), kare = () => new Promise(r => requestAnimationFrame(() => r()));
const bos = () => ({faz: 'parca', kayit: [], atla: [], tamam: 0, kuruldu: false, bekleyen: null});
let S; try { S = JSON.parse(localStorage.getItem(ANAHTAR)) || bos(); } catch (_) { S = bos(); }
let kapali = false; const kaydet = () => { if (!kapali) try { localStorage.setItem(ANAHTAR, JSON.stringify(S)); } catch (_) {} };
const pano = document.createElement('div'), metin = document.createElement('div'), dugme = document.createElement('button');
pano.style.cssText = 'position:fixed;left:0;right:0;bottom:0;max-height:45%;overflow:auto;z-index:99999;background:rgba(15,23,42,.95);color:#e2e8f0;font:13px/1.45 system-ui,sans-serif;padding:10px 12px;white-space:pre-wrap;pointer-events:none';
dugme.textContent = 'Tanıyı baştan başlat'; dugme.style.cssText = 'pointer-events:auto;margin-top:8px;padding:6px 12px;font:inherit';
dugme.onclick = () => { kapali = true; try { localStorage.removeItem(ANAHTAR); } catch (_) {} location.reload(); };   // süren adım artık kayıt yazmaz
pano.append(metin, dugme); document.body.append(pano);
const yaz = () => {
  if (S.faz !== 'bitti') { metin.textContent = 'TANI: 3B bahçe (çökerse Yeniden Yükle\'ye basın, kaldığı yerden sürer)\n' + S.kayit.join('\n'); pano.scrollTop = pano.scrollHeight; return; }
  // Bitince özet başta: fotoğrafta çöken adımlar ve tam bahçe sonucu görünsün
  const ozet = S.kayit.filter((x, i) => !i || /^(✖|!|✔ (yükleme|sahne|bütün|tam))/.test(x)), iyi = S.kayit.filter(x => x.startsWith('✔ parça')).length;
  pano.style.maxHeight = '100%'; metin.textContent = 'TANI SONUCU (bu ekranın fotoğrafını gönderin)\n' + ozet.join('\n') + `\nsorunsuz parça: ${iyi}\n\nAyrıntı:\n` + S.kayit.join('\n'); pano.scrollTop = 0;
};
const not = s => { S.kayit.push(s); kaydet(); yaz(); };
const adim = (ad, sonra, no) => { S.bekleyen = {ad, sonra, no}; kaydet(); };   // çizimden önce yazılır: sayfa çökerse bir dahaki açılışta bu adım "çöktü" sayılır
const ayrinti = () => { try { const [k, p] = (localStorage.getItem('bahce_3b_ayrinti') || '').split('/'); return p ? ` (${k}. kare, ${p} kişi)` : ''; } catch (_) { return ''; } };

async function parcalar(){
  let t = performance.now(); adim('3B dosyalarını yükleme', 'bitti'); const m = await import('./bahce3b.js');
  if (!S.kuruldu) not(`✔ yükleme ${Math.round(performance.now() - t)} ms`);
  const kutu = document.createElement('div'); kutu.style.cssText = 'position:fixed;left:0;top:0;right:0;height:55%;z-index:99998;background:#000'; document.body.append(kutu);
  t = performance.now(); adim('sahne kurma', 'bitti'); const {sahne, kam, ren} = m.ac(kutu, {vazgec: n => not('! vazgeçti: ' + n)}).deney;
  if (!S.kuruldu) { not(`✔ sahne kurma ${Math.round(performance.now() - t)} ms`); S.kuruldu = true; }
  ren.domElement.style.cssText = 'width:100%;height:100%;display:block'; kutu.append(ren.domElement);
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25)); ren.setSize(kutu.clientWidth, kutu.clientHeight, false);
  kam.aspect = kutu.clientWidth / kutu.clientHeight; kam.position.set(6, 24, 40); kam.lookAt(6, 0, 4); kam.updateProjectionMatrix();
  const say = o => { let n = 0; o.traverse(c => { const p = c.geometry && c.geometry.attributes.position; if (p) n += p.count; }); return n; };
  const doku = o => { let v = false; o.traverse(c => { if (c.material && c.material.map) v = true; }); return v; };
  // Okul binası gibi büyük gruplar kendi parçalarına bölünür; her parça ekran dışında kalsa da çizilsin diye kırpma kapalı
  const parca = []; sahne.children.forEach(c => { if (c.isGroup && c.children.length > 1 && say(c) > 50000) parca.push(...c.children); else parca.push(c); });
  parca.forEach(p => { p.visible = false; p.traverse(c => { c.frustumCulled = false; }); });
  if (S.tamam) { parca.slice(0, S.tamam).forEach((p, i) => { if (!S.atla.includes(i)) p.visible = true; }); adim('geçen parçaları birlikte çizme', 'tam'); ren.render(sahne, kam); await kare(); }
  for (let i = S.tamam; i < parca.length; i++) {
    const p = parca[i], ad = `parça ${i + 1}/${parca.length}: ${p.type}${p.name ? ' ' + p.name : ''}, ${say(p)} köşe${doku(p) ? ', dokulu' : ''}`;
    if (S.atla.includes(i)) continue;
    p.visible = true; adim(ad, 'parca', i); ren.render(sahne, kam); await kare(); ren.render(sahne, kam); await kare(); await bekle(40);
    S.tamam = i + 1; not('✔ ' + ad);
  }
  adim('bütün parçalar 3 sn (geç gelen dokular)', 'tam'); t = performance.now(); while (performance.now() - t < 3000) { ren.render(sahne, kam); await kare(); }
  not('✔ bütün parçalar birlikte 3 sn'); S.faz = 'tam'; S.bekleyen = null; kaydet(); await bekle(300); location.reload(); await new Promise(() => {});   // tam bahçe temiz bellekle denensin; sayfa kapanana dek sonraki adım başlamasın
}

async function tam(){
  try { localStorage.setItem('bahce_gorunum', '3b'); localStorage.removeItem('bahce_3b_iz'); } catch (_) {}
  adim('tam bahçe, karakterlerle, 20 sn', 'bitti');
  oyuncu = Object.keys(OGRETMEN)[0]; jetonGoster(); ekran('ekBahce'); requestAnimationFrame(() => bahceKur(true));
  for (let i = 0; i < 50; i++) { const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === '6-A' && x.offsetParent); if (b) { b.click(); break; } await bekle(100); }
  await bekle(20000);
  S.bekleyen = null; S.faz = 'bitti'; not(`✔ tam bahçe 20 sn${ayrinti()}, 3B ${document.querySelector('.saha.uc') ? 'açık' : 'kapandı'}`);
}

(async () => {
  if (!/[?&]yerel=1/.test(location.search)) { not('Adrese ?yerel=1 ekleyin (tanı veritabanına yazmasın).'); return; }
  if (S.bekleyen) { const b = S.bekleyen; not(`✖ ${b.ad}: ÇÖKTÜ${b.sonra === 'bitti' ? ayrinti() : ''}`); if (b.no !== undefined && b.no !== null) S.atla.push(b.no); S.faz = b.sonra; S.bekleyen = null; kaydet(); }
  yaz();
  if (!S.kayit.length) {
    const g = document.createElement('canvas').getContext('webgl2'), e = g && g.getExtension('WEBGL_debug_renderer_info');
    not(`Cihaz: ${g ? g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER) + ', en büyük doku ' + g.getParameter(g.MAX_TEXTURE_SIZE) : 'WebGL2 yok'}, bellek ${navigator.deviceMemory || '?'} GB, ekran ${innerWidth}x${innerHeight} x${devicePixelRatio}\n${navigator.userAgent}`);
    const k = g && g.getExtension('WEBGL_lose_context'); if (k) k.loseContext();
  }
  while (typeof hazir !== 'undefined' && !hazir) await bekle(200);
  if (S.faz === 'parca') await parcalar();
  if (S.faz === 'tam') await tam();
  if (S.faz === 'bitti') { kaydet(); yaz(); }
})();
