// Bahçede çevrimiçi arkadaşlar ve hazır konuşma baloncukları. 4 İşlem 1 Kelime (5) ve Matematik Dünyası (6) bahce.js ya da bahce_yaz.js'ten (ve kis_senlik.js'ten) SONRA yükler.
// Aynı şubeden o an bahçede olanlar birbirini gerçek yerinde görür (adının önünde yeşil nokta); 💬 ile hazır sözlerden (SOZLER) biri seçilir, herkes o kişinin üstünde baloncuk görür. Yazı yazılmaz.
// Veritabanı: bahce_online/<şube>/<kişi> = {ad, x, y, ts, s, st}. x, y sahanın oranı (ekranlar farklı boyda), ts ve st sunucu saati, s: SOZLER sırası (yeni söz sona eklenir).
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
const onKisa = ad => { const og = ogretmen(ad); return og ? og.etiket : typeof kisaAd === 'function' ? kisaAd(ad) : ad; };

const ON_STIL = `
.bo-kutu{position:absolute;left:12px;bottom:12px;z-index:5004;display:flex;align-items:center;gap:8px}
.bo-konus{width:46px;height:46px;display:grid;place-items:center;border-radius:50%;border:3px solid #fff;background:linear-gradient(180deg,#22c55e,#15803d);color:#fff;font-size:22px;line-height:1;box-shadow:0 4px 12px rgba(0,0,0,.35);cursor:pointer}
.bo-konus[aria-expanded="true"]{background:linear-gradient(180deg,#fde68a,#f59e0b)}
.bo-say{padding:4px 11px;border-radius:999px;background:rgba(15,23,42,.82);color:#bbf7d0;font:800 12px/1.3 system-ui,sans-serif;border:2px solid rgba(187,247,208,.5);white-space:nowrap}
.bo-sozler{position:absolute;left:0;bottom:56px;width:min(470px,calc(100vw - 40px));display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:6px;padding:10px;border-radius:16px;
  background:rgba(15,23,42,.94);border:2px solid rgba(255,255,255,.22);box-shadow:0 8px 24px rgba(0,0,0,.4)}
.bo-sozler button{padding:7px 10px;border-radius:12px;border:2px solid rgba(255,255,255,.22);background:rgba(255,255,255,.1);color:#fff;font:800 13px/1.2 system-ui,sans-serif;cursor:pointer;text-align:left}
.bo-sozler button:hover,.bo-sozler button:focus-visible{background:#fde68a;color:#422006;border-color:#fde68a;outline:none}
.saha .ogr.bo-gizli{display:none}
.saha .ogr.bo-uzak .ad::before{content:'';display:inline-block;width:7px;height:7px;margin-right:4px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 1.5px #fff;vertical-align:1px}
.ogr .bo-balon{position:absolute;left:50%;bottom:calc(100% + 15px);transform:translateX(-50%);padding:5px 10px;border-radius:14px;background:#fff;color:#0f172a;font:800 12px/1.25 system-ui,sans-serif;white-space:nowrap;
  box-shadow:0 3px 10px rgba(0,0,0,.3);z-index:2;animation:boBalon .25s ease-out}
.ogr .bo-balon::after{content:'';position:absolute;left:50%;top:100%;transform:translateX(-50%);border:6px solid transparent;border-top-color:#fff}
@keyframes boBalon{from{opacity:0;transform:translate(-50%,6px) scale(.8)}}
@media (max-width:767px),(max-height:560px){.bo-kutu{left:8px;bottom:8px;gap:6px}.bo-konus{width:38px;height:38px;font-size:18px;border-width:2px}.bo-say{font-size:11px;padding:3px 8px}.bo-sozler{bottom:46px;width:min(470px,calc(100vw - 90px));grid-template-columns:repeat(auto-fill,minmax(120px,1fr));padding:8px;gap:5px}.bo-sozler button{font-size:12px;padding:5px 8px}.ogr .bo-balon{font-size:11px;padding:4px 8px}}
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
  if (v.st && v.st !== u.st) { u.st = v.st; if (onSaat() - v.st < 8000 && SOZLER[v.s]) u.balon = {yazi: SOZLER[v.s], bitis: performance.now() + ON_BALON}; }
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
function onSoyle(i){
  const t = Date.now(); if (t - ON.sozSon < ON_SOZ_ARA) return; ON.sozSon = t;
  ON.balon = {yazi: SOZLER[i], bitis: performance.now() + ON_BALON};
  if (typeof sesTik === 'function') sesTik();
  if (ON.ben && ON.sx >= 0) { const ts = firebase.database.ServerValue.TIMESTAMP; ON.ben.update({s: i, st: ts, ts}).catch(() => {}); }
}
function balonGoster(el, b, now){
  let s = el.querySelector(':scope > .bo-balon');
  if (!b || now > b.bitis) { if (s) s.remove(); return; }
  if (!s) { s = document.createElement('span'); s.className = 'bo-balon'; el.appendChild(s); }
  if (s.textContent !== b.yazi) { s.textContent = b.yazi; s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; }
}
function onKutu(){
  const saha = $('saha'), kap = saha && saha.parentElement; if (!kap) return;
  if (ON.kutu && ON.kutu.isConnected) return;
  const k = document.createElement('div'); k.className = 'bo-kutu';
  k.innerHTML = '<button type="button" class="bo-konus" aria-label="Arkadaşlarına bir söz söyle" aria-expanded="false" title="Konuş">💬</button><span class="bo-say" hidden></span>';
  const dug = k.querySelector('.bo-konus');
  const kapat = () => { const p = k.querySelector('.bo-sozler'); if (p) p.remove(); dug.setAttribute('aria-expanded', 'false'); };
  dug.onclick = () => {
    if (k.querySelector('.bo-sozler')) return kapat();
    const p = document.createElement('div'); p.className = 'bo-sozler'; p.setAttribute('role', 'menu');
    p.innerHTML = SOZLER.map((y, i) => `<button type="button" role="menuitem" data-i="${i}">${esc(y)}</button>`).join('');
    p.onclick = e => { const b = e.target.closest('button'); if (!b) return; onSoyle(+b.dataset.i); kapat(); dug.blur(); };   // odak düğmede kalırsa ok tuşları yine oyuncuyu yürütür
    k.appendChild(p); dug.setAttribute('aria-expanded', 'true'); p.querySelector('button').focus({preventScroll: true});
  };
  k.addEventListener('keydown', e => { if (!k.querySelector('.bo-sozler')) return; if (e.key === 'Escape') { kapat(); dug.focus(); } e.stopPropagation(); });   // menü açıkken ok tuşları oyuncuyu yürütmesin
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
  const say = ON.kutu && ON.kutu.querySelector('.bo-say');
  if (say) { say.hidden = !acik.size; const y = `🟢 ${acik.size} arkadaşın çevrimiçi`; if (say.textContent !== y) { say.textContent = y; say.title = [...acik].map(onKisa).join(', '); } }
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
