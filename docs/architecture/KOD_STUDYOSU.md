# Kod Stüdyosu tasarımı

30.12.2026 · **Deneysel prototip (0137).** Bugünkü kod editörü ve laboratuvarlar olduğu gibi çalışır. Kararlar: K91 ve K92, iş: U04.

## Prototipin durumu (0137)

**Nasıl açılır:** Ana menüde Kod editörü, sonra sağ üstteki "Kod Stüdyosu (deneysel)" düğmesi. Ana menüye ikinci bir sekme eklenmedi.

| Parça | Durum |
|---|---|
| Hızlı çalışma, projeye dönüştürme | Var |
| Dosya ağacı, klasör, sekme, klavye kullanımı | Var (deneysel) |
| Profilde otomatik kayıt, kurtarma, çöp kutusu | Var |
| Çalıştırma, çıktı ve hata paneli, hatadan satıra gitme | Var; bugünkü laboratuvar motorlarını kullanır |
| Çok dosyalı çalıştırma | Yalnız Python |
| Harici klasör, ZIP, içe ve dışa aktarma, projede arama | Yok; ekranda düğmesi de yok |
| Eski taslakların taşınması | Yok; eski taslaklara dokunulmaz |

**Bilinen sınırlar:** Sekme değişince geri alma geçmişi sıfırlanır. Python programının yazdığı dosyalar çalışmaya eklenmez. En çok 50 çalışma ve çalışma başına 40 dosya saklanır. Adım adım izleme stüdyoya bağlı değildir.

**Kod:** `apps/desktop/src/studyo`. **Testler:** `tests/unit/studyo.test.mjs` ve görünmez `tools/acceptance/studyo.mjs`. Proje sahibinin onayı beklenir; onay gelmeden eski editör kaldırılmaz.

## Amaç

Kod Stüdyosu serbest kodlama ve proje geliştirme alanıdır. Öğrenci tek dosyayı hemen çalıştırır ya da birden çok dosyadan oluşan bir programı internet olmadan yazar, çalıştırır, hatasını bulur ve saklar. Laboratuvarlar konuya özel deney ve uygulama alanı olarak ayrı kalır. Genel amaçlı bir geliştirme ortamı yapmak hedef değildir.

## Menüdeki yeri

- Son durumda ana menüde yalnız **Kod Stüdyosu** bulunur. "Kod editörü" ile iki ayrı kalıcı sekme olmaz.
- Bugünkü editör aşamalar tamamlandıkça stüdyoya dönüşür. Yeni sistem aşağıdaki geçiş ölçütünü karşılamadan eski editör kaldırılmaz.
- Geliştirme sırasında stüdyo, varsayılan olarak kapalı bir özellik bayrağının ardında ya da "Deneysel" etiketli geçici bir girişte durur.

**Geçiş ölçütü:** Hızlı çalışma, bugünkü editörün yararlı özelliklerinin hepsini sunar; eski taslaklar kayıpsız taşınır; otomatik testler ve gerçek EXE testleri geçer; proje sahibi onaylar. Bunlar sağlanınca menü adı değişir ve eski editör ekranı kaldırılır.

## İki çalışma modu

| Hızlı çalışma | Proje çalışma alanı |
|---|---|
| Tek dosya | Birden çok dosya, proje ağacı ve sekmeler |
| Örnek kodlar ve satır açıklamaları | Dosya ve klasör yönetimi |
| Hızlı çalıştırma | Derleme ve çalıştırma, hata ve çıktı paneli |
| Adım adım izleme | Hata satırına doğrudan gitme |
| Otomatik taslak | Proje kaydı, içe ve dışa aktarma |
| Bugünkü editörün yararlı özellikleri | Arama ve değiştirme, öğretmen bağlantısı |

Yeni kullanıcı Hızlı çalışma ile başlar; proje ağacı, sekmeler ve arama bu modda görünmez. Proje alanına geçiş öğrencinin seçimidir. Tek dosyalık çalışma, içeriği kaybolmadan projeye dönüştürülebilir.

## Var olan parçalar

