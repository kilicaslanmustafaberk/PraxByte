# Windows kurulum paketi

28.12.2026 · 0132. **Dahili deneme paketi üretildi, ama hiçbir bilgisayarda kurulmadı.** Paketin içeriği dosya açılarak denetlendi; kurulum ekranları görülmedi. Yayımlanmış bir sürüm değildir.

## Kararlar

| Konu | Seçim | Neden |
|---|---|---|
| Biçim | Tauri'nin NSIS paketi | Tek `-setup.exe`; yönetici hesabı gerekmez |
| Kurulum yeri | Kullanıcının kendi klasörü (`currentUser`) | Yönetici istemi çıkmaz |
| Dil | Türkçe ve İngilizce, başta seçilir | Uygulamanın iki diliyle aynı |
| Eski sürüme dönüş | Kapalı (`allowDowngrades: false`) | Yeni sürümün verisini eski sürüm açamayabilir |
| WebView2 | Eksikse Microsoft'un küçük kurucusu indirilir | Windows 11'de hazır gelir. İnternetsiz ve WebView2'siz bilgisayarda kurulum tamamlanmaz |
| Kod imzası | Yok | Windows SmartScreen uyarı gösterebilir. Sertifika kararı proje sahibinindir |
| Lisans sayfası | Yok | Projenin lisansı seçilmedi. Üçüncü taraf bildirimleri `Lisanslar` klasöründe kurulur |

Ayar `apps/desktop/src-tauri/tauri.paket.conf.json` dosyasındadır ve olağan derlemeyi etkilemez. Denetim: `node tools/surum/paket.mjs`. Aynı kurallar birim testinde de vardır.

## Kurulum adımları (Tauri şablonuna göre beklenen)

Dil seçimi, hoş geldiniz, klasör, ilerleme ve bitiş sayfaları. Bitişte uygulamayı başlatma ve masaüstü kısayolu seçenekleri bulunur; başlat menüsünde `PraxByte` klasörü açılır. Bu akış şablon okunarak yazıldı, ekranda görülmedi.

## Pakette olanlar ve olmayanlar

- **Zorunlu:** `praxbyte.exe`, `DAHILI-DENEME.txt`, `nasm` klasörü, `Lisanslar` klasörü. Dersler, SQLite, QuickJS ve Pyodide uygulamanın içindedir.
- **İsteğe bağlı, pakette yok:** C ve C++ derleyici paketi, MySQL, SQL Server LocalDB, yerel yapay zekâ modeli. Bunlar olmadan dersler açılır; ilgili "çalıştır" düğmeleri eksik parçayı söyler.
- **Bilgisayarda bulunması gereken:** 64 bit Windows 10 22H2 ya da 11 ve WebView2.

## Kaldırma ve öğrenci verisi

Öğrenci verisi `%APPDATA%` ve `%LOCALAPPDATA%` altındaki `app.praxbyte.desktop` klasörlerindedir; program klasöründen ayrıdır. Şablondaki "uygulama verilerini sil" kutusu başta boştur. İşaretlenirse profiller, notlar, yedekler, MySQL tabloları ve indirilen model de silinir. Üstüne kurma (yükseltme) sırasında bu klasörlere dokunulmaz. Komut satırındaki `/DELETEAPPDATA` aynı işi yapar ve kullanılmamalıdır.

## Üretim

Tauri, NSIS araçlarını ilk üretimde internetten alır: `nsis-3.13.zip` (github.com/tauri-apps/binary-releases) ve `nsis_tauri_utils.zip` 0.6.1 (github.com/tauri-apps/nsis-tauri-utils). Özetleri Tauri CLI içinde sabittir ve indirme sırasında doğrulanır. Araçlar yoksa komut durur; `--indir` yalnız proje sahibinin izniyle eklenir.

```powershell
node tools/surum/paket.mjs --uret
```

Komut kaynak yollarını EXE'den çıkarır (`--remap-path-prefix`) ve kişisel klasör yolu kalmışsa hata verir. Olağan `npm run desktop:build` bunu yapmaz; dağıtılacak EXE bu komutla üretilir.

**Uyarı:** Paket, günlük sürümle aynı uygulama kimliğini kullanır. Geliştirme bilgisayarında kurulursa gerçek öğrenci profilini açar. Yalnız yalıtılmış bir bilgisayarda kur.

## Temiz bilgisayarda denenecekler

1. Standart kullanıcıyla, yönetici istemi çıkmadan kurulum; Türkçe karakterli kullanıcı adı ve klasör.
2. İnternet kapalıyken ilk açılış, profil oluşturma, bir ders ve Assembly örneği.
3. Üstüne yeni sürüm kurunca profil, not ve yedeklerin durması; uygulama açıkken yükseltme.
4. Kutuyu işaretlemeden kaldırma: veri kalır. Yeniden kurunca profil açılır.
5. Kutuyu işaretleyerek kaldırma: yalnız iki veri klasörü silinir.
6. WebView2 olmayan bilgisayarda internetli ve internetsiz sonuç.
