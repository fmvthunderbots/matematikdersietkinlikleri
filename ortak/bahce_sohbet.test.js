// node --test ortak/  — bahçe sohbeti: yalnız listedeki kelimeler söylenir, kayıt iki yönde aynı cümleyi verir, öneriler ve ekler doğru.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = vm.createContext({}); vm.runInContext(fs.readFileSync(path.join(__dirname, 'bahce_sohbet.js'), 'utf8'), ctx);
const {SOHBET_LISTE, SOHBET_BAS, SOHBET, SOHBET_KOD, sohbetYaz, sohbetUygun, sohbetKod, sohbetCoz, sohbetOner, sohbetEk, SOHBET_SONRA} = vm.runInContext('({SOHBET_LISTE, SOHBET_BAS, SOHBET, SOHBET_KOD, sohbetYaz, sohbetUygun, sohbetKod, sohbetCoz, sohbetOner, sohbetEk, SOHBET_SONRA})', ctx);
const kod = s => s.split('|').map(k => { assert.ok(SOHBET_KOD.has(k), 'listede yok: ' + k); return SOHBET_KOD.get(k); });
const oneri = (s, h, n) => [...sohbetOner(s ? kod(s) : [], h, n).l].map(k => SOHBET.get(k).k);

test('liste: tekrar yok, grup 100ü aşmaz, bütün öneriler listede', () => {
  assert.strictEqual(SOHBET.size, SOHBET_KOD.size, [...SOHBET.values()].map(w => w.k).filter((k, i, a) => a.indexOf(k) !== i).join(', '));
  assert.ok(SOHBET.size > 600);
  SOHBET_LISTE.forEach(([g, l, sonra]) => { assert.ok(l.split('|').length <= 100, g); if (sonra) kod(sonra); });
  assert.ok(SOHBET_LISTE.length < 100);   // veritabanı kuralı: kelime sayısı en çok 4 basamak
  SOHBET.forEach(w => assert.ok(w.g === 'emoji' || SOHBET_LISTE.find(g => g[0] === w.g)[2], w.g));
  kod(SOHBET_BAS.join('|')); Object.entries(SOHBET_SONRA).forEach(([k, l]) => { kod(k); kod(l); });
  SOHBET.forEach(w => assert.match(w.k, w.g === 'emoji' ? /^\p{Extended_Pictographic}\uFE0F?$/u : /^[A-ZÇĞİÖŞÜa-zçğıöşüâ’ ]+$/, w.k));
});
test('kırıcı, dışlayan ya da kişisel bilgi soran kelime listede yok', () => {
  const YASAK = 'aptal salak gerizekalı mal inek öküz ayı eşek köpek domuz maymun it top am sik göt bok çirkin şişman kötü pis yavaş deli manyak kız erkek küçük kocaman değil yok hiç git sus defol nefret vur döv öl öldür yalnız sensiz istemiyorum sevmiyorum sevgili aşk öp telefon numara numaran adres adresin ev evin evine şifre şifren gizli sır instagram tiktok whatsapp yaş yaşında soyadın noel yılbaşı'.split(' ');
  const tek = new Set([...SOHBET.values()].filter(w => !/^(sorun yok|önemli değil|bir şey değil|hiçbir fikrim yok|(jetonum|şarjım|internetim|zamanım|vaktim|fikrim|acelem) yok|(hazır|emin|iyi) değilim)$/.test(w.k)).flatMap(w => w.k.toLocaleLowerCase('tr').split(' ')));
  assert.deepStrictEqual(YASAK.filter(k => tek.has(k)), []);
});
test('cümle: büyük harf, virgül ve son işaret kendiliğinden', () => {
  const y = s => sohbetYaz(kod(s));
  assert.strictEqual(y('bugün|kar|çok|güzel|hadi|dışarı|koşalım'), 'Bugün kar çok güzel, hadi dışarı koşalım!');
  assert.strictEqual(y('merhaba|nasılsın'), 'Merhaba, nasılsın?');
  assert.strictEqual(y('evet|ama|yorgunum'), 'Evet, ama yorgunum.');
  assert.strictEqual(oneri('', 'ok')[0], 'ok'); assert.strictEqual(oneri('salla', '')[0], 'gitsin'); assert.strictEqual(oneri('', 'sarj')[0], 'şarj');
  assert.strictEqual(y('ok'), 'Ok.'); assert.strictEqual(y('ok|geliyorum'), 'Ok, geliyorum.'); assert.strictEqual(y('şarjım bitti|görüşürüz'), 'Şarjım bitti görüşürüz!');
  assert.strictEqual(y('olur|mu'), 'Olur mu?');
  assert.strictEqual(y('ne|güzel'), 'Ne güzel!');
  assert.strictEqual(y('iki|jeton|aldım'), 'İki jeton aldım.');
  assert.strictEqual(y('ben|de|geliyorum'), 'Ben de geliyorum.');
  assert.strictEqual(sohbetYaz(kod('ben'), false), 'Ben');
});
test('kral, kraliçe, dost, kanka, gençler, Kore kalbi: yazınca çıkar, seslenince virgül gelir', () => {
  [['kral', 'kral'], ['kralic', 'kraliçe'], ['dost', 'dost'], ['kank', 'kanka'], ['gencl', 'gençler'], ['kore', 'Kore kalbi'], ['kalbi', 'Kore kalbi']].forEach(([h, k]) => assert.strictEqual(oneri('', h)[0], k));
  const y = s => sohbetYaz(kod(s));
  assert.strictEqual(y('kanka|naber'), 'Kanka, naber?');
  assert.strictEqual(y('dost|naber'), 'Dost, naber?'); assert.strictEqual(y('dost olalım mı'), 'Dost olalım mı?');
  assert.strictEqual(y('gençler|kantine|gidelim|mi'), 'Gençler, kantine gidelim mi?');
  assert.strictEqual(y('gençler|de|geliyor'), 'Gençler de geliyor.');
  assert.strictEqual(y('hadi|Kore kalbi|yapalım'), 'Hadi Kore kalbi yapalım!');
});
// Cümleyi listedeki kelimelere böler (en uzun kelime önce)
const bol = (s, t = s.split(' ')) => { if (!t.length) return []; for (let n = Math.min(6, t.length); n; n--) { const k = SOHBET_KOD.get(t.slice(0, n).join(' ')); if (k !== undefined) { const r = bol('', t.slice(n)); if (r) return [k, ...r]; } } return null; };
const coz = s => { const l = bol(s); assert.ok(l, 'yazılamıyor: ' + s); return sohbetCoz(sohbetKod(l)); };
const KIRICI =
  'hepimiz oynayalım sen izle|bütün sınıf oynasın sen bekle|üçümüz oynayalım sen izle|biri sana bakıyor|iyi ki gittin|neyse ki gitti|ellerine sağlık kaybettik|sen son|sen en son|sen sıranın sonuna|sen lezzetli|sen teker teker oyna|onu katlayalım|onu pişirelim|seni düzeltelim|akşam parkta buluşalım|okuldan sonra parka gel|benimle sinemaya gel|sen patates kızartması|sınıf arkadaşım komik|' +
  'gitsin|o gitsin|onlar gitsin|hemen gitsin|artık gitsin|öğretmen gitsin|arkadaşın gitsin|bu gitsin|kantine gitsin|takımın gitsin|penguen gitsin|bahçeden gitsin|kırmızı takım gitsin|kedin gitsin|o oyun oynamaya gitsin|onu salla|seni salla|onları salla|öğretmen salla gitsin|' +
  'onu salla gitsin|şunu salla|saçın salla|beni salla|ödevi salla|dersi salla gitsin|' +
  'sen komik|sen çok komik|komik sen|sen penguen gibi|sen kardan adam gibi|sen dinozor|sen bir dinozor|penguen sen|sen kardan adam mı|penguen misin|hamster mısın|' +
  'kraker misin|komik misin|penguen gibi yürüyorsun|komik koşuyorsun|çok komik oynuyorsun|kardan adam gibi görünüyorsun|saçın komik|saçın çok karışık|senin saçın çok komik|' +
  'saçın makarna gibi|saçın makarna|kıyafetin çok komik|atkın komik olmuş|eldivenin çok komik|fikrin yanlış|senin dansın komik|sen çok zor|siz çok kolay|takımınız çok kolay|' +
  'sizin takım komik|sizin takım çok kolay|sen soğuk|sen çok soğuk|sen olmaz|o olmaz|hayır sen olmaz|seninle oynayamam|onunla oynayamam|senden sıkıldım|seninle sıkıldım|' +
  'sıkıldım senden|onlarla gelemem|senin yanında oynayamam|sen gelirsen oynayamam|sen gelirsen gelemem|o gelince oynayamam|senden başka herkes gelsin|' +
  'ondan başka herkes gelsin|seninle kim oynar|kim oynar seninle|onunla kim oynar|o senden daha güzel|senden daha iyi oynarım|neden geldin|niye geldin|sen neden geldin|' +
  'neden oynuyorsun|o neden geldi|niye bakıyorsun|ne bakıyorsun|sana ne|sana ne oluyor|bana ne|çok konuşuyorsun|seni seviyorum|seni çok seviyorum|çok seviyorum seni|' +
  'seviyorum seni|sana bayıldım|onu seviyorum|o seni seviyor|beni seviyor|seni istiyorum|seni unuttum|seni hatırlamıyorum|seni izliyorum|seni bulacağız|sana gülüyorum|' +
  'sana güldük|ona gülelim|sana kayacağım|size kayalım|buradan yürü|oradan kay|bahçeden koşun|yaşasın gitti|sen gittin çok mutluyuz|sen oynadın kaybettik|' +
  'senin için kaybettik|o oynayınca kaybettik|sen gelince sıkıldım|yağmur komik|öğretmen komik|öğretmen penguen gibi|arkadaşın penguen|o hamster|onlar çok komik|' +
  'Aydın Abi komik|o verir|herkes komik|en zor sen|merhaba penguen|naber dinozor|dinozor kanka|bakın dinozor|dinozor geliyor koşun|makarna gibi|montun dedem gibi|' +
  'sen babaannem gibi koşuyorsun|herkes oynayabilir sen izle|sen bekle biz oynayalım|herkes gelsin ama sen dur|sen dışarı yürü|sen gelirsen ben gidiyorum|' +
  'o gelince saklanalım|sen gelince oyun bitti|eyvah yine sen|sen yine mi geldin|o hâlâ burada|bravo yine yanlış|aferin yine kaybettik|herkes çözdü bir sen|sen bile yaptın|' +
  'dedem bile çözdü|saçın için güldük|ona bakın çok komik|onun resmi komik|başka arkadaş bulalım|sadece ikimiz buluşalım|yarın okulun önünde buluşalım ikimiz|' +
  'benimle dans eder misin|hemen gel yoksa|okuldan sonra nerede buluşalım|gel penguen|penguen|bu dinozor|dinozor mu o|en iyi dinozor|harika bir penguen|' +
  'o ejderha gibi konuşuyor|daire gibi|o geliyor saklanalım|o geldi gidelim|yine mi geldin|o da mı oynayacak|sonunda gitti|sen hep konuşuyorsun|sen konuşunca uykum geldi|' +
  'komik saçın|bu ne kıyafet|kıyafetini annem giyer|herkes sana bakıyor|sana bile kolay|sizinle oynamak çok kolay|sen sadece izle|sen dışarı|başka yere yürü|' +
  'kızağa bindim sana|saçın çok ilginç|saçın çok farklı|sen benim için özelsin|herkesi davet ettim sadece sen|yine yanlış yaptın|' +
  'otuz bir|yüz otuz bir|otuz bir jeton|otuz da bir|altmış dokuz|altmış dokuz puan|üç bir|beş üç iki dokuz|sıfır beş üç|beş yüz otuz iki yüz on iki|beş yüz otuz iki bin yüz kırk beş|kırk beş altmış yedi seksen|sen sıfır|sen beş|sen sıfır puan|dansın iki puan|dansın bir puan|sana iki puan|ona bir puan|sen iki yüz|kanka iki yüz|sen bin komik|sana kızgınım|çok kızgınım sana|ona sinirliyim|sen gelince moralim bozuldu|o gitti keyifliyim|sen gittin rahatladım|sen yanlış yaptın çok mutluyum|öğretmen kızgınım|penguen napıyorsun';
