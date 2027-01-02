// node --test ortak/okul_ici.test.js  — Hakan Öğretmen ve Kenan Abi'nin konuşmaları: her durağa ulaşılır, her yol biter, izinsiz telefon ve çıkış yok; içerideki yerin çevrimiçi yazılışı.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = vm.createContext({console});
vm.runInContext(fs.readFileSync(path.join(__dirname, 'okul_ici.js'), 'utf8'), ctx);
const {kisi, K, yaz, oku, KURAL, ADIM, UYARI, DOSYA, SOZLU, kuralAd} = vm.runInContext('({kisi: OI_KISI, K: OI_KAGIT, yaz: oiYerYaz, oku: oiYerOku, KURAL: OI_KURAL, ADIM: OI_ADIM, UYARI: OI_UYARI, DOSYA: OI_DOSYA, SOZLU: OI_SOZLU, kuralAd: oiKuralAd})', ctx);
const H = kisi.hakan.soz, G = kisi.kenan.soz, son = vm.runInContext("(ad, once) => { oi.once = once; const d = HAKAN_SOZ[ad]; return oiFormlu(d) ? 'form' : oiSozlu(d) ? 'sözlü' : d.adim === 7 ? 'kurul' : 'temiz'; }", ctx);
// Bir duraktan çıkan bütün yolların sonu: 'form' (öğretmeni formla gönderdi), 'sözlü', 'kurul', 'temiz'
const sonlar = ad => { const l = new Map(), gez = (a, once) => { const d = H[a]; once = once || d.once || ''; if (d.cevap) d.cevap.forEach(c => gez(c[1], once)); else l.set(a, son(a, once)); }; gez(ad, ''); return l; };

