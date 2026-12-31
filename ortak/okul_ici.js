// Okulun içi: giriş holü ve Hakan Öğretmen'in (6. sınıflar müdür yardımcısı) odası. 4 İşlem 1 Kelime (5) ve Matematik Dünyası (6) bahce_3b.js'ten SONRA yükler.
// Bahçede okulun kapısına gelen öğrenciye "Okula girmek ister misin?" sorulur (bahce.js BOLGE okul), ✓ denince okulaGir çalışır: bahçe durur, sahne açılır (uc_boyut/ic3b.js; bahçe 2B açıkken de).
// Öğrenci holde gezer, kapıyı çalar, "Gel!" denince girer, koltuğa oturur, konuşur. Konuşma bitince Hakan Öğretmen kâğıdını verip onu gönderir.
// Üç boyut açılamayan cihazda yalnız konuşma ekranı açılır. Hiçbir şey kaydedilmez: konuşma ve kâğıt yalnız o ekrandadır, jeton verilmez.
// Çevrimiçi (bahce_online.js): içeridekiler birbirini görür, sohbet sürer; bahçedekiler içeridekini görmez (oiYerYaz, oiYerOku).

/* =====================  HAKAN ÖĞRETMEN'İN KONUŞMASI  ===================== */
// Her durak: soz (Hakan Öğretmen), cevap: [[öğrencinin sözü, sonraki durak], ...]. Cevabı olmayan durak sondur: kagit [tür, yazısı] verilir, öğrenci veda sözüyle çıkar.
// not: kâğıdın ya da son sözün altında küçük yazı. Yeni konuşma eklerken test: node --test ortak/okul_ici.test.js (her durağa ulaşılır, her yol biter).
const OI_KAGIT = {gec: ['GEÇ KÂĞIDI', '⏰', '#2563eb'], revir: ['REVİR İZİN KÂĞIDI', '🩹', '#dc2626'], yemek: ['YEMEK KÂĞIDI', '🍽️', '#d97706'], uyari: ['UYARI KÂĞIDI', '⚠️', '#ea580c'], hatirlat: ['HATIRLATMA KÂĞIDI', '📌', '#7c3aed'], tebrik: ['TEBRİK KÂĞIDI', '🌟', '#16a34a']};
const OI_REVIR_NOT = 'Gerçekten bir yerin ağrıyorsa yanındaki öğretmenine hemen söyle.';
const OI_ACILIS = ['acilis_ne', 'acilis_gec', 'acilis_revir', 'acilis_yemek', 'acilis_uyari'];   // her gelişte başka biri
const HAKAN_SOZ = {
  acilis_ne: {soz: 'Hoş geldin! Otur bakalım. Ne için geldin?', cevap: [['Derse geç kaldım öğretmenim.', 'gec'], ['Revire gitmek istiyorum.', 'revir'], ['Yemek için kâğıt alacaktım.', 'yemek'], ['Başka bir şey için geldim.', 'baska']]},
  acilis_gec: {soz: 'Hoş geldin. Saate baktım da… Derse geç mi kaldın? Geç kâğıdı mı yazayım?', cevap: [['Evet öğretmenim, geç kaldım.', 'gec'], ['Hayır, revire gitmem gerekiyor.', 'revir'], ['Hayır, başka bir şey için geldim.', 'baska']]},
  acilis_revir: {soz: 'Gel, otur bakalım. Revir için izin kâğıdı mı yazayım?', cevap: [['Evet öğretmenim, pek iyi değilim.', 'revir'], ['Yok, iyiyim. Yemek kâğıdı isteyecektim.', 'yemek'], ['Hayır, başka bir şey için geldim.', 'baska']]},
  acilis_yemek: {soz: 'Hoş geldin! Karnın mı acıktı? Yemek için kâğıt mı istiyorsun?', cevap: [['Evet öğretmenim, çok acıktım.', 'yemek'], ['Hayır, derse geç kaldım.', 'gec'], ['Hayır, başka bir şey için geldim.', 'baska']]},
  acilis_uyari: {soz: 'Otur bakalım. Az önce koridorda bir koşuşturma duydum. Uyarı kâğıdı mı yazayım?', cevap: [['Koşan bendim öğretmenim.', 'uyari_kos'], ['Ben yapmadım öğretmenim!', 'uyari_degil'], ['Hayır, başka bir şey için geldim.', 'baska']]},
  baska: {soz: 'Peki, seni dinliyorum. Anlat bakalım.', cevap: [['Beni uyarı için çağırmışsınız.', 'uyari'], ['Eşyamı kaybettim.', 'kayip'], ['Size bir şey danışacağım.', 'danis'], ['Güzel bir haberim var!', 'haber'], ['Size selam vermeye geldim.', 'selam']]},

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
  uyari_degil: {soz: 'Tamam, sana inanıyorum. Kimseyi dinlemeden uyarı yazmam. Sen bir şey gördün mü?', cevap: [['Koşanlar vardı ama ben değildim.', 'uyari_gordum'], ['Hayır, ben de şimdi geldim.', 'uyari_yok']]},
  uyari_gordum: {soz: 'Sağ ol. İsim vermene gerek yok, koridora ben bakarım. Haydi sen dersine git.', veda: 'İyi günler öğretmenim!'},
  uyari_yok: {soz: 'Demek ses başka yerden gelmiş. Vaktini aldım, haydi dersine yetiş. Kâğıt falan yok!', veda: 'Oh, rahatladım! İyi günler öğretmenim.'},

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
const OI_VEDA = 'Teşekkür ederim öğretmenim!';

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
const oi = {acik: false, kap: null, sahne: null, yakin: null, kapi: 'kapali', durak: '', son: '', eskiYer: null, yazT: 0, kaynak: typeof document === 'undefined' ? '' : document.currentScript.src};
const oiHoca = ad => typeof ogretmen === 'function' && ogretmen(ad);
const oiAd = () => { const o = oiHoca(oyuncu); return o ? o.etiket : kisaAd(oyuncu); };

// Çökme koruması: sahne açılırken bugünün tarihi yazılır, çizim oturunca silinir. Sayfa açılışta çöktüyse o gün düz ekran açılır (bazı telefonlarda ekran kartı belleği yetmiyor).
const oiIz = v => { try { if (v === undefined) return localStorage.getItem('okul_ici_iz') === new Date().toDateString(); v ? localStorage.setItem('okul_ici_iz', new Date().toDateString()) : localStorage.removeItem('okul_ici_iz'); } catch (_) {} return false; };

async function okulaGir(){
  if (oi.acik || !bahce) return;
  oi.acik = true; oi.yakin = null; oi.kapi = 'kapali'; oi.durak = ''; tuslar.clear(); Object.assign(bahce, {hedef: null}); bahce.P.vx = bahce.P.vy = 0;
  const saha = $('saha'), ust = saha.parentElement, kap = oi.kap = document.createElement('div'); kap.className = 'oi-kap';
  kap.innerHTML = '<div class="oi-bekle" role="status"><b>🏫</b>Okula giriyorsun…</div>';
  ust.appendChild(kap); ust.classList.add('oi-acik'); kap.addEventListener('pointerdown', e => e.stopPropagation());
  kap.scrollIntoView({block: 'nearest'}); oi.eskiYer = window.onYer; window.onYer = (x, y) => { const k = oi.sahne && !oi.duz ? oi.sahne.yer() : [0, -2]; return oiYerYaz(k[0], k[1]); };
  requestAnimationFrame(oiBekci); sesTik(); if (oiIz()) return oiDuz(); oiIz(true);
  try { const m = await import(new URL('uc_boyut/ic3b.js', oi.kaynak).href); await new Promise(t => setTimeout(t, 30)); if (!oi.acik || oi.kap !== kap) return; oi.sahne = oi.sahne || m.icKur({yakin: oiYakin, cikti: oiCikti, vazgec: oiDuz}); oi.duz = false; oi.sahne.ac(kap, bahceGiy(oyuncu), oiHoca(oyuncu)); }
  catch (h) { oiIz(false); console.error('Okulun içi üç boyutlu açılamadı:', h); if (oi.acik && oi.kap === kap) oiDuz(); return; }
  kap.querySelector('.oi-bekle').remove();
  kap.insertAdjacentHTML('beforeend', '<div class="oi-ipucu">Müdür yardımcısının odası sağda</div><button type="button" class="oi-eylem" hidden></button><button type="button" class="oi-cik">🌳 Bahçeye çık</button>');
  kap.querySelector('.oi-cik').onclick = okuldanCik; kap.querySelector('.oi-eylem').onclick = oiEylem;
  setTimeout(() => { oiIz(false); const i = kap.querySelector('.oi-ipucu'); if (i) i.remove(); }, 6000);
}
// Üç boyut açılamazsa: kapı ve konuşma düz ekranda
function oiDuz(){
  if (!oi.acik) return; oi.duz = true; oi.kapi = 'kapali'; if (oi.sahne) oi.sahne.kapat();
  oi.kap.classList.add('oi-duz'); oi.kap.innerHTML = `<div class="oi-kapi"><small>6. Sınıflar Müdür Yardımcısı</small><b>Hakan Öğretmen</b></div><button type="button" class="oi-eylem">✊ Kapıyı çal</button><button type="button" class="oi-cik">🌳 Bahçeye çık</button>`;
  oi.kap.querySelector('.oi-cik').onclick = okuldanCik; oi.yakin = 'kapi'; oi.kap.querySelector('.oi-eylem').onclick = oiEylem;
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
// Sahne: oyuncu neyin yanında ('kapi' | 'koltuk' | 'cikis' | null)
const OI_EYLEM = {kapi: '✊ Kapıyı çal', koltuk: '🪑 Otur', cikis: '🌳 Bahçeye çık'};
function oiYakin(y){
  oi.yakin = y; const d = oi.kap && oi.kap.querySelector('.oi-eylem'); if (!d) return;
  d.hidden = !y; if (y) { d.textContent = OI_EYLEM[y]; sesTik(); }
}
function oiEylem(){
  const y = oi.yakin, d = oi.kap.querySelector('.oi-eylem'); d.blur();
  if (y === 'cikis') return okuldanCik();
  if (y === 'koltuk') { d.hidden = true; oi.sahne.otur(); return oiKonus(); }
  if (y !== 'kapi' || oi.kapi !== 'kapali') return;
  oi.kapi = 'caldi'; d.hidden = true; const kap = oi.kap; if (!oi.duz) oi.sahne.cal();
  [0, .2, .4].forEach(t => { nota(330, t, .07, 'triangle', .22); nota(495, t, .04, 'sine', .1); });
  setTimeout(() => { if (oi.kap !== kap) return; oi.kapi = 'acik'; nota(587, 0, .16, 'triangle', .08); nota(784, .1, .22, 'triangle', .08); if (oi.duz) { kap.querySelector('.oi-kapi').insertAdjacentHTML('beforeend', '<i>Gel!</i>'); setTimeout(() => { if (oi.kap === kap) { d.remove(); kap.querySelector('.oi-kapi').remove(); oiKonus(); } }, 900); } else oi.sahne.kapiAc(); }, 1100);
}
function oiCikti(){ oi.kapi = 'kapali'; }   // öğrenci odadan uzaklaştı, kapı kapandı

/* Konuşma ekranı */
function oiKonus(){
  oi.kap.parentElement.classList.add('oi-sohbet');
  const p = document.createElement('div'); p.className = 'oi-konus'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Hakan Öğretmen ile konuşma');
  p.innerHTML = `<div class="oi-yuz">${avatar({karakter: 'ogr_hakan', arka: ''})}</div><div class="oi-govde"><div class="oi-bas"><b>Hakan Öğretmen</b><button type="button" class="oi-kalk" title="Konuşmayı bitir ve kalk">Kalk ✕</button></div><p class="oi-soz" aria-live="polite"></p><div class="oi-cevap"></div></div>`;
  if (oi.duz) oi.kap.insertAdjacentHTML('beforeend', `<div class="oi-buyuk">${avatar({karakter: 'ogr_hakan', arka: ''})}</div>`);
  oi.kap.appendChild(p); p.querySelector('.oi-kalk').onclick = () => oiBitir(false); p.querySelector('.oi-soz').onclick = () => { oi.hizli = true; };
  const l = OI_ACILIS.filter(a => a !== oi.son); oi.son = l[Math.floor(Math.random() * l.length)]; oiDurak(oi.son);
}
function oiDurak(ad){
  oi.durak = ad; const d = HAKAN_SOZ[ad], p = oi.kap.querySelector('.oi-konus'), s = p.querySelector('.oi-soz'), c = p.querySelector('.oi-cevap'), harf = [...d.soz]; let n = 0; clearInterval(oi.yazT);
  oi.hizli = matchMedia('(prefers-reduced-motion: reduce)').matches; s.innerHTML = '<span></span><span class="oi-gizli"></span>'; const [a, b] = s.children; a.textContent = ''; b.textContent = d.soz; c.innerHTML = ''; if (!oi.duz) oi.sahne.konus(true);
  const bitti = () => {
    clearInterval(oi.yazT); a.textContent = d.soz; b.textContent = ''; if (!oi.duz) oi.sahne.konus(false);
    if (d.not) c.insertAdjacentHTML('beforeend', `<small>${esc(d.not)}</small>`);
    (d.cevap || [[d.veda || OI_VEDA, '']]).forEach(([yazi, git], i) => { const e = document.createElement('button'); e.type = 'button'; e.textContent = yazi; e.dataset.no = i + 1; e.onclick = () => oiSec(yazi, git); c.appendChild(e); });
    if (d.kagit) oiKagitVer(d.kagit);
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
// gonder: konuşma tamamlandı, öğrenci kapıya kadar kendiliğinden yürür; değilse yalnız kalkar, odada gezer
function oiBitir(gonder){
  clearInterval(oi.yazT); oi.durak = ''; oi.kap.querySelectorAll('.oi-konus,.oi-kagit').forEach(e => e.remove()); oi.kap.parentElement.classList.remove('oi-sohbet'); tuslar.clear();
  if (oi.duz) return oiDuz(); oi.sahne.kalk(gonder);
}
if (typeof document !== 'undefined') {
  document.head.insertAdjacentHTML('beforeend', `<style>
.oi-kap{position:absolute;z-index:5003;overflow:hidden;border-radius:18px;background:#d9d2c4;font:700 15px/1.4 system-ui,sans-serif;color:#1e293b}
.oi-kap>canvas{position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:none}
.oi-acik>.uc-dugme,.oi-acik>#bhSoru,.oi-acik>#btnAyril,.oi-acik>.bh-noel,.oi-sohbet>.bo-kutu{display:none!important}
.oi-bekle{position:absolute;inset:0;display:grid;place-items:center;align-content:center;gap:12px;background:linear-gradient(180deg,#46546f,#2f3a52);color:#fff;font-size:20px;font-weight:800}.oi-bekle b{font-size:46px}
.oi-ipucu{position:absolute;left:50%;top:14px;transform:translateX(-50%);padding:8px 16px;border-radius:999px;background:rgba(15,23,42,.8);color:#fff;font-weight:800;white-space:nowrap;pointer-events:none}
.oi-kap button{font:800 15px/1.25 system-ui,sans-serif;cursor:pointer;touch-action:manipulation}.oi-kap button:focus-visible{outline:3px solid #fde68a;outline-offset:2px}
.oi-eylem{position:absolute;left:50%;bottom:76px;transform:translateX(-50%);padding:13px 26px;border-radius:999px;border:3px solid #fff;background:linear-gradient(180deg,#fbbf24,#d97706);color:#3b1d00;font-size:18px!important;box-shadow:0 6px 18px rgba(0,0,0,.35);white-space:nowrap;animation:oiGel .25s cubic-bezier(.2,1.3,.4,1)}.oi-eylem[hidden]{display:none}
@keyframes oiGel{from{opacity:0;transform:translate(-50%,12px) scale(.9)}}
.oi-cik{position:absolute;right:12px;bottom:12px;padding:8px 14px;border-radius:999px;border:3px solid #fff;background:linear-gradient(180deg,#22c55e,#15803d);color:#fff;font-size:14px!important;box-shadow:0 4px 12px rgba(0,0,0,.3)}.oi-sohbet .oi-cik{display:none}
.oi-joy{position:absolute;left:14px;bottom:14px;width:112px;height:112px;border-radius:50%;background:rgba(255,255,255,.3);border:3px solid rgba(255,255,255,.8);touch-action:none;display:none}.oi-joy i{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:0 2px 8px rgba(0,0,0,.3)}
.oi-konus{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);box-sizing:border-box;width:min(760px,calc(100% - 24px));max-height:calc(100% - 24px);overflow:auto;display:flex;gap:14px;padding:14px 16px;border-radius:20px;background:rgba(255,255,255,.96);box-shadow:0 10px 34px rgba(0,0,0,.4)}
.oi-yuz{flex:none;width:84px;height:84px;border-radius:50%;overflow:hidden;background:linear-gradient(180deg,#64748b,#3d4a63);border:3px solid #e0a526}.oi-yuz svg{display:block;width:140%;margin:-14% 0 0 -20%}
.oi-govde{flex:1;min-width:0}.oi-bas{display:flex;align-items:center;justify-content:space-between;gap:8px}.oi-bas b{color:#1e3a8a;font-size:16px}.oi-kalk{padding:4px 11px;border-radius:999px;border:2px solid #cbd5e1;background:#fff;color:#475569;font-size:12px!important}
.oi-soz{margin:4px 0 10px;font-size:18px;line-height:1.4;font-weight:700;color:#0f172a;cursor:pointer}.oi-gizli{visibility:hidden}
.oi-cevap{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;min-height:46px}.oi-cevap small,.oi-cevap em{grid-column:1/-1}.oi-cevap small{color:#9f1239;font-size:13px}.oi-cevap em{justify-self:end;padding:9px 15px;border-radius:16px 4px 16px 16px;background:#dcfce7;color:#14532d;font-style:normal}
.oi-cevap button{display:flex;align-items:center;gap:9px;padding:10px 13px;border-radius:14px;border:2px solid #93c5fd;background:#eff6ff;color:#1e3a8a;text-align:left}.oi-cevap button:hover{background:#dbeafe;border-color:#3b82f6}.oi-cevap button::before{content:attr(data-no);flex:none;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#3b82f6;color:#fff;font-size:12px}
.oi-kagit{position:absolute;right:4%;top:6%;box-sizing:border-box;width:min(280px,58%);padding:14px 16px 10px;border-radius:6px;background:linear-gradient(#fffef7,#fdf6dd);border-top:9px solid var(--r);box-shadow:0 12px 30px rgba(0,0,0,.4);transform:rotate(2deg);animation:oiKagit .45s cubic-bezier(.2,1.3,.4,1);pointer-events:none}
@keyframes oiKagit{from{opacity:0;transform:translateY(60px) rotate(-10deg) scale(.5)}}
.oi-kagit>b{display:block;margin-bottom:6px;color:var(--r);font-size:17px}.oi-kagit div small{display:block;color:#64748b;font-size:11px}.oi-kagit p{margin:7px 0;padding:7px 0;border-top:1px dashed #cbbf98;border-bottom:1px dashed #cbbf98;font-size:16px}
.oi-alt{display:flex;justify-content:space-between;align-items:end;gap:8px;font-size:12px;color:#475569}.oi-alt i{white-space:nowrap;font:italic 700 15px "Segoe Script","Bradley Hand",cursive;color:#1e3a8a;transform:rotate(-4deg)}.oi-oyun{display:block;margin-top:6px;text-align:center;color:#94a3b8;font-size:11px}
.oi-duz{background:linear-gradient(180deg,#4b5a78 0 70%,#c9bda6 70%)}.oi-buyuk{position:absolute;left:50%;top:3%;height:58%;aspect-ratio:1;transform:translateX(-50%)}.oi-buyuk svg{display:block;width:100%;height:100%}.oi-kapi{position:absolute;left:50%;bottom:22%;transform:translateX(-50%);width:min(210px,46%);height:62%;display:grid;place-items:center;align-content:center;gap:4px;border-radius:6px 6px 0 0;background:#2f333b;border:8px solid #aeb4bd;border-bottom:0;color:#fff;text-align:center}.oi-kapi small{color:#cbd5e1}.oi-kapi i{padding:6px 16px;border-radius:14px;background:#fff;color:#0f172a;font-style:normal}
@media (pointer:coarse){.oi-joy{display:block}.oi-sohbet .oi-joy{display:none}.oi-acik:not(.oi-sohbet) .bo-kutu{left:140px}}
@media (max-width:767px),(max-height:560px){.oi-cik{right:8px;bottom:8px;padding:7px 11px;font-size:12px!important;border-width:2px}.oi-joy{width:96px;height:96px}.oi-eylem{bottom:64px;padding:11px 20px;font-size:16px!important}.oi-konus{gap:9px;padding:9px 11px;bottom:8px;width:calc(100% - 16px)}.oi-yuz{width:48px;height:48px;border-width:2px}.oi-soz{font-size:15px;margin:2px 0 7px}.oi-cevap{gap:5px}.oi-cevap button{padding:7px 10px;font-size:13px!important}.oi-kagit{right:2%;top:2%;width:min(270px,76%);padding:7px 11px 5px;border-top-width:6px;font-size:13px}.oi-kagit div small{display:inline;margin-right:6px}.oi-kagit p{font-size:13px;line-height:1.3;margin:3px 0;padding:3px 0}.oi-kagit>b{font-size:14px;margin-bottom:2px}.oi-alt{font-size:11px}.oi-alt i{font-size:13px}.oi-oyun{margin-top:2px;font-size:10px}}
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
