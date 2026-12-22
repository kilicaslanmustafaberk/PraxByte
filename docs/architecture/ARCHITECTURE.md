# Teknik adaylar ve sınırlar

Windows 10 ve 11 Home ve Pro hedeflenir. İlk uyumluluk hedefi Windows 10 22H2 x64. Platforma özel çağrıları ayrı tutarak ileride Linux ve macOS desteğine alan aç. İlk prototip için Tauri 2, Rust, React, TypeScript, SQLite ve npm seçildi. Ölçümler bu seçimleri değiştirebilir. Monaco Editor ve CodeMirror 6 birlikte desteklenir, varsayılan CodeMirror 6 (K15). Durumlar KARARLAR.md içinde.

| Katman | Görev | Sınır |
|---|---|---|
| Arayüz | Paneller, içerik, notlar, editör | Öğrenci kodunun ana uygulama yetkilerine erişimi yok |
| İçerik | Sürümlü ders kimliği, örnek, ipucu, kaynak, değerlendirme | Uygulama sürümüyle birlikte güncellenir |
| Profil | Yerel ilerleme, ayarlar, proje kayıtları | Eğitim veritabanlarından ayrı. Prototipte SQLite kullanılır. Korumalı profilde ayrıca şifreleme katmanı gerekir |
| Çalıştırma | Dile özgü derleme, test, durdurma, çıktı | Yalıtım ve kaynak sınırları uygulama arayüzünden ayrı doğrulanır |
| Öğretmen | İsteğe bağlı yerel model, seçili metin ve ilgili ders | İnternet ve model yokken temel ders akışı eksiksizdir |

SQL Server Express LocalDB ve MySQL Community ayrı deneme alanlarına adaydır. 8086 için donanım kurallarıyla karşılaştırılmış emülatör gerekir. Editörün adım geri özelliği kayıtlı durumları yeniden gösterebilir. Dış dünyadaki işlemleri geri aldığı iddia edilmemeli.

## Yedekler ve sürüm

Son üç geçerli yönetilen yedeği koru. Günlük, elle ve sürüm öncesi kopyaları profil başına tek listede saymak öneridir. Günlük değişiklik varsa bir otomatik kopya, ayrıca elle ve sürüm öncesinde kopya. Önce yeni dosyayı doğrula. Sonra en eski fazla kopyayı temizle. Başarısız yazmada mevcut üç kopyayı koru. Başka profil, bağımsız dışa aktarım veya ilgisiz dosya silinmez. Kurtarma için SECURITY belgesini uygula.

Uygulama içi yedekler (0.7.14B, `storage/yedek.rs`): her profilin yedekleri veri klasöründe `yedekler/<profil kimliği>/` altındadır. Üç tür vardır. Otomatik yedek, profil açıldıktan sonra ve yalnız içerik değiştiyse günde bir kez alınır; son üç sağlam otomatik yedek tutulur. Elle alınan yedek ve geri yükleme öncesi kopya kendiliğinden silinmez, toplam 20 sınırına gelince yeni elle yedek reddedilir. Kopya `VACUUM INTO` ile `yarim-` adına yazılır, sahiplik, sürüm ve bütünlük denetiminden sonra tek adımda asıl adını alır. İçerik özeti dosya adındadır. Geri yüklemede özgün dosya önce kopyalanıp doğrulanır, sonra profil dosyası tek adımda değişir. `tools/surum/Profil-Yedegi.ps1` sürüm değişimi öncesindeki ayrı, bütün veri klasörünü kapsayan araçtır; uygulama onun yedeklerine dokunmaz.

İnternet varsa haftada bir sürüm kontrolü, kuruluma kullanıcı karar verir. Uygulama kapalıyken arka plan hizmeti gerektirmeyen yaklaşımı tercih et. Bozuk paket ve başarısız geri yükleme mevcut çalışmayı bozmamalı.

## Masaüstü kabuğu · Aşama 0.6B.1

