// 6. sınıf oyunlarında oyun bitince "+N jeton kazandın" yazısı (Matematik Dünyası jetonu).
// Oyunun firebase-database betiğinden SONRA yüklenir. Firebase'in push/transaction'ını sarar: jeton.js OYUNLAR'daki
// bir düğüme puan yazılınca o kaydın jetonunu hesaplar, ekranın üst ortasında gösterir (dokununca kapanır).
// jeton.js ayrı kapsamda çalışır: oyunun kendi adNormal/OYUNLAR gibi adlarıyla çakışmasın.
(() => {
  const R = window.firebase && firebase.database && firebase.database.Reference;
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
      yaz(j.oyunJetonu(dugum, j.kayitPuan(kayit), typeof onceki === 'function' ? await onceki(j) : (onceki && j.kayitPuan(onceki)) || 0));
    } catch (e) {}
  }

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

  function yaz(n){
    if (n === null) return;
    let d = document.getElementById('jetonBilgi');
    if (!d) {
      d = document.createElement('div'); d.id = 'jetonBilgi'; d.setAttribute('role', 'status'); d.title = 'Kapatmak için dokun';
      d.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:2147483647;max-width:calc(100vw - 150px);' +
        'padding:10px 20px;border-radius:999px;background:linear-gradient(180deg,#fde68a,#f59e0b);color:#422006;border:3px solid #fff;' +
        'box-shadow:0 8px 24px rgba(0,0,0,.35);font:800 18px/1.25 system-ui,sans-serif;text-align:center;cursor:pointer;';
      d.onclick = () => d.remove();
      document.body.appendChild(d);
    }
    d.innerHTML = n > 0
      ? `🪙 +${n} jeton kazandın!<div style="font-size:13px;font-weight:700;opacity:.85">${n >= 300 ? 'Bir oyunda en fazla 300 jeton. ' : ''}Matematik Dünyası kantininde harcayabilirsin</div>`
      : '🪙 Rekorunu geçince jeton kazanırsın!';
    if (d.animate) d.animate([{opacity: 0, transform: 'translate(-50%,-24px) scale(.8)'}, {opacity: 1, transform: 'translate(-50%,0) scale(1)'}], {duration: 350, easing: 'ease-out'});
  }
})();