// Dizi olan sözün her biri, {ad} yerine uzun bir ad konarak denenir
const sozler = d => [].concat(d.soz).map(s => s.replace('{ad}', 'Abdurrahman'));
for (const {ad: kim, soz: S, acilis, gorev = {}, tekrar = {}} of Object.values(kisi)) test(`${kim}: hedefler var, her durağa ulaşılır, döngü yok, her yol en çok 7 adımda biter`, () => {
  const gorulen = new Set(); let yol = 0;
  const gez = (ad, iz) => {
    const d = S[ad]; assert.ok(d, `olmayan durak: ${iz.at(-1)} -> ${ad}`); assert.ok(!iz.includes(ad), 'döngü: ' + [...iz, ad].join(' > ')); assert.ok(iz.length < 7, 'çok uzun: ' + iz.join(' > ')); gorulen.add(ad);
    if (d.cevap) { assert.ok(!d.kagit && !d.veda, ad + ': kâğıt yalnız son durakta'); d.cevap.forEach(([, git]) => gez(git, [...iz, ad])); } else yol++;
  };
  [...acilis, ...new Set([...Object.values(gorev), ...Object.values(tekrar)])].forEach(a => gez(a, []));
  assert.deepStrictEqual(Object.keys(S).filter(k => !gorulen.has(k)), [], 'ulaşılmayan durak'); assert.ok(yol >= 40, 'yol sayısı ' + yol);
});
test('konuşma: sözler kısa, cevaplar farklı, kâğıt türleri var, MEB sözleri yok', () => {
  for (const [ad, d] of [...Object.entries(H), ...Object.entries(G)]) {
    sozler(d).forEach(s => assert.ok(s.length <= 150 && !s.includes('{'), `${ad}: uzun söz (${s.length}): ${s}`)); assert.strictEqual(new Set(sozler(d)).size, sozler(d).length, ad);
    if (d.cevap) { const l = d.cevap.map(c => c[0]); assert.ok(l.length <= 6 && new Set(l).size === l.length, ad); l.forEach(y => assert.ok(y.length <= 45, `${ad}: uzun cevap: ${y}`)); }
    if (d.kagit) { assert.ok(K[d.kagit[0]], ad + ': kâğıt türü'); assert.ok(d.kagit[1].length <= 60, ad + ': kâğıt yazısı uzun'); if (d.kagit[0] === 'revir') assert.ok(d.not, ad + ': revir uyarısı'); }
    assert.ok(!/yılbaşı|noel/i.test(JSON.stringify(d)), ad);
  }
  for (const t of Object.keys(K)) assert.ok(Object.values(H).some(d => t === 'uyari' ? d.form : d.kagit && d.kagit[0] === t), 'verilmeyen kâğıt: ' + t);
});
test('kâğıt uzatılmaz: yalnız birine gösterilen izinler verilir; uyarı formunu öğretmen yazar, yalnız ders, ödev, geç kalma ve telefon için', () => {
  for (const [ad, d] of Object.entries(H)) {
    if (d.kagit) assert.ok(['gec', 'revir', 'yemek', 'ara', 'cikis'].includes(d.kagit[0]) && !d.form, ad + ': öğrenciye verilen kâğıt');
    if (d.form) { assert.ok(['ders', 'odev', 'gec', 'telefon'].includes(d.kural) || ad.startsWith('ders_') && d.kural === 'saygi', ad + ': bu konuda form yazılmaz'); assert.ok(d.form.length <= 60 && (d.cevap || d.veda), ad); }
    for (const s of sozler(d)) { if (d.form && !d.cevap) assert.ok(s.length + DOSYA.length + 52 <= 205, ad + ': eklerle uzun'); if (d.adim === 1 || d.form && !d.cevap) assert.ok(s.length + Math.max(...SOZLU.map(o => o.length)) + 1 <= 205 && !/sözlü uyarı olsun/.test(s), ad + ': sözlü uyarı cümlesini motor ekler'); }
    if (d.once) assert.strictEqual(d.once, 'form', ad); if (d.iz) assert.ok(!d.cevap && !d.kagit && kisi.hakan.tekrar[d.iz], ad);
    assert.ok(!/uyarı kâğıd|tebrik kâğıd|hatırlatma kâğıd/i.test(JSON.stringify(d)), ad + ': kalkan kâğıt');
  }
});
test('formla gelenin formu dosyaya girer, formsuz gelen hep sözlü uyarıda kalır; çocuk söze "uyarı formuyla gönderdi" diye başlayabilir', () => {
  for (const a of ['formla', 'acilis_form', 'ders_yine']) { const l = [...sonlar(a).values()]; assert.ok(H[a].once === 'form' && l.includes('form') && l.every(x => x === 'form' || x === 'temiz'), a); }
  for (const a of ['ders_form', 'gec_form', 'odev_form', 'telefon_form']) assert.ok(H[a].form && H.formla.cevap.some(c => c[1] === a), a + ': formda yazan');
  for (const a of ['ders', 'gec_yine', 'odev', 'uyari', 'uyari_telefon', 'ders_pay', 'ders_inkar', 'kavga']) assert.ok(![...sonlar(a).values()].includes('form'), a + ': formsuz gelene form yazılmaz');
  for (const a of ['ders', 'gec_yine', 'uyari_telefon']) assert.ok([...sonlar(a)].every(([d, x]) => x === 'sözlü' || d === 'din_temiz'), a);
  for (const [ad, d] of Object.entries(H)) if (d.cevap) for (const [yazi, git] of d.cevap) if (/uyarı formu/i.test(yazi)) assert.ok(H[git].once === 'form' || d.once === 'form', ad + ': ' + yazi);
  for (const a of kisi.hakan.acilis) assert.ok(H[a].cevap.some(c => c[1] === 'formla'), a + ': formla geldiğini söyleyemiyor');
  assert.match(SOZLU.join(), /bir sonraki adım uyarı formu/); assert.ok(H.kavga_itis.adim === 1 && H.kavga.cevap.some(c => c[1] === 'kavga_itis'), 'itiş kakış sözlü uyarı');
});
test('dersin huzurunu bozan: yeniden gelince de söylenir, önce uyarıcı konuşma, aklanan dışında her yol uyarıya bağlanır', () => {
  for (const a of Object.values(kisi.hakan.tekrar)) assert.ok(H[a].cevap.some(c => c[1] === 'ders' && /dersin huzurunu bozdum/i.test(c[0]) || c[1] === 'ders_yine'), a + ': söylenemiyor');
  for (const [ad, d] of Object.entries(H)) for (const [yazi, git] of d.cevap || []) if (git === 'ders') assert.match(yazi, /dersin huzurunu bozdum/i, ad);   // ders_celiski bu sözü hatırlatır
  const gez = (ad, adim) => { const d = H[ad]; if (d.cevap) return d.cevap.forEach(c => gez(c[1], adim + 1)); assert.ok(adim >= 2, ad + ': uyarı konuşması yok'); if (ad !== 'din_temiz') assert.ok(d.form, ad); assert.ok(d.veda, ad); };
  gez('ders', 0);
});
test('yeniden gelen son konuşmaya göre karşılanır: her kâğıdın, öğüdün ve tebriğin karşılaması var, aile arandı mı sorusu izne bakar', () => {
  assert.deepStrictEqual(Object.keys(kisi.hakan.tekrar), [...Object.keys(K), 'soz', 'tebrik']); assert.deepStrictEqual(Array.from(H.tekrar_ara.cevap.slice(0, 2), c => c[2]), ['!ara', 'ara']); assert.strictEqual(H.tekrar_kal.kullan, 'cikis');
});
test('"ben yapmadım" diyene hemen inanılmaz: aklanan en az üç soruya cevap verir, ötekilere uyarı; ikisi de var', () => {
  for (const bas of ['uyari_degil', 'ders_inkar', 'ders_celiski']) {
    let temiz = 0, uyari = 0; const gez = (ad, soru) => { const d = H[ad]; if (d.cevap) return d.cevap.forEach(c => gez(c[1], soru + 1)); if (d.form || d.adim === 1) uyari++; else { assert.ok(soru >= 3, ad + ': çabuk inandı'); temiz++; } };
    gez(bas, 0); assert.ok(temiz && uyari > temiz, bas);
  }
  for (const [ad, d] of Object.entries(H)) for (const [yazi, git] of d.cevap || []) if (/bir şey yapmadım|^Ben yapmadım/.test(yazi)) assert.ok(['uyari_degil', 'ders_inkar', 'ders_celiski'].includes(git), ad + ': ' + yazi);
});
test('Kenan Abi: izin kâğıdı olmadan telefon da çıkış da yok, kâğıtla var; kâğıdı yalnız Hakan Öğretmen verir', () => {
  const gor = izin => { const l = new Set(), gez = ad => { if (l.has(ad)) return; l.add(ad); const c = (G[ad].cevap || []).filter(([, , k]) => !k || (k[0] === '!' ? !izin.includes(k.slice(1)) : izin.includes(k))); assert.ok(!G[ad].cevap || c.length, ad + ': cevapsız kaldı'); c.forEach(x => gez(x[1])); }; kisi.kenan.acilis.forEach(gez); return [...l].map(a => G[a]); };
  const tel = l => l.some(d => d.tel || d.kullan === 'ara'), cik = l => l.some(d => d.is === 'cik');
  assert.deepStrictEqual([[], ['ara'], ['cikis'], ['ara', 'cikis']].map(i => [tel(gor(i)), cik(gor(i))]), [[false, false], [true, false], [false, true], [true, true]]);
  for (const [ad, d] of Object.entries(G)) { assert.ok(!d.kagit, ad); if (d.sira) assert.ok(kisi.hakan.acilis.includes(d.sira), ad); if (d.is) assert.ok(!d.cevap && ['anahtar', 'cik'].includes(d.is), ad); if (d.goster || d.kullan) assert.ok(['ara', 'cikis'].includes(d.goster || d.kullan), ad); }
  assert.ok(G.k_iade_son.iade && G.k_iade.cevap.every(c => G[c[1]].iade), 'anahtar geri verilir');
  assert.ok(['ara', 'cikis'].every(t => Object.values(H).some(d => d.kagit && d.kagit[0] === t)));
});
test('okul kuralları: her uyarının kuralı var, her kural menüden sorulur, sözler kısa', () => {
  for (const [ad, d] of Object.entries(H)) {
    const k = kuralAd(d); if (d.form || d.kagit && d.kagit[0] === 'gec') assert.ok(k, ad + ': kuralı yok'); if (!k) { assert.ok(!d.adim, ad); continue; }
    assert.ok(KURAL[k], ad + ': olmayan kural ' + k); assert.ok(!d.cevap || d.form || d.adim === 1, ad + ': kural yalnız son durakta'); if (d.kagit || d.form) assert.ok(KURAL[k].kisa, ad + ': kâğıda yazılacak kısa kural yok'); assert.ok(d.adim === undefined || ADIM[d.adim - 1], ad + ': adım');
  }
  for (const [k, {kisa = '', kural, sonuc}] of Object.entries(KURAL)) { assert.ok(kisa.length <= 60, k + ': kısa kural uzun'); for (const s of [kural, sonuc]) assert.ok(s.length <= 150, `${k}: uzun söz (${s.length}): ${s}`); assert.ok([...H.kural.cevap, ...H.kural2.cevap].some(c => c[1] === 'kural_' + k), k + ': menüde yok'); }
  UYARI.forEach(([, s, gezi]) => { assert.ok(s.length <= 150, s); assert.ok(gezi.length <= 50, gezi); });
});
test('okul kuralları ODAK belgeleriyle aynı: 7 adım, 2. uyarıda veli görüşmesi, 3. uyarıda müdür yardımcısı, kopya kurula, telefon kutuya', () => {
  assert.strictEqual(ADIM.length, 7); assert.deepStrictEqual(Array.from(UYARI, u => u[0]), [2, 5, 6, 7]);
  assert.match(KURAL.telefon.kural, /kutuya/); assert.match(KURAL.telefon.sonuc, /veli/); assert.match(KURAL.sinav.kural, /5 dakika/); assert.match(KURAL.teneffus.kural, /3 dakika/); assert.match(KURAL.odev.sonuc, /ikincide sözlü, üçüncüde yazılı/);
  for (const a of ['kopya_cektim', 'kopya_verdim']) assert.ok(H[a].adim === 7 && !H[a].form, a);
  for (const u of UYARI.slice(0, 3)) assert.match(u[2], /düzey gezisi/);   // 3 uyarı alan düzey gezisine katılamaz; uyarıyı verirken söyler (kullanıcı istedi)
  for (const a of ['cam_kar', 'cam_carpma', 'sira_ad', 'cop_kal']) assert.ok(!H[a].form && !H[a].adim, a + ': ilk zararda telafi, uyarı formu değil');
  assert.ok(!H.odev_ilk.form && !H.odev_ilk.adim); assert.ok(H.odev_iki.adim === 1 && !H.odev_iki.form); assert.ok(H.odev_uc.form);
  for (const [ad, d] of Object.entries(H)) assert.ok(!/bahçede koş|telefonu?n?u? (okula girerken )?kapat/i.test(JSON.stringify(d)), ad + ': belgeyle çelişiyor');
});
test('içerideki yer: yazılıp okunur, bahçedeki yerle karışmaz, eski sayfada okulun kapısına düşer', () => {
  for (const [x, z] of [[0, -2], [-6, 2.6], [11.4, -10], [7.8, -7.15], [-5, -30]]) {
    const [a, b] = yaz(x, z), g = oku(a, b); assert.ok(g && Math.abs(g[0] - x) <= .051 && Math.abs(g[1] - z) <= .09, `${x},${z} -> ${g}`);
    const p = Math.round(a * 1e7) % 10000 / 9999 * 64 - 32, q = Math.round(b * 1e7) % 10000 / 9999 * 40; assert.ok(p > -9.1 && p < -7.4 && q < .9, `kapı dışında: ${p}, ${q}`);   // bahce3b.js oku3B
  }
  [[.5, .21], [.5, .15], [.42, .53], [.5003750, .2100275], [.4871234, .1501234]].forEach(([x, y]) => assert.strictEqual(oku(x, y), null));
});