- Pencere yönetimi Rust tarafındadır (`src-tauri/src/window.rs`, `placement.rs`). Pencere gizli açılır, ayardaki açılış modu ve monitör uygulanır, sonra gösterilir. Seçilen monitör yoksa fare imlecinin ekranı, o da yoksa ana ekran kullanılır. Taşınma, boyut ve ölçek değişiminde ulaşılamayan pencere etkin ekrana geri yerleştirilir. Sistem ekran ayarları değiştirilmez.
- Kapatma akışı: Rust kapatma isteğini durdurur ve arayüze olay gönderir; arayüz çıkış panelini açar ve isteği aldığını bildirir. Çıkış onaylanınca uygulama kapanır. Arayüz yanıt vermezse kapanma engellenmez.
- Ayarlar (`src/app/settings.ts`, `settingsStore.ts`) tek kaynaktan okunur, 400 ms gecikmeyle Rust'a yazılır. "Kaydedildi" yalnız Rust yazımı onaylayınca gösterilir. Aynı oturumdaki belge geçişleri için bir kopya sessionStorage'da tutulur.
- İki editör ortak `CodeEditor` sözleşmesini ve ortak görünüm ayarlarını kullanır. 0.6C.3 ile editör değişiminde profil taslağı kullanılır. Profilsiz geçişte sessionStorage kullanılır. Geri alma geçmişi taşınamaz.
- Monaco'nun JavaScript/TypeScript işçisi 0.58'de boşta kendiliğinden durmaz; yalnız ayar değişimi veya kapatmada durur. Bu yüzden TS dil hizmeti yalnız JavaScript ve Serbest tamamlama seçiliyken yüklenir; sonradan açılması editörün yeniden açılmasını gerektirir. Monaco'nun genel editör işçisi 5 dakika boşta kalınca durur.
- Satır açıklamaları (`src/explain/`) editörden bağımsızdır ve satır numarasına değil satırın içeriğine göre üretilir; kod değişince açıklama değişir veya kaybolur. Önce/sonra değerleri yalnız doğrulanmış 8086 örneği bire bir eşleşince gösterilir. Kod çalıştırılmaz, emülatör yoktur.

## Yerel veri saklama · Aşama 0.6C.1

- Kod: `apps/desktop/src-tauri/src/storage/` (`db.rs` bağlantı ve şema adımları, `registry.rs` kayıt ve profil dosyası, `tests.rs`). Henüz Tauri komutlarına ve arayüze bağlı değil; 0.6C.2'de bağlanacak.
- Kök: uygulama veri klasörü altında `veri/`; `PRAXBYTE_VERI_KLASORU` ile değiştirilebilir (testler sistem geçici klasörünü kullanır). Kaynak, Git deposu ve derleme klasörü kullanılmaz; `*.sqlite` ve `*.db` zaten `.gitignore` içinde.
- `profiller.sqlite`, tablo `profiles`: `id` (32 onaltılık, rastgele), `display_name` (1–40 karakter), `created_at`, `last_used_at` (UTC ISO 8601), `schema_version`, `protection` (şimdilik yalnız `none`).
- `<id>/profil.sqlite`, tablo `profile_meta`: tek satırda dosyanın sahibi olan profil kimliği ve oluşturulma tarihi. Açılışta kimlik eşleşmezse dosya açılmaz.
- Bu ilk sürümden sonra ayarlar şema 2, taslaklar şema 3 ile eklendi. İlerleme, not, soru geçmişi ve işaretler sonraki şema adımlarına ait. Yedekler profil klasörü başına alınabilir.
- Şema sürümü `PRAGMA user_version`. Adımlar 1'den başlar, her biri kendi işleminde uygulanır; yayımlanmış adım değiştirilmez. Bilinenden yeni sürümlü dosya okunmaz, yazılmaz.
- SQL eğitim ortamının veritabanları (K19) bu klasör ve dosyalardan ayrı tutulacak.

## Profil arayüzü · Aşama 0.6C.2

- Şema 2: kayıtta `profiles.avatar` (0–15, arayüzde 10 SVG) ve `registry_settings.auto_open` (profiles(id) yabancı anahtarı); profil dosyasında `profile_settings` (JSON, en çok 32 KiB, `json_valid` denetimi) ve kayıt kurtarma için `profile_meta.display_name/avatar` kopyası. v1 dosyalar veri kaybı olmadan yükseltilir (test edildi).
- Aktif profil Rust'ta (`storage/session.rs`, `Profiles`): aynı anda tek profil dosyası açık; yeni profil açılmadan önce eskisi kapanır. Kayıt ilk komutta açılır.
- Komutlar: `profile_list`, `profile_create`, `profile_open`, `profile_active`, `profile_close`, `profile_settings_save`, `profile_auto_open_set`. Girdi: ad (en çok 400 bayt, sonra 1–40 karakter), avatar sayısı, 32 onaltılık kimlik, ayar belgesi (ayar dosyasıyla aynı izinli anahtarlar; `window` çıkarılır).
- Ön yüz: `src/profile/` (api, store, names, avatars, ProfileScreens). Profil yoksa oluşturma, varsa seçim ekranı; liste okunamazsa ayrı uyarı ve "Profilsiz devam et". Profil değişiminde kaydedilmemiş kod için onay; eski profilin oturum içerikleri (`praxbyte.*` oturum anahtarları) silinir.