| Gerekli parça | Bugün | Yapılacak |
|---|---|---|
| Metin editörü | `src/editor` (CodeMirror ve Monaco) | Aynı bileşen kullanılır |
| Çalıştırma | Her dilin laboratuvar motoru | Çok dosyayı destekleyen ortak giriş |
| Kalıcı kayıt | `storage/drafts.rs`, `cpp_files` ve `project_work` | Proje ve dosya tablosu, sürümlü geçiş |
| Adım adım izleme | C, C++, JavaScript ve Assembly izleyicileri | Aynı izleyici, açık dosyaya bağlanır |
| Öğretmen | Merkez paneli | Açık dosya ve hata, öğrencinin onayıyla aktarılır |

Yeni bir motor ya da ikinci bir editör bileşeni eklenmez.

## Proje kaydı

**Profil içinde (varsayılan):** Projeler profil veritabanında otomatik kaydedilir ve profil yedeğine girer.

**Kullanıcının seçtiği klasörde (isteğe bağlı):** Kullanıcı klasörü Windows penceresinden kendisi seçer. Bu dosyalar kullanıcınındır ve profil yedeğine girmez; arayüz bunu açıkça yazar.

Planlanan işlemler: Kaydet, Farklı kaydet, Projeyi aç, Son projeler, ZIP olarak dışa aktar, Kaynak dosyalarını dışa aktar, Proje içe aktar, beklenmedik kapanışta kurtarma.

### Harici proje kuralları

- Okuma ve yazma, seçilen klasörün içinde kalır. `..`, başka sürücü, aygıt adı ve klasörün dışına çıkan bağlantılar reddedilir.
- Proje açmak kod çalıştırmaz. Çalıştırma her zaman öğrencinin düğmeye basmasıyla başlar.
- Klasördeki dosyalara yalnız öğrenci kaydedince yazılır. Kaydedilmemiş değişiklik uygulamanın içinde taslak olarak durur.
- Dosya başka bir programda değiştiyse üzerine yazılmaz; öğrenciye sorulur.
- Kod bugünkü öğrenci kodu yalıtımında çalışır; çalışan program seçilen klasöre erişim kazanmaz.
- Klasör taşınmış ya da silinmişse Son projeler bunu yazar, dosya oluşturmaya çalışmaz.

## Veri modeli

- **Proje:** kimlik, ad, dil, giriş dosyası, son değişiklik, konum türü (profil ya da harici) ve harici ise klasör yolu.
- **Dosya:** proje kimliği, göreli yol, içerik, sıra. Yol yalnız proje içinde kalabilir. Harici projede içerik klasördedir; veritabanında yalnız taslak ve son bilinen dosya özeti durur.
- **Taslak:** kaydedilmemiş içerik ayrı durur. Uygulama beklenmedik kapanırsa açılışta "kurtar" ya da "vazgeç" seçeneği sunulur.

## Aşamalar ve kabul ölçütleri

1. **Giriş, Hızlı çalışma ve profil kaydı.** Tıklanabilir prototip onaylanır, sonra stüdyo deneysel girişle açılır. Projeler profilde otomatik kaydedilir, yedekten geri gelir ve beklenmedik kapanışta kurtarılır. Oluşturma, adlandırma ve silme geri alınabilir. Eski taslakların hiçbiri kaybolmaz.
2. **Proje ağacı ve sekmeler.** Dosya ve klasör işlemlerinin hepsi klavyeyle yapılır; kaydedilmemiş dosya renk dışında bir işaretle de gösterilir. Hızlı çalışma ekranı kalabalıklaşmaz.
3. **C++ ile derleme ve çalıştırma.** İki dosyalı örnek derlenir; hata ve çıktı paneli çalışır; hata satırına tıklayınca doğru dosya ve satır açılır. Kod bugünkü yalıtım sınırlarının içinde kalır.
4. **Harici klasör, içe ve dışa aktarma.** Kaydet, Farklı kaydet, Projeyi aç, Son projeler, ZIP, kaynak dosyaları ve içe aktarma çalışır. Yukarıdaki harici proje kurallarının her biri testle gösterilir. ZIP paketi yol, dosya sayısı ve boyut denetiminden geçer.
5. **Arama ve değiştirme, diğer diller, izleme ve öğretmen.** Toplu değiştirme önce önizleme gösterir ve tek adımda geri alınır. Dil dil açılır; hazır olmayan dil seçenek olarak gösterilmez.
6. **Örnek projeler ve menü geçişi.** Geçiş ölçütü sağlanır, ana menüde yalnız Kod Stüdyosu kalır ve eski editör ekranı kaldırılır.

Her aşama tek başına denenebilir. Altıncı aşama bitene kadar bugünkü editör menüde kalır.
