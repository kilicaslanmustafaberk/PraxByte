# Teknik adaylar ve sınırlar

Windows 10 ve 11 Home ve Pro hedeflenir. İlk uyumluluk hedefi Windows 10 22H2 x64. Platforma özel çağrıları ayrı tutarak ileride Linux ve macOS desteğine alan aç. İlk prototip için Tauri 2, Rust, React, TypeScript, SQLite ve npm seçildi. Ölçümler bu seçimleri değiştirebilir. Monaco Editor ve CodeMirror 6 arasında ölçüm öncesi seçim yok. Durumlar KARARLAR.md içinde.

| Katman | Görev | Sınır |
|---|---|---|
| Arayüz | Paneller, içerik, notlar, editör | Öğrenci kodunun ana uygulama yetkilerine erişimi yok |
| İçerik | Sürümlü ders kimliği, örnek, ipucu, kaynak, değerlendirme | Uygulama sürümüyle birlikte güncellenir |
| Profil | Yerel ilerleme, ayarlar, proje kayıtları | Eğitim veritabanlarından ayrı. Prototipte SQLite kullanılır. Korumalı profilde ayrıca şifreleme katmanı gerekir |
| Çalıştırma | Dile özgü derleme, test, durdurma, çıktı | Yalıtım ve kaynak sınırları uygulama arayüzünden ayrı doğrulanır |
| Öğretmen | İsteğe bağlı yerel model, seçili metin ve ilgili ders | İnternet ve model yokken temel ders akışı eksiksizdir |

SQL Server Express LocalDB ve MySQL Community ayrı deneme alanlarına adaydır. 8086 için donanım kurallarıyla karşılaştırılmış emülatör gerekir. Editörün adım geri özelliği kayıtlı durumları yeniden gösterebilir. Dış dünyadaki işlemleri geri aldığı iddia edilmemeli.

## Yedekler ve sürüm

Son üç geçerli yönetilen yedeği koru. Günlük, elle ve sürüm öncesi kopyaları profil başına tek listede saymak öneridir. Günlük değişiklik varsa bir otomatik kopya, ayrıca elle ve sürüm öncesinde kopya. Önce yeni dosyayı doğrula. Sonra en eski fazla kopyayı temizle. Başarısız yazmada mevcut üç kopyayı koru. Başka profil, bağımsız dışa aktarım veya ilgisiz dosya silinmez. Kurtarma için SECURITY belgesini uygula.

İnternet varsa haftada bir sürüm kontrolü, kuruluma kullanıcı karar verir. Uygulama kapalıyken arka plan hizmeti gerektirmeyen yaklaşımı tercih et. Bozuk paket ve başarısız geri yükleme mevcut çalışmayı bozmamalı.
