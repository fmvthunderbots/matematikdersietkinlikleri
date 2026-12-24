# Yazılı Zirvesi: tasarım ve yapım planı

Durum: kullanıcı 24 Aralık 2026'da sohbette onayladı ("Bu planla başla").

## Amaç
5. sınıfları 1. dönem 2. matematik yazılısına (Senaryo 2) hazırlayan oyun. Yazılı Arenası 1. yazılının
kazanımlarını soruyor; bu oyun onun devamıdır. Kaynak: kullanıcının "Alıştırmalar" PDF'i (45 soru) ve konu soru dağılım tablosu.

## Kararlar
- Tema: karlı dağa tırmanış. Yılbaşı/Noel çağrışımı yok: çam süsü, hediye paketi, geyik, havai fişek, sayıyla geri sayım yok (MEB).
  Sitede üç kutup oyunu olduğu için kutup teması da kullanılmaz.
- Modlar: bireysel ve grup. Düello yok.
- Sorular zihinden çözülür ama tek adımlık değildir: yazılıdaki mantık kalır, sayılar yuvarlaktır.
- Sayısal cevap tuşlarla yazılır; diğerleri şıklı ya da sıralamalıdır. Yanlışta kısa çözüm görünür.
- Bireysel: 8 soru, dağılım gerçek yazılıyla aynı: çokgenler 1, çemberden üçgene 2, büyük sayılar 2, problemler 2, çevre 1.
  Hız çubuğu bitince de çözülür, yalnız ek puan biter. Üst üste yanlışta oyun bitmez. Sonda konu karnesi.
- Grup: 3 takım, 30 kart = 22 soru (3-5-6-5-3) + 8 sürpriz. Yanlış puan düşürmez. Orta soru 20, zor soru 30 puan.
- Jeton: `scores_4islem1kelime_kumbara` düğümüne `yatir` kaydı; puan / 20, tırmanış başına en çok 100.

## Ondalık Rallisi'nden gelenler
Başlangıç ışıkları (3 kamp feneri), konu başına bir etap (5 manzara), yolda iyi/kötü eşya (sorular arası yürüyüşte, şerit değiştirerek),
birincinin izi (hayalet), müzik ve doğa sesleri, takım pisti, doğruda fırlama / yanlışta kayma, ×2, Son Tur, Bitir,
eş yazılışların kabulü, son 3000 sorunun tekrar gelmemesi (soru tipleri sırayla döner), 0 puanın kaydedilmemesi, yarıda çıkınca kayıt, İlk 10, Kutla, ilk 3'e kürsü, `?yerel`.

Alınmayanlar: 60 saniye sınırı ve şeritte cevap (sorular düşünme süresi istiyor), düello.

## Dosyalar
- `oyunlar/yazili_zirvesi/soru.js`: soru motoru (`ZirveSoru`), `soru.test.js`: testleri.
- `oyunlar/yazili_zirvesi/yazili_zirvesi.html`: oyun. `yazili_zirvesi.jpg`: kapak.
- `oyunlar.js`: portal kaydı (5. sınıf). `CLAUDE.md`: kısa not.

## Arayüz
`soruUret(konu, zorluk, son)` ve `denemeUret(son)` (8 soru), `grupUret(son)` (22 soru) →
`{ anahtar, konu, zorluk, tip: 'sayi'|'sik'|'sira', metin, sekil, cevap, birim, siklar, cozum }`;
`cevapDogruMu(soru, verilen)`, `sayiOku(metin)`, `Y(n)` (üçerli boşluklu yazım), `okunus(n)`.

## Doğrulama
Testler her üretecin cevabını metinden bağımsız yoldan yeniden hesaplar; şıkların tekil, cevabın şıklarda tek,
çemberlerin iki noktada kesişir, sonuçların doğal sayı olduğunu denetler. Sonra tarayıcıda bilgisayar ve telefon boyutunda iki mod oynanır.

Yayın (`git push`) ayrıca kullanıcı onayı ister.
