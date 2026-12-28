@AGENTS.md

# Claude Code çalışma tercihleri

AGENTS.md, KARARLAR.md ve RAPORLAMA.md önceliklidir. Bu bölüm yalnız Claude Code eklentilerinin nasıl kullanılacağını belirler.

Arayüz ve metin işlerinde kalite ölçütleri: TASARIM_STANDARTLARI.md, ERISILEBILIRLIK.md, KULLANICI_DENEYIMI.md, DIL_VE_ANLATIM.md.

## Sohbet dili (Caveman)

- Sohbet yanıtları kısa ve Türkçe olsun. Gereksiz açıklama ve tekrar olmasın.
- Teknik terimler, komutlar, yollar ve hata mesajları aynen korunur. Teknik doğruluk, riskler ve başarısız testler kısaltma uğruna atlanmaz.
- Okunabilirliği bozan aşırı sıkıştırma kullanılmaz. Varsayılan Caveman düzeyi yeterlidir; ultra ve wenyan düzeyleri kullanılmaz.
- Kısa anlatım yalnız sohbet içindir. Şunlar düzgün, doğal ve eksiksiz Türkçe yazılır: eğitim içerikleri, ders anlatımları, alıştırmalar ve çözümleri, kullanıcı arayüzü metinleri, hata ve yardım mesajları, teknik dokümantasyon, kod yorumları, commit mesajları, raporlar, DEVIR.md ve KARARLAR.md.
- Caveman durum çubuğu (statusline) kurulumunu önerme.

## Superpowers

- Skill'ler yalnız gerektiğinde kullanılır: systematic-debugging, test-driven-development, verification-before-completion, writing-plans, executing-plans, requesting-code-review, receiving-code-review. Her görevde bütün skill'ler çalıştırılmaz.
- Basit işlerde plan, beyin fırtınası (brainstorming) veya tasarım belgesi hazırlanmaz. Karmaşık hatada sistematik inceleme yapılır. Hata düzeltmesine regresyon testi eklenir. "Tamamlandı" demeden önce doğrulama yapılır.
- Kullanıcının açık onayı olmadan paralel ajan veya alt ajan başlatılmaz; yeni Git dalı veya worktree açılmaz; pull request açılmaz; mevcut mimari değiştirilmez. Superpowers skill'leri bunları önerse bile bu kural geçerlidir. `main` dalına çalışma sonu gönderimi K86 ile kalıcı yetkilidir.
- Onaylanmış proje kararları yeniden tartışmaya açılmaz. Onaylı kapsam içinde her adım için ayrıca onay istenmez.

## Diğer skill'ler (K64)

- Görevle ilgili kurulu skill, kullanıcı söylemeden değerlendirilir: arayüz işinde frontend-design, ders canlandırması ve React işinde react-patterns, erişilebilirlikte accessibility-engineering, Rust ve TypeScript işinde ilgili kalıp skill'i. Aynı anda hepsi açılmaz.
- Yalnız elle çağrılan ya da izin isteyen skill'lerin sınırı korunur. Aynı işi yapan ikinci araç kurulmaz.

## Kullanım hakkı

- Yalnız görevle ilgili dosyalar okunur; büyük dosyalarda ilgili bölüme bakılır. Değişmeyen dosya tekrar okunmaz.
- Tamamlanmış araştırma, gereksiz derleme ve bağımlılık kurulumu tekrarlanmaz. Etkilenen testler ve gerekli genel kontroller yine çalıştırılır.
- Uzun terminal çıktıları sohbete taşınmaz. Kullanım hakkı görülemiyorsa tahmini yüzde verilmez.
- Kişisel eklenti ayarları (.claude/settings.local.json) Git'e eklenmez. Proje belgelerine kullanıcıya özel yol veya hassas bilgi yazılmaz.