## Profil taslakları · 0.6C.3 · K31

- Üst kayıt şema 2'de kalır. Her profilin `profil.sqlite` dosyası açılırken şema 3'e yükselir. `drafts` tablosunda belge kimliği anahtardır. `code` alanında SQL NULL özgün örneği, boş metin ise öğrencinin boşalttığı dosyayı temsil eder. `view_json` dil, seçim başlangıç ve bitişi, dikey kaydırma ve geçerli örnek adımını tutar. Editör ve panel ayarları K30'da kalır.
- Ana ekran yalnız son belge kimliğini alır. Devam kartı seçilince `workspace_load` tek tutarlı okumayla çalışma alanını getirir. Ana uygulama ve Monaco ayrı sayfalar kullandığından sayfa geçişi öncesi kayıtlar beklenir. Veri okunamazsa boş belgeyle üzerine yazılmaz.
- `src/prototype/autosave.ts` değişikliğe bağlı iki tek seferlik zamanlayıcı kullanır. Sessizlik 750 ms, ilk bekleyen değişiklikten itibaren üst hedef 5 saniyedir. Ctrl+S ve geçişler sıranın boşalmasını bekler. Değişmemiş içerik ve konum için yazma atlanır.
- `draft_save` işlemi aktif profil kimliği ile açılış sayacını kilit içinde doğrular. `workspace` satırındaki sürüm yalnız beklenen değerdeyse artar. Taslak ve son belge aynı işlemde güncellenir. Geri dönüş de bu sıradan geçer. Hata olursa işlem geri alınır, düzenleme bellekte kalır. Kayıp onayı yalnız çıkış veya profil değişiminde geçerlidir.
- `tools/performance/Measure-PraxByte.ps1 -Scenario ProfileQuick -Editor codemirror -DurationSec 30 -WarmupSec 10` yapay profili ayrı süreçte hazırlar. Ölçüm sırasında erişilebilirlik ağacı açılmaz. Otomatik giriş ve istenen editör ölçüm sonunda doğrulanır.

## Not defteri · 0.6C.4 · K33

- Profil veritabanı şema 4: `notes` (değişmez 32 hane kimlik, başlık ≤200, gövde ≤500 000 karakter, `format`='text', `revision`, oluşturma, düzenleme ve silinme zamanı) ve `workspace.last_note`. Yükseltme mevcut göç düzeniyle tek işlemde yapılır; taslaklar ve ayarlar korunur. Boş gelecek tablosu yoktur.
- Rust komutları: `note_list`, `note_open`, `note_create`, `note_save`, `note_action` (trash/restore/purge), `note_empty_trash`, `note_cleanup`. Liste sorgusu gövde okumaz; gövde yalnız aramada okunur ve Türkçe I/İ katlaması Rust'ta yapılır. `note_save` beklenen `revision` tutmazsa yazmaz (eski yanıt yeni içeriği ezemez).
- Ön yüz `src/notes/` ayrı tembel pakettir (yaklaşık 9 KB JS, 3 KB CSS); CodeMirror veya Monaco yüklemez. Kayıt `createAutosave` (750 ms sessizlik, 5 sn üst hedef, Ctrl+S) ile yapılır; not değişimi, ana ekran, editör, profil değişimi ve çıkıştan önce bekleyen kayıt yazılır, başarısızsa K31 penceresi açılır. Liste yazarken yeniden sıralanmaz. Arama 250 ms bekler.
- Ayarlar: profil belgesinde `notebook.listWidth` ve `notebook.trashDays` (0, 30, 60, 90; varsayılan kapalı). Temizlik yalnız profil açılışında çalışır, kalıcı zamanlayıcı yoktur.

## Eğitimler ve ilk ders · 0.6C.5 · K34

