// Bahçede kelime seçerek cümle kurma. bahce_online.js kullanır; ondan ÖNCE yüklenir.
// Çocuk kelime kartı seçer, sozOner o kelimeleri kullanan hazır cümleleri önerir. Cümle kalıpları ve kelime biçimleri önceden yazılıdır (yapay zekâyla hazırlandı, öğretmen okuyup değiştirebilir).
// Veritabanına yalnız sayı gider (sozKod), karşıdaki cümleyi kendi listesinden kurar (sozCoz): listede olmayan söz ne yazılabilir ne gösterilebilir.
// SOZ_NE, SOZ_ZAMAN ve SOZ_KALIP'ta sıra koda girer: yeni satır SONA eklenir, satır silinmez ve yer değiştirmez.

// Eylem biçimleri: -alım, soru eki, -maya, -mayı, -makta, -mak, -dığın
const SOZ_EYLEM = {
  oyna: ['oynayalım', 'mı', 'oynamaya', 'oynamayı', 'oynamakta', 'oynamak', 'oynadığın'], yap: ['yapalım', 'mı', 'yapmaya', 'yapmayı', 'yapmakta', 'yapmak', 'yaptığın'],
  kay: ['kayalım', 'mı', 'kaymaya', 'kaymayı', 'kaymakta', 'kaymak', 'kaydığın'], sallan: ['sallanalım', 'mı', 'sallanmaya', 'sallanmayı', 'sallanmakta', 'sallanmak', 'sallandığın'],
  bin: ['binelim', 'mi', 'binmeye', 'binmeyi', 'binmekte', 'binmek', 'bindiğin'], git: ['gidelim', 'mi', 'gitmeye', 'gitmeyi', 'gitmekte', 'gitmek', 'geldiğin'],
  susle: ['süsleyelim', 'mi', 'süslemeye', 'süslemeyi', 'süslemekte', 'süslemek', 'süslediğin'], izle: ['izleyelim', 'mi', 'izlemeye', 'izlemeyi', 'izlemekte', 'izlemek', 'izlediğin'],
  ara: ['arayalım', 'mı', 'aramaya', 'aramayı', 'aramakta', 'aramak', 'aradığın'], coz: ['çözelim', 'mi', 'çözmeye', 'çözmeyi', 'çözmekte', 'çözmek', 'çözdüğün']
};
// id, ikon, kart yazısı, cümledeki hâli, eylem, yer (-e), yer (-de)
const SOZ_NE = [
  ['kartopu', '❄️', 'kar topu', 'kar topu', 'oyna', 'kar topu alanına', 'kar topu alanında'],
  ['kardan', '⛄', 'kardan adam', 'kardan adam', 'yap', 'kardan adam alanına', 'kardan adam alanında'],
  ['futbol', '⚽', 'futbol', 'futbol', 'oyna', 'futbol sahasına', 'futbol sahasında'],
  ['basket', '🏀', 'basketbol', 'basketbol', 'oyna', 'basketbol sahasına', 'basketbol sahasında'],
  ['voleybol', '🏐', 'voleybol', 'voleybol', 'oyna', 'voleybol sahasına', 'voleybol sahasında'],
  ['paten', '⛸️', 'buz pateni', 'buz pateni', 'yap', 'buz pistine', 'buz pistinde'],
  ['kizak', '🛷', 'kızak', 'kızakla', 'kay', 'kızak tepesine', 'kızak tepesinde'],
  ['salincak', '🎠', 'salıncak', 'salıncakta', 'sallan', 'oyun parkına', 'oyun parkında'],
  ['kaydirak', '🛝', 'kaydırak', 'kaydıraktan', 'kay', 'oyun parkına', 'oyun parkında'],
  ['tahterevalli', '⚖️', 'tahterevalli', 'tahterevalliye', 'bin', 'oyun parkına', 'oyun parkında'],
  ['kantin', '🍪', 'kantin', 'kantine', 'git', 'kantine', 'kantinde'],
  ['cam', '🎄', 'çam ağacı', 'çam ağacını', 'susle', 'çam ağacının yanına', 'çam ağacının yanında'],
  ['fisek', '🎆', 'havai fişek', 'havai fişekleri', 'izle', 'meydana', 'meydanda'],
  ['hazine', '🧰', 'kar hazinesi', 'kar hazinesini', 'ara', 'kar yığınlarının yanına', 'kar yığınlarının yanında'],
  ['soru', '🧮', 'matematik sorusu', 'matematik sorusu', 'coz', 'okulun önüne', 'okulun önünde']
];
const SOZ_ZAMAN = [['simdi', '⏰', 'şimdi'], ['birazdan', '⏳', 'birazdan'], ['yarin', '📅', 'yarın']];
const SOZ_KELIME = {
  'Kim?': [['ben', '🙋', 'ben'], ['sen', '👉', 'sen'], ['biz', '🤝', 'biz']],
  'Ne yapalım?': [['oyna', '🎮', 'oyna'], ['gel', '👋', 'gel'], ['bekle', '✋', 'bekle'], ['yardim', '🤲', 'yardım et'], ['ogret', '🎓', 'öğret'], ['yaris', '🏁', 'yarış'], ['bak', '👀', 'bak'], ['sor', '❓', 'soru sor']],
  'Neyi?': [...SOZ_NE.map(n => n.slice(0, 3)), ['giysi', '👕', 'kıyafet']],
  'Ne zaman?': SOZ_ZAMAN,
  'Nasıl?': [['mutlu', '😊', 'mutlu'], ['harika', '🌟', 'harika'], ['sev', '❤️', 'seviyorum'], ['heyecan', '🤩', 'heyecanlı'], ['komik', '😂', 'komik'], ['hizli', '⚡', 'hızlı'], ['yorgun', '😴', 'yorgun'], ['usu', '🥶', 'üşüdüm'], ['tesekkur', '🙏', 'teşekkür'], ['ozur', '😔', 'özür'], ['kutla', '🎉', 'tebrik'], ['hosca', '🌙', 'görüşürüz']]
};
// [kalıp, kelimeler]. {z}: zaman (seçilmediyse düşer), {Z}: birazdan ya da yarın şart, {ne}: kelime + eylemin biçimi (alım, soru, maya, mayı, makta, mak, dığın), {yere} {yerde}. 'beceri': öğrenilen bir şey ister (kantine gitmek öğretilmez)
const SOZ_KALIP = [
  ['{z}{ne:alım}!', 'biz oyna'], ['{z}{ne:soru}?', 'biz oyna sor'], ['{z}{ne:maya} gel!', 'sen gel'], ['{z}{yere} gelir misin?', 'sen gel sor'],
  ['{z}{ne:mak} ister misin?', 'sen oyna sor'], ['{ne:mayı} çok seviyorum!', 'ben sev'], ['{ne:makta} çok iyisin!', 'sen harika', 'beceri'], ['Bana {ne:mayı} öğretir misin?', 'ben ogret sor', 'beceri'],
  ['İstersen sana {ne:mayı} öğretirim.', 'sen ogret', 'beceri'], ['Haydi yarışalım, {yere} ilk varan kazansın!', 'biz yaris hizli'], ['{z}beni {yerde} bekler misin?', 'ben bekle sor'], ['Seni {yerde} bekliyorum!', 'sen bekle'],
  ['{Z}seni {yerde} bekleyeceğim!', 'sen bekle'], ['{ne:mak} için bana yardım eder misin?', 'ben yardim sor'], ['{ne:mak} için yardım ister misin?', 'sen yardim sor'], ['Seninle {ne:mak} çok güzeldi!', 'biz mutlu'],
  ['{z}{ne:mak} için sabırsızlanıyorum!', 'ben heyecan'], ['Benimle {ne:dığın} için teşekkürler!', 'sen tesekkur'], ['{z}{yere} gidip bakalım mı?', 'biz bak sor'], ['Biraz yoruldum, sonra {ne:alım}!', 'ben yorgun'],
  ['{ne:mak} çok eğlenceli!', 'komik'], ['Harika görünüyorsun!', 'sen harika'], ['Kıyafetin çok güzel olmuş!', 'sen giysi harika'], ['Bu kıyafeti nereden aldın?', 'sen giysi sor'],
  ['Kıyafetine bayıldım!', 'ben giysi sev'], ['Yardımın için çok teşekkür ederim!', 'ben tesekkur yardim'], ['Çok naziksin, teşekkür ederim!', 'sen tesekkur'], ['Özür dilerim, istemeden oldu.', 'ben ozur'],
  ['Barışalım mı? Seninle arkadaş olmak çok güzel.', 'biz ozur sor'], ['Tebrikler, çok iyi oynadın!', 'sen kutla oyna'], ['Başardın, tebrik ederim!', 'sen kutla'], ['Başardık, hepimize tebrikler!', 'biz kutla'],
  ['Bugün çok mutluyum!', 'ben mutlu'], ['Seni gördüğüme çok sevindim!', 'sen mutlu'], ['Bugün nasılsın, keyfin yerinde mi?', 'sen mutlu sor'], ['Çok heyecanlıyım!', 'ben heyecan'],
  ['Biraz yoruldum, dinlenip geleceğim.', 'ben yorgun'], ['Yoruldun mu? Biraz dinlenelim.', 'sen yorgun sor'], ['{z}yanıma gelir misin?', 'sen gel sor'], ['{z}yanına geliyorum!', 'ben gel'],
  ['{z}birlikte oynayalım!', 'biz oyna'], ['{z}birlikte oynayalım mı?', 'biz oyna sor'], ['Ben de oyuna katılabilir miyim?', 'ben oyna sor'], ['Sen de oyunumuza katıl!', 'sen oyna'],
  ['Beni bekle, hemen geliyorum!', 'ben bekle'], ['{z}bana yardım eder misin?', 'ben yardim sor'], ['Yardıma ihtiyacın var mı?', 'sen yardim sor'], ['Haydi, birbirimize yardım edelim!', 'biz yardim'],
  ['{z}yarışalım mı?', 'biz yaris sor'], ['Çok hızlısın, sana yetişemiyorum!', 'sen hizli'], ['Çok komiksin, beni güldürdün!', 'sen komik'], ['Birlikte çok gülüyoruz!', 'biz komik'],
  ['Biz harika bir takımız!', 'biz harika'], ['Üşüdüm, biraz koşup ısınalım!', 'ben usu'], ['Üşüdün mü? Atkını takmayı unutma!', 'sen usu sor'], ['{Z}görüşürüz!', 'hosca'],
  ['Gitmem gerekiyor, görüşürüz!', 'ben hosca'], ['Bana nasıl yapıldığını gösterir misin?', 'ben ogret sor'], ['Şuraya bak, çok güzel!', 'sen bak'], ['Bana bak, ne yaptığımı göstereyim!', 'ben bak'],
  ['Seninle arkadaş olmayı çok seviyorum!', 'sen sev'], ['Bizim sınıfı çok seviyorum!', 'biz sev'], ['Hazır mısın, {z}başlıyoruz!', 'biz heyecan'], ['Matematikte çok iyisin!', 'sen harika']
];
const SOZ_BECERI = new Set(['kartopu', 'kardan', 'futbol', 'basket', 'voleybol', 'paten', 'kizak', 'cam', 'hazine', 'soru']), SOZ_BAS = 100, SOZ_BICIM = ['alım', 'soru', 'maya', 'mayı', 'makta', 'mak', 'dığın'];

