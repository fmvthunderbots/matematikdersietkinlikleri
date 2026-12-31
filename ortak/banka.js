// Jeton Bankası (31 Aralık 2026, kullanıcı istedi): öğrenci bahçedeki bankamatikten arkadaşına jeton gönderir.
// 4 İşlem 1 Kelime (5) ve Matematik Dünyası (6) pencere.js'ten SONRA yükler; bahce.js'te BOLGE banka: öğrenci yanına gelince bankaAc.
// Gönderim TEK kayıttır: {name, islem: 'gonder', kime, miktar, ts} (5. sınıfta kumbara, 6. sınıfta dolap düğümü). Gönderenden düşen ile alana gelen aynı kayıttan hesaplanır, yarım kalmış gönderim olmaz.
// Sayfa şunları tanımlar: bankaKayit() -> kayıtlar, bankaYaz(r) -> Promise, bankaSifre() -> kayıtlı şifre özeti, pinOzet, sifreKapisi, cuzdan, hoca, ogretmen, OGRETMEN, oyuncu, esc, kisaAd, avatar,
//   bahceKim, bahceGiy, bahceSube, bahceSubeler, bahceSubeAdlari, sesTik, sesJeton, sesYanlis, nota.
// shortcut: bakiye denetimi tarayıcıda (dükkândaki gibi); hesapta yalnız günlük sınır zorlanır, hile olursa Cloud Function gerekir.
const GONDER_GUN = 500;   // bir öğrenci bir günde en çok bu kadar jeton gönderir (şifresini kaptıran ya da zorlanan her şeyini yitirmesin); öğretmende sınır alan kişi başınadır

const gonderAnahtar = (r, kim, hocaMi) => kim(r.name) + '|' + new Date(r.ts).toDateString() + (hocaMi(r.name) ? '|' + kim(r.kime) : '');
// Geçerli gönderimler, eskiden yeniye. Bozuk, kendine giden ve günlük sınırı aşan kayıt sayılmaz.
function jetonGonderimler(kayitlar, kim = x => x, hocaMi = () => false){
  const gun = new Map();
  return kayitlar.filter(r => r && r.islem === 'gonder' && r.name && r.kime && Number.isInteger(r.miktar) && r.miktar > 0 && kim(r.name) !== kim(r.kime)).sort((a, b) => a.ts - b.ts).filter(r => {
    const k = gonderAnahtar(r, kim, hocaMi), t = (gun.get(k) || 0) + r.miktar;
    if (t > GONDER_GUN) return false;
    gun.set(k, t); return true;
  });
}
const bankaListe = () => jetonGonderimler(bankaKayit(), bahceKim, hoca);
// Kişinin arkadaşlarından aldığı ve arkadaşlarına gönderdiği jeton; sayfaların cüzdanı ve öğretmen tablosu kullanır.
function jetonFark(ad){
  const k = bahceKim(ad), s = {gelen: 0, giden: 0};
  bankaListe().forEach(r => { if (bahceKim(r.kime) === k) s.gelen += r.miktar; else if (bahceKim(r.name) === k) s.giden += r.miktar; });
  return s;
}
const bankaHak = kime => { const k = gonderAnahtar({name: oyuncu, kime, ts: Date.now()}, bahceKim, hoca); return GONDER_GUN - bankaListe().filter(r => gonderAnahtar(r, bahceKim, hoca) === k).reduce((t, r) => t + r.miktar, 0); };