- Ders içeriği uygulamayla gelir (`src/lessons/`), ağ gerekmez. `types.ts` dile bağlı olmayan ders yapısıdır: giriş bölümleri, açılır ayrıntılar, adım gösterimi (sabit değerler), alıştırmalar (`choice`, `predict`, `complete`) ve kaynaklar. Yeni ders `index.ts` içindeki `LESSONS` listesine eklenir.
- İlk ders `asm8086.01-mov` (değişmez kimlik). Adım gösterimi kod çalıştırmaz; değerler derste hazırdır ve birim testi satırları izleyerek tutarlılığı denetler.
- Profil şema 5: `lesson_progress(lesson_id, completed, review, updated_at)`. Komutlar `lesson_progress`, `lesson_mark`; etkin profil oturum anahtarıyla doğrulanır.
- Eğitimler ayrı tembel pakettir (~16 KB JS); ana ekran ve editör yüklemez. Ekran geçişleri `App.tsx` içindeki `go()` ile yapılır.
- Kapsam dışı (sonraki işler): genel soru motoru ve veri çeşitlendirmesi (0.6C.6), ADD, gerçek emülatör.

## Alıştırma üreteçleri · 0.6C.6 · K35

- Her alıştırma bir üreteçtir (`ExerciseGenerator`: `id`, `version`, `make(seed)`). Tohum (seed) 0 dersin ilk sabit örneğini verir; başka tohumlar aynı beceriyi farklı yazmaç ve sayılarla sorar. Rastgelelik tohumlu (mulberry32); aynı tohum her yerde aynı soruyu, cevabı, ipucunu ve çözümü verir.
- "Aynı soruyu tekrar çöz" aynı tohumu yeniden açar. "Yeni örnek" `nextSeed` ile öncekinden farklı kod veren bir tohum seçer.
- Kod tamamlama `checkMov` ile metin olarak denetlenir, kullanıcı girdisi çalıştırılmaz: ters hedef/kaynak ve aynı sonucu veren sabit sayı reddedilir; boş, okunamayan, MOV dışı ve 8 bitlik girişler yanlış sayılmadan açıklanır.
- Profil şema 6: `exercise_review(lesson_id, exercise_id, seed, generator)`. Yanlış yanıtlanan örnek saklanır, aynı örnek doğru çözülünce silinir; üreteç sürümü değişirse eski kayıt yok sayılır. Komutlar `exercise_review_list`, `exercise_review_mark`.

## Proje çalışma ortamı · 0.6C.11–12 · K39–K43, K45

- Ortak katman (`src/projects/`) dilden bağımsızdır: `types.ts` (ProjectMeta, ProjectContent, EvalReport), `catalog.ts` (hafif liste, içerik tembel yüklenir), `api.ts` (profil kaydı), `runner.ts` (işçi yöneticisi), `ProjectWorkspace.tsx` (ekran). Dile özgü kısım yalnız `content.evaluation` ve onu okuyan değerlendiricidir; `evaluate.ts` dile göre seçer. Bugün yalnız `asm8086/evaluator.ts` vardır.
- Assembly değerlendiricisi sim8086 eğitim modelini kullanır (`run(..., { stepLimit, trace: false })`). Her sınama kendi başlangıç durumundan çalışır. Beklenen değerleri proje dosyasındaki düz JavaScript başvuru işlevi üretir; kontroller gereksinim kimliğine bağlıdır ve senaryo diliyle ileti verir. Metin eşleştirme yapılmaz; yalnız görev bir yöntemi istiyorsa (depo: yordam ve RET) metinden ayrıca denetlenir. Yordam projelerinde sınama sürücüsü öğrenci kodunun önüne eklenir, satır numaraları öğrenciye göre düzeltilir.
- Sınırlar (K43): kaynak 20 000 karakter, 400 satır, 300 komut; sınama başına 100 000 adım (REP yinelemeleri dahil); toplam 4 sn. Değerlendirme ayrı Web Worker'da çalışır (`evalWorker.ts`, ağ ve Tauri erişimi yok, eval yok). Her istek numara taşır; yeni istek veya Durdur eskisini işçiyi kapatarak iptal eder, eski yanıt yok sayılır. Ekrandan çıkışta işçi, zamanlayıcılar ve editör kapanır; ekran geçişi belgeyi yeniden yükler.
- Profil şema 7 (K41): `project_work` (son kod, revizyon, durum devam/tamam, yardım düzeyi, son değerlendirme özeti) ve `project_versions` (elle ≤ 50, kurtarma son 20, başarılı son 10). Otomatik kayıt yalnız son kodu yazar (750 ms / 5 sn); sürüm yalnız elle, başarılı tam değerlendirmede ve geri yükleme/başlangıca dönüş öncesi kurtarma olarak oluşur. Eski revizyonlu yazım reddedilir. Kayıt hatasında K31 penceresi kullanılır.
- Görünüm `{ screen: "project", projectId, editor }`; Monaco seçiliyse `monaco.html` açılır. Panel boyutları kod laboratuvarıyla ortak `settings.layout` ayarındadır (`fitLayout`, `Splitter`); 900 px altında Görev / Kod / Sonuçlar / Yardım sekmeleri. Dersten dönüş için görünüm `{ screen: "lessons", lesson, returnTo }` taşır.
- K45: raydaki Eğitimler simgesi Eğitimler ekranındayken de çağrılır; ders açıksa listeye döner.
- Kalite aracı (`tools/egitim/kalite.mjs`) projeleri de denetler: müfredat eşleşmesi, ders bağlantıları, Türkçe ek kuralı, örnek çözümün tam değerlendirmeden geçmesi, başlangıç kodunun geçmemesi.

