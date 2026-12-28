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

İlk prototip için Tauri 2, Rust, React, TypeScript, SQLite ve npm seçildi. Tauri, React ve TypeScript apps/desktop içinde kullanılıyor. SQLite ve editör paketleri 0.5 kapsamı dışında. Global kurulum yapma. Aşağıdaki sürümler bu makinede görülen sürümlerdir. Uygulama sürüm kilitleri aşağıdaki 0004 kaydındadır. Öğrenci derleyicileri ve SQL laboratuvarı ayrıca seçilecek.

| Bileşen | Amaç | Tam sürüm | Mimari | Resmî kaynak | Lisans | Kurulum | Doğrulama | Gereksinim |
|---|---|---|---|---|---|---|---|---|
| Git | Yerel sürüm kontrolü | 2.56.1.windows.1 | x64 | [Git for Windows](https://gitforwindows.org/) | GPL-2.0, ek araçlar ayrı | Mevcut | Sürüm ve depo sorgusu çalıştı | Geliştirici |
| Git Bash | İsteğe bağlı kabuk | 5.3.15(2)-release | x64 | [Git for Windows](https://gitforwindows.org/) | Bash GPL-3.0 veya sonrası | Mevcut | Profilsiz sürüm sorgusu geçti | Geliştirici |
| Node.js | Arayüz araçları | 26.14.0 | x64 | [Node.js](https://nodejs.org/en/about/previous-releases) | MIT ve bileşen bildirimleri | Mevcut | Sürüm ve mimari okundu | Geliştirici |
| npm | Proje paketleri | 11.21.3 | Node x64 altında JS | [npm](https://docs.npmjs.com/policies/npm-license/) | Artistic-2.0 | Mevcut | Sürüm ve yerel paket bilgisi okundu | Geliştirici |
| WebView2 Runtime | Windows görüntüleme | 158.0.4370.61 | x64 | [Microsoft](https://developer.microsoft.com/en-us/microsoft-edge/webview2/) | Microsoft WebView2 koşulları | Mevcut | Kayıt, yürütülebilir dosya ve 0.5 geliştirme penceresi doğrulandı | Geliştirici ve öğrenci |
| Python | Python derslerinin adım kaydı ve denetimi (yalnız geliştirme) | 3.13.17 | x64 | [Python](https://www.python.org/psf/license/) | PSF ve ek bildirimler | Mevcut | Yalıtılmış sürüm sorgusu geçti | Geliştiricide mevcut, öğrenci paketi ayrı |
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


## Masaüstü proje bağımlılıkları · 0004 · 15 Aralık 2026

`apps/desktop/package-lock.json` npm paketlerini ve `apps/desktop/src-tauri/Cargo.lock` Rust paketlerini sabitler. İki kilit de Git ile izlenir. Aşağıdaki doğrudan bağımlılıklar yalnız proje kapsamında kuruldu. Hedef Windows x64. Arayüz kitaplıkları WebView2 içinde çalışır, geliştirme araçları öğrenci kurulumu gerektirmez.

| Bileşen ve resmî kayıt | Tam sürüm | Lisans | Amaç ve sınama |
|---|---|---|---|
| [tauri](https://crates.io/crates/tauri/2.13.1) | 2.13.1 | Apache-2.0 veya MIT | Rust masaüstü çekirdeği, pencere ve komut çağrısı |
| [tauri-build](https://crates.io/crates/tauri-build/2.8.1) | 2.8.1 | Apache-2.0 veya MIT | Derleme sırasında uygulama komut izni üretimi |
| [@tauri-apps/cli](https://registry.npmjs.org/@tauri-apps/cli/2.13.1) | 2.13.1 | Apache-2.0 veya MIT | Yerel komut aracı, simgeler, geliştirme ve derleme |
| [@tauri-apps/api](https://registry.npmjs.org/@tauri-apps/api/2.13.0) | 2.13.0 | Apache-2.0 veya MIT | Uygulama sürümü ve sınırlı Rust çağrısı |
| [React](https://registry.npmjs.org/react/19.3.1) ve [React DOM](https://registry.npmjs.org/react-dom/19.3.1) | 19.3.1 | MIT | Ekran durumu ve yerel pencereye çizim |
| [@types/react](https://registry.npmjs.org/@types/react/19.3.4) ve [@types/react-dom](https://registry.npmjs.org/@types/react-dom/19.3.0) | 19.3.4 ve 19.3.0 | MIT | Geliştirmede tür tanımları |
| [TypeScript](https://registry.npmjs.org/typescript/7.0.2) | 7.0.2 | Apache-2.0 | Katı tür denetimi |
| [Vite](https://registry.npmjs.org/vite/8.4.4) | 8.4.4 | MIT | Yerel geliştirme sunucusu ve arayüz derlemesi |
| [Biome](https://registry.npmjs.org/@biomejs/biome/2.6.11) | 2.6.11 | MIT veya Apache-2.0 | Biçim ve statik arayüz denetimleri |

- [Tauri yayınları](https://v2.tauri.app/release/) ile çekirdek, komut aracı ve JS API aynı 2.13 serisinde. Vite için Node.js ^20.19.0 veya ≥22.12.0, Tauri CLI için ≥10 gerekiyor. Node 26.14.0 ve npm 11.21.3 ile proje yerel kuruldu, arayüz derlendi ve geliştirme penceresinde çağrı doğrulandı.
- Tauri ve tauri-build en az Rust 1.92 istiyor. Cargo.toml bu alt sınırı bildirir. Kurulu stable MSVC 1.100.1 ile sınandı. Aynı sürümü ikinci araç zinciri olarak indirmemek için rust-toolchain.toml ile tam sürüm sabitlenmedi. Başka makinede farklı stable çıkabileceğinden yeniden doğrula.
- Kurulum betikleri kapalı. npm audit, npm audit signatures ve [OSV](https://osv.dev/) crates.io kayıtlarıyla 15 Aralık 2026 kontrolü 0004 raporunda. Güvenlik verisi değişebilir. Yayımdan önce kilitleri, geçişli lisansları ve güvenlik duyurularını tekrar incele.

## Editör prototipi bağımlılıkları · 0006 · 16 Aralık 2026

Aşama 0.6B karşılaştırma prototipi için `apps/desktop` içinde tam sürümle (`--save-exact`) ve kurulum betikleri kapalı (`--ignore-scripts`) kuruldu. Sürümler npm kayıt defterindeki `latest` etiketiyle doğrulandı. İki editör de yerel paketten yüklenir; CDN, ağdan kod veya ağdan yazı tipi yoktur. Hangi editörün kalacağı karar verilene kadar ikisi de geçicidir (KARARLAR K15).

| Bileşen ve resmî kayıt | Tam sürüm | Lisans | Amaç ve sınama |
|---|---|---|---|
| [monaco-editor](https://registry.npmjs.org/monaco-editor/0.58.0) | 0.58.0 | MIT | Monaco uyarlaması; editor.worker ve yalnız JS seçilince TS işçisi yerel paketten yüklenir |
| [@codemirror/state](https://registry.npmjs.org/@codemirror/state/6.7.6), [view](https://registry.npmjs.org/@codemirror/view/6.44.3), [language](https://registry.npmjs.org/@codemirror/language/6.13.1) | 6.7.6, 6.44.3, 6.13.1 | MIT | CodeMirror 6 çekirdeği |
| [@codemirror/commands](https://registry.npmjs.org/@codemirror/commands/6.11.2), [search](https://registry.npmjs.org/@codemirror/search/6.7.3), [autocomplete](https://registry.npmjs.org/@codemirror/autocomplete/6.20.4), [lint](https://registry.npmjs.org/@codemirror/lint/6.9.8) | 6.11.2, 6.7.3, 6.20.4, 6.9.8 | MIT | Geri alma, bul/değiştir, sözcük önerisi, tanı işaretleri |
| [@codemirror/lang-cpp](https://registry.npmjs.org/@codemirror/lang-cpp/6.0.3), [lang-javascript](https://registry.npmjs.org/@codemirror/lang-javascript/6.2.5), [lang-python](https://registry.npmjs.org/@codemirror/lang-python/6.2.1), [lang-sql](https://registry.npmjs.org/@codemirror/lang-sql/6.10.0) | 6.0.3, 6.2.5, 6.2.1, 6.10.0 | MIT | Dil sözdizimi; ayrı parçalar halinde dil seçilince yüklenir |
| [@lezer/highlight](https://registry.npmjs.org/@lezer/highlight/1.2.5) | 1.2.5 | MIT | CodeMirror renk etiketleri, 8086 için özel etiketler |

- Geçişli paketler: @lezer/common 1.5.7, @lezer/lr 1.4.14, @lezer/cpp 1.1.6, @lezer/javascript 1.5.8, @lezer/python 1.1.22, @codemirror/streamparser 6.0.0, crelt 1.0.7, style-mod 4.1.5, w3c-keyname 2.2.8 (MIT); Monaco için marked 14.0.0 (MIT), dompurify 3.4.17 (MPL-2.0 veya Apache-2.0), @vscode/diff 0.0.2-145 (MIT).
- npm audit: dompurify ≤3.4.18 için SAFE_FOR_TEMPLATES atlatma uyarısı (1 yüksek, 1 orta) monaco-editor ≥0.54 üzerinden gelir. Monaco kendi gömülü DOMPurify kopyasını kullanır ve SAFE_FOR_TEMPLATES seçeneği kodda geçmez; bu kullanımda tetiklenmez. npm override gömülü kopyayı değiştirmez. Monaco seçilirse güncel sürüm izlenmeli. npm audit signatures: 19 paket doğrulanmış kanıtlı. Rust bağımlılıkları bu aşamada değişmedi.
- Testler yeni paket gerektirmez: birim testleri Node'un yerleşik `node:test` aracıyla, tarayıcı testleri yerel Vite sunucusu ve sistemdeki Microsoft Edge (başsız, geçici profil) ile çalışır.

## Aşama 0.6B.1 değişiklikleri · 0007 · 16 Aralık 2026

- Yeni npm paketi yok. `package.json` içine `overrides: { "monaco-editor": { "dompurify": "3.5.1" } }` eklendi; npm ağacındaki kopya 3.5.1'e çıktı (GHSA-hrxw-jjj6-2g2j). `npm audit`: 0 açık. `npm audit fix --force` kullanılmadı, sürüm zorlaması Monaco ile uyumsuz paket üretmedi (tarayıcı testleri geçti).
- Monaco'nun pakete gömülü kopyası (`esm/vs/base/browser/dompurify/dompurify.js`, 3.4.17) override'dan etkilenmez ve üretim paketinde yine bu kopya vardır. Monaco yalnız bu kopyayı kullanır; SAFE_FOR_TEMPLATES seçeneği Monaco kodunda geçmez, bu yüzden açık bu kullanımda tetiklenmez. Monaco'nun gömülü kopyayı güncelleyen sürümü izlenmeli.
- Rust: `serde` 1.0.230 (derive) ve `serde_json` 1.0.157 doğrudan bağımlılık yapıldı (ayar dosyası ve komut yanıtları). İkisi de Tauri ile zaten kilit dosyasındaydı; yeni indirme yok. Lisans MIT veya Apache-2.0.
- Kabul testleri (`tools/acceptance`) yeni paket gerektirmez: Windows PowerShell 5.1, .NET UI Automation ve System.Drawing kullanır.

## Aşama 0.6C.1 değişiklikleri · 0008 · 16 Aralık 2026

- Rust: `rusqlite` =0.44.0 (MIT, `default-features = false`, `bundled`). Gelenler: `libsqlite3-sys` 0.41.0 (MIT; gömülü SQLite 3.55.0, kamu malı), `fallible-iterator` 0.3.0, `fallible-streaming-iterator` 0.1.9, `vcpkg` 0.2.15 (derleme zamanı; MIT/Apache-2.0). crates.io üzerinden Cargo ile indirildi ve kilitlendi.
- SQLite mevcut MSVC derleyicisiyle kaynaktan derlenir; öğrenci bilgisayarında ayrı SQLite kurulumu veya DLL gerekmez. Yeni npm paketi yok.
- Alternatifler: `sqlx` (eşzamansız, makro ve sürücü katmanı bu iş için ağır), Diesel ve SeaORM (ORM, istenmedi), `libsql`/Turso (farklı motor, gereksiz ağ özellikleri). `rusqlite` bakımı süren, yaygın ve SQLCipher özelliğiyle ileride şifrelemeye geçişe uygun.

## Aşama 0.6C.2 · 0009 · 16 Aralık 2026

- Yeni npm veya Rust paketi yok. Avatarlar projeye ait yerel SVG çizimleridir.

## Kurulum anında yeniden kontrol edilecek belgeler

- [Tauri geliştirme ön koşulları](https://v2.tauri.app/start/prerequisites/)
- [Microsoft Visual C++ çalışma zamanı paketleri](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist?view=msvc-170)
- [Codex izinleri](https://developers.openai.com/codex/agent-approvals-security/) ve [Claude Code izinleri](https://code.claude.com/docs/en/permissions)

## 0.6C.3 · Windows kurtarma seçicisi

- `windows-sys` 0.61.2 (MIT veya Apache-2.0) kilit dosyasında zaten vardı. Windows hedefinde `Win32_UI_Controls_Dialogs` özelliğiyle doğrudan kullanılıyor. Yerel seçim ve yalnız yeni metin dosyası oluşturma için genel dosya sistemi eklentisi gerekmedi. Diğer platformların seçicisi henüz yok. 0131'de aynı paketin `Win32_UI_Shell` ve `Win32_UI_WindowsAndMessaging` özellikleri açıldı: geri bildirim sayfası varsayılan tarayıcıda açılır. Yeni paket eklenmedi.
- Kabul testinde mevcut Node.js 26'nın yerleşik `node:sqlite` modülü yalnız ayrı test verisiyle kullanılır. Dağıtılan uygulama bu modüle bağlı değildir.

## 0.7.10 · WASI SDK ve Wasmtime · 22 Aralık 2026

- [WASI SDK 35](https://github.com/WebAssembly/wasi-sdk/releases/tag/wasi-sdk-35), `wasi-sdk-35.0-x86_64-windows.tar.gz`, SHA-256 `1b7b1a913800d15a033e70ec0d2ea5809023e683e08d0d57fd88c752545935ab`. Yalnız geliştirme klasöründe (`research/cpp-lab/arac`); sisteme kurulmadı, PATH değişmedi.
- `crates/wasi-kosucu`: Wasmtime 48.0.12 (Apache-2.0, LLVM istisnasıyla). Uygulama EXE'sine girmez, öğrenci paketinde ayrı program olarak durur.
- Paket boyutları, seçenekler ve açık lisans soruları: `tools/surum/dil-paketleri-0.7.10.md`.

### Öğrenci kodunun desteklediği C++ ve paket konumu (0.9.3 ölçümü)

`node tools/egitim/cpp-destek.mjs` her satırı gerçek WASI derleyicisi ve koşucusuyla dener (51 denetim).

| Durum | Konular |
|---|---|
| Çalışır | iostream, string, getline, vector, array, map, set, stack, queue, algorithm, cmath, iomanip, sstream, random, chrono; döngü, fonksiyon, dizi, pointer, referans, new ve delete; struct, class, kalıtım, sanal fonksiyon, şablon, lambda, istisna; UTF-8 ve Türkçe karakter; geçici klasörde fstream; C++20 concepts, ranges, `<=>`, format, span |
| Çalışmaz | windows.h, conio.h, bits/stdc++.h, system(), değişken uzunluklu dizi, std::print. std::thread derlenir ama iş parçacığı başlatılamadığı için program durur |

**Paket konumu.** AppContainer içindeki clang, yolda 8 karaktere sığan klasör adı görünce üst klasörü listelemek ister; bu listeleme kapalıdır ve derleme başarısız olur. Bütün parçaları daha uzun olan bir yolda (ölçülen örnek: `C:\ProgramData\<uzun ad>\cpp-wasi-35`) sürücü eşlemesi, yönetici izni ve izin gevşetmesi olmadan 13 denetimin 13'ü geçti. `Program Files\PraxByte\Paketler\cpp-wasi-35` yolu ise sınanmadı: yönetici izni ister. Üretimde hangisinin kullanılacağı kullanıcı kararıdır. ProgramData seçilirse klasörün sıradan kullanıcıca değiştirilemediği ve her açılışta SHA-256 listesinin doğrulandığı ayrıca kanıtlanmalıdır.

### Öğrenci kodunun günlük sürümde açılması için kalan işler (0.9.4)

Sıra, birbirine bağımlılığa göredir. İlk iki madde bitmeden özellik açılmaz.

| Sıra | Engel | Neyi bekliyor |
|---|---|---|
| 1 | Paketin duracağı klasör | Kullanıcı kararı: Program Files (yönetici izni ister, sınanmadı) ya da ProgramData (yönetici izni istemez, derleme sınandı) |
| 2 | Paketin değiştirilememesi | Seçilen klasörde sıradan kullanıcının yazamadığının kanıtı. ProgramData'da varsayılan izinler yeni dosya eklemeye açık olabilir; yalnız SHA-256 denetimi yeterli sayılmamalı |
| 3 | Visual C++ kitaplığı | Kitaplığın nasıl sunulacağı ve Microsoft'un dağıtım koşulları; kitaplığı olmayan temiz bir makinede deneme |
| 4 | Kurulum betiği | `Kur-CppPaketi.ps1 -Tur Wasi` hiç çalıştırılmadı; kurma, onarma ve kaldırma denemesi yönetici izni ister |
| 5 | Desteklenmeyen konular | Yukarıdaki tabloda "Çalışmaz" yazanlar için laboratuvarda öğrenciye önceden gösterilecek kısa açıklama |

Hiçbiri 0.9.4 içinde çözülmüş sayılmaz: gece çalışmasında yönetici izni kullanılmadı, Program Files'a yazılmadı ve özellik kapalı kaldı.

## 0.9.5 · JavaScript motoru · 24 Aralık 2026

| Paket | Sürüm | Lisans | Görevi |
|---|---|---|---|
| [quickjs-emscripten-core](https://registry.npmjs.org/quickjs-emscripten-core/0.32.0) | 0.32.0 | MIT | Motoru açan ince katman |
| [@jitl/quickjs-ng-wasmfile-release-sync](https://registry.npmjs.org/@jitl/quickjs-ng-wasmfile-release-sync/0.32.0) | 0.32.0 | MIT | QuickJS-ng motorunun WebAssembly dosyası (528 KB) |
| [@jitl/quickjs-ffi-types](https://registry.npmjs.org/@jitl/quickjs-ffi-types/0.32.0) | 0.32.0 | MIT | Geçişli; yalnız tip bilgisi |

- Seçim nedeni: motor uygulamanın içinde gelir, ayrı program gerektirmez ve WebView'in JavaScript ortamından ayrıdır. WebView'de `eval` ya da gömülü çerçeve kullanmak CSP'yi gevşetmeyi gerektirirdi.
- `vite.config.ts` içindeki `optimizeDeps.include` kaydı yalnız geliştirme sunucusunu etkiler.

## 0.9.6 · Öğrenci C++ paketi ve yerel yapay zekâ · 26 Aralık 2026

- **C++ paketi kuruldu ve denendi.** `Kur-CppPaketi.ps1 -Tur Wasi` yönetici onayıyla `Program Files\PraxByte\Toolchains\cpp-wasi-35` altına 1.616 dosya (129,5 MB) yazdı ve hepsini özetle doğruladı. Sıradan kullanıcının dosya ekleyemediği, değiştiremediği ve adını değiştiremediği denendi. Yukarıdaki 0.9.4 tablosunun 1, 2, 4 ve 5. maddeleri böylece kapandı.
- **Açık kalan:** Visual C++ kitaplığının bulunmadığı temiz bir bilgisayarda deneme yapılmadı (3. madde). 0135 ile kapandı: kitaplığı olmayan Windows Sandbox'ta uygulama kitaplığı ve paketi kurdu, C, C++ ve Arduino programları çalıştı. Paketin güncel sürümü 35-2'dir (koşucu Wasmtime 48.0.12).
- **Yapay zekâ:** llama.cpp b13714 Vulkan paketi (MIT) ve Gemma 4 E4B Q4_0 (Apache 2.0). İkisi de isteğe bağlıdır; EXE'ye, Git deposuna ve yedeklere girmez. Motor dosyalarının özetleri `tools/yerel-model/motor-b13714.txt` içindedir. Yeni npm ya da Rust paketi eklenmesini gerektirmedi.

## 0.9.7 · Python, MySQL ve Arduino · 26 Aralık 2026

| Paket | Sürüm | Lisans | Görevi |
|---|---|---|---|
| [pyodide](https://www.npmjs.com/package/pyodide) | 314.0.8 (CPython 3.14.2) | MPL-2.0; CPython PSF lisansı | Python laboratuvarı; dosyaları uygulamanın içinde gelir |
| [sha1_smol](https://crates.io/crates/sha1_smol) | 1.0.1 | BSD-3-Clause | MySQL oturum açma özeti; başka yerde kullanılmaz |
| [MySQL Community Server](https://dev.mysql.com/downloads/mysql/8.4.html) | 8.4.11 LTS | GPL-2.0 | İsteğe bağlı gerçek motor; uygulamadan ayrı indirilir, EXE'ye ve depoya girmez |

- **MySQL istemcisi eklenmedi.** Yalnız yerel sunucuyla konuşan küçük bir protokol katmanı yazıldı (`sqlmotor/protokol.rs`). SQL Server için Windows ile gelen ODBC katmanı kullanılır.
- **Ağ kitaplığı eklenmedi.** İndirmeleri Windows'un `curl.exe` programı yapar.
- **avr8js seçilmedi.** AVR makine kodunu çalıştırır, Arduino kaynağını derlemez; ayrıca bir AVR derleyicisi dağıtmak gerekirdi. Var olan WASI derleyicisi ve küçük bir kart modeli kullanıldı. Sonuç: `int` Uno'daki gibi 16 değil 32 bittir; kesmeler, EEPROM ve ek kitaplıklar yoktur, PWM ortalama değerle gösterilir.
