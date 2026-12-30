# Uygulama içinden güncelleme

28.12.2026 · 0132. Tasarım önerisi ve sahte verilerle sınanan prototip. **Gerçek güncelleme hizmeti yok, özellik kapalı.** Ayarlar → Güncellemeler bunu açıkça söyler.

## Önerilen yol

Tauri'nin resmî güncelleme eklentisi (`tauri-plugin-updater`) ve GitHub Releases. Eklenti yeni bir bağımlılıktır; henüz eklenmedi.

1. Yayın işi, sürüm etiketi gelince temiz makinede derler ve sınar.
2. Paketi güncelleme anahtarıyla imzalar; `-setup.exe`, `.sig` ve `latest.json` dosyalarını **taslak** yayına koyar.
3. Proje sahibi taslağı indirip dener ve kendisi yayımlar.
4. Uygulama yalnız öğrenci isterse ya da izin verdiyse `latest.json` dosyasını okur.
5. Yeni sürüm varsa numara, tarih, boyut ve notlar gösterilir. İndirme ve kurma ayrı düğmelerdir.
6. İndirilen dosyanın imzası uygulamaya gömülü açık anahtarla doğrulanır.
7. Kurmadan önce bekleyen kayıtlar biter ve yedek alınır. Biri tamamlanmazsa kurulum başlamaz.

## İki ayrı imza

| İmza | Ne işe yarar? | Durum |
|---|---|---|
| Tauri güncelleme imzası | Uygulama, dosyanın proje sahibinden geldiğini anlar | Zorunlu ve ücretsizdir. Anahtar üretilmedi |
| Windows kod imzası | Windows yayıncı adını gösterir, SmartScreen uyarısını azaltabilir | İsteğe bağlıdır, genellikle ücretlidir. Karar verilmedi |

Biri diğerinin yerine geçmez. Güncelleme anahtarı kaybolursa kurulu uygulamalar yeni sürüm alamaz; çalınırsa başkası sahte güncelleme imzalayabilir. Bu yüzden özel anahtarı proje sahibi üretir, parolayla korur ve çevrimdışı yedekler. Depoya, sohbete ya da rapora yazılmaz. Yayın işine verilecekse yalnız korunan ortam (environment) gizli değeri olarak ve elle onayla kullanılır; çekme isteklerinden gelen iş bu değere ulaşamaz.

## Hata durumları

| Durum | Sonuç | Prototip testi |
|---|---|---|
| Yayın aynı ya da eski | Güncel sayılır, eskiye düşürme önerilmez | Var |
| Bilgi dosyası bozuk ya da başka adres gösteriyor | İndirme başlamaz | Var |
| İnternet yok, indirme kesildi, vazgeçildi | Çalışan sürüm değişmez | Var |
| Diskte yer az | İndirme başlamaz | Var |
| İmza yanlış ya da doğrulama yapılamadı | Dosya kurulmaz | Var |
| Kayıt sürüyor ya da yedek alınamadı | Kurulum başlamaz | Var |
| "Kapanırken kur" seçildi, sonra vazgeçildi | Kurulmaz; planlanan güncelleme en çok bir kez denenir | Var |
| Kurulum yarıda kesildi, elektrik gitti | NSIS davranışı ölçülmeli | Yok |
| Yeni sürüm açılmıyor | Önceki kurulum dosyası elle kurulur; veri yedekten döner | Yok |

Prototip `apps/desktop/src/guncelleme/akis.ts`, testi `tests/unit/guncelleme.test.mjs` dosyasındadır. Test, yalnız bellekte duran geçici bir ed25519 anahtarı kullanır. Tauri minisign biçimini kullandığından bu test gerçek eklentinin doğrulamasını kanıtlamaz.

## 0137: tercih, geçmiş ve yarım kalan kurulum

`apps/desktop/src/guncelleme/takip.ts` prototipe şu kuralları ekler. Hâlâ hiçbir ekrana ve ağa bağlı değildir.

- **Elle ya da otomatik denetim.** Varsayılan elledir. Otomatik denetim günde en çok bir kez yapılır.
- **Kararlı ya da beta kanalı.** Kararlı kanal, `1.1.0-beta.1` gibi ekli deneme sürümlerini önermez. Kanallar için ayrı bilgi dosyası (`latest.json`) gerekir; adresleri yayın kararıyla belirlenecek.
- **Çevrimdışı sessizlik.** Otomatik denetim başarısız olursa öğrenciye bir şey gösterilmez. Elle denetim nedeni söyler.
- **Geçmiş.** Son 20 kurulumun sürümü, zamanı ve sonucu tutulur.
- **Yarım kalan kurulum.** Kurulumdan hemen önce beklenen sürüm yazılır. Uygulama eski sürümle açılırsa kurulum başarısız sayılır ve kendiliğinden yinelenmez.
- **Derleyici paketi ayrıdır.** Dosya adı `PraxByte_<sürüm>_x64-setup.exe` ile tam eşleşmezse bilgi reddedilir. C ve C++ paketi uygulama güncellemesi sanılmaz.
- **Bozuk kayıt.** Okunamayan tercih varsayılana döner; uygulamanın açılışını engellemez.

Testi `tests/unit/guncelleme-takip.test.mjs` dosyasındadır. NSIS kurulumunun gerçekten yarıda kesilmesi hâlâ ölçülmedi.

## 0133 denetimi: kodda ne eksik?

| Eksik | Bugün | Gereken |
|---|---|---|
| Güncelleme eklentisi | `Cargo.toml` ve izin listesinde yok | Eklenti, sabit adres, yalnız denetle ve kur izinleri |
| Güncelleme imzası | `createUpdaterArtifacts` kapalı; paket denetimi açılmasını da engelliyor | Anahtar kararıyla birlikte ikisi aynı anda değişir |
| Yayın işi | Depoda `.github/workflows` yok | Temiz makinede derleme, sınama ve taslak yayın |
| Arayüz | Ayarlar yalnız "açık değil" der; `akis.ts` hiçbir ekrana bağlı değil | Bul, indir, vazgeç, kur ve hata ekranları |
| Eski sürüme dönüş | Yeni sürüm profil şemasını ilerletirse eski sürüm veriyi açmaz ve dosyayı değiştirmez | Güncellemeden önce tam yedek ve geri dönüş yönergesi; sürüm notunda şema değişikliği uyarısı |
| Ayrı paketler | C ve C++ araç paketi uygulamadan bağımsız sürümlenir | Yeni uygulama eski paketi reddederse öğrenciye söylenmeli ([bileşen yöneticisi](BILESEN_YONETICISI.md)) |

Yerel kurulum dosyasıyla yükseltme (0.9.9-gelistirme6'nın üstüne yenisini kurmak) ayrı bir denemedir ve G04'e bağlıdır. İkisi de henüz yapılmadı.

## Açmadan önce

1. Lisans ve ilk yayın kararı.
2. Kurulum paketinin (0132'de üretildi, henüz kurulmadı) temiz bilgisayarda kurulması, yükseltilmesi ve kaldırılması.
3. Eklentinin eklenmesi, yalnız gereken komutlara izin verilmesi ve gerçek bilgi alma, indirme ve kurma bağlantılarının yazılması.
4. Anahtarın proje sahibince üretilmesi.
5. Ayrı bir deneme deposunda eski sürümden yeni sürüme gerçek geçiş.
6. Yukarıdaki iki "Yok" satırının ölçülmesi.
