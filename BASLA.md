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

## Görev bittiğinde

Codex ve Claude Code aynı rapor düzenini kullanır. İlk raporla birlikte Raporlar/ klasörü oluşur. Araç, sohbet sonunda dosya adını söyler. Birlikte değerlendirmek için o dosyayı bu sohbete ekleyebilirsin. Dosya yazılamadıysa sohbet raporunu kopyalayabilirsin. Raporlar otomatik gönderilmez.

Bir görev çok sayıda küçük işlem içerebilir. Bunlar tek görev raporunda toplanır. Limit aniden dolarsa son rapor oluşmamış olabilir. Devralan araç önce mevcut durumu doğrular. Ayrıntılar RAPORLAMA.md içinde.

Bu sürüm önceki tasarım paketinin tamamını içerir. Üzerinde çalışılmış bir kopyaya geçiyorsan AGENTS.md ve BASLA.md değişikliklerini birleştir, RAPORLAMA.md dosyasını ekle. Kendi DEVIR.md kaydının üzerine arşivdeki başlangıç kaydını yazma.
