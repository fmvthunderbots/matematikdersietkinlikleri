// Okulun içi: giriş holü, danışmada Kenan Abi (güvenlik) ve Hakan Öğretmen'in (6. sınıflar müdür yardımcısı) odası. 4 İşlem 1 Kelime (5) ve Matematik Dünyası (6) bahce_3b.js'ten SONRA yükler.
// Bahçede okulun kapısına gelen öğrenciye "Okula girmek ister misin?" sorulur (bahce.js BOLGE okul), ✓ denince okulaGir çalışır: bahçe durur, sahne açılır (uc_boyut/ic3b.js; bahçe 2B açıkken de).
// Öğrenci holde gezer, kapıyı çalar, "Gel!" denince girer, koltuğa oturur, konuşur. Konuşma bitince Hakan Öğretmen kâğıdını verip onu gönderir.
// Üç boyut açılamayan cihazda yalnız konuşma ekranı açılır. Hiçbir şey kaydedilmez: konuşma ve kâğıt yalnız o ekrandadır, jeton verilmez.
// Çevrimiçi (bahce_online.js): içeridekiler birbirini görür, sohbet sürer; bahçedekiler içeridekini görmez (oiYerYaz, oiYerOku).

/* =====================  KONUŞMALAR: HAKAN ÖĞRETMEN VE KENAN ABİ  ===================== */
// Her durak: soz, cevap: [[öğrencinin sözü, sonraki durak, koşul], ...]. koşul 'ara' | 'cikis': yalnız o izin kâğıdı varsa görünür, '!ara': yoksa görünür. Cevabı olmayan durak sondur: kagit [tür, yazısı] verilir, öğrenci veda sözüyle çıkar.
// 'ara' ve 'cikis' kâğıdı izindir: Hakan Öğretmen verir, Kenan Abi ister (goster: kâğıt ekranda görünür, kullan: izin biter). Okuldan çıkınca izin silinir.
// Kenan Abi'de: tel telefondaki ses, is 'anahtar' (master verilir: oi.gorev dolap, acik, iade; geri verince iade: true) | 'cik' konuşma bitince yapılan iş, sira Hakan Öğretmen'in bir sonraki açılışı.
// not: kâğıdın ya da son sözün altında küçük yazı. Yeni konuşma eklerken test: node --test ortak/okul_ici.test.js (her durağa ulaşılır, her yol biter).
const OI_KAGIT = {gec: ['GEÇ KÂĞIDI', '⏰', '#2563eb'], revir: ['REVİR İZİN KÂĞIDI', '🩹', '#dc2626'], yemek: ['YEMEK KÂĞIDI', '🍽️', '#d97706'], uyari: ['UYARI KÂĞIDI', '⚠️', '#ea580c'], hatirlat: ['HATIRLATMA KÂĞIDI', '📌', '#7c3aed'], tebrik: ['TEBRİK KÂĞIDI', '🌟', '#16a34a'], ara: ['ARAMA İZNİ', '📞', '#0891b2'], cikis: ['ÇIKIŞ KÂĞIDI', '🚪', '#0f766e']};
const OI_REVIR_NOT = 'Gerçekten bir yerin ağrıyorsa yanındaki öğretmenine hemen söyle.';
const OI_ACILIS = ['acilis_ne', 'acilis_gec', 'acilis_revir', 'acilis_yemek', 'acilis_uyari', 'acilis_kavga', 'acilis_kayip', 'acilis_izin', 'acilis_ders'];   // her gelişte başka biri
const DERS_ONCE = [['Hiçbir şey olmadı, birden kızdı.', 'din_birden'], ['Herkes konuşuyordu!', 'din_herkes'], ['Arkadaşım yaptı, ben yapmadım.', 'din_arkadas'], ['Yalnız ben yapmadım ki!', 'ders_pay']];   // öğretmeni göndermeden hemen önce ne oldu
const HAKAN_SOZ = {
  acilis_ne: {soz: 'Hoş geldin! Otur bakalım. Ne için geldin?', cevap: [['Derse geç kaldım öğretmenim.', 'gec'], ['Öğretmenim gönderdi, dersin huzurunu bozdum.', 'ders'], ['Revire gitmek istiyorum.', 'revir'], ['Yemek için kâğıt alacaktım.', 'yemek'], ['Arkadaşımla kavga ettim.', 'kavga'], ['Başka bir şey için geldim.', 'baska']]},
  acilis_gec: {soz: 'Hoş geldin. Saate baktım da… Derse geç mi kaldın? Geç kâğıdı mı yazayım?', cevap: [['Evet öğretmenim, geç kaldım.', 'gec'], ['Hayır, revire gitmem gerekiyor.', 'revir'], ['Öğretmenim gönderdi, dersin huzurunu bozdum.', 'ders'], ['Hayır, başka bir şey için geldim.', 'baska']]},
  acilis_revir: {soz: 'Gel, otur bakalım. Revir için izin kâğıdı mı yazayım?', cevap: [['Evet öğretmenim, pek iyi değilim.', 'revir'], ['Yok, iyiyim. Yemek kâğıdı isteyecektim.', 'yemek'], ['Öğretmenim gönderdi, dersin huzurunu bozdum.', 'ders'], ['Hayır, başka bir şey için geldim.', 'baska']]},
  acilis_yemek: {soz: 'Hoş geldin! Karnın mı acıktı? Yemek için kâğıt mı istiyorsun?', cevap: [['Evet öğretmenim, çok acıktım.', 'yemek'], ['Hayır, derse geç kaldım.', 'gec'], ['Öğretmenim gönderdi, dersin huzurunu bozdum.', 'ders'], ['Hayır, başka bir şey için geldim.', 'baska']]},
  acilis_uyari: {soz: 'Otur bakalım. Az önce koridorda bir koşuşturma duydum. Uyarı kâğıdı mı yazayım?', cevap: [['Koşan bendim öğretmenim.', 'uyari_kos'], ['Ben yapmadım öğretmenim!', 'uyari_degil'], ['Öğretmenim gönderdi, dersin huzurunu bozdum.', 'ders'], ['Hayır, başka bir şey için geldim.', 'baska']]},
  acilis_kavga: {soz: 'Gel, otur. Bahçeden sesler geldi. Arkadaşınla bir şey mi oldu?', cevap: [['Evet, arkadaşımla kavga ettim.', 'kavga'], ['Hayır, derse geç kaldım.', 'gec'], ['Öğretmenim gönderdi, dersin huzurunu bozdum.', 'ders'], ['Hayır, başka bir şey için geldim.', 'baska']]},
  acilis_kayip: {soz: 'Hoş geldin. Yüzün asık, bir şey mi kaybettin?', cevap: [['Paramı kaybettim.', 'para'], ['Kantin kartımı kaybettim.', 'kart'], ['Eşyamı kaybettim.', 'kayip'], ['Arkadaşımla kavga ettim.', 'kavga'], ['Öğretmenim gönderdi, dersin huzurunu bozdum.', 'ders'], ['Hayır, başka bir şey için geldim.', 'baska']]},
  acilis_izin: {soz: 'Hoş geldin, otur bakalım. İzin kâğıdı için mi geldin?', cevap: [['Evet, annemi aramak istiyorum.', 'ara'], ['Evet, babamı aramak istiyorum.', 'ara'], ['Evet, erken çıkacağım.', 'cikis'], ['Öğretmenim gönderdi, dersin huzurunu bozdum.', 'ders'], ['Hayır, başka bir şey için geldim.', 'baska']]},
  acilis_ders: {soz: 'Gel, otur bakalım. Yüzün biraz düşük. Seni öğretmenin mi gönderdi?', cevap: [['Evet, dersin huzurunu bozdum.', 'ders'], ['Evet ama yalnız ben yapmadım!', 'ders_pay'], ['Evet ama ben bir şey yapmadım!', 'ders_inkar'], ['Hayır, kendim geldim.', 'baska']]},
  baska: {soz: 'Peki, seni dinliyorum. Anlat bakalım.', cevap: [['Arkadaşımla kavga ettim.', 'kavga'], ['Paramı kaybettim.', 'para'], ['Kantin kartımı kaybettim.', 'kart'], ['İzin almam gerekiyor.', 'izin'], ['Beni uyarı için çağırmışsınız.', 'uyari'], ['Başka bir konu daha var.', 'baska2']]},
  baska2: {soz: 'Merak ettim şimdi. Söyle bakalım, konu ne?', cevap: [['Eşyamı kaybettim.', 'kayip'], ['Size bir şey danışacağım.', 'danis'], ['Güzel bir haberim var!', 'haber'], ['Size selam vermeye geldim.', 'selam']]},

  // Derse geç kalma
  gec: {soz: 'Anladım. Peki neden geç kaldın?', cevap: [['Servis trafikte kaldı.', 'gec_servis'], ['Sabah uyuyakalmışım.', 'gec_uyku'], ['Oyuna daldım, zili duymadım.', 'gec_oyun'], ['Çantamı hazırlarken oyalandım.', 'gec_canta']]},
  gec_servis: {soz: 'Trafik senin elinde değil, üzülme. Sabah servise zamanında çıktın mı?', cevap: [['Evet, tam zamanında çıktım.', 'gec_trafik'], ['Şey… Servis beni biraz bekledi.', 'gec_bekle']]},
  gec_trafik: {soz: 'O zaman suç trafikte! Geç kâğıdını yazdım. Kapıyı çal, kâğıdı öğretmenine ver, sessizce yerine geç.', kagit: ['gec', 'Servisi trafikte kaldı. Derse girebilir.']},
  gec_bekle: {soz: 'Servis seni beklerse bütün arkadaşların geç kalır. Yarın beş dakika erken çıkıyoruz, anlaştık mı?', cevap: [['Anlaştık öğretmenim.', 'gec_anlastik'], ['Beş dakika yeter mi öğretmenim?', 'gec_on']]},
  gec_on: {soz: 'Güzel soru! On dakika olsun, sen de rahat et. Kâğıdın hazır, haydi derse.', kagit: ['gec', 'Yarın on dakika erken çıkacak. Derse girebilir.']},
  gec_anlastik: {soz: 'Söz verdin, unutmam! Kâğıdını yazdım, öğretmenine ver. Koridorda koşmak yok.', kagit: ['gec', 'Bir daha zamanında gelecek. Derse girebilir.']},
  gec_uyku: {soz: 'Olur öyle. Dün akşam kaçta yattın?', cevap: [['Erken yattım ama alarmı duymadım.', 'gec_alarm'], ['Biraz geç yattım öğretmenim.', 'gec_yatma']]},
  gec_alarm: {soz: 'Alarmı yatağından uzağa koy. Kapatmak için kalkman gerekir, uykun da kaçar. Al bakalım kâğıdını, doğru derse!', kagit: ['gec', 'Alarmını yatağından uzağa koyacak. Derse girebilir.']},
  gec_yatma: {soz: 'Uykunu almazsan derste dikkatin dağılır. Bu akşam erken yat, yarın seni zilden önce göreyim. Haydi derse!', kagit: ['gec', 'Bu akşam erken yatacak. Derse girebilir.']},
  gec_oyun: {soz: 'Demek oyun güzeldi! Ama zil çalınca oyun biter. Bundan sonra ne yapacaksın?', cevap: [['Zil çalınca hemen sınıfa gideceğim.', 'gec_anlastik'], ['Arkadaşlarıma da haber vereceğim.', 'gec_haber']]},
  gec_haber: {soz: 'Çok iyi fikir, birbirinize hatırlatın. Kâğıdını yazdım, öğretmenine ver.', kagit: ['gec', 'Zili arkadaşlarına da hatırlatacak. Derse girebilir.']},
  gec_canta: {soz: 'Çantanı ne zaman hazırlıyorsun?', cevap: [['Sabahları.', 'gec_aksam'], ['Teneffüste dağıldı, topluyordum.', 'gec_topla']]},
  gec_aksam: {soz: 'İşin sırrı akşam hazırlamakta: programa bak, kitabını koy, sabah yalnız sırtına al. Dene, farkı göreceksin. Kâğıdın hazır.', kagit: ['gec', 'Çantasını akşamdan hazırlayacak. Derse girebilir.']},
  gec_topla: {soz: 'Toplaman güzel, eşyanı yerde bırakmamışsın. Kâğıdını yazdım, haydi yetiş. Ama koşmadan!', kagit: ['gec', 'Eşyalarını topluyordu. Derse girebilir.']},

  // Revir
  revir: {soz: 'Geçmiş olsun. Neyin var?', cevap: [['Başım ağrıyor.', 'revir_bas'], ['Karnım ağrıyor.', 'revir_karin'], ['Bahçede düştüm, dizim acıyor.', 'revir_dus'], ['Arkadaşım iyi değil, ona eşlik edeceğim.', 'revir_arkadas']]},
  revir_bas: {soz: 'Bugün kahvaltı yaptın mı, su içtin mi?', cevap: [['İkisini de yaptım.', 'revir_git'], ['Kahvaltı yapmadan çıktım.', 'revir_kahvalti'], ['Su içmeyi unuttum.', 'revir_su']]},
  revir_karin: {soz: 'Öğretmenine haber verdin mi?', cevap: [['Evet, beni o gönderdi.', 'revir_git'], ['Hayır, doğruca buraya geldim.', 'revir_haber']]},
  revir_dus: {soz: 'Ah, geçmiş olsun! Rahat yürüyebiliyor musun?', cevap: [['Evet, yürüyebiliyorum.', 'revir_yavas'], ['Biraz zorlanıyorum.', 'revir_yardim']]},
  revir_git: {soz: 'Hemen izin kâğıdını yazıyorum. Revire git, sana baksınlar. Sonra sınıfına dön, öğretmenin merak etmesin. Geçmiş olsun!', kagit: ['revir', 'Revire gidebilir.'], not: OI_REVIR_NOT},
  revir_kahvalti: {soz: 'Aç karnına ders zor geçer. Kâğıdını yazdım, revirde kahvaltı yapmadığını da söyle. Yarın kahvaltısız gelmek yok, tamam mı?', kagit: ['revir', 'Revire gidebilir. Kahvaltı yapmamış.'], not: OI_REVIR_NOT},
  revir_su: {soz: 'Suluğunu masanda tut, gördükçe içersin. Kâğıdın hazır: önce bir bardak su, sonra revir. Geçmiş olsun!', kagit: ['revir', 'Revire gidebilir. Bol su içecek.'], not: OI_REVIR_NOT},
  revir_haber: {soz: 'Bir dahaki sefere önce öğretmenine söyle ki seni aramasın. Bu sefer ben haber veririm. Kâğıdını al, revire geç.', kagit: ['revir', 'Revire gidebilir. Öğretmenine haber verildi.'], not: OI_REVIR_NOT},
  revir_yavas: {soz: 'Güzel. Yanına bir arkadaşını al, yavaş yavaş gidin. Kar üstünde dikkatli yürü. Kâğıdın hazır, geçmiş olsun!', kagit: ['revir', 'Bir arkadaşıyla revire gidebilir.'], not: OI_REVIR_NOT},
  revir_yardim: {soz: 'O zaman yalnız gitmek yok. Nöbetçi öğretmene haber veriyorum, seni o götürür. Kâğıdın hazır, geçmiş olsun!', kagit: ['revir', 'Nöbetçi öğretmenle revire gidecek.'], not: OI_REVIR_NOT},
  revir_arkadas: {soz: 'Ne iyi bir arkadaşsın! Öğretmeninizin haberi var mı?', cevap: [['Evet, ikimizi de o gönderdi.', 'revir_eslik'], ['Henüz söylemedik.', 'revir_once']]},
  revir_eslik: {soz: 'Çok güzel. Kâğıda ikinizi de yazdım. Arkadaşını bırak, sonra sınıfına dön. Ona geçmiş olsun de benden!', kagit: ['revir', 'Arkadaşını revire götürebilir.'], not: OI_REVIR_NOT},
  revir_once: {soz: 'Önce öğretmeninize söyleyin, o size daha çabuk yardım eder. Kâğıdı yine de yazdım, elinde olsun.', kagit: ['revir', 'Öğretmenine haber verip arkadaşına eşlik edecek.'], not: OI_REVIR_NOT},

  // Yemek
  yemek: {soz: 'Yemek kâğıdı mı? Hayırdır, neden sırada değilsin?', cevap: [['Kulüp çalışmam uzadı.', 'yemek_kulup'], ['Maçım var, erken yemem gerekiyor.', 'yemek_mac'], ['Yemekte sevdiğim bir şey yok.', 'yemek_sevmem'], ['Arkadaşıma yardım ediyordum.', 'yemek_yardim']]},
  yemek_kulup: {soz: 'Çalışmak güzel ama aç kalmak olmaz. Kâğıdını yazdım, yemekhanede göster. Afiyet olsun!', kagit: ['yemek', 'Kulüp çalışması uzadı. Yemeğe girebilir.']},
  yemek_mac: {soz: 'Vay, maç heyecanı! Hangi spor?', cevap: [['Basketbol 🏀', 'yemek_spor'], ['Voleybol 🏐', 'yemek_spor'], ['Futbol ⚽', 'yemek_spor'], ['Satranç ♟️', 'yemek_satranc']]},
  yemek_spor: {soz: 'Harika! Hafif ye, suyunu iç, ısınmayı atlama. Kazansan da kaybetsen de rakibinin elini sık. Kâğıdın hazır, başarılar!', kagit: ['yemek', 'Maçı var. Erken yiyebilir.']},
  yemek_satranc: {soz: 'Zihin de sporcu! Aç karnına şah çekilmez. Kâğıdın hazır, hamleni düşünerek yap. Başarılar!', kagit: ['yemek', 'Satranç maçı var. Erken yiyebilir.']},
  yemek_sevmem: {soz: 'Hiç tadına baktın mı? Belki seversin. Önce iki kaşık denemeye ne dersin?', cevap: [['Peki, deneyeceğim.', 'yemek_dene'], ['Ya hiç sevmezsem?', 'yemek_hic']]},
  yemek_dene: {soz: 'İşte bu! Kâğıdını yazdım. Dönüşte bana uğra, nasıl olduğunu anlat. Afiyet olsun!', kagit: ['yemek', 'Yemeğin tadına bakacak. Yemeğe girebilir.']},
  yemek_hic: {soz: 'O zaman sevdiğin çeşitten biraz fazla alırsın, aç kalmak yok. Ama iki kaşık sözün var! Kâğıdın hazır.', kagit: ['yemek', 'İki kaşık deneyecek. Yemeğe girebilir.']},
  yemek_yardim: {soz: 'Yardım eden geç kalırsa ona kızılmaz. Arkadaşın da yemek yedi mi?', cevap: [['Hayır, o da benimle gelecek.', 'yemek_iki'], ['Evet, o yedi.', 'yemek_tek']]},
  yemek_iki: {soz: 'O zaman kâğıda ikinizi de yazıyorum. Birlikte yiyin, daha tatlı olur. Afiyet olsun!', kagit: ['yemek', 'İki kişi yemeğe girebilir.']},
  yemek_tek: {soz: 'Şimdi sıra sende. Kâğıdın hazır, yemeğini aceleye getirme. Afiyet olsun!', kagit: ['yemek', 'Arkadaşına yardım etti. Yemeğe girebilir.']},

  // Uyarı
  uyari: {soz: 'Uyarı kâğıdı yazmadan önce bir de seni dinlemek istedim. Ne oldu?', cevap: [['Koridorda koştum.', 'uyari_kos'], ['Derste arkadaşımla konuştum.', 'uyari_ders'], ['Arkadaşımla tartıştık.', 'uyari_tartis'], ['Ben bir şey yapmadım öğretmenim!', 'uyari_degil']]},
  uyari_kos: {soz: 'Doğruyu söylediğin için teşekkür ederim. Koridorda koşunca biri düşebilir. Peki neden koşuyordun?', cevap: [['Özür dilerim, bir daha koşmam.', 'uyari_affet'], ['Acelem vardı, koşmam gerekiyordu.', 'uyari_acele'], ['Arkadaşlarımla yarışıyorduk.', 'uyari_yaris']]},
  uyari_acele: {soz: 'Acelen olsa da koridorda koşulmaz. Bu sefer uyarı kâğıdı yazıyorum. Bir daha yazdırma bana, olur mu?', kagit: ['uyari', 'Koridorda koşmayacak, yürüyecek.'], veda: 'Olur öğretmenim, söz.'},
  uyari_yaris: {soz: 'Yarışın yeri bahçe! Orada istediğiniz kadar koşun. Koridorda ne yapıyoruz?', cevap: [['Yürüyoruz öğretmenim.', 'uyari_affet'], ['Arkadaşlarıma da söyleyeceğim.', 'uyari_gorev']]},
  uyari_affet: {soz: 'Güzel. Bu sefer sözlü uyarı olsun, kâğıt yazmıyorum. Sana güveniyorum. Haydi sınıfına, ama yürüyerek!', veda: 'Teşekkür ederim öğretmenim, söz veriyorum.'},
  uyari_gorev: {soz: 'Aferin, bu sefer hatırlatma kâğıdı yazıyorum. Arkadaşlarına da göster, hepinize lazım olur.', kagit: ['hatirlat', 'Koridorda yürüyoruz, bahçede koşuyoruz!']},
  uyari_ders: {soz: 'Derste konuşunca sen de kaçırırsın, arkadaşın da. Öğretmeninden özür diledin mi?', cevap: [['Evet, diledim.', 'uyari_affet'], ['Henüz dilemedim.', 'uyari_ozur'], ['Konuyu anlamamıştım, onu soruyordum.', 'uyari_konu']]},
  uyari_ozur: {soz: 'O zaman ilk işin bu olsun. Ders bitince yanına git, içinden geldiği gibi söyle. Unutma diye kâğıda yazdım.', kagit: ['hatirlat', 'Öğretmenimden özür dileyeceğim.'], veda: 'Hemen gidiyorum öğretmenim.'},
  uyari_konu: {soz: 'Anlamak istemen güzel! Ama bir dahaki sefere elini kaldır, öğretmenine sor. O anlatınca bütün sınıf yararlanır.', kagit: ['hatirlat', 'Anlamadığım yerde elimi kaldıracağım.']},
  uyari_tartis: {soz: 'Tartışma her yerde olur, önemli olan nasıl çözdüğünüz. Onunla konuştun mu?', cevap: [['Konuştuk, barıştık.', 'uyari_baris'], ['Hâlâ küsüz.', 'uyari_kus']]},
  uyari_baris: {soz: 'İşte bu! Barışmak cesaret ister. Uyarıya gerek kalmadı. Haydi, arkadaşın seni bekliyordur.', veda: 'Teşekkür ederim öğretmenim!'},
  uyari_kus: {soz: 'İlk adımı sen at. "Konuşabilir miyiz?" demen yeter. Olmazsa ikiniz birlikte gelin, beraber konuşuruz.', kagit: ['hatirlat', 'İlk adım: "Konuşabilir miyiz?"'], veda: 'Deneyeceğim öğretmenim.'},
  // "Ben yapmadım" diyene hemen inanmaz (kullanıcı istedi): en az üç soru sorar, çelişkiyi yakalar. Sözleri tutarlı olan sonunda aklanır (sor_temiz, din_temiz); suçsuz çocuk kabul etmeye zorlanmasın.
  uyari_degil: {soz: 'Dur bakalım, bu kadar çabuk "yapmadım" deme. Koridorda koşanlar vardı, ayak seslerini duydum. Sen o sırada neredeydin?', cevap: [['Koridordaydım ama yürüyordum.', 'sor_yuru'], ['Sınıftaydım öğretmenim.', 'sor_sinif'], ['Hatırlamıyorum…', 'sor_unuttu']]},
  sor_yuru: {soz: 'Yürüyordun demek. Peki neden nefes nefesesin? Yanakların da al al olmuş.', cevap: [['Merdiven çıktım, ondandır.', 'sor_merdiven'], ['Şey… Biraz hızlı yürüdüm.', 'sor_hizli'], ['Tamam, koşan bendim.', 'sor_itiraf']]},
  sor_sinif: {soz: 'Sınıftaydın, güzel. O zaman sesleri sen de duymuşsundur. Kaç kişi koşuyordu?', cevap: [['Dört kişiydik… Yani dört kişiydiler!', 'sor_kacirdi'], ['Kapı kapalıydı, duymadım.', 'sor_kapi'], ['Tamam, sınıfta değildim.', 'sor_itiraf']]},
  sor_unuttu: {soz: 'Daha az önce oldu, bu kadar çabuk unutulmaz. Acele etme, düşün, sonra söyle: koşan sen miydin?', cevap: [['Evet öğretmenim, bendim.', 'sor_itiraf'], ['Ben değildim, arkadaşlarım koştu.', 'sor_isim']]},
  sor_merdiven: {soz: 'Merdiven de insanı yorar, olabilir. Peki nöbetçi öğretmene sorsam o da aynısını söyler mi?', cevap: [['Söyler, beni yürürken gördü.', 'sor_temiz'], ['Şey… Sormasanız olur mu?', 'sor_sormasan']]},
  sor_kacirdi: {soz: '"Dört kişiydik" dedin, duydum! Demek sen de aralarındaydın. Şimdi baştan anlat bakalım.', cevap: [['Evet, yarışıyorduk. Özür dilerim.', 'sor_itiraf'], ['Dilim sürçtü öğretmenim!', 'sor_dil']]},
  sor_kapi: {soz: 'Kapı kapalıydı demek. Öğretmenin seni sınıfta gördü mü? Birazdan ona da soracağım.', cevap: [['Gördü, sorabilirsiniz.', 'sor_temiz'], ['Şey… Aslında koridordaydım.', 'sor_itiraf']]},
  sor_isim: {soz: 'Hemen arkadaşlarını öne sürdün. Ben seni soruyorum. Onlar koşarken sen ne yapıyordun?', cevap: [['Arkalarından yetişmeye çalışıyordum…', 'sor_arkadan'], ['Kenarda durup bekledim.', 'sor_temiz']]},
  sor_hizli: {soz: 'Biraz hızlı yürümek mi? Biz ona koşmak diyoruz! Uyarı kâğıdını yazdım. Doğruyu baştan söyle, ikimiz de yorulmayalım.', kagit: ['uyari', '"Hızlı yürümek" de koşmaktır. Koridorda yürüyecek.'], veda: 'Haklısınız öğretmenim, koştum.'},
  sor_sormasan: {soz: 'Demek sormama gerek kalmadı! Uyarı kâğıdını yazdım. Doğruyu hemen söylersen sana daha çok güvenirim, bunu unutma.', kagit: ['uyari', 'Koridorda koştu. Doğruyu hemen söyleyecek.'], veda: 'Unutmam öğretmenim, özür dilerim.'},
  sor_dil: {soz: 'Dil bazen doğruyu ağzından kaçırır! Uyarı kâğıdını yazdım. Hatanı saklaman, koşmandan daha çok üzdü beni. Bir daha saklama.', kagit: ['uyari', 'Koridorda koştu. Hatasını saklamayacak.'], veda: 'Bir daha saklamam öğretmenim.'},
  sor_arkadan: {soz: '"Yetişmeye çalışıyordum" demek, "ben de koştum" demek! Uyarı kâğıdını yazdım. Bundan sonra önce kendi yaptığını söyle.', kagit: ['uyari', 'Koridorda koştu. Önce kendi yaptığını söyleyecek.'], veda: 'Tamam öğretmenim, ben de koştum.'},
  sor_itiraf: {soz: 'İşte bunu bekliyordum. Keşke ilk sorduğumda söyleseydin. Hata yapılır ama saklanmaz. Uyarı kâğıdını yazdım, koridorda koşmak yok.', kagit: ['uyari', 'Koridorda koştu. Doğruyu baştan söyleyecek.'], veda: 'Özür dilerim, bir daha olmaz.'},
  sor_temiz: {soz: 'Sorduğum her şeye açık cevap verdin, sözlerin birbirini tutuyor. Sana inanıyorum, kâğıt yok. Çok sordum ama doğruyu böyle buluyoruz.', veda: 'Önemli değil öğretmenim, iyi günler!'},

  // Dersin huzurunu bozdu, öğretmeni gönderdi: önce uyarıcı konuşma, sonra tavsiye ve uyarı kâğıdı. Her yolu uyarı kâğıdıyla biter (kullanıcı istedi); yalnız sorguda sözleri tutarlı çıkan aklanır (din_temiz).
  ders: {soz: 'Demek ders bölündü. Açıkça söylemen doğru oldu. Şimdi anlat bakalım, derste ne yaptın?', cevap: [['Arkadaşımla konuştum.', 'ders_konus'], ['Şaka yaptım, herkes güldü.', 'ders_saka'], ['Arkadaşımı rahatsız ettim.', 'ders_rahatsiz'], ['Yerimden kalkıp dolaştım.', 'ders_dolas'], ['Öğretmenimin sözünü kestim.', 'ders_kes'], ['Ben bir şey yapmadım öğretmenim!', 'ders_celiski']]},
  ders_celiski: {soz: 'Az önce "dersin huzurunu bozdum" dedin, şimdi "bir şey yapmadım" diyorsun. Hangisi doğru? Seni göndermeden hemen önce ne oldu?', cevap: DERS_ONCE},
  ders_inkar: {soz: 'Öyle mi? Öğretmenin durup dururken kimseyi buraya göndermez. Seni göndermeden hemen önce ne oldu?', cevap: DERS_ONCE},
  din_birden: {soz: 'Hiçbir şey yokken birden kızdı, öyle mi? Şimdi öğretmenine sorsam bana ne anlatır?', cevap: [['Konuştuğumu anlatır…', 'din_itiraf'], ['Şaka yaptığımı anlatır…', 'din_itiraf'], ['Sorun öğretmenim, ben yapmadım.', 'din_sor']]},
  din_itiraf: {soz: 'Hah, şimdi oldu! Baştan söyleseydin bu kadar sormazdım. Haydi, hiçbir şey saklamadan anlat: ne yaptın?', cevap: [['Arkadaşımla konuştum.', 'ders_konus'], ['Şaka yaptım, herkes güldü.', 'ders_saka'], ['Yerimden kalkıp dolaştım.', 'ders_dolas'], ['Öğretmenimin sözünü kestim.', 'ders_kes']]},
  din_herkes: {soz: 'Herkes konuşuyorsa öğretmenin neden yalnız seni gönderdi?', cevap: [['En çok benim sesim çıkmıştır…', 'din_ses'], ['Bilmiyorum, bana taktı.', 'din_takti'], ['Tamam, ben başlattım.', 'ders_basla']]},
  din_takti: {soz: 'Böyle hissetmiş olabilirsin. Ama ben olanı soruyorum: öğretmenin seni son kez uyardığında ne yapıyordun?', cevap: [['Hâlâ konuşuyordum…', 'din_son'], ['Arkama dönmüştüm…', 'din_son'], ['Beni hiç uyarmadı ki.', 'din_sor']]},
  din_arkadas: {soz: 'Hemen arkadaşını öne sürdün. Onu da çağırsam senin için ne söyler?', cevap: [['"O da yaptı" der…', 'din_ikisi'], ['Aslında birlikte yaptık.', 'din_ikisi'], ['Benim yapmadığımı söyler.', 'din_sor']]},
  din_sor: {soz: 'Peki, telefonu kaldırıyorum, öğretmenine soracağım. Son kez soruyorum: bana söylemek istediğin bir şey var mı?', cevap: [['Durun! Ben de konuşmuştum…', 'din_dur'], ['Yok, sorabilirsiniz öğretmenim.', 'din_temiz']]},
  din_ses: {soz: 'İşte gerçek ortaya çıktı! Herkes konuşsa da sen kendi sesinden sorumlusun. Uyarı kâğıdını yazdım. Bir dahaki sefere ilk susan sen ol.', kagit: ['uyari', 'Derste yüksek sesle konuştu. Önce kendisi susacak.'], veda: 'Tamam öğretmenim, ilk ben susacağım.'},
  din_son: {soz: 'Demek seni daha önce de uyarmış, sen durmamışsın! Uyarı kâğıdını yazdım. Öğretmenin bir kez söyleyince dur, ikincisine gerek kalmasın.', kagit: ['uyari', 'Uyarılınca durmadı. Bundan sonra ilk sözde duracak.'], veda: 'Haklısınız öğretmenim, özür dilerim.'},
  din_ikisi: {soz: 'Demek iki kişiydiniz. Arkadaşını göstermek kolay, kendi payını söylemek cesaret ister. Uyarı kâğıdını yazdım, onunla da konuşacağım.', kagit: ['uyari', 'Arkadaşıyla dersi böldü. Kendi payını söyleyecek.'], veda: 'Özür dilerim öğretmenim, ben de yaptım.'},
  din_dur: {soz: 'Kapattım telefonu. Keşke son dakikayı beklemeseydin. Uyarı kâğıdını yazdım. Doğruyu baştan söylersen işimiz hep kolay olur.', kagit: ['uyari', 'Derste konuştu. Doğruyu baştan söyleyecek.'], veda: 'Bir daha saklamam öğretmenim.'},
  din_temiz: {soz: 'Sordum, bir yanlış anlama olmuş. Doğruyu söylüyormuşsun, kâğıt yok. Seni çok sorguladım ama gerçeği böyle buluyoruz. Haydi dersine!', veda: 'Bana inandığınız için teşekkür ederim.'},
  ders_pay: {soz: 'Başkaları da yapmış olabilir, onlarla da konuşurum. Ama şimdi karşımda sen varsın. Senin payın neydi?', cevap: [['Ben de arkadaşımla konuştum.', 'ders_konus'], ['Ben de şaka yaptım.', 'ders_saka'], ['Aslında ben başlattım.', 'ders_basla']]},
  ders_basla: {soz: 'Bunu söylemek kolay değil, dürüstlüğün için sağ ol. Ama sen başlatınca bütün sınıf dersten koptu. Bunu nasıl düzelteceksin?', cevap: [['Öğretmenimden özür dileyeceğim.', 'ders_ozur'], ['Bir daha başlatmayacağım.', 'ders_ilk']]},
  ders_ozur: {soz: 'Doğru yerden başlıyorsun. Özrün, yarın aynı şeyi yapmazsan değerli olur. Uyarı kâğıdını yazdım, öğretmenine ver.', kagit: ['uyari', 'Dersi böldü. Özür dileyecek, bir daha yapmayacak.'], veda: 'Hemen özür dileyeceğim öğretmenim.'},
  ders_ilk: {soz: 'Güzel. Sınıf dağılırken ilk susan sen ol, ötekiler sana uyar. Uyarı kâğıdını yazdım. Bir daha bu yüzden gelme, olur mu?', kagit: ['uyari', 'Dersi böldü. Bundan sonra ilk susan kendisi olacak.'], veda: 'Olur öğretmenim, söz.'},
  ders_konus: {soz: 'Sen konuşurken arkadaşların öğretmenini duyamadı. Dersi dinlemek onların hakkı, bunu ellerinden alamazsın. Neden konuştun?', cevap: [['Canım sıkılmıştı.', 'ders_sikil'], ['Aklıma bir şey geldi, söyledim.', 'ders_akil'], ['Konuyu anlamadım, koptum.', 'ders_koptum']]},
  ders_sikil: {soz: 'Sıkılabilirsin ama dersi bölemezsin. Sıkılınca not al ya da bir soru sor, zaman çabuk geçer. Uyarı kâğıdını yazdım, tekrarı olmasın.', kagit: ['uyari', 'Derste konuştu. Sıkılınca not alacak, soru soracak.'], veda: 'Bir daha olmayacak öğretmenim.'},
  ders_akil: {soz: 'Aklına geleni defterinin köşesine yaz, teneffüste anlat. Hem unutmazsın hem ders bölünmez. Uyarı kâğıdını yazdım. Anlaştık mı?', kagit: ['uyari', 'Derste konuştu. Aklına geleni yazıp teneffüste anlatacak.'], veda: 'Anlaştık öğretmenim.'},
  ders_koptum: {soz: 'O an arkadaşına değil, öğretmenine soracaksın. Parmağını kaldır, yeter. Uyarı kâğıdını yazdım. Önce özür dile, sonra konuyu sor.', kagit: ['uyari', 'Derste konuştu. Anlamadığını öğretmenine soracak.'], veda: 'Tamam öğretmenim, ona soracağım.'},
  ders_saka: {soz: 'Güldürmek güzel ama ders bölündü, öğretmenin konuyu anlatamadı. Bunu yapmadan önce düşünmen gerekirdi. Şakanın yeri neresi?', cevap: [['Teneffüs öğretmenim.', 'ders_teneffus'], ['Herkes gülünce hoşuma gitti.', 'ders_ilgi']]},
  ders_teneffus: {soz: 'Doğru. Şakanı teneffüse sakla, bana da anlat, birlikte gülelim. Ama bugün ders bölündü, uyarı kâğıdını yazdım. Tekrarı olmasın.', kagit: ['uyari', 'Şakayla dersi böldü. Şakalarını teneffüse saklayacak.'], veda: 'Teneffüse saklayacağım öğretmenim.'},
  ders_ilgi: {soz: 'Anlıyorum, ilgi herkesin hoşuna gider. Ama bunu dersi bölerek değil, derse katılarak kazan. Uyarı kâğıdını yazdım, bu son olsun.', kagit: ['uyari', 'Şakayla dersi böldü. Bundan sonra derse katılacak.'], veda: 'Son olacak öğretmenim, söz.'},
  ders_rahatsiz: {soz: 'Bunu ciddiye alıyorum. Sınıfta herkes rahat ve güvende olmalı. Aynısını sana yapsalar ne hissederdin?', cevap: [['Çok üzülürdüm.', 'ders_empati'], ['Kızardım öğretmenim.', 'ders_empati'], ['Ama ben şaka yapmıştım.', 'ders_gulmek']]},
  ders_empati: {soz: 'Arkadaşın da öyle hissetti. Önce ondan, sonra öğretmeninden özür dile. Canın sıkılınca ona değil, bana gel. Uyarı kâğıdını yazdım.', kagit: ['uyari', 'Arkadaşını rahatsız etti. Özür dileyecek.'], veda: 'Özür dileyeceğim öğretmenim.'},
  ders_gulmek: {soz: 'Karşındaki gülmüyorsa o şaka değildir, bunu unutma. Yüzüne bak, gülmüyorsa dur. Uyarı kâğıdını yazdım, ilk işin özür dilemek olsun.', kagit: ['uyari', 'Arkadaşını rahatsız etti. Gülmüyorsa duracak.'], veda: 'Anladım öğretmenim, özür dileyeceğim.'},
  ders_dolas: {soz: 'Sen dolaşınca bütün gözler sana döner, ders durur. Üstelik birine çarpıp düşebilirsin. Neden kalktın?', cevap: [['Yerimde duramadım.', 'ders_enerji'], ['Kalem almaya gittim.', 'ders_kalem']]},
  ders_enerji: {soz: 'Olur, bazen insan yerinde duramaz. O zaman izin iste: tahtayı silersin, kitap dağıtırsın. Uyarı kâğıdını yazdım, izinsiz kalkmak yok.', kagit: ['uyari', 'İzinsiz kalktı. Hareket etmek isterse izin isteyecek.'], veda: 'Bundan sonra izin isteyeceğim.'},
  ders_kalem: {soz: 'Kalemini ders başlamadan hazırla. Unutursan parmağını kaldır, izin iste. Uyarı kâğıdını yazdım, tekrarını görmeyeyim.', kagit: ['uyari', 'İzinsiz kalktı. Kalemini dersten önce hazırlayacak.'], veda: 'Tamam öğretmenim, hazırlayacağım.'},
  ders_kes: {soz: 'Söz kesilince öğretmenin ne diyeceğini unutur, arkadaşların da konuyu kaçırır. Söyleyecek sözün varsa ne yapmalıydın?', cevap: [['Parmak kaldırmalıydım.', 'ders_parmak'], ['Kaldırdım ama beni görmedi.', 'ders_bekle']]},
  ders_parmak: {soz: 'Doğrusunu biliyorsun, demek ki yapabilirsin. Bundan sonra önce parmak, sonra söz. Uyarı kâğıdını yazdım, bir daha olmasın.', kagit: ['uyari', 'Söz kesti. Önce parmak kaldıracak, sonra konuşacak.'], veda: 'Bir daha olmayacak öğretmenim.'},
  ders_bekle: {soz: 'Görmediyse biraz bekle, yeniden kaldır. Sıra sana da gelir. Uyarı kâğıdını yazdım, sınıfa dönünce öğretmeninden özür dile.', kagit: ['uyari', 'Söz kesti. Sırasını bekleyecek.'], veda: 'Tamam öğretmenim, beklerim.'},

  // Kavga
  kavga: {soz: 'Önce derin bir nefes al. İkiniz de iyi misiniz, canı yanan var mı?', cevap: [['İyiyiz, yalnızca bağırıştık.', 'kavga_neden'], ['Biraz itiştik ama kimse yaralanmadı.', 'kavga_itis'], ['Canım acıyor öğretmenim.', 'kavga_aci']]},
  kavga_aci: {soz: 'O zaman önce revir, konuşmayı sonra yaparız. Nöbetçi öğretmen seninle gelsin. Arkadaşına da ben bakacağım.', kagit: ['revir', 'Nöbetçi öğretmenle revire gidecek.'], not: OI_REVIR_NOT},
  kavga_neden: {soz: 'Kimsenin canı yanmamış, sevindim. Peki kavga neden çıktı?', cevap: [['Oyunda sıra yüzünden.', 'kavga_sira'], ['Bana lakap taktı.', 'kavga_lakap'], ['Birbirimizi yanlış anladık.', 'kavga_yanlis'], ['Aslında ben başlattım.', 'kavga_ben']]},
  kavga_itis: {soz: 'Dürüst olduğun için teşekkür ederim. Ama itişmek hiçbir şeyi çözmez, birinizin canı yanabilirdi. Kavga neden çıktı?', cevap: [['Oyunda sıra yüzünden.', 'kavga_sira'], ['Bana lakap taktı.', 'kavga_lakap'], ['Birbirimizi yanlış anladık.', 'kavga_yanlis'], ['Aslında ben başlattım.', 'kavga_ben']]},
  kavga_sira: {soz: 'Ah, şu sıra kavgası! Bir dahaki sefere nasıl çözersiniz?', cevap: [['Taş kâğıt makas yaparız.', 'kavga_oyun'], ['Oyundan önce sırayı konuşuruz.', 'kavga_kural']]},
  kavga_oyun: {soz: 'Adil ve hızlı, sevdim! Ama sonuca ikiniz de uyacaksınız. Haydi git, önce barışın, sonra oynayın.', kagit: ['hatirlat', 'Sıra kavgası yok, taş kâğıt makas var!']},
  kavga_kural: {soz: 'Kuralı baştan konuşan takım daha az tartışır, daha çok oynar. Kâğıda yazdım, arkadaşına da göster.', kagit: ['hatirlat', 'Önce kuralı konuşuruz, sonra oynarız.']},
  kavga_lakap: {soz: 'Lakap takılması insanı üzer, kırılman çok doğal. Üzüldüğünü ona söyledin mi?', cevap: [['Söyledim ama devam ediyor.', 'kavga_devam'], ['Hayır, ben de ona bağırdım.', 'kavga_soyle']]},
  kavga_devam: {soz: 'O zaman iş bende. Arkadaşınla ben konuşacağım. Bana gelmekle çok doğru yaptın, yalnız değilsin.', not: 'Bu bir oyun. Gerçekten böyle bir şey yaşıyorsan bugün güvendiğin bir büyüğüne anlat.', veda: 'Teşekkür ederim öğretmenim, rahatladım.'},
  kavga_soyle: {soz: 'Bağırınca söz kaybolur. Sakin sakin "Bana öyle deme, üzülüyorum" de. Yine yaparsa doğru bana gel.', kagit: ['hatirlat', '"Bana öyle deme, üzülüyorum."']},
  kavga_yanlis: {soz: 'Kavgaların çoğu yanlış anlamadan çıkar. Birbirinizi dinlediniz mi?', cevap: [['Hayır, aynı anda konuştuk.', 'kavga_dinle'], ['Ben dinledim, o dinlemedi.', 'kavga_birlikte']]},
  kavga_dinle: {soz: 'Şöyle yapın: biri anlatırken öbürü yalnız dinlesin, sonra değişin. İki dakika yeter. Dene bakalım!', kagit: ['hatirlat', 'Biri anlatır, öbürü dinler. Sonra değişiriz.']},
  kavga_birlikte: {soz: 'O zaman teneffüste ikiniz birlikte gelin. Önce biri anlatır, sonra öbürü. Hakemlik bende!', veda: 'Tamam öğretmenim, onu da getiririm.'},
  kavga_ben: {soz: 'Bunu söylemek cesaret ister. Şimdi ne yapmak istersin?', cevap: [['Özür dilemek istiyorum.', 'kavga_ozur'], ['Söze nasıl başlayacağımı bilmiyorum.', 'kavga_basla']]},
  kavga_ozur: {soz: 'İçinden geldiği gibi söyle, sonra "Barıştık mı?" diye sor. Uyarı kâğıdı yazmıyorum, sana güveniyorum.', veda: 'Hemen gidiyorum öğretmenim.'},
  kavga_basla: {soz: 'Üç cümle yeter: "Sana bağırdım. Özür dilerim. Barışalım mı?" Kâğıda yazdım, cebinde dursun.', kagit: ['hatirlat', '"Sana bağırdım. Özür dilerim. Barışalım mı?"']},

  // Kayıp para
  para: {soz: 'Üzülme, birlikte düşünelim. Paran neredeydi?', cevap: [['Cebimdeydi.', 'para_cep'], ['Çantamdaydı.', 'para_canta'], ['Hatırlamıyorum.', 'para_iz']]},
  para_cep: {soz: 'Cepten en çok koşarken düşer. Bugün bahçede koştun mu?', cevap: [['Evet, kovalamaca oynadık.', 'para_bahce'], ['Hayır, hep sınıftaydım.', 'para_ac']]},
  para_bahce: {soz: 'Bir arkadaşınla oynadığınız yerlere bakın. Danışmada Kenan Abi\'ye de sor, belki bulan ona bırakmıştır.', kagit: ['hatirlat', 'Bahçeye bakacağım, Kenan Abi\'ye soracağım.']},
  para_canta: {soz: 'Bütün gözlerine baktın mı? Küçük gözler saklambacı sever!', cevap: [['Ön göze bakmadım!', 'para_goz'], ['Hepsine baktım, yok.', 'para_ac'], ['Galiba biri aldı.', 'para_suc']]},
  para_goz: {soz: 'Git bir de oraya bak. Bulamazsan yine gel. Bundan sonra paranı hep aynı göze koy, elin kendiliğinden bulur.', kagit: ['hatirlat', 'Param hep aynı gözde duracak.']},
  para_suc: {soz: 'Görmediğimiz bir şey için kimseyi suçlamayalım. Önce her yere bakalım. Çıkmazsa bana gel, ben ilgilenirim.', kagit: ['hatirlat', 'Önce iyice arayacağım, kimseyi suçlamayacağım.']},
  para_iz: {soz: 'Bugün gezdiğin yerleri sırayla düşün: servis, sınıf, kantin, bahçe… En son nerede para harcadın?', cevap: [['Kantinde.', 'para_kantin'], ['Hiç harcamadım.', 'para_ac']]},
  para_kantin: {soz: 'O zaman önce Aydın Abi\'ye sor. Belki para üstünü tezgâhta unuttun. Alınca hemen cüzdanına koy.', kagit: ['hatirlat', 'Aydın Abi\'ye para üstünü soracağım.']},
  para_ac: {soz: 'Aramaya devam ederiz. Peki o parayla yemek mi alacaktın? Karnın aç kalmasın.', cevap: [['Evet, karnım aç.', 'para_yemek'], ['Hayır, karnım tok.', 'para_tok']]},
  para_yemek: {soz: 'Aç kalmak yok! Sana yemek kâğıdı yazdım, git karnını doyur. Afiyet olsun.', kagit: ['yemek', 'Parasını kaybetti. Yemeğe girebilir.']},
  para_tok: {soz: 'Güzel. Akşam ailene de anlat, çekinme, herkesin başına gelir. Bulunursa sana haber veririm.', veda: 'Tamam öğretmenim, teşekkür ederim.'},

  // Kayıp kantin kartı
  kart: {soz: 'Kantin kartını mı kaybettin? En son ne zaman kullandın?', cevap: [['Bugün kantinde.', 'kart_kantin'], ['Dün kullanmıştım.', 'kart_dun'], ['Bilmiyorum, içinde param da vardı.', 'kart_para']]},
  kart_kantin: {soz: 'Tezgâhta kalmış olabilir. Önce Aydın Abi\'ye sor, sonra danışmada Kenan Abi\'ye.', kagit: ['hatirlat', 'Önce Aydın Abi, sonra Kenan Abi.']},
  kart_dun: {soz: 'Dün giydiğin montun cebine baktın mı? Kartlar en çok orada saklanır! Peki bugün ne yiyeceksin?', cevap: [['Bilmiyorum öğretmenim.', 'kart_yemek'], ['Evden yemek getirdim.', 'kart_ev']]},
  kart_yemek: {soz: 'Düşünme, kâğıdını yazdım. Bugün bununla yersin, akşam evde montuna bakarsın.', kagit: ['yemek', 'Kantin kartını kaybetti. Yemeğe girebilir.']},
  kart_ev: {soz: 'Harika, karnın tok olacak. Akşam ailene haber ver. Kart evden çıkmazsa yarın gel, birlikte bakarız.', veda: 'Tamam öğretmenim, teşekkür ederim.'},
  kart_para: {soz: 'O zaman ailenin de haberi olsun. Aramak ister misin?', cevap: [['Evet, aramak istiyorum.', 'ara_izin'], ['Önce bir kez daha bakayım.', 'kart_ara']]},
  kart_ara: {soz: 'Peki. Acele etmeden sırayla bak: mont cebi, çanta gözü, sıra altı. Bulamazsan yine gel.', kagit: ['hatirlat', 'Mont cebi, çanta gözü, sıra altı: hepsine bak!']},

  // İzin: aileyi arama ve erken çıkma
  izin: {soz: 'Ne izni istiyorsun bakalım?', cevap: [['Annemi aramak istiyorum.', 'ara'], ['Babamı aramak istiyorum.', 'ara'], ['Bugün erken çıkacağım.', 'cikis'], ['Dolabımı açamıyorum.', 'izin_dolap']]},
  izin_dolap: {soz: 'Onun için izin gerekmez. Master anahtar danışmada, Kenan Abi\'de. Ondan iste, eşyanı al, sonra anahtarı geri ver.', veda: 'Hemen soruyorum, teşekkür ederim öğretmenim.'},
  ara: {soz: 'Olur. Önce bir sorayım: neden aramak istiyorsun?', cevap: [['Ödevimi evde unuttum.', 'ara_odev'], ['Kendimi iyi hissetmiyorum.', 'ara_hasta'], ['Beni kimin alacağını soracağım.', 'ara_izin'], ['Sesini duymak istiyorum.', 'ara_ses']]},
  ara_izin: {soz: 'Tamam, arama iznini yazdım. Kâğıdı danışmadaki Kenan Abi\'ye göster, o seni aratır. Kısa konuş, dersin kaçmasın.', kagit: ['ara', 'Danışmadan ailesini arayabilir.']},
  ara_ses: {soz: 'Ne güzel bir sebep! Kısa bir "seni seviyorum" yeter de artar. İznini yazdım, Kenan Abi\'ye göster.', kagit: ['ara', 'Ailesiyle kısa bir görüşme yapabilir.']},
  ara_odev: {soz: 'Bunun için kimseyi yormayalım. Öğretmenine doğruyu söyle, yarın getir. Yine de aramak ister misin?', cevap: [['Haklısınız, öğretmenime söylerim.', 'ara_vazgec'], ['Evet, haber vermek istiyorum.', 'ara_izin']]},
  ara_vazgec: {soz: 'Sorumluluk işte budur. Akşam çantanı hazırlarken önce ödevini koy.', kagit: ['hatirlat', 'Ödevimi akşamdan çantama koyacağım.']},
  ara_hasta: {soz: 'O zaman önce revir. Sana baksınlar, gerekirse aileni oradan ararız. Geçmiş olsun.', kagit: ['revir', 'Revire gidebilir. Gerekirse ailesi aranacak.'], not: OI_REVIR_NOT},
  cikis: {soz: 'Erken çıkman için ailenin okula haber vermesi gerekir. Haber verdiler mi?', cevap: [['Evet, sabah aradılar.', 'cikis_kim'], ['Annem danışmada bekliyor.', 'cikis_veli'], ['Hayır ama çıkmam gerekiyor.', 'cikis_olmaz']]},
  cikis_kim: {soz: 'Baktım, haber gelmiş. Seni kim alacak?', cevap: [['Annem ya da babam.', 'cikis_veli'], ['Kendim gideceğim.', 'cikis_yalniz']]},
  cikis_veli: {soz: 'Tamam. Çıkış kâğıdını yazdım, danışmada Kenan Abi\'ye göster. Bugün ne işlendiğini arkadaşına sormayı unutma!', kagit: ['cikis', 'Velisiyle birlikte çıkabilir.']},
  cikis_yalniz: {soz: 'Ders saatinde tek başına çıkamazsın, bu senin güvenliğin için. Bir büyüğün gelsin, kâğıdını o zaman yazarım.', veda: 'Tamam öğretmenim, beklerim.'},
  cikis_olmaz: {soz: 'Habersiz çıkmak olmaz, seni merak ederiz. Önce ailenle konuşalım. Arama izni yazayım mı?', cevap: [['Evet, lütfen.', 'ara_izin'], ['Gerek yok, dersime döneyim.', 'cikis_ders']]},
  cikis_ders: {soz: 'Peki. Bir sıkıntın olursa kapım açık. Haydi, iyi dersler!', veda: 'Teşekkür ederim öğretmenim!'},

  // Kayıp eşya
  kayip: {soz: 'Üzülme, buluruz. Neyi kaybettin?', cevap: [['Montumu.', 'kayip_yer'], ['Kalem kutumu.', 'kayip_yer'], ['Suluğumu.', 'kayip_yer']]},
  kayip_yer: {soz: 'En son nerede gördüğünü hatırlıyor musun?', cevap: [['Bahçede.', 'kayip_bahce'], ['Sınıfta.', 'kayip_sinif'], ['Hiç hatırlamıyorum.', 'kayip_yok']]},
  kayip_bahce: {soz: 'Önce banklara ve saha kenarlarına bak. Bulamazsan nöbetçi öğretmene sor. Eşyana adını yazarsan bulan hemen getirir.', kagit: ['hatirlat', 'Eşyalarımın içine adımı yazacağım.']},
  kayip_sinif: {soz: 'Sıranın altına, askıya, bir de dolabına bak. Çoğu eşya oradan çıkar! Bulunca içine adını yaz.', kagit: ['hatirlat', 'Sıranın altı, askı, dolap: hepsine bak!']},
  kayip_yok: {soz: 'O zaman bugünü sondan başa düşün: en son hangi dersteydin, ondan önce neredeydin? Dedektif gibi geri git.', kagit: ['hatirlat', 'Günümü sondan başa düşüneceğim.'], veda: 'Dedektif iş başında! Teşekkürler öğretmenim.'},

  // Danışma
  danis: {soz: 'Tabii, bunun için buradayım. Konu ne?', cevap: [['Çalışıyorum ama unutuyorum.', 'danis_unut'], ['Derste soru sormaya çekiniyorum.', 'danis_cekin'], ['Bir arkadaşım bana kötü davranıyor.', 'danis_kirgin'], ['Bir kulüp fikrim var.', 'danis_kulup']]},
  danis_unut: {soz: 'Nasıl çalışıyorsun?', cevap: [['Sınavdan önceki gün, uzun uzun.', 'danis_azar'], ['Okuyorum ama soru çözmüyorum.', 'danis_soru']]},
  danis_azar: {soz: 'Her gün on beş dakika, bir gün üç saatten daha iyidir. Bir hafta dene, sonra gel anlat bana.', kagit: ['hatirlat', 'Her gün on beş dakika tekrar.']},
  danis_soru: {soz: 'Bisikleti okuyarak öğrenemezsin, sürmen gerekir. Ders de öyle: oku, kapat, soruyu kendin çöz.', kagit: ['hatirlat', 'Oku, kapat, kendin çöz.']},
  danis_cekin: {soz: 'Senin merak ettiğini başka arkadaşların da merak ediyordur. Hangisi sana daha kolay gelir?', cevap: [['Ders bitince yanına gidip sormak.', 'danis_sonra'], ['Soruyu deftere yazıp göstermek.', 'danis_yaz']]},
  danis_sonra: {soz: 'Çok güzel bir başlangıç. Bir kez sorunca gerisi kolay gelir. Bugün bir tane sor, olur mu?', kagit: ['hatirlat', 'Bugün bir soru soracağım.']},
  danis_yaz: {soz: 'Harika fikir. Yazınca soru da netleşir. Öğretmenin buna çok sevinecek.', kagit: ['hatirlat', 'Sorularımı deftere yazacağım.']},
  danis_kirgin: {soz: 'Bunu anlattığın için teşekkür ederim, çok doğru yaptın. Bu senin suçun değil.', cevap: [['Ne yapmalıyım?', 'danis_yardim']]},
  danis_yardim: {soz: 'Yalnız kalma. Sınıf öğretmenine, rehber öğretmenine ya da ailene anlat. Biz büyükler bunun için varız, birlikte çözeriz.', not: 'Bu bir oyun. Gerçekten böyle bir şey yaşıyorsan bugün güvendiğin bir büyüğüne anlat.', veda: 'Anlatacağım öğretmenim, teşekkür ederim.'},
  danis_kulup: {soz: 'Fikirleri severim! Ne kulübü düşünüyorsun?', cevap: [['Robotik kulübü 🤖', 'danis_fikir'], ['Doğa kulübü 🌱', 'danis_fikir'], ['Zekâ oyunları kulübü 🧩', 'danis_fikir']]},
  danis_fikir: {soz: 'Kulağa çok güzel geliyor. Bir sayfaya yaz: ne yapacaksınız, kimler katılacak, size ne lazım? Sonra öğretmeninle konuş.', kagit: ['hatirlat', 'Kulüp planı: Ne? Kimler? Ne lazım?']},

  // Güzel haber ve selam
  haber: {soz: 'Yüzünden belli, gülüyorsun! Anlat çabuk.', cevap: [['Sınavım çok güzel geçti!', 'haber_sinav'], ['Takımımız maçı kazandı!', 'haber_mac'], ['Bugün birine yardım ettim.', 'haber_yardim'], ['Sınıfça bahçeyi süsledik!', 'haber_bahce']]},
  haber_sinav: {soz: 'Tebrik ederim! Nasıl başardın?', cevap: [['Her gün biraz tekrar ettim.', 'haber_yontem'], ['Arkadaşlarımla birlikte çalıştık.', 'haber_birlikte']]},
  haber_yontem: {soz: 'Demek yöntemin işe yarıyor, aynen devam! Bu kâğıdı ailene de göster.', kagit: ['tebrik', 'Düzenli çalıştı, emeğinin karşılığını aldı.']},
  haber_birlikte: {soz: 'Birlikte öğrenmek en güzeli. Arkadaşlarını da benim için tebrik et!', kagit: ['tebrik', 'Arkadaşlarıyla birlikte çalıştı ve başardı.']},
  haber_mac: {soz: 'Vay, şampiyonlar! Rakip takımı da tebrik ettiniz mi?', cevap: [['Evet, hepsinin elini sıktık.', 'haber_centilmen'], ['Heyecandan unuttuk!', 'haber_unut']]},
  haber_centilmen: {soz: 'İşte buna centilmenlik derim. Bu, kupadan bile değerli. Tebrikler!', kagit: ['tebrik', 'Hem kazandı hem rakibini tebrik etti.']},
  haber_unut: {soz: 'Olur, ama geç kalmış sayılmazsınız. Şimdi gidip tebrik edin, asıl zafer o. Tebrikler!', kagit: ['tebrik', 'Takımı maçı kazandı.'], veda: 'Hemen gidiyorum öğretmenim!'},
  haber_yardim: {soz: 'Günün en güzel haberi bu! Yardım edince sen ne hissettin?', cevap: [['Çok mutlu oldum.', 'haber_iyilik'], ['O gülünce ben de güldüm.', 'haber_iyilik']]},
  haber_iyilik: {soz: 'İyilik böyle bir şey, bulaşıcıdır. Bunu yazıya dökmek lazım. Al bakalım tebrik kâğıdını!', kagit: ['tebrik', 'Bugün birinin yüzünü güldürdü.']},
  haber_bahce: {soz: 'Pencereden gördüm, pırıl pırıl olmuş! Birlikte yapınca daha güzel oluyor, değil mi?', cevap: [['Evet, herkes yardım etti.', 'haber_ekip'], ['Yarın daha da güzel olacak!', 'haber_ekip']]},
  haber_ekip: {soz: 'Bütün sınıfını tebrik ederim. Bu kâğıdı panonuza asın!', kagit: ['tebrik', 'Sınıfça bahçeyi güzelleştirdiler.']},
  selam: {soz: 'Ne güzel, hoş geldin! Kapım her zaman açık. Nasıl gidiyor?', cevap: [['Çok iyi, teşekkür ederim.', 'selam_iyi'], ['Bugün biraz yorgunum.', 'selam_yorgun'], ['Siz nasılsınız öğretmenim?', 'selam_siz']]},
  selam_iyi: {soz: 'Sevindim. Bahçede kar var, montunun önünü kapat. Haydi, iyi dersler!', veda: 'Size de iyi günler öğretmenim!'},
  selam_yorgun: {soz: 'Teneffüste biraz temiz hava al, bu akşam da erken yat. Yarın bomba gibi olursun. Haydi, iyi dersler!', veda: 'Tamam öğretmenim, iyi günler!'},
  selam_siz: {soz: 'Sorduğun için sağ ol, iyiyim. Sizi böyle güler yüzlü görünce daha da iyi oluyorum. Haydi, iyi dersler!', veda: 'Sevindim! İyi günler öğretmenim.'}
};
// Kenan Abi: danışmadaki güvenlik görevlisi. Dolap (master anahtar), telefon, erken çıkış, müdür yardımcısı, kayıp eşya
const KENAN_ACILIS = ['k_ac_1', 'k_ac_2', 'k_ac_3'];
const KENAN_SORU = [['Dolabımı açamıyorum, master var mı?', 'k_dolap'], ['Annemi ya da babamı aramak istiyorum.', 'k_ara'], ['Müdür yardımcısı nerede?', 'k_mudur'], ['Erken çıkacağım, haber vereyim dedim.', 'k_cikis'], ['Bir şey kaybettim.', 'k_kayip'], ['Kolay gelsin Kenan Abi!', 'k_selam']];
const KENAN_SOZ = {
  k_ac_1: {soz: 'Buyur, hoş geldin! Nasıl yardımcı olayım?', cevap: KENAN_SORU},
  k_ac_2: {soz: 'Merhaba! Bir derdin var gibi, söyle bakalım.', cevap: KENAN_SORU},
  k_ac_3: {soz: 'Gel gel, çekinme! Ne lazımdı?', cevap: KENAN_SORU},

  // Dolap ve master anahtar
  k_dolap: {soz: 'Dolap yine mi inat ediyor? Master anahtar bende. Önce söyle: dolap senin mi, numarası kaç?', cevap: [['Benim, numarasını da biliyorum.', 'k_dolap_neden'], ['Benim ama numarasını unuttum.', 'k_dolap_no'], ['Arkadaşımın dolabı.', 'k_dolap_arkadas']]},
  k_dolap_neden: {soz: 'Güzel. Peki neden açılmıyor?', cevap: [['Şifremi unuttum.', 'k_dolap_sifre'], ['Anahtarımı kaybettim.', 'k_dolap_anahtar'], ['Kapağı sıkıştı.', 'k_dolap_sikis']]},
  k_dolap_no: {soz: 'Listeden bakarım, o iş kolay. Hah, buldum! Al master anahtarı. Dolabını aç, eşyanı al, anahtarı bana geri getir.', is: 'anahtar', veda: 'Hemen getiririm Kenan Abi!'},
  k_dolap_arkadas: {soz: 'Onun için anahtar veremem. Dolabı yalnız sahibi açar, herkesin eşyası güvende kalsın. Arkadaşın kendisi gelsin.', veda: 'Haklısın Kenan Abi, onu çağırayım.'},
  k_dolap_sifre: {soz: 'Olur öyle. Master ile açarsın, sonra yeni şifre koyarsın. Ne koymayı düşünüyorsun?', cevap: [['Doğum günümü koyarım.', 'k_dolap_dogum'], ['1234 yapayım, kolay olsun.', 'k_dolap_1234'], ['Yalnız benim bildiğim bir sayı.', 'k_dolap_iyi']]},
  k_dolap_dogum: {soz: 'Pastanı yiyen herkes o şifreyi bilir! Başka bir sayı bul. Al master anahtarı, eşyanı alınca bana geri getir.', is: 'anahtar', veda: 'Başka bir sayı bulurum. Hemen getiririm!'},
  k_dolap_1234: {soz: 'Herkes ilk onu dener! Aklında kalacak başka bir sayı bul. Al master anahtarı, eşyanı alınca bana geri getir.', is: 'anahtar', veda: 'Tamam, değiştiririm. Hemen getiririm!'},
  k_dolap_iyi: {soz: 'İşte doğru cevap! Bana bile söyleme. Al master anahtarı, eşyanı alınca bana geri getir.', is: 'anahtar', veda: 'Hemen getiririm Kenan Abi!'},
  k_dolap_anahtar: {soz: 'Akşam evde çantanın küçük gözlerine de bak. Şimdilik al master anahtarı, eşyanı alınca bana geri getir.', is: 'anahtar', veda: 'Bakarım, sağ ol Kenan Abi!'},
  k_dolap_sikis: {soz: 'Kitapları zorla tıkıştırdın, değil mi?', cevap: [['Biraz öyle oldu…', 'k_dolap_duzen'], ['Hayır, kendi kendine sıkıştı!', 'k_dolap_it']]},
  k_dolap_duzen: {soz: 'Kalın kitaplar alta, inceler üste. Kapak da rahat eder, sen de. Al master anahtarı, işin bitince geri getir.', is: 'anahtar', veda: 'Düzeltirim, hemen getiririm!'},
  k_dolap_it: {soz: 'O da olur. Sakın tekmeleme, kapağı eğilir. Al master anahtarı, yavaşça aç, işin bitince geri getir.', is: 'anahtar', veda: 'Hemen getiririm Kenan Abi!'},
  // Anahtar öğrencideyken Kenan Abi'ye dönerse (OI_KISI.kenan.gorev)
  k_anahtar: {soz: 'Master anahtar hâlâ sende. İşin bitti mi?', cevap: [['Daha bitmedi, şimdi gidiyorum.', 'k_anahtar_git'], ['Vazgeçtim, anahtar burada.', 'k_anahtar_son']]},
  k_anahtar_git: {soz: 'Dolaplar koridorda, sol tarafta. Acele etme, koşma. Ben buradayım.', veda: 'Tamam Kenan Abi!'},
  k_anahtar_son: {soz: 'Peki, anahtarı yerine astım. Gerekirse yine gel, iste.', iade: true},
  k_iade: {soz: 'Hoş geldin! Eşyanı aldın mı, kapağı da kapattın mı?', cevap: [['Aldım, kapattım. İşte anahtar!', 'k_iade_son'], ['Aldım. Peki master her dolabı açıyor mu?', 'k_iade_her']]},
  k_iade_her: {soz: 'Açar, o yüzden yalnız bende durur. Hemen geri getirdin, güvenimi boşa çıkarmadın. Aferin sana!', iade: true, veda: 'Teşekkür ederim, iyi günler Kenan Abi!'},
  k_iade_son: {soz: 'Eline sağlık! Anahtarı yerine astım. Hemen geri getirdiğin için teşekkür ederim. Haydi, iyi dersler!', iade: true},

  // Anneyi, babayı arama: önce izin sorulur
  k_ara: {soz: 'Olur, telefon burada. Ama önce sorayım: Müdür yardımcısından izin aldın mı?', cevap: [['Evet, işte izin kâğıdım!', 'k_ara_kim', 'ara'], ['Evet ama kâğıdım yok.', 'k_ara_kagitsiz', '!ara'], ['Hayır, izin gerektiğini bilmiyordum.', 'k_ara_git', '!ara'], ['Kendimi çok kötü hissediyorum.', 'k_ara_acil']]},
  k_ara_kagitsiz: {soz: 'Sana inanıyorum ama kâğıdı görmem gerek, kural böyle. Hakan Öğretmen karşıdaki odada, kapıyı çal, yazsın.', sira: 'acilis_izin', veda: 'Tamam Kenan Abi, alıp geliyorum.'},
  k_ara_git: {soz: 'Dert değil, şimdi öğrendin. Hakan Öğretmen\'in odası karşıda. Kapıyı çal, iznini al, sonra hemen ararız.', sira: 'acilis_izin', veda: 'Tamam Kenan Abi, alıp geliyorum.'},
  k_ara_acil: {soz: 'O zaman izin beklenmez! Nöbetçi öğretmene haber veriyorum, revire birlikte gidin. Aileni de biz ararız.', not: OI_REVIR_NOT},
  k_ara_kim: {soz: 'Kâğıt tamam, imzası da var. Kimi arıyoruz?', goster: 'ara', cevap: [['Annemi.', 'k_tel'], ['Babamı.', 'k_tel'], ['Evdeki bir büyüğümü.', 'k_tel']]},
  k_tel: {soz: 'Numarayı çevirdim, çalıyor… Açıldı! Buyur, konuş. Kısa tut, sırada bekleyenler var.', kullan: 'ara', cevap: [['Bugün beni kim alacak?', 't_alacak'], ['Ödevimi evde unutmuşum.', 't_odev'], ['Bugün erken çıkabilir miyim?', 't_erken'], ['Yalnızca sesini duymak istedim.', 't_ses']]},
  t_alacak: {tel: true, soz: 'Merak etme canım, bugün seni ben alacağım. Çıkışta okuldan ayrılma, içeride bekle, olur mu?', cevap: [['Tamam, beklerim. Görüşürüz!', 'k_tel_son']]},
  t_odev: {tel: true, soz: 'Olsun canım, dünyanın sonu değil. Öğretmenine söyle. Akşam çantanı birlikte hazırlarız.', cevap: [['Tamam, görüşürüz!', 'k_tel_son']]},
  t_erken: {tel: true, soz: 'Bugün olmaz canım, derslerin var. Bir sıkıntın olursa öğretmenine söyle, hemen geliriz.', cevap: [['Peki, akşam görüşürüz.', 'k_tel_son']]},
  t_ses: {tel: true, soz: 'Ah, içimi ısıttın! Ben de seni çok seviyorum. Akşam en sevdiğin yemek var.', cevap: [['Yaşasın! Akşam görüşürüz!', 'k_tel_son']]},
  k_tel_son: {soz: 'Konuştun, için rahatladı. Haydi dersine! Koridorda koşmak yok ama, gözüm üstünde.'},

  // Müdür yardımcısı
  k_mudur: {soz: 'Hakan Öğretmen\'i mi soruyorsun? Odası karşıda, camlı kapı. Ne için gidecektin?', cevap: [['İzin kâğıdı alacağım.', 'k_mudur_izin'], ['Geç kaldım, kâğıt lazım.', 'k_mudur_gec'], ['Odasına baktım, göremedim.', 'k_mudur_yok'], ['Girmeye çekiniyorum.', 'k_mudur_cekin']]},
  k_mudur_izin: {soz: 'Kapıyı çal, "Gel" deyince gir, derdini kısaca anlat. Kâğıdını alınca bana uğra.', sira: 'acilis_izin'},
  k_mudur_gec: {soz: 'Üzülme, geç kâğıdını o yazar. Nedenini olduğu gibi söyle. Haydi, ders kaçmasın.', sira: 'acilis_gec'},
  k_mudur_yok: {soz: 'Az önce katları dolaşıyordu, şimdi döndü. Kapıyı bir daha çal, bu sefer oradadır.'},
  k_mudur_cekin: {soz: 'Çekinme, güler yüzlüdür. Kapıyı çal, selam ver, otur. Gerisi kendiliğinden gelir.', veda: 'Tamam, deneyeceğim Kenan Abi.'},

  // Erken çıkış
  k_cikis: {soz: 'Haber vermen iyi oldu. Müdür yardımcısından çıkış kâğıdı aldın mı?', cevap: [['Aldım, buyur.', 'k_cikis_kagit', 'cikis'], ['Hayır, yalnızca haber vereyim dedim.', 'k_cikis_yok', '!cikis'], ['Hayır ama annem kapıda bekliyor.', 'k_cikis_bekle', '!cikis']]},
  k_cikis_yok: {soz: 'Haber vermek güzel ama yetmez, kâğıtsız çıkış yok. Hakan Öğretmen karşıda. Kâğıdını yazsın, sonra bana gel.', sira: 'acilis_izin', veda: 'Tamam Kenan Abi, kâğıdımı alıp geliyorum.'},
  k_cikis_bekle: {soz: 'İçeri buyursun, üşümesin. Sen bu arada Hakan Öğretmen\'den kâğıdını al, sonra birlikte çıkarsınız.', sira: 'acilis_izin', veda: 'Tamam Kenan Abi, kâğıdımı alıp geliyorum.'},
  k_cikis_kagit: {soz: 'Kâğıt tamam. Seni almaya kim geldi?', goster: 'cikis', cevap: [['Annem geldi.', 'k_cikis_git'], ['Babam geldi.', 'k_cikis_git'], ['Daha gelmediler.', 'k_cikis_otur']]},
  k_cikis_git: {soz: 'Gördüm, kapıda. Çıkış saatini deftere yazdım. Montunun önünü kapat, dışarısı soğuk. Güle güle!', kullan: 'cikis', is: 'cik', veda: 'Görüşürüz Kenan Abi!'},
  k_cikis_otur: {soz: 'O zaman şu koltukta otur, gelince ben seslenirim. Dışarıda yalnız beklemek yok.', veda: 'Tamam Kenan Abi, burada beklerim.'},

  // Kayıp eşya ve selam
  k_kayip: {soz: 'Dur, bulunan eşya kutusuna bakayım. Neyi kaybettin?', cevap: [['Kantin kartımı.', 'k_kayip_kart'], ['Paramı.', 'k_kayip_para'], ['Beremi.', 'k_kayip_bere']]},
  k_kayip_kart: {soz: 'Bir kart var, üstünde de… senin adın! Bulan arkadaşın getirmiş. Bu sefer fermuarlı cebine koy.', veda: 'Yaşasın! Çok teşekkür ederim Kenan Abi.'},
  k_kayip_para: {soz: 'Para bırakan olmadı. Hakan Öğretmen\'e de söyle, aç kalma. Bulan olursa sana haber veririm.', sira: 'acilis_kayip'},
  k_kayip_bere: {soz: 'Kutuda üç bere, bir de tek eldiven var! Seninki hangisi?', cevap: [['Mavi olan benim.', 'k_kayip_al'], ['Hiçbiri değil.', 'k_kayip_bak']]},
  k_kayip_al: {soz: 'Al bakalım, başın üşümesin. İçine adını yaz ki bir dahaki sefere seni kolayca bulsun!'},
  k_kayip_bak: {soz: 'Bahçedeki banklara da bak, belki orada kalmıştır. Yarın bana yine sor.'},
  k_selam: {soz: 'Sağ ol, sana da kolay gelsin! Dersler nasıl gidiyor?', cevap: [['Güzel gidiyor.', 'k_selam_iyi'], ['Sen hep burada mısın Kenan Abi?', 'k_selam_gun'], ['Herkesin adını biliyor musun?', 'k_selam_ad']]},
  k_selam_iyi: {soz: 'Maşallah, aynen devam! Bir şey lazım olursa buradayım.', veda: 'Görüşürüz Kenan Abi!'},
  k_selam_gun: {soz: 'Siz gelmeden gelirim, siz gidince giderim. Hepiniz sağ salim çıkınca içim rahat eder.', veda: 'İyi ki varsın Kenan Abi!'},
  k_selam_ad: {soz: 'Çoğunuzu bilirim. Bana günaydın diyenin adını daha çabuk öğreniyorum!', veda: 'O zaman her sabah derim Kenan Abi!'}
};
const OI_KISI = {
  hakan: {ad: 'Hakan Öğretmen', karakter: 'ogr_hakan', soz: HAKAN_SOZ, acilis: OI_ACILIS, veda: 'Teşekkür ederim öğretmenim!', bitir: 'Kalk ✕'},
  kenan: {ad: 'Kenan Abi', karakter: 'ogr_guvenlik', soz: KENAN_SOZ, acilis: KENAN_ACILIS, gorev: {dolap: 'k_anahtar', acik: 'k_anahtar', iade: 'k_iade'}, veda: 'Teşekkür ederim Kenan Abi!', bitir: 'Ayrıl ✕'}
};

