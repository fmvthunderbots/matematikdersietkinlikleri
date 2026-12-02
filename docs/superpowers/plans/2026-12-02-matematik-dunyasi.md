# Matematik Dünyası Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 6. sınıf öğrencilerinin bütün 6. sınıf oyunlarından jeton kazanıp kantinden giyindiği ve karakterini kendisi yürüterek okul bahçesinde gezip oyunlara katıldığı "Matematik Dünyası" sayfası.

**Architecture:** 5. sınıf 4 İşlem 1 Kelime'deki karakter/eşya çizimi `ortak/karakter.js`'e taşınır ve iki sayfa onu yükler. Jeton ve dolap hesabı saf fonksiyonlar olarak `oyunlar/matematik_dunyasi/jeton.js`'de (node ile test edilir). Sayfa `matematik_dunyasi.html`: giriş + şifre, kantin (5. sınıf dükkânının uyarlaması), bahçe (5. sınıf bahçe simülasyonunun uyarlaması + oyuncu kontrolü).

**Tech Stack:** Düz HTML/JS/SVG, Firebase Realtime Database compat SDK 9.23.0 (yalnız okuma + `push`), Node (yalnız testler ve şifre betiği; `node --test`).

**Spec:** `docs/superpowers/specs/2026-12-02-6-sinif-okul-design.md`

## Global Constraints

