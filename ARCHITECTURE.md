# Teknik adaylar ve sınırlar

Windows 10 ve 11 Home ve Pro hedeflenir. İlk uyumluluk hedefi Windows 10 22H2 x64. Platforma özel çağrıları ayrı tutarak ileride Linux ve macOS desteğine alan aç. İlk prototip için Tauri 2, Rust, React, TypeScript, SQLite ve npm seçildi. Ölçümler bu seçimleri değiştirebilir. Monaco Editor ve CodeMirror 6 birlikte desteklenir, varsayılan CodeMirror 6 (K15). Durumlar KARARLAR.md içinde.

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

## Masaüstü kabuğu · Aşama 0.6B.1

- Pencere yönetimi Rust tarafındadır (`src-tauri/src/window.rs`, `placement.rs`). Pencere gizli açılır, ayardaki açılış modu ve monitör uygulanır, sonra gösterilir. Seçilen monitör yoksa fare imlecinin ekranı, o da yoksa ana ekran kullanılır. Taşınma, boyut ve ölçek değişiminde ulaşılamayan pencere etkin ekrana geri yerleştirilir. Sistem ekran ayarları değiştirilmez.
- Kapatma akışı: Rust kapatma isteğini durdurur ve arayüze olay gönderir; arayüz çıkış panelini açar ve isteği aldığını bildirir. Çıkış onaylanınca uygulama kapanır. Arayüz yanıt vermezse kapanma engellenmez.
- Ayarlar (`src/app/settings.ts`, `settingsStore.ts`) tek kaynaktan okunur, 400 ms gecikmeyle Rust'a yazılır. "Kaydedildi" yalnız Rust yazımı onaylayınca gösterilir. Aynı oturumdaki belge geçişleri için bir kopya sessionStorage'da tutulur.
- İki editör ortak `CodeEditor` sözleşmesini ve ortak görünüm ayarlarını kullanır. Editör değişiminde kod, imleç, seçim ve kaydırma sessionStorage ile taşınır; geri alma geçmişi taşınamaz.
- Monaco'nun JavaScript/TypeScript işçisi 0.58'de boşta kendiliğinden durmaz; yalnız ayar değişimi veya kapatmada durur. Bu yüzden TS dil hizmeti yalnız JavaScript ve Serbest tamamlama seçiliyken yüklenir; sonradan açılması editörün yeniden açılmasını gerektirir. Monaco'nun genel editör işçisi 5 dakika boşta kalınca durur.
- Satır açıklamaları (`src/explain/`) editörden bağımsızdır ve satır numarasına değil satırın içeriğine göre üretilir; kod değişince açıklama değişir veya kaybolur. Önce/sonra değerleri yalnız doğrulanmış 8086 örneği bire bir eşleşince gösterilir. Kod çalıştırılmaz, emülatör yoktur.

## Yerel veri saklama · Aşama 0.6C.1

- Kod: `apps/desktop/src-tauri/src/storage/` (`db.rs` bağlantı ve şema adımları, `registry.rs` kayıt ve profil dosyası, `tests.rs`). Henüz Tauri komutlarına ve arayüze bağlı değil; 0.6C.2'de bağlanacak.
- Kök: uygulama veri klasörü altında `veri/`; `PRAXBYTE_VERI_KLASORU` ile değiştirilebilir (testler sistem geçici klasörünü kullanır). Kaynak, Git deposu ve derleme klasörü kullanılmaz; `*.sqlite` ve `*.db` zaten `.gitignore` içinde.
- `profiller.sqlite`, tablo `profiles`: `id` (32 onaltılık, rastgele), `display_name` (1–40 karakter), `created_at`, `last_used_at` (UTC ISO 8601), `schema_version`, `protection` (şimdilik yalnız `none`).
- `<id>/profil.sqlite`, tablo `profile_meta`: tek satırda dosyanın sahibi olan profil kimliği ve oluşturulma tarihi. Açılışta kimlik eşleşmezse dosya açılmaz.
- Ayarlar, ilerleme, taslak, not, soru geçmişi ve işaretler için tablo henüz yok; her biri yeni şema adımıyla eklenecek. Yedekler profil klasörü başına alınabilir.
- Şema sürümü `PRAGMA user_version`. Adımlar 1'den başlar, her biri kendi işleminde uygulanır; yayımlanmış adım değiştirilmez. Bilinenden yeni sürümlü dosya okunmaz, yazılmaz.
- SQL eğitim ortamının veritabanları (K19) bu klasör ve dosyalardan ayrı tutulacak.

## Profil arayüzü · Aşama 0.6C.2

- Şema 2: kayıtta `profiles.avatar` (0–15, arayüzde 10 SVG) ve `registry_settings.auto_open` (profiles(id) yabancı anahtarı); profil dosyasında `profile_settings` (JSON, en çok 32 KiB, `json_valid` denetimi) ve kayıt kurtarma için `profile_meta.display_name/avatar` kopyası. v1 dosyalar veri kaybı olmadan yükseltilir (test edildi).
- Aktif profil Rust'ta (`storage/session.rs`, `Profiles`): aynı anda tek profil dosyası açık; yeni profil açılmadan önce eskisi kapanır. Kayıt ilk komutta açılır.
- Komutlar: `profile_list`, `profile_create`, `profile_open`, `profile_active`, `profile_close`, `profile_settings_save`, `profile_auto_open_set`. Girdi: ad (en çok 400 bayt, sonra 1–40 karakter), avatar sayısı, 32 onaltılık kimlik, ayar belgesi (ayar dosyasıyla aynı izinli anahtarlar; `window` çıkarılır).
- Ön yüz: `src/profile/` (api, store, names, avatars, ProfileScreens). Profil yoksa oluşturma, varsa seçim ekranı; liste okunamazsa ayrı uyarı ve "Profilsiz devam et". Profil değişiminde kaydedilmemiş kod için onay; eski profilin oturum içerikleri (`praxbyte.*` oturum anahtarları) silinir.
