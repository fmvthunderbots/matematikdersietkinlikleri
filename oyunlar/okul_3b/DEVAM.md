# Devam promptu (Claude'a yapıştırılacak)

Bu dosya yalnız `okul-3b` dalında durur. `main`'e birleştirmeden önce silin.

---

Matematik oyunları portalındayız (bu depo). Önce depodaki `CLAUDE.md`'yi oku; kurallar orada. Benimle Türkçe konuş.

## Nerede kaldık

`okul-3b` dalında (GitHub'da var, `main`'de yok, canlıda değil) üç boyutlu bir deneme var: `oyunlar/okul_3b/`.
- `okul_3b.html`: Three.js ile okulun ortaokul katı ve dışarıdaki bahçe. Kat planı benim çizdiğim taslaktan, bahçe sanal turun
  "Ortaokul Girişi" sahnesinden (https://online.fmv.edu.tr/sanaltur2/ispartakule/tr.html). Klavye ve dokunmatik tekerle yürünür,
  duvarlardan geçilmez. Fareyle ya da parmakla sürükleyince kamera karakterin etrafında döner, yüzü de görünür; yürüyünce karakter
  kameranın baktığı yöne döner.
- `karakter3b.js`: öğrencinin karakteri 3B. Çizimler, renkler ve eşyalar `ortak/karakter.js`'ten gelir. Kollarda omuz, dirsek, el ve
  başparmak var; yüz 2B çizimden kesilip başa yapıştırılır.
- `esya3b.js`: eldeki 25 eşyanın 3B modeli (dükkândaki 20 el eşyası, öğretmenlerin ve kralın kendi eşyası). Şapka, kolye ve pelerin
  hâlâ 2B resim.
- `three.min.js`: Three.js r188, klasörün içinde.
- `oyunlar.js`: portala "Okulu Gez 3B" diye iki kart eklendi (`oyun-36` 5. sınıf, `oyun-37` 6. sınıf).

Yerelde denemek için deponun kökünde `python -m http.server 8799` çalıştırıp http://localhost:8799/oyunlar/okul_3b/okul_3b.html açılır.

## Kararım (27 Aralık 2026)

Bu ayrı bir "Okulu Gez 3B" oyunu olmayacak. 3B iş, öğrencilerin zaten gittiği okul bahçesine dönüşecek:
5. sınıfların 4 İşlem 1 Kelime'deki okul bahçesi ve 6. sınıfların Matematik Dünyası. İkisi aynı bahçeyi kullanır
(`ortak/bahce.js`, kıştan sonra `ortak/bahce_yaz.js`; üstüne `ortak/kis_senlik.js` ve `ortak/bahce_online.js`). Bahçe gerçekçi olmalı
ve bizim okulun bahçesine benzemeli; şimdiki 3B bahçe benzemedi. Okulun koridorları bu işin parçası değil.

## Durum (28 Aralık 2026)

Fotoğraf ve videolar geldi, kış temalı 3B bahçe bu dalda bitti: `ortak/bahce_3b.js` + `ortak/uc_boyut/` (yapısı `CLAUDE.md`'de "Üç boyutlu bahçe").
2B bahçedeki her şey 3B'de de var: sahalar, park, kızak, kantin, Kış Şenliği, haftalık yapıların sekizi, çevrimiçi arkadaşlar.
WebGL2 yoksa ya da çok yavaşsa 2B bahçe açılır; sağ alttaki düğme görünümü değiştirir. "Okulu Gez 3B" kartları kaldırıldı.
`karakter3b.js`, `esya3b.js` ve `three.min.js` `ortak/uc_boyut/` klasörüne taşındı; `okul_3b.html` oradan okur.

## Kalanlar

1. Ben iki oyunda bahçeyi gezip beğenirsem `main`'e birleştirilecek (önce bu dosya silinir).
2. Okulun içi: fotoğraflarını sonra atacağım. `okul_3b.html` o iş için duruyor.
3. Yaz bahçesinin (`bahce_yaz.js`, 8 Mart 2027'den sonra) 3B'si yok; o tarihte bahçe 2B'ye döner.
4. Eski bir okul bilgisayarında ve gerçek bir telefonda denenmedi.

## Sanal turdan ve uydudan ölçüler (28 Aralık 2026)

Turda "Ortaokul Girişi" dışında açık alan sahneleri de var: Basketbol, Voleybol, Açık Tenis, Açık Futbol, Orta Bahçe (binanın içindeki
avlu), İlkokul Girişi. İlk deneme yalnız Ortaokul Girişi'ni kullanmıştı. Panoramalar yere izdüşürülüp ölçüldü (kamera yüksekliği 1,5 m
sayıldı; basketbolun orta yuvarlağı 3,6 m çıkınca tutuyor). Gerçek yerleşim: `bahce_gercek.svg` (Google Haritalar uydu
görüntüsünden, hata payı birkaç metre). Oyun taslağı: `bahce_taslak.svg` (kesik mavi çizgiler öneri, ölçü değil).

- Ortaokul önü: asfalt meydan 41 × 20 m, yol 6,5 m, sarı-beyaz bordür, arkasında çit. Cam giriş 6 m, cephenin batı ucunda, iki kat boyu.
- Doğuda kırmızı zemin 12 × 17 m, iki beyaz tekerlekli pota. Köşede bej saat kulesi, doğu kanadı iki katlı, teraslarından sarmaşık sarkıyor.
- Cephe bej, pencere araları beyaz dikmeli; çatıda beyaz ızgara üstünde mavi "FMV IŞIK OKULLARI" ve logo. Cephe boyunca ahşap banklar.
- Yol kenarında beyaz bordürlü iki çalı adası (kızıl çalı, manolya, siyah direk lamba, bank). Batıda bayrak direkleri ve dış merdiven.
- Bina 106 × 59 m; içinde Orta Bahçe avlusu, güneybatı köşesinde ortaokul. Doğu kanadının sağında ikinci bir bahçe var (ilkokul
  girişinin önü): yeşil asfalt 48 × 27 m, güneyinde kırmızı zemin 38 × 14 m. Okul kapısı güneydoğuda.
- Spor sahaları binanın kuzeydoğusunda güneyden kuzeye: küçük saha, basketbol 28 × 15, voleybol (28 × 14 zemin içinde), tenis 24 × 11,
  futbol. Batılarında 118 m kırmızı yol. Ortaokul önünden futbola kuş uçuşu ~245 m; oyunda kısaltılacak. Futbol 42 × 26 m ve
  çevresinde kırmızı koşu pisti. Zeminler yeşil, kenarları kırmızı, çevresi siyah tel örgü, doğuda mavi tribün.

Fotoğraf ve videolar deponun dışında durur (`../bahce-fotograf/`), GitHub'a gitmez.

## Kurallar

- Denemelerde veritabanına yazma: `?yerel=1` (Matematik Dünyası) ve `?test=1` (4 İşlem 1 Kelime) kullan.
- Ben açıkça söylemeden hiçbir şeyi `main`'e gönderme; `main` doğrudan canlı siteye çıkar. Bu dalda commit edebilirsin.
- Görünen yazılarda "yılbaşı" ve "Noel" yok (MEB). Sağ üst köşe portalın kapatma düğmesine boş kalır. Ses kurallarına uy (`CLAUDE.md`).
- Commit mesajı Türkçe, biçim: `<Oyun adı>: <değişiklik>`.