- Derleme yok; düz HTML/JS. Firebase ayarları 5. sınıf dosyasındaki `FIREBASE_CONFIG` ile aynı.
- Yazılan düğümler yalnız `scores_matdunya_dolap`, `scores_matdunya_sifre`; yalnız `push` (değiştirme/silme yok). Metin alanlarında `< > " & `` olamaz.
- Sağ üst köşe boş: bilgisayarda ~90×90 px, 767 px altında ~60×60 px (portalın ✕ düğmesi).
- Yanlış/çarpma sesi: yumuşak `sine`/`triangle` inen iki nota (520 → 390 Hz); kalın `sawtooth`/`square` "bzzzt" yok.
- Ad eşleştirme: `trim`, çoklu boşluk → tek, `toLocaleUpperCase('tr-TR')`. Yalnız `students_grade_6` listesindekiler.
- Okul yılı: `YIL_BAS = Date.parse('2026-09-01T00:00:00+03:00')`; daha eski kayıt sayılmaz (skor, dolap, şifre).
- Jeton: oyun başına `min(300, round(100 × puan / TİPİK))`; her kayıt sayılır; Perili Köşk kişi başı en yüksek tek kayıt; Zeka her modda kişinin rekoru, `TİPİK = 2000`.
- Commit mesajı Türkçe, biçim `<Oyun adı>: <değişiklik>`. `main`'e push = canlı yayın; yayın yalnız Task 6'da.
- Şifrelerin açık hâli repoya girmez, yayınlanmaz.

## Review Focus

1. Aynı öğrencinin oyunlarda farklı yazılmış adı ("Ali Atila" / "Ali ATİLA" / çift boşluk) tek kişiye toplanmalı.
2. Listede olup hiç oynamamış öğrenci: 0 jetonla girer, ücretsiz karakterleri giyer, bahçede gezer; hata yok.
3. Telefon (dikey ve yatay): dokunarak yürüme çalışır, kantin ve "oynamak ister misin" kutusu kaydırmasız sığar, sağ üst boş.
4. Firebase'e ulaşılamazsa: giriş ekranında "Bağlanılamadı" yazısı; sayfa çökmez, sonsuz "Yükleniyor" kalmaz.
5. Ekran döndürme/boyut değişimi bahçeyi yeniden kurar; oyuncu karakteri kaybolmaz, katıldığı oyundan çıkmış sayılır.

---

### Task 1: Karakter kodunu `ortak/karakter.js`'e taşı

**Files:**
- Create: `ortak/karakter.js`
- Modify: `oyunlar/dort_islem_bir_kelime/dort_islem_bir_kelime.html:708-987` (bölüm silinir), `<head>`'e script eklenir
- Create: `ortak/karakter.test.js`
- Modify: `firebase.json` (`hosting.ignore`'a `"**/*.test.js"`)

**Interfaces:**
- Produces (global, `<script>` ile): `ESYA_LISTE`, `ESYA`, `KATEGORI`, `AKSESUAR`, `VARSAYILAN`, `CIKARILABILIR(kat)`, `KARAKTER_CIZ`, `TENLER`, `SAC_RENK`, `SAC_BICIM`, `VARS_GORUNUM`, `gorunumCoz`, `govde(kar, renk, gor)`, `avatar(giy) -> string` (benzersiz id'li SVG), `avatarHam(giy) -> string`. `ESYA` öğretmen karakterlerini (`ogr_batikan`, `ogr_yesim`, `ogr_derya`) içerir; `OGRETMEN` ve `ogretmen()` 5. sınıf dosyasında kalır.

- [ ] **Step 1: Test yaz** (`ortak/karakter.test.js`, `node:test` + `vm.runInThisContext(fs.readFileSync('ortak/karakter.js'))`):
  - `avatarHam({})` `'<svg'` ile başlar ve `'</svg>'` ile biter.
  - `ESYA_LISTE.length === 102` ve `ESYA.ogr_batikan.kat === 'karakter'`.
  - Her `kat === 'karakter'` eşyası için `KARAKTER_CIZ[id]` fonksiyon (öğretmenler dahil).
  - `avatar({})` iki kez çağrılınca iki çıktıdaki ilk `id="..."` farklı.
- [ ] **Step 2: Çalıştır, başarısız olsun** — `node --test ortak/` → FAIL (dosya yok).
- [ ] **Step 3: Taşı.** 708–987 arası satırlar (`kalp` … `avatarHam`, `ogr_*` `Object.assign`'ları dahil; `OGRETMEN` ve `ogretmen` hariç) aynen `ortak/karakter.js`'e. 5. sınıf dosyasında yerine `<script src="../../ortak/karakter.js"></script>` (ana `<script>`'ten önce). Kod değiştirilmez, yalnız taşınır.
- [ ] **Step 4: Test geçsin** — `node --test ortak/` → PASS.
- [ ] **Step 5: 5. sınıfı tarayıcıda dene** — yerel sunucuda `oyunlar/dort_islem_bir_kelime/dort_islem_bir_kelime.html`: konsol hatasız; giriş avatarı çiziliyor; Dolabım açılıyor ve ürün kartlarında avatarlar var; Okul Bahçesi'nde karakterler görünüyor.
- [ ] **Step 6: Commit** — `git commit -m "4 İşlem 1 Kelime: karakter ve eşya çizimleri ortak/karakter.js dosyasına taşındı"`

### Task 2: Jeton, dolap ve şifre hesabı (`jeton.js`)

**Files:**
- Create: `oyunlar/matematik_dunyasi/jeton.js`
- Create: `oyunlar/matematik_dunyasi/jeton.test.js`

**Interfaces:**
- Consumes: `ESYA`, `ESYA_LISTE`, `VARSAYILAN`, `CIKARILABILIR` (Task 1).
- Produces (global):
  - `YIL_BAS: number`, `OYUNLAR: Array<{dugum: string, tipik: number, tur: 'her'|'rekor'|'zeka'}>` (spec tablosundaki 11 satır; `meb_perilikosk_top10` `'rekor'`, `zeka_skor_grade_6` `'zeka'`, diğerleri `'her'`).
  - `adNormal(s: string) -> string`
  - `jetonKazanilan(veri: {[dugum]: object|null}, liste: Set<string>) -> Map<normAd, number>` — `veri` Firebase'den okunan düğümlerin ham değerleri.
  - `dolapDurumu(dolap: Array<kayit>, ad: string) -> {sahip: Set<id>, giy: object, harcanan: number}` — 5. sınıf `dolapDurum` mantığı (al/giy/cikar/gorunum, `ts` sırası) + `YIL_BAS` süzgeci + `harcanan` = `al` kayıtlarının `ESYA[esya].fiyat` toplamı (kayıttaki `fiyat`'a güvenilmez).
  - `sifreOzetiSon(sifreler: Array<{name, ozet, ts}>, ad) -> string|undefined` — o adın `YIL_BAS` sonrası en son kaydı.
  - `pinOzet(ad, pin) -> Promise<string>` — SHA-256(`ad + '|' + pin`) hex (5. sınıftaki gibi; `crypto.subtle`).

- [ ] **Step 1: Test yaz** (`jeton.test.js`; `vm` ile önce `ortak/karakter.js`, sonra `jeton.js`):
  - `adNormal('  ali   atila ') === 'ALİ ATİLA'`.
  - `scores_bolunebilme: {a:{name:'Ali Atila',score:250,timestamp:T}, b:{name:'ALİ ATİLA',score:2500,timestamp:T}}`, liste `{'ALİ ATİLA'}` → Ali = 100 + 300 = 400.
  - `scores_yaziliarenasi_6` kaydı `{adSoyad:'Ali ATİLA', puan:6814, timestamp:T}` → 100.
  - `YIL_BAS - 1` zamanlı kayıt sayılmaz; listede olmayan ad haritada yok.
  - Perili Köşk aynı kişiye 2125 ve 4250 → yalnız 100.
  - `zeka_skor_grade_6: {cit:{ali_atila:{name:'Ali ATİLA',score:2000}}, mix:{ali_atila:{name:'Ali ATİLA',score:4000}}}` → 100 + 200 = 300.
  - `dolapDurumu`: `al kar_kurbaga` (fiyat kaydı 1) → `harcanan === ESYA.kar_kurbaga.fiyat`, `sahip.has('kar_kurbaga')`; ardından `giy` → `giy.karakter === 'kar_kurbaga'`; sahip olunmayan eşyanın `giy`'i yok sayılır.
  - `sifreOzetiSon`: aynı ada iki kayıt → `ts`'si büyük olanın `ozet`'i.
- [ ] **Step 2: Çalıştır, başarısız olsun** — `node --test oyunlar/matematik_dunyasi/` → FAIL.
- [ ] **Step 3: Uygula** (`jeton.js`). Ad alanı `name || adSoyad || fullName`, puan `score ?? puan`, zaman `timestamp ?? ts ?? date` (sayısal). Zeka kayıtlarında zaman `date` alanı.
- [ ] **Step 4: Test geçsin** — PASS.
- [ ] **Step 5: Commit** — `"Matematik Dünyası: jeton, dolap ve şifre hesabı"`

### Task 3: Sayfa iskeleti, giriş ve kantin

**Files:**
- Create: `oyunlar/matematik_dunyasi/matematik_dunyasi.html`

**Interfaces:**
- Consumes: Task 1 ve Task 2 globalleri.
- Produces (sayfa içi, Task 4–5 kullanır): `oyuncu: string` (listedeki yazılışıyla ad), `dolap: Array`, `kazanilan: Map`, `cuzdan() -> number` (= kazanılan − harcanan; öğretmende `Infinity`), `dolapYaz(r)`, `ekran(id)`, `$`, `esc`, `nota`, `sesJeton`, `sesYanlis`, `sinifOf: {ad: şube}`, `OGRETMEN` (6. sınıf: `'BATIKAN ÖZTUNALI': {siniflar: [], etiket: 'Batıkan Öğretmen', kar: 'ogr_batikan'}`, `'DERYA ATICI': {siniflar: [], etiket: 'Derya Öğretmen', kar: 'ogr_derya'}`), `ogretmen(ad)`.

- [ ] **Step 1: Ekranlar.** `ekGiris` (logo/başlık "Matematik Dünyası", ad için `datalist`'li girdi, 4 haneli şifre girdisi `inputmode="numeric"`, "Dünyaya Gir" düğmesi, hata satırı), `ekBahce`, `ekKantin`. Stil 5. sınıf dosyasındaki değişkenler ve sınıflardan (`.btn`, `.urun`, `.gorunum`, `.jeton-ikon`) alınır.
- [ ] **Step 2: Veri.** Açılışta `students_grade_6`, `students_grade_6_siniflar`, `scores_matdunya_sifre`, `scores_matdunya_dolap` (`on('value')`) ve `OYUNLAR`'daki 11 düğüm (`once('value')`). Hepsi gelene kadar düğme "Yükleniyor…" ve pasif; 10 sn içinde gelmezse "Bağlanılamadı, sayfayı yenile." (Review Focus 4).
- [ ] **Step 3: Giriş.** Ad listede değilse "Adını listeden seç."; o adın şifre özeti yoksa "Şifren henüz yok, öğretmenine sor."; `pinOzet` tutmazsa `sesYanlis()` + "Şifre yanlış."; tutarsa `oyuncu` atanır (bellekte, `localStorage`'a yazılmaz) ve bahçe açılır.
- [ ] **Step 4: Kantin.** 5. sınıf `dukkanCiz` + tıklama işleyicisinin uyarlaması: `kumbara`, `jeton`, `biriktir` yok; satın alma `cuzdan() >= fiyat` ise `dolapYaz({islem:'al', esya, kat, fiyat})` + `giy`; "Kendine benzet" paneli aynen. Üstte jeton ve "Bahçeye dön" düğmesi. Öğretmen girişinde karakter sekmesi gizli, karakteri sabit `og.kar`.
- [ ] **Step 5: Tarayıcıda dene** — gerçek veriyle: listeden bir ad + Task 6'dan önceki test için `scores_matdunya_sifre`'ye yazılmış kendi deneme şifren (Batıkan ÖZTUNALI); jeton görünür; bir eşya alınca jeton düşer, sayfa yenilenince eşya hâlâ var. Konsol hatasız.
- [ ] **Step 6: Commit** — `"Matematik Dünyası: giriş, şifre ve kantin"`

### Task 4: Bahçe sahnesi ve oyuncu kontrolü

**Files:**
- Modify: `oyunlar/matematik_dunyasi/matematik_dunyasi.html`

**Interfaces:**
- Consumes: Task 3 sayfa globalleri, `avatar`.
- Produces: `ALAN = {basket, voleybol, futbol, park, kantin}` (sahne oranı `[x0,y0,x1,y1]`), `KANTIN_KAPI: [x,y]` (oran), `oyuncuNesne` (`{x, y, vx, vy, el, katildi: null|'basket'|'voleybol'|'futbol'|'salincak'|'kaydirak'|'tahterevalli'}`), `bahceKur()`, `bahceDur()`, `bolgeBul(x, y) -> anahtar|null`.

- [ ] **Step 1: Zemin SVG.** Stil taslağındaki B kartının daha ayrıntılı hâli: okul binası (pencereler, kapı, "FMV Işık Ortaokulu" tabelası ve `../dort_islem_bir_kelime/okul_logo.jpg` logosu, Türk bayrağı), kaldırım ve yollar, ağaçlar, banklar, çiçeklikler; yumuşak gölgeler (`feDropShadow`), gün ışığı gradyanı. Yazlık kantin kulübesi: kırmızı-beyaz çizgili dalgalı tente, "KANTİN" tabelası, tezgâhta renkli ürünler, yanında şemsiyeli masa. Basket, voleybol, futbol sahaları; park (2 salıncak, kaydırak, tahterevalli). Bina, kulübe gövdesi, ağaç gövdeleri, kale direkleri engel dikdörtgenleri olarak `ENGEL` dizisinde.
- [ ] **Step 2: Diğer karakterler.** Öğrencinin şubesindeki adlar (`sinifOf`); şube yoksa ya da öğretmense bahçeyi ziyaret etmiş (dolapta kaydı olan) en çok 20 kişi + rastgele listeden tamamlama yok. 5. sınıf `bahceKur`/`bahceAdim`/`parkAdim` mantığı uyarlanır (takımlar, top fiziği, giriş-çıkış sırası).
- [ ] **Step 3: Oyuncu.** Kendi avatarı biraz büyük, başında "Sen" etiketi ve altında halka. Klavye: ok tuşları ve WASD (aynı anda iki tuş çapraz). Dokunma/tıklama: dokunulan noktaya yürür. Hız `1.6 × b` px/sn, `ENGEL`'lere ve sahne kenarına girmez. Kamera sabit (sahne tek ekran).
- [ ] **Step 4: Kantin girişi.** Oyuncu `KANTIN_KAPI`'ya `0.5 b` yaklaşınca kantin ekranı açılır; "Bahçeye dön" oyuncuyu kapının önüne bırakır.
- [ ] **Step 5: Tarayıcıda dene** — bilgisayar (ok tuşları + tıklama) ve `resize_window` mobile + yatay (812×375): yürüme, engeller, kantine giriş-çıkış; sağ üst 90/60 px boş; döndürünce bahçe yeniden kurulur, oyuncu görünür (Review Focus 3, 5). 30 karakterle akıcı.
- [ ] **Step 6: Commit** — `"Matematik Dünyası: okul bahçesi, kantin kulübesi ve karakteri yürütme"`

### Task 5: Oyunlara katılma

**Files:**
- Modify: `oyunlar/matematik_dunyasi/matematik_dunyasi.html`

**Interfaces:**
- Consumes: `bolgeBul`, `oyuncuNesne`, bahçe grup/park mantığı (Task 4).

- [ ] **Step 1: Soru kutusu.** Oyuncu bir `ALAN`'a (basket, voleybol, futbol) ya da park aletine girince ekranın üst ortasında: "Basket oynamak ister misin?" (sırayla "Voleybol oynamak", "Futbol oynamak", "Salıncakta sallanmak", "Kaydıraktan kaymak", "Tahterevalliye binmek") + ✓ ✕. ✕ → kutu kapanır, aynı bölgeden çıkılıp girilene kadar tekrar sorulmaz.
- [ ] **Step 2: Katılma.** ✓ → `oyuncuNesne.katildi = bolge`; oyuncu o grubun (`akt`) bir üyesi olur ve 5. sınıf yapay zekâsı onu da oynatır (futbolda takımı az olan tarafa; park aletinde alet doluysa "Sıra bekle" yazısıyla sıraya). Kontrol tuşları bu sırada çalışmaz. Altta "Ayrıl" düğmesi; basılınca `katildi = null`, oyuncu alanın kenarına konur, kontrol geri gelir.
- [ ] **Step 3: Tarayıcıda dene** — her alan için katıl, oynuyor mu, Ayrıl; ✕ sonrası tekrar sormuyor; telefonda kutu ve Ayrıl düğmesi dokunulabilir.
- [ ] **Step 4: Commit** — `"Matematik Dünyası: basket, voleybol, futbol ve parka katılma"`

### Task 6: Şifreler, portal kartı, belgeler ve yayın

**Files:**
- Create (repo DIŞI): `C:\Users\b.oztunali\Desktop\Claude Dosyaları\matematik_dunyasi_sifreler.html` (yazdırılabilir liste)
- Create (scratchpad, repo dışı): şifre üretme betiği (node)
- Modify: `oyunlar.js` (6. sınıf bloklarının en başına), `CLAUDE.md` (Yapı + yeni düğümler + şifre yenileme)

- [ ] **Step 1: Şifreler.** `students_grade_6`'daki her ad için `crypto.randomInt(0, 10000)` → 4 hane (baştaki sıfırlar korunur); `pinOzet` ile aynı özet; her biri `scores_matdunya_sifre`'ye REST `POST` `{name: <listedeki yazılış>, ozet, ts: Date.now()}`. Kayıt sayısı = liste uzunluğu (118) doğrulanır.
- [ ] **Step 2: Liste.** Şubeye göre (şube bilinmiyorsa tek liste, ada göre sıralı) kesilebilir kartlar: "Matematik Dünyası — Ad Soyad — Şifre: 0427". Kullanıcıya yolu söylenir; yayınlanmaz.
- [ ] **Step 3: Kart.** `oyunlar.js`'te 6. sınıfın ilk bloğu: `{id: "oyun-29", title: "Matematik Dünyası", grade: "6", image: "./oyunlar/matematik_dunyasi/matematik_dunyasi.jpg", url: "./oyunlar/matematik_dunyasi/matematik_dunyasi.html", vurgu: true}` (`etiket` yok). Portalda 6. sınıf seçilince ilk kart, altın ışıma ve parıltı görünür; tıklayınca açılır.
- [ ] **Step 4: Son deneme** — portaldan açarak: gerçek bir öğrencinin şifresiyle giriş, kantin, bahçe, katılma; 5. sınıf 4 İşlem 1 Kelime hâlâ çalışıyor. `node --test ortak/ oyunlar/matematik_dunyasi/` PASS.
- [ ] **Step 5: CLAUDE.md** — `ortak/karakter.js`, `matematik_dunyasi/`, `scores_matdunya_*`, şifre yenileme yolu (yeni özet kaydı `push`; en son kayıt geçerli), `YIL_BAS` her eylül güncellenir, `students_grade_6_siniflar` yazılınca bahçe şubeye göre dolar.
- [ ] **Step 6: Commit ve yayın** — `"Matematik Dünyası: 6. sınıf okulu yayında"`; `git push origin main`; `firebase.cmd deploy --only hosting --project zihindencarpma`; canlı adreste kart ve sayfa açılıyor.
