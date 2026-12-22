# Kararlı sürüm hazırlığı (0.7.9)

22.12.2026. Bu belge yayın izni değildir. Sürüm numarası değiştirilmedi, hiçbir şey yayımlanmadı ve kurulu yerel sürüm güncellenmedi.

## Sonuç

Aday, kişisel yerel kullanım için hazırdır. **Genel "kararlı sürüm" ilan edilmemelidir**; aşağıdaki "engeller" kapanmadan dağıtılmamalıdır.

## Kurulu sürümden (0.7.6A) sonraki değişiklikler

- C++ laboratuvarı: dosyalar ve örnekler ayrı bölümlerde; arama; geri alınabilir silme; her belgeye ayrı girdi; önceki girdiler; iki girdi kipi; yazı boyutu ve panel genişliği.
- Örnekler: dokuz yeni örnek, dört düzeltme, her eğitim örneğinde adımlar, denemeler ve sık hatalar.
- Projeler: senaryolu denetim bölümü ve öz denetim listesi. Market fişinde hazırlık örnekleri.
- Altyapı (kapalı): kayıtlı dosyadan derleme ve otomatik proje değerlendirmesi. `KULLANICI_KODU = false` olduğu için öğrencinin C++ kodu çalıştırılmaz.
- Profil şeması değişmedi. Yeni girdi defteri tarayıcı deposundadır; eski sürüm bunu yok sayar.

## Açık konular

| Konu | Önem | Durum | Kimin işi |
| --- | --- | --- | --- |
| Öğrenci kodu yalıtımı: `Global\` adlı nesne ve yerel ağ arayüzü sınaması | Kod açılırsa kritik | Kod kapalı olduğu için bugünkü etkisi yok | Mimari karar (hibrit WASI önerisi) |
| EXE ve dil paketi imzasız | Dağıtımda yüksek | Açık; SmartScreen uyarısı beklenir | Kullanıcı kararı, sertifika |
| Kurulum programı ve güncelleme yok | Dağıtımda yüksek | Açık | Sonraki aşama |
| Rust bileşenlerinin lisans bildirimleri kurulu klasörde yok | Dağıtımda yüksek | Adayda `lisanslar.mjs` ile üretildi | Kurulu sürüm güncellenirken eklenir |
| Altı bileşenin metni kendi paketinde yok; dört bileşen yalnız MPL-2.0 | Orta | Listelendi, hukukî inceleme yapılmadı | Kullanıcı, hukukçu |
| Dil paketindeki LGPL başlıkları için kaynak sunma yükü | Orta | Açık (`research/cpp-lab/lisans-envanteri.md`) | Kullanıcı, hukukçu |
| Bağımlılık açığı taraması | Orta | Yapılmadı; bağımlılık listesini dış hizmete gönderir ya da yeni araç ister | Kullanıcı onayı |
| Windows 10 ve geliştirme aracı olmayan temiz bilgisayar | Orta | Denenmedi | Ayrı cihaz gerekir |
| Eğitim metinlerinin insan incelemesi | Orta | Bekliyor | Kullanıcı, öğretmen |
| Yoğun disk yükünde dil paketi doğrulaması yavaş (dört uygulama birlikteyken 19,6 sn) | Düşük | Ekranda "Dil paketi doğrulanıyor…" yazar, sonra açılır | İzlenecek |
| `Ödev_İki` ve `ödev_iki` ayrı dosya sayılır | Düşük | Bilinen kural; veri kaybı yok | İstenirse kural değişir |

## Kanıt özeti

Birim 211/211, tarayıcı testleri, 39 örnek ve 54 deneme gerçek derleyicide, Assembly arayüzü 155/155, profil sürüm geçişi 14/14 ve 17/17, profil yedeği 9/9 geçti. Güvenlik sınaması 23/25; kalan ikisi tablonun ilk satırındadır. Boşta bellek, ön planda: özel çalışma kümesi 77,29 MiB (sınır 120), orantılı 118,27 MiB (sınır 160). 0.7.6A ölçümü 73,58 ve 116,34 MiB idi.

Bilinen veri kaybı hatası yoktur. Bu, sınanan akışlar içindir; bütün durumların kanıtı değildir.

## Dil paketi olmadan

Paket yoksa ya da bozuksa C++ laboratuvarı nedenini yazar, Derle ve Çalıştır kapalı kalır. Örnekler okunur, dosyalar kaydedilir; dersler ve Assembly etkilenmez. NASM yoksa yalnız Assembly derlemesi kapanır; bu yüzden aday EXE her zaman `nasm` klasörüyle taşınır.

## Aday klasörü

`apps/desktop/src-tauri/target/aday-0.7.9/` (Git dışı): `praxbyte.exe`, `nasm\`, `Lisanslar\`, `OZET.txt`. Lisans dökümü `node tools/surum/lisanslar.mjs <klasör>` ile yeniden üretilir.

## Güncelleme ve geri dönüş

1. PraxByte'ı kapat.
2. Profili yedekle: `tools/surum/Profil-Yedegi.ps1 -Islem Yedekle -Hedef <yedek klasörü>`.
3. Kurulu `praxbyte.exe` dosyasını tarihli bir yedek klasörüne taşı, adayı yerine kopyala.
4. Sorun olursa önce yalnız eski EXE'yi geri koy. Eski sürüm yeni profille sınandı ve verileri korudu.
5. Profil bozulduysa `-Islem GeriYukle` kullan. Betik mevcut veriyi silmez, yana taşır.
