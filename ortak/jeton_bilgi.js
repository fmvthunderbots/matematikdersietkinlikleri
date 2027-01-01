// 6. sınıf oyunlarında oyun bitince "+N jeton kazandın" yazısı (Matematik Dünyası jetonu).
// 5. sınıf oyunları bireysel oyunun sonunda jetonYatir(ad, puan, oyun) çağırır (aşağıda).
// Oyunun firebase-database betiğinden SONRA yüklenir. Firebase'in push/transaction'ını sarar: jeton.js OYUNLAR'daki
// bir düğüme puan yazılınca o kaydın jetonunu hesaplar, ekranın üst ortasında gösterir (dokununca kapanır).
// jeton.js ayrı kapsamda çalışır: oyunun kendi adNormal/OYUNLAR gibi adlarıyla çakışmasın.
(() => {
  const R = window.firebase && firebase.database && firebase.database.Reference;
  window.jetonYatir = async () => {};   // Firebase yoksa oyun sonu ekranı bozulmasın
  if (!R) return;
  const J = fetch(new URL('../oyunlar/matematik_dunyasi/jeton.js', document.currentScript.src)).then(r => r.text())
    .then(s => new Function(s + '\nreturn {oyunJetonu, adNormal, kayitAd, kayitPuan, kayitZaman, YIL_BAS, OYUNLAR};')());
  let liste = null;   // 6. sınıf adları: listede olmayanın puanı Matematik Dünyası'nda da sayılmaz
  const listede = (ref, j, ad) => (liste ||= ref.root.child('students_grade_6').once('value')
    .then(s => new Set(String(s.val() || '').split('\n').map(j.adNormal)))).then(l => l.has(j.adNormal(ad)));

  async function goster(ref, dugum, kayit, onceki){
    try {
      const j = await J, o = j.OYUNLAR.find(x => x.dugum === dugum);
      if (!o || !kayit || typeof j.kayitPuan(kayit) !== 'number' || !(await listede(ref, j, j.kayitAd(kayit)))) return;
      yaz(j.oyunJetonu(dugum, j.kayitPuan(kayit), typeof onceki === 'function' ? await onceki(j) : (onceki && j.kayitPuan(onceki)) || 0), undefined, j.kayitAd(kayit));
    } catch (e) {}
  }

  // 5. sınıf: jeton (puan/10) 4 İşlem 1 Kelime kumbarasına girer; Dolabım, kantin ve bahçe oradan harcar.
  // Oyunların kendi öğrenci listesi olabilir; kumbara adı
  // students_grade_5'teki yazımla arar, o yüzden ad oraya çevrilir. Listede olmayana jeton yazılmaz.
  let besler = null, cikiyor = false;
  addEventListener('pagehide', () => { cikiyor = true; });   // oyunun kendi dinleyicisinden önce kurulur
  const besListe = () => besler ||= firebase.database().ref('students_grade_5').once('value')
    .then(s => String(s.val() || '').split('\n').map(x => x.trim()).filter(Boolean)).catch(() => { besler = null; return []; });
  // Jeton puan/10. KAT5'teki oyunlarda çarpan ve oyun başı en çok 500 (kullanıcı 1 Ocak 2027: Yazılı Arenası ~1700 veriyordu,
  // bu üçü 16-65 veriyordu; tipik oyun ~200 olsun). Yazılı Zirvesi kumbaraya kendi yazar (jetonHesap). Kumbara kaydı sabit: yalnız yeni oyunlar.
  const KAT5 = {arena: 1, cumhuriyet: 12, kutup: 10, zeka: 3};
  window.jetonYatir = async (ad, puan, oyun) => {
    try {
      const k = KAT5[oyun], miktar = k ? Math.min(500, Math.round(puan * k / 10)) : Math.round(puan / 10);
      if (!(miktar > 0)) return;
      const {adNormal} = await J, name = (await besListe()).find(x => adNormal(x) === adNormal(ad));
      if (!name) return;
      const ref = firebase.database().ref('scores_4islem1kelime_kumbara'), kayit = {name, ts: Date.now(), islem: 'yatir', miktar, oyun};
      if (cikiyor) return void fetch(ref + '.json', {method: 'POST', body: JSON.stringify(kayit), keepalive: true});   // sayfa kapanırken push yetişmez
      await ref.push(kayit);
      yaz(miktar, '4 İşlem 1 Kelime’de kantinde, dolabında ve bahçede harcayabilirsin', name);
      const d = document.getElementById('jetonBilgi');
      setTimeout(() => d.remove(), 8000);   // yeni oyunun üstünde kalmasın
    } catch (e) { console.warn('Jeton yatırılamadı:', e); }
  };
  // Liste oyun başında gelsin: öğrenci biter bitmez çıkarsa da jeton yazılmış olur.
  if (document.currentScript.dataset.sinif === '5') addEventListener('load', () => { if (firebase.apps.length) besListe(); });

  const push = R.prototype.push;
  R.prototype.push = function(deger, ...dahasi){
    const sonuc = push.call(this, deger, ...dahasi), ref = this;
    if (deger && typeof deger === 'object' && ref.parent && ref.parent.key === null)
      goster(ref, ref.key, deger, async j => {   // Perili Köşk gibi rekor türü: kişinin bu kayıttan önceki en iyisi
        let en = 0;
        (await ref.once('value')).forEach(c => { const v = c.val() || {};
          if (c.key !== sonuc.key && j.adNormal(j.kayitAd(v)) === j.adNormal(j.kayitAd(deger)) && j.kayitZaman(v) >= j.YIL_BAS) en = Math.max(en, j.kayitPuan(v) || 0); });
        return en;
      });
    return sonuc;
  };

  // Zeka Arenası: zeka_skor_grade_6/<mod>/<öğrenci> rekoru transaction ile yazılır; önceki rekor son denemedeki değerdir.
  const transaction = R.prototype.transaction;
  R.prototype.transaction = function(fn, ...dahasi){
    const mod = this.parent, kok = mod && mod.parent;
    if (!kok || kok.key !== 'zeka_skor_grade_6' || !kok.parent || kok.parent.key !== null) return transaction.call(this, fn, ...dahasi);
    let onceki = null;
    const sonuc = transaction.call(this, cur => { onceki = cur; return fn(cur); }, ...dahasi);
    sonuc.then(r => { if (r && r.committed) goster(this, kok.key, r.snapshot.val(), onceki); }, () => {});
    return sonuc;
  };

  // Düelloda iki oyuncunun kaydı art arda gelir: yazı ikisinin jetonunu birlikte gösterir (ad: kaydın sahibi).
  let kisiler = [], sonYaz = 0;
  const kisa = a => String(a || '').trim().split(/\s+/).slice(0, 2).join(' ').replace(/[<>&"`]/g, '');
  function yaz(n, alt = (n >= 300 ? 'Bir oyunda en fazla 300 jeton. ' : '') + 'Matematik Dünyası kantininde harcayabilirsin', ad = ''){
    if (n === null) return;
    let d = document.getElementById('jetonBilgi');
    if (!d || Date.now() - sonYaz > 15000) kisiler = [];
    sonYaz = Date.now(); kisiler = kisiler.filter(k => k.ad !== ad).concat({ad, n});
    if (!d) {
      d = document.createElement('div'); d.id = 'jetonBilgi'; d.setAttribute('role', 'status'); d.title = 'Kapatmak için dokun';
      d.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:2147483647;max-width:calc(100vw - 150px);' +
        'padding:10px 20px;border-radius:999px;background:linear-gradient(180deg,#fde68a,#f59e0b);color:#422006;border:3px solid #fff;' +
        'box-shadow:0 8px 24px rgba(0,0,0,.35);font:800 18px/1.25 system-ui,sans-serif;text-align:center;cursor:pointer;';
      d.onclick = () => d.remove();
      document.body.appendChild(d);
    }
    d.innerHTML = kisiler.length > 1
      ? `🪙 ${kisiler.map(k => `${kisa(k.ad)}: +${k.n}`).join(' · ')} jeton<div style="font-size:13px;font-weight:700;opacity:.85">${alt}</div>`
      : n > 0
      ? `🪙 +${n} jeton kazandın!<div style="font-size:13px;font-weight:700;opacity:.85">${alt}</div>`
      : '🪙 Rekorunu geçince jeton kazanırsın!';
    if (d.animate) d.animate([{opacity: 0, transform: 'translate(-50%,-24px) scale(.8)'}, {opacity: 1, transform: 'translate(-50%,0) scale(1)'}], {duration: 350, easing: 'ease-out'});
  }
})();
