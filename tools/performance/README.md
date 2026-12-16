# PraxByte performans ölçümü

İsteğe bağlı, hafif bir ölçüm aracı. Yalnız siz çalıştırdığınızda ölçer; hizmet, sürücü, zamanlanmış görev veya kalıcı ayar bırakmaz. Yalnız Windows'un hazır API'lerini ve PowerShell 5.1'i kullanır.

## Kullanım

Ölçümden önce geliştirme sunucusunu (`npm run desktop:dev`) ve derlemeleri kapatın. Açık bir PraxByte penceresi varsa araç başlamaz.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools\performance\Measure-PraxByte.ps1 -Scenario All -Label taban
```

| Parametre | Varsayılan | Anlamı |
|---|---|---|
| `-Scenario` | `All` | `Reference` (uygulama kapalı), `Idle` (ön plan, arka plan, küçültülmüş), `Interaction`, `StartStop`, `All` |
| `-ExePath` | `apps\desktop\src-tauri\target\release\praxbyte.exe` | Ölçülecek üretim EXE dosyası |
| `-DurationSec` | `600` | Her boşta senaryonun süresi |
| `-IntervalSec` | `2` | Örnek aralığı |
| `-WarmupSec` | `60` | Açılıştan sonra ölçülmeyen ısınma süresi |
| `-Rounds` | `10` | Açılış/kapanış turu |
| `-Label` | `olcum` | Sonuç klasörü etiketi |
| `-Editor` | `none` | `Editor` ve `EditorOpen` için: `none`, `monaco`, `codemirror` |
| `-EditorIdleSec` | `600` | Editör açıkken boşta süresi |
| `-StartScreenSec` / `-SettleSec` / `-MinimizedSec` | `180` / `120` / `60` | Editör oturumundaki başlangıç ekranı, sakinleşme ve küçültülmüş faz süreleri |
| `-WindowWidth` / `-WindowHeight` | `1280` / `800` | Editör ölçümünde eşit pencere boyutu (ölçek uygulanmış) |

`All` yaklaşık 47 dakika sürer. Sonuçlar `tools\performance\results\<zaman>-<etiket>\` altına yazılır ve Git tarafından izlenmez:

- `ozet.json`: koşullar (güç kaynağı, güç planı, ekranlar, ölçek, WebView2 sürümü, EXE özeti) ve faz özetleri
- `ornekler.csv`: her örnekte PraxByte süreç ağacının toplamları ve sistem değerleri
- `surecler.csv`: her örnekte süreç başına değerler (rol: uygulama, WebView2 tarayıcı, GPU, oluşturucu, yardımcılar)
- `acilis_kapanis.csv`: tur başına açılış, kapanış ve artık süreç sonucu

## Editör prototipi ölçümü (0.6B)

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools\performance\Measure-PraxByte.ps1 -Scenario Editor -Editor monaco -Label monaco
powershell -NoProfile -ExecutionPolicy Bypass -File tools\performance\Measure-PraxByte.ps1 -Scenario EditorOpen -Editor codemirror -Rounds 5 -Label cm-acilis
```

- Her açılış `results` altında yeni, yalıtılmış bir WebView2 kullanıcı veri klasörü kullanır (`WEBVIEW2_USER_DATA_FOLDER` yalnız başlatılan sürece verilir) ve oturum sonunda silinir. Böylece bir editörün önbelleği diğerini etkilemez.
- `Editor` sırası: başlangıç ekranı, editör boşta, küçültülmüş, geri getirildi, editör kapandıktan sonra, ikinci açılış, yazma (2.000 karakter, Türkçe karakterli), uygulama içi senaryo, sakinleşme. `-Editor none` yalnız başlangıç ekranını aynı koşulda ölçer.
- Editör klavyeyle açılır (Tab, Enter) ve `Ctrl+Alt+H` ile kapanır. Tuşlar yalnız PraxByte penceresi ön plandayken gönderilir; pencere ön planda değilse ölçüm tuş göndermeden durur ve başlattığı uygulamayı kapatır. Ölçüm boyunca bilgisayar kullanılmamalıdır.
- UI Automation yalnız yazma testinden itibaren ve turların sonunda kullanılır; boşta ve kapandıktan sonra fazları etkilemez.
- Yazma gecikmesi uygulama içinde yaklaşık ölçülür: tuş olayı zamanından sonraki çizim karesinden sonra çalışan ilk göreve kadar. Ekrana gerçek yansıma süresi değildir.

## Ölçülenler ve sınırlar

- **Süreç seçimi:** PraxByte süreci ve ona bağlı alt süreçler süreç ağacından bulunur. Başka uygulamaların WebView2 süreçleri sayılmaz. Örnek sırasında açılan/kapanan süreçler her örnekte yeniden bulunur.
- **Birimler:** Bellek MiB (1.048.576 bayt). Toplam çalışma kümesi ve orantılı bellek için MB (1.000.000 bayt) karşılığı da verilir.
- **Bellek türleri:** Çalışma kümesi (working set) paylaşılan DLL sayfalarını her süreçte ayrıca sayar; toplamı gerçek kullanımdan büyük gösterebilir. Özel çalışma kümesi (private working set) ve Private Bytes (ayrılmış özel bellek) ayrıca raporlanır.
- **Bellek hedefi (KARARLAR K24):** Başlangıç ekranında boşta `orantili_bellek.orantili_toplam_mib` ≤ 160 MiB ve özel çalışma kümesi ≤ 120 MiB. Editör açıkken bu sınırlar uygulanmaz; editörün ilave maliyeti başlangıç ekranına göre ayrı raporlanır. Orantılı bellek her fazın sonunda bir kez okunur; ortak sayfa, paylaşan süreç sayısına bölünür. Windows paylaşım sayısını en çok 7 bildirdiği için değer bir üst sınırdır.
- **CPU:** Toplam yüzde mantıksal işlemci sayısına bölünür. Windows süreç CPU süresini yaklaşık 15,6 ms adımlarla saydığı için tek örnekler kaba, uzun ortalamalar güvenilirdir.
- **GPU:** Windows GPU sayaçlarından Intel ve NVIDIA ayrı okunur. `nvidia-smi` çağrılmaz, çünkü ayrık kartı uyandırabilir. Ayrık kartın güç durumu (D0 etkin, D3 uyku) PnP önbelleğinden okunur.
- **Enerji ve sıcaklık:** İşlemci paket gücü Windows Energy Meter (RAPL) sayaçlarından, sıcaklık ACPI termal bölgesinden okunur. Bunlar CPU çekirdek sıcaklığı değildir. Fan devri okunmaz.
- **G/Ç:** Okuma/yazma bayt sayıları dosya ile birlikte diğer G/Ç türlerini de içerebilir; salt disk değildir.
- **Ölçerin kendi yükü:** Her fazda ölçüm betiğinin CPU ve belleği ayrıca yazılır. PraxByte değerlerine dahil edilmez.
- `Interaction` ve `StartStop` UI Automation kullanır; bu, WebView2 erişilebilirlik ağacını açıp belleği artırabilir. Bu yüzden boşta ölçümleri UI Automation kullanmaz.
- Pil/priz ve monitör değişikliği araç tarafından yapılmaz. Koşulu kendiniz hazırlayıp aracı yeniden çalıştırın; koşullar `ozet.json` içine kaydedilir.
