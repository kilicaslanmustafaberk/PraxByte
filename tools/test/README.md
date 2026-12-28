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

## Gerçek veriden yalıtım

Yolun verilmiş olması yetmez; klasörün sınama alanı olduğu doğrulanır ([koruma.mjs](koruma.mjs)):

- Sınama alanı, içinde `.praxbyte-sinama` işareti bulunan klasördür. İşareti yalnız koruma.mjs, yalnız boş bir klasöre koyar ve içine klasörün tam yolunu yazar. Kopyalanan işaret ve dışarıyı gösteren bağlantı geçersizdir.
- `calistir.mjs` her testin geçici klasörünü işaretler. Kabukta işaretsiz bir profil, ayar, model ya da SQL klasörü tanımlıysa hiçbir testi başlatmaz.
- EXE'yi açan tek kapı olan `cdpBaslat`, dört depoyu da denetler; verilmeyeni boş bir yere bağlar.
- Uygulama `PRAXBYTE_SINAMA=1` iken aynı kuralı kendi içinde uygular (`src-tauri/src/sinama.rs`): varsayılan klasöre düşmez, işaretsiz klasörü açmaz, LocalDB'yi görmez.

Bu yüzden EXE testi doğrudan `node tools/acceptance/…` ile değil, `calistir.mjs --yalniz=…` ile çalıştırılır. Ayrı bir MySQL ya da model alanı için önce `node tools/test/koruma.mjs <yeni klasör>` çalıştır, sonra dosyaları o klasöre koy.

## Gizli masaüstü nasıl çalışır

`GizliMasaustu.cs`, Windows'un `CreateDesktop` işleviyle geçici bir masaüstü oluşturur. Bu, Görev Görünümü'ndeki sanal masaüstü değildir: oradaki pencereler ekrana çizilmez, kullanıcının odağını alamaz ve onun tuşlarını görmez. Yönetici izni ya da kurulum gerekmez. Uygulamanın bir penceresi yine de kullanıcının masaüstünde görünürse başlatıcı uygulamayı hemen kapatır ve test kalır.

Her çalıştırma sonuçlarını `%TEMP%\praxbyte-test-sonuc` altında kendi `kosu-<zaman>-<işlem no>` klasörüne yazar; aynı anda çalışan iki deneme birbirinin çıktısını ezmez. Biten son 10 deneme saklanır, süren ya da tanınmayan klasöre dokunulmaz.

Sınırlar: pano ve ses Windows oturumunda ortaktır; testler panoyu taklit eder. Gerçek klavye, mouse yan tuşu, F11, monitör geçişi, ekran ölçeği ve performans sonucu bu yolla kanıtlanmaz.

## Sonuçları yorumlama

Yerel model ve MySQL testleri kullanıcının kurulu klasörünü kullanmaz. `PRAXBYTE_MODEL_KLASORU` ya da `PRAXBYTE_SQL_KLASORU` ile ayrı bir sınama alanı verilmezse "çalışmadı" yazılır.

`--yalniz=ad,ad` içindeki her ad seçilen grupta çalıştırılabilir olmalıdır. Yanlış ad veya grup çıkış kodu 2 üretir. Açıkça seçilen isteğe bağlı sınama, gerekli EXE yoksa 1 ile biter. Tam gizli koşuda özel derleme ayrı denenebilir. C++ süreç denetimleri çalışırken başka bir derleme başlatma. Süreç listesi aynı ada sahip diğer derleyicileri de sayar.

`lab-tasinabilirlik.mjs` ve `lab-k32.mjs` için henüz oluşturulmamış bir çalışma klasörü ver. Önceden var olan klasörlerin silinmesini önlemek için testler mevcut klasörleri reddeder.

## Geçici dosyalar ve kanıtlar

Testleri katalogdan çalıştır. Her testin TEMP, TMP ve TMPDIR yolları aynı benzersiz klasöre gider. Dosya seçicisine bu klasörün içindeki tam yolu ver. Kalıcı kanıtı çalışma numarasıyla Raporlar altında sakla. Masaüstüne test çıktısı veya gece yedeği yazma. Kaynak yedeği gerekiyorsa Raporlar/<çalışma>/ kullan ve arşive Raporlar klasörünü dahil etme.

Koşucu normal bitiş, hata, süre aşımı ve yakalanan iptal sonrasında yalnız kendi geçici klasörünü temizler. Bağlantı veya kilit bulunursa uyarıyı incele. Zorla sonlandırma ve doğrudan betik çalıştırma bu güvenceye girmez.