## Öğrenme kaydı, sözlük ve arama (0.8.7–0.8.8)

- Kayıt: profil şeması 7'de kaldı; `exercise_history` (soru örneği, deneme ve yanlış sayısı, ilk ve son sonuç, son yanlışın nedeni) ile `lesson_activity` (son ziyaret, kalınan bölüm, incelendi, yer imi) tabloları profil açılışında `CREATE TABLE IF NOT EXISTS` ile eklenir. Böylece eski sürüm aynı profili açabilir. Eski `exercise_review` kayıtları bir kez aktarılır. Öğrencinin yanıtı saklanmaz (K35).
- Komutlar: `learning_state`, `exercise_attempt`, `lesson_visit`, `lesson_bookmark` (`src-tauri/src/storage/ogrenme.rs`). Arayüzde tek giriş `useOgrenme` (`src/lessons/ogrenme.ts`), hesaplar `durum.ts` içindedir.
- Soru kimliği: ders, alıştırma, tohum ve üreteç sürümü; ayrıca soru özeti. Üretilen sorunun özeti kayıtla uyuşmuyorsa eski soru gibi gösterilmez.
- Ders durumu hesaplanır, saklanmaz. "Tamamlandı" yalnız öğrencinin işaretidir (K34).
- Eğitim dizini: `node tools/egitim/dizin.mjs`, ders başlıklarını, soru üreteçlerini ve terimleri `src/lessons/dizin.json` dosyasına yazar. Ders, terim ya da soru değişince yeniden üretilir; kalite aracı eski dizini hata sayar.
- Sözlük ek bilgisi `src/lessons/terimler.ts`, arama `src/lessons/arama.ts` içindedir. İkisi de çevrimdışıdır.
- Sürüm: tek kaynak `apps/desktop/package.json`. `-aday` eki kararlı olmayan derlemeyi gösterir.

## Yarım pratik ve ders notları (0.8.10)

- `practice_session` tablosu profil başına en çok bir pratik oturumu tutar. Alanlar Rust'ta tek tek tanımlıdır, bilinmeyen alan reddedilir; öğrencinin yanıtı ve soru metni saklanmaz (K35). Pratikte verilen yanıt, soru geçmişi ve oturum aynı işlemde yazılır.
- Her soru üreteç kimliği, sürümü, tohumu ve içerik özetiyle saklanır. İçerik değişmişse yanıtlanmamış soru eski hâliyle gösterilmez, yerine yenisi hazırlanır.
- Ders notu, `notes` tablosundaki sıradan bir nottur; `note_lessons` onu derse bağlar. Arama, çöp kutusu ve yedek mevcut not defterinden gelir.
- İki tablo da `CREATE TABLE IF NOT EXISTS` ile eklenir; profil şeması 7 olarak kalır ve önceki sürümler profili açabilir.

## Gezinme, konsol ve erişilebilirlik (0.8.12–0.8.15)