/* =====================  İÇERİDEKİ YER (çevrimiçi)  ===================== */
// İçerideki x (-7..12), z (-31..3) metre. Kayıtta 2B yeri tam okulun kapısının içi (.5, .15) durur, içerideki yer 4-7. basamaklara sığar;
// sayılar öyle seçildi ki bu dosyayı bilmeyen eski sayfa da o kişiyi okulun kapısında çizer (3B'de x -8,9..-7,6, z < 0,9).
const OI_2B = [.5, .15];
const oiYerYaz = (x, z) => [+(OI_2B[0] + (3600 + Math.round((x + 8) * 10)) / 1e7).toFixed(7), +(OI_2B[1] + (1 + Math.round((z + 31) * 6)) / 1e7).toFixed(7)];
function oiYerOku(x, y){
  const a = Math.round(x * 1e7) - OI_2B[0] * 1e7, b = Math.round(y * 1e7) - OI_2B[1] * 1e7;
  return a >= 3600 && a <= 3800 && b >= 1 && b <= 210 ? [(a - 3600) / 10 - 8, (b - 1) / 6 - 31] : null;
}

/* =====================  EKRAN VE AKIŞ  ===================== */
const oi = {kisi: null, izin: new Map(), sira: null, cikiyor: false, gorev: null, uyardi: false, acik: false, kap: null, sahne: null, yakin: null, kapi: 'kapali', durak: '', son: '', eskiYer: null, yazT: 0, kaynak: typeof document === 'undefined' ? '' : document.currentScript.src};
const oiHoca = ad => typeof ogretmen === 'function' && ogretmen(ad);
const oiAd = () => { const o = oiHoca(oyuncu); return o ? o.etiket : kisaAd(oyuncu); };

