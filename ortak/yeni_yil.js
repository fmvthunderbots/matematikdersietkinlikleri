// Bahçede yeni yıl geri sayımı ve müziği. 4 İşlem 1 Kelime (5) ve Matematik Dünyası (6) kis_senlik.js ve bahce_3b.js'ten SONRA yükler; düğmeleri senlikKur yeniYilDugme ile ekler.
// Geri sayım: 31 Aralık ve 1 Ocak'ta herkese. Müzik (Jingle Bells, sözsüz): 31 Aralık'ta gün boyu herkese (kullanıcı 31 Aralık 2026'da öğrencilere de açtırdı); 🎵 düğmesi susturur.
// Batıkan Öğretmen ikisini de tanıtım için şimdiden görür. Hepsi YILBASI_BITIS'te (4 Ocak 2027) kendiliğinden kapanır. Veritabanına bir şey yazılmaz: gösteri yalnız başlatanın ekranındadır.
const YENI_YIL_BAS = new Date(2026, 11, 31).getTime(), YENI_YIL_BITIS = new Date(2027, 0, 2).getTime(), YENI_YIL_MUZIK_BITIS = new Date(2027, 0, 1).getTime();
const yeniYilTanitim = ad => { const o = ogretmen(ad); return !!o && o.kar === 'ogr_batikan'; };
const geriSayimVar = (ad, t = Date.now()) => t < YILBASI_BITIS && (yeniYilTanitim(ad) || (t >= YENI_YIL_BAS && t < YENI_YIL_BITIS));
const yeniYilMuzikVar = (ad, t = Date.now()) => t < YILBASI_BITIS && (yeniYilTanitim(ad) || (t >= YENI_YIL_BAS && t < YENI_YIL_MUZIK_BITIS));

/* =====================  MÜZİK  ===================== */
// Jingle Bells (J. Pierpont, 1857). nota:vuruş, ölçüler | ile ayrılır; ölçü başına bir akor
const JINGLE = {bpm: 168, ton: 5, duzey: .25,
  ezgi: `E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:.5 | E5:4 | F5:1 F5:1 F5:1.5 F5:.5 | F5:1 E5:1 E5:1 E5:.5 E5:.5 | E5:1 D5:1 D5:1 E5:1 | D5:2 G5:2 |
    E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:.5 | E5:4 | F5:1 F5:1 F5:1.5 F5:.5 | F5:1 E5:1 E5:1 E5:.5 E5:.5 | G5:1 G5:1 F5:1 D5:1 | C5:4 |
    G4:1 E5:1 D5:1 C5:1 | G4:3 G4:.5 G4:.5 | G4:1 E5:1 D5:1 C5:1 | A4:4 | A4:1 F5:1 E5:1 D5:1 | B4:4 | G5:1 G5:1 F5:1 D5:1 | E5:4 |
    G4:1 E5:1 D5:1 C5:1 | G4:4 | G4:1 E5:1 D5:1 C5:1 | A4:3 A4:1 | A4:1 F5:1 E5:1 D5:1 | G5:1 G5:1 G5:1 G5:1 | A5:1 G5:1 F5:1 D5:1 | C5:2 G5:2`,
  akor: 'C C C C F C D7 G  C C C C F C G7 C  C C C F Dm G G7 C  C C C F Dm G G7 C'};
