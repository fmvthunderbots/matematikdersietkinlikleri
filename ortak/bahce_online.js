// Bahçede çevrimiçi arkadaşlar ve konuşma baloncukları. 4 İşlem 1 Kelime (5) ve Matematik Dünyası (6) bahce.js ya da bahce_yaz.js'ten (ve kis_senlik.js'ten) SONRA yükler.
// Aynı şubeden o an bahçede olanlar birbirini gerçek yerinde görür (adının önünde yeşil nokta); 💬 ile hazır söz (SOZLER) seçilir ya da kelime kartlarından cümle kurulur (bahce_soz.js); herkes o kişinin üstünde baloncuk görür. Yazı yazılmaz, veritabanına yalnız sözün numarası gider.
// Sol alttaki yeşil düğme o an çevrimiçi olanların adlarını açar.
// Veritabanı: bahce_online/<şube>/<kişi> = {ad, x, y, ts, s, st}. x, y sahanın oranı (ekranlar farklı boyda), ts ve st sunucu saati, s: SOZLER sırası (yeni söz sona eklenir, en çok 100) ya da 100'den başlayan sozKod.
// Kayıt bahçeden çıkınca (kantin, oyun, çıkış), sekme gizlenince ya da bağlantı kopunca (onDisconnect) silinir; 90 sn haber gelmeyen kayıt görünmez.
// Kota: yürürken en çok saniyede bir, dururken 25 sn'de bir kısa kayıt yazılır; yalnız kendi şuben dinlenir. Denemede (?yerel=1, ?test=1: veritabanı yok) hiçbir şey yazılmaz, baloncuk yalnız sende görünür.
// Sayfa şunları tanımlar: db, oyuncu, aktifEkran, bahceSube, bahceKim, ogretmen, esc, bildir; bahçe nesnesi (bahce) W, H, b, P, ogr, yap(ad) verir.

