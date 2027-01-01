// Düello oyuncu seçici (Ondalık Rallisi ve Kesir Ninjası'ndaki gibi; kullanıcı 1 Ocak 2027'de bütün düellolara istedi):
// şube düğmeleri, iki renkli yuva ve şubenin öğrenci adları. İki öğrenci kendi adını seçer; oyun bitince oyun
// ikisinin puanını da kendi adıyla kaydeder, böylece ikisi de jeton kazanır ve puanları haftalık yapıya sayılır.
// Kullanım: const sec = duelloSecici(kutu, 6, ['🔴', '🔵']);  sec.adlar() -> [1. yuva, 2. yuva] ya da null (kutuda uyarı çıkar).
// Adlar students_grade_<sinif>_siniflar'dan ({"6-A": "ad\nad"}), "TÜMÜ" students_grade_<sinif>'ten gelir.
// Sayfada Firebase kuruluysa onunla, değilse adresle okunur; hiçbir şey yazmaz.
const duelloKisa = ad => String(ad || '').trim().split(/\s+/).slice(0, 2).join(' ');
function duelloSecici(kutu, sinif, renk = ['🔴', '🔵']){
  if (!document.getElementById('dsStil')) {
    const st = document.createElement('style'); st.id = 'dsStil';
    st.textContent = '.ds{width:100%;text-align:left;font-family:inherit}.ds-bar{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px}' +
      '.ds button{font:inherit;font-weight:800;cursor:pointer;color:inherit;border-radius:10px;border:2px solid rgba(127,127,127,.35);background:rgba(127,127,127,.12)}' +
      '.ds-bar button{padding:4px 10px;font-size:13px}.ds-bar button.secili{border-color:#f59e0b;background:rgba(245,158,11,.25)}' +
      '.ds-yuva{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px}.ds-yuva button{padding:7px 9px;font-size:13px;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '.ds-yuva .k{border-color:rgba(239,68,68,.7)}.ds-yuva .m{border-color:rgba(59,130,246,.7)}.ds-yuva .aktif{box-shadow:0 0 0 3px rgba(245,158,11,.55)}' +
      '.ds-adlar{display:flex;flex-wrap:wrap;gap:5px;max-height:120px;overflow-y:auto;padding:2px}.ds-adlar button{padding:4px 9px;font-size:12.5px}' +
      '.ds-adlar .k{background:#ef4444;border-color:#ef4444;color:#fff}.ds-adlar .m{background:#3b82f6;border-color:#3b82f6;color:#fff}' +
      '.ds-hata{color:#ef4444;font-weight:800;font-size:13px;min-height:16px;margin-top:4px}.ds-bos{opacity:.7;font-size:13px;padding:4px}';
    document.head.appendChild(st);
  }
  const sinifi = e => e === '🔵' ? 'm' : 'k', dugme = (yazi, cls) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = yazi; if (cls) b.className = cls; return b; };
  let subeler = {}, hepsi = [], aktif = '', slot = 0, yuklendi = false;
  const secim = ['', ''];
  kutu.classList.add('ds'); kutu.innerHTML = '<div class="ds-bar"></div><div class="ds-yuva"></div><div class="ds-adlar"><span class="ds-bos">Şubeler yükleniyor…</span></div><div class="ds-hata"></div>';
  const [bar, yuva, adlar, hata] = kutu.children, yuvalar = [0, 1].map(i => yuva.appendChild(dugme('', sinifi(renk[i]))));
  yuvalar.forEach((b, i) => b.onclick = () => { secim[i] = ''; slot = i; ciz(); });
  function ciz(){
    yuvalar.forEach((b, i) => { b.textContent = `${renk[i]} ${secim[i] ? duelloKisa(secim[i]) : (i + 1) + '. oyuncu seç…'}`; b.classList.toggle('aktif', slot === i); });
    if (!yuklendi) return;
    bar.replaceChildren(...[...Object.keys(subeler), 'TÜMÜ'].map(s => { const b = dugme(s, s === aktif ? 'secili' : ''); b.onclick = () => { aktif = s; ciz(); }; return b; }));
    const l = aktif === 'TÜMÜ' ? hepsi : subeler[aktif] || hepsi;
    adlar.replaceChildren(...(l.length ? l.map(ad => {
      const i = secim.indexOf(ad), b = dugme(ad, i < 0 ? '' : sinifi(renk[i]));
      b.onclick = () => { if (i >= 0) { secim[i] = ''; slot = i; } else { secim[slot] = ad; if (!secim[1 - slot]) slot = 1 - slot; } hata.textContent = ''; ciz(); };
      return b;
    }) : [Object.assign(document.createElement('span'), {className: 'ds-bos', textContent: 'Öğrenci listesi boş.'})]));
  }
  const oku = yol => window.firebase && firebase.apps && firebase.apps.length ? firebase.database().ref(yol).once('value').then(s => s.val())
    : fetch(`https://zihindencarpma-default-rtdb.firebaseio.com/${yol}.json`).then(r => r.json());
  const satir = v => String(v || '').split('\n').map(x => x.trim()).filter(Boolean);
  Promise.all([oku(`students_grade_${sinif}_siniflar`).catch(() => null), oku(`students_grade_${sinif}`)]).then(([s, l]) => {
    Object.entries(s || {}).sort(([a], [b]) => a.localeCompare(b, 'tr-TR')).forEach(([c, v]) => { if (satir(v).length) subeler[c] = satir(v); });
    hepsi = satir(l); if (!hepsi.length) hepsi = Object.values(subeler).flat();
    aktif = Object.keys(subeler)[0] || 'TÜMÜ'; yuklendi = true; ciz();
  }).catch(() => { adlar.innerHTML = '<span class="ds-bos">Öğrenci listesi yüklenemedi.</span>'; });
  ciz();
  return {adlar: () => secim[0] && secim[1] ? secim.slice() : (hata.textContent = 'Şubeden 2 oyuncu seç!', null)};
}
