// Bahçede çevrimiçi arkadaşlar ve konuşma baloncukları. 4 İşlem 1 Kelime (5) ve Matematik Dünyası (6) bahce.js ya da bahce_yaz.js'ten (ve kis_senlik.js'ten) SONRA yükler.
// Aynı şubeden o an bahçede olanlar birbirini gerçek yerinde görür (adının önünde yeşil nokta); 💬 sohbet ekranını açar: cümle güvenli kelime klavyesiyle (bahce_sohbet.js) kurulur, sohbette ve o kişinin üstünde baloncukta görünür. Veritabanına yazı değil, yalnız kelimelerin sayıları gider.
// Sol alttaki yeşil düğme o an çevrimiçi olanların adlarını açar.
// Veritabanı: bahce_online/<şube>/<kişi> = {ad, x, y, ts, k, st}. x, y sahanın oranı (ekranlar farklı boyda), ts ve st sunucu saati, k: kelime sayıları ("406,1100"). Eski sohbetin s alanı kuralda duruyor.
// Kayıt bahçeden çıkınca (kantin, oyun, çıkış), sekme gizlenince ya da bağlantı kopunca (onDisconnect) silinir; 90 sn haber gelmeyen kayıt görünmez.
// Kota: yürürken en çok saniyede bir, dururken 25 sn'de bir kısa kayıt yazılır; yalnız kendi şuben dinlenir. Denemede (?yerel=1, ?test=1: veritabanı yok) hiçbir şey yazılmaz, baloncuk yalnız sende görünür.
// Sayfa şunları tanımlar: db, oyuncu, aktifEkran, bahceSube, bahceKim, ogretmen, esc, bildir; bahçe nesnesi (bahce) W, H, b, P, ogr, yap(ad) verir.

