# Windows kurulum paketi

28.12.2026 · 0134. **Dahili deneme paketi temiz bir Windows 11’de (Windows Sandbox) kuruldu, yükseltildi ve kaldırıldı.** İmzasızdır ve yayımlanmış bir sürüm değildir.

## Kararlar

| Konu | Seçim | Neden |
|---|---|---|
| Biçim | Tauri'nin NSIS paketi | Tek `-setup.exe`; yönetici hesabı gerekmez |
| Kurulum yeri | Kullanıcının kendi klasörü (`currentUser`) | Yönetici istemi çıkmaz |
| Dil | Türkçe ve İngilizce, başta seçilir | Uygulamanın iki diliyle aynı |
| Eski sürüme dönüş | Kapalı (`allowDowngrades: false`) | Yeni sürümün verisini eski sürüm açamayabilir |
| WebView2 | Eksikse Microsoft'un küçük kurucusu indirilir | Windows 11'de hazır gelir. İnternetsiz ve WebView2'siz bilgisayarda kurulum tamamlanmaz |
| Kod imzası | Yok | Windows SmartScreen uyarı gösterebilir. Sertifika kararı proje sahibinindir |
| Lisans sayfası | Yok | Projenin lisansı seçilmedi. Üçüncü taraf bildirimleri `Lisanslar` klasöründe kurulur |

Ayar `apps/desktop/src-tauri/tauri.paket.conf.json` dosyasındadır ve olağan derlemeyi etkilemez. Denetim: `node tools/surum/paket.mjs`. Aynı kurallar birim testinde de vardır.

## Kurulum adımları

Dil seçimi, hoş geldin, klasör, başlat menüsü, ilerleme ve bitiş sayfaları. Bitişte uygulamayı başlatma ve masaüstü kısayolu seçenekleri bulunur; başlat menüsünde `PraxByte` klasörü açılır. Metinler `apps/desktop/src-tauri/kurulum/` içindedir; bu dosyalar yalnız yazı tanımlar, `paket.mjs` komut içermediklerini denetler.

## Pakette olanlar ve olmayanlar

- **Zorunlu:** `praxbyte.exe`, `DAHILI-DENEME.txt`, `nasm` klasörü, `Lisanslar` klasörü. Dersler, SQLite, QuickJS ve Pyodide uygulamanın içindedir.
- **İsteğe bağlı, pakette yok:** C, C++ ve Arduino araç paketi (Ayarlar → Bileşenler bölümünden kurulur), MySQL, SQL Server LocalDB, yerel yapay zekâ modeli. Bunlar olmadan dersler açılır; ilgili "çalıştır" düğmeleri eksik parçayı söyler.
- **Bilgisayarda bulunması gereken:** 64 bit Windows 10 22H2 ya da 11 ve WebView2.

## Kaldırma ve öğrenci verisi

Öğrenci verisi `%APPDATA%` ve `%LOCALAPPDATA%` altındaki `app.praxbyte.desktop` klasörlerindedir; program klasöründen ayrıdır. Şablondaki "uygulama verilerini sil" kutusu başta boştur. İşaretlenirse profiller, notlar, yedekler, MySQL tabloları ve indirilen model de silinir. Üstüne kurma (yükseltme) sırasında bu klasörlere dokunulmaz. Komut satırındaki `/DELETEAPPDATA` aynı işi yapar ve kullanılmamalıdır.

## Üretim

Tauri, NSIS araçlarını ilk üretimde internetten alır: `nsis-3.13.zip` (github.com/tauri-apps/binary-releases) ve `nsis_tauri_utils.zip` 0.6.1 (github.com/tauri-apps/nsis-tauri-utils). Özetleri Tauri CLI içinde sabittir ve indirme sırasında doğrulanır. Araçlar yoksa komut durur; `--indir` yalnız proje sahibinin izniyle eklenir.

```powershell
node tools/surum/paket.mjs --uret --aday=0.9.9-gelistirme10
```

`--aday`, EXE, `nasm`, `Lisanslar`, kurulum dosyası ve kaynak parmak iziyle bir aday klasörü oluşturur.