// t: kalıp sırası, n: SOZ_NE sırası (yoksa -1), z: SOZ_ZAMAN sırası (yoksa -1). Kalıbın gereği eksikse null.
function sozKur(t, n, z){
  const k = SOZ_KALIP[t]; if (!k) return null; const neVar = /\{(ne:|yere|yerde)/.test(k[0]), zVar = /\{z\}/i.test(k[0]);
  if (neVar !== !!SOZ_NE[n] || (!zVar && z >= 0) || (/\{Z\}/.test(k[0]) && !(z > 0)) || (k[2] && !SOZ_BECERI.has(SOZ_NE[n][0]))) return null;
  const N = SOZ_NE[n], E = N && SOZ_EYLEM[N[4]];
  const y = k[0].replace(/\{z\}/i, SOZ_ZAMAN[z] ? SOZ_ZAMAN[z][2] + ' ' : '').replace('{yere}', N && N[5]).replace('{yerde}', N && N[6])
    .replace(/\{ne:(\S+?)\}/, (_, b) => N[3] + ' ' + (b === 'soru' ? E[0] + ' ' + E[1] : E[b === 'alım' ? 0 : SOZ_BICIM.indexOf(b)]));
  return y.charAt(0).toLocaleUpperCase('tr') + y.slice(1);
}
const sozKod = (t, n, z) => SOZ_BAS + t * 100 + (n + 1) * 4 + (z + 1);
// Gelen sayıdan cümle; tanınmayan sayı boş döner (hiçbir şey gösterilmez)
function sozCoz(kod){
  if (!Number.isInteger(kod) || kod < SOZ_BAS) return ''; const k = kod - SOZ_BAS, a = k % 100;
  return sozKur(Math.floor(k / 100), Math.floor(a / 4) - 1, a % 4 - 1) || '';
}
// Seçilen kelimelere en çok uyan cümleler: [{kod, yazi}]. sayfa: "başka cümle" sırası
function sozOner(secili, sayfa = 0, adet = 4){
  const s = new Set(secili), hafif = e => /^(ben|sen|biz|sor)$/.test(e), asil = secili.some(e => !hafif(e)), n = SOZ_NE.findIndex(x => s.has(x[0])), z = SOZ_ZAMAN.findIndex(x => s.has(x[0])), l = [];
  SOZ_KALIP.forEach(([kalip, kel], t) => {
    const neVar = /\{(ne:|yere|yerde)/.test(kalip), zVar = /\{z\}/i.test(kalip), etiket = kel.split(' '), N = neVar ? n : -1, Z = zVar ? z : -1, yazi = sozKur(t, N, Z); if (!yazi) return;
    if (asil && N < 0 && Z < 0 && !etiket.some(e => !hafif(e) && s.has(e))) return;   // yalnız "sen" uydu diye ilgisiz cümle gelmesin
    const uyan = etiket.reduce((a, e) => a + (s.has(e) ? hafif(e) ? .5 : 1 : 0), 0) + (N >= 0 ? 1.5 : 0) + (Z >= 0 ? 1 : 0); if (uyan) l.push({kod: sozKod(t, N, Z), yazi, puan: uyan - etiket.filter(e => !s.has(e)).length * .2});
  });
  l.sort((a, b) => b.puan - a.puan || a.kod - b.kod); const say = Math.max(1, Math.ceil(l.length / adet)), i = sayfa % say * adet; return l.slice(i, i + adet);
}