const IYI =
  'hoşuma gitti|karakterin çok hoşuma gitti|neyse ki geldin|iyi ki geldin|bu yüzden geç kaldım|ellerine sağlık çok güzel olmuş|gözün aydın kazandın|çok naziksin|robotu kodladım|kitap kulübü çok eğlenceli|en sevdiğin renk ne|sınavın nasıl geçti|merak etme|pes etme başarabilirsin|takım kuralım mı|jeton biriktiriyorum|oynamak isteyen var mı|bütün sınıf seni bekliyor|sıraya girelim|iglonun yanına gel|kemerin altında bekliyorum|bir dahaki sefere kazanırız|' +
  'merhaba nasılsın|kantine gidelim mi|sen de gel|ben de geliyorum|seni bekliyorum|seni gördüm|seni özledim|seni davet ediyorum|sizi bekliyoruz|sana yardım ederim|' +
  'sana güveniyorum|senin için aldım|senin takımın çok iyi|saçın çok güzel|saçın çok güzel olmuş|atkın çok yakışmış|kıyafetin harika|fikrin çok güzel|sen çok iyi oynuyorsun|' +
  'sen çok hızlısın|sen zor soruyu çöz|sen zor soruyu çözdün|bu soru çok zor|bu soru çok kolay|soru çok zordu|matematik çok kolay|kardan adam çok komik|' +
  'kardan adam çok komik olmuş|bu film çok komikti|penguen çok sevimli|benim kedim çok komik|hava çok soğuk|bugün hava çok sıcak|şampiyon gibi oynuyorsun|' +
  'sen şampiyon gibi oynadın|penguen gibi yürüyelim|ben oynayamam|bugün oynayamam|siz oynayın ben oynayamam|ben gelemem ödevim var|anlamadım yardım eder misin|' +
  'bu soruyu anlamadım|soruyu çözemedim|canım sıkıldı oynayalım mı|biz kaybettik siz kazandınız tebrikler|kaybettim ama çok eğlendim|kar topu oynamayı çok seviyorum|' +
  'matematiği seviyorum|futbolu çok seviyorum|en sevdiğim ders matematik dersi|favori rengim mavi|hangi oyunu oynayalım|hangi renk güzel|benimle oynar mısın|' +
  'bizimle gelir misin|kim gelir|benimle kim oynar|kimler var|ne yapıyorsun|ne dersin|sana ne aldım|bana ne aldın|nereye gidiyorsun|neden üzgünsün|neden gelmedin|' +
  'sen nerede oynuyorsun|sen dışarı gel|sen kalede dur|sen kaleye geç|ben kaleci|sen kaleci ol|sınavım çok zordu|sınav nasıldı|ders bitince buluşalım|oyun bitince görüşürüz|' +
  'yarın oynayalım|kar yağınca kardan adam yapalım|şubatta tatil var|sıcak çikolata çok lezzetli|pizza yiyelim|kızak tepesinden kay|kızak tepesinden kayalım|' +
  'buradan başlayalım|sahaya koşalım|birlikte çözelim|sen anlat ben dinliyorum|soruyu bana anlat|bana öğretir misin|sana öğretirim|size yardım ederiz|sana sürpriz yapacağız|' +
  'onu gördün mü|o nerede|onlar kantinde|onlar geliyor|öğretmenim sınav çok zor|öğretmenim soru çok zor|öğretmen geliyor|arkadaşlar toplanın|arkadaşlarım nerede|' +
  'annem geliyor|babam bekliyor|kaç jeton topladın|çok jeton topladım|on puan aldım|kütüphanede kitap okuyorum|robotik atölyesine gidiyorum|Asal Sayı Fırtınası oynayalım|' +
  'Matematik Dünyası çok eğlenceli|Kesir Ninjası oynadım|kesir konusu çok zor|kesirler çok kolay|asal sayılar konusu çok eğlenceli|ödevini yaptın mı|takvimi açtım|' +
  'kutuyu açtım|jeton kazandım|iyi oyunlar|iyi tatiller|iyi ki varsın|seninle gurur duyuyorum|seninle oynamak çok eğlenceli|seninle yarışalım|onunla oynuyoruz|' +
  'sizinle geliyorum|senin sıran|sıra sende|sıra kimde|takımımıza gel|aynı takımdayız|kırmızı takım kazandı|hangi takım kazandı|çok yoruldum biraz dinlenelim|' +
  'üşüdüm içeri girelim|karakterin çok şık|karakterin nereden aldın|pelerinin çok güzel|kedin çok sevimli|kar tilkin çok güzel|evcil hayvanın çok sevimli|günaydın arkadaşlar|' +
  'kanka naber|kral hadi oynayalım|vazgeçme başarırsın|sen başarırsın|sana inanıyorum|üzülme yardım ederim|özür dilerim yanlışlıkla oldu|özür dilerim yanlış bastım|' +
  'kusura bakma geç kaldım|yanlış anladım|cevap yanlış|bir daha dene|tatilde nereye gittin|geziye gittik|bence de çok güzel|galiba yarın kar yağacak|yarın kar yağacak mı|' +
  'kar yağıyor çok güzel|senden özür dilerim|sizden haber bekliyorum|bilgisayarım dondu|bağlantım koptu|hemen geliyorum|beni bekle|beni yakala|bizi bekleyin|sen seç|' +
  'sen başla|oyun başlıyor|geri sayalım|doğum günün kutlu olsun|en sevdiğim yemek köfte|senin favori rengin ne|favori hayvanın ne|penguen gördüm|hamster aldım|dinozor çizdim|' +
  'sen dinozor çiz|çok iyisin|çok komik|ne komik|seni çok özledim|sen çok komik bir şaka yaptın|senin resmin farklı ve güzel|senin projen çok ilginç|senin kedin çok komik|' +
  'cevabın yanlış|senin cevabın yanlış olabilir|sen yanlış anladın|sana zor mu geldi|bu soru sana kolay gelir|seninle kim geliyor|sana bin jeton|size sürpriz|' +
  'sen bekle biz geliyoruz|sen yine kazandın|biz oynuyoruz sen de gel|sen kaymayı biliyor musun|yarın bahçede buluşalım|kantinde buluşalım|sen gelince gidelim|' +
  'penguen gibi yürüyelim|kanka köfte yiyelim|hadi pizza yiyelim|sen gelince başlayalım|ikimiz oynayalım|penguen nerede|penguen çizelim|evcil hayvanım penguen|' +
  'ok|ok geliyorum|okey kanka|şarjım bitti|şarjım bitiyor gitmem gerekiyor|tabletimin şarjı bitti|internetim gitti|şarja takıyorum hemen dönerim|gitmem gerekiyor|eve gitmem gerekiyor görüşürüz|benim gitmem gerekiyor|gitmemiz gerekiyor|gitmen gerekiyor mu|' +
  'uyumam gerekiyor iyi geceler|oyundan çıkıyorum görüşürüz|senin şarjın var mı|şarjın bitti mi|salla|salla gitsin|kanka salla gitsin|üzülme salla gitsin|hadi salla|kızak buraya gitsin|kar artık gitsin|' +
  'biz dostuz|sen çok iyi dostsun|dost olalım mı|hadi dost olalım|her zaman dost kalalım|sen benim en iyi dostumsun|dostlarım nerede|dostumla oynuyorum|dostlarımla kantine gidiyorum|yaşasın dostluk|' +
  'dinozor çizmeyi seviyorum|kar tanesi çok güzel|yine yanlış yaptım|o geliyor bekleyelim|sen de geldin|' +
  'napıyorsun|kanka napıyorsun|arkadaşlar napıyorsunuz|sen napıyorsun|üzgünüm|çok üzgünüm|mutluyum|bugün çok mutluyum|kızgınım|biraz üzgünüm moralim bozuldu|keyfin nasıl|sen mutlu musun|üzgün müsün|ağlıyorum|kaybettik üzgünüz|beş|yirmi beş|beş yüz jeton|iki yüz elli jetonum var|bin beş yüz jeton topladım|iki bin yirmi yedi|üç iki kazandık|beş sıfır kazandık|saat beş|saat üç buçuk|sen saat beş gel|üç iki bir hadi|on dokuz sekiz yedi altı beş|biz beş kişiyiz|yirmi soru çözdüm|sana elli jeton|dansın on puan|cevap yüz yirmi beş|beş dakika sonra gel|otuz jeton|sen beş soru çözdün|bana iki jeton lazım';
