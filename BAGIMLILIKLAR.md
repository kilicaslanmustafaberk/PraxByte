# PraxByte | Windows geliştirme ortamı

Kullanıcı, geliştirme başladığında eksik ve gerekli yazılımların Codex veya Claude Code tarafından indirilip kurulmasına izin verdi. Güncel kapsamı KARARLAR.md ve DEVIR.md üzerinden kontrol et. Aday listesi toplu kurulum talebi değildir.

## Her iki aracın izleyeceği sıra

1. Yalnız aktif görev için gereken araçları belirle. Projenin sürüm ve kilit dosyalarına, mevcut kurulumlara, işlemci mimarisine ve sürümlere bak. Çalışan uyumlu bileşeni kullan. Aynı bileşeni iki araç için ayrı ayrı kurma.
2. Eksikse güvenilir yayıncının resmî kurulumunu veya doğrulanmış paket kaynağını seç. Tam paket kimliğini, uyumlu sürümü, destek durumunu, lisansı ve dağıtım koşullarını kontrol et. İmza ve sağlanan resmî dosya özetini doğrula. Doğrulama başarısızsa çalıştırma.
3. Uygun olduğunda proje veya kullanıcı kapsamına kur. Var olan ortamı bozma. Bağımsız DLL indirme sitelerini kullanma. Eksik DLL'in hangi ürüne ait olduğunu belirle ve resmî çalışma zamanı paketini veya ürünün onarım seçeneğini kullan. Sistem klasörlerine elle DLL kopyalama.
4. İndirmeden önce DEVIR.md içinde bileşeni ve işlemi belirt. Kurulumdan sonra sürümü ve en küçük çalışma denemesini kontrol et. Kesinti sonrasında önce kurucu sürecini ve gerçekleşen değişiklikleri denetle. Açık terminal yeni kurulum yolunu görmüyorsa yeni bir terminalde tekrar kontrol et.
5. Kalıcı proje sürümünü ve kaynağını aşağıdaki tabloya, makineye özel güncel sonucu devir kaydına yaz. Hassas bilgi, yerel kullanıcı adı veya erişim anahtarı ekleme. Sürüm kilit dosyalarını gerekçesiz yenileme.

## Yetki ve dağıtım

Ağ erişimi, sistem klasörleri veya yönetici işlemleri araç ya da Windows onayı gerektirebilir. Güvenlik ayarlarını devre dışı bırakma. Ek yetki gerekirse hangi bileşen için gerektiğini belirt. Ücretli işlem, harici hesap açma, mevcut yazılımı kaldırma, sistem genelinde riskli değişiklik veya bilgisayarı yeniden başlatma bu genel izne dahil değil.

Geliştiricinin derleme araçları ile öğrencinin çalıştırma bileşenlerini ayrı tut. Uygulamanın ilk kurulumunda seçilen eğitim paketlerinin çevrimdışı çalışmasını sınayarak doğrula. İsteğe bağlı yapay zekâ modelini ayrıca seçilmeden indirme. Geliştirme için indirme izni, kurucuları veya model dosyalarını GitHub'da yeniden dağıtma hakkı vermez.

## Geliştirme ortamı kaydı · 15 Aralık 2026

İlk prototip için Tauri 2, Rust, React, TypeScript, SQLite ve npm seçildi. Tauri, React, TypeScript, SQLite bağlantısı ve editör paketlerini iskelet aşamasında proje kapsamında değerlendir. Global kurulum yapma. Aşağıdaki sürümler bu makinede görülen sürümlerdir. Proje sürüm kilidi oluşturulmadı. Öğrenci derleyicileri ve SQL laboratuvarı ayrıca seçilecek.