// {olay: [{t, tur: 'kutu' | 'bas' | 'cin', f, v, s}], sure} (saniye)
function ezgiCoz(p){
  const YARIM = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11}, hz = m => 440 * 2 ** ((m - 69) / 12), v = 60 / p.bpm, olay = [], akorlar = p.akor.split(/\s+/), olculer = p.ezgi.split('|');
  olculer.forEach((o, i) => {
    let t = i * 4;
    o.trim().split(/\s+/).forEach(n => { const [ad, s] = n.split(':'); olay.push({t: t * v, tur: 'kutu', f: hz(12 * (+ad[1] + 1) + YARIM[ad[0]] + p.ton), v: .3, s: Math.max(.9, s * v * 1.6)}); t += +s; });
    const [, ad, tip] = akorlar[i].match(/^([A-G])(m|7)?$/), kok = 48 + (YARIM[ad] + p.ton) % 12, orta = [tip === 'm' ? 3 : 4, tip === '7' ? 10 : 7].map(a => 60 + (kok + a) % 12);
    for (let k = 0; k < 4; k++) {
      const bt = (i * 4 + k) * v, bas = k % 2 === 0;
      if (bas) olay.push({t: bt, tur: 'bas', f: hz(k ? kok + (kok > 52 ? -5 : 7) : kok), v: .16, s: v * 1.7}); else orta.forEach(m => olay.push({t: bt, tur: 'kutu', f: hz(m), v: .07, s: .7}));
      olay.push({t: bt, tur: 'cin', v: bas ? .05 : .09}, {t: bt + v / 2, tur: 'cin', v: .03});
    }
  });
  return {olay: olay.sort((a, b) => a.t - b.t), sure: olculer.length * 4 * v};
}
let yyCalan = null, yySessiz = false, yyAc = null;
const yySes = () => { yyAc = yyAc || new (window.AudioContext || window.webkitAudioContext)(); if (yyAc.state === 'suspended') yyAc.resume(); return yyAc; };
let yyGurultu = null;
function yyHis(ac, hedef, t, v, sure, tip, fr){   // süzülmüş gürültü: çıngırak (tiz) ya da fişeğin boğuk gümlemesi (pes)
  if (!yyGurultu) { yyGurultu = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = yyGurultu.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const k = ac.createBufferSource(), s = ac.createBiquadFilter(), g = ac.createGain(); k.buffer = yyGurultu; s.type = tip; s.frequency.value = fr;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + sure); k.connect(s).connect(g).connect(hedef); k.start(t, Math.random() * .3, sure + .02);
}
function muzikBasla(){
  const ac = yySes(), {olay, sure} = ezgiCoz(JINGLE), g = ac.createGain(), giris = ac.createGain(), gec = ac.createDelay(1), geri = ac.createGain(), islak = ac.createGain();
  g.gain.value = JINGLE.duzey; gec.delayTime.value = .27; geri.gain.value = .28; islak.gain.value = .22;
  giris.connect(g); giris.connect(gec); gec.connect(geri).connect(gec); gec.connect(islak).connect(g); g.connect(ac.destination);
  const ton = (f, v, s, tip, t) => { const k = ac.createOscillator(), a = ac.createGain(); k.type = tip; k.frequency.value = f; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + .006); a.gain.exponentialRampToValueAtTime(.0005, t + s); k.connect(a).connect(giris); k.start(t); k.stop(t + s + .02); };
  let bas = ac.currentTime + .1, i = 0;
  const plan = () => {   // 1,2 sn önden dizilir: sekme arkadayken zamanlayıcı saniyede bire düşse de kesilmez
    if (bas + olay[i].t < ac.currentTime - .5) { bas = ac.currentTime + .1; i = 0; }   // bilgisayar uyuyup uyandı: birikenler üst üste çalmasın
    while (bas + olay[i].t < ac.currentTime + 1.2) { const o = olay[i], t = bas + o.t;
      if (o.tur === 'kutu') { ton(o.f, o.v, o.s, 'sine', t); ton(o.f * 2, o.v * .28, o.s * .6, 'sine', t); if (o.v > .1) ton(o.f * 4, o.v * .1, o.s * .25, 'sine', t); }
      else if (o.tur === 'bas') ton(o.f, o.v, o.s, 'triangle', t); else yyHis(ac, giris, t, o.v, .1, 'highpass', 7000);
      if (++i === olay.length) { i = 0; bas += sure; } }
  };
  plan(); yyCalan = {g, id: setInterval(plan, 100)};
}
function muzikDur(){ const c = yyCalan; yyCalan = null; clearInterval(c.id); c.g.gain.setTargetAtTime(0, yyAc.currentTime, .06); setTimeout(() => c.g.disconnect(), 500); }

