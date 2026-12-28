# Bileşen yöneticisi gereksinimleri

28.12.2026 · 0133. Ne gerektiğini ve bugün ne olduğunu yazar. **İlk aşama var (0134):** Ayarlar → Bileşenler bütün araçların durumunu, sürümünü, lisansını ve kurulum koşulunu tek listede gösterir (`apps/desktop/src/bilesen/`). Kurma, onarma ve kaldırma yalnız MySQL ve yapay zekâ için, kendi ekranlarında vardır. C ve C++ paketleri için indirme, onarma, kaldırma ve dosyadan kurma **yok**; aşağıdaki "Hedef" satırlarından yalnız birincisi karşılandı.

## Sorun

Kurulum dosyası temiz bir bilgisayarda uygulamayı kurar ama C, C++ ve Arduino kodunu çalıştıran araç paketini getirmez. Paket yalnız depodaki PowerShell betiğiyle ve yönetici onayıyla kurulabiliyor. Sıradan öğrenci bunu yapamaz. İlk herkese açık sürümden önce çözülmesi gereken en önemli eksik budur.

## Bugünkü durum

| Bileşen | Hangi özellik | Kurulumla gelir mi? | Uygulama içinden | Boyut |
|---|---|---|---|---|
| WebView2 | Bütün arayüz | Yoksa kurulum indirir | Gerekmez | Ölçülmedi |
| NASM | 8086 laboratuvarı | Evet | Gerekmez | Kurulumun içinde |
| Python, Git, SQLite, JavaScript, web | Kendi laboratuvarları | Evet | Gerekmez | Kurulumun içinde |
| WASI araç paketi | Kendi C, C++ ve Arduino kodu | **Hayır** | **Yok** | Kurulu 134 MB |
| LLVM-MinGW paketi | Hazır C++ örnekleri | **Hayır** | **Yok** | Kurulu 337 MB |
| MySQL motoru | MySQL sorguları | Hayır | İndirir, doğrular, kaldırır | İndirme 281 MB |
| Yapay zekâ motoru ve modeli | Yerel yardımcı | Hayır | İndirir, doğrular, kaldırır | Motor 31 MB; model seçime göre |
| SQL Server LocalDB | SQL Server sorguları | Hayır | Yok; Microsoft'un sitesinden kurulur | Ölçülmedi |
| Visual C++ Redistributable | WASI paketinin bazı araçları | Hayır | Yalnız yönerge | Ölçülmedi |

`praxbyte.exe` ve `nasm.exe` bu çalışma zamanına bağlı değildir; içe aktarma tabloları incelendi (0133). Temiz Windows'ta uygulama ve NASM ek çalışma zamanı olmadan çalıştı (0134).

## Hedef

1. **Tek yer.** Ayarlar'da her bileşen için ad, hangi derslerde işe yaradığı, kurulu mu, sürümü, diskte tuttuğu yer.
2. **Önce bilgi.** İndirmeden önce boyut, gereken boş yer, kaynak ve lisans görünür. Onaysız indirme başlamaz.
3. **Güvenli indirme.** Sabit adres, SHA-256 denetimi, yarım dosyadan sürdürme, vazgeçme. Doğrulanmayan dosya açılmaz. MySQL akışı bunu zaten yapıyor ve örnek alınır.
4. **Yarım kurulum olmaz.** Geçici klasöre açılır, doğrulanır, sonra yeniden adlandırılır. Hata olursa eski sürüm kalır.
5. **Kaldırma ve onarma.** Yalnız bileşenin kendi klasörü silinir. Öğrenci dosyası, veri tabanı ve profil korunur; kullanıcıya tutulan yer söylenir.
6. **İnternetsiz çalışma.** İndirme yapılamıyorsa hangi özelliğin kapalı, hangisinin açık olduğu yazar. Önceden indirilmiş paket dosyasından kurulabilir.
7. **Kendi ekranında yönlendirme.** Eksik bileşen laboratuvarda görülünce doğrudan ilgili satıra götüren düğme çıkar.
8. **Erişilebilirlik.** İlerleme ekran okuyucuya bildirilir, her işlem klavyeyle yapılır.

## Karar gerektiren konular

| Konu | Seçenekler | Öneri |
|---|---|---|
| WASI paketinin kurulum yeri | Program Files (yönetici onayı) ya da kullanıcı klasörü (onaysız) | Bugünkü yalıtım, paketin öğrenci hesabınca değiştirilememesine dayanıyor. Kullanıcı klasörü SECURITY.md incelemesi ister. Önce Program Files ve tek onay |
| Paketin barındırılması | Proje yayını ya da resmî kaynaktan parça parça | Proje yayını; lisans bildirimleriyle birlikte. İlk yayın kararına bağlı |
| Kurulumun içine koymak | Evet ya da isteğe bağlı bileşen | İsteğe bağlı. Kurulum bugün 17,6 MB; paket onu birkaç kat büyütür |

## Kabul denemesi

Hiç geliştirme aracı olmayan bir Windows'ta: kur, internetsiz aç, C++ laboratuvarında eksikliği gör, internet açıkken paketi kur, programı çalıştır, indirmeyi yarıda kes ve sürdür, bozuk dosyayı reddettir, kaldır, profilin durduğunu doğrula. Sanal makine kararı bekleniyor.