/* ---------- Bankamatik ekranı ---------- */
const bm = {kap: null};
const bmPara = n => n === Infinity ? 'Sınırsız' : n.toLocaleString('tr-TR'), bmJeton = n => `<span class="bm-j"><span class="jeton-ikon"></span> ${bmPara(n)}</span>`;
const bmYuz = ad => avatar(Object.assign({}, bahceGiy(ad), {arka: ''}));
const bmTarih = ts => new Date(ts).toLocaleString('tr-TR', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'});
const bmBip = () => nota(880, 0, .07, 'sine', .06), bmTus = () => nota(1046, 0, .05, 'triangle', .06);

async function bankaAc(){
  if (bm.kap || !bahce) return;
  tuslar.clear(); Object.assign(bahce, {hedef: null}); bahce.P.vx = bahce.P.vy = 0;
  cancelAnimationFrame(bahce.raf); bahce.raf = 0;   // banka açıkken bahçe durur, kapanınca sürer
  if (!bankaSifre() && !(await sifreKapisi('Henüz şifren yok. Kendine <b>4 rakamlı</b> bir şifre belirle. <b>Dolabım</b>’da, kantinde ve bankamatikte hep bu şifreyi kullanacaksın.'))) { if (bahce && !bahce.raf) bahceSurdur(); return; }
  if (bm.kap || !bahce) return;
  const k = document.createElement('div'); k.className = 'bm-arka';
  k.innerHTML = `<div class="bm" role="dialog" aria-modal="true" aria-label="Jeton Bankası bankamatiği"><div class="bm-tabela"><span class="jeton-ikon"></span> JETON BANKASI <span class="jeton-ikon"></span></div>
    <div class="bm-cam"><div class="bm-ekran" aria-live="polite"></div></div>
    <div class="bm-alt"><div class="bm-tuslar">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-t="${n}">${n}</button>`).join('')}<button type="button" class="sil" data-t="sil">Sil</button><button type="button" data-t="0">0</button><button type="button" class="onay" data-t="onay">Onay</button></div>
      <div class="bm-yan"><small>KART</small><div class="bm-yuva"><div class="bm-kart"><i>${bmYuz(oyuncu)}</i><b>${esc(kisaAd(oyuncu))}</b><em>JETON KART</em></div></div><button type="button" class="bm-cik">Kartını al, çık</button></div></div></div>`;
  document.body.appendChild(k); Object.assign(bm, {kap: k, pin: '', hak: 3, kime: '', tutar: '', mesgul: false, onceki: document.activeElement, sube: bahceSube(oyuncu)});
  k.addEventListener('click', bmTikla); addEventListener('keydown', bmKlavye, true); k.querySelector('.bm-cik').focus();
  bmEkran('kart'); nota(330, .1, .5, 'sine', .05); nota(494, .55, .12, 'sine', .06);
  setTimeout(() => { if (bm.kap === k) { k.classList.add('takili'); bmEkran('pin'); } }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 1100);
}
function bankaKapat(){
  const k = bm.kap; if (!k) return;
  bm.kap = null; removeEventListener('keydown', bmKlavye, true); k.remove(); sesTik();
  if (bm.onceki && bm.onceki.focus) bm.onceki.focus({preventScroll: true});
  if (bahce && !bahce.raf) bahceSurdur();
}

const BM_EKRAN = {
  kart: () => '<h3>Kartın okunuyor…</h3><div class="bm-don"></div>',
  pin: () => `<h3>Kendi şifreni gir</h3><div class="bm-pin" aria-label="${bm.pin.length} rakam girildi">${[0, 1, 2, 3].map(i => `<i class="${i < bm.pin.length ? 'dolu' : ''}"></i>`).join('')}</div><p class="${bm.hata ? 'bm-hata' : ''}">${bm.hata || 'Oyunda kullandığın 4 rakamlı şifre. Yazarken elinle gizle!'}</p>`,
  kilit: () => '<h3>Kartını geri veriyorum</h3><p>Şifreyi üç kez yanlış girdin. Unuttuysan öğretmenine söyle, sana yenisini versin.</p>',
  menu: () => `<h3>Hoş geldin ${esc(oyuncu.split(' ')[0])}!</h3><p>Hesabındaki jeton</p><div class="bm-bakiye">${bmJeton(cuzdan())}</div><div class="bm-sec"><button type="button" data-g="kime">🎁 Arkadaşına jeton gönder</button><button type="button" data-g="gecmis">📜 Hesap hareketleri</button></div>`,
  kime: () => {
    const sub = [...bahceSubeler().keys()].filter(Boolean).sort(), mis = Object.keys(OGRETMEN).filter(a => OGRETMEN[a].misafir); if (mis.length) sub.push('Misafir');
    if (!sub.includes(bm.sube)) bm.sube = sub[0] || '';
    const l = (bm.sube === 'Misafir' ? mis : bahceSubeAdlari(bm.sube)).filter(a => bahceKim(a) !== bahceKim(oyuncu)).sort((a, b) => a.localeCompare(b, 'tr'));
    return `<h3>Kime göndereceksin?</h3><div class="bm-sube">${sub.map(s => `<button type="button" data-s="${esc(s)}" aria-pressed="${s === bm.sube}">${esc(s)}</button>`).join('')}</div>
      <div class="bm-liste">${l.map(a => `<button type="button" data-kime="${esc(a)}"><i>${bmYuz(a)}</i>${esc(a)}</button>`).join('') || '<p>Sınıf listesi gelmedi. Biraz sonra yeniden dene.</p>'}</div><div class="bm-ger"><button type="button" data-g="menu">‹ Geri</button></div>`;
  },
  tutar: () => {
    const hak = bankaHak(bm.kime), en = Math.min(hak, cuzdan()), l = [10, 25, 50, 100, 250, 500].filter(n => n <= en);
    return `<h3>Kaç jeton?</h3><p>${esc(bm.kime)}</p><div class="bm-tutar">${bmJeton(+bm.tutar || 0)}</div><p class="${bm.hata ? 'bm-hata' : ''}">${bm.hata || (en < 1 ? hak < 1 ? 'Bugünkü gönderme hakkın bitti. Yarın yine gel!' : 'Hesabında gönderecek jeton yok.' : `Bugün en çok ${bmPara(en)} jeton gönderebilirsin.`)}</p>
      <div class="bm-hizli">${l.map(n => `<button type="button" data-n="${n}">${n}</button>`).join('')}</div><div class="bm-ger"><button type="button" data-g="kime">‹ Geri</button>${en < 1 ? '' : '<button type="button" class="ana" data-g="onay">Devam ›</button>'}</div>`;
  },
  onay: () => `<h3>Emin misin?</h3>${bmYol()}<p><b>${esc(bm.kime)}</b> adlı arkadaşına <b>${bm.tutar} jeton</b> gidecek.${cuzdan() === Infinity ? '' : ` Sende ${bmPara(cuzdan())} − ${bm.tutar} = <b>${bmPara(cuzdan() - bm.tutar)}</b> kalacak.`}</p>
    <p class="bm-not">Gönderdiğin jeton geri gelmez. Yalnız kendin istiyorsan gönder; biri seni zorluyorsa öğretmenine söyle.</p><div class="bm-ger"><button type="button" data-g="menu">Vazgeç</button><button type="button" class="ana" data-g="gonder">Gönder</button></div>`,
  gidiyor: () => `<h3>Jetonlar yolda…</h3>${bmYol(true)}`,
  bitti: () => `<div class="bm-fis"><b>JETON BANKASI</b><dl><dt>Tarih</dt><dd>${bmTarih(Date.now())}</dd><dt>Gönderen</dt><dd>${esc(kisaAd(oyuncu))}</dd><dt>Alan</dt><dd>${esc(kisaAd(bm.kime))}</dd><dt>Tutar</dt><dd>${bm.tutar} jeton</dd><dt>Kalan</dt><dd>${bmPara(cuzdan())}</dd></dl><small>${bm.yavas ? 'İnternet yavaş: gönderim bağlantı gelince tamamlanır.' : 'Paylaştığın için teşekkürler!'}</small></div><div class="bm-ger"><button type="button" class="ana" data-g="menu">Yeni işlem</button></div>`,
  olmadi: () => '<h3>Gönderilemedi</h3><p>Jetonların sende duruyor. Bağlantını kontrol edip yeniden dene.</p><div class="bm-ger"><button type="button" class="ana" data-g="menu">Tamam</button></div>',
  gecmis: () => {
    const k = bahceKim(oyuncu), l = bankaListe().filter(r => bahceKim(r.name) === k || bahceKim(r.kime) === k).slice(-20).reverse();
    return `<h3>Hesap hareketleri</h3><div class="bm-liste tek">${l.map(r => { const gel = bahceKim(r.kime) === k; return `<div class="bm-har"><span>${esc(gel ? r.name : r.kime)}<small>${bmTarih(r.ts)} · ${gel ? 'sana gönderdi' : 'sen gönderdin'}</small></span><b class="${gel ? 'gel' : ''}">${gel ? '+' : '−'}${r.miktar}</b></div>`; }).join('') || '<p>Henüz jeton göndermedin, almadın.</p>'}</div><div class="bm-ger"><button type="button" data-g="menu">‹ Geri</button></div>`;
  }
};
const bmYol = (uc = false) => `<div class="bm-yol${uc ? ' uc' : ''}"><i>${bmYuz(oyuncu)}</i><div>${uc ? '<span class="jeton-ikon"></span>'.repeat(6) : bmJeton(+bm.tutar)}</div><i>${bmYuz(bm.kime)}</i></div>`;
function bmEkran(ad, hata = ''){
  bm.ekran = ad; bm.hata = hata; const e = bm.kap.querySelector('.bm-ekran'); e.innerHTML = BM_EKRAN[ad](); e.dataset.e = ad; e.scrollTop = 0;
  bm.kap.querySelector('.bm-tuslar').classList.toggle('kapali', ad !== 'pin' && ad !== 'tutar');
}

function bmTikla(e){
  const b = e.target.closest('button'); if (!b || !bm.kap) return;
  if (b.classList.contains('bm-cik')) { if (!bm.mesgul) bankaKapat(); return; }
  const d = b.dataset;
  if (d.t) return bmTusla(d.t);
  if (bm.mesgul) return;
  bmBip();
  if (d.s) { bm.sube = d.s; bmEkran('kime'); }
  else if (d.kime) { bm.kime = d.kime; bm.tutar = ''; bmEkran('tutar'); }
  else if (d.n) { bm.tutar = d.n; bmEkran('tutar'); }
  else if (d.g === 'onay') bmTutarTamam();
  else if (d.g === 'gonder') bmGonder();
  else if (d.g) bmEkran(d.g);
}
function bmTusla(t){
  if (bm.mesgul || bm.ekran !== 'pin' && bm.ekran !== 'tutar') return;
  bmTus();
  if (bm.ekran === 'pin') {
    if (t === 'sil') bm.pin = bm.pin.slice(0, -1); else if (t !== 'onay' && bm.pin.length < 4) bm.pin += t;
    bmEkran('pin'); if (bm.pin.length === 4) bmPin(); return;
  }
  if (t === 'onay') return bmTutarTamam();
  bm.tutar = t === 'sil' ? bm.tutar.slice(0, -1) : (bm.tutar + t).replace(/^0+/, '').slice(0, 4); bmEkran('tutar');
}
function bmKlavye(e){
  if (!bm.kap || document.querySelector('.pen-arka')) return;
  e.stopImmediatePropagation();   // tuşlar bahçedeki karakteri yürütmesin
  const t = /^\d$/.test(e.key) ? e.key : e.key === 'Backspace' ? 'sil' : e.key === 'Enter' && !(document.activeElement && document.activeElement.closest('.bm-ekran, .bm-tuslar')) ? 'onay' : '';
  if (e.key === 'Escape') { e.preventDefault(); if (!bm.mesgul) bankaKapat(); } else if (t && (bm.ekran === 'pin' || bm.ekran === 'tutar')) { e.preventDefault(); bmTusla(t); }
  else if (e.key === 'Tab') { const l = [...bm.kap.querySelectorAll('button')].filter(b => b.offsetParent), i = l.indexOf(document.activeElement), n = l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length]; e.preventDefault(); if (n) n.focus(); }
}
async function bmPin(){
  const k = bm.kap; bm.mesgul = true; const dogru = await pinOzet(oyuncu, bm.pin) === bankaSifre(); if (bm.kap !== k) return;
  await new Promise(t => setTimeout(t, 350)); if (bm.kap !== k) return;
  bm.mesgul = false; bm.pin = '';
  if (dogru) { nota(784, 0, .1, 'triangle', .08); nota(1046, .1, .2, 'triangle', .08); return bmEkran('menu'); }
  sesYanlis(); if (--bm.hak < 1) { k.classList.remove('takili'); return bmEkran('kilit'); }
  bmEkran('pin', `Şifre yanlış. Oyunda kullandığın şifreyi yaz. ${bm.hak} hakkın kaldı.`);
}
function bmTutarTamam(){
  const n = +bm.tutar, en = Math.min(bankaHak(bm.kime), cuzdan());
  if (en < 1) return;
  if (!n) { sesYanlis(); return bmEkran('tutar', 'Kaç jeton göndereceğini yaz.'); }
  if (n > en) { sesYanlis(); bm.tutar = ''; return bmEkran('tutar', `En çok ${bmPara(en)} jeton gönderebilirsin.`); }
  bmEkran('onay');
}
async function bmGonder(){
  const k = bm.kap, n = +bm.tutar; if (bm.mesgul || !n || n > Math.min(bankaHak(bm.kime), cuzdan())) return;
  bm.mesgul = true; bmEkran('gidiyor'); [0, .18, .36, .54, .72, .9].forEach((t, i) => nota(660 + i * 70, t, .12, 'triangle', .06));
  const [sonuc] = await Promise.all([Promise.race([bankaYaz({islem: 'gonder', kime: bm.kime, miktar: n}).then(() => 'tamam', () => 'hata'), new Promise(t => setTimeout(t, 8000, 'yavas'))]), new Promise(t => setTimeout(t, 1500))]);
  bm.mesgul = false; if (typeof jetonGoster === 'function') jetonGoster(); if (bm.kap !== k) return;
  if (sonuc === 'hata') { sesYanlis(); return bmEkran('olmadi'); }
  bm.yavas = sonuc === 'yavas'; sesJeton(); bmEkran('bitti');
}

/* ---------- Jeton gelen öğrenciye haber: bahçede yürürken bir kez (bu cihazda) ---------- */
function bankaHaber(){
  if (typeof bahce === 'undefined' || !bahce || !bahce.raf || bahce.P.katildi || !oyuncu || document.querySelector('.pen-arka,.bm-arka')) return;
  const ben = bahceKim(oyuncu), iz = 'banka_gor_' + ben, son = +localStorage.getItem(iz) || Date.now() - 7 * 864e5, l = bankaListe().filter(r => bahceKim(r.kime) === ben && r.ts > son);
  if (!l.length) return;
  localStorage.setItem(iz, Math.max(...l.map(r => r.ts))); tuslar.clear(); sesJeton(); if (typeof jetonGoster === 'function') jetonGoster();
  const kimden = new Map(); l.forEach(r => kimden.set(r.name, (kimden.get(r.name) || 0) + r.miktar));
  pencere({ikon: '🎁', baslik: 'Hesabına jeton geldi!', metin: [...kimden].slice(-5).map(([a, n]) => `<b>${esc(a)}</b> sana <b>${n} jeton</b> gönderdi.`).join('<br>'), dugmeler: [{yazi: 'Yaşasın!', tur: 'ana', deger: true}]});
}

if (typeof document !== 'undefined') {
  setInterval(bankaHaber, 5000);
  document.head.insertAdjacentHTML('beforeend', `<style>