/* =====================  GERİ SAYIM  ===================== */
const SAYIM_BAS = 1.9, SAYIM_ADET = 10, YAZI_SURE = 9;   // sn: göğe dönüş, sayılar (birer sn), "MUTLU YILLAR"
let yySayim = null;
function geriSayim(){
  if (yySayim || document.querySelector('.pen-arka')) return;
  const kap = $('saha').parentElement, sakin = matchMedia('(prefers-reduced-motion: reduce)').matches, el = document.createElement('div');
  el.className = 'yy-gok'; el.style.borderRadius = getComputedStyle($('saha')).borderRadius; el.innerHTML = '<canvas aria-hidden="true"></canvas><span class="yy-oku" aria-live="assertive"></span><button type="button">Bahçeye dön</button>';
  kap.appendChild(el); kap.classList.add('yy-acik'); if (bahce) { tuslar.clear(); bahce.hedef = null; bahce.P.vx = bahce.P.vy = 0; }
  const cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), oku = el.querySelector('.yy-oku'), renkler = ['#fde047', '#60a5fa', '#f472b6', '#34d399', '#fb923c', '#f87171', '#c4b5fd'];
  const benek = Object.fromEntries([...renkler, '#ffffff'].map(r => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(.1, '#fff'); q.addColorStop(.3, r); q.addColorStop(1, r + '00'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); return [r, c]; }));
  let W = 0, H = 0, zemin = null, harf = [], parca = [], roket = [], son = performance.now(), t = 0, sira = -1, bitis = 0, yan = 0, raf = 0;
  const ras = (a, b) => a + Math.random() * (b - a), renk = () => renkler[Math.floor(Math.random() * renkler.length)];
  const gum = (v = .16) => { try { const ac = yySes(); yyHis(ac, ac.destination, ac.currentTime, v, .5, 'lowpass', 520); } catch (_) {} };

  // Satırları kıvılcım noktalarına çevirir; her harf kendi ortasından patlar. omur: sn, ara: harfler arası gecikme
  function yaz(satirlar, adet, omur, ara){
    const w = Math.round(W / 2), h = Math.round(H / 2), c = document.createElement('canvas'), g = c.getContext('2d', {willReadFrequently: true}); c.width = w; c.height = h;
    const yazi = p => `800 ${p}px 'Baloo 2','Nunito',system-ui,sans-serif`; g.font = yazi(100); const en = Math.max(...satirlar.map(s => g.measureText(s).width)), p = Math.min(w * .84 / en * 100, h * .8 / satirlar.length / .84);
    g.font = yazi(p); g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; const kutular = [], ust = h * .46 - satirlar.length * p * .84 / 2; let n = 0;
    satirlar.forEach((s, k) => { const x0 = (w - g.measureText(s).width) / 2, y = ust + k * p * .84 + p * .76; g.fillText(s, x0, y); [...s].forEach((_, i) => kutular.push({k, x0: x0 + g.measureText(s.slice(0, i)).width, x1: x0 + g.measureText(s.slice(0, i + 1)).width, ust: y - p * .76, alt: y + p * .08, cy: y - p * .34, gec: n++ * ara, renk: renk()})); });
    const d = g.getImageData(0, 0, w, h).data; let alan = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) alan++;
    const adim = Math.max(1.5, Math.sqrt(alan / adet)), boy = adim * 2 * 1.75;
    for (const q of kutular) { for (let y = q.ust; y < q.alt; y += adim) for (let x = q.x0; x < q.x1; x += adim) { const ix = Math.round(x), iy = Math.round(y); if (ix < 0 || iy < 0 || ix >= w || iy >= h || d[(iy * w + ix) * 4 + 3] <= 128) continue;
      harf.push({x0: (q.x0 + q.x1), y0: q.cy * 2, x: (x + ras(-.2, .2) * adim) * 2, y: (y + ras(-.2, .2) * adim) * 2, t: -q.gec, omur: omur - q.gec + ras(-.08, .12), boy: boy * ras(.8, 1.15), renk: Math.random() < .09 ? '#ffffff' : q.renk, faz: ras(0, 6), kay: ras(-40, 40)}); } if (ara) setTimeout(() => { if (yySayim) gum(.1); }, q.gec * 1000); }
  }
  const patla = (x, y, r, n = sakin ? 0 : 70) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283, h = Math.min(W, H) * ras(.25, .5) * (i % 4 ? 1 : .5); parca.push({x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h, o: 1, renk: i % 5 ? r : '#ffffff'}); } };
  // 2B bahçede gök çizilir (3B'de kamera göğe döner, gece olur; tuval saydam kalır)
  function zeminCiz(){
    zemin = document.createElement('canvas'); zemin.width = W; zemin.height = H; const g = zemin.getContext('2d'), q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#050a24'); q.addColorStop(.7, '#16235a'); q.addColorStop(1, '#2b3a78'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 170; i++) { g.globalAlpha = ras(.3, 1); g.fillStyle = '#fff'; g.beginPath(); g.arc(ras(0, W), ras(0, H * .85), ras(.5, 1.6), 0, 7); g.fill(); } g.globalAlpha = 1;
    const r = Math.min(W, H) * .055; g.fillStyle = '#f4f1e4'; g.shadowColor = '#c9d4ff'; g.shadowBlur = r * 1.6; g.beginPath(); g.arc(W * .09, H * .15, r, 0, 7); g.fill(); g.shadowBlur = 0;
    const b = H * .12, ox = W * .3, ow = W * .4; g.fillStyle = '#0b1233'; g.fillRect(ox, H - b, ow, b); g.fillStyle = '#dbe6ff'; g.fillRect(ox - 4, H - b - 4, ow + 8, 5); g.fillStyle = '#ffd57a'; for (let i = 0; i < 12; i++) if (i % 5 !== 3) g.fillRect(ox + ow * (i + .3) / 12, H - b * .68, ow / 32, b * .3);
    for (let x = -10; x < W; x += H * .075) { if (x > ox - H * .05 && x < ox + ow) continue; const y = H * ras(.07, .13), e = y * .36; g.fillStyle = '#0d1a38'; g.beginPath(); g.moveTo(x, H); g.lineTo(x + e, H - y); g.lineTo(x + 2 * e, H); g.fill(); g.fillStyle = '#c7d6f7'; g.beginPath(); g.moveTo(x + e * .72, H - y * .72); g.lineTo(x + e, H - y); g.lineTo(x + e * 1.28, H - y * .72); g.fill(); }
  }
  const kapat = () => { if (!yySayim || yySayim.bitti) return; yySayim.bitti = true; el.classList.add('yy-git'); kap.classList.remove('yy-acik'); if (bahce) bahce.gokBak = false; setTimeout(() => { cancelAnimationFrame(raf); removeEventListener('keydown', tus, true); el.remove(); yySayim = null; }, 700); };
  const tus = e => { if (e.key === 'Escape') kapat(); if (e.key !== 'Tab' && e.key !== 'Enter' && e.key !== ' ') e.preventDefault(); e.stopPropagation(); };   // gösteri sürerken oyuncu yürümesin
  function kare(now){
    const dt = Math.min(.1, (now - son) / 1000); son = now; t += dt; raf = requestAnimationFrame(kare);
    if (aktifEkran !== 'ekBahce') return kapat();
    if (bahce && !yySayim.bitti) bahce.gokBak = true;   // 3B kamera bunu okur (bahce3b.js); bahçe yeniden kurulsa da sürer
    const w = kap.clientWidth, h = kap.clientHeight; if (w !== W || h !== H) { W = cv.width = w; H = cv.height = h; zemin = null; harf = []; if (sira > SAYIM_ADET - 1) yaz(['MUTLU', 'YILLAR'], 850, bitis - t, 0); }
    // Sıradaki sayı ya da yazı
    const n = Math.floor(t - SAYIM_BAS);
    if (n > sira && n <= SAYIM_ADET) { sira = n; roket = [];
      if (n < SAYIM_ADET) { const s = SAYIM_ADET - n; yaz([String(s)], 430, .82, 0); oku.textContent = s; nota(s > 3 ? 660 : 880, 0, .16, 'sine', .09); gum(); if (n % 2) patla(W * ras(.08, .2), H * ras(.2, .45), renk()); else patla(W * ras(.8, .92), H * ras(.2, .45), renk()); }
      else { bitis = t + YAZI_SURE; yaz(['MUTLU', 'YILLAR'], 850, YAZI_SURE, sakin ? 0 : .16); oku.textContent = 'Mutlu yıllar!'; [784, 988, 1175, 1568].forEach((f, i) => nota(f, i * .12, .4, 'triangle', .08)); gum(.22); } }
    // Bir sonraki sayının roketi: son 0,4 saniyede ortaya yükselir
    const kalan = SAYIM_BAS + sira + 1 - t; if (!sakin && sira < SAYIM_ADET && kalan < .4) roket = [{x: W / 2, y: H * (.46 + .6 * kalan / .4)}];
    if (sira === SAYIM_ADET && t < bitis - 1 && (yan -= dt) <= 0) { yan = ras(.35, .7); const u = Math.random() < .5; patla(W * (u ? ras(.05, .95) : Math.random() < .5 ? ras(.04, .15) : ras(.85, .96)), H * (u ? ras(.04, .12) : ras(.15, .8)), renk()); gum(.07); }
    if (bitis && t > bitis + .6) kapat();

    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
    if (!kap.classList.contains('uc-acik')) { if (!zemin) zeminCiz(); const k = sakin ? 1 : Math.min(1, t / 1.3), e = 1 - (1 - k) ** 3; ctx.drawImage(zemin, 0, -H * (1 - e)); }
    ctx.globalCompositeOperation = 'lighter';
    const ciz = (r, x, y, b, o) => { ctx.globalAlpha = Math.max(0, Math.min(1, o)); ctx.drawImage(benek[r], x - b / 2, y - b / 2, b, b); };
    roket.forEach(r => { for (let i = 0; i < 9; i++) ciz('#fde047', r.x + ras(-2, 2), r.y + i * 9, 15 - i, 1 - i / 9); });
    harf = harf.filter(p => { p.t += dt; if (p.t < 0) return true; const a = p.t, b = a - p.omur; if (b > .6) return false;
      const e = sakin ? 1 : 1 - (1 - Math.min(1, a / .3)) ** 3, d = Math.max(0, b); ciz(p.renk, p.x0 + (p.x - p.x0) * e + p.kay * d, p.y0 + (p.y - p.y0) * e + 260 * d * d, p.boy, (.82 + .18 * Math.sin(a * 9 + p.faz)) * (1 - d / .6)); return true; });
    parca = parca.filter(p => { p.vy += H * .3 * dt; p.vx *= .3 ** dt; p.vy *= .5 ** dt; p.x += p.vx * dt; p.y += p.vy * dt; if ((p.o -= dt * .75) <= 0) return false; ciz(p.renk, p.x, p.y, 13, p.o); return true; });
  }
  yySayim = {kapat}; addEventListener('keydown', tus, true); el.querySelector('button').onclick = kapat; el.querySelector('button').focus({preventScroll: true}); raf = requestAnimationFrame(kare);
}

