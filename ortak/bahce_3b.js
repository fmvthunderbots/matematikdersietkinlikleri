// Üç boyutlu okul bahçesi: 4 İşlem 1 Kelime (5) ve Matematik Dünyası (6) bahce.js, kis_senlik.js ve bahce_online.js'ten SONRA yükler.
// Cihaz uygunsa (WebGL2 ve ekran kartı) bahçe üç boyutlu açılır (ortak/uc_boyut/bahce3b.js ilk girişte indirilir); uygun değilse, yüklenemezse ya da yavaş çalışırsa eski 2B bahçe aynen açılır.
// Oyunun kuralları ve kayıtları iki görünümde ortaktır. Köşedeki düğme görünümü değiştirir, seçim cihazda durur (localStorage bahce_gorunum: '2b' | '3b').
// Yaz bahçesinde (bahce_yaz.js, 8 Mart'tan sonra) 3B görünüm henüz yok: kisAdim tanımsızdır, bu dosya hiçbir şey yapmaz.
(() => {
  if (typeof kisAdim !== 'function') return;
  const ANAHTAR = 'bahce_gorunum', saha = $('saha'), kendi = document.currentScript.src, kur2B = window.bahceKur;
  const oku = () => { try { return localStorage.getItem(ANAHTAR); } catch (_) { return null; } }, yaz = v => { try { localStorage.setItem(ANAHTAR, v); } catch (_) {} };
  let gpu = '';
  const webgl = (() => { try { const g = document.createElement('canvas').getContext('webgl2', {failIfMajorPerformanceCaveat: true}); if (!g) return false; const e = g.getExtension('WEBGL_debug_renderer_info'); gpu = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); const k = g.getExtension('WEBGL_lose_context'); if (k) k.loseContext(); return true; } catch (_) { return false; } })();
  if (/[?&]tani=1/.test(location.search)) import(new URL('uc_boyut/tani3b.js', kendi).href);   // telefonda çökme tanısı (?yerel=1&tani=1), uc_boyut/tani3b.js
  if (!webgl) return;
  // Telefonda sekme çökünce sayfa kapanıp yeniden açılır (hata yakalanamaz). 3B indirilmeye başlarken işaret bırakılır (hangi adımda olduğu yazılır),
  // sayfa düzgün kapanınca ya da arkaya geçince silinir. Açılışta işaret duruyorsa önceki açılış 3B'de çökmüştür: bu sefer 2B açılır, öğrenci düğmeyle yeniden deneyebilir.
  const IZ = 'bahce_3b_iz', ADIM = {yukle: 'yüklenirken', kur: 'kurulurken', ciz: 'açılırken', gez: 'gezerken'};
  const iz = v => { try { if (v) localStorage.setItem(IZ, v); else localStorage.removeItem(IZ); } catch (_) {} };
  let coktu = null, asama = ''; try { coktu = localStorage.getItem(IZ); } catch (_) {}
  if (coktu) { iz(''); yaz('2b'); }
  const isaret = a => { asama = a; iz(document.hidden ? '' : a); };
  addEventListener('pagehide', () => iz('')); document.addEventListener('visibilitychange', () => iz(document.hidden ? '' : asama));
  // Telefon ve tablette 3B şimdilik öğrenci isterse açılır (S25'te bile çöktü, nedeni bulunana kadar); seçim cihazda durur
  const dokunmatik = matchMedia('(pointer: coarse)').matches;
  // Telefon/tablette 3B çökünce ya da açılınca kısa cihaz bilgisi scores_tani3b'ye gider (ad yok): çökme kimsenin anlatmasına gerek kalmadan görülsün
  const ayrintiOku = () => { try { return localStorage.getItem('bahce_3b_ayrinti') || ''; } catch (_) { return ''; } };
  const rapor = (olay, ek) => { try { if (!dokunmatik || /[?&](yerel|test)=1/.test(location.search) || !(window.firebase && firebase.apps.length)) return; const t = s => String(s).replace(/[<>"`&]/g, '').slice(0, 100);
    firebase.database().ref('scores_tani3b').push({olay, gpu: t(gpu), tarayici: t((navigator.userAgent.match(/Android [^;)]*|Chrome\/[\d.]+|SamsungBrowser\/[\d.]+/g) || []).join(' ')), ekran: t(`${innerWidth}x${innerHeight}x${devicePixelRatio}`), bellek: navigator.deviceMemory || 0, sayfa: t(location.pathname.split('/').slice(-2, -1)[0] || ''), uygulama: matchMedia('(display-mode: standalone)').matches, ts: Date.now(), ...Object.fromEntries(Object.entries(ek).map(([k, v]) => [k, typeof v === 'string' ? t(v) : v]))}); } catch (_) {} };
  document.head.insertAdjacentHTML('beforeend', `<style>
.saha.uc{min-height:220px;background:#bcd9f0;cursor:grab}.saha.uc>*{display:none!important}
.saha.uc>.uc3b,.saha.uc>.sn-mesaj,.saha.uc>.bh-ipucu{display:block!important}
.saha.uc>.uc-tuval{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.saha.uc>.sn-mesaj,.saha.uc>.bh-ipucu{z-index:5003}
.uc-harita{position:absolute;left:12px;top:12px;width:176px;height:110px;border-radius:14px;border:3px solid rgba(255,255,255,.85);box-shadow:0 4px 14px rgba(15,23,42,.3);z-index:5002;pointer-events:none}
.uc-joy{position:absolute;left:14px;bottom:14px;width:112px;height:112px;border-radius:50%;background:rgba(255,255,255,.28);border:3px solid rgba(255,255,255,.75);z-index:5002;touch-action:none}
.uc-joy i{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:0 2px 8px rgba(0,0,0,.3)}
.uc-dugme{position:absolute;right:12px;bottom:12px;z-index:5003;padding:8px 14px;border-radius:999px;border:3px solid #fff;background:linear-gradient(180deg,#3b82f6,#1d4ed8);color:#fff;font:800 14px/1 system-ui,sans-serif;box-shadow:0 4px 12px rgba(0,0,0,.3);cursor:pointer}
.uc-bekle{position:absolute;inset:0;display:grid;place-items:center;align-content:center;gap:14px;background:linear-gradient(180deg,#8fc1ea,#eaf3fb);color:#1e3a5f;font:800 20px/1.3 system-ui,sans-serif;text-align:center;z-index:5004}
.uc-bekle b{font-size:46px;animation:ucDon 2.4s linear infinite}@keyframes ucDon{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.uc-bekle b{animation:none}}
/* Sahada oynarken yürünmez: teker gizlenir, 💬 yerine döner */
.uc-oyunda .saha.uc>.uc-joy{display:none!important}
@media (pointer:coarse){.uc-acik:not(.uc-oyunda) .bo-kutu{left:140px}}
@media (max-width:767px),(max-height:560px){.uc-harita{width:120px;height:75px;left:8px;top:8px;border-width:2px}.uc-joy{width:96px;height:96px}.uc-dugme{right:8px;bottom:8px;padding:7px 11px;font-size:12px;border-width:2px}.uc-acik #btnAyril{bottom:58px}}
@media (max-width:560px){.uc-acik #bhSoru{top:90px}}   /* küçük haritanın altında */
@media (pointer:coarse) and (max-width:767px),(pointer:coarse) and (max-height:560px){.uc-acik:not(.uc-oyunda) .bo-kutu{left:8px;padding-left:110px}}
@media (pointer:coarse) and (max-width:560px){.uc-acik:not(.uc-oyunda) .bo-kutu{bottom:48px}}   /* "Tepeden gör" ile çakışmasın */
</style>`);
  let gor = null, uc = false, yukleniyor = null, istek = 0, olmadi = false;
  const dugme = document.createElement('button'); dugme.type = 'button'; dugme.className = 'uc-dugme';
  dugme.addEventListener('pointerdown', e => e.stopPropagation());
  dugme.onclick = () => { dugme.blur(); if (bahce && bahce.P.katildi) ayril(); yaz(uc ? '2b' : '3b'); bahceKur(true); };
  const dugmeKoy = () => { if (olmadi) { dugme.remove(); return; } dugme.textContent = uc ? '🗺️ Tepeden gör' : '🧊 3B gez'; dugme.title = uc ? 'Eski bahçe görünümüne geç' : 'Üç boyutlu bahçeye geç'; saha.parentElement.appendChild(dugme); };
  const kip = v => { uc = v; isaret(v ? 'ciz' : ''); if (v) setTimeout(() => { if (asama === 'ciz') { isaret('gez'); rapor('acildi', {ayrinti: ayrintiOku()}); } }, 10000); saha.classList.toggle('uc', v); saha.parentElement.classList.toggle('uc-acik', v); if (!v) saha.parentElement.classList.remove('uc-oyunda'); if (gor) gor.gorunum(v); };
  // Çizim durursa ya da yavaş kalırsa 2B'ye döner; seçim yazılmaz ama bu ziyarette yeniden denenmez

  const vazgec = neden => { if (olmadi) return; olmadi = true; bildir(neden + ' Bahçeyi tepeden gösteriyoruz.', 'iyi'); setTimeout(() => { if (aktifEkran === 'ekBahce') bahceKur(false); else kip(false); }, 0); };
  window.bahceKur = async function(ilk){
    const bu = ++istek;
    const secim = oku();
    if (olmadi || secim === '2b' || (!secim && dokunmatik)) { if (uc) oyuncuKonum = null; if (uc) ilk = true; kip(false); kur2B(ilk); dugmeKoy();
      if (coktu) { let a = ''; try { a = localStorage.getItem('bahce_3b_ayrinti') || ''; localStorage.removeItem('bahce_3b_ayrinti'); } catch (_) {}
        rapor('coktu', {adim: coktu, ayrinti: a}); const [k, p] = a.split('/'); bildir('Üç boyutlu bahçe bu cihazda ' + (ADIM[coktu] || '') + (coktu === 'ciz' && p ? ` (${k}. kare, ${p} kişi)` : '') + ' kapandı, bahçeyi tepeden gösteriyoruz. Yeniden denemek için 🧊 3B gez.', 'iyi'); coktu = null; }
      return; }
    if (!gor) {
      bahceDur(); saha.innerHTML = '<div class="uc-bekle" role="status"><b>❄️</b>Bahçe hazırlanıyor…</div>';
      isaret('yukle'); yukleniyor = yukleniyor || import(new URL('uc_boyut/bahce3b.js', kendi).href);
      try { const m = await yukleniyor; await new Promise(t => setTimeout(t, 30)); isaret('kur'); gor = gor || m.ac(saha, {vazgec}); }
      catch (h) { console.error('3B bahçe açılamadı:', h); yukleniyor = null; olmadi = true; isaret(''); }
      if (bu !== istek || aktifEkran !== 'ekBahce') { if (!uc) isaret(''); return; }   // beklerken bahçeden çıktı ya da yeniden istendi
      if (olmadi) return window.bahceKur(ilk);
    }
    if (!uc) ilk = true;
    kip(true); kur2B(ilk); if (bahce) gor.bagla(bahce, ilk); dugmeKoy();
  };
  window.bahce3B = () => gor;   // deneme için
})();
