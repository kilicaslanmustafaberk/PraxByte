# C++ çalışma ortamı | 0.7.3E açık maddeler ve alternatif mimari değerlendirmesi

Tarih: 21.12.2026. Kapsam: 0059'da açık kalan güvenlik maddelerinin bu oturumdaki durumu ve çözülemeyen maddeler için seçenekler. Ölçülen sonuçlar ile varsayımlar ayrı yazılmıştır. Kullanıcı kodu (KULLANICI_KODU) kapalı kalır; bu belge açılış kararı değildir.

## 1. Bu oturumda yapılan değişiklik: çalıştırma aşamasında yazma yok

- `crates/cpplab/src/arac.rs` içinde `CALISMA_YAZILABILIR = false`. Çalıştırılan program `r\w` çalışma klasörünü okuyabilir, hiçbir klasöre yazamaz.
- Gerekçe: Windows'ta yönetici yetkisi ve sistem geneli ayar gerektirmeyen, belgelenmiş bir kesin disk kotası bulunmadı. NTFS disk kotası birim genelidir ve yönetici ister. İş nesnesinin G/Ç sınırları (JOBOBJECT_LIMIT_VIOLATION_INFORMATION, IoReadBytesLimit / IoWriteBytesLimit) yalnız bildirim üretir, yazmayı durdurmaz. Sabit boyutlu sanal disk (VHD) bağlamak yönetici ister.
- Ölçüm (cpplab-sinama guvenlik --yalniz-loopback): 64 MiB yazma denemesinde dosya açılamadı, yazma sayacı ve klasör tepesi 0,0 MiB. Çalışma klasörüne yazma Windows hata 5 ile reddedildi; aynı klasördeki hazır dosya okundu. Toplam 23/25; kalan ikisi aşağıda.
- Etki: 27 kütüphane örneği ve 3 sabit örnek dosya yazmıyor; 27/27 ve 12/12 sınama geçti. Dosya işlemleri dersi (cpp.c15-dosya-islemleri) için ileride yazılabilir alan gerekirse kesin kota ayrıca tasarlanmalıdır.

## 2. Açık maddelerin durumu

| Madde | Durum | Kanıt veya gerekçe |
|---|---|---|
| Çalıştırma aşaması disk sınırı | Kapandı (yazma izni yok) | disk_gozetimi: Bitti, 0,0 MiB |
| Derleme aşaması disk sınırı | Açık, gözetimli | Derleyici `.o` ve `.exe` yazmak zorunda. Gözetim aşımda süreci durdurur ama kesin kota değildir. Şu an yalnız güvenilir sabit kaynaklar derleniyor. |
| Global\ altında nesne oluşturma | Açık | global_nesne_olusturma: LPAC sürecinde `Global\` mutex oluşturuldu. Başka uygulamanın tekil örnek adını işgal etme riski. Belgelenmiş, kullanıcı modunda ve sistem geneli ayar gerektirmeyen bir engel bulunamadı; `\BaseNamedObjects` izinlerini değiştirmek sistem geneli değişikliktir ve yapılmadı. |
| Yerel ağ arayüzü (loopback dışı) | Bu oturumda sınanmadı | Sınama bilerek `--yalniz-loopback` ile koşuldu; dış bağlantı kurulmadı. Loopback reddedildi. |
| Profil klasörü izinleri | Sınanan yol kapalı | profil_klasoru_dogrudan: hata 5 |
| İşçi kapanış temizliği | Geçti | isci_kapanisi ve sizinti: 40 koşu, tanıtıcı 209 → 209, kalıntı 0 |
| Paket kilidi maliyeti | Ölçüm 0062 raporunda | — |

## 3. Çözülemeyen maddeler için seçenekler

Ölçütler: çevrimdışı çalışma, Windows 10/11 Home desteği (K01), disk ve bellek, açılış süresi, yönetici gereksinimi, C++20 desteği, başka dillere genişleme.

| Seçenek | Global\ ve disk | Windows ve yönetici | C++20 | Maliyet | Değerlendirme |
|---|---|---|---|---|---|
| A. Mevcut LPAC + iş nesnesi, çalıştırmada yazma yok | Çalıştırma diski kapalı; Global\ açık; derleme diski gözetimli | Home dahil, yönetici yok | Tam (Clang 23) | Ölçülmüş, düşük | Sabit örnekler için yeterli. Serbest kod için Global\ riski kalır. |
| B. A + derleme çıktısını boru ile almak (`-o -`) | Derleme diski kapanabilir | Değişmez | Tam | Düşük | Varsayım: Clang nesne dosyasını stdout'a yazabilir; bağlayıcının (lld) stdout çıkışı doğrulanmadı. Önce sentetik deneme gerekir. |
| C. WebAssembly (wasm32-wasi + gömülü çalışma zamanı) | Program işletim sistemi nesnesi göremez; dosya sistemi yalnız açıkça verilen sanal alan; bellek doğrusal bellekle, CPU yakıt sayacıyla sınırlı | Home dahil, yönetici yok | Büyük ölçüde (libc++); iş parçacığı ve bazı istisna senaryoları sınırlı | Paket büyür (WASI SDK ve çalışma zamanı); derleme yine Clang | Global\ ve disk sorununu yapı gereği çözen en güçlü aday. Çıktı Windows EXE olmaz; derleyici iletileri aynı kalır. Prototip ve K24 ölçümü gerekir. |
| D. Belgelenmemiş BNO yalıtımı veya düşük düzey lowbox token | Global\ kapanabilir | Sürüme bağlı | Tam | Düşük | Belgelenmemiş arayüz; bu oturumun "belgelenmiş Windows mekanizması" koşulunu karşılamaz. Önerilmez. |
| E. Ayrı yerel kullanıcı hesabı | Global\ ve kota yönetilebilir | Yönetici ister | Tam | Kurulum karmaşık | Kurulumda yönetici gerektirir; dışarıda bırakıldı. |
| F. Windows Sandbox veya Hyper-V | Tam yalıtım | Home'da yok, özellik etkinleştirme ister | Tam | Yüksek | K01 ile çelişir; dışarıda. |
| G. C++ yorumlayıcısı (ör. Cling) | İşletim sistemi erişimi yorumlayıcıya bağlı | Home dahil | Eksik | Orta | C++20 kapsamı yetersiz; eğitim doğruluğu riski. |

## 4. Öneri ve sonraki adım

1. Sabit örnekler için A yeterlidir ve bu oturumda sıkılaştırıldı.
2. Serbest kod açılışından önce C seçeneği için ayrı ve küçük bir prototip önerilir: aynı 30 örneği wasm32-wasi hedefine derleyip çıktı, süre, paket boyutu ve K24 etkisini ölçmek. Bu karar kullanıcıya aittir; bu oturumda yeni bağımlılık eklenmedi.
3. B, A'nın derleme aşaması için ucuz bir iyileştirmedir; sentetik denemeyle doğrulanmadan uygulanmamalıdır.