// senlikKur başlığın yanındaki düğme sırasını kurarken çağırır
function yeniYilDugme(sira){
  if (geriSayimVar(oyuncu)) { sira.insertAdjacentHTML('beforeend', '<button type="button" data-sn="sayim" title="Geri sayım"><b>⏳</b><span>Geri Sayım</span></button>'); sira.lastElementChild.onclick = e => { e.currentTarget.blur(); geriSayim(); }; }
  if (yeniYilMuzikVar(oyuncu)) { sira.insertAdjacentHTML('beforeend', '<button type="button" data-sn="muzik"><b></b><span>Müzik</span></button>'); const d = sira.lastElementChild;
    const yaz = () => { d.firstElementChild.textContent = yySessiz ? '🔇' : '🎵'; d.title = yySessiz ? 'Müziği aç' : 'Müziği kapat'; d.setAttribute('aria-label', d.title); }; yaz(); d.onclick = () => { yySessiz = !yySessiz; yaz(); d.blur(); }; }
}
if (typeof document !== 'undefined' && Date.now() < YILBASI_BITIS) {
  document.head.insertAdjacentHTML('beforeend', `<style>
.yy-gok{position:absolute;inset:0;z-index:5010;overflow:hidden;transition:opacity .6s}.yy-gok.yy-git{opacity:0}
.yy-acik>*:not(.saha):not(.yy-gok),.yy-acik>.saha.uc>*:not(.uc-tuval){visibility:hidden!important}   /* gösteri sürerken harita, sorular ve düğmeler göğün önünde durmasın */
.yy-gok canvas{position:absolute;inset:0;width:100%;height:100%}
.yy-gok button{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);min-height:40px;padding:8px 18px;border:2px solid rgba(255,255,255,.7);border-radius:999px;background:rgba(10,16,48,.7);color:#fff;font:800 14px/1 system-ui,sans-serif;cursor:pointer}
.yy-oku{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
</style>`);
  // iPad gibi tabletlerde ses ancak dokunuşla açılır: askıda kaldıysa ilk dokunuşta ya da tuşta başlar
  ['pointerup', 'keydown'].forEach(n => addEventListener(n, () => { if (yyCalan && yyAc.state !== 'running') yyAc.resume(); }, true));
  // Müzik yalnız bahçedeyken çalar; kantine, ayarlara ya da oyuna geçince susar
  setInterval(() => { const cal = aktifEkran === 'ekBahce' && !!bahce && !yySessiz && yeniYilMuzikVar(oyuncu); if (cal !== !!yyCalan) try { cal ? muzikBasla() : muzikDur(); } catch (_) {} }, 400);
}
