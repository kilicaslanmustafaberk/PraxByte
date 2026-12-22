# PraxByte | Tasarım paketi v0.6

15 Aralık 2026 · Windows öncelikli, yerel eğitim uygulaması · Planlama aşaması

## İki araçla çalışmak

1. ZIP'i bir kez çıkar. İçinde AGENTS.md bulunan PraxByte klasörünü hem yerel Codex hem Claude Code için proje kökü olarak kullan. Arşivi her geçişte yeniden açma. Daha önce çalıştığın klasörün üzerine yeni paketi doğrudan çıkarma.
2. Bir defada yalnız bir araç dosya değiştirsin. Araç değiştirirken çalışan düzenleme, kurulum veya derleme işleminin bittiğini kontrol et. Git kullanıyorsan aynı çalışma klasöründe ve dalda kal.
3. Yeni araç DEVIR.md üzerinden devam eder. Bu kısa kayıtta yapılan iş, test sonucu ve sonraki adım bulunur. Eski sohbete döndüğünde de araç diskteki son durumu kontrol eder. İlk denemede gördüğü aktif işi ve sıradaki adımı bu dosyayla karşılaştır.
4. Kota aniden dolarsa son yazılan değişiklik kayda geçmemiş olabilir. REHBER.md içindeki kesinti yolunu kullan. Bellekte kalmış ve diske yazılmamış bir adım kurtarılamayabilir.

## Ne değişti?

Codex için AGENTS.md ortak kuralları taşır. Claude Code aynı dosyayı CLAUDE.md üzerinden içe aktarır. DEVIR.md gerektiğinde yeniden okunur. Ek skill, eklenti, GitHub, sürekli çalışan servis veya ikinci bir hafıza veritabanı gerekmiyor. Her iki aracın kendi oturum ve kullanım koşulları ayrı kalır. Geçişi kullanıcı yapar.

Müfredat v0.4, 17 ekran taslağı ve marka dosyaları korundu. REHBER.md hangi işte hangi kaynağın gerekli olduğunu gösterir. BAGIMLILIKLAR.md geliştirme başladığında eksik araçları yönetir. Bu paket uygulama, otomatik kurucu veya başlangıç promptu içermez.

## Sınırlar

Akış yerel ve paylaşılan tek disk kopyası varsayar. Ayrı bulut oturumları, klonlar veya Git çalışma ağaçları kaydedilmemiş değişiklikleri kendiliğinden paylaşmaz. Erişim izinleri veya kişisel ayarlar talimatların yüklenmesini etkileyebilir. Her iki araçta da proje kökünün ve ortak kuralların görüldüğünü ilk kullanımda doğrula.

DEVIR.md ekip içi çalışma kaydıdır. Kişisel bilgi ekleme. Herkese açık dağıtımdan önce kaydı temiz bir başlangıç durumuna getir ve özel dosyaları dışarıda tut. Aktif kopyadaki ilerlemeyi kaybetme.

## Resmî belgeler

- [Codex proje talimatları](https://developers.openai.com/codex/guides/agents-md/) ve [Codex skills](https://developers.openai.com/codex/skills/)
- [Claude Code proje belleği ve dosya içe aktarma](https://code.claude.com/docs/en/memory) ve [Claude Code skills](https://code.claude.com/docs/en/skills)

## Geliştirme ortamını temiz klondan hazırlama

Araç sürümleri ve kurulum kuralları BAGIMLILIKLAR.md içindedir. Aşağıdaki komutlar PowerShell'de, belirtilen klasörde çalıştırılır. Yönetici yetkisi ve PATH değişikliği gerekmez. İlk iki adım bir kez ağ bağlantısı ister. Sonrası çevrimdışı çalışır.

1. **MartyPC hazırlığı ve yamalar** (`crates\lab8086` klasöründe):
   `powershell -NoProfile -ExecutionPolicy Bypass -File yama\hazirla.ps1`
   - MartyPC'nin sabit commit'ini `ext\martypc` içine alır.
   - `yama\*.patch` dosyalarını sırayla uygular.
   - Yeniden çalıştırılırsa kopyayı silip baştan kurar.
2. **NASM hazırlığı ve bütünlük doğrulaması** (aynı klasörde):
   `powershell -NoProfile -ExecutionPolicy Bypass -File nasm\hazirla-nasm.ps1`
   - NASM 3.02 Windows x64 arşivini resmî siteden `ext\nasm` içine indirir.
   - Arşivin ve `nasm.exe` dosyasının SHA-256 özetlerini sabit değerlerle karşılaştırır. Özet uyuşmazsa durur.
3. **Ön yüz paketleri** (`apps\desktop` klasöründe): `npm ci`
4. **Derleme** (`apps\desktop` klasöründe): `npm run desktop:build`
   - Derleme betiği, paketlenecek `nasm.exe` dosyasının özetini yeniden denetler. Dosya eksik ya da farklıysa derleme durur.
   - Çıktı `src-tauri\target\release\praxbyte.exe` ve yanındaki `nasm\` klasörüdür. Klasörde `nasm.exe`, `LICENSE.txt` ve `BENIOKU.txt` bulunur.
   - Uygulama bu ikisi birlikte taşındığında çalışır. Başka bir klasöre kopyalamak yeterlidir.
5. **Sınamalar:**
   - Rust (`apps\desktop\src-tauri` klasöründe): `cargo test`
   - Laboratuvar hata senaryolarıyla birlikte (aynı klasörde): `cargo test --features lab-hata-enjeksiyonu`. Bu özellik yalnız sınama içindir. Release derlemesinde açılırsa derleme hata verir.
   - Ön yüz (`apps\desktop` klasöründe): `npm test`
   - Araştırma prototipi (`research\cpu-fizibilite\marty-prototip` klasöründe): `cargo test --release`
   - Masaüstü laboratuvar kabulü (proje kökünde):
     `node tools/acceptance/lab-masaustu.mjs <exe> <geçici klasör>`
   - Taşınabilirlik kabulü (proje kökünde):
     `node tools/acceptance/lab-tasinabilirlik.mjs <release klasörü> <geçici klasör>`

`ext\` klasörleri ve NASM ikilisi Git'e eklenmez. Uygulama NASM'i yalnız kendi klasöründeki `nasm\nasm.exe` dosyasından, sabit özetle doğrulayarak kullanır. Sistem PATH'indeki NASM kullanılmaz. Release derlemesi `PRAXBYTE_NASM` ortam değişkenini okumaz. Bu değişken yalnız debug derlemelerinde ve araştırma prototipinde geçerlidir.

## Görev bittiğinde

Codex ve Claude Code aynı rapor düzenini kullanır. İlk raporla birlikte Raporlar/ klasörü oluşur. Araç, sohbet sonunda dosya adını söyler. Birlikte değerlendirmek için o dosyayı bu sohbete ekleyebilirsin. Dosya yazılamadıysa sohbet raporunu kopyalayabilirsin. Raporlar otomatik gönderilmez.

Bir görev çok sayıda küçük işlem içerebilir. Bunlar tek görev raporunda toplanır. Limit aniden dolarsa son rapor oluşmamış olabilir. Devralan araç önce mevcut durumu doğrular. Ayrıntılar RAPORLAMA.md içinde.

Bu sürüm önceki tasarım paketinin tamamını içerir. Üzerinde çalışılmış bir kopyaya geçiyorsan AGENTS.md ve BASLA.md değişikliklerini birleştir, RAPORLAMA.md dosyasını ekle. Kendi DEVIR.md kaydının üzerine arşivdeki başlangıç kaydını yazma.