Komut kaynak yollarını EXE'den çıkarır (`--remap-path-prefix`) ve kişisel klasör yolu kalmışsa hata verir. Olağan `npm run desktop:build` bunu yapmaz; dağıtılacak EXE bu komutla üretilir.

**Uyarı:** Paket, günlük sürümle aynı uygulama kimliğini kullanır. Geliştirme bilgisayarında kurulursa gerçek öğrenci profilini açar. Yalnız yalıtılmış bir bilgisayarda kur.

## Temiz Windows denemesi (0134)

Windows Sandbox (Windows 11, 10.0.26100, Türkçe, 8 GB bellek; geliştirme aracı yok, WebView2 hazır) içinde iki oturumda denendi. Sandbox hesabı yöneticidir; standart kullanıcı hesabı denenmedi. Araç: `tools/kurulum-deneme/`.

| Deneme | Sonuç |
|---|---|
| Türkçe ve İngilizce ekranlar, boşluklu ve Türkçe harfli klasör, ilerleme, bitiş, kısayollar, uygulamalar listesi | Çalıştı |
| Klasör sayfasında vazgeçme | Hiçbir dosya ve kısayol kalmadı |
| geliştirme6'dan geliştirme7'ye yükseltme (önce kaldır, sonra kur) | 18 kaydın hepsi durdu |
| Aynı sürümü uygulama açıkken üzerine kurma | Kurulum önce sordu; onaydan sonra uygulamayı kapattı. Kayıtlar durdu |
| Kutu boşken kaldırma, yeniden kurma | Profil geri geldi. Yalnız kurulum dilini tutan kayıt anahtarı kaldı |
| Kutu işaretliyken kaldırma | İki veri klasörü ve kayıt anahtarı silindi |
| Ağ bağdaştırıcısı olmadan kurulum, ilk açılış, dersler, laboratuvarlar, kayıt | Çalıştı. C, C++ ve Arduino kodu için araç paketi ayrıca kurulmalıdır (0135 denemesi: [BILESEN_YONETICISI](../architecture/BILESEN_YONETICISI.md)) |
| İnternetten inmiş dosya işareti | SmartScreen çıktı: "Bilinmeyen Yayımcı". Deneme ağsızdı; internetteyken görünen yazı farklı olabilir |

Kurulan `praxbyte.exe`, aday klasöründekinden 3 bayt farklıdır: Tauri paket türü işaretini `UNK` yerine `NSS` yazar. Bu yüzden iki dosyanın SHA-256 özeti aynı çıkmaz.

## Bilinen sınırlar

- Ağı açık Sandbox'ta pencere hemen açıldı ama ilk görüntü yaklaşık 11 saniye sonra geldi. Yazılımla çizimde 0,9 saniye, ağı kapalı ikinci Sandbox'ta 0,7 ile 0,8 saniye ölçüldü. 0135-B'de aynı temiz oturumda art arda ölçüldü: olağan çizimle ilk içerik 10,4, 9,0 ve 9,7 saniyede, yazılımla çizimle iki kez 0,9 saniyede geldi. Pencerenin koyu zemini hepsinde 0,5 ile 0,6 saniyede göründü. Gecikme Sandbox'ın sanal ekran kartındaki çizim yolundadır. Gerçek bilgisayarda böyle bir gecikme ölçülmedi; bu yüzden yazılımla çizim zorunlu yapılmadı.
- Yükseltmede "Önce eski sürümü kaldır, sonra kur" seçili gelir. Bu, Tauri şablonunun davranışıdır; iki yol da veriyi korur.
- Kurulum dili hatırlanır; kaldırıp yeniden kurunca dil sorulmaz.
- Bazı cümleler NSIS'in kendi metnidir ("düğmesine basın") ve uygulamanın diliyle aynı değildir.

## Henüz denenmeyenler

1. Yönetici olmayan hesap ve Türkçe harfli kullanıcı adı.
2. WebView2 olmayan bilgisayarda internetli ve internetsiz sonuç.
3. Windows 10 ve gerçek bir ikinci bilgisayar.
4. İnternete bağlıyken SmartScreen ekranı.