- **Gezinme geçmişi:** Ekran, ders ve bölüm değişiklikleri oturum belleğinde tek geçmiş oluşturur. Mouse yan tuşları, Alt+Sol/Alt+Sağ ve başlıktaki düğmeler aynı işlevi çağırır. Kaydedilmemiş iş varsa mevcut ayrılma denetimi önce çalışır. Geçmiş profile yazılmaz; profil değişince silinir.
- **C++ konsolu:** Program çıktısı, öğrenci girişi, hata akışı ve durum iletileri ayrı türde tutulur. Kopyalama yalnız program çıktısını alır. Konsol bir sistem kabuğu değildir; yazılan metin yalnız çalışan programın girdisine gider. Süre, çıktı ve girdi sınırları Rust tarafındadır.
- **Arayüz yazı boyutu:** `window_set_zoom` komutu WebView2 yakınlaştırmasını yalnız 100, 110, 125 ve 150 değerleriyle değiştirir. Arayüz, pencere daralmış gibi yeniden yerleşir. Laboratuvar panellerinin kendi ölçeği bundan bağımsızdır.
- **Karşıtlık:** `data-karsitlik` özniteliği renk değişkenlerini değiştirir. İki tercih de profil ayarlarındaki `accessibility` alanındadır. Eski sürümler bu alanı yok sayar; profil şeması 7 olarak kalır.

## Eğitim merkezleri ve ders ekranı (0.9.0)

- **Eğitim listesi:** `src/lessons/egitimler.ts` her eğitimin adını ve laboratuvarını tutar. Yeni eğitim için buraya bir kayıt, `kapaklar/` altına kapak ve kataloğa dersler eklenir. Ders, modül ve proje sayıları katalogdan hesaplanır.
- **İlerleme:** `egitimDurumu.ts` yalnız profildeki kayıtları okur. Dersi açmak tamamlamış saymaz (K34).
- **Öğrenme haritası:** `harita.json`, müfredattaki ön bilgi kayıtlarından `node tools/egitim/dizin.mjs` ile üretilir. Elle bağ yazılmaz; kalite aracı eski haritayı hata sayar.
- **Ders ekranı:** `dersDuzeni.ts` panel genişliklerini hesaplar. Geniş ekranda üç sütun vardır; orta genişlikte ders listesi, dar ekranda çalışma paneli de sütun olmaktan çıkar. Anlatım sütunu 480 pikselin altına inmez. Panel tercihleri profil ayarlarındaki `layout.ders` alanındadır; eski sürümler bu alanı yok sayar.
- **Örnekler:** `ornekler.ts`, panelde gösterilecek örneği dersin kendi içeriğinden seçer. Bir anlatım bölümünün izlemesi (`Section.izleme`) o bölümün kodunu kullanır; kod ikinci kez yazılmaz. Panelde anlatımdan farklı bir örnek ancak öğrenci seçince açılır.
- **Akış şeması:** `akis.ts` şemayı kodun kendisinden çıkarır. Yalnız tek döngülü ve turu yarıda kesilmeyen örneklerde gösterilir.
- **Odak modu:** Ana gezinme, durum çubuğu ve paneller gizlenir. Oturumluktur, tam ekrandan (F11) bağımsızdır. ESC önce odak modundan çıkar.

## Ana sayfa, laboratuvar merkezi ve etkileşimli dersler (0.9.1)

- **Ana sayfa:** `src/start/StartScreen.tsx` hemen çizilir; kayda göre değişen bölüm (`AnaIcerik.tsx`) ve hızlı pratik ayrı yüklenir. Editör yüklenmez.
- **Laboratuvar merkezi:** `src/labs/LabMerkezi.tsx`. "Örnekle başla" isteği `app/labOrnek.ts` ile oturum belleğinden bir kez okunur.
- **Kapaklar:** `src/lessons/kapaklar/` iki boy WebP ve bir kayıt dosyası tutar. Görseli değiştirmek için iki dosyayı yenilemek yeterlidir. Açıklamalar görselin içinde değil, gerçek metindedir.
- **Etkileşimli ders:** `src/lessons/etkilesim/`. `dersler.ts` hangi derste hangi konunun açılacağını söyler. `cpp.ts`, `asm.ts` ve `sql.ts` seçilen değerlerden kodu, adımları ve durumu birlikte üreten saf hesap modülleridir. `Etkilesim.tsx` oynatıcıdır, `Sahne.tsx` durumu çizer. Yalnız etkileşimi olan derste yüklenir.
- **Doğruluk:** C++ programları `tools/egitim/etkilesim-dogrula.mjs` ile gerçekten derlenir. Assembly sonuçları `sim8086.ts`, SQL sonuçları `tsql/genis.ts` ile birim testinde karşılaştırılır. Uygulama öğrenci kodu çalıştırmaz.
- **Menü tercihi:** `layout.menuDar` profil ayarındadır; eski sürümler yok sayar. Profil şeması değişmedi.
