// Bahçe sohbetinin güvenli kelime klavyesi. bahce_online.js kullanır; ondan ÖNCE yüklenir.
// Çocuk harf yazar, yalnız bu listedeki kelimeler çıkar; cümlesini onlardan kurar. Listede olmayan kelime, sayı, ad, telefon ya da adres yazılamaz.
// Veritabanına yalnız kelimelerin sayıları gider ("406,1100"); karşıdaki cümleyi kendi listesinden kurar (sohbetCoz), tanımadığı sayıyı göstermez.
// Kelime sayısı = grup sırası * 100 + gruptaki sıra: yeni kelime grubunun SONUNA eklenir, kelime silinmez ve yer değiştirmez, bir grupta en çok 100 kelime olur.
// Kelime seçerken: kırmaya, alaya, dışlamaya yarayan (değil, yok, git, sus, çirkin, yavaş), beden ve hayvan benzetmesi yapılabilen, kişisel bilgi soran kelime eklenmez; sıfatların hepsi olumludur.

// [grup, kelimeler, bu gruptan bir kelimeden sonra önerilenler]
const SOHBET_LISTE = [
  ['selam', 'merhaba|selam|günaydın|hoş geldin|hoş geldiniz|hoş bulduk|hadi|haydi|evet|hayır|olur|tamam|tabii|aferin|bravo|tebrikler|tebrik ederim|teşekkürler|teşekkür ederim|rica ederim|özür dilerim|pardon|lütfen|yaşasın|görüşürüz|hoşça kal|iyi geceler|kolay gelsin|başarılar|geçmiş olsun|afiyet olsun|sorun yok|önemli değil|şimdi olmaz|bir dakika|mutlu yıllar|bence de|elbette|belki|olmaz|iyi dersler',
    'arkadaşlar|nasılsın|geliyorum|hemen|ben|sen|birlikte|oynayalım|gel|çok|bugün|sonra'],
  ['kisi', 'ben|sen|biz|siz|o|onlar|bana|sana|bize|size|ona|onlara|beni|seni|bizi|sizi|onu|benim|senin|bizim|sizin|onun|bende|sende|benimle|seninle|bizimle|sizinle|onunla|herkes|hepimiz|hepiniz|arkadaşım|arkadaşlar|arkadaşımla|arkadaşlarım|takım|takımım|takımımız|öğretmenim|öğretmen|sınıf|sınıfım|sınıfımız|Aydın Abi|arkadaşlarımla|arkadaşına|kral|kraliçe|dost|kanka|gençler',
    'de|çok|bugün|birlikte|şimdi|geliyorum|oynuyorum|hazırım|oynar|gelir|yardım eder|kar topu'],
  ['zaman', 'şimdi|bugün|yarın|birazdan|sonra|önce|teneffüste|öğlen|sabah|akşam|hafta sonu|pazartesi|salı|çarşamba|perşembe|cuma|her gün|bu hafta|hemen|biraz sonra|az önce|dün|artık|bu akşam|bir daha|tekrar|yine|hâlâ|her zaman|sonunda|önce ben|önce sen',
    'kar|hava|futbol|kar topu|birlikte|oynayalım|gelirim|geliyorum|buluşalım|görüşürüz|çok|ben'],
  ['yere', 'buraya|oraya|şuraya|dışarı|içeri|bahçeye|okula|sınıfa|kantine|sahaya|futbol sahasına|basketbol sahasına|voleybol sahasına|buz pistine|kızak tepesine|oyun parkına|çam ağacının yanına|kardan adamın yanına|meydana|yanıma|yanına|yanımıza|kaleye|saat kulesinin yanına|okulun önüne|Aydın Abi’nin yanına',
    'gidelim|gel|gelir|koşalım|gidiyorum|geliyorum|bakalım|gidiyoruz|gelin|giderim|birlikte|hemen'],
  ['yerde', 'burada|orada|şurada|dışarıda|içeride|bahçede|okulda|sınıfta|kantinde|sahada|futbol sahasında|basketbol sahasında|voleybol sahasında|buz pistinde|kızak tepesinde|oyun parkında|çam ağacının yanında|kardan adamın yanında|meydanda|yanımda|yanında|yanımızda|kalede|saat kulesinin yanında|okulun önünde',
    'buluşalım|bekliyorum|oynayalım|bekle|bekler|oynuyoruz|çok|ne|kim|bekliyoruz|birlikte|güzel'],
  ['oyun', 'futbol|basketbol|voleybol|kar topu|saklambaç|yakalamaca|kovalamaca|oyun|maç|takım oyunu',
    'oynayalım|oynamak|oynuyorum|oynuyoruz|oynar|oynadık|çok|oynarım|oynuyor|oynamayı|oynamaya|oynamıştık'],
  ['yapilan', 'kardan adam|buz pateni|resim|yarış|yarışma|sürpriz|dans|ödev|plan|takım arkadaşı|şaka|alıştırma|Kore kalbi',
    'yapalım|yapmak|yapıyorum|yapıyoruz|yapar|yaptık|çok|yaparım|yapıyor|yapmayı|yapmaya|yaptım'],
  ['sey', 'kar|buz|hava|güneş|yağmur|çam ağacı|havai fişek|hazine|soru|matematik|matematik sorusu|bulmaca|problem|puan|jeton|jetonum|ders|sınav|kitap|şarkı|müzik|sıcak çikolata|kurabiye|simit|tost|su|havuç|şapka|atkı|eldiven|mont|kıyafet|kıyafetin|atkın|şapkan|montun|ayakkabın|saçın|evcil hayvanın|evcil hayvanım|kedi|gol|pas|skor|rekor|fikir|fikrin|cevap|cevabım|cevabın|sıra|sıra bende|sıra sende|kızak|salıncak|kaydırak|tahterevalli|kar tanesi|kar yağışı|yardım|gülümseme',
    'çok|güzel|yağıyor|harika|çözelim|ne|nerede|var|eğlenceli|kolay|için|aldım'],
  ['seyi', 'futbolu|basketbolu|voleybolu|kar topunu|buz patenini|kızağı|salıncağı|kardan adamı|oyunu|maçı|topu|çam ağacını|hazineyi|sürprizi|soruyu|matematiği|matematik sorusunu|problemi|bulmacayı|ödevi|ödevini|havai fişekleri|kıyafetini|şarkıyı|resmi|cevabı|cevabını|atkını|şapkanı|eldivenini|şunu|bunu|yarışı|takımı|kuralları',
    'çok|seviyorum|bul|çözdüm|gördüm|birlikte|yapalım|arayalım|süsleyelim|beğendim|izleyelim|öğretir'],
  ['seye', 'maça|oyuna|yarışa|derse|sınava|takıma|soruya|cevaba|kardan adama|kedime|yardıma|tahterevalliye|kızağa|salıncağa|kaydırağa|matematiğe|müziğe|takımımıza|oyunumuza|kar topuna',
    'katılır|katıl|başlayalım|katılabilir|binelim|gel|hazır|ihtiyacım|ihtiyacın|bakalım|hazırım|birlikte'],
  ['seyde', 'kızakla|kaydıraktan|salıncakta|oyunda|maçta|yarışta|soruda|derste|sınavda|matematikte|futbolda|basketbolda|voleybolda|kar topunda|buz pateninde|takımda|sırada',
    'çok|kayalım|sallanalım|iyisin|birlikte|iyi|yardım eder|başarılar|harikasın|kazandık|kim|eğlendik'],
  ['nitelik', 'güzel|iyi|harika|süper|eğlenceli|heyecanlı|mutlu|hızlı|sıcak|soğuk|kolay|zor|yeni|renkli|parlak|şık|sevimli|başarılı|çalışkan|yetenekli|nazik|yardımsever|cesur|güçlü|hazır|önemli|doğru|büyük bir|güzel bir|yeni bir|harika bir|şanslı|özel|muhteşem|şahane|müthiş|karlı|bembeyaz|meraklı|dikkatli|güzeldi|eğlenceliydi|harikaydı|çok iyi|çok güzel|en iyi|en güzel|en hızlı|daha iyi|daha güzel|daha hızlı|kolaydı|güzel olmuş|harika olmuş|ne güzel|favorim',
    'bir|oyun|gün|arkadaş|görünüyorsun|oynuyorsun|mı|hadi|ve|ama|olmuş|takım'],
  ['nasilim', 'harikasın|süpersin|iyisin|hızlısın|yeteneklisin|naziksin|akıllısın|başarılısın|çalışkansın|cesursun|şanslısın|muhteşemsin|haklısın|hazırım|hazırız|hazırsın|mutluyum|mutluyuz|heyecanlıyım|heyecanlıyız|iyiyim|iyiyiz|yorgunum|üzgünüm|şanslıyım|buradayım|bahçedeyim|kantindeyim|sahadayım|yanındayım|geç kaldım|buradayız|arkadaşız|takımız|iyi ki varsın|en iyisisin|şampiyonuz',
    'arkadaşım|teşekkürler|hadi|çünkü|ve|bugün|sen|ama|oynayalım|lütfen|gel|öğretmenim'],
  ['bag', 'çok|en|daha|biraz|bir|iki|üç|ve|ile|ama|çünkü|için|gibi|kadar|bu|şu|birlikte|beraber|hep beraber|hızlıca|sadece|bence|gerçekten|keşke|veya|ya da|her|bütün|var|arkadaş|gün|olmuş|olsun|sanırım|tabii ki|kesinlikle|o zaman|ikimiz|başka|kez',
    'güzel|eğlenceli|iyisin|seviyorum|teşekkür ederim|heyecanlıyım|oynayalım|yapalım|kar topu|ben|sen|biz'],
  ['soru', 'ne|nerede|nereye|kim|kimler|kiminle|nasıl|nasılsın|nasılsınız|neden|niçin|kaç|hangi|hangisi|ne zaman|ne yapıyorsun|ne yapıyorsunuz|ne yapalım|ne oynayalım|saat kaç|naber|neredesin|neredesiniz|neyi|kime|kimin|kaç puan|kaç jeton|hangi oyun|nasıl yapılır|nereden aldın|nerede kaldın',
    'oynuyorsun|yapıyorsun|oynayalım|yapalım|buluşalım|gidelim|geliyorsun|oynuyor|güzel|arkadaşlar|bugün|başlıyoruz'],
  ['ek', 'mı|mi|mu|mü|mısın|misin|musun|müsün|mıyım|miyim|muyum|müyüm|mıyız|miyiz|muyuz|müyüz|mısınız|misiniz|musunuz|müsünüz|da|de|mıydı|miydi|muydu|müydü',
    'lütfen|benimle|arkadaşlar|birlikte|geliyorum|bugün|hadi|çok|oynamak|bana|oynuyorum|öğretmenim'],
  ['haydi', 'oynayalım|yapalım|kayalım|sallanalım|gidelim|koşalım|yarışalım|başlayalım|bakalım|çözelim|arayalım|izleyelim|süsleyelim|binelim|bekleyelim|buluşalım|konuşalım|dinlenelim|ısınalım|yürüyelim|öğrenelim|paylaşalım|alalım|yiyelim|içelim|toplanalım|barışalım|çalışalım|kutlayalım|gülelim|deneyelim|dans edelim|şarkı söyleyelim|takım olalım|arkadaş olalım|yardım edelim|saklanalım|bulalım|kazanalım|devam edelim|ara verelim|mola verelim|oynamayalım mı|gezelim|sayalım|hazırlanalım|sıraya girelim|takımları kuralım',
    'mı|arkadaşlar|lütfen|çok|hadi|sonra|çünkü|ve|birlikte|bugün|ama|kantine'],
  ['yap', 'gel|gelin|bekle|bekleyin|bak|bakın|koş|koşun|dur|başla|başlayın|dene|oyna|oynayın|katıl|katılın|pas ver|topu at|topu tut|yardım et|öğret|göster|söyle|anlat|dinle|izle|tut|yakala|kaleye geç|devam et|acele et|dikkat et|üzülme|korkma|merak etme|unutma|sıraya gir|sıranı bekle|hazır ol|yanıma gel|beni takip et|beni bekle|buraya gel|beni izle|hızlan|dinlen|gül|çöz|sor|bul|say|atkını tak|bir daha dene|takımımıza gel',
    'lütfen|arkadaşlar|hadi|birlikte|ben|hemen|geliyorum|çok|çünkü|sonra|bana|oynayalım'],
  ['yapiyorum', 'oynuyorum|geliyorum|gidiyorum|yapıyorum|kayıyorum|bekliyorum|koşuyorum|bakıyorum|çözüyorum|arıyorum|izliyorum|istiyorum|seviyorum|biliyorum|öğreniyorum|çalışıyorum|düşünüyorum|eğleniyorum|gülüyorum|üşüyorum|başlıyorum|gelirim|oynarım|yaparım|giderim|yardım ederim|öğretirim|beklerim|isterim|severim|gelebilirim|oynayabilirim|yapabilirim|yardım edebilirim|gelemem|gelemiyorum|gitmeliyim|gitmem gerek|katılıyorum|anlıyorum|güveniyorum|sabırsızlanıyorum|konuşuyorum|dinleniyorum|deneyeceğim|geleceğim|oynayacağım|yapacağım|gideceğim|bekleyeceğim|çalışacağım|öğreneceğim',
    'sen|hadi|çok|birlikte|gel|bekle|çünkü|ve|ama|sonra|arkadaşlar|lütfen'],
  ['yapiyoruz', 'oynuyoruz|gidiyoruz|geliyoruz|yapıyoruz|kayıyoruz|bekliyoruz|eğleniyoruz|başlıyoruz|koşuyoruz|yarışıyoruz|gülüyoruz|çalışıyoruz|kazanıyoruz|oynuyorsun|yapıyorsun|geliyorsun|gidiyorsun|kayıyorsun|koşuyorsun|bekliyorsun|öğretiyorsun|yardım ediyorsun|görünüyorsun|oynuyor|geliyor|yapıyor|bekliyor|yağıyor|başlıyor|oluyor|parlıyor|görünüyor|istiyor|biliyor|görüyor|seviyor|gidiyor|oynarız|yaparız|gideriz|kazanırız|başarırız|buluşuruz|geliriz|oynuyorlar|geliyorlar|yapıyorlar|bekliyorlar|istiyoruz|seviyoruz|oynayacağız|yapacağız|gideceğiz|buluşacağız|başlayacağız|başlayacak|gelecek|yağacak',
    'mu|musun|sen|hadi|gel|çok|birlikte|ve|katıl|bekle|lütfen|arkadaşlar'],
  ['yaptim', 'oynadım|oynadık|oynadın|yaptım|yaptık|yaptın|kazandım|kazandık|kazandın|kazandı|geldim|geldik|geldin|gittim|gittik|gördüm|gördük|gördün|buldum|bulduk|buldun|çözdüm|çözdük|çözdün|öğrendim|öğrendik|bitti|başladı|başladık|bitirdim|aldım|aldın|kaydım|kaydık|düştüm|güldük|eğlendim|eğlendik|yoruldum|yorulduk|üşüdüm|sevdim|sevindim|beğendim|bayıldım|özledim|unuttum|anladım|hazırladım|hazırladık|başardım|başardık|başardın|oldu|yardım ettin|yardım ettim|yardım ettik|yağdı|geldi|gol oldu|rekor kırdım|rekor kırdık|gol attım|gol attın|üşüdün|yoruldun|öğrendin|beğendin|unuttun|anladın|bitirdik|oynamıştık|yanlışlıkla oldu',
    'mı|çok|teşekkürler|hadi|sen|bravo|şimdi|biraz|ama|ve|dinlenelim|tekrar'],
  ['mak', 'oynamak|yapmak|kaymak|gitmek|gelmek|koşmak|izlemek|öğrenmek|yarışmak|konuşmak|çözmek|yardım etmek|sallanmak|dinlenmek|kazanmak|arkadaş olmak|süslemek|takım olmak|beklemek|bulmak',
    'ister|istiyorum|çok|için|eğlenceli|güzel|istiyoruz|istiyor|güzeldi|zor|kolay|isterim'],
  ['maya', 'oynamaya|yapmaya|kaymaya|gitmeye|koşmaya|izlemeye|çözmeye|öğrenmeye|sallanmaya|yarışmaya|süslemeye|aramaya|konuşmaya|dinlenmeye|almaya|yardım etmeye',
    'gel|başlayalım|gidelim|gelir|hazırım|başladık|gidiyorum|gelin|geliyorum|hazır|ne|gidiyoruz'],
  ['mayi', 'oynamayı|yapmayı|kaymayı|koşmayı|izlemeyi|çözmeyi|öğrenmeyi|yarışmayı|sallanmayı|gelmeni|oynamanı|oynaman|yapman|yardımın|yardımını|ihtiyacım|ihtiyacın|sıram|sıran|konuşmayı|süslemeyi|gelmen|arkadaşlığın|dansın',
    'çok|seviyorum|öğretir|öğrendim|istiyorum|bekliyorum|var|için|öğretirim|harika|güzel|öğret'],
  ['kok', 'ister|gelir|oynar|yapar|gider|bekler|öğretir|gösterir|yardım eder|katılır|bakar|çözer|koşar|kayar|verir|anlatır|söyler|sever|izler|gelebilir|katılabilir|oynayabilir|yapabilir|yardım edebilir|sorabilir|bakabilir|binebilir|pas verir|yarışır|barışır|bekleyebilir|gidebilir',
    'misin|miyim|miyiz|mi|misiniz|her zaman|çok|benimle|bugün|bizimle|lütfen']
];
// Sık kelimelerin kendi devamı (kişiye uygun fiil); burada olmayan kelime grubunun önerilerini kullanır
const SOHBET_SONRA = {
  ben: 'de|çok|geliyorum|oynuyorum|hazırım|bugün|kantine|futbol|kar topu|şimdi|buradayım|mutluyum', sen: 'de|çok|gel|oynuyorsun|bugün|iyisin|harikasın|nerede|ne yapıyorsun|bekle|hazırsın|başla',
  biz: 'de|çok|birlikte|oynuyoruz|hazırız|kazandık|takımız|bugün|kar topu|başlıyoruz|arkadaşız|buradayız', siz: 'de|çok|birlikte|gelin|bekleyin|başlayın|nerede|oynayın|bugün|ne yapıyorsunuz',
  bana: 'yardım eder|öğretir|pas ver|bak|gösterir|söyle|anlatır|da|bir|göster|yardım et|topu at', sana: 'yardım ederim|öğretirim|bir|çok|da|pas ver|yardım edebilirim|geliyorum|teşekkür ederim|sürpriz',
  beni: 'bekle|bekler|de|izle|bul|gördün|çok|yakala', seni: 'bekliyorum|gördüm|bekliyoruz|de|özledim|bekleyeceğim|burada|kantinde|bahçede|çok',
  benimle: 'gel|oynar|gelir|kar topu|futbol|oynamak|birlikte|kantine|koş|yarışır|buz pateni|kardan adam', seninle: 'oynamak|kar topu|futbol|gelirim|çok|yarışalım|arkadaş olmak|birlikte|oynayalım|buz pateni|kardan adam',
  topu: 'bana|gördün|çok|bul|yakala|sana|gördüm', yardıma: 'ihtiyacım|ihtiyacın|gel|gelir|geliyorum|hazırım', ihtiyacım: 'var', ihtiyacın: 'var', nerede: 'buluşalım|oynuyorsun|oynayalım|bekliyorsun|arkadaşlar|oynuyor',
  nereye: 'gidelim|gidiyorsun|gidiyoruz|gidiyor|geliyorsun|koşuyorsun', kim: 'gelir|oynar|var|kazandı|oynuyor|geliyor|yarışır|katılır|yardım eder|benimle', kiminle: 'oynuyorsun|geliyorsun|oynayalım|yarışalım',
  gençler: 'hadi|gelin|naber|nasılsınız|oynayalım|kantine|ne yapıyorsunuz|neredesiniz'
};
['kral', 'kraliçe', 'dost', 'kanka'].forEach(k => SOHBET_SONRA[k] = 'hadi|gel|naber|nasılsın|oynayalım|kantine|ne yapıyorsun|neredesin');
const SOHBET_BAS = 'merhaba|hadi|evet|olur|nasılsın|ben|bugün|kar topu|futbol|teşekkürler|gel|bana'.split('|'), SOHBET_KELIME = 10, SOHBET_BOY = 72;
const SOHBET = new Map(), SOHBET_KOD = new Map();   // sayı -> {k, g, a} ve kelime -> sayı
const sohbetSade = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâ]/g, h => 'cgiosua'['çğıöşüâ'.indexOf(h)]);   // Türkçe harfsiz yazan da bulsun
SOHBET_LISTE.forEach(([g, l], i) => l.split('|').forEach((k, j) => { SOHBET.set(i * 100 + j, {k, g, a: sohbetSade(k)}); SOHBET_KOD.set(k, i * 100 + j); }));

