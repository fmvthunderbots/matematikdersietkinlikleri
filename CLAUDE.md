# Matematik Etkinlik Portalı

5., 6. ve 7. sınıflar için tarayıcıda çalışan matematik oyunları portalı. Derleme adımı yok, düz HTML/JS.
Yayın adresi: https://fmvthunderbots.github.io/matematikdersietkinlikleri/ (GitHub Pages, `main` dalı).
Eski adres https://matematikoyunlari.web.app (Firebase Hosting) Aralık 2026'da trafik kotasını aştı; artık yayın yalnız GitHub Pages.
web.app'te yalnız `webapp-duyuru/index.html` var (her adres ona düşer): bulanık GitHub ana sayfası üstünde "Sitemiz taşındı" ve yeni adrese düğme.
Veritabanı (Realtime Database, proje `zihindencarpma`) hostingden bağımsız, kullanılmaya devam ediyor.

## Yayınlama ve yönetim

1. `git push origin main` (GitHub Pages). Firebase hosting'e deploy yapılmıyor.
- Veritabanı kuralları `database.rules.json`: herkes okur; skor düğümlerine yalnız yeni kayıt eklenir (silme/değiştirme yok),
  Zeka Arenası rekoru yalnız artar, öğrenci listeleri salt okunur, metinde `< > " & `` yasak, `score`/`puan` ≤ 1.000.000.
  Kural değişince: `firebase.cmd deploy --only database --project zihindencarpma`. Yeni düğüm adı `scores...` ya da
  `students_...` ile başlamazsa kural ona izin vermez; ekleyin.
- Silme, öğrenci listesi yazma gibi yönetici işleri Firebase CLI ile (kuralları atlar): `firebase.cmd database:update /<düğüm> dosya.json`.
  Git Bash'te önce `export MSYS_NO_PATHCONV=1` (yoksa `/düğüm` Windows yoluna çevrilir). Türkçe anahtarları JSON dosyasına
  `ensure_ascii` ile yazın; komut satırında Türkçe harf bozulur. İşten önce tam yedek: `curl .../.json` (kural root okumayı kapattığı
  için CLI ile: `firebase.cmd database:get / > yedek.json`).
- Oyun içindeki öğretmen düğmeleri (öğrenci ekle/sil, skorları sıfırla) kurallar yüzünden artık çalışmaz; bilerek.

## Yapı

- `index.html`: portal. Oyun kartlarını gösterir. Yönetim paneli (2026-11-17) kaldırıldı; öğrenci listesi, skor
  temizliği gibi işleri kullanıcı Claude'a söyler, Claude Firebase CLI ile yapar (önce yedek alır).
- `oyunlar.js`: oyun listesi (`SISTEM_OYUNLARI`). Yeni oyun = bu listeye yeni blok (`id`, `title`, `grade`, `image`, `url`).
- `oyunlar/<oyun>/`: her oyunun `.html` dosyası, kapağı ve yalnız ona ait görsel/sesleri. Sürümleri aynı klasörde
  (`yazili_arenasi/` 5-6-7, `anitkabir_yolu/` 5-6). Oyun içi yollar klasöre göre göreli (`url('bg.jpg')`).
  Yeni oyun: `oyunlar/<yeni_oyun>/` klasörü açın, `oyunlar.js` listesinin sonuna `./oyunlar/<yeni_oyun>/...` yazın.
  Portal en son ekleneni en başta gösterir; `sabit: true` olanlar (4 İşlem 1 Kelime, Matematik Dünyası) hep ilk karttır.
- `ortak/`: birden fazla oyunun kullandığı görseller; oyunlardan `../../ortak/...` ile çağrılır.
  `ortak/karakter.js` (karakter/eşya çizimleri, 142 eşya; `yilbasi: true` olanlar dükkânın "❄️ Kış" sekmesinde; 12 evcil hayvan `kat: 'evcil'` karakteri takip eder; Evcil Hayvan sekmesinde iki raf (`EVCIL_RAF`): 6 kış hayvanı (`raf: 'kis'`, `EVCIL_BITIS` 1 Mart 2027'de dükkândan, avatardan ve bahçeden kalkar; `evcilVar`) ve 6 klasik (`raf: 'klasik'`: hamster, kaplumbağa, muhabbet kuşu, sultan papağanı, kedi, köpek; hep kalır); `ozel: 'takvim'` olan Kar Tilkisi satılmaz, yalnız takvimden kazanılır) ve `ortak/pencere.js` (sayfanın kendi uyarı penceresi
  `pencere()` ve `bildir()`; alert/prompt yerine) 4 İşlem 1 Kelime ile Matematik Dünyası'nın ortak kodudur.
  `ortak/bahce.js` iki oyunun okul bahçesidir (öğrenci karakterini yürütür, sahalara katılır, kantine girer); sayfanın ana
  betiğinden sonra yüklenir, sayfa `bahceAdlari`, `bahceGiy`, `bahceSahip`, `bahceOdul`, `bahcePuan`, `bahceRozet`, `kantinAc` tanımlar.
  Bahçede yapılan değişiklik iki sınıfa birden yansır.
  2026-12: kış teması (karlı zemin, kar yağışı, yılbaşı ağacı; kar topu, kardan adam, buz pateni alanları), karakterler küçültüldü,
  bahçe kaydırmasız tek ekrana sığar. Tema tarihle kendiliğinden biter (`ortak/karakter.js`): `YILBASI_BITIS` (4 Ocak 2027) gelince
  dükkânın Yılbaşı sekmesi ve alınmamış yılbaşı eşyaları (`satista`) ve çatı ışıkları kalkar; kar sürer. Meydandaki çam, yol başındaki kemer ve dolaşan kardan adam 1 Ocak 2027'de kaldırıldı (kullanıcı istedi).
  `KIS_BITIS` (8 Mart 2027: şenlikten bir hafta sonra, son haftanın ödülü alınabilsin) gelince sayfalar `bahce.js` yerine kış öncesi bahçeyi (`ortak/bahce_yaz.js`) yükler (`document.write` satırı).
  Azman (1 Ocak 2027, kullanıcı istedi; okulun gerçek turuncu kedisi, çocuklar istemiş): bahçede dolaşan turuncu kedi, üstünde "🐱 Azman" yazar. Günün sorusunu o sorar
  (önce Noel Baba, 2026-12-09'dan sonra kardan adam sorardı; kod adı `noel` kaldı: `B.noel`, `noelSor`, `noelKonus`). Bugün sormadıysa girişten birkaç saniye sonra öğrencinin yanına kendisi gelir
  (`N.gel`), "Miyav! Sana bir soru sorayım mı?" der. Sorular kedi konulu, esprili (`kediSoru`, `ortak/karakter.js`; `noelSoru` Kar Hazinesi'nde kaldı). Çizimi özgün: turuncu, çizgisiz (beyaz çizgileri 2 Ocak 2027'de kullanıcı istemedi),
  beyaz göğüs/göbek/burun/pati, yeşil göz (`AZMAN_SVG`; 3B `yapilar3b.js` `evcil_azman`); bir çizgi film kedisinin kopyası değil. Doğru cevaba `NOEL_JETON` (50) jeton ve `NOEL_HEDIYE`'den
  öğrencide olmayan bir süs verir: dolaba `{islem: 'hediye'}` kaydı (süs yoksa `esya: 'jeton'`). 6. sınıfta jeton bu kayıttan
  günde bir kez sayılır (`dolapDurumu` `odul`), 5. sınıfta kumbaraya `yatir` girer (sayfanın `bahceOdul`). Soru hakkı cihazda (localStorage `noel_<ad>_<gün>`).
  Aydın Abi (`ortak/kantin_soru.js`): bahçeden kantine girince günde bir matematik sorusu (`kantinSoru(5|6)`, sınıfa göre ayrı kalıplar); doğru cevap `ODUL_TAVAN.kantin` (50) jeton,
  yanlış cevap da günün hakkını bitirir, "Çözmeden kantine gir" hakkı bitirmez. Kayıt dolapta `{islem:'odul', tur:'kantin', anahtar: gün, miktar}`; hak bu kayıttan okunur (her cihazda geçerli). Sayfanın `kantinAc`'ı `kantinciSor`'u bekler.
  Kış Şenliği (`SENLIK_BAS` 20 Aralık 2026 – `SENLIK_BITIS` 1 Mart 2027, kullanıcı 25 Aralık'ta şubat sonuna uzattı; `ortak/karakter.js`): sayfalar bu aralıkta bahce.js'ten sonra
  `ortak/kis_senlik.js` yükler. İçinde Kış Takvimi (30 Aralık 2026, kullanıcı istedi: bahçeye günün ilk girişinde "🪙 N jeton topla" ekranı kendiliğinden çıkar (`takvimTopla`), oyun oynamak gerekmez, öğretmene de çıkar; art arda günlerde jeton ikiye katlanır: 10, 20, 40, 80, 160, 320, 640, 7. gün Kar Tilkisi de gelir, 8. gün 10’dan başlar; günde bir kez, kayıt dolapta; hafta sonu, 1 Ocak ve yarıyıl tatili `TATIL_BAS`/`TATIL_BITIS` 25 Ocak-7 Şubat seriyi bozmaz; pencerede yalnız o ay görünür),
  haftalık yapı yarışması (`YAPILAR`, kis_senlik.js: Kardan Kale 20-27 Aralık sağ üst köşede, İglo 28 Aralık-3 Ocak sol üst köşede (Işık Kulesi istenmedi, kullanıcı karla ilgili bir yapı istedi), Kayak Evi 4-10 Ocak kantinin solunda (1 Ocak 2027'de Yıldız Gözlemevi yerine, kullanıcı yine kar/kış temalı istedi), Rüzgâr Değirmeni 11-17 Ocak pistin sağ altında, Keşif Balonu 18-24 Ocak pistin sol altında, tatilde yarışma yok, Saat Kulesi 8-14 Şubat futbol sahasının sağ altında, Dönme Dolap 15-21 Şubat parkın sağında, Uzay Roketi 22-28 Şubat futbol sahasının sol üstünde; oradaki çam çizilmez; yeni hafta = yeni satır + çizim;
  hedef öğrenci sayısı × `KALE_KISI` oyun (6. sınıfta 6, 5. sınıfta 3: 5'lerde her oyun 6'lardakinin 2 katı ilerletir; kullanıcı 1 Ocak 2027'de istedi, önce ikisi de 10'du; hesap kayıtlardan yapıldığı için geçmiş haftalara da uygulandı, yeni bitiren şubeler ödülü girişte alır), o hafta oynanan her oyun sayılır, günlük sınır yok; ilk bitiren şubede herkese 1000, ikincide 500, sonrakilerde 200 jeton (`yapiOdul`; sıra hedefi dolduran oyunun saatinden, 5 ve 6. sınıf ayrı; satırdaki `kat` o hafta içinde bitiren şubelerin ödülünü katlar: İglo'da 2.5, yani 2500/1250/500, kullanıcı 30 Aralık'ta yalnız o hafta için istedi, geç bitirene normal ödül; en büyüğü `ODUL_TAVAN.kale`'yi geçemez) ve yapı `KIS_BITIS`'e (7 Mart 2027 sonu) kadar o şubenin bahçesinde kalır,
  bitmeyen yapı bir hafta daha durur (`yapiDevam`, etiketinde 🔒): şube o haftanın yapısını bitirince ondan sonra oynanan oyunlar yarım yapıya da sayılır, kaldığı yerden biter ve ödülü (sırası geç bitirenlerden sonra) verilir; girişte kişi başı günde bir kez bilgi penceresi çıkar (`haftaBilgi`: o haftanın ödülü katlıysa onu duyurur, öğretmene de; değilse yarım yapıyı anlatır); o hafta da bitmezse kalkar; ödül kaydı `{islem:'odul', tur:'kale', anahtar: yapı id, sube, sira}` şubeyi bitirmiş sayar, mevcut artsa da yapı ve sıra bozulmaz. Bu yüzden kis_senlik.js şenlikten sonra da 7 Mart'a kadar yüklenir, o dönemde yalnız kazanılmış yapıları çizer ve alınmamış yapı ödülünü girişte verir;
  biten yapının yanında "🎉 Kutla!" çıkar: fişek, konfeti, herkes zıplar, şubenin bahçesindeki herkes görür, kayıt kişi başı dakikada en çok bir),
  Kar Hazinesi (günde 3 sandık, soru), Havai Fişek (50 jeton, hazır yazılar) ve Dev Kardan Adam var. Kış Çamı (şubenin süslediği çam) 1 Ocak 2027'de kalktı (kullanıcı istedi):
  yerine meydanda büyük bir kardan adam durur ("⛄ <şube> Kardan Adamı"; `devKayit`, `devCiz`, `devAc`). Şube birlikte süsler: şapka, gözlük, atkı/kolye yerlerine dükkân eşyası takılır
  (yalnız `kat` sapka/gozluk/yaka), her yerde en son takılan görünür; fiyat `devFiyat` (dükkân fiyatından, 10-50 jeton), öğrenci başına günde `DEV_GUN` (3) süs; öğretmen bedava, sınırsız.
  Kayıt `{islem:'dev', kat, esya}` (öğretmen ve misafirde `sube`); 6. sınıfta `dolapDurumu` fiyatı koddan hesaplar. Çam süslerine harcananın yarısı (`camIadesi`) öğrenciye bir kez geri verilir
  (kullanıcı kararı: herkese yarısı): girişte "Jetonların geri geldi!" penceresi (`camIade`; başka pencere açıksa bahçede sonra), kayıt `{islem:'odul', tur:'camiade', anahtar:'cam', miktar}`;
  6. sınıfta `dolapDurumu` miktarı süs kayıtlarından yeniden hesaplar (yazılan sayıya güvenmez), 5. sınıfta kumbaraya `yatir` girer. Eski `{islem:'susle'}` kayıtları silinmedi.
  Şenlik düğmeleri bahçe başlığının yanında. Öğretmen bahçeye girince sınıf sorulmaz (kullanıcı 31 Aralık 2026'da istedi): kendi sınıflarının öğrencileri birlikte görünür; birden çok şubesi varsa yalnız kardan adama ya da haftalık yapıya bakarken "Hangi sınıfın…" diye sorulur (`subeyeBak`) (6. sınıfta `OGRETMEN` `senlik`: Batıkan 6-A/6-B, Derya 6-D/6-E, Meryem 6-C sorulmaz; 5. sınıfta `siniflar`) (cihaz son seçimi hatırlar
  `senlik_sube_<ad>`), o şubenin kardan adamını ve yapılarını görür; öğretmenin süs kaydı `{islem:'dev', kat, esya, sube}`. Bahçede ayrıca kızak tepesi ve kendi kardan adamını süsleme var.
  Dolap kayıtları: `{islem:'odul', tur, anahtar, miktar}` (aynı tur+anahtar bir kez, `ODUL_TAVAN`), `{islem:'kazan', esya}`, `{islem:'fisek', mesaj}`, `{islem:'susle', sus}` (eski çam süsü), `{islem:'dev', kat, esya}`, `{islem:'kutla', sube, yapi}`, `{islem:'kardan', sapka, gozluk, yaka}`.
  Sayfalar şenlik için `bahceKim`, `bahceSinifNo` (5/6), `bahceSube`, `bahceSubeler`, `bahceSubeAdlari`, `bahceOyunlar`, `bahceBakiye`, `bahceHarca` tanımlar.
  Üç boyutlu bahçe (2026-12-28, yalnız kış bahçesinde): `ortak/bahce_3b.js` iki sayfada bahce_online.js'ten sonra yüklenir; cihazda WebGL2 varsa bahçeyi 3B açar, yoksa (ya da ekran kartı yerine yazılımla çiziyorsa), yüklenemezse ya da oynanamayacak kadar yavaşsa 2B bahçe açılır.
  Sağ alttaki düğme görünümü değiştirir (localStorage `bahce_gorunum`). Kurallar, sorular, jeton, şenlik ve çevrimiçi hep 2B kodda (`bahce.js`, `kis_senlik.js`, `bahce_online.js`); `ortak/uc_boyut/bahce3b.js` her karede `bahce` nesnesini okuyup çizer
  ve yerleşim tablolarını (`ALAN`, `YER`, `KIZAK`, `YAPILAR` yer...) `yerlesim3b.js`'teki metre ölçüleriyle değiştirir. Yeni özellik önce 2B kodda yapılır; sahada yeni bir nesne çizilecekse 3B karşılığı da eklenir (yeni haftalık yapı: `yapilar3b.js` + `YAPI`).
  Hız: `hiz3b.js` kare süresine bakıp çözünürlüğü ayarlar (test: `hiz3b.test.js`), 2B'ye kendiliğinden yalnız saniyede ~6 karenin altında geçer; pencere arkadayken tarayıcı seyrek kare ister, bu yavaşlık sayılmaz. Ekran kartı bağlantısı koparsa 3B kaldığı yerden sürer.
  Telefon ve tablette (`pointer: coarse`) ya da 4 GB ve altı bellekte `arac3b.js` `HAFIF`: tuval dokuları yarı boyutta, gölge haritası 1024 (tam boyutta telefonda sekme bellek yetmeyip kapanıyordu). Telefon ve tablette bahçe kendiliğinden 2B açılır, 3B'yi öğrenci 🧊 3B gez ile seçer (Samsung S25'te ana ekran uygulamasında bile sayfa çöktü, 2026-12-28; neden bulunamadı). 3B indirilmeye başlarken localStorage `bahce_3b_iz` adımı yazar (`yukle`, `kur`, `ciz`, `gez`); sayfa kapanınca ya da arkaya geçince silinir. Açılışta duruyorsa önceki açılış çökmüştür: 2B açılır, mesajda hangi adımda çöktüğü yazar, öğrenci 🧊 3B gez ile yeniden dener. `ciz` adımında `bahce_3b_ayrinti` ilk 900 karede 'kare/kurulan kişi' tutar, mesajda (3. kare, 12 kişi) diye görünür. S25 "açılırken" çöktü; HAFIF'te kenar yumuşatma ve gölge haritası kapalı, piksel oranı en çok 1,25 (yine çöktü). HAFIF'te karakterler BatchedMesh'le toplanmaz (`yigin` boş; Adreno'da çoklu çizim şüphesi), her parça kendi çizimi. Telefon/tablette 3B çökünce (bir dahaki açılışta) ya da 10 sn açık kalınca `scores_tani3b`'ye ad içermeyen kayıt gider: `{olay: 'coktu'|'acildi', adim, ayrinti, gpu, tarayici, ekran, bellek, sayfa, uygulama, ts}`; okumak için `curl https://zihindencarpma-default-rtdb.firebaseio.com/scores_tani3b.json`. S25 (Adreno 830, Chrome 159) 2026-12-28'de `kur` adımında (sahne kurulurken, ilk kareden önce) çöktü; iPad'de açıldı. HAFIF'te `arac3b.js` `bolum()` kurulan bölümü, son tuvali ve ağı `bahce_3b_ayrinti`'ye yazar (ör. 'okul Zemin tuval7 2048x1408'), çökme kaydında `ayrinti` olarak gelir.
  Telefonda çökme tanısı: Matematik Dünyası `?yerel=1&tani=1` (`uc_boyut/tani3b.js`): sahneyi parça parça (okul binası kendi parçalarına bölünür) çizer, sonra karakterlerle 20 sn tam açar; çökünce "Yeniden Yükle" kaldığı yerden sürer, çökeni atlar (localStorage `bahce_3b_tani`). Bitince özet ekranın başında.
  Karakterlerin gövde, kol ve bacakları `yigin3b.js` ile tek çizimde toplanır (düz renkli Lambert parçalar; eldeki eşya, yüz ve şapka ayrı çizilir).
  Bina `okul3b.js`, gök `gok3b.js`, karakter `karakter3b.js`, eldeki eşya `esya3b.js`. Çevrimiçi kayıtta 2B'deki yer durur, 3B'deki tam yer sayının 4-7. basamağındadır. `bahce_yaz.js` için 3B görünüm yok.
  Kıyafetler `giysi3b.js` (şapka, yaka, pelerin; yeni kıyafet oraya da model ister, yoksa 2B resmi levha olarak asılır ve konsol uyarır), Atatürk büstü `bust3b.js`. Birleştirilen parçalarda eksi ölçek (scale -1) kullanmayın: yüzler ters döner.
  Hava saate göre kararır: `ortak/gunes.js` İstanbul için güneş açısını hesaplar, 3B'de `gok3b.js` `gece(k, kizil)` ve `okul3b.js` `gece(k)` (lambalar, pencereler), 2B'de `bahce.hava` örtüsü uygular. Denemek için adrese `saat=20` ekleyin.
  Azman soruyu hemen açmaz: yanına gelince küçük ✓ ✕ kutusu çıkar (`noelSor`), ✓ denirse soru gelir; ✕ denirse uzaklaşıp dönene kadar sormaz.
  Koşma (kullanıcı 29 Aralık 2026'da istedi): ok basılı tutulunca yürür, art arda basılınca ya da yere art arda tıklanınca oyuncu 1,75 kat hızla koşar, basmalar kesilince (tuşta 450, tıklamada 700 ms) yürüyüşe döner; 3B'de sağ/sol koşturmaz; tekere iki kez dokunup tutunca koşar. `kosu`, `ciftBas` ve `KOSU_HIZ` `bahce.js` ile `bahce_yaz.js`te aynı koddur (test: `kosu.test.js`), 3B aynı değişkenleri kullanır.
  Tarih dışında denemek için adrese `senlik=1` ekleyin. Görünen metinlerde yılbaşı/Noel sözcüğü yok (MEB); kemer ve fişeğin "Mutlu yıllar!" yazısı 1 Ocak 2027'de kalktı; kod adları (`noelSoru`, `yilbasi`) eski kaldı.
  Yeni yıl geri sayımı ve müziği (`ortak/yeni_yil.js`) 1 Ocak 2027'de silindi (kullanıcı istedi); 3B'deki `bahce.gokBak` kaldı.
  Jeton Bankası (`ortak/banka.js`, kullanıcı 31 Aralık 2026'da istedi; okulun içinde, girişin solundaki lacivert bankamatik; bahçede bankamatik yok, kullanıcı içeride istedi. `ic3b.js` BANKA, yakınlık adı `banka`; öğrenci yanına gelince ya da ona tıklayınca sorusuz açılır, kapanınca "Jeton Bankası’nı aç" düğmesi kalır; üç boyut açılamazsa düz ekranda düğmedir): öğrenci kendi sayfasındaki (5 ya da 6) arkadaşına jeton gönderir. Bankamatiğin ayrı şifresi yoktur (kullanıcı kararı): öğrencinin oyundaki şifresi, cihaz bilse de her girişte sorulur. Gönderim tek kayıttır: `{name, islem: 'gonder', kime, miktar, ts}` (5. sınıfta kumbara, 6. sınıfta `scores_matdunya_dolap`); gönderenden düşen ve alana gelen aynı kayıttan hesaplanır (`jetonFark`, iki sayfanın `cuzdan`ı ve Ayarlar tablosu). Günlük sınır `GONDER_GUN` (500; öğretmende alan kişi başına) hesapta da zorlanır, aşan kayıt sayılmaz; bakiye denetimi yalnız tarayıcıda. Serbest yazı yok. Alan öğrenciye bahçede ya da okulun içinde bir kez haber çıkar (localStorage `banka_gor_<ad>`). Yaz bahçesinde (8 Mart 2027) okul kapısı yok: `bahce_yaz.js`e BOLGE `okul` eklenmezse bankaya da girilemez.
  Okulun içi (2026-12-31, yalnız kış bahçesinde; `ortak/okul_ici.js` iki sayfada bahce_3b.js'ten sonra yüklenir): okul kapısının önünde (BOLGE `okul`, 2B ve 3B) "Okula girmek ister misin?" ✓ → bahçe durur, `ortak/uc_boyut/ic3b.js` kendi sahnesini açar (bahçe 2B açıkken de): giriş holü, koridorun başı, Hakan Öğretmen'in (6. sınıflar müdür yardımcısı, `ogr_hakan`) odası. Öğrenci kapıyı çalar, "Gel!" denince girer, koltuğa oturur, seçenekli konuşma sürer, kendiliğinden dışarı yürür. Üç boyut açılamazsa ya da sayfa o gün açılışta çöktüyse (localStorage `okul_ici_iz`) düz ekranda aynı konuşma.
  Konuşma `HAKAN_SOZ` ağacında (`soz`, `cevap: [[yazı, sonraki]]`, sonda `kagit: [tür, yazı]` ya da `form: yazı`, `not`, `veda`); her gelişte `OI_ACILIS`tan farklı açılış. Yeni söz eklerken: söz en çok 150, cevap 45, kâğıt 60 harf; döngü yok, her yol biter, revirde `OI_REVIR_NOT` şart. Uyarı formu (2 Ocak 2027, kullanıcı istedi: "uyarı kâğıdı" yok, formu öğretmen yazar): form yalnız onunla gelene işler (`once: 'form'`). Çocuk her açılışta "Öğretmenim beni uyarı formuyla gönderdi." diyebilir (`formla`; `acilis_form`da form elindedir), sonra formda yazanı söyler: dersin huzurunu bozma (`ders_form`), ödev (`odev_form`), sürekli geç kalma (`gec_form`), telefon (`telefon_form`); form ekranda görünür, öğrenciye verilmez, dosyaya girer. Formsuz gelen, itiş kakış dahil, hep sözlü uyarıda kalır (`oiSozlu`; `adim: 1` ya da formsuz gelinen `form` durağı): 7 adım kartı kendiliğinden çıkar, "buradasın" ve "sıradaki" adım işaretlenir, "Bak, bir sonraki adım uyarı formu!" cümlesini motor ekler (`OI_SOZLU`; duraklara ayrıca yazılmaz). Kopya kurula gider. Dersin huzurunu bozan her açılışta söyleyebilir, önce uyarıcı konuşma, sonra tavsiye. "Ben yapmadım" diyene hemen inanmaz, sorgular (`uyari_degil` → `sor_*`, `ders_inkar` → `din_*`; kullanıcı istedi): en az üç soru, çelişen uyarı alır, sözleri tutarlı olan aklanır; suçsuz çocuğun çıkış yolu kaldırılmaz. Test `node --test ortak/okul_ici.test.js`. Sözlerin çoğunda birden çok söyleyiş vardır (`soz` dizi olabilir, `{ad}` öğrencinin ilk adı); az önce konuşup yeniden gelene `tekrar_*` açılışları (`oi.iz`). Konuşma sözlüdür, kâğıt uzatılmaz (kullanıcı istedi; hatırlatma ve tebrik kâğıtları kalktı): yalnız birine gösterilecek izinler (derse kabul, revir, yemek, arama, çıkış) elden verilir, öğrenci alıp cebine koyar (`ic3b.js` `al(bitince)`). Hiçbir şey kaydedilmez, jeton yok, kâğıtta "Oyun kâğıdıdır" yazar. Karakterin üstünde, kapı etiketinde ve konuşmada "Hakan Öğretmen" yazar; yalnız kapının yanındaki tabelada tam adı (Hakan YAVUZER) yazar (kullanıcı 1 Ocak 2027'de istedi; `ic3b.js` `kapiTabela`, düz ekranda `oi-kapi`).
  Okul kuralları (2 Ocak 2027, kullanıcı istedi: müdür yardımcısı kuralı ve verdiği cezayı ODAK belgelerine göre, uzatmadan açıklasın): metinler `okul_ici.js` `OI_KURAL` (11 konu), `OI_ADIM` (7 adım), `OI_UYARI`. Kaynak okulun ODAK belgeleri (okul kuralları içerik ve işleyiş, sınav kuralları, 7 adım, olumsuz davranışlarda izlenecek yol); belgeler depoya girmez, değişince yalnız bu üç liste güncellenir, belgede olmayan kural yazılmaz. Son durakta `kural: 'telefon'` gibi: formda bir satır kural ve adım yazar, sarı 📖 düğmesine basan kuralı, sonra ne olacağını dinler (`oiKural`, `oiSonuc`; durak değişmez) ve 7 adım kartını görür (`oiMerdiven`; uyarı alana kendiliğinden çıkar). Aynı girişteki 1., 2., 3., 4. uyarı formu 2., 5., 6., 7. adımdır (`oi.uyari`, kaydedilmez, okuldan çıkınca sıfırlanır); kopya doğrudan 7, sayıya girmez. Uyarıyı verirken "3 uyarı alan düzey gezisine gidemez" sözünü de söyler; 7 adım kartının altında ayrıca not yok (kullanıcı istemedi: uzun). Her kural menüden de sorulur (`kural`, `kural2`). Belgeyle çelişen söz yazılmaz: telefon kapatılmaz kutuya bırakılır, bahçe de ortak alandır ("bahçede koşun" denmez), derse kabul kâğıdı yalnız sabah geç kalana verilir, ilk zararda uyarı formu değil telafi vardır, uyarı formundan önce sözlü uyarı yapılmış olur.
  Danışmanın yanındaki koyu kapıda 7. sınıflar müdür yardımcısının tabelası (Barış ELBİR, `tabela7`); o oda yapılmadı, kapı açılmaz, girilmez.
  Danışmada güvenlik görevlisi Kenan Abi (31 Aralık 2026, kullanıcı istedi; `ogr_guvenlik`, konuşması `KENAN_SOZ`): kişiler `OI_KISI`de, ikisi de `oiKonus(kim)` ile konuşur. Aile araması ve erken çıkış için önce müdür yardımcısının izni sorulur: Hakan Öğretmen'in `ara`/`cikis` kâğıdı `oi.izin`de durur, cevabın üçüncü öğesi (`'ara'`, `'!ara'`) kâğıt varsa/yoksa gösterir. Dolap açılmıyorsa Kenan Abi yürümez, master anahtarı verir (`is: 'anahtar'`): öğrenci dolabını açar, eşyasını alır, anahtarı geri verir (`oiGorev` dolap → acik → iade). Anahtar geri verilmezse Kenan Abi peşine düşer (`KENAN_TAKIP`; kullanıcı istedi): içeride yol bularak (`uc_boyut/yol3b.js`, test `yol3b.test.js`), bahçeye çıkılırsa orada da (`kenanBahce`, 2B ve 3B) ✓ ✕ kutusuyla ister, alınca okula döner. İzin kâğıdı yalnız o girişte geçerli, hiçbiri kaydedilmez. Yalnız "Kenan Abi" yazılır.
  Çevrimiçi: içerideki yer `bahce_online` kaydının x, y sayısının 4-7. basamağına yazılır (`oiYerYaz`/`oiYerOku`; kural değişmedi), içeridekiler birbirini görür, bahçede gizlenir; bu dosyayı bilmeyen eski sayfa kişiyi okulun kapısında gösterir. Ortak görseller (ad etiketi, balon, kral ışıltısı) `uc_boyut/kisi3b.js`. Yeni oda: ic3b.js'te duvarlar ve `ENGEL` listesi. Okulun fotoğrafları depoya girmez. Okul logosu her yerde `okul_logo.jpg` dosyasıdır (3B'de `okul3b.js` `okulLogo(r)`); elle çizilmez, rengi değiştirilmez (kullanıcı 2 Ocak 2027'de gümüş meşaleyi istemedi).
  Çevrimiçi bahçe (`ortak/bahce_online.js`, iki sayfa kış/yaz bahçesinden sonra yükler): aynı şubeden o an bahçede olanlar birbirini gerçek yerinde görür (adında yeşil nokta), sol alttaki 💬 sohbet ekranını açar: konuşmalar alt alta görünür, söylenen söz karakterin üstünde baloncukta da çıkar; ekran kapalıyken gelen söz 💬 üstünde sayıyla görünür. Geçmiş yalnız sayfada durur, hiçbir yere kaydedilmez. Yanındaki yeşil düğme çevrimiçi arkadaşların adlarını açar.
  Bahçeden ayrılan (çevrimdışı olan) arkadaş kaybolmaz: son yerinden kendi kendine gezmeyi sürdürür (`yerineGit`; test `bahce_online.test.js`). Okulun içine girip çıkanlar kapıda birikmesin diye kapıya varma yarıçapı `b*.8`. Öğretmen bütün sınıflarının odasına bağlanır; sözü hepsinde görünür.
  Sorularda Enter ✓, Esc ✕ yerine geçer (`ortak/pencere.js`; kutunun düğmeleri `.evet` ve `.hayir` olmalı).
  Güvenli kelime klavyesi (`ortak/bahce_sohbet.js`, kullanıcı 29 Aralık 2026'da istedi): çocuk harf yazar, yalnız listedeki ~6300 kelime çıkar (30 ve 31 Aralık 2026’da kullanıcı çoğalttırdı), cümlesini onlardan kurar (en çok 10 kelime); virgül, büyük harf, son işaret ve soru eki kendiliğinden. Listede olmayan kelime, ad ve rakam yazılamaz; yazılan harfler ekrandan çıkmaz. Sayı harfle yazılır (31 Aralık 2026, kullanıcı istedi: yirmi beş, iki yüz elli): `sayiBozuk` yalnız düzgün sayıyı, maç skorunu (üç iki) ve geri sayımı geçirir, bir cümlede en çok 5 basamak; `bahce_online.js` beş dakikada en çok 7 basamak söyletir (telefon numarası parça parça yazılamasın). Argoda ayıp olan 31 ve 69 hiç söylenmez, kişiye sayı takılmaz (sen sıfır, dansın iki puan: `sayiKirici`). Kızgınım, üzgünüm gibi duygu sözleri serbest, birine yöneltilince (sana kızgınım) söylenmez. Kelime sayısı = grup sırası × 100 + gruptaki sıra: yeni kelime grubunun SONUNA eklenir, silinmez, yer değiştirmez; aynı adlı grup birden çok satır olabilir, yeni kelimeler listenin sonuna yeni satırla da eklenir (92 satır dolu; sınır 100). Kelimeleri zararsız ama kendisi kırıcı cümle ("sen komik", "merhaba penguen", "sen gelirsen oynayamam", "seni seviyorum") söylenmez: `SOHBET_KIRAN` ve `sohbetKirici`, testte KIRICI ve IYI cümle listeleri; kural eklerken ikisi de geçmeli. `salla` ve `gitsin` kullanıcı isteğiyle listede (31 Aralık 2026) ama kişi için söylenmez (onu salla, o gitsin; tek başına gitsin de). Kırıcı, dışlayan (değil, yok, git) ve beden/hayvan kelimesi eklenmez (testte yasak listesi var). Eski hâli (10 hazır söz ve kelime kartları) git etiketinde: `yedek-sohbet-kelime-kartlari` (`git checkout yedek-sohbet-kelime-kartlari -- ortak/bahce_soz.js ortak/bahce_soz.test.js ortak/bahce_online.js`, sonra iki sayfadaki `bahce_sohbet.js` satırı `bahce_soz.js` olur; kuralda `s` alanı bunun için duruyor).
  Emojiler (kullanıcı 30 Aralık 2026'da istedi: şirin olsun, kötüye kullanılmasın): sohbette 😊 düğmesi, `SOHBET_LISTE`'nin `emoji` grubu (57 tane, yenisi sona), bir sözde en çok 3, veritabanına yine yalnız sayısı gider. Alay, kızgın, ağlayan yüz, kalp, öpücük, silah, hakaret olan hayvan, çift anlamlı yiyecek, siyasi ya da dinî işaret eklenmez (testte yasak listesi). Cümle emojisiz hâliyle de süzülür (araya emoji koyup atlatılamaz), `emojiKirici` emojinin kendisine bakar (sen 😃, kanka 🐰, o gitti 🥳 söylenmez); uymayan emoji panelde sönük durur.
  Düğüm `bahce_online/<şube>/<kişi>` = `{ad, x, y, ts, k, st}` (x, y sahanın oranı; k kelime sayıları, ör. "600,1100", kural yalnız rakam ve virgül kabul eder; s eski sohbetin alanı); bahçeden çıkınca ve bağlantı kopunca (`onDisconnect`) silinir, 90 sn haber gelmeyen görünmez.
  Yazma yürürken en çok saniyede bir, dururken 25 sn'de bir; yalnız kendi şuben dinlenir. Kural `database.rules.json` `bahce_online` (herkesin yazıp silebildiği tek düğüm; dosyada matemon kart kuralının canlıdaki hali de var). `?yerel=1`/`?test=1` hiçbir şey yazmaz.
  Testler: `node --test ortak/ oyunlar/matematik_dunyasi/` (`*.test.js` web.app'e yüklenmez).
- `oyunlar/matematik_dunyasi/`: 6. sınıfların okul dünyası. Jeton = 6. sınıf oyunlarının puanları (`jeton.js`
  `OYUNLAR`; yeni 6. sınıf oyunu skor kaydediyorsa oraya bir satır ekleyin; tipik puan değişecekse geçmiş jetonlar değişmesin diye `yeni: [tarih, tipik]` yazılır,
  ör. Aralarında Asal Kutup 1 Ocak 2027 18:00'den sonra 2500, önce 850). Kantinde eşya alınır, bahçede gezilir.
  Kayıtlar `scores_matdunya_dolap` (al/giy/hediye) ve `scores_matdunya_sifre` (öğrencinin ilk alışverişte koyduğu şifrenin
  SHA-256 özeti; adın ilk kaydı geçerli). Şifresini unutan öğrenciye öğretmen bahçedeki ⚙️ Ayarlar'dan yeni şifre koyar
  (`{sifirlayan: öğretmen}` kaydı öncekileri geçer). Ayarlar ayrıca herkesin kazandığı/harcadığı/kalan jetonunu gösterir.
  Bahçede yalnız öğrencinin şubesi görünür: `students_grade_6_siniflar` düğümü ({ad: şube}) yoksa jetonu olanlar
  görünür. Öğretmen adları ve girdikleri şubeler sayfadaki `OGRETMEN` listesinde (6. sınıf: Batıkan, Meryem DAĞLI,
  Derya ATICI, Nihan KARACA). Öğretmen eklemek için `OGRETMEN` yeter; ad veritabanı listesinde yoksa sayfa kendisi ekler. Öğretmenler de ilk girişte kendi şifresini koyar; jetonu sınırsız, dükkândaki her şeyi alabilir.
  Batıkan Öğretmen'in karakteri (`ogr_batikan`, 31 Aralık 2026'da kullanıcının isteğiyle ona benzetildi: sakalsız, yana taranmış koyu saç, koyu yeşil kazak) süssüz çizilir; süsler dükkân eşyasıdır, giyilip çıkarılır (Kış Elfi Şapkası `sapka_elfkep`, 3 Ocak akşamına dek satışta). Saçının 3B hâli `karakter3b.js` `taramaliSac`.
  Misafir öğrenciler (30 Aralık 2026, kullanıcı istedi: okulun robotik takımından, şubesi olmayan, her düzeye girebilen öğrenciler): veritabanında `students_misafir` = `{"Ad Soyad": "ogr_rob1"}`; adları koda, commit mesajına yazmayın (depo herkese açık).
  İki sayfa öğrenci listesiyle birlikte okur, `misafirEkle` (`ortak/karakter.js`) `OGRETMEN`e `misafir: true` ile ekler: ağaçta ve yapıda şube seçme, 5. sınıf sıralamasında öğretmenlerle aynı ayrı kutu (öğrencinin sırasını almaz). Jetonda öğrenci gibidir: iki sayfanın her birinde `MISAFIR_JETON` (10.000, kullanıcı istedi) ile başlar, kazanır, harcar (bu başlangıç kayıtta değil koddadır). Sınırsız jeton, Ayarlar ve şifre sıfırlama yalnız gerçek öğretmende: yetki `hoca(ad)` ile sorulur, `ogretmen(ad)` misafirde de doludur.
  Öbür oyunlara girebilmeleri için adları `students_grade_5/6/7` ve eski oyun listelerinde de durur (`_siniflar` düğümlerinde değil). Karakterleri `ogr_rob1..3`, saçları `SAC` `omuzda`, `kisabukle`, `gurbukle` (3B karşılığı `karakter3b.js`te).
  Karakterin kendi elindeki eşya `ELDE()` ile yazılır; el eşyası giyilince kalkar (üst üste binmesin).
  Denemek için `?yerel=1`: Firebase'e hiçbir şey yazmaz.
  `ortak/jeton_bilgi.js`: 6. sınıf oyunları puanı kaydedince üstte "+N jeton kazandın" yazar (Firebase push/transaction'ı
  sarar, hesap `jeton.js` `oyunJetonu`). OYUNLAR'daki her oyunun firebase-database satırından hemen sonra yüklenir;
  yeni 6. sınıf oyununa da aynı satırı ekleyin.
  Şifre bir cihazda doğru girilince o cihaz hatırlar (localStorage `matdunya_pin_<AD>`), bir daha sormaz.
- `oyunlar/dort_islem_bir_kelime/` (5. sınıf): yarışmaya başlamadan şifre belirlenir; oyun sonunda kazanılan jeton
  (puan/10) kendiliğinden kumbaraya (`scores_4islem1kelime_kumbara`) girer; Dolabım = dükkân, şifreyle açılır, cihaz
  hatırlar (`dibk_pin_<ad>`). Öğretmen adı seçilince giriş ekranında ⚙️ Ayarlar (oyun sayısı, kazanılan jeton,
  kumbara, şifre değiştirme; şifre sütunu gizli başlar). Denemek için `?test=1` (veritabanına bağlanmaz).
  Eski 5. sınıf oyunları da (Zihinden Çarpma, Geombala, Kutuplarda Geometri, Cumhuriyet Ekspresi, Yazılı Arenası, Galaksi Kuryesi, Zeka Oyunları `?sinif=5`)
  bireysel oyun bitince aynı kumbaraya puan/10 jeton yatırır: `ortak/jeton_bilgi.js` `jetonYatir(ad, puan, oyun)`; ad `students_grade_5` yazımına çevrilir, listede olmayana yazılmaz.
  Yazılı Arenası da puan/10, ama 1 Ocak 2027'den beri oyun başı en çok 500 (önce tipik oyun ~1700 veriyordu). Cumhuriyet Ekspresi ×12, Kutuplarda Geometri ×10,
  Zeka Oyunları ve Yazılı Zirvesi ×3 (ikisi de en çok 500): oyun başı 16-66 veriyorlardı, tipik ~200 olsun (kullanıcı istedi; `jeton_bilgi.js` `KAT5`, zirvede `jetonHesap`). Kumbara kaydı sabit, yalnız yeni oyunlar. Grup modu jeton vermez.
  Düello (kullanıcı 1 Ocak 2027'de istedi, Ondalık Rallisi'ndeki gibi): 5 ve 6. sınıfta düellosu olan her oyunda iki öğrenci şubeden kendi adını seçer
  (`ortak/duello_sec.js` `duelloSecici(kutu, sınıf, renkler)`, adlar `students_grade_<5|6>_siniflar`), oyun sonunda ikisinin puanı da kendi adıyla oyunun
  normal düğümüne yazılır (0 puan yazılmaz): ikisi de jeton kazanır, haftalık yapıya sayılır; 5. sınıfta ikisine de `jetonYatir`. `jeton_bilgi.js` iki kaydı tek yazıda adlarıyla gösterir.
  Önceki düellolar adsız oynandığı için geriye dönük sayılamaz. Zeka Arenası 7. sınıfta düello eskisi gibi (ad yazılır, kaydedilmez).
  Bu oyunlardaki bireysel ve düello oyunları haftalık yapıya (iglo) da sayılır: `bahceOyunlar` kumbara kaydındaki `oyun` adına bakar, ad 5. sınıf sayfasındaki `DIGER_OYUN` kümesinde olmalı (yeni oyunun adını oraya da yazın; test `kis_senlik.test.js`). Yeni 5. sınıf oyunu: firebase-database satırından sonra
  `<script src="../../ortak/jeton_bilgi.js" data-sinif="5"></script>`, oyun sonunda `jetonYatir(...)`. Anıtkabir Yolu puan/ad tutmaz, jetonu yok.
- `oyunlar/yazili_arenasi/` seviyeleri (5 ve 6. sınıf; kullanıcı 29 Aralık 2026'da istedi, 7. sınıfta yok): grup modunda Kolay, Orta, Zor seçilir. Zor, eski havuzun aynısıdır (düello da onu kullanır).
  Bireyselde 15 sorunun kolay-orta-zor dağılımı 5. sınıfta 9-5-1, 6. sınıfta 4-7-4 (`DAGILIM`). Soru tipinin seviyesi sayfadaki `KOLAY`/`ZOR` listelerinden gelir, listede olmayan ortadır;
  yalnız Kolay, Orta ve bireyselde çıkan sorular `genSeviye`'dedir. Deneme: `node --test oyunlar/yazili_arenasi/`.
- `oyunlar/yazili_zirvesi/` (5, 6 ve 7. sınıf, 2. yazılıya hazırlık; bireysel ve grup, düello yok): soru motoru `soru.js` (5 konu, 65 soru tipi;
  bireyselde 8 soru yazılıdaki dağılımla 1-2-2-2-1, grupta 22 soru + 8 şans kartı), `node --test oyunlar/yazili_zirvesi/` ile denenir.
  Grup modu (kullanıcı 26 Aralık 2026'da istedi, yeni grup oyunları da böyle olacak): kart kuralları `ortak/grup_sans.js` (yer değiştirme, öne geçme, puan kapma, çığ, riskli yol...), oyun yalnız kartın adını/yazısını verir (`OLAYLAR`).
  Soru puanı zorluğuna göre 10/20/30/40, en zor birkaç tipte 50; en çok 50 (her soru dosyasındaki `PUAN` tablosu, soru tipi başına elle verildi; yeni soru tipi oraya da yazılır, testi var). Kartta yıldız yok, yalnız puan yazar; şansa bağlı puan ve Altın Bayrak denendi, kullanıcı istemedi. Herkese aynı anda 2 kat verme: sıralamayı değiştirmiyor, kullanıcı istemedi.
  İlk 3 ve son 3 hamle hep soru (`GrupSans.diz`). Her puan değişimi takım kutusunda +/− olarak sonraki bayrağa kadar görünür (`fark`).
  Puan `scores_yazili_zirvesi`; jeton (puan/10, tavan yok) 4 İşlem 1 Kelime kumbarasına `oyun: 'zirve'` ile girer. Dikdörtgenin çevresi konusu 30 Aralık 2026 Çarşamba günü bireysel ve grupta açılır (`CEVRE_ACILIS`), o güne kadar yerine önceki konulardan soru gelir. Çemberden Üçgene konusunda üçgenin çevresi sorulmaz (kullanıcı istedi): çeşit, neden ve yarıçap/çaptan çıkarım sorulur. Tema kış dağcılığı;
  yılbaşı/Noel ögesi yok (MEB). Denemek için `?yerel=1` (puan ve jeton yazılmaz).
  6. sınıf aynı sayfadır, adrese `?sinif=6` eklenir: soru motoru `soru6.js` (`soru.js`'in yardımcılarını kullanır; 5 konu, 75 soru tipi; veri konusunda yalnız veri türü ve araştırma sorusu, ortalama/ortanca/grafik yok (kullanıcı istedi); bireyselde 7 soru
  1-1-2-1-2, grupta 22 soru), virgüllü cevap yazılır. Puan `scores_yazili_zirvesi_6`; jeton `jeton.js` `OYUNLAR`'dan (tipik puan 800, tahmin). Sayfadaki değişiklik üç sınıfı da etkiler.
  7. sınıf: adrese `?sinif=7`; soru motoru `soru7.js` (`soru.js` ve `soru6.js` yardımcılarını kullanır). Konular 2. yazılı Senaryo 3: yüzey alanı (7.4.2), hacim bağıntısı (7.4.4),
  hacim birimleri (7.4.5), yüzey alanı/hacim problemleri (7.4.6), veri ve karar (7.6.1: veri türü, ortalama, ortanca, tepe değer, açıklık, ortalama mutlak sapma);
  rasyonel sayılar, görünüm ve birim küp sayma yok (kullanıcı Senaryo 3 dedi). 57 soru tipi; bireyselde 7 soru 2-1-1-1-2, grupta 22 soru; virgüllü cevap.
  Puan `scores_yazili_zirvesi_7`, öğrenciler `students_grade_7`; jeton yok.
- `oyunlar/okul_3b/`: portalda kartı olmayan 3B deneme (okulun içi, ortaokul katı); kullanıcı iç mekân fotoğraflarını atınca kullanılacak. `bahce_gercek.svg`/`bahce_taslak.svg` bahçenin ölçülü taslağı.
- `arsiv/`: hiçbir sayfanın kullanmadığı dosyalar (`app.js`, `test*.vbs`, `bol.jpg`). Silinmedi.
- Kökte kalanlar: `index.html`, `oyunlar.js`, portal arka planları (`arkaplan5-7.jpg`), `simge.*` (kurulum
  dosyası bunları kökten indirir), `Portal_Kurulumu.bat`.
- Portal oyunları kendi içinde iframe ile açar.
- Uygulama olarak yükleme (PWA): `manifest.json`, `sw.js` (önbellek tutmaz) ve `uygulama/` simgeleri
  (`simge.jpg`'den üretildi). Portalda "Uygulamayı Yükle" düğmesi yalnız tarayıcı izin verince görünür.
- `oyunlar/perili_kosk/students.js`: yalnızca Perili Köşk kullanır (sabit 6. sınıf listesi).
- Firebase Realtime Database: `zihindencarpma-default-rtdb` (ayarlar `index.html` ve oyunların içinde).

## Öğrenci listesi akışı

Panel kaldırıldı. Öğrenci listesi değişince `students_grade_<sınıf>` ve o sınıfın oyunlarının okuduğu
eski düğümler (ör. 6. sınıf: `students_olasilikfabrikasi`, `students_asalfirtina`, `students_yaziliarenasi_6` ...)
elle güncellenmeli. Portal oyunları URL ile açtığı için
oyunlar listeyi portaldan almaz; her oyun Firebase'de kendi düğümünü okur.

Yeni oyunlarda doğrudan `students_grade_<sınıf>` okuyun.

## Oyun ekranı kuralı: kapatma düğmesi

Portal oyunu iframe'de açar ve sağ üst köşeye kırmızı kapatma düğmesi (✕) koyar (`index.html` `.close-game-btn`):
bilgisayarda `top:20px; right:20px` 50×50, 767px altında `top:10px; right:10px` 40×40.
Oyunlarda sağ üst köşede bu alanı boş bırakın: puan, süre, düğme koymayın. Pratikte sağ üstte
bilgisayarda ~90×90 px, telefonda ~60×60 px boşluk (ör. üst çubuğa `padding-right: 90px` / telefonda `60px`).

## Ses kuralı: yanlış cevap / yanma sesi

Kullanıcı "pırt" gibi osuruk sesi andıran yanlış/yanma seslerini sevmiyor. Kalın (≈200 Hz altı) `sawtooth`/`square`
dalgayla aşağı kayan "bzzzt" sesleri YAPMAYIN. Yanlış cevap için yumuşak `sine`/`triangle` iki notalı inen bir zil
(ör. 520 Hz → 390 Hz, kısa, düşük ses) kullanın. Patlama/çarpma gibi efektlerde de aynı kural geçerli.

Uzay temalı oyunlarda ayrıca: çınlayan zil/nota/arp sesi koymayın; gerçekçi uzay sesi kullanın
(alçak motor uğultusu = düşük geçiren süzgeçli gürültü, hışırtı, kuru tık, boğuk gümleme). Galaksi Kuryesi'ndeki
`vuss`, `gum`, `tik` yardımcıları örnektir.

## Bilinen sorunlar (2026-11-14 itibarıyla düzeltilmedi)

1. Şu oyunlar eski panelin eşitlediği düğümleri okumuyordu; öğrenci listesi güncellenirken bunlar da yazılmalı:
   - 5. sınıf: `5_okula_merhaba` (`students_zihinden`), `geometri_kutuplar` (`students_geometrikutuplar`)
   - 6. sınıf: `asal_sayi_firtinasi` ve `aralarinda_asal_kutup` (`students_asalfirtina`; eski panel yanlışlıkla
     `students_asalsayifirtina` yazıyordu), `yazili_arenasi_6` (`students_yaziliarenasi_6`)
   - 7. sınıf: `yazili_arenasi_7` (`students_yaziliarenasi_7`)
2. `arsiv/app.js` bu projeye ait değil (PDF çözüm sitesinin kodu, yanlışlıkla yüklenmiş).
3. `Portal_Kurulumu.bat` adresi `matematikdersetkinlikleri` yazıyor; doğrusu `matematikdersietkinlikleri` ("i" eksik).
4. `arkaplan7.jpg` hiçbir yerde kullanılmıyor. `oyunlar/tombala/` portalda (`oyunlar.js`) listelenmiyor.
   Perili Köşk ilk 10: düğüm `meb_perilikosk_top10`; isim başına tek kayıt (en yüksek puan) tutulur.
   Oyun kodunda `SCORE_MGR_BAD_NAMES` = dedektif, nil tabak: bu adlar kaydedilmez ve listede gösterilmez (kayıtları 2026-11-17'de silindi).
   Perili Köşk'te kullanılmayan görseller var (`exterior_bg.jpg`, `detective.png`, `perili_kosk_bg.jpg`, `perili_kosk_zafer.jpg`).
5. Var olmayan dosyaya giden yollar: `5_okula_merhaba` `background.jpg` arıyor (yoksa internetten yedek görsel
   açılıyor); Perili Köşk yedek yolları `kapak.jpg` ve `perili_kosk_assets/...`.
6. Klasör düzenine geçişte (2026-11) eski kök adresler (ör. `/perili_kosk.html`) kaldırıldı; doğrudan bağlantılar çalışmaz.

Firebase kuralları ve oyunların iç mantığı ayrıntılı incelenmedi.

## Çalışma notları

- Kullanıcı Türkçe konuşur; yanıtlar ve commit mesajları Türkçe.
- Commit mesajı biçimi: `<Oyun adı>: <değişiklik>`.
- `main` dalına gönderilen her şey doğrudan canlı siteye çıkar; büyük değişiklikten önce kullanıcıya sor.