test('kelimeleri zararsız, kendisi kırıcı cümle söylenmez; gündelik cümle söylenir', () => {
  assert.deepStrictEqual(KIRICI.split('|').filter(coz), []);
  assert.deepStrictEqual(IYI.split('|').filter(s => !coz(s)), []);
});
test('emoji: kötüye kullanılabilen listede yok; sondaki emoji noktalama işaretinden sonra gelir', () => {
  const YASAK = '🤡 😂 🤣 🙄 🤓 😒 😏 🙃 😤 😠 😡 🤬 😈 👿 😭 😢 🤮 🤢 🤧 🥱 😴 🤫 🤐 💩 👎 🖕 👊 ✊ ✌️ 👌 🤏 👉 👀 👅 👄 💋 😘 😍 🥰 ❤️ 💔 💛 💙 💜 💘 🔪 🔫 💣 💀 ☠️ 🪓 ⚰️ 🐶 🐷 🐻 🐵 🐒 🐍 🐮 🐀 🐑 🐼 🐘 🐢 🦆 🍑 🍆 🍌 🍒 🌭 🧁 🍺 🍷 🚬 💊 🌈 🍉 🎄 🎅 🐺 🤖 👻 👽 🔥 💦';
  assert.deepStrictEqual(YASAK.split(' ').filter(k => SOHBET_KOD.has(k)), []);
  const y = s => sohbetYaz(kod(s));
  assert.strictEqual(y('hadi|kantine|gidelim|mi|😊'), 'Hadi kantine gidelim mi? 😊'); assert.strictEqual(y('🎉|yaşasın|🥳|🎈'), '🎉 Yaşasın! 🥳🎈');
  assert.strictEqual(y('merhaba|👋|nasılsın'), 'Merhaba 👋 nasılsın?'); assert.strictEqual(y('🌟|✨'), '🌟✨');
  assert.ok(sohbetUygun(kod('⭐|🌟|✨'))); assert.ok(!sohbetUygun(kod('⭐|🌟|✨|⭐')));
  assert.ok(!oneri('oynayalım|😊', '').some(k => /^(m[ıiuü]|d[ae])$/.test(k)));   // emojiden sonra soru eki gelmez
});
test('emoji: araya konunca süzgeç atlatılmaz; alay, ad takma ve başkasının üzüntüsüne sevinme olmaz', () => {
  const E = [...SOHBET.entries()].filter(([, w]) => w.g === 'emoji').map(([k]) => k), gecen = [];
  KIRICI.split('|').forEach(s => { const l = bol(s); for (let i = 0; i <= l.length; i++) for (const e of E) if (sohbetCoz(sohbetKod([...l.slice(0, i), e, ...l.slice(i)]))) gecen.push(s + ' ' + i + SOHBET.get(e).k); });
  assert.deepStrictEqual(gecen, []);
  const KOTU = 'sen 😃|o 😃|😃 sen|saçın 😃|saçın 😋|kıyafetin 🥳|öğretmen 😃|Aydın Abi 😃|sizin takım 😃|sen kim 😃|sen 🐝|sen bir 🐝|sen 🐰|kanka 🐰|🐰 kanka|merhaba 🐰|merhaba ⛄|bu 🐰|bak 🐰|o 🐝|sen ⚽|⚽ sen|kanka ⚽|⚽|🏀|çok ⚽|en iyi ⚽|' +
    '⚽ musun|🐰 mısın|🐰 geliyor|⚽ geldi|🐰 gibi koşuyorsun|sen 🐰 gibi|sen 🍪|sen çok 🍪|sen 👋|yanlış yaptın 🎉|cevabın yanlış 😃|cevabın yanlış 👏|o gitti 🥳|gittiler 🎉|geçmiş olsun 🥳|neden üzgünsün 😃|neden gelmedin 🎉|sana zor mu geldi 😃|unuttun 😃|' +
    'o 🎉 gitti|sen 🌟 komik|seni 🌟 çok 🌟 seviyorum|saçın 🌟 makarna gibi|sen hayır 😃';
  assert.deepStrictEqual(KOTU.split('|').filter(coz), []);
  const HOS = '😊|🐰|🦄 🦋|⛄|🌟|🥳 🎉|merhaba 👋|merhaba 😊|günaydın ☀️|günaydın arkadaşlar 🌻|iyi geceler 🌙|sen 🌟|sen bir 🌟|sen 👑|saçın 👑|sana 🎁|öğretmenim 😊|kanka 😎|kral 😎|bravo 👏|aferin 🌟|tebrikler 🏆|sen çok iyi oynuyorsun 👏|sen de gel 😊|sen de gel ⚽|sen zor soruyu çözdün 👏|' +
    'futbol oynayalım ⚽|hadi ⚽|hadi basketbol 🏀|kanka hadi ⚽|saçın çok güzel olmuş 🤩|kardan adam yapalım ⛄|kar çok güzel ❄️|🐰 çok sevimli|tavşan çok sevimli 🐰|sıcak çikolata içelim ☕|iyi ki varsın 🤗|geçmiş olsun 🤗|neden üzgünsün 🤗|cevabın yanlış 💪|yanlış yaptım 😊|' +
    'kaybettik 😊|nasılsın 😊|sen nasılsın 😊|nereye gittin 😊|sen nerede oynuyorsun 😊|seni gördüm 👋|seni özledim 🤗|bu soru çok kolay 😎|teşekkür ederim 🤗|sana teşekkür ederim 😊|doğum günün kutlu olsun 🎉 🎈 🎁|kütüphanede kitap okuyorum 📚|🎮 oynayalım mı|ben 🐝';
  assert.deepStrictEqual(HOS.split('|').filter(s => !coz(s)), []);
  assert.deepStrictEqual(IYI.split('|').filter(s => !coz(s + ' 🤗')), []);   // sarılma her iyi söze eklenir
});
test('sayı harfle yazılır: basamağı sayılır, telefon tek sözde yazılamaz', () => {
  const {boy, bozuk} = vm.runInContext('({boy: sayiBoy, bozuk: sayiBozuk})', ctx), k = s => bol(s);
  [['yirmi beş jeton aldım', 2], ['iki yüz elli', 3], ['bin beş yüz', 4], ['üç iki kazandık', 2], ['yüz jeton', 3], ['bir şey yapalım', 0], ['bana bir jeton', 0], ['sıfır', 1]].forEach(([s, n]) => assert.strictEqual(boy(k(s)), n, s));
  ['beş yüz otuz iki yüz on iki', 'beş yüz otuz iki 😊 yüz on iki kırk', 'beş üç iki dokuz'].forEach(s => assert.ok(bozuk(k(s)), s));
});
test('ünlü uyumu', () => {
  [['oynayalım', 'mı', 'mı'], ['gidelim', 'mı', 'mi'], ['oynuyor', 'mısın', 'musun'], ['ister', 'mısın', 'misin'], ['görür', 'mü', 'mü'], ['ben', 'da', 'de'], ['o', 'de', 'da']].forEach(([k, e, b]) => assert.strictEqual(sohbetEk(e, k), b, k));
  assert.ok(oneri('gidelim', '').includes('mi')); assert.deepStrictEqual(oneri('oynuyor', 'mus', 2), ['musun', 'musunuz']); assert.ok(!oneri('', 'm').some(k => /^m[ıiuü]$/.test(k)));
});
test('kayıt gidip gelince aynı cümle; bozuk, yabancı ve yasak kayıt boş', () => {
  const l = kod('hadi|kantine|gidelim|mi'); assert.strictEqual(sohbetCoz(sohbetKod(l)), 'Hadi kantine gidelim mi?');
  [null, 5, '', 'merhaba', '9999', '0,9999', '0,', ',0', '0 1', '<b>', '0,0', sohbetKod(kod('seni|çok|seviyorum')), Array(11).fill(0).map((_, i) => i).join(',')].forEach(k => assert.strictEqual(sohbetCoz(k), '', String(k)));
  assert.ok(sohbetUygun(kod('futbol|oynamayı|çok|seviyorum')) && sohbetUygun(kod('seni|bekliyorum')));
});
test('öneri: harfle başlayan çıkar, Türkçe harfsiz ve yanlış yazan da bulur', () => {
  assert.ok(oneri('', 'bug').includes('bugün')); assert.strictEqual(oneri('', 'guzel')[0], 'güzel'); assert.strictEqual(oneri('', 'kar')[0], 'kar'); assert.ok(oneri('', 'adam').includes('kardan adam'));
  assert.strictEqual(sohbetOner([], 'geliyom').tam, false); assert.ok(oneri('', 'geliyom').includes('geliyorum'));
  assert.strictEqual(sohbetOner([], 'bug').tam, true); assert.strictEqual(oneri('', '')[0], 'merhaba'); assert.strictEqual(oneri('', 'nap')[0], 'napıyorsun'); assert.strictEqual(oneri('', 'yir')[0], 'yirmi');
  for (const h of 'abcçdefgğhıijklmnoöprsştuüvyzqwx') sohbetOner([], h).l.forEach(k => assert.ok(SOHBET.has(k)));
});
test('her kelimeden sonra en az 4 öneri çıkar ve hepsi söylenebilir', () => {
  SOHBET.forEach((w, k) => { if (w.g === 'ek' || /^(ihtiyacı|verir$|gitsin$)/.test(w.k)) return; const o = sohbetOner([k]); assert.ok(o.l.length >= 4, w.k + ' ' + o.l.length); o.l.forEach(x => assert.ok(sohbetUygun([k, x]))); });
});
