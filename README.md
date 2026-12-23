# PraxByte

[English](README.en.md)

PraxByte, programlamayı uygulayarak öğrenmek isteyenler için hazırlanan, internet gerektirmeyen bir Windows masaüstü uygulamasıdır. Dersler, alıştırmalar ve laboratuvarlar aynı yerdedir. Hesap açmak gerekmez; ilerleme ve notlar yalnız senin bilgisayarında saklanır.

> Proje geliştirme aşamasındadır. Henüz kurulum paketi yayımlanmadı.

## Hangi ihtiyacı karşılıyor?

Programlamaya yeni başlayan biri çoğu zaman aynı anda birkaç sorunla uğraşır: araç kurmak, dağınık kaynaklar arasında gezinmek ve kodun içeride ne yaptığını tahmin etmek. PraxByte anlatımı, örnek kodu, adım adım izlemeyi ve alıştırmayı tek ekranda toplar. Ders kilidi, puan yarışı ve günlük hedef baskısı yoktur.

## Eğitimler

| Eğitim | Ders | Modül | Bitirme projesi |
|---|---|---|---|
| Assembly 8086 | 67 | 26 | 3 |
| C++ | 87 | 24 | 3 |
| SQL ve T-SQL | 65 | 15 | 3 |

Dersler Türkçedir. Otomatik kalite denetiminden geçer, ancak konuların insan incelemesi henüz tamamlanmadı.

## Neler yapabilirsin?

- Her eğitimin kendi merkezinde ders planını, öğrenme haritasını, projeleri ve notlarını bulursun.
- Ana sayfadan kaldığın derse döner, öğrendiğin konulardan kısa bir soru çözersin.
- 73 derste konuyu değerleri değiştirerek öğrenirsin: önce sonucu tahmin eder, sonra belleği, akışı ya da tabloyu adım adım izlersin. C++'ta 23, Assembly'de 24, SQL'de 26 ders böyledir.
- Dersleri istediğin sırayla okur; aynı ekranda örneğin kodunu, değişkenlerini ve çıktısını adım adım izlersin.
- Odak moduyla yalnız ders yazısına dönebilir, tek tuşla panellerine geri gelebilirsin.
- Her derste farklı değerlerle yenilenen sorular çözebilir, yanlışlarını sonradan tekrar edebilirsin.
- Karışık alıştırma yapabilir, yarım kalan alıştırmaya devam edebilirsin.
- Ders notu tutabilir, yer imi koyabilir, sözlükte ve derslerde arama yapabilirsin.
- Aynı kavramı Assembly, C++ ve SQL'de yan yana karşılaştırabilirsin.
- Bir bilgisayarda birden çok yerel profil kullanabilir, profilini yedekleyip geri yükleyebilirsin.
- Cevabını farklı ama eşdeğer bir yolla yazarsan (ör. `i++` yerine `i += 1`) uygulama bunu da doğru sayar.
- Arayüzün yazı boyutunu ve renk karşıtlığını değiştirebilir, hareketleri azaltabilirsin.

## Laboratuvarlar

Üç laboratuvar tek sayfada toplanır. Boş açabilir ya da hazır bir örnekle başlayabilirsin.

| Laboratuvar | Gerçekte ne çalışır? |
|---|---|
| Assembly 8086 | Kod NASM ile derlenir ve MartyPC tabanlı 8086 işlemci çekirdeğinde çalışır. Yazmaçlar, bayraklar, bellek ve yığın izlenir; ileri ve geri adım atılır. |
| C++ | Uygulamayla gelen örnekler gerçek bir derleyiciyle (LLVM-MinGW) derlenir ve etkileşimli konsolda çalışır. Ayrı bir dil paketi gerekir. |
| Görsel SQL | Hazır sorguların tablo, satır ve birleştirme adımları gösterilir. Bir SQL Server bağlantısı değildir. |

## Mevcut sınırlamalar

- Öğrencinin kendi yazdığı C++ kodu şu an çalıştırılmaz. Bu, güvenlik çalışması bitene kadar bilerek kapalıdır.
- C++ dil paketi bu depoda yoktur. Paket olmadan C++ dersleri okunur, laboratuvarda derleme kapalı kalır.
- SQL örneklerinin sonuçları SQLite ile hesaplanarak denetlendi; gerçek SQL Server üzerinde sınanmadı.
- Assembly laboratuvarında BIOS ve DOS hizmetleri yoktur.
- Uygulama yalnız Windows'ta denendi. Ekran okuyucuyla sınama henüz yapılmadı.

## Çevrimdışı kullanım

Derslerin, alıştırmaların ve laboratuvarların çalışması için internet gerekmez. İnternet yalnız geliştirme ortamını ilk kez hazırlarken kullanılır.

## Gereksinimler

Uygulama Windows 10 ve 11 (x64) için hazırlanıyor; bugüne kadarki sınamalar Windows 11'de yapıldı. WebView2 Runtime gerekir.

Geliştirme için ayrıca şunlar gerekir:

- Git
- Node.js 22.12 veya üzeri ve npm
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

## Yol haritası

- Ders içeriğinin insan tarafından incelenmesi
- Öğrencinin C++ kodunu güvenle çalıştırma
- Python, JavaScript ve Rust eğitimleri

Tarih sözü verilmez. Ayrıntılar [ROADMAP.md](docs/architecture/ROADMAP.md) içindedir.

## Katkıda bulunma

Hata bildirimi ve öneri için [issue](https://github.com/kilicaslanmustafaberk/PraxByte/issues) açabilirsin. Önce [CONTRIBUTING.md](CONTRIBUTING.md) dosyasını oku.

## Geliştiriciler

- [kilicaslanmustafaberk](https://github.com/kilicaslanmustafaberk)
- [efebafrali](https://github.com/efebafrali)

## Lisans

Bu proje için henüz bir lisans seçilmedi. Kaynak kodun görünür olması, kullanma, değiştirme ya da dağıtma izni verildiği anlamına gelmez. Üçüncü taraf bileşenler kendi lisanslarına bağlıdır; bkz. [UCUNCU-TARAF.md](UCUNCU-TARAF.md).