const sohbetK = n => SOHBET.get(n) || {k: '', g: '', a: ''};
// Ünlü uyumu: soru eki ve da/de önceki kelimeye göre değişir (oynayalım mı, gidelim mi, oynuyor musun)
function sohbetEk(ek, once){
  const u = (once.toLocaleLowerCase('tr').match(/[aeıioöuüâ]/g) || ['e']).pop(), kalin = 'aıouâ'.includes(u);
  return /^d[ae]$/.test(ek) ? (kalin ? 'da' : 'de') : ek.replace(/[ıiuü]/g, 'aâı'.includes(u) ? 'ı' : 'ei'.includes(u) ? 'i' : 'ou'.includes(u) ? 'u' : 'ü');
}
const SOHBET_VIRGUL = /^(merhaba|selam|günaydın|evet|hayır|olur|tamam|tabii|elbette|aferin|bravo|tebrikler|tebrik ederim|teşekkürler|teşekkür ederim|rica ederim|özür dilerim|pardon|sorun yok|arkadaşlar|öğretmenim|kral|kraliçe|kanka|gençler|hoş geldin|hoş bulduk)$/;
const SOHBET_DUZ = /^(evet|hayır|olur|tamam|tabii|elbette|belki|olmaz|şimdi olmaz|bence de|bir dakika|önemli değil|sorun yok|lütfen)$/;   // sonuna ünlem istemeyen
// Sayılardan cümle: ilk harf büyür, virgül ve son işaret kendiliğinden konur. bitmis: false ise son işaret konmaz (yazarken).
function sohbetYaz(l, bitmis = true){
  const w = l.map(sohbetK); if (!w.length) return '';
  const y = w.map((x, i) => x.k + (!i && w[1] && w[1].g !== 'ek' && SOHBET_VIRGUL.test(x.k) || w[i + 1] && /^(hadi|haydi|ama|çünkü)$/.test(w[i + 1].k) ? ',' : '')).join(' ');
  const neGuzel = w.some((x, i) => x.k === 'ne' && w[i + 1] && w[i + 1].g === 'nitelik') || w.some(x => x.k === 'ne güzel'), soru = !neGuzel && w.some(x => x.g === 'soru' || x.g === 'ek' && x.k[0] === 'm' || / m[ıiuü]$/.test(x.k));
  return y[0].toLocaleUpperCase('tr') + y.slice(1) + (!bitmis ? '' : soru ? '?' : neGuzel || w.some(x => /^(selam|haydi|yap)$/.test(x.g) && !SOHBET_DUZ.test(x.k)) ? '!' : '.');
}
// Söylenebilir mi: liste dışı sayı, uzun söz ve arka arkaya aynı kelime olmaz; "seni seviyorum" gibi takılma konusu olacak söz de kapalı
const sohbetUygun = l => l.length > 0 && l.length <= SOHBET_KELIME && l.every((n, i) => SOHBET.has(n) && n !== l[i - 1])
  && sohbetYaz(l).length <= SOHBET_BOY && !/(seni|sizi|sana|onu|ona) .*(sev(iyor|er|di)|bayıl)/i.test(sohbetYaz(l));