.bm-arka{position:fixed;inset:0;z-index:190;display:grid;place-items:center;padding:10px;background:rgba(5,10,30,.8);animation:solgun .2s ease}
.bm{box-sizing:border-box;width:min(500px,100%);max-height:100%;display:flex;flex-direction:column;gap:12px;padding:14px;border-radius:30px;color:#fff;background:linear-gradient(180deg,#2f55c9,#1b2f7d 60%,#15235f);border:3px solid #fde68a;box-shadow:0 30px 80px rgba(0,0,0,.6),inset 0 2px 0 rgba(255,255,255,.35);animation:pencereAc .32s cubic-bezier(.2,1.3,.4,1)}
.bm-tabela{display:flex;align-items:center;justify-content:center;gap:12px;padding:6px 10px;border-radius:16px;background:#101b4d;color:#ffe9a8;font:800 1.5rem/1.1 'Baloo 2',sans-serif;letter-spacing:2px;text-shadow:0 0 14px rgba(251,191,36,.8);box-shadow:inset 0 0 0 2px rgba(253,230,138,.45)}
.bm-cam{flex:0 1 380px;min-height:0;display:flex;padding:10px;border-radius:20px;background:#0a0f24;box-shadow:inset 0 4px 14px #000}
.bm-ekran{flex:1;min-width:0;min-height:0;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:10px;padding:14px;border-radius:12px;text-align:center;background:linear-gradient(180deg,#0c5a86,#0a3a5c);box-shadow:inset 0 0 40px rgba(125,211,252,.25)}
.bm-ekran>:first-child{margin-top:auto}.bm-ekran>:last-child{margin-bottom:auto}
.bm h3{margin:0;font:800 1.5rem/1.15 'Baloo 2',sans-serif}.bm p{margin:0;font-weight:700;font-size:1.02rem;line-height:1.4;color:#e0f2fe}.bm p b{color:#fde68a}.bm .bm-hata{color:#fecaca}.bm .bm-not{font-size:.88rem;color:#bae6fd}
.bm button{font-family:inherit;cursor:pointer;color:inherit}.bm button:focus-visible{outline:3px solid #fde68a;outline-offset:2px}
.bm-ekran button{border:2px solid rgba(186,230,253,.45);border-radius:14px;background:rgba(255,255,255,.12);font-weight:800;font-size:1rem;padding:11px 14px}.bm-ekran button:hover{background:rgba(255,255,255,.22)}.bm-ekran button.ana{background:#16a34a;border-color:#86efac}
.bm-j{display:inline-flex;align-items:center;gap:8px}.bm-bakiye,.bm-tutar{font:800 2.5rem/1 'Baloo 2',sans-serif;color:#fde68a}
.bm-sec{display:grid;gap:10px;width:100%;margin-top:6px}.bm-ger{display:flex;gap:10px;width:100%}.bm-ger button{flex:1}
.bm-don{width:54px;height:54px;border-radius:50%;border:6px solid rgba(255,255,255,.2);border-top-color:#fde68a;animation:bmDon 1s linear infinite}@keyframes bmDon{to{transform:rotate(1turn)}}
.bm-pin{display:flex;gap:14px}.bm-pin i{width:26px;height:26px;border-radius:50%;border:3px solid #7dd3fc}.bm-pin i.dolu{background:#fde68a;border-color:#fde68a}
.bm-sube,.bm-hizli{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}.bm-sube button,.bm-hizli button{padding:8px 14px}.bm-sube button[aria-pressed=true]{background:#fde68a;border-color:#fde68a;color:#422006}
.bm-liste{flex:1 1 150px;min-height:110px;overflow:auto;width:100%;display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));align-content:start;gap:8px}.bm-liste.tek{display:flex;flex-direction:column}.bm-liste>p{grid-column:1/-1}
.bm-liste button{display:flex;align-items:center;gap:8px;padding:6px 10px;text-align:left;font-size:.92rem;line-height:1.2}.bm-liste button i{flex:none;width:40px;height:40px}.bm svg{display:block;width:100%;height:100%}
.bm-har{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.1);font-weight:800;text-align:left}.bm-har small{display:block;font-weight:600;color:#bae6fd}.bm-har b{font-size:1.2rem;color:#fecaca}.bm-har b.gel{color:#86efac}
.bm-yol{display:flex;align-items:center;justify-content:center;gap:14px}.bm-yol>i{flex:none;width:88px;height:88px}.bm-yol>div{position:relative;min-width:96px;height:40px;display:grid;place-items:center;font:800 1.4rem 'Baloo 2',sans-serif;color:#fde68a}
.bm-yol.uc>div .jeton-ikon{position:absolute;left:0;top:8px;opacity:0;animation:bmUc .75s ease-in-out infinite}${[1, 2, 3, 4, 5].map(i => `.bm-yol.uc .jeton-ikon:nth-child(${i + 1}){animation-delay:${i * .125}s!important}`).join('')}@keyframes bmUc{0%{transform:translate(-10px,0);opacity:0}20%{opacity:1}50%{transform:translate(38px,-26px)}80%{opacity:1}100%{transform:translate(88px,0);opacity:0}}
.bm-fis{width:min(270px,100%);padding:14px 16px 16px;background:#fffdf5;color:#1f2937;font-family:ui-monospace,Consolas,monospace;clip-path:polygon(0 0,100% 0,100% calc(100% - 7px),95% 100%,90% calc(100% - 7px),85% 100%,80% calc(100% - 7px),75% 100%,70% calc(100% - 7px),65% 100%,60% calc(100% - 7px),55% 100%,50% calc(100% - 7px),45% 100%,40% calc(100% - 7px),35% 100%,30% calc(100% - 7px),25% 100%,20% calc(100% - 7px),15% 100%,10% calc(100% - 7px),5% 100%,0 calc(100% - 7px));animation:bmFis .9s steps(9) both}@keyframes bmFis{from{transform:translateY(-60%);clip-path:inset(60% 0 0 0)}}
.bm-fis dl{display:grid;grid-template-columns:auto 1fr;gap:3px 12px;margin:10px 0;font-size:.95rem}.bm-fis dt{text-align:left}.bm-fis dd{margin:0;text-align:right;font-weight:700}
.bm-alt{display:grid;grid-template-columns:1fr 150px;gap:14px}.bm-tuslar{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.bm-tuslar button{min-height:44px;border:0;border-radius:11px;background:linear-gradient(180deg,#f8fafc,#cbd5e1);color:#0f172a;font-weight:800;font-size:1.25rem;box-shadow:0 4px 0 #64748b}.bm-tuslar button:active{transform:translateY(3px);box-shadow:0 1px 0 #64748b}
.bm-tuslar .sil{background:linear-gradient(180deg,#fda4af,#e11d48);color:#fff;font-size:1rem}.bm-tuslar .onay{background:linear-gradient(180deg,#4ade80,#15803d);color:#fff;font-size:1rem}.bm-tuslar.kapali{opacity:.4}
.bm-yan{display:flex;flex-direction:column;gap:8px;text-align:center}.bm-yan small{font-weight:800;letter-spacing:2px;color:#fde68a}
.bm-yuva{flex:1;min-height:92px;overflow:hidden;position:relative;border-radius:14px;background:linear-gradient(180deg,#05070f 0 14px,#101b4d 14px);box-shadow:inset 0 0 0 2px rgba(253,230,138,.35)}
.bm-kart{position:absolute;left:12px;right:12px;top:22px;height:74px;box-sizing:border-box;display:grid;grid-template-columns:44px 1fr;align-items:center;gap:0 6px;padding:6px 8px;border-radius:10px;background:linear-gradient(135deg,#facc15,#f97316);color:#422006;transition:transform .8s ease;font-size:.86rem;line-height:1.1;text-align:left}.bm-kart i{width:44px;height:44px}.bm-kart em{grid-column:1/-1;font:800 .62rem sans-serif;letter-spacing:1.5px}.bm-arka.takili .bm-kart{transform:translateY(-52px)}
.bm-cik{border:2px solid #fecaca;border-radius:12px;background:#b91c1c;font-weight:800;font-size:.9rem;padding:9px 6px}
@media (max-width:767px){.bm-arka{padding:62px 8px 8px}.bm{padding:10px;gap:9px;border-radius:24px}.bm-tabela{font-size:1.2rem}.bm-alt{grid-template-columns:1fr 122px;gap:10px}.bm-liste{grid-template-columns:repeat(auto-fill,minmax(140px,1fr))}.bm-kart{left:8px;right:8px;grid-template-columns:36px 1fr}.bm-kart i{width:36px;height:36px}}
@media (max-height:640px) and (orientation:landscape){.bm-arka{padding:6px 74px 6px 6px}.bm{width:min(860px,100%);height:100%;display:grid;grid-template:auto minmax(0,1fr)/minmax(0,1fr) 270px;gap:8px 10px;padding:8px}.bm-tabela{grid-column:1/-1;font-size:1.05rem;padding:3px}.bm-alt{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto;gap:8px;min-height:0}.bm-tuslar button{min-height:0}.bm-yan small,.bm-yuva{display:none}.bm-ekran{gap:7px;padding:10px}.bm h3{font-size:1.2rem}.bm-bakiye,.bm-tutar{font-size:1.8rem}.bm-yol>i{width:60px;height:60px}.bm-fis dl{margin:5px 0}}
@media (prefers-reduced-motion:reduce){.bm,.bm-fis,.bm-don,.bm-yol.uc>div .jeton-ikon{animation:none}.bm-yol.uc>div .jeton-ikon{opacity:1}.bm-kart{transition:none}}
</style>`);
}
