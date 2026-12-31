// Sayfanın kendi uyarı penceresi ve bildirimi: tarayıcının alert/prompt/confirm kutuları yerine.
// 4 İşlem 1 Kelime (5) ve Matematik Dünyası (6) kullanır. Sayfada .btn / .btn.ana düğme stili ve --altin rengi olmalı.
// pencere({ikon, baslik, metin, dugmeler, sifre, hata}) -> Promise. metin HTML'dir: içine giren adlar sayfada esc'lenmeli.
// sifre: true ise 4 rakam kutusu; ana düğme girilen 4 rakamı, diğerleri kendi deger'ini (yoksa null) döndürür.
// Enter ana düğmeye, Esc ilk ana olmayan düğmeye basar. bildir(metin, 'iyi'|'kotu'): 3 sn üstte görünen kısa yazı.
(() => {
  const stil = document.createElement('style');
  stil.textContent = `
.pen-arka{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:20px;background:rgba(5,10,30,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:solgun .2s ease}
@keyframes solgun{from{opacity:0}}
.pen{width:min(440px,100%);max-height:100%;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:12px;padding:28px 26px 24px;border-radius:28px;text-align:center;color:#f3f6ff;
  background:linear-gradient(180deg,#1d2b63,#121c45);border:1px solid rgba(255,255,255,.16);box-shadow:0 30px 80px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.12);animation:pencereAc .32s cubic-bezier(.2,1.3,.4,1)}
@keyframes pencereAc{from{opacity:0;transform:translateY(18px) scale(.92)}}
.pen.sallan{animation:sallan .4s}
@keyframes sallan{20%,60%{transform:translateX(-10px)}40%,80%{transform:translateX(10px)}}
.pen-ikon{display:grid;place-items:center;width:78px;height:78px;border-radius:50%;font-size:2.4rem;background:radial-gradient(circle at 35% 30%,#3b4f9e,#1b2760);box-shadow:0 0 0 6px rgba(255,201,77,.18),0 10px 24px rgba(0,0,0,.35)}
.pen h3{font-family:'Baloo 2',sans-serif;font-size:1.7rem;line-height:1.15;margin:0}
.pen p{color:#d3dcf7;font-size:1.08rem;line-height:1.5;font-weight:700;margin:0}
.pen p b{color:var(--altin)}
.pin{display:flex;gap:12px;margin:4px 0}
.pin input{width:58px;height:68px;border-radius:16px;border:2px solid rgba(255,255,255,.2);background:rgba(0,0,0,.3);color:#fff;text-align:center;font:800 2rem 'Baloo 2',sans-serif;outline:none;caret-color:var(--altin)}
.pin input:focus{border-color:var(--altin);box-shadow:0 0 0 4px rgba(255,201,77,.2)}
.pen-hata{min-height:1.3em;color:#ff9db0;font-weight:900}
.pen-dug{display:flex;gap:12px;width:100%;margin-top:6px}
.pen-dug .btn{flex:1}
.pen-dug:has(.genis){flex-wrap:wrap}.pen-dug .genis{flex:1 0 100%;order:1}   /* dugmeler {genis: true}: altta tam satır */
.pen-ikon>svg{width:100%;height:100%}
.pin-goster{font-family:'Baloo 2';font-size:1.6em;letter-spacing:6px}
.bildir{position:fixed;left:50%;top:22px;z-index:210;transform:translateX(-50%);display:flex;align-items:center;gap:12px;padding:14px 22px;border-radius:18px;font-weight:900;font-size:1.15rem;
  box-shadow:0 14px 36px rgba(0,0,0,.45);animation:bildirGel .35s cubic-bezier(.2,1.3,.4,1);pointer-events:none;max-width:calc(100% - 140px)}
.bildir.iyi{background:linear-gradient(180deg,#34d399,#059669);color:#fff}
.bildir.kotu{background:linear-gradient(180deg,#fb7185,#e11d48);color:#fff}
.bildir i{font-style:normal;font-size:1.5rem}
@keyframes bildirGel{from{opacity:0;transform:translate(-50%,-14px)}}
@media (max-width:767px){.pen-dug:has(.genis) .btn:not(.genis){flex-basis:40%}.pin input{width:52px;height:62px}.bildir{top:12px;font-size:1rem}}
@media (max-height:500px){.pen{padding:16px;gap:8px}.pen-ikon{width:54px;height:54px;font-size:1.7rem}.pen h3{font-size:1.3rem}.pen p{font-size:.95rem}}`;
  document.head.appendChild(stil);

  const esc = s => String(s).replace(/[&<>"'`]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'})[c]);

  window.pencere = ({ikon = '💬', baslik, metin = '', dugmeler = [{yazi: 'Tamam', tur: 'ana', deger: true}], sifre = false, hata = ''}) => new Promise(coz => {
    const arka = document.createElement('div');
    arka.className = 'pen-arka';
    arka.innerHTML = `<div class="pen${hata ? ' sallan' : ''}" role="dialog" aria-modal="true" aria-label="${esc(baslik)}">
      <div class="pen-ikon">${ikon}</div><h3>${esc(baslik)}</h3>${metin ? `<p>${metin}</p>` : ''}
      ${sifre ? `<div class="pin">${'<input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="off" aria-label="Rakam">'.repeat(4)}</div><div class="pen-hata">${esc(hata)}</div>` : ''}
      <div class="pen-dug">${dugmeler.map((d, i) => `<button class="btn ${d.tur === 'ana' ? 'ana' : ''}${d.genis ? ' genis' : ''}" data-i="${i}">${esc(d.yazi)}</button>`).join('')}</div></div>`;
    document.body.appendChild(arka);
    const kutular = [...arka.querySelectorAll('.pin input')], pen = arka.firstElementChild, hataEl = arka.querySelector('.pen-hata');
    const bitir = v => { arka.remove(); removeEventListener('keydown', tus, true); coz(v); };
    const ana = dugmeler.findIndex(d => d.tur === 'ana'), iptal = dugmeler.findIndex(d => d.tur !== 'ana');
    const sec = i => {
      const d = dugmeler[i];
      if (sifre && d.tur === 'ana') {
        const p = kutular.map(k => k.value).join('');
        if (!/^\d{4}$/.test(p)) { hataEl.textContent = '4 rakamın hepsini yaz.'; pen.classList.remove('sallan'); void pen.offsetWidth; pen.classList.add('sallan'); kutular.find(k => !k.value)?.focus(); return; }
        return bitir(p);
      }
      bitir(d.deger === undefined ? null : d.deger);
    };
    arka.querySelectorAll('.pen-dug button').forEach(b => b.onclick = () => sec(+b.dataset.i));
    kutular.forEach((k, i) => {
      k.addEventListener('input', () => {
        const r = k.value.replace(/\D/g, '');
        if (r.length > 1) { r.slice(0, 4 - i).split('').forEach((c, j) => kutular[i + j].value = c); kutular[Math.min(3, i + r.length - 1)].focus(); return; }   // yapıştırma
        k.value = r; if (r && i < 3) kutular[i + 1].focus();
        hataEl.textContent = '';
      });
      k.addEventListener('keydown', e => { if (e.key === 'Backspace' && !k.value && i > 0) { kutular[i - 1].value = ''; kutular[i - 1].focus(); e.preventDefault(); } });
    });
    function tus(e){
      if (e.key === 'Enter' && ana >= 0) { e.preventDefault(); sec(ana); }
      else if (e.key === 'Escape' && iptal >= 0) { e.preventDefault(); sec(iptal); }
    }
    addEventListener('keydown', tus, true);
    setTimeout(() => (kutular[0] || arka.querySelector('.btn.ana') || arka.querySelector('.btn'))?.focus(), 60);
  });

  // Bahçedeki ✓ ✕ kutuları (bahce.js bhSoru, Kardan Adam, Kenan Abi): Enter ✓, Esc ✕. Sohbette yazarken ve pencere açıkken karışmaz.
  addEventListener('keydown', e => {
    if ((e.key !== 'Enter' && e.key !== 'Escape') || e.repeat || document.querySelector('.pen-arka') || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.closest && e.target.closest('.bo-kutu,.bh-soru')) return;
    const k = [...document.querySelectorAll('.bh-soru:not(.gizli)')].filter(k => k.offsetParent).pop(); if (!k) return;
    e.preventDefault(); e.stopPropagation(); k.querySelector(e.key === 'Enter' ? '.evet' : '.hayir').click();
  }, true);

  let bildirSay = null;
  window.bildir = (metin, tur = 'iyi') => {
    document.querySelectorAll('.bildir').forEach(b => b.remove()); clearTimeout(bildirSay);
    const b = document.createElement('div');
    b.className = 'bildir ' + tur; b.innerHTML = `<i>${tur === 'iyi' ? '✓' : '!'}</i><span>${esc(metin)}</span>`;
    document.body.appendChild(b); bildirSay = setTimeout(() => b.remove(), 3000);
  };
})();