const sohbetKod = l => l.join(',');
// Gelen kayıttan cümle; bozuk ya da tanınmayan kayıt boş döner (hiçbir şey gösterilmez)
function sohbetCoz(kod){
  if (typeof kod !== 'string' || !/^\d{1,4}(,\d{1,4})*$/.test(kod)) return '';
  const l = kod.split(',').map(Number); return sohbetUygun(l) ? sohbetYaz(l) : '';
}
// Öneriler: {l: sayılar, tam: yazılan harflerle başlıyor mu}. Harf yoksa önceki kelimeden sonra gelenler; listede olmayan kelimede harfler sondan kısaltılıp en yakınlar bulunur.
function sohbetOner(secili, harf = '', adet = 8){
  const son = secili.length ? sohbetK(secili[secili.length - 1]) : null, uy = k => sohbetUygun([...secili, k]);
  const ekler = k => { const w = sohbetK(k); return w.g !== 'ek' ? k : son ? SOHBET_KOD.get(sohbetEk(w.k, son.k)) : -1; };   // ek yalnız kelimeden sonra, uyumlu biçimiyle
  const sira = (son ? (SOHBET_SONRA[son.k] || SOHBET_LISTE.find(g => g[0] === son.g)[2]).split('|') : SOHBET_BAS).map(k => ekler(SOHBET_KOD.get(k))), tek = l => [...new Set(l)].filter(k => k >= 0 && uy(k)).slice(0, adet);
  const h = harf.toLocaleLowerCase('tr'), s = sohbetSade(harf); if (!s) return {l: tek(sira), tam: true};
  for (let n = s.length; n > 0; n--) {
    const p = s.slice(0, n), l = [];
    SOHBET.forEach((w, k) => {
      const bas = w.a.startsWith(p); if (!bas && !(n > 1 && w.a.includes(' ' + p))) return;
      l.push([ekler(k), (w.k.startsWith(h) ? 4 : 0) + (w.a === p ? 8 : 0) + (sira.includes(k) ? 3 : 0) + (bas ? 6 : 0) - w.a.length * .1]);
    });
    const c = tek(l.sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(x => x[0])); if (c.length) return {l: c, tam: n === s.length};
  }
  return {l: [], tam: false};
}