| Bileşen | Amaç | Tam sürüm | Mimari | Resmî kaynak | Lisans | Kurulum | Doğrulama | Gereksinim |
|---|---|---|---|---|---|---|---|---|
| Git | Yerel sürüm kontrolü | 2.56.1.windows.1 | x64 | [Git for Windows](https://gitforwindows.org/) | GPL-2.0, ek araçlar ayrı | Mevcut | Sürüm ve depo sorgusu çalıştı | Geliştirici |
| Git Bash | İsteğe bağlı kabuk | 5.3.15(2)-release | x64 | [Git for Windows](https://gitforwindows.org/) | Bash GPL-3.0 veya sonrası | Mevcut | Profilsiz sürüm sorgusu geçti | Geliştirici |
| Node.js | Arayüz araçları | 26.14.0 | x64 | [Node.js](https://nodejs.org/en/about/previous-releases) | MIT ve bileşen bildirimleri | Mevcut | Sürüm ve mimari okundu | Geliştirici |
| npm | Proje paketleri | 11.21.3 | Node x64 altında JS | [npm](https://docs.npmjs.com/policies/npm-license/) | Artistic-2.0 | Mevcut | Sürüm ve yerel paket bilgisi okundu | Geliştirici |
| WebView2 Runtime | Windows görüntüleme | 158.0.4370.61 | x64 | [Microsoft](https://developer.microsoft.com/en-us/microsoft-edge/webview2/) | Microsoft WebView2 koşulları | Mevcut | Kayıt ve yürütülebilir dosya başlığı, pencere denenmedi | Geliştirici ve öğrenci |
| Python | İleride dil araçları | 3.13.17 | x64 | [Python](https://www.python.org/psf/license/) | PSF ve ek bildirimler | Mevcut | Yalıtılmış sürüm sorgusu geçti | Geliştiricide mevcut, öğrenci paketi ayrı |
| Visual Studio Build Tools 2022 | Derleme ortamı | 17.14.47 (17.14.38010.16) | Windows x64 | [Microsoft](https://learn.microsoft.com/en-us/visualstudio/releases/2022/release-history) | [Microsoft Build Tools koşulları](https://visualstudio.microsoft.com/license-terms/vs2022-ga-diagnosticbuildtools/) | Yeni, IDE yok | Kurucu 0, vswhere tam, yeniden başlatma yok | Geliştirici |
| MSVC v143 | C++ derleme | cl 19.44.35230, araç dizini 14.44.35207 | x64 ve x86 | [Microsoft](https://learn.microsoft.com/en-us/visualstudio/install/workload-component-id-vs-build-tools?view=vs-2022) | Microsoft Build Tools koşulları | Yeni | İki hedef derlendi ve çalıştı | Geliştirici |
| MSVC linker | Nesneleri bağlama | 14.44.35230.0 | x64 ve x86 | [Microsoft](https://learn.microsoft.com/en-us/visualstudio/install/workload-component-id-vs-build-tools?view=vs-2022) | Microsoft Build Tools koşulları | Yeni | İki hedef bağlandı | Geliştirici |
| Windows 11 SDK | Windows başlıkları ve kitaplıkları | 10.0.26100.0 (kurulum paketi 10.0.26100.18) | x64 ve x86 sınandı | [Microsoft](https://developer.microsoft.com/en-us/windows/downloads/windows-sdk/) | Microsoft Windows SDK koşulları | Yeni | windows.h ve GetSystemInfo iki hedefte geçti | Geliştirici |
| Rustup | Araç zinciri yönetimi | 1.29.3 (edbc831ce) | x86_64-pc-windows-msvc | [Rustup](https://rust-lang.github.io/rustup/installation/other.html) | MIT veya Apache-2.0 | Yeni, kullanıcı kapsamında | Sürüm, dosya özeti ve etkin zincir geçti | Geliştirici |
| Rust stable | Derleyici ve standart kitaplık | rustc 1.100.1 (20ddd0171) | x86_64-pc-windows-msvc | [Rust](https://blog.rust-lang.org/releases/) | MIT veya Apache-2.0 ve bileşen bildirimleri | Yeni, minimal | Yerel derleme, bağlama ve çalıştırma geçti | Geliştirici |
| Cargo | Derleme ve paket yönetimi | 1.100.1 (3acc79c0c) | x86_64-pc-windows-msvc | [Cargo](https://doc.rust-lang.org/cargo/) | MIT veya Apache-2.0 | Yeni | cargo run --offline geçti | Geliştirici |
| rustfmt | Biçim denetimi | 1.11.0-stable (20ddd01716) | x86_64-pc-windows-msvc | [Rustup](https://rust-lang.github.io/rustup/concepts/profiles.html) | MIT veya Apache-2.0 | Yeni | cargo fmt --check geçti | Geliştirici |
| Clippy | Statik kod denetimi | 0.1.100 (20ddd01716) | x86_64-pc-windows-msvc | [Clippy](https://doc.rust-lang.org/clippy/) | MIT veya Apache-2.0 | Yeni | cargo clippy --offline -- -D warnings geçti | Geliştirici |

### Kurulum kanıtı · 0003

- [Tauri ön koşulları](https://v2.tauri.app/start/prerequisites/) ve [Rust MSVC yolu](https://rust-lang.github.io/rustup/installation/windows-msvc.html) kontrol edildi. Microsoft.VisualStudio.2022.BuildTools için yalnız Microsoft.VisualStudio.Component.VC.CoreBuildTools, Microsoft.VisualStudio.Component.VC.Tools.x86.x64, Microsoft.VisualStudio.Component.Windows11SDK.26100 ve zorunlu bağımlılıklar seçildi. Tam IDE yok.
- Microsoft imzası geçerli. Kurucunun WinGet 17.14.47 SHA-256 özeti eşleşti. `de480153078779146cadda957cf99c535a54faf6ec23bd7bd8b419de8c55b929`
- Rustlang.Rustup 1.29.3 kurucusunda gömülü Authenticode imzası yok. [Rust sürüm özeti](https://static.rust-lang.org/rustup/archive/1.29.3/x86_64-pc-windows-msvc/rustup-init.exe.sha256) ile Microsoft imzalı WinGet kaynağındaki özet ve kurulan rustup.exe aynı. `38027d51d69a5d05493627a0634dbea52d6cd793c8f072d2373d3f4163eec7db`
- [Rust yayın anahtarı](https://static.rust-lang.org/rust-key.gpg.ascii) ile 27 Kasım 2026 tarihli stable bileşen listesinin GPG imzası ve SHA-256 değeri doğrulandı. Bu imza araç zinciri listesine aittir. Etkin zincir stable-x86_64-pc-windows-msvc. [Rust lisansları](https://rust-lang.org/policies/licenses/).
- Mevcut kabuk yeni PATH değerini almamışsa yeni terminal aç. MSVC kontrolünde Visual Studio geliştirici komut ortamını kullan. Araç kurulumunun başarılı olması ürünün dağıtım veya uyumluluk kanıtı değildir.


## Kurulum anında yeniden kontrol edilecek belgeler

- [Tauri geliştirme ön koşulları](https://v2.tauri.app/start/prerequisites/)
- [Microsoft Visual C++ çalışma zamanı paketleri](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist?view=msvc-170)
- [Codex izinleri](https://developers.openai.com/codex/agent-approvals-security/) ve [Claude Code izinleri](https://code.claude.com/docs/en/permissions)