const ON_YURU = 1000, ON_DUR = 25000, ON_ESKI = 90000, ON_BALON = 4500, ON_SOZ_ARA = 2500, ON_SAYI_SURE = 300000, ON_SAYI = 7;   // beş dakikada en çok 7 basamak sayı: telefon numarası parça parça yazılamasın
const ON = {sube: '', subeler: [], kim: '', ref: null, ben: null, fark: 0, son: 0, sx: -1, sy: -1, uzak: new Map(), B: null, balon: null, sozSon: 0, sayi: [], basla: 0, duyurulan: new Set(), kutu: null, onceki: 0, gecmis: [], kelime: [], yeni: 0, kimde: ''};
const onDb = () => typeof db !== 'undefined' && db && !(typeof YEREL !== 'undefined' && YEREL) ? db : null;
const onSubeler = () => typeof ogrSubeleri === 'function' && ogretmen(oyuncu) ? ogrSubeleri() : [bahceSube(oyuncu)].filter(Boolean);   // öğretmen bütün şubelerinin bahçesindedir: hepsini görür, sözünü hepsi duyar
const onAnahtar = s => String(s).replace(/[.#$\[\]\/]/g, '_').slice(0, 60);
const onSaat = () => Date.now() + ON.fark;   // sunucu saati (ts, st onunla yazılır)
const sozOku = k => typeof sohbetCoz === 'function' ? sohbetCoz(k) : '';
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
.bo-konus{position:relative}.bo-konus[data-yeni]::after{content:attr(data-yeni);position:absolute;right:-6px;top:-6px;min-width:20px;height:20px;border-radius:10px;background:#dc2626;color:#fff;font:800 12px/20px system-ui,sans-serif;box-shadow:0 0 0 2px #fff}
.bo-pano{position:absolute;left:0;bottom:56px;box-sizing:border-box;width:min(400px,calc(100vw - 40px));height:min(64vh,520px);display:flex;flex-direction:column;gap:7px;padding:10px;border-radius:16px;
  background:rgba(15,23,42,.94);border:2px solid rgba(255,255,255,.22);box-shadow:0 8px 24px rgba(0,0,0,.4);color:#fff;font:700 14px/1.35 system-ui,sans-serif}
.bo-pano [hidden]{display:none}.bo-bas{display:flex;align-items:center;gap:6px}.bo-bas b{flex:1;font-size:15px}
.bo-gecmis{flex:1;min-height:60px;overflow:auto;display:flex;flex-direction:column;gap:5px;padding:4px 2px}.bo-gecmis p{margin:auto;color:#cbd5e1;text-align:center}
.bo-msj{align-self:flex-start;max-width:85%;padding:6px 11px;border-radius:4px 14px 14px 14px;background:#fff;color:#0f172a;overflow-wrap:anywhere}.bo-msj b{display:block;color:#1d4ed8;font-size:12px}
.bo-msj:first-child{margin-top:auto}.bo-msj.ben{align-self:flex-end;border-radius:14px 4px 14px 14px;background:#bbf7d0}.bo-msj.ben b{color:#166534}
.bo-yaz{display:flex;gap:6px;align-items:stretch}.bo-satir{flex:1;min-width:0;min-height:24px;padding:8px 10px;border-radius:12px;border:2px solid #93c5fd;background:#fff;color:#0f172a;font-size:15px;overflow-wrap:anywhere;cursor:text}
.bo-satir:focus{outline:2px solid #fde68a}.bo-satir u{color:#1d4ed8;text-decoration-style:dotted}.bo-satir span{color:#64748b;font-weight:600}.bo-satir i{display:inline-block;width:2px;height:1.1em;margin:0 1px;vertical-align:-.2em;background:#1d4ed8;animation:boImlec 1.1s steps(1) infinite}
@keyframes boImlec{50%{opacity:0}}
.bo-ipucu{color:#fde68a;font-size:13px}.bo-ipucu:empty{display:none}
.bo-oneri{display:flex;flex-wrap:wrap;gap:5px;align-content:flex-start;min-height:77px;max-height:77px;overflow:auto}.bo-pano .bo-oneri button{background:#1e3a8a;border-color:#60a5fa;font-size:14px}
.bo-emoji{display:grid;grid-template-columns:repeat(auto-fill,minmax(38px,1fr));gap:4px;max-height:198px;overflow:auto}.bo-pano .bo-emoji button{height:38px;padding:0;border-width:1px;font-size:22px;line-height:1}.bo-pano .bo-emoji button:disabled{opacity:.22;cursor:default;border-color:transparent}
.bo-pano [data-emo]{padding:7px 8px;font-size:18px}.bo-msj.emo{font-size:30px;line-height:1.2}.ogr .bo-balon.emo{font-size:24px}
.bo-tus{display:grid;gap:4px}.bo-tus div{display:flex;gap:3px;justify-content:center}.bo-pano .bo-tus button{flex:1;max-width:36px;height:38px;padding:0;text-align:center;font-size:16px;border-width:1px;border-radius:8px}
.bo-pano button{padding:7px 10px;border-radius:12px;border:2px solid rgba(255,255,255,.22);background:rgba(255,255,255,.1);color:#fff;font:800 13px/1.2 system-ui,sans-serif;cursor:pointer;touch-action:manipulation}
.bo-pano [data-gonder].hazir{background:#22c55e;border-color:#fff;color:#052e16}
.bo-pano button:hover,.bo-pano button:focus-visible{border-color:#fde68a;outline:2px solid #fde68a}
.saha .ogr.bo-gizli{display:none}
.saha .ogr.bo-uzak .ad::before{content:'';display:inline-block;width:7px;height:7px;margin-right:4px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 1.5px #fff;vertical-align:1px}
.ogr .bo-balon{position:absolute;left:50%;bottom:calc(100% + 15px);transform:translateX(-50%);padding:5px 10px;border-radius:14px;background:#fff;color:#0f172a;font:800 12px/1.25 system-ui,sans-serif;width:max-content;max-width:190px;text-align:center;
  box-shadow:0 3px 10px rgba(0,0,0,.3);z-index:2;animation:boBalon .25s ease-out}
.ogr .bo-balon::after{content:'';position:absolute;left:50%;top:100%;transform:translateX(-50%);border:6px solid transparent;border-top-color:#fff}
@keyframes boBalon{from{opacity:0;transform:translate(-50%,6px) scale(.8)}}
@media (max-width:560px){.bo-yaz [data-gonder] span{display:none}}
@media (max-width:767px),(max-height:560px){.bo-kutu{left:8px;right:8px;bottom:8px;gap:6px;pointer-events:none}.bo-kutu>*{pointer-events:auto}.bo-konus{width:38px;height:38px;font-size:18px;border-width:2px}.bo-say{font-size:11px;padding:6px 9px}.bo-pano,.bo-liste{bottom:46px}.bo-pano{padding:8px;gap:5px;width:auto;right:0;height:min(66vh,470px)}.bo-pano .bo-tus button{height:36px}.ogr .bo-balon{font-size:11px;padding:4px 8px}}
@media (max-height:560px) and (min-width:560px){.bo-pano{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);grid-template-rows:auto auto auto 1fr;height:76vh;max-width:720px}.bo-gecmis{grid-column:1;grid-row:2/5;min-height:0}.bo-yaz,.bo-ipucu,.bo-oneri,.bo-emoji,.bo-tus{grid-column:2}.bo-emoji{grid-row:3/5}.bo-bas,.bo-yaz{grid-row:1}.bo-ipucu{grid-row:2}.bo-oneri{grid-row:3;min-height:36px;flex-wrap:nowrap;overflow:auto hidden}.bo-pano .bo-oneri button{flex:none}.bo-tus{grid-row:4;align-self:end}.bo-pano .bo-tus button{height:32px;max-width:44px}}
@media (prefers-reduced-motion:reduce){.ogr .bo-balon,.bo-satir i{animation:none}}`;
if (typeof document !== 'undefined') document.head.insertAdjacentHTML('beforeend', `<style>${ON_STIL}</style>`);

// Bahçeye girince: kendi kaydını yaz, şubeni dinle. db yoksa yalnız baloncuk düğmesi çalışır.
function onBaglan(subeler){
  const sube = subeler.join('|'); ON.sube = sube; ON.subeler = subeler; ON.kim = onAnahtar(bahceKim(oyuncu)); ON.son = 0; ON.sx = ON.sy = -1; ON.basla = Date.now();
  if (ON.kimde !== sube + '|' + ON.kim) { ON.kimde = sube + '|' + ON.kim; ON.gecmis = []; ON.kelime.length = 0; ON.yeni = 0; }   // kantinden dönünce sohbet durur, başkası girince silinir
  const d = onDb(); if (!d) return;
  d.ref('.info/serverTimeOffset').once('value', s => { ON.fark = s.val() || 0; });
  ON.ref = subeler.map(c => d.ref('bahce_online/' + onAnahtar(c)));   // şube başına bir oda
  ON.ben = ON.ref.map(r => r.child(ON.kim)); ON.ben.forEach(b => b.onDisconnect().remove().catch(() => {}));   // kural yoksa (yüklenmemişse) sessizce çalışmaz
  ON.ref.forEach(r => { r.on('child_added', onGeldi); r.on('child_changed', onGeldi); r.on('child_removed', s => onGitti(s.key)); });
}
function onBirak(){
  if (!ON.sube) return;
  if (ON.ben) ON.ben.forEach(b => { b.onDisconnect().cancel().catch(() => {}); b.remove().catch(() => {}); });
  if (ON.ref) ON.ref.forEach(r => r.off());
  [...ON.uzak.keys()].forEach(onGitti);
  ON.ref = ON.ben = null; ON.sube = ''; ON.subeler = []; ON.balon = null;
  if (ON.kutu) { ON.kutu.remove(); ON.kutu = null; }
}
function onGeldi(s){
  const v = s.val();
  // Yalnız bu şubenin (öğretmende: şubelerinin) öğrencisi ya da öğretmen görünür: başkasının adıyla yazılan kayıt bahçeye girmez.
  if (s.key === ON.kim || !v || typeof v.ad !== 'string' || !(ogretmen(v.ad) || ON.subeler.includes(bahceSube(v.ad)))) return;
  let u = ON.uzak.get(s.key);
  if (!u) {
    if (onSaat() - (v.ts || 0) > ON_ESKI) return;
    u = {ad: v.ad, el: null, st: v.st || 0}; ON.uzak.set(s.key, u);
    if (Date.now() - ON.basla > 3000 && !ON.duyurulan.has(s.key)) { ON.duyurulan.add(s.key); bildir(`🟢 ${onKisa(v.ad)} bahçeye geldi!`, 'iyi'); }
  }
  u.ic = typeof oiYerOku === 'function' ? oiYerOku(+v.x, +v.y) : null;   // okulun içindeyse oradaki yeri (okul_ici.js); bahçede görünmez
  [u.x, u.y] = onOku(Math.min(1, Math.max(0, +v.x || 0)), Math.min(1, Math.max(0, +v.y || 0))); u.ts = v.ts || 0;
  if (v.st && v.st !== u.st) { u.st = v.st; const yazi = sozOku(v.k); if (onSaat() - v.st < 8000 && yazi) { u.balon = onBalon(yazi); onGecmis(v.ad, yazi, false); } }
}
function onGitti(k){
  const u = ON.uzak.get(k); if (!u) return;
  if (u.el) u.el.remove();
  ON.uzak.delete(k);
  // Çevrimdışı kalan bahçede gezmeyi sürdürür: kopyası onun bıraktığı yerden (okulun içindeyse kapıdan) kendi alanına yürür
  const B = typeof bahce !== 'undefined' && bahce, o = B && u.px !== undefined && typeof yerineGit === 'function' && B.ogr.find(o => !o.ben && o.ad === u.ad);
  if (o && (!o.rol || o.rol === 'gez')) yerineGit(B, o, ...(u.ic ? [YER.okulKapi[0] * B.W, YER.okulKapi[1] * B.H] : [u.px, u.py]));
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
  ON.ben.forEach(b => (ilk ? b.set({ad: oyuncu, x, y, ts}) : b.update({x, y, ts})).catch(() => {}));
}
const onBalon = yazi => ({yazi, bitis: performance.now() + ON_BALON + yazi.length * 40});   // uzun söz daha uzun kalır
// l: kelime sayıları; döner: söylendiyse true, yoksa nedeni (art arda basılınca ve çok sayı söylenince bekletir)
// shortcut: sayı sınırı yalnız söyleyen sayfada, sayfa yenilenince sıfırlanır; kötüye kullanılırsa sınır kurala (database.rules.json) taşınır.
function onSoyle(l){
  const t = Date.now(); if (t - ON.sozSon < ON_SOZ_ARA) return 'Biraz bekle, sonra yeniden söyle.';
  const n = sayiBoy(l); ON.sayi = ON.sayi.filter(s => t - s.t < ON_SAYI_SURE); if (n && ON.sayi.reduce((a, s) => a + s.n, n) > ON_SAYI) return 'Çok sayı söyledin. Birkaç dakika sonra yine sayı yazabilirsin.';
  const k = sohbetKod(l), yazi = sozOku(k); if (!yazi) return 'Bu cümle söylenemez.';
  ON.sozSon = t; if (n) ON.sayi.push({t, n});
  ON.balon = onBalon(yazi); onGecmis(oyuncu, yazi, true);
  if (typeof sesTik === 'function') sesTik();
  if (ON.ben && ON.sx >= 0) { const ts = firebase.database.ServerValue.TIMESTAMP; ON.ben.forEach(b => b.update({k, st: ts, ts}).catch(() => {})); }
  return true;
}
const yalnizEmoji = y => !/\p{L}/u.test(y);   // büyük gösterilir
function balonGoster(el, b, now){
  let s = el.querySelector(':scope > .bo-balon');
  if (!b || now > b.bitis) { if (s) s.remove(); return; }
  if (!s) { s = document.createElement('span'); s.className = 'bo-balon'; el.appendChild(s); }
  if (s.textContent !== b.yazi) { s.textContent = b.yazi; s.classList.toggle('emo', yalnizEmoji(b.yazi)); s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; }
}
// Sohbet ekranı: üstte konuşmalar, altta kelime klavyesi (bahce_sohbet.js). Yazılan harfler yalnız bu ekranda kalır; söylenen, listeden seçilen kelimelerdir.
// Geçmiş yalnız bu sayfada, bahçedeyken söylenenlerdir: hiçbir yere kaydedilmez.
const TUS = ['qwertyuıopğü', 'asdfghjklşi', 'zxcvbnmöç'];
function onGecmis(ad, yazi, ben){
  ON.gecmis.push({ad, yazi, ben}); if (ON.gecmis.length > 60) ON.gecmis.shift();
  const p = ON.kutu && ON.kutu.querySelector('.bo-gecmis'); if (p) return onGecmisCiz(p);
  if (!ben) { ON.yeni++; onRozet(); }
}
function onGecmisCiz(p){
  p.innerHTML = ON.gecmis.length ? ON.gecmis.map(g => `<div class="bo-msj${g.ben ? ' ben' : ''}${yalnizEmoji(g.yazi) ? ' emo' : ''}"><b>${esc(g.ben ? 'Sen' : onKisa(g.ad))}</b>${esc(g.yazi)}</div>`).join('') : '<p>Henüz konuşan yok. İlk sözü sen söyle!</p>';
  p.scrollTop = p.scrollHeight;
}
function onRozet(){ const d = ON.kutu && ON.kutu.querySelector('.bo-konus'); if (d) { if (ON.yeni) d.dataset.yeni = Math.min(9, ON.yeni); else delete d.dataset.yeni; d.setAttribute('aria-label', 'Sohbet' + (ON.yeni ? `, ${ON.yeni} yeni söz` : '')); } }
function onPano(p, soyle, kapat){
  if (typeof sayiBoy !== 'function') { p.innerHTML = '<p>Sohbet yenilendi. Sayfayı bir kez yenile.</p>'; return; }   // tarayıcı eski sayfayı saklamışsa
  const EMOJILER = [...SOHBET.keys()].filter(emojiMi), secili = ON.kelime; let harf = '', ipucu = '', emoAcik = false;
  p.innerHTML = `<div class="bo-bas"><b>💬 Sohbet</b><button type="button" data-tus aria-label="Ekran klavyesi" title="Ekran klavyesi">⌨️</button><button type="button" data-kapat aria-label="Sohbeti kapat">✕</button></div>
    <div class="bo-gecmis" role="log" aria-label="Konuşmalar" tabindex="0"></div>
    <div class="bo-yaz"><button type="button" data-emo aria-label="Emojiler" title="Emojiler" aria-expanded="false">😊</button><div class="bo-satir" tabindex="0" role="textbox" aria-label="Cümlen: harf yaz, çıkan kelimelerden seç"></div><button type="button" data-sil aria-label="Sil" title="Sil">⌫</button><button type="button" data-gonder aria-label="Söyle"><span>Söyle </span>➤</button></div>
    <div class="bo-ipucu" aria-live="polite"></div><div class="bo-oneri"></div>
    <div class="bo-emoji" role="group" aria-label="Emojiler" hidden>${EMOJILER.map(k => `<button type="button" data-k="${k}">${SOHBET.get(k).k}</button>`).join('')}</div>
    <div class="bo-tus" aria-hidden="true">${TUS.map(r => `<div>${[...r].map(h => `<button type="button" tabindex="-1" data-h="${h}">${h}</button>`).join('')}</div>`).join('')}</div>`;
  const $p = q => p.querySelector(q), satir = $p('.bo-satir'), tus = $p('.bo-tus'); let oner = {l: [], tam: true};
  if (ON.tus === undefined) ON.tus = matchMedia('(any-pointer: coarse)').matches;   // dokunmatikte açık, bilgisayarda ⌨️ ile açılır
  const emoDug = $p('[data-emo]'), emo = v => { emoAcik = v; $p('.bo-emoji').hidden = !v; $p('.bo-oneri').hidden = v; tus.hidden = v || !ON.tus; emoDug.textContent = v ? '🔤' : '😊'; emoDug.setAttribute('aria-expanded', v); };   // emojiler önerilerin ve klavyenin yerinde açılır
  const ciz = () => {
    oner = sohbetOner(secili, harf); const dolu = secili.length || harf, y = sohbetYaz(secili, false);
    satir.innerHTML = dolu ? `${esc(y)}${y && harf ? ' ' : ''}<u>${esc(harf)}</u><i></i>` : '<i></i><span>Yazmaya başla</span>';
    $p('.bo-oneri').innerHTML = oner.l.map(k => `<button type="button" data-k="${k}">${esc(SOHBET.get(k).k)}</button>`).join('');
    let sonuk = 0; if (emoAcik) $p('.bo-emoji').querySelectorAll('button').forEach(b => { const l = [...secili, +b.dataset.k]; if (b.disabled = !sohbetUygun(l) || sohbetKirici(l)) sonuk++; });   // bu cümleye uymayan emoji sönük
    $p('.bo-ipucu').textContent = ipucu || (sonuk === EMOJILER.length ? (secili.filter(emojiMi).length === EMOJI_COK ? 'Bir sözde en çok 3 emoji olur.' : 'Bu söze emoji eklenmez. Cümleni tamamla.') : harf && !oner.tam ? (oner.l.length ? 'Bu kelime listede yok. Bunlardan biri olabilir mi?' : 'Bu kelime listede yok. Başka bir kelime dene.') : !oner.l.length && secili.length && sozOku(sohbetKod(secili)) ? 'Cümlen hazır. ➤ düğmesine bas.' : ''); ipucu = '';
    $p('[data-gonder]').classList.toggle('hazir', !!secili.length && !harf);
  };
  const sec = k => { secili.push(k); harf = ''; if (typeof sesTik === 'function') sesTik(); ciz(); };
  const sil = () => { if (harf) harf = harf.slice(0, -1); else secili.pop(); ciz(); };
  const yaz = h => { if (emoAcik) emo(false); if (harf.length < 16) harf += h; ciz(); };
  const bitir = () => { if (!harf) return true; if (oner.tam && oner.l.length) { sec(oner.l[0]); return true; } ciz(); return false; };   // yazılan harfleri ilk öneriye çevirir; listede yoksa çocuk kendisi seçer
  const gonder = () => {
    if (!bitir() || !secili.length) return;
    if (sayiBozuk(secili)) ipucu = 'Bu sayı söylenmez. Başka bir sayı dene: yirmi beş, iki yüz elli.'; else if (!sozOku(sohbetKod(secili))) ipucu = 'Bu cümle bir arkadaşını üzebilir. Başka türlü söyle.'; else { const s = soyle(secili); if (s === true) secili.length = 0; else ipucu = s; } ciz();
  };
  p.onmousedown = e => { if (e.target.closest('button')) e.preventDefault(); };   // düğmeye basınca odak yazı satırında kalsın
  p.onclick = e => {
    const b = e.target.closest('button'), d = b && b.dataset; if (!b) return;
    if ('kapat' in d) return kapat();
    if ('tus' in d) { ON.tus = emoAcik || !ON.tus; emo(false); } else if ('emo' in d) { if (emoAcik || bitir()) { emo(!emoAcik); ciz(); } } else if (d.k) sec(+d.k); else if (d.h) yaz(d.h); else if ('sil' in d) sil(); else gonder();
    satir.focus({preventScroll: true}); const g = $p('.bo-gecmis'); g.scrollTop = g.scrollHeight;
  };
  p.onkeydown = e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const dugme = e.target.tagName === 'BUTTON';
    if (/^[a-zçğıöşüâ]$/i.test(e.key) || e.key === 'İ') yaz(e.key.toLocaleLowerCase('tr')); else if (/^\d$/.test(e.key)) { ipucu = 'Sayıları harfle yaz: beş, yirmi beş.'; ciz(); } else if (e.key === 'Backspace') sil();
    else if (e.key === ' ' && !dugme) bitir(); else if (e.key === 'Enter' && !dugme) gonder(); else return;
    e.preventDefault(); if (!dugme) return; satir.focus({preventScroll: true});
  };
  emo(false); onGecmisCiz($p('.bo-gecmis')); ciz();
}
const onCevrimici = () => [...new Set([...ON.uzak.values()].map(u => onKisa(u.ad)))].sort((a, b) => a.localeCompare(b, 'tr'));
function onListe(p){ const l = onCevrimici(); p.innerHTML = (l.length ? `<ul>${l.map(a => `<li>${esc(a)}</li>`).join('')}</ul>` : '') + `<small>${l.length ? 'Bu arkadaşların şu an bahçede; seni ve sözlerini görüyorlar. Adlarının yanında yeşil nokta var.' : 'Şu an bahçede başka çevrimiçi arkadaşın yok.'} Yeşil noktası olmayanlar gezinen kopyalar.</small>`; }
function onKutu(){
  const saha = $('saha'), kap = saha && saha.parentElement; if (!kap) return;
  if (ON.kutu && ON.kutu.isConnected) return;
  const k = document.createElement('div'); k.className = 'bo-kutu';
  k.innerHTML = '<button type="button" class="bo-konus" aria-label="Sohbet" aria-expanded="false" title="Sohbet">💬</button><button type="button" class="bo-say" aria-expanded="false" hidden></button>';
  const dug = k.querySelector('.bo-konus'), say = k.querySelector('.bo-say'), acikMi = () => k.querySelector('.bo-pano,.bo-liste');
  const kapat = () => { const p = acikMi(); if (p) p.remove(); [dug, say].forEach(d => d.setAttribute('aria-expanded', 'false')); };
  dug.onclick = () => {
    if (k.querySelector('.bo-pano')) return kapat();
    kapat(); const p = document.createElement('div'); p.className = 'bo-pano'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Sohbet');
    k.appendChild(p); p.style.maxHeight = Math.max(240, p.getBoundingClientRect().bottom - saha.getBoundingClientRect().top - 6) + 'px';   // bahçenin üstüne taşmasın
    onPano(p, onSoyle, () => { kapat(); dug.blur(); }); dug.setAttribute('aria-expanded', 'true'); ON.yeni = 0; onRozet(); const y = p.querySelector('.bo-satir'), g = p.querySelector('.bo-gecmis'); if (y) { y.focus({preventScroll: true}); g.scrollTop = g.scrollHeight; }
  };
  say.onclick = () => {
    if (k.querySelector('.bo-liste')) return kapat();
    kapat(); const p = document.createElement('div'); p.className = 'bo-liste'; k.appendChild(p); onListe(p); say.setAttribute('aria-expanded', 'true');
  };
  k.addEventListener('keydown', e => { if (!acikMi()) return; if (e.key === 'Escape') { kapat(); dug.blur(); } if (!/^Arrow/.test(e.key)) e.stopPropagation(); });   // yazarken WASD yürütmez; ok tuşları sohbet açıkken de yürütür
  k.addEventListener('pointerdown', e => e.stopPropagation());
  kap.appendChild(k); ON.kutu = k; onRozet();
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
    u.el.classList.toggle('bo-gizli', !!u.ic); balonGoster(u.el, u.balon, now);
  });
  B.ogr.forEach(o => { if (!o.ben && o.el) o.el.classList.toggle('bo-gizli', acik.has(o.ad)); });   // aynı kişinin bahçede dolaşan kopyası gizlenir
  balonGoster(B.P.el, ON.balon, now);
  const say = ON.kutu && ON.kutu.querySelector('.bo-say'), l = onCevrimici(), y = `${l.length ? '🟢' : '⚪'} ${l.length} çevrimiçi`, imza = l.join('|');
  if (say) { say.hidden = !ON.ref && !l.length; if (say.textContent !== y) say.textContent = y; if (ON.imza !== imza) { ON.imza = imza; say.title = l.join(', '); say.classList.toggle('yok', !l.length); const p = ON.kutu.querySelector('.bo-liste'); if (p) onListe(p); } }
}
function onAdim(now){
  requestAnimationFrame(onAdim);
  const B = typeof bahce !== 'undefined' ? bahce : null, icerde = !!(B && B.P && oyuncu) && aktifEkran === 'ekBahce' && document.visibilityState === 'visible';
  const subeler = icerde ? onSubeler() : [], sube = subeler.join('|');
  if (ON.sube && sube !== ON.sube) onBirak();   // bahçeden çıktı ya da başkası girdi
  if (!sube) return;
  if (!ON.sube) onBaglan(subeler);
  if (ON.B !== B) { ON.B = B; ON.onceki = 0; }
  onKutu(); onYaz(B); onCiz(B, now);
}
if (typeof document !== 'undefined') requestAnimationFrame(onAdim);
