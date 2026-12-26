# Testler

Bütün testler tek katalogdadır: [katalog.mjs](katalog.mjs). Varsayılan komut kullanıcının ekranına, odağına, klavyesine, mouse'una ve panosuna dokunmaz.

| Grup | Ne çalışır | Komut |
|---|---|---|
| arka | Birim, Rust, TypeScript, Biome, ders içeriği | `node tools/test/calistir.mjs arka` |
| gorunmez | Başsız Edge ile arayüz, çözünürlük, erişilebilirlik | `node tools/test/calistir.mjs gorunmez` |
| (varsayılan) | arka + gorunmez | `node tools/test/calistir.mjs` ya da `apps/desktop` içinde `npm test` |
| gizli | Gerçek EXE, ekranda görünmeyen ayrı bir Windows masaüstünde | `node tools/test/calistir.mjs gizli --exe=<yol> --eski=<önceki sürüm>` |
| masaustu | Gerçek ekran, odak, tuş ve performans | `node tools/test/calistir.mjs masaustu --izin --exe=<yol>` |

`--yalniz=ad,ad` tek tek seçer. `liste` bütün testleri ve nedenlerini yazar.

`cpp-ogrenci` ve `cpp-ozellikler`, öğrencinin kendi kodunu ürün EXE'sinde Program Files'a kurulu paketle dener (0.9.6); paket kurulu değilse "çalışmadı" yazılır.

Paket kurulu değilken öğrenci sınama derlemesi için proje kökünde `node tools/test/calistir.mjs gizli --yalniz=cpp-ogrenci-sinama --ogrenci=apps/desktop/src-tauri/target/debug/praxbyte.exe` çalıştırılır. Kurulu WASI paketi veya özel paket yolu varsa korunur. Araştırma paketinde LLVM üst dizinleri çözemeyebilir. Çalıştırıcı bu pakete yalnız sınama süresince boş bir sürücü harfi üzerinden erişir ve kendi eşlemesini kaldırır. İzinleri değiştirmez.

## Kurallar

- `masaustu` yalnız kullanıcı o çalışma için açıkça izin verdiğinde başlar. İzin yoksa komut 3 koduyla durur ve hiçbir şey açılmaz.
- Çalışmayan test "geçti" yazılmaz; "kullanıcı izni bekliyor" ya da "çalışmadı" olarak raporlanır.
- EXE yalnız `tools/acceptance/lab-cdp.mjs` içindeki `cdpBaslat` ile, Edge yalnız `--headless` ile açılır. Pencere açan her PowerShell betiği `Izin.ps1` dosyasını yükler. Yeni betik kataloğa yazılır. `altyapi.test.mjs` bunları denetler.
- Test yalnız kendi açtığı süreci kapatır ve kendi geçici profilini siler.

## Gizli masaüstü nasıl çalışır

`GizliMasaustu.cs`, Windows'un `CreateDesktop` işleviyle geçici bir masaüstü oluşturur. Bu, Görev Görünümü'ndeki sanal masaüstü değildir: oradaki pencereler ekrana çizilmez, kullanıcının odağını alamaz ve onun tuşlarını görmez. Yönetici izni ya da kurulum gerekmez. Uygulamanın bir penceresi yine de kullanıcının masaüstünde görünürse başlatıcı uygulamayı hemen kapatır ve test kalır.

Her çalıştırma sonuçlarını `%TEMP%\praxbyte-test-sonuc` altında kendi `kosu-<zaman>-<işlem no>` klasörüne yazar; aynı anda çalışan iki deneme birbirinin çıktısını ezmez. Biten son 10 deneme saklanır, süren ya da tanınmayan klasöre dokunulmaz.

Sınırlar: pano ve ses Windows oturumunda ortaktır; testler panoyu taklit eder. Gerçek klavye, mouse yan tuşu, F11, monitör geçişi, ekran ölçeği ve performans sonucu bu yolla kanıtlanmaz.

## Sonuçları yorumlama

`--yalniz=ad,ad` içindeki her ad seçilen grupta çalıştırılabilir olmalıdır. Yanlış ad veya grup çıkış kodu 2 üretir. Açıkça seçilen isteğe bağlı sınama, gerekli EXE yoksa 1 ile biter. Tam gizli koşuda özel derleme ayrı denenebilir. C++ süreç denetimleri çalışırken başka bir derleme başlatma. Süreç listesi aynı ada sahip diğer derleyicileri de sayar.

`lab-tasinabilirlik.mjs` ve `lab-k32.mjs` için henüz oluşturulmamış bir çalışma klasörü ver. Önceden var olan klasörlerin silinmesini önlemek için testler mevcut klasörleri reddeder.