const SOZLER = ['Merhaba! 👋', 'Nasılsın?', 'Haydi birlikte oynayalım!', 'Benimle gel!', 'Harikasın! 🌟', 'Aferin, çok iyi! 👏', 'Teşekkürler! 😊', 'Kar topu oynayalım mı? ❄️', 'Kardan adam yapalım! ⛄', 'Görüşürüz! 👋'];
const ON_YURU = 1000, ON_DUR = 25000, ON_ESKI = 90000, ON_BALON = 4500, ON_SOZ_ARA = 2500;
const ON = {sube: '', kim: '', ref: null, ben: null, fark: 0, son: 0, sx: -1, sy: -1, uzak: new Map(), B: null, balon: null, sozSon: 0, basla: 0, duyurulan: new Set(), kutu: null, onceki: 0};
const onDb = () => typeof db !== 'undefined' && db && !(typeof YEREL !== 'undefined' && YEREL) ? db : null;
const onSube = () => typeof benimSube === 'function' ? benimSube() : bahceSube(oyuncu);   // öğretmen: şenlikte seçtiği şube
const onAnahtar = s => String(s).replace(/[.#$\[\]\/]/g, '_').slice(0, 60);
const onSaat = () => Date.now() + ON.fark;   // sunucu saati (ts, st onunla yazılır)
const sozOku = s => SOZLER[s] || (typeof sozCoz === 'function' ? sozCoz(s) : '');
const onKisa = ad => { const og = ogretmen(ad); return og ? og.etiket : typeof kisaAd === 'function' ? kisaAd(ad) : ad; };

const ON_STIL = `
.bo-kutu{position:absolute;left:12px;bottom:12px;z-index:5004;display:flex;align-items:center;gap:8px}
.bo-konus{flex:none;width:46px;height:46px;display:grid;place-items:center;border-radius:50%;border:3px solid #fff;background:linear-gradient(180deg,#22c55e,#15803d);color:#fff;font-size:22px;line-height:1;box-shadow:0 4px 12px rgba(0,0,0,.35);cursor:pointer}
.bo-konus[aria-expanded="true"]{background:linear-gradient(180deg,#fde68a,#f59e0b)}
.bo-say{cursor:pointer;padding:7px 12px;border-radius:999px;background:rgba(15,23,42,.82);color:#bbf7d0;font:800 12px/1.3 system-ui,sans-serif;border:2px solid rgba(187,247,208,.5);white-space:nowrap}
.bo-say.yok{color:#cbd5e1;border-color:rgba(203,213,225,.4)}
.bo-liste{position:absolute;left:0;bottom:56px;width:max-content;min-width:210px;max-width:min(330px,calc(100vw - 60px));max-height:min(50vh,320px);overflow:auto;padding:12px 14px;border-radius:16px;background:rgba(15,23,42,.94);border:2px solid rgba(187,247,208,.45);color:#fff;font:700 13px/1.35 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.4)}
.bo-liste ul{margin:0 0 8px;padding:0;list-style:none;display:grid;gap:5px;font-weight:800;font-size:15px}.bo-liste li::before{content:'';display:inline-block;width:9px;height:9px;margin-right:8px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 2px #fff}
.bo-liste small{color:#cbd5e1;font-size:12px}
.bo-pano,.bo-liste{color-scheme:dark;scrollbar-width:thin}
.bo-pano{position:absolute;left:0;bottom:56px;width:min(520px,calc(100vw - 40px));max-height:min(62vh,460px);overflow:auto;padding:10px;border-radius:16px;
  background:rgba(15,23,42,.94);border:2px solid rgba(255,255,255,.22);box-shadow:0 8px 24px rgba(0,0,0,.4)}
.bo-sekme{display:flex;gap:6px;margin-bottom:8px}.bo-sekme button{flex:1}
.bo-sozler{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:6px}
.bo-oneri{display:grid;gap:5px;min-height:150px;align-content:start;margin-bottom:8px}.bo-oneri p{margin:0;padding:10px;color:#e2e8f0;font:700 14px/1.4 system-ui,sans-serif}.bo-pano .bo-oneri .bo-cumle{background:#fff;color:#0f172a;border-color:#93c5fd;font-size:14px}
.bo-kart{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-top:6px}.bo-kart b{flex:none;width:86px;color:#93c5fd;font:800 12px/1.2 system-ui,sans-serif}.bo-kart div{flex:1;display:flex;flex-wrap:wrap;gap:5px}.bo-pano .bo-kart button{padding:6px 9px}
.bo-pano button[aria-pressed="true"],.bo-pano button[aria-selected="true"]{background:#fde68a;color:#422006;border-color:#fde68a}
.bo-pano button{padding:7px 10px;border-radius:12px;border:2px solid rgba(255,255,255,.22);background:rgba(255,255,255,.1);color:#fff;font:800 13px/1.2 system-ui,sans-serif;cursor:pointer;text-align:left}
.bo-pano button:hover,.bo-pano button:focus-visible{border-color:#fde68a;outline:2px solid #fde68a}
.saha .ogr.bo-gizli{display:none}
.saha .ogr.bo-uzak .ad::before{content:'';display:inline-block;width:7px;height:7px;margin-right:4px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 1.5px #fff;vertical-align:1px}
.ogr .bo-balon{position:absolute;left:50%;bottom:calc(100% + 15px);transform:translateX(-50%);padding:5px 10px;border-radius:14px;background:#fff;color:#0f172a;font:800 12px/1.25 system-ui,sans-serif;width:max-content;max-width:190px;text-align:center;
  box-shadow:0 3px 10px rgba(0,0,0,.3);z-index:2;animation:boBalon .25s ease-out}
.ogr .bo-balon::after{content:'';position:absolute;left:50%;top:100%;transform:translateX(-50%);border:6px solid transparent;border-top-color:#fff}
@keyframes boBalon{from{opacity:0;transform:translate(-50%,6px) scale(.8)}}
@media (max-width:767px),(max-height:560px){.bo-kutu{left:8px;right:8px;bottom:8px;gap:6px;pointer-events:none}.bo-kutu>*{pointer-events:auto}.bo-konus{width:38px;height:38px;font-size:18px;border-width:2px}.bo-say{font-size:11px;padding:6px 9px}.bo-pano,.bo-liste{bottom:46px}.bo-pano{padding:8px;width:auto;right:0;max-height:min(58vh,430px)}.bo-sozler{grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:5px}.bo-pano button{font-size:12px;padding:6px 8px}.bo-kart b{width:100%}.bo-oneri{min-height:120px}.ogr .bo-balon{font-size:11px;padding:4px 8px}}
@media (prefers-reduced-motion:reduce){.ogr .bo-balon{animation:none}}`;
if (typeof document !== 'undefined') document.head.insertAdjacentHTML('beforeend', `<style>${ON_STIL}</style>`);

// Bahçeye girince: kendi kaydını yaz, şubeni dinle. db yoksa yalnız baloncuk düğmesi çalışır.
function onBaglan(sube){
  ON.sube = sube; ON.kim = onAnahtar(bahceKim(oyuncu)); ON.son = 0; ON.sx = ON.sy = -1; ON.basla = Date.now();
  const d = onDb(); if (!d) return;
  d.ref('.info/serverTimeOffset').once('value', s => { ON.fark = s.val() || 0; });
  ON.ref = d.ref('bahce_online/' + onAnahtar(sube));
  ON.ben = ON.ref.child(ON.kim); ON.ben.onDisconnect().remove().catch(() => {});   // kural yoksa (yüklenmemişse) sessizce çalışmaz
  ON.ref.on('child_added', onGeldi); ON.ref.on('child_changed', onGeldi); ON.ref.on('child_removed', s => onGitti(s.key));
}
function onBirak(){
  if (!ON.sube) return;
  if (ON.ben) { ON.ben.onDisconnect().cancel().catch(() => {}); ON.ben.remove().catch(() => {}); }
  if (ON.ref) ON.ref.off();
  [...ON.uzak.keys()].forEach(onGitti);
  ON.ref = ON.ben = null; ON.sube = ''; ON.balon = null;
  if (ON.kutu) { ON.kutu.remove(); ON.kutu = null; }
}
function onGeldi(s){
  const v = s.val();
  // Yalnız bu şubenin öğrencisi ya da öğretmen görünür: başkasının adıyla yazılan kayıt bahçeye girmez.
  if (s.key === ON.kim || !v || typeof v.ad !== 'string' || !(ogretmen(v.ad) || bahceSube(v.ad) === ON.sube)) return;
  let u = ON.uzak.get(s.key);
  if (!u) {
    if (onSaat() - (v.ts || 0) > ON_ESKI) return;
    u = {ad: v.ad, el: null, st: v.st || 0}; ON.uzak.set(s.key, u);
    if (Date.now() - ON.basla > 3000 && !ON.duyurulan.has(s.key)) { ON.duyurulan.add(s.key); bildir(`🟢 ${onKisa(v.ad)} bahçeye geldi!`, 'iyi'); }
  }
  [u.x, u.y] = onOku(Math.min(1, Math.max(0, +v.x || 0)), Math.min(1, Math.max(0, +v.y || 0))); u.ts = v.ts || 0;
  if (v.st && v.st !== u.st) { u.st = v.st; const yazi = sozOku(v.s); if (onSaat() - v.st < 8000 && yazi) u.balon = onBalon(yazi); }
}
function onGitti(k){
  const u = ON.uzak.get(k); if (!u) return;
  if (u.el) u.el.remove();
  ON.uzak.delete(k);
}
// Yerin kayda yazılışı ve okunuşu; 3B bahçe (ortak/uc_boyut) kendi yerleşimini 2B'deki yere çevirir, iki görünüm birbirini doğru alanda görür.
function onYer(x, y){ return [+x.toFixed(3), +y.toFixed(3)]; }
function onOku(x, y){ return [x, y]; }
// Kendi yerini yaz: yürürken saniyede bir, dururken ara ara (bağlı olduğunu göstersin).
function onYaz(B){
  if (!ON.ben) return;
  const [x, y] = onYer(B.P.x / B.W, B.P.y / B.H), t = Date.now(), oynadi = x !== ON.sx || y !== ON.sy;
  if (t - ON.son < (oynadi ? ON_YURU : ON_DUR)) return;
  const ilk = ON.sx < 0, ts = firebase.database.ServerValue.TIMESTAMP;
  ON.sx = x; ON.sy = y; ON.son = t;
  (ilk ? ON.ben.set({ad: oyuncu, x, y, ts}) : ON.ben.update({x, y, ts})).catch(() => {});
}
const onBalon = yazi => ({yazi, bitis: performance.now() + ON_BALON + yazi.length * 40});   // uzun söz daha uzun kalır
// i: söz numarası; döner: söylendi mi (art arda basılınca bekletir)
function onSoyle(i){
  const t = Date.now(); if (t - ON.sozSon < ON_SOZ_ARA) return false; ON.sozSon = t;
  ON.balon = onBalon(sozOku(i));
  if (typeof sesTik === 'function') sesTik();
  if (ON.ben && ON.sx >= 0) { const ts = firebase.database.ServerValue.TIMESTAMP; ON.ben.update({s: i, st: ts, ts}).catch(() => {}); }
  return true;
}
function balonGoster(el, b, now){
  let s = el.querySelector(':scope > .bo-balon');
  if (!b || now > b.bitis) { if (s) s.remove(); return; }
  if (!s) { s = document.createElement('span'); s.className = 'bo-balon'; el.appendChild(s); }
  if (s.textContent !== b.yazi) { s.textContent = b.yazi; s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; }
}
// Konuşma panosu: hazır sözler ya da kelime kartlarından cümle. Kart seçildikçe altında uyan cümleler değişir; söylenen yine listeden bir cümledir.
function onPano(p, soyle){
  const kur = typeof sozOner === 'function'; let sekme = ON.sekme || 'soz', sayfa = 0; const secili = ON.kelime = ON.kelime || [];
  const grup = id => Object.keys(SOZ_KELIME).find(g => SOZ_KELIME[g].some(w => w[0] === id));
  const ciz = () => {
    const ust = p.scrollTop; ON.sekme = sekme; const oneri = kur && sekme === 'kur' && secili.length ? sozOner(secili, sayfa) : [];
    p.innerHTML = (kur ? `<div class="bo-sekme" role="tablist">${[['soz', '💬 Hazır sözler'], ['kur', '✨ Cümle kur']].map(([id, y]) => `<button type="button" role="tab" data-sekme="${id}" aria-selected="${id === sekme}">${y}</button>`).join('')}</div>` : '')
      + (sekme === 'soz' || !kur ? `<div class="bo-sozler">${SOZLER.map((y, i) => `<button type="button" data-i="${i}">${esc(y)}</button>`).join('')}</div>`
      : `<div class="bo-oneri" aria-live="polite">${secili.length ? oneri.map(o => `<button type="button" class="bo-cumle" data-i="${o.kod}">${esc(o.yazi)}</button>`).join('') + '<div class="bo-kart"><button type="button" data-baska>🔄 Başka cümle</button><button type="button" data-temizle>🧹 Temizle</button></div>' : '<p>Aşağıdan kelimeler seç. Senin için cümleler kuracağım, beğendiğine dokun.</p>'}</div>`
        + Object.entries(SOZ_KELIME).map(([g, l]) => `<div class="bo-kart"><b>${g}</b><div>${l.map(([id, ikon, y]) => `<button type="button" data-k="${id}" aria-pressed="${secili.includes(id)}">${ikon} ${esc(y)}</button>`).join('')}</div></div>`).join(''));
    p.scrollTop = ust;
  };
  p.onclick = e => {
    const b = e.target.closest('button'), d = b && b.dataset; if (!b) return;
    if (d.i) return soyle(+d.i);
    if (d.sekme) sekme = d.sekme; else if ('baska' in d) sayfa++; else if ('temizle' in d) { secili.length = 0; sayfa = 0; }
    else { const v = secili.indexOf(d.k), g = grup(d.k); if (v >= 0) secili.splice(v, 1); else { if (g !== 'Ne yapalım?') { const o = secili.findIndex(x => grup(x) === g); if (o >= 0) secili.splice(o, 1); } secili.push(d.k); } sayfa = 0; if (typeof sesTik === 'function') sesTik(); }   // eylemden birkaç kart (oyna + soru sor), ötekilerden birer kart
    ciz(); const o = p.querySelector(d.sekme ? `[data-sekme="${d.sekme}"]` : d.k ? `[data-k="${d.k}"]` : '[data-baska],[data-k]'); if (o) o.focus({preventScroll: true});
  };
  ciz();
}
const onCevrimici = () => [...new Set([...ON.uzak.values()].map(u => onKisa(u.ad)))].sort((a, b) => a.localeCompare(b, 'tr'));
function onListe(p){ const l = onCevrimici(); p.innerHTML = (l.length ? `<ul>${l.map(a => `<li>${esc(a)}</li>`).join('')}</ul>` : '') + `<small>${l.length ? 'Bu arkadaşların şu an bahçede; seni ve sözlerini görüyorlar. Adlarının yanında yeşil nokta var.' : 'Şu an bahçede başka çevrimiçi arkadaşın yok.'} Yeşil noktası olmayanlar gezinen kopyalar.</small>`; }
function onKutu(){
  const saha = $('saha'), kap = saha && saha.parentElement; if (!kap) return;
  if (ON.kutu && ON.kutu.isConnected) return;
  const k = document.createElement('div'); k.className = 'bo-kutu';
  k.innerHTML = '<button type="button" class="bo-konus" aria-label="Arkadaşlarına bir söz söyle" aria-expanded="false" title="Konuş">💬</button><button type="button" class="bo-say" aria-expanded="false" hidden></button>';
  const dug = k.querySelector('.bo-konus'), say = k.querySelector('.bo-say'), acikMi = () => k.querySelector('.bo-pano,.bo-liste');
  const kapat = () => { const p = acikMi(); if (p) p.remove(); [dug, say].forEach(d => d.setAttribute('aria-expanded', 'false')); };
  const soyle = i => { if (!onSoyle(i)) return; kapat(); dug.blur(); };   // odak düğmede kalırsa ok tuşları yine oyuncuyu yürütür
  dug.onclick = () => {
    if (k.querySelector('.bo-pano')) return kapat();
    kapat(); const p = document.createElement('div'); p.className = 'bo-pano'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Konuş');
    onPano(p, soyle); k.appendChild(p); dug.setAttribute('aria-expanded', 'true'); p.querySelector('button').focus({preventScroll: true});
  };
  say.onclick = () => {
    if (k.querySelector('.bo-liste')) return kapat();
    kapat(); const p = document.createElement('div'); p.className = 'bo-liste'; k.appendChild(p); onListe(p); say.setAttribute('aria-expanded', 'true');
  };
  k.addEventListener('keydown', e => { if (!acikMi()) return; if (e.key === 'Escape') { kapat(); dug.focus(); } e.stopPropagation(); });   // menü açıkken ok tuşları oyuncuyu yürütmesin
  k.addEventListener('pointerdown', e => e.stopPropagation());
  kap.appendChild(k); ON.kutu = k;
}
function onCiz(B, now){
  const dt = Math.min(.05, (now - (ON.onceki || now)) / 1000), sn = onSaat(), {W, H, b} = B; ON.onceki = now;
  const acik = new Set();
  ON.uzak.forEach((u, k) => {
    if (sn - u.ts > ON_ESKI) return onGitti(k);   // bağlantısı kopmuş, kaydı kalmış
    acik.add(u.ad);
    if (!u.el || !u.el.isConnected) {   // ilk kez ya da bahçe yeniden kuruldu (ekran döndü, şube değişti)
      u.el = B.yap(u.ad); u.el.classList.add('bo-uzak'); u.el.style.width = b + 'px'; u.el.style.transformOrigin = '50% 100%';
      u.el.dataset.evcil = '';   // shortcut: çevrimiçi arkadaşın evcil hayvanı çizilmez; evcilAdim yalnız B.ogr'u yürütür
      if (u.px === undefined || u.W !== W) { u.px = u.x * W; u.py = u.y * H; u.W = W; }
    }
    const dx = u.x * W - u.px, dy = u.y * H - u.py, d = Math.hypot(dx, dy), yuru = d > 3;
    if (yuru) { const v = Math.min(d, Math.max(b * 3.6, d * 1.5) * dt); u.px += dx / d * v; u.py += dy / d * v; if (Math.abs(dx) > 2) u.sola = dx < 0; }
    u.el.classList.toggle('yuru', yuru); u.el.classList.toggle('sola', !!u.sola);
    u.el.style.transform = `translate(${u.px - b / 2}px, ${u.py - b * 1.1}px)`; u.el.style.zIndex = Math.round(u.py);
    balonGoster(u.el, u.balon, now);
  });
  B.ogr.forEach(o => { if (!o.ben && o.el) o.el.classList.toggle('bo-gizli', acik.has(o.ad)); });   // aynı kişinin bahçede dolaşan kopyası gizlenir
  balonGoster(B.P.el, ON.balon, now);
  const say = ON.kutu && ON.kutu.querySelector('.bo-say'), l = onCevrimici(), y = `${l.length ? '🟢' : '⚪'} ${l.length} çevrimiçi`, imza = l.join('|');
  if (say) { say.hidden = !ON.ref && !l.length; if (say.textContent !== y) say.textContent = y; if (ON.imza !== imza) { ON.imza = imza; say.title = l.join(', '); say.classList.toggle('yok', !l.length); const p = ON.kutu.querySelector('.bo-liste'); if (p) onListe(p); } }
}
function onAdim(now){
  requestAnimationFrame(onAdim);
  const B = typeof bahce !== 'undefined' ? bahce : null, icerde = !!(B && B.P && oyuncu) && aktifEkran === 'ekBahce' && document.visibilityState === 'visible';
  const sube = icerde ? onSube() : '';
  if (ON.sube && sube !== ON.sube) onBirak();   // bahçeden çıktı ya da öğretmen şube değiştirdi
  if (!sube) return;
  if (!ON.sube) onBaglan(sube);
  if (ON.B !== B) { ON.B = B; ON.onceki = 0; }
  onKutu(); onYaz(B); onCiz(B, now);
}
if (typeof document !== 'undefined') requestAnimationFrame(onAdim);
