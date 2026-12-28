# PraxByte

[English](README.en.md)

PraxByte, programlamayı uygulayarak öğrenmek isteyenler için hazırlanan, internet gerektirmeyen bir Windows masaüstü uygulamasıdır. Dersler, alıştırmalar ve laboratuvarlar aynı yerdedir. Hesap açmak gerekmez; ilerleme ve notlar yalnız senin bilgisayarında saklanır.

> Proje geliştirme aşamasındadır. Kurulum paketi temiz bir Windows 11’de denendi ama henüz yayımlanmadı ve imzalı değil.

## Hangi ihtiyacı karşılıyor?

Programlamaya yeni başlayan biri çoğu zaman aynı anda birkaç sorunla uğraşır: araç kurmak, dağınık kaynaklar arasında gezinmek ve kodun içeride ne yaptığını tahmin etmek. PraxByte anlatımı, örnek kodu, adım adım izlemeyi ve alıştırmayı tek ekranda toplar. Ders kilidi, puan yarışı ve günlük hedef baskısı yoktur.

## Eğitimler ve laboratuvarlar

0.9.9 adayında 508 ders, 1.510 soru, 207 uygulamalı çalışma, 21 bitirme projesi ve ayrıca 21 web projesi var. Bir dersin örneğini değiştirip sonucu gözlemleyebilir, ardından aynı fikri başka bir dilde inceleyebilirsin. İngilizce çeviri ve eğitmen incelemesi sürüyor.

| Eğitim | Ders | Deneyebileceğin bir çalışma |
|---|---:|---|
| C++ | 87 | Kendi kodunu WebAssembly ortamında derle. Hazır örnekleri ayrı yerel paketle incele. |
| HTML ve CSS | 73 | Çok sayfalı bir site hazırla ve öğelerin kutu ölçülerini canlı önizlemede karşılaştır. |
| Assembly 8086 | 67 | NASM ile derle ve MartyPC çekirdeğinde yazmaçları, yığını ve bayrakları izle. |
| SQL ve T-SQL | 65 | Bellekteki SQLite tablolarını sorgula. Motorlara özgü yazımları karşılaştır. |
| JavaScript | 60 | QuickJS ile bir program çalıştır. Dosya ve ağ örnekleri benzetim kullanır. |
| Python | 49 | Uygulamaya gömülü Pyodide ile değişkenleri ve işlev çağrılarını adım adım izle. |
| C | 37 | C17 ile derle ve bellek örneklerini incele. Kendi programının çalışma kaydını satır satır izle. C, C++ ve Arduino için ayrı araç paketi gerekir. |
| Git ve GitHub | 35 | Sanal depoda dal oluştur, birleştir ve çakışma çöz. Kendi depon değişmez. |
| Elektronik ve Arduino | 29 | 32 hazır devreyi şemada veya deney tahtasında incele. Kart ve servo benzetimdir. |
| Bilgisayar donanımı | 6 | Uyumlu parçalar seç, güç payını hesapla ve dört hazır arızanın nedenini bul. Ürünler uydurmadır. |

## Öğrenme haritası

Metro haritasında bir durağı seçerek ilgili dersleri ve diğer eğitimlerdeki bağlantılarını görebilirsin. Ders kilidi yoktur. Soru bankası, deneme sınavları ve meslek görevleriyle çalışabilirsin.

![Örnek profilde ders durakları ve bağlantıları](docs/images/metro.webp)

| Python’da adım takibi | Arduino trafik lambası |
|---|---|
| ![Değişkenler ve çağrı yığını](docs/images/python.webp) | ![Deney tahtası ve kod](docs/images/breadboard.webp) |

## Çevrimdışı kullanım ve sınırlar

Dersler ve temel alıştırmalar çevrimdışı çalışır. Her yerel profil için ilerleme, notlar ve kodlar ayrı tutulur. Profil ekranından yedek alabilir ve geri yükleyebilirsin. Kalıcı bir kayıt hatasında editörden ayrılmadan kodunun ayrı bir kopyasını sakla.

Yerel öğretmen derslerden kaynak gösterir. İsteğe bağlı model yanlış yanıt verebilir. İlk indirmeler internet gerektirir. C, C++ ve Arduino kodu için ek paket gerekir; Ayarlar → Bileşenler bölümünden kurulur. MySQL isteğe bağlıdır. SQL Server LocalDB gerçek motorda henüz doğrulanmadı.

[Kurulum, paketler ve geri dönüş](docs/installation/WINDOWS.md) · [Mimari](docs/architecture/ARCHITECTURE.md) · [Güvenlik](SECURITY.md)

## Gereksinimler

Uygulama Windows 10 ve 11 (x64) için hazırlanıyor; bugüne kadarki sınamalar Windows 11'de yapıldı. WebView2 Runtime gerekir.

Geliştirme için ayrıca şunlar gerekir:

- Git
- Node.js 26 veya üzeri ve npm
- Kararlı Rust (MSVC), 1.92 veya üzeri
- Visual Studio 2022 C++ Build Tools ve Windows SDK

Denenen sürümler [BAGIMLILIKLAR.md](docs/architecture/BAGIMLILIKLAR.md) içindedir.

## Geliştirme ortamını kurma

Komutları PowerShell'de çalıştır.

```powershell
git clone https://github.com/kilicaslanmustafaberk/PraxByte.git
cd PraxByte\crates\lab8086
powershell -NoProfile -ExecutionPolicy Bypass -File yama\hazirla.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File nasm\hazirla-nasm.ps1
cd ..\..\apps\desktop
npm ci --ignore-scripts
npm run desktop:dev
```

İlk iki betik MartyPC'nin sabit bir sürümünü ve NASM 3.02'yi resmî kaynaklarından indirir, NASM dosyasının özetini doğrular. Ayrıntılar [BASLA.md](docs/development/BASLA.md) içindedir.

## Derleme ve sınama

`apps\desktop` klasöründe:

```powershell
npm test
npm run desktop:build
```

Depo kökünde, ders içeriğinin denetimi:

```powershell
node tools/egitim/kalite.mjs
```

Derlenen program `apps\desktop\src-tauri\target\release\praxbyte.exe` yolunda, `nasm` klasörüyle birlikte oluşur. Tarayıcı testleri bilgisayardaki Microsoft Edge ile çalışır.

[Test grupları](tools/test/README.md) ve [yol haritası](docs/architecture/ROADMAP.md) geliştirme kapsamını açıklar. Görünür masaüstü testleri ayrı izin ister.

## Katkıda bulunma

Hata bildirimi ve öneri için [issue](https://github.com/kilicaslanmustafaberk/PraxByte/issues) açabilirsin. Önce [CONTRIBUTING.md](CONTRIBUTING.md) dosyasını oku.

## Geliştiriciler

- [kilicaslanmustafaberk](https://github.com/kilicaslanmustafaberk)
- [efebafrali](https://github.com/efebafrali)

## Lisans

Bu proje için henüz bir lisans seçilmedi. Kaynak kodun görünür olması, kullanma, değiştirme ya da dağıtma izni verildiği anlamına gelmez. Üçüncü taraf bileşenler kendi lisanslarına bağlıdır; bkz. [UCUNCU-TARAF.md](UCUNCU-TARAF.md).