// Çökme koruması: sahne açılırken bugünün tarihi yazılır, çizim oturunca silinir. Sayfa açılışta çöktüyse o gün düz ekran açılır (bazı telefonlarda ekran kartı belleği yetmiyor).
const oiIz = v => { try { if (v === undefined) return localStorage.getItem('okul_ici_iz') === new Date().toDateString(); v ? localStorage.setItem('okul_ici_iz', new Date().toDateString()) : localStorage.removeItem('okul_ici_iz'); } catch (_) {} return false; };

async function okulaGir(){
  if (oi.acik || !bahce) return;
  oi.acik = true; oi.yakin = null; oi.kapi = 'kapali'; oi.durak = ''; oi.izin.clear(); oi.sira = null; oi.cikiyor = false; oi.gorev = null; oi.uyardi = false; tuslar.clear(); Object.assign(bahce, {hedef: null}); bahce.P.vx = bahce.P.vy = 0;
  const saha = $('saha'), ust = saha.parentElement, kap = oi.kap = document.createElement('div'); kap.className = 'oi-kap';
  kap.innerHTML = '<div class="oi-bekle" role="status"><b>🏫</b>Okula giriyorsun…</div>';
  ust.appendChild(kap); ust.classList.add('oi-acik'); kap.addEventListener('pointerdown', e => e.stopPropagation());
  kap.scrollIntoView({block: 'nearest'}); oi.eskiYer = window.onYer; window.onYer = (x, y) => { const k = oi.sahne && !oi.duz ? oi.sahne.yer() : [0, -2]; return oiYerYaz(k[0], k[1]); };
  requestAnimationFrame(oiBekci); sesTik(); if (oiIz()) return oiDuz(); oiIz(true);
  try { const m = await import(new URL('uc_boyut/ic3b.js', oi.kaynak).href); await new Promise(t => setTimeout(t, 30)); if (!oi.acik || oi.kap !== kap) return; oi.sahne = oi.sahne || m.icKur({yakin: oiYakin, cikti: oiCikti, vazgec: oiDuz}); oi.duz = false; oi.sahne.ac(kap, bahceGiy(oyuncu), oiHoca(oyuncu)); }
  catch (h) { oiIz(false); console.error('Okulun içi üç boyutlu açılamadı:', h); if (oi.acik && oi.kap === kap) oiDuz(); return; }
  kap.querySelector('.oi-bekle').remove();
  kap.insertAdjacentHTML('beforeend', '<button type="button" class="oi-eylem" hidden></button><button type="button" class="oi-cik">🌳 Bahçeye çık</button>');
  kap.querySelector('.oi-cik').onclick = oiCikis; kap.querySelector('.oi-eylem').onclick = oiEylem;
  oiIpucu('Solda danışma: Kenan Abi · Sağda müdür yardımcısının odası · Jeton Bankası arkanda, girişin solunda'); setTimeout(() => oiIz(false), 6000);
}
function oiIpucu(yazi){
  if (oi.duz) return; oi.kap.querySelectorAll('.oi-ipucu').forEach(e => e.remove()); const i = document.createElement('div'); i.className = 'oi-ipucu'; i.setAttribute('role', 'status'); i.textContent = yazi; oi.kap.appendChild(i); setTimeout(() => i.remove(), 6500);
}
// Üç boyut açılamazsa: kapı ve konuşma düz ekranda
function oiDuz(){
  if (!oi.acik) return; oi.duz = true; oi.kapi = 'kapali'; if (oi.sahne) oi.sahne.kapat();
  oi.kap.classList.add('oi-duz'); oi.kap.innerHTML = `<div class="oi-kapi"><small>6. Sınıflar Müdür Yardımcısı</small><b>Hakan Öğretmen</b></div><button type="button" class="oi-eylem">✊ Kapıyı çal</button><button type="button" class="oi-eylem oi-danis">💬 Kenan Abi ile konuş</button><button type="button" class="oi-eylem oi-banka">${OI_EYLEM.banka}</button><button type="button" class="oi-cik">🌳 Bahçeye çık</button>`;
  oi.kap.querySelector('.oi-banka').onclick = bankaAc; oi.kap.querySelector('.oi-cik').onclick = okuldanCik; oi.yakin = 'kapi'; oi.kap.querySelector('.oi-eylem').onclick = oiEylem;
  // Düz ekranda dolap ayrı yer değil: aynı düğme önce dolabı açar, sonra anahtarı geri verdirir
  const m = oi.kap.querySelector('.oi-danis'); if (oi.gorev) m.textContent = oi.gorev === 'iade' ? OI_IADE : '🔑 Dolabını aç, eşyanı al';
  m.onclick = () => { if (oi.gorev && oi.gorev !== 'iade') { oiDolapSes(); oi.gorev = 'iade'; return oiDuz(); } if (oi.kapi !== 'kapali') return; oi.kap.querySelectorAll('.oi-kapi,.oi-eylem').forEach(e => e.remove()); oiKonus('kenan'); };
}
// İçerideyken bahçe durur; bahçe ekranından çıkılırsa (Geri) içerisi de kapanır
function oiBekci(){
  if (!oi.acik) return; if (aktifEkran !== 'ekBahce') return oiKapat();
  if (bahce && bahce.raf) { cancelAnimationFrame(bahce.raf); bahce.raf = 0; }
  const s = $('saha'), k = oi.kap.style; k.left = s.offsetLeft + 'px'; k.top = s.offsetTop + 'px'; k.width = s.offsetWidth + 'px'; k.height = s.offsetHeight + 'px';
  requestAnimationFrame(oiBekci);
}
function oiKapat(){
  if (!oi.acik) return; oi.acik = false; clearInterval(oi.yazT); if (oi.sahne) { oi.sahne.kapat(); oiIz(false); }
  if (oi.eskiYer) { window.onYer = oi.eskiYer; oi.eskiYer = null; }
  oi.kap.parentElement.classList.remove('oi-acik', 'oi-sohbet'); oi.kap.remove(); oi.kap = null; tuslar.clear();
}
function okuldanCik(orta){   // orta: gösteri için bahçenin ortasına (kapının önündeki kemer göğü kapatır)
  if (!oi.acik) return; oiKapat(); if (!bahce) return;
  // Kapının önünde, yüzü bahçeye dönük çıkar
  const B = bahce, P = B.P, uc = $('saha').classList.contains('uc') && window.bahce3B && bahce3B(); P.vx = P.vy = 0; B.hedef = null; P.bolge = null;
  if (orta === true) { P.x = YER.dogus[0] * B.W; P.y = YER.dogus[1] * B.H; } else if (uc) uc.deney.git(-8, 3.4, Math.PI); else { P.x = .5 * B.W; P.y = .3 * B.H; }
  sesTik(); bahceSurdur();
}
// Sahne: oyuncu neyin yanında ('kapi' | 'koltuk' | 'danisma' | 'cikis' | null)
const OI_IADE = '🔑 Anahtarı geri ver', OI_ESYA = ['Matematik kitabım buradaymış!', 'Suluğumu buldum!', 'Defterimi aldım, oh be!', 'Eşofmanım da buradaymış!'];
const OI_EYLEM = {dolap: '🔑 Dolabını aç', esya: '🎒 Eşyanı al, kapağı kapat', danisma: '💬 Kenan Abi ile konuş', kapi: '✊ Kapıyı çal', koltuk: '🪑 Otur', cikis: '🌳 Bahçeye çık', banka: '🏧 Jeton Bankası’nı aç'};
function oiYakin(y){
  oi.yakin = y; if (y === 'cikis' && oi.cikiyor) return setTimeout(okuldanCik);   // sahne kendi karesini çizerken kapanmasın
  const d = oi.kap && oi.kap.querySelector('.oi-eylem'); if (!d) return;
  d.hidden = !y; if (y) { d.textContent = y === 'danisma' && oi.gorev === 'iade' ? OI_IADE : OI_EYLEM[y]; sesTik(); }
  if (y === 'banka') setTimeout(bankaAc);   // banka.js: yanına gelince sorusuz açılır; kapatınca düğmesi durur
}
function oiEylem(){
  const y = oi.yakin, d = oi.kap.querySelector('.oi-eylem'); d.blur();
  if (y === 'cikis') return oiCikis();
  if (y === 'banka') return bankaAc();
  if (y === 'dolap') { oiDolapSes(); return oiGorev('acik'); }
  if (y === 'esya') { nota(300, .3, .09, 'triangle', .14); oi.sahne.soyle(OI_ESYA[Math.floor(Math.random() * OI_ESYA.length)]); oiGorev('iade'); return oiIpucu('Anahtarı danışmadaki Kenan Abi\'ye geri ver'); }
  if (y === 'koltuk') { d.hidden = true; oi.sahne.otur(); return oiKonus('hakan'); }
  if (y === 'danisma') { d.hidden = true; oi.sahne.danis(); return oiKonus('kenan'); }
  if (y !== 'kapi' || oi.kapi !== 'kapali') return;
  oi.kapi = 'caldi'; d.hidden = true; const kap = oi.kap; if (!oi.duz) oi.sahne.cal();
  [0, .2, .4].forEach(t => { nota(330, t, .07, 'triangle', .22); nota(495, t, .04, 'sine', .1); });
  setTimeout(() => { if (oi.kap !== kap) return; oi.kapi = 'acik'; nota(587, 0, .16, 'triangle', .08); nota(784, .1, .22, 'triangle', .08); if (oi.duz) { kap.querySelector('.oi-kapi').insertAdjacentHTML('beforeend', '<i>Gel!</i>'); setTimeout(() => { if (oi.kap === kap) { kap.querySelectorAll('.oi-kapi,.oi-eylem').forEach(e => e.remove()); oiKonus('hakan'); } }, 900); } else oi.sahne.kapiAc(); }, 1100);
}
// Master anahtar: verildi (dolap), kapak açık (acik), eşya alındı (iade), geri verildi (null)
function oiGorev(g){
  oi.gorev = g; if (oi.duz) return; oi.sahne.gorev(g); const e = oi.kap.querySelector('.oi-anahtar'); if (!g && e) e.remove(); else if (g && !e) oi.kap.insertAdjacentHTML('beforeend', '<div class="oi-anahtar">🔑 Master anahtar sende</div>');
}
// Anahtar cebindeyken çıkmak isteyene bir kez hatırlatılır
function oiCikis(){ if (oi.gorev && !oi.uyardi && !oi.duz) { oi.uyardi = true; return oiIpucu('Master anahtar sende kaldı! Önce Kenan Abi\'ye geri ver'); } okuldanCik(); }
function oiDolapSes(){ [[180, 0], [1500, .16], [990, .3], [1320, .42]].forEach(([f, t]) => nota(f, t, .09, 'triangle', .12)); }   // master döndü, kapak açıldı
function oiCikti(){ oi.kapi = 'kapali'; }   // öğrenci odadan uzaklaştı, kapı kapandı

