# Matematik Dünyası (6. sınıf okulu): tasarım

Tarih: 2026-12-02. Durum: onaylandı (öğretmen kapağı verip "yayınla, doğrudan açılsın" dedi). Ad: **Matematik Dünyası**, kapak `oyunlar/matematik_dunyasi/matematik_dunyasi.jpg`.

## Amaç ve neden

6. sınıf öğrencileri portaldaki bütün 6. sınıf oyunlarından jeton kazansın, bu jetonla karakterini giydirsin
ve okul bahçesinde karakterini kendisi yürüterek gezsin. Oyun oynamak için kalıcı bir ödül ve ortak bir yer olsun.
5. sınıfta 4 İşlem 1 Kelime oyununun dükkânı ve Okul Bahçesi var; 6. sınıf bunun gezilebilen, daha şık bir
benzerini alır. 5. ve 6. sınıflar farklı öğrencilerdir; hiçbir kayıt aktarılmaz.

## Hedefler

1. Portalda 6. sınıf listesinin başında öne çıkan (altın çerçeveli) bir kart: okula giriş.
2. Giriş: öğrenci adını listeden seçer ve doğrudan bahçeye girer. Şifre yalnız jeton harcarken (kantin) istenir.
3. Jeton: 6. sınıf oyunlarındaki puanlardan hesaplanır (kural aşağıda). Daha önce oynamış olan, ilk girişte
   birikmiş jetonuyla başlar. Yeni oynadıkça jeton kendiliğinden artar.
4. Bahçe: öğrenci kendi karakterini yürütür (bilgisayarda ok tuşları ve WASD, telefonda dokunulan yere yürür).
   Okul binası, kaldırım, ağaçlar, Türk bayrağı, okul tabelası ve logosu.
5. Kantin: bahçede yazlık bir kulübe (çizgili tente, tezgâh, şemsiyeli masa). Karakter kapısına gelince
   girer; içerisi 5. sınıf dükkânıyla aynı: karakter, renk, arka plan, aksesuar alınır ve giyilir.
6. Oyun alanları: basket, voleybol, futbol sahası. Karakter sahaya girince küçük bir kutu çıkar:
   "Basket oynamak ister misin? ✓ ✕". ✓ ise karakter oradakilere katılır ve onlarla oynar; çıkmak için
   karakteri sahadan dışarı yürütür (ya da bir "Ayrıl" düğmesi). ✕ ise saha içinde serbest yürümeye devam eder.
   Salıncak, kaydırak, tahterevalli: aynı soru, binince karakter o hareketi yapar.
7. Boş gezinme: hiçbir yere girmeden bahçede dolaşmak serbest.
8. Bahçedeki diğer karakterler: yalnız öğrencinin kendi şubesindeki arkadaşları, kendi giydirdikleri hâliyle.
   Canlı değiller: 5. sınıf bahçesindeki gibi kendi kendine gezer ve oynarlar. Aynı anda en çok 20 kişi.
9. Görünüş: 5. sınıf stili (yumuşak, renkli, gölgeli SVG) ama daha şık: daha iyi ışık ve gölge, daha temiz
   çizgi, daha ayrıntılı sahne. Kabul edilen taslak: `2026-12-02-6-sinif-okul-stil-taslagi.html` (bu klasörde,
   sağdaki "B. 5. sınıftaki stil" kartı; sayfa bir çerçeve şablonu içinde gösterildi, tek başına açınca stilsiz görünür).
10. Telefon ve bilgisayarda çalışır; yatay telefonda kaydırmasız sığar. Proje kuralları geçerli:
    sağ üst ~90×90 px (telefonda ~60×60) boş, kapatma düğmesine yer; yanlış/çarpma sesleri yumuşak zil.

## Hedef olmayanlar