/* Konuşma ekranı */
function oiKonus(kim){
  const K = oi.kisi = OI_KISI[kim]; oi.cikiyor = false; oi.kap.querySelectorAll('.oi-ipucu').forEach(e => e.remove());
  oi.kap.parentElement.classList.add('oi-sohbet');
  const p = document.createElement('div'); p.className = 'oi-konus'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', K.ad + ' ile konuşma');
  p.innerHTML = `<div class="oi-yuz">${avatar({karakter: K.karakter, arka: ''})}<span>📞</span></div><div class="oi-govde"><div class="oi-bas"><b></b><button type="button" class="oi-kalk" title="Konuşmayı bitir">${K.bitir}</button></div><p class="oi-soz" aria-live="polite"></p><div class="oi-cevap"></div></div>`;
  if (oi.duz) oi.kap.insertAdjacentHTML('beforeend', `<div class="oi-buyuk">${avatar({karakter: K.karakter, arka: ''})}</div>`);
  oi.kap.appendChild(p); p.querySelector('.oi-kalk').onclick = () => oiBitir(false); p.querySelector('.oi-soz').onclick = () => { oi.hizli = true; };
  // Her gelişte başka açılış; Kenan Abi gönderdiyse onun konusu
  const l = K.acilis.filter(a => a !== oi.son), sira = K === OI_KISI.hakan ? oi.sira : oi.gorev && K.gorev[oi.gorev]; if (sira && K === OI_KISI.hakan) oi.sira = null; oi.son = sira || l[Math.floor(Math.random() * l.length)]; oiDurak(oi.son);
}
function oiDurak(ad){
  oi.durak = ad; const K = oi.kisi, d = K.soz[ad], p = oi.kap.querySelector('.oi-konus'), s = p.querySelector('.oi-soz'), c = p.querySelector('.oi-cevap'), harf = [...d.soz]; let n = 0; clearInterval(oi.yazT);
  p.classList.toggle('oi-tel', !!d.tel); p.querySelector('.oi-bas b').textContent = d.tel ? 'Telefondaki ses' : K.ad; oi.kap.querySelectorAll('.oi-kagit').forEach(e => e.remove()); if (d.goster) oiKagitVer(oi.izin.get(d.goster));
  if (d.kullan === 'ara') [0, .5].forEach(t => { nota(440, t, .3, 'sine', .07); nota(480, t, .3, 'sine', .05); }); if (d.kullan) oi.izin.delete(d.kullan); if (d.sira) oi.sira = d.sira; if (d.iade) oiGorev(null);
  oi.hizli = matchMedia('(prefers-reduced-motion: reduce)').matches; s.innerHTML = '<span></span><span class="oi-gizli"></span>'; const [a, b] = s.children; a.textContent = ''; b.textContent = d.soz; c.innerHTML = ''; if (!oi.duz) oi.sahne.konus(!d.tel);
  const bitti = () => {
    clearInterval(oi.yazT); a.textContent = d.soz; b.textContent = ''; if (!oi.duz) oi.sahne.konus(false);
    if (d.not) c.insertAdjacentHTML('beforeend', `<small>${esc(d.not)}</small>`);
    (d.cevap || [[d.veda || K.veda, '']]).filter(([, , k]) => !k || (k[0] === '!' ? !oi.izin.has(k.slice(1)) : oi.izin.has(k))).forEach(([yazi, git], i) => { const e = document.createElement('button'); e.type = 'button'; e.textContent = yazi; e.dataset.no = i + 1; e.onclick = () => oiSec(yazi, git); c.appendChild(e); });
    if (d.kagit) { oiKagitVer(d.kagit); if (/^(ara|cikis)$/.test(d.kagit[0])) oi.izin.set(d.kagit[0], d.kagit); }
    p.scrollIntoView({block: 'nearest'});   // yatık telefonda bahçe ekrandan uzun, cevaplar aşağıda kalmasın
  };
  oi.yazT = setInterval(() => { n += 1; if (n % 3 === 1 && n < harf.length) nota(420 + (n * 37) % 90, 0, .035, 'sine', .018); a.textContent = harf.slice(0, n).join(''); b.textContent = harf.slice(n).join(''); if (n >= harf.length || oi.hizli) bitti(); }, 26);
}
function oiSec(yazi, git){
  sesTik(); if (!oi.duz) oi.sahne.soyle(yazi); const c = oi.kap.querySelector('.oi-cevap'); c.innerHTML = `<em>${esc(yazi)}</em>`; const kap = oi.kap, durak = oi.durak;
  setTimeout(() => { if (oi.kap !== kap || oi.durak !== durak || !kap.querySelector('.oi-konus')) return; if (git) oiDurak(git); else oiBitir(true); }, git ? 1000 : 700);
}
function oiKagitVer([tur, yazi]){
  const [baslik, ikon, renk] = OI_KAGIT[tur], t = new Date(), k = document.createElement('div'); k.className = 'oi-kagit'; k.style.setProperty('--r', renk);
  k.innerHTML = `<b>${ikon} ${baslik}</b><div><small>Öğrenci</small>${esc(oiAd())}</div><p>${esc(yazi)}</p><div class="oi-alt"><span>${t.toLocaleDateString('tr-TR')} ${t.toLocaleTimeString('tr-TR', {hour: '2-digit', minute: '2-digit'})}</span><i>Hakan Öğretmen</i></div><small class="oi-oyun">Oyun kâğıdıdır, okulda kullanılmaz.</small>`;
  oi.kap.appendChild(k); nota(660, 0, .12, 'triangle', .08); nota(880, .1, .2, 'triangle', .08);
}
// gonder: konuşma tamamlandı, öğrenci kapıya kadar kendiliğinden yürür; değilse yalnız kalkar, odada gezer. is: Kenan Abi anahtarı verdi ya da öğrenci dışarı çıkıyor
function oiBitir(gonder){
  clearInterval(oi.yazT); const d = oi.kisi.soz[oi.durak] || {}, is = gonder && d.is; oi.durak = ''; oi.kap.querySelectorAll('.oi-konus,.oi-kagit').forEach(e => e.remove()); oi.kap.parentElement.classList.remove('oi-sohbet'); tuslar.clear();
  if (is === 'anahtar') oiGorev('dolap');
  if (oi.duz) return is === 'cik' ? okuldanCik() : oiDuz(); oi.cikiyor = is === 'cik';
  if (oi.kisi === OI_KISI.kenan) oi.sahne.ayril(is); else oi.sahne.kalk(gonder);
  if (gonder && d.kagit && oi.izin.has(d.kagit[0])) oiIpucu('Kâğıdını danışmadaki Kenan Abi\'ye göster'); else if (d.sira && gonder) oiIpucu('Hakan Öğretmen\'in odası sağda, kapıyı çal'); else if (is === 'anahtar') oiIpucu('Dolabın koridorda, solda. Sarı halkaya git');
}
if (typeof document !== 'undefined') {
  document.head.insertAdjacentHTML('beforeend', `<style>
.oi-kap{position:absolute;z-index:5003;overflow:hidden;border-radius:18px;background:#d9d2c4;font:700 15px/1.4 system-ui,sans-serif;color:#1e293b}
.oi-kap>canvas{position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:none}
.oi-acik>.uc-dugme,.oi-acik>#bhSoru,.oi-acik>#btnAyril,.oi-acik>.bh-noel,.oi-sohbet>.bo-kutu{display:none!important}
.oi-bekle{position:absolute;inset:0;display:grid;place-items:center;align-content:center;gap:12px;background:linear-gradient(180deg,#46546f,#2f3a52);color:#fff;font-size:20px;font-weight:800}.oi-bekle b{font-size:46px}
.oi-ipucu{position:absolute;left:50%;top:14px;transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:calc(100% - 20px);padding:8px 16px;border-radius:18px;text-align:center;background:rgba(15,23,42,.8);color:#fff;font-weight:800;pointer-events:none}
.oi-kap button{font:800 15px/1.25 system-ui,sans-serif;cursor:pointer;touch-action:manipulation}.oi-kap button:focus-visible{outline:3px solid #fde68a;outline-offset:2px}
.oi-eylem{position:absolute;left:50%;bottom:76px;transform:translateX(-50%);padding:13px 26px;border-radius:999px;border:3px solid #fff;background:linear-gradient(180deg,#fbbf24,#d97706);color:#3b1d00;font-size:18px!important;box-shadow:0 6px 18px rgba(0,0,0,.35);white-space:nowrap;animation:oiGel .25s cubic-bezier(.2,1.3,.4,1)}.oi-eylem[hidden]{display:none}
@keyframes oiGel{from{opacity:0;transform:translate(-50%,12px) scale(.9)}}
.oi-cik{position:absolute;right:12px;bottom:12px;padding:8px 14px;border-radius:999px;border:3px solid #fff;background:linear-gradient(180deg,#22c55e,#15803d);color:#fff;font-size:14px!important;box-shadow:0 4px 12px rgba(0,0,0,.3)}.oi-sohbet .oi-cik{display:none}
.oi-joy{position:absolute;left:14px;bottom:14px;width:112px;height:112px;border-radius:50%;background:rgba(255,255,255,.3);border:3px solid rgba(255,255,255,.8);touch-action:none;display:none}.oi-joy i{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:0 2px 8px rgba(0,0,0,.3)}
.oi-konus{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);box-sizing:border-box;width:min(760px,calc(100% - 24px));max-height:calc(100% - 24px);overflow:auto;display:flex;gap:14px;padding:14px 16px;border-radius:20px;background:rgba(255,255,255,.96);box-shadow:0 10px 34px rgba(0,0,0,.4)}
.oi-yuz{flex:none;width:84px;height:84px;border-radius:50%;overflow:hidden;background:linear-gradient(180deg,#64748b,#3d4a63);border:3px solid #e0a526}.oi-yuz svg{display:block;width:140%;margin:-14% 0 0 -20%}.oi-yuz span{display:none;place-items:center;height:100%;font-size:36px}.oi-tel .oi-yuz span{display:grid}.oi-tel .oi-yuz svg{display:none}
.oi-govde{flex:1;min-width:0}.oi-bas{display:flex;align-items:center;justify-content:space-between;gap:8px}.oi-bas b{color:#1e3a8a;font-size:16px}.oi-kalk{padding:4px 11px;border-radius:999px;border:2px solid #cbd5e1;background:#fff;color:#475569;font-size:12px!important}
.oi-soz{margin:4px 0 10px;font-size:18px;line-height:1.4;font-weight:700;color:#0f172a;cursor:pointer}.oi-gizli{visibility:hidden}
.oi-cevap{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;min-height:46px}.oi-cevap small,.oi-cevap em{grid-column:1/-1}.oi-cevap small{color:#9f1239;font-size:13px}.oi-cevap em{justify-self:end;padding:9px 15px;border-radius:16px 4px 16px 16px;background:#dcfce7;color:#14532d;font-style:normal}
.oi-cevap button{display:flex;align-items:center;gap:9px;padding:10px 13px;border-radius:14px;border:2px solid #93c5fd;background:#eff6ff;color:#1e3a8a;text-align:left}.oi-cevap button:hover{background:#dbeafe;border-color:#3b82f6}.oi-cevap button::before{content:attr(data-no);flex:none;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#3b82f6;color:#fff;font-size:12px}
.oi-kagit{position:absolute;right:4%;top:6%;box-sizing:border-box;width:min(280px,58%);padding:14px 16px 10px;border-radius:6px;background:linear-gradient(#fffef7,#fdf6dd);border-top:9px solid var(--r);box-shadow:0 12px 30px rgba(0,0,0,.4);transform:rotate(2deg);animation:oiKagit .45s cubic-bezier(.2,1.3,.4,1);pointer-events:none}
@keyframes oiKagit{from{opacity:0;transform:translateY(60px) rotate(-10deg) scale(.5)}}
.oi-kagit>b{display:block;margin-bottom:6px;color:var(--r);font-size:17px}.oi-kagit div small{display:block;color:#64748b;font-size:11px}.oi-kagit p{margin:7px 0;padding:7px 0;border-top:1px dashed #cbbf98;border-bottom:1px dashed #cbbf98;font-size:16px}
.oi-alt{display:flex;justify-content:space-between;align-items:end;gap:8px;font-size:12px;color:#475569}.oi-alt i{white-space:nowrap;font:italic 700 15px "Segoe Script","Bradley Hand",cursive;color:#1e3a8a;transform:rotate(-4deg)}.oi-oyun{display:block;margin-top:6px;text-align:center;color:#94a3b8;font-size:11px}
.oi-duz{background:linear-gradient(180deg,#4b5a78 0 70%,#c9bda6 70%)}.oi-danis{bottom:auto;top:14px}.oi-banka{bottom:auto;top:74px}.oi-anahtar{position:absolute;left:12px;top:12px;padding:6px 13px;border-radius:999px;background:#fef3c7;border:2px solid #d97706;color:#7c2d12;font-size:14px;pointer-events:none}.oi-sohbet .oi-anahtar{display:none}.oi-buyuk{position:absolute;left:50%;top:3%;height:58%;aspect-ratio:1;transform:translateX(-50%)}.oi-buyuk svg{display:block;width:100%;height:100%}.oi-kapi{position:absolute;left:50%;bottom:22%;transform:translateX(-50%);width:min(210px,46%);height:62%;display:grid;place-items:center;align-content:center;gap:4px;border-radius:6px 6px 0 0;background:#2f333b;border:8px solid #aeb4bd;border-bottom:0;color:#fff;text-align:center}.oi-kapi small{color:#cbd5e1}.oi-kapi i{padding:6px 16px;border-radius:14px;background:#fff;color:#0f172a;font-style:normal}
@media (pointer:coarse){.oi-joy{display:block}.oi-sohbet .oi-joy{display:none}.oi-acik:not(.oi-sohbet) .bo-kutu{left:140px}}
@media (max-width:767px),(max-height:560px){.oi-anahtar{left:8px;top:64px;font-size:12px}.oi-cik{right:8px;bottom:8px;padding:7px 11px;font-size:12px!important;border-width:2px}.oi-joy{width:96px;height:96px}.oi-eylem{bottom:64px;padding:11px 20px;font-size:16px!important}.oi-konus{gap:9px;padding:9px 11px;bottom:8px;width:calc(100% - 16px)}.oi-yuz{width:48px;height:48px;border-width:2px}.oi-yuz span{font-size:22px}.oi-soz{font-size:15px;margin:2px 0 7px}.oi-cevap{gap:5px}.oi-cevap button{padding:7px 10px;font-size:13px!important}.oi-kagit{right:2%;top:2%;width:min(270px,76%);padding:7px 11px 5px;border-top-width:6px;font-size:13px}.oi-kagit div small{display:inline;margin-right:6px}.oi-kagit p{font-size:13px;line-height:1.3;margin:3px 0;padding:3px 0}.oi-kagit>b{font-size:14px;margin-bottom:2px}.oi-alt{font-size:11px}.oi-alt i{font-size:13px}.oi-oyun{margin-top:2px;font-size:10px}}
@media (pointer:coarse) and (max-width:767px),(pointer:coarse) and (max-height:560px){.oi-acik:not(.oi-sohbet) .bo-kutu{left:8px;padding-left:110px}}
@media (pointer:coarse) and (max-width:560px){.oi-acik:not(.oi-sohbet) .bo-kutu{bottom:48px}.oi-eylem{bottom:122px}}
@media (prefers-reduced-motion:reduce){.oi-eylem,.oi-kagit{animation:none}}
</style>`);
  addEventListener('pagehide', () => { if (oi.sahne) oiIz(false); });
  // Klavye: Enter ya da E eylem düğmesine, 1-6 cevaplara basar. Sohbet yazarken (bo-kutu) tuşlar buraya gelmez.
  addEventListener('keydown', e => {
    if (!oi.acik || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.pen-arka') || /^(BUTTON|INPUT)$/.test(e.target.tagName) || e.target.closest && e.target.closest('.bo-kutu')) return;
    const enter = e.key === 'Enter' || e.code === 'KeyE', l = [...oi.kap.querySelectorAll('.oi-cevap button')], d = oi.kap.querySelector('.oi-eylem');
    if (oi.durak) { const b = l[+e.key - 1] || (e.key === 'Enter' && l.length === 1 ? l[0] : null); if (b) b.click(); else if (e.key === 'Enter') oi.hizli = true; else return; } else if (enter && d && !d.hidden) d.click(); else return;
    e.preventDefault();
  });
  // Havai fişek ve geri sayım bahçede oynar: basılınca önce bahçeye çıkılır
  document.addEventListener('click', e => { if (oi.acik && e.target.closest && e.target.closest('[data-sn="fisek"],[data-sn="sayim"],[data-sn="sube"]')) okuldanCik(true); }, true);
}