- Canlı çok oyunculu (başkalarının gerçek zamanlı yürüdüğünü görmek). İleride eklenebilir; şimdi yok.
- Okul binasının içi (sınıflar, koridor, kütüphane). Şimdilik yalnız bahçe ve kantin.
- 6. sınıf oyunlarının kendisinde değişiklik. Okul onların mevcut kayıtlarını yalnızca okur.
- Sıralama tablosu, haftalık yarışma.

## Olmaması gerekenler (başarısızlık sayılır)

- Ders sırasında 30 öğrenci aynı anda girince kasma, donma.
- Bir öğrencinin başkasının adıyla girip onun jetonunu harcayabilmesi (şifre bunu önler).
- 5. sınıf oyununun bozulması (ortak koda taşıma sırasında).

## Kısıtlar

- Derleme yok: düz HTML/JS, Firebase Realtime Database `zihindencarpma-default-rtdb`, compat SDK 9.23.0
  (5. sınıf oyunu gibi).
- Veritabanı kuralları: herkes okur; `scores...` düğümlerine yalnız yeni kayıt eklenir (değiştirme ve silme yok);
  metinde `< > " & `` yasak; `score`/`puan` ≤ 1.000.000. Yeni düğümlerin adı `scores` ile başlamalı.
  Bu yüzden dolap ve harcama kayıtları 5. sınıftaki gibi ekleme günlüğüdür.
- Yayın: `main` dalı doğrudan canlıya çıkar (GitHub Pages) + `firebase deploy --only hosting`.
  Büyük değişiklikten önce öğretmene sorulur.
- Hile koruması yalnız tarayıcıda (5. sınıftaki gibi). Kodu bilen atlatabilir; sınıf içi kullanım için kabul.

## Yaklaşımlar

A. **Karakter ve eşya kodunu ortak dosyaya taşımak (seçildi).** 5. sınıf oyunundaki karakter, eşya ve
   avatar çizimi `ortak/karakter.js` dosyasına taşınır; 5. sınıf oyunu ve 6. sınıf okulu ikisi de onu yükler.
   Yeni eşya iki tarafa birden gelir. Bedeli: canlıdaki 5. sınıf oyununa dokunulur; kod aynen taşınır ve
   yayından önce 5. sınıf oyunu ayrıca denenir.
B. Kodu 6. sınıf okuluna kopyalamak. 5. sınıfa dokunulmaz ama iki kopya zamanla ayrışır.
C. Canlı çok oyunculu bahçe. Konumlar sürekli yazılır, kurallar değişir, ders sırasında kalabalıkta kasar. Elendi.

Çizim tekniği: SVG + DOM (5. sınıf bahçesi gibi), `requestAnimationFrame` döngüsü. 20 karakter için yeterli;
canvas'a geçmek ortak avatar SVG'sini yeniden yazmayı gerektirirdi.

Öğretmenin seçimleri: stil B, yol A, diğer öğrenciler canlı değil, yalnız kendi şubesi.

## Jeton kuralı

Okunan düğümler (6. sınıf, puan kaydeden 11 oyun; ad alanı `name`, yoksa `adSoyad`; puan `score`, yoksa `puan`):

| Oyun | Düğüm | Tipik puan (medyan, 2026-12-02) |
|---|---|---|
| Çarpan Avcıları | `scores_carpanlar` | 795 |
| Bölünebilme Yağmuru | `scores_bolunebilme` | 250 |
| Asal Sayı Fırtınası | `scores_asalfirtina` | 305 |
| Kutuplarda Asallık | `scores_asalkutup` | 850 |
| Olasılık Fabrikası | `scores_olasilikfabrikasi` | 200 |
| Cumhuriyet Meşalesi | `scores_cumhuriyetmesalesi` | 64 |
| Yazılı Arenası 6 | `scores_yaziliarenasi_6` | 6814 |
| Ondalık Madeni | `scores_ondalik_madeni` | 101 |
| Mercan Derinlikleri | `scores_mercan_hiz` | 173 |
| Perili Köşk | `meb_perilikosk_top10` (kişisel rekor yükseldikçe kayıt; bugün 10 kayıt) | 4250 |
| Zeka Oyunları | `zeka_skor_grade_6/<mod>/<ad_anahtarı>` (her modda kişinin rekoru) | ~2000 |

- 5. sınıftaki gibi **her oynanan oyun** jeton verir; günlük ya da toplam sınır yok (öğretmenin kararı:
  çok oynayan çok kazanır).
- Bir oyunun jetonu = `min(300, round(100 × puan / TİPİK))`. Tipik oyun 100 jeton. Oyunların puan ölçekleri
  100 kat farklı olduğu için (Yazılı Arenası 6814, Cumhuriyet Meşalesi 64) 5. sınıftaki düz `puan / 10` kullanılmaz.
  300 tavanı, ölçeği oynak oyunlarda (Cumhuriyet Meşalesi en yüksek 1062 = tipiğin 16 katı) tek oyunun
  tek başına büyük jeton vermesini önler.
- Perili Köşk ve Zeka Oyunları rekor tutar: kişinin en yüksek rekoru (Zeka'da her modun rekoru) bir kez,
  aynı formülle sayılır. Perili Köşk'te bir kişinin birden çok kaydı varsa yalnız en yükseği alınır.
- TİPİK değerler okulun kodunda sabit tablo; yeni oyun eklenince tabloya bir satır eklenir.
- Toplam jeton = kazanılan − harcanan (harcama günlüğünden).
- Ad eşleştirme: `trim`, çoklu boşluk tek boşluk, `toLocaleUpperCase('tr-TR')`. Yalnız `students_grade_6`
  listesindeki adlar sayılır (listede olmayan "TEST DENEME" gibi kayıtlar yok sayılır).
- Mevcut verilerle deneme (son kural, 11 oyun, tavan 300, 2026-12-02): oynamış 81 öğrenciden medyan ~540,
  alt çeyrek ~200, en çok oynayan ~62.000 jeton. Eşya fiyatları 60–450 (102 eşya, hepsi birden ~16.900);
  ortalama öğrenci ilk girişte birkaç eşya alır, en çok oynayanlar her şeyi alır. Öğretmen bunu kabul etti.
- Okul yılı: yalnız `timestamp`/`ts` ≥ 2026-09-01 olan kayıtlar sayılır (sabit `YIL_BAS`; her eylülde
  güncellenir). Dolap ve şifre kayıtlarına da aynı süzgeç uygulanır; böylece gelecek yılın 6. sınıfı,
  aynı adlı eski öğrencinin jetonunu, şifresini ve eşyasını almaz. (Builder kararı.)
- Çarpanlar ve Katlar ile Anıtkabir Yolu 6 puan kaydetmiyor; jeton vermez.

## Veri (yeni düğümler)

- `scores_matdunya_dolap`: ekleme günlüğü `{name, islem:'al'|'giy'|'cikar'|'gorunum', esya, kat, fiyat, ts}`
  (5. sınıftaki `dolapDurum` mantığı aynen). Harcanan = `al` kayıtlarındaki `fiyat` toplamı.
- `scores_matdunya_sifre`: `{name, ozet, ts}`; o adın **ilk** kaydı geçerli (sonradan yazılan yok sayılır,
  böylece başkası şifreyi değiştiremez). Özet = SHA-256(ad + '|' + şifre).
  Şifreyi öğrenci kendisi koyar: girişte şifre sorulmaz; ad seçilir, bahçede gezilir. **İlk alışverişte** (kantinde
  ilk "Satın al") şifre belirleme penceresi açılır: 4 rakam, iki kez yazılır. Sonraki alışverişlerde şifre bir kez
  sorulur, sayfa açık kaldıkça yeniden sorulmaz. Cihazda hatırlanmaz. Giymek/çıkarmak şifresizdir (jeton harcamaz).
  Unutulan şifre: öğretmen söyler, o adın şifre kaydı Firebase CLI ile silinir (önce yedek); öğrenci yeniden belirler.
  Bilinen risk (öğretmen kabul etti): okula hiç girmemiş bir öğrencinin adıyla başkası ilk şifreyi koyabilir.
  shortcut: 4 haneli şifrenin özeti herkese açık düğümde; kodu bilen kaba kuvvetle bulabilir. Sınıf içi için yeterli.
- `students_grade_6_siniflar`: `{"6-A": "ad\nad...", ...}` (5. sınıftaki biçim). Şu an yok; öğretmenden
  şube listesi alınıp Firebase CLI ile yazılır. Yoksa bahçe, okulu ziyaret etmiş öğrencilerden karışık en çok 20 kişi gösterir.
- Kurallar değişmez: yeni düğümler `scores` ile başlıyor.

## Dosyalar

- `ortak/karakter.js` (yeni): 5. sınıf oyunundaki "KARAKTER VE EŞYALAR" bölümü (`kalp`, `yildiz`, `ARKA`, `PEL`,
  `ESYA_LISTE`, `ESYA`, `KATEGORI`, `AKSESUAR`, `VARSAYILAN`, `CIKARILABILIR`, `KARAKTER_CIZ`, saç/ten tabloları,
  `govde`, `avatar`, `avatarHam`) ve öğretmen karakterlerinin eşya ve çizimleri (`ogr_*`). Hangi adın hangi
  öğretmen olduğu ve hangi şubeleri gördüğü (`OGRETMEN`) her oyunun kendi dosyasında kalır.
- `oyunlar/dort_islem_bir_kelime/dort_islem_bir_kelime.html`: o bölüm silinir, yerine `<script src="../../ortak/karakter.js">`.
- `oyunlar/matematik_dunyasi/matematik_dunyasi.html` (yeni): giriş, bahçe, kantin, oyun alanları.
- `oyunlar.js`: 6. sınıfın başına öne çıkan kart (`vurgu: true`, `etiket` yok: doğrudan açık), kapak
  `matematik_dunyasi.jpg`.

## Uyarılar ve pencereler

Tarayıcının kendi `alert`/`prompt`/`confirm` kutuları kullanılmaz. Bütün uyarılar, sorular ve şifre girişi sayfanın
kendi penceresiyle gelir: ekranı karartan arka plan, ortada büyük kart, ikon, kalın başlık, okunaklı açıklama,
büyük düğmeler; şifrede 4 ayrı rakam kutusu ve telefonda rakam klavyesi; yumuşak açılış animasyonu ve ses.
Kısa bilgiler ("Satın alındı", "Şifre yanlış") ekranın üstünde birkaç saniye kalan büyük bildirim olarak gelir.
5. sınıf oyunu bu işten etkilenmez (orada `prompt`/`alert` kalır; öğretmen "çalışıyorsa kalsın" dedi).

## Öğretmenler

6. sınıf listesindeki Batıkan ÖZTUNALI ve Derya ATICI öğretmendir. 5. sınıftaki gibi kendi özel karakterleriyle
girer, bahçede kendi şubelerinin bütün öğrencilerini görür (tahtaya yansıtmak için). Şubeleri bilinene kadar
bütün 6. sınıftan okulu ziyaret etmiş en çok 20 kişiyi görürler. Öğretmenin karakteri sabittir; jetonu sınırsızdır, kantinde aksesuar deneyebilir.

## Builder'a kalanlar

Bahçe yerleşimi ve ölçüleri, yürüme hızı, çarpışma (bina, kulübe, ağaçlar geçilmez), kantine giriş ve çıkış
geçişi, karakterin katıldığı oyunda nasıl hareket ettiği (5. sınıftaki `bahceAdim` mantığından), ses efektleri.

## Açık sorular

- 6. sınıf şube listesi (öğretmen verecek).
