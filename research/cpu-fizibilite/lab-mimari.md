# Gerçek 8086 laboratuvarı — mimari (0.6C.14E)

Durum: tasarım önerisi. Ürüne bağlanmadı. Prototip: `marty-prototip/src/lab.rs` (0.6C.14F.1).
Dayanak raporlar: 0029 (kısıtlı NASM), 0030 (yalıtım), 0031 (eğitim modeli karşılaştırması), 0032 (entegrasyon öncesi eksikler), 0033 (bu belgenin raporu).

## 1. Amaç ve iki kullanım biçimi

PraxByte'ta iki ayrı 8086 ortamı olacak. İkisi birbirinin yerine geçmez ve birbirini bozmaz.

| | A. Eğitim modu (var olan) | B. 8086 laboratuvarı (yeni) |
|---|---|---|
| Motor | `sim8086.ts` (TypeScript, arayüz sürecinde) | NASM 3.02 + MartyPC (Rust, arka uç) |
| İçerik | Dersler, hazırlanmış adım gösterimleri, alıştırmalar, proje değerlendirmeleri | Serbest Assembly kodu |
| Adres modeli | Kod adresi = komut sırası; veri DS:0200h'den, koddan ayrı | Gerçek bayt adresleri; kod ve veri aynı 1 MiB bellekte |
| Bitiş | Kod sonu, HLT, SP = FFFE iken RET; 5000 adım | Kod sonu, HLT (açıklamalı durum), adım/süre sınırı, kullanıcı durdurması |
| Belirsiz bayraklar | `null` (gösterilmez) | Gerçek işlemcinin bıraktığı değer (belgelenmemiş olduğu işaretlenir) |
| Değerlendirme | Ders sınamaları | Yok (serbest çalışma) |

**Kural 1.** Eğitim modu hiçbir koşulda laboratuvar motoruna bağlı değildir. NASM bulunamazsa ya da yalıtım kurulamazsa yalnız laboratuvar kapanır; dersler aynen çalışır.

**Kural 2.** Ders sınamaları sim8086 ile değerlendirilmeye devam eder. Laboratuvar sonuçları ders puanına girmez.

**Kural 3.** 0031'de belgelenen model farkları (CALL/INT ile yığına yazılan adres, kod etiketinin değeri, bölme hatası, boş kesme tablosu, geçersiz BCD girişinde DAA/DAS) arayüzde "Eğitim modelinde farklı" notuyla açıklanır. Laboratuvar, eğitim modeline uydurulmak için değiştirilmez.

**Kural 4.** Laboratuvarda BIOS, DOS, PIC, zamanlayıcı, ekran ya da disk yoktur. Bunlar varmış gibi gösterilmez:

- Kesme vektör tablosu boştur (0000:0000–0000:03FF sıfır).
- Kullanıcının kendi kurmadığı bir vektöre yapılan `INT n` çağrısında yürütme durur. Açıklama: "INT n için kesme vektörü tanımlı değil. Bu laboratuvarda BIOS ve DOS hizmetleri yoktur."
- Bu durdurma bir koruma kuralıdır, gerçek 8086 davranışı değildir. Gerçek işlemci 0000:0000'daki rastgele baytları yürütürdü; arayüz bu farkı açıkça söyler.
- HLT için 0032'deki `Durum::Durdu` açıklaması kullanılır.

**Kural 5.** Sanal portlar yalnız kullanıcının tanımladığı giriş kuyruklarıdır; fiziksel aygıt taklidi yapılmaz. Tanımlanmamış porttan okuma FFh döndürür ve olayda `tanimli: false` olarak işaretlenir.

## 2. Bileşenler

```mermaid
flowchart LR
  subgraph UI["React arayüzü (ana iş parçacığı)"]
    ED[Kod editörü] --> LV[Laboratuvar görünümü]
    LV --> ST[Durum deposu<br/>oturum + nesil süzgeci]
  end
  subgraph TA["Tauri arka ucu (Rust)"]
    CMD[lab_* komutları<br/>ince katman] --> REG[Oturum kayıt defteri<br/>en çok 1 oturum]
    REG --> W[Oturum iş parçacığı<br/>Machine + Journal + Ports]
    REG --> DS[Derleme servisi<br/>ayrı iş parçacığı]
    DS --> KUM[kum: AppContainer + Job Object]
    KUM --> NASM[(nasm.exe 3.02<br/>SHA-256 sabit)]
  end
  LV -- invoke --> CMD
  W -- "olay: lab://durum (sınırlı sıklık)" --> ST
  DS -- "Program (bayt + satır eşlemesi)" --> W
```

| Bileşen | Sorumluluk | Prototipteki karşılığı |
|---|---|---|
| Tauri komutları | Girdiyi doğrular, oturum kimliğini denetler, isteği oturum iş parçacığına iletir. Kendisi işlemci çalıştırmaz. | (Ürün işi) |
| Oturum kayıt defteri | Etkin oturum ve kimliği; açma ve kapatma; en çok bir laboratuvar oturumu | `lab::Lab` |
| Oturum iş parçacığı | `Machine`, `kanca::Journal`, `SharedPorts`, kesme noktaları, yürütme döngüsü | `lab::Oturum` iç döngüsü |
| Derleme servisi | Ön denetim + yalıtılmış NASM; iptal; sonuç kaynak sürümüyle etiketli | `nasm::assemble_cancel` + `kum` |
| Kaynak eşleme | Adres → satır ve satır → adres; komut uzunluğu | `nasm::Program.satirlar` |
| Geri adım geçmişi | Yazma kancası günlüğü + denetim noktaları; sınırlı | `kanca::Journal` (0.6C.14B.3) |

**Neden ayrı iş parçacığı?** Tauri komutları tokio havuzunda çalışır. İşlemci döngüsü uzun sürebilir (sonsuz döngü). Havuzda çalışırsa diğer komutları ve pencere olaylarını bekletir. Oturum başına bir işletim sistemi iş parçacığı vardır. Komutlar bu iş parçacığına bir kanal (`std::sync::mpsc`) üzerinden gider. Yanıt, isteğe özel tek kullanımlık kanaldan döner. React ana iş parçacığı hiçbir zaman işlemci adımı beklemez: `invoke` eşzamansızdır, yürütme sırasında gelen durum olaylardan okunur.

**Neden süreç içinde?** MartyPC saf Rust'tır ve dosya, ağ ya da süreç erişimi yapmaz. Bellek 1 MiB ile sabittir. Geçmiş sınırlıdır. Ayrı süreç ek yalıtım sağlamaz, ama başlatma maliyeti ve IPC karmaşıklığı getirir. NASM ise dış bir ikilidir ve yalıtılmış ayrı süreçte kalır (0030).

## 3. Oturum yaşam döngüsü ve durum makinesi

```mermaid
stateDiagram-v2
  [*] --> Kapali
  Kapali --> Bos: lab_ac
  Bos --> Derleniyor: assemble
  Hazir --> Derleniyor: assemble
  Duraklatildi --> Derleniyor: assemble
  Bitti --> Derleniyor: assemble
  Derleniyor --> Hazir: başarılı (yeni nesil, IP = giriş)
  Derleniyor --> Bos: hata / iptal (eski program geçersiz)
  Hazir --> Calisiyor: run / continue / run_to_cursor / step_over
  Duraklatildi --> Calisiyor: continue
  Calisiyor --> Duraklatildi: pause / kesme noktası / imleç / step_over hedefi
  Calisiyor --> Bitti: program sonu / HLT / BIOS yok / adım sınırı
  Hazir --> Duraklatildi: step_into / step_back
  Duraklatildi --> Duraklatildi: step_into / step_over / step_back
  Bitti --> Duraklatildi: step_back
  Calisiyor --> Hazir: stop (sıfırla)
  Duraklatildi --> Hazir: reset / stop
  Bitti --> Hazir: reset
  Bos --> Kapali: lab_kapat
  Hazir --> Kapali: lab_kapat
  Duraklatildi --> Kapali: lab_kapat
  Bitti --> Kapali: lab_kapat
  Calisiyor --> Kapali: lab_kapat (önce durdurur)
```

- **Kimlik ve nesil.** `oturum` (u64) laboratuvar her açıldığında artar. `nesil` (u32) her başarılı derleme ve sıfırlamada artar. Her yanıt ve olay `(oturum, nesil)` taşır.
  - Arka uç, yanlış oturum kimliğiyle gelen isteği `EskiOturum` hatasıyla reddeder.
  - Arayüz, nesli kendi bildiğinden küçük olan olayları atar. Böylece eski bir çalıştırmanın gecikmiş sonucu yeni programın ekranını bozamaz.
- **Derleme sürümü.** Her derleme isteği bir `kaynak_surumu` taşır. Derleme sürerken yeni istek gelirse eski derleme iptal edilir (AtomicBool), sonucu atılır.
- **Bitti** durumu bir hata değildir; neden `Durum` içinde açıklanır: `ProgramSonu`, `Durdu{IF}`, `KesmeVektoruYok(n)`, `AdimSiniri`.
- **İşlemci hatası.** MartyPC'den beklenmeyen bir hata gelirse oturum `Bitti(IslemciHatasi)` olur. Panic, oturum iş parçacığında `catch_unwind` ile yakalanır. Oturum kapatılır; uygulama çökmez.

## 4. Laboratuvar komutları (arka uç sözleşmesi)

Bütün komutlar `oturum` alır. Başarılı yanıt en az `{oturum, nesil, durum}` içerir. "Geçersiz" sütunundaki durumlarda komut makineyi değiştirmez ve `GecersizDurum{durum, komut}` döner.

| Komut | Girdi | Geçerli durumlar | Geçersiz | Sonuç |
|---|---|---|---|---|
| Assemble | kaynak, kaynak_surumu | Bos, Hazir, Duraklatildi, Bitti | Calisiyor (önce Stop) | Hazir + satır eşlemesi, uyarılar; ya da tanılar (ön denetim ve NASM ayrı) |
| Run | — | Hazir, Duraklatildi | Bos, Calisiyor, Bitti | Calisiyor; ilerleme olayları |
| Pause | — | Calisiyor | diğerleri (zararsız: `Etkisiz`) | Duraklatildi, komut sınırında |
| Continue | — | Duraklatildi | Bos, Bitti, Calisiyor | Calisiyor |
| Stop | — | Calisiyor, Duraklatildi, Bitti | Bos | Hazir (programın başı; geçmiş silinir) |
| Step Into | — | Hazir, Duraklatildi | Calisiyor, Bitti, Bos | 1 komut; değişen yazmaçlar ve bellek |
| Step Over | — | Hazir, Duraklatildi | aynı | CALL/INT ise dönüş adresine kadar yürütür (geçici kesme noktası, adım sınırlı); değilse Step Into |
| Step Back | — | Duraklatildi, Bitti | Bos, Calisiyor, Hazir (geçmiş yok) | 1 komut geri; geçmiş sınırına gelindiyse `GecmisSiniri` |
| Reset | — | Hazir, Duraklatildi, Bitti | Bos, Calisiyor | Program yeniden yüklenir; portlar başa sarılır; geçmiş silinir |
| Breakpoint | satır, açık/kapalı | Bos dışı her durum | komut olmayan satır: `KomutDegil` | Kesme noktası listesi (satır → adres) |
| Run to Cursor | satır | Hazir, Duraklatildi | komut olmayan satır, Bitti | Calisiyor; o adrese gelince Duraklatildi |
| Read Registers | — | Bos dışı | Calisiyor iken: son yayımlanan durum | 14 yazmaç + FLAGS |
| Read Memory | segment, ofset, uzunluk ≤ 4096 | Bos dışı | uzunluk > 4096, 1 MiB'ı taşan aralık | Bayt dizisi + bu aralıkta son adımda değişen ofsetler |
| Read Stack | sözcük sayısı ≤ 64 | Bos dışı | — | SS:SP'den yukarı sözcükler, her biri adresiyle |
| Read Flags | — | Bos dışı | — | 9 bayrak + belirsizlik işareti (son komut için) |
| Read Port Events | başlangıç sırası | Bos dışı | — | Sıra numaralı olaylar (giriş/çıkış, port, değer, tanımlı mı) |

Ek komutlar: `lab_ac`, `lab_kapat`, `port_girdisi_ayarla(port, bayt dizisi)` (yalnız Hazir durumunda), `iptal_derleme`.

**Hata türleri** (Türkçe açıklamalı, makine tarafından okunabilir kod):

| Kod | Anlamı |
|---|---|
| `EskiOturum` | İstek eski bir oturuma ait; reddedildi. |
| `GecersizDurum` | Komut bu durumda geçerli değil. |
| `DerlemeReddedildi` | Ön denetim reddetti; NASM çalıştırılmadı. Satır ve neden verilir. |
| `DerlemeHatasi` | NASM tanıları, kaynak satırına eşlenmiş. |
| `DerlemeSiniri` | Boyut, süre, bellek ya da disk sınırı aşıldı. |
| `YalitimYok` | NASM doğrulanamadı ya da yalıtım kurulamadı. Derleme yapılmadı; dersler etkilenmez. |
| `GecmisSiniri` | Daha eskiye dönülemez. |
| `AralikHatasi` | Bellek isteği geçersiz. |
| `KomutDegil` | Satırda komut yok (veri ya da boş satır). |
| `IslemciHatasi` | Beklenmeyen MartyPC hatası; oturum kapatıldı. |

## 5. Görsel hata ayıklama veri modeli

Arka uç ham sayı gönderir; biçimlendirme arayüzde yapılır. Biçimlendirme seçenekleri: onluk (işaretli/işaretsiz), onaltılık, ikilik. Bunun için her değer genişliğini taşır.

```text
Durum {
  oturum: u64, nesil: u32, adim: u64,          // adim: geçmişteki konum (Journal::pos)
  durum: "Bos"|"Hazir"|"Calisiyor"|"Duraklatildi"|"Bitti",
  neden?: { kod, aciklama },                    // Bitti ve Duraklatildi için
  yazmaclar: { ax, bx, cx, dx, sp, bp, si, di, cs, ds, es, ss, ip, flags },   // u16
  degisen: ["ax", "flags", ...],                // önceki adıma göre
  onceki?: Yazmaclar,                           // yalnız adım komutlarında
  bayraklar: { cf, pf, af, zf, sf, tf, if, df, of },   // bool
  belirsiz: ["af", ...],                        // son komutun tanımsız bıraktığı bayraklar
  satir?: u32,                                  // yürütülecek komutun kaynak satırı
  komut?: { adres_mantiksal: "CS:IP", adres_fiziksel: u32, baytlar: [u8], metin: string },
  bellek_degisen: [{ fiziksel: u32, eski: u8, yeni: u8 }],   // son adım, en çok 64 kayıt
  port_olay_sayisi: u32,
}
```

- **Alt yazmaçlar** (AH/AL vb.) arka uçtan ayrıca gönderilmez; arayüz u16'dan türetir. Böylece tek doğruluk kaynağı kalır.
- **Mantıksal ve fiziksel adres.** Arayüze `segment:ofset` ve `fiziksel = segment × 16 + ofset` birlikte verilir; fiziksel adres 20 bit ile sınırlıdır.
- **Bellek ve yığın.** Bellek görünümü isteğe bağlı aralıklarla okunur, tüm bellek aktarılmaz. Yığın görünümü SS:SP'den yukarı en çok 64 sözcüktür. Bir sözcük bir CALL'un dönüş adresiyse ve o adres bir kaynak satırına karşılık geliyorsa, sözcük "dönüş adresi → satır N" olarak işaretlenir.
- **Makine kodu.** `Program.satirlar` satır → adres ve uzunluk verir. Baytlar belleğin o anki içeriğinden okunur; kendini değiştiren kodda güncel baytlar görünür.

## 6. Yürütme döngüsü, iptal ve sınırlar

- **Dilimli yürütme.** Calisiyor durumunda iş parçacığı en çok 4096 komut ya da 8 ms'lik dilimler yürütür, hangisi önce dolarsa. Her dilim arasında kanaldaki komutlara (Pause, Stop, kapatma) bakar; ayrıca bir AtomicBool ile anında durdurma istenebilir. Ölçülecek hedef: Pause gecikmesi < 20 ms.
- **Kesme noktaları.** Fiziksel adres kümesi (`HashSet<u32>`), her komuttan önce denetlenir. REP ortasında denetlenmez.
- **Adım sınırı.** Tek çalıştırmada varsayılan olarak en çok 50 milyon komut (yaklaşık 10 s); aşılırsa `Bitti(AdimSiniri)`. Kullanıcı devam edebilir.
- **Geçmiş sınırı.** `kanca::Journal` ve `Policy::DropOldest` kullanılır. Varsayılan en çok 1 000 000 adım ve en çok 1 000 000 bellek yazma kaydıdır (kayıt başına 4 bayt). Ölçümü 0034'te.
- **Kapanış.** `lab_kapat`, iş parçacığına kapatma iletisi gönderir ve iş parçacığının bitmesini (`join`) en çok 1 s bekler. Makine, geçmiş ve portlar o iş parçacığıyla birlikte bırakılır. Pencere kapanırken de aynı yol çalışır.

## 7. Performans mimarisi

- Laboratuvar açılmadan `Machine` oluşturulmaz ve NASM başlatılmaz.
- NASM her derlemede ayrı bir yalıtılmış süreçte çalışır; sürekli açık bir süreç tutulmaz. Derleme süresi yaklaşık 110–150 ms'dir (0030, 0032).
- Adım başına aktarım: yazmaçlar, değişenler ve son adımın bellek değişiklikleri; 1 KiB'ın altında. 1 MiB bellek hiçbir zaman toplu aktarılmaz.
- Calisiyor durumunda durum olayları en çok 10 Hz sıklıkla yayımlanır, yalnız özet içerir. Ayrıntı Duraklatildi anında istenir.
- Geçmiş sınırlıdır; bellek maliyeti 0034'te ölçülür.
- K24 ve K32 değişmez. Laboratuvar, editör gibi ayrı bir ölçüm konusudur: "laboratuvar açıkken ilave bellek" ve "laboratuvardan dönüş belleği" olarak ayrı ölçülür. Boşta bellek ölçümü laboratuvar kapalıyken yapılır, laboratuvar K24 sınırlarını etkilemez.

## 8. Güvenlik sınırları

| Sınır | Önlem |
|---|---|
| Kullanıcı kaynağı → NASM | Ön denetim, sözdizimi çözümleyip yeniden yazarak çalışır (yalnız düzenli ifade kullanmaz). Önişlemci, dosya yönergeleri ve 32 bit kapalıdır. Kaynak, satır, çıktı ve TIMES sayısı sınırlıdır. |
| NASM süreci | İşe özel ve yeteneksiz AppContainer, Job Object (bellek, süre, tek süreç, alt süreç yasağı), SHA-256 doğrulaması, 16 MiB disk gözetimi (0030, 0032) |
| Yalıtım kurulamazsa | Derleme reddedilir; yalıtımsız çalıştırmaya geri dönülmez. |
| İşlemci çekirdeği | Süreç içinde; dosya, ağ ya da süreç erişimi yok. 1 MiB bellek, sınırlı geçmiş, adım sınırı. Panic yakalanır. |
| Arayüz → arka uç | Her komut girdisi doğrulanır (aralık uzunluğu, satır numarası, port numarası); eski oturum reddedilir. |
| Çökme sonrası | Uygulama açılışında `kum::artiklari_temizle` çağrılır (0032). |

## 9. Lisans ve dağıtım

Kaynaklar: sabitlenmiş sürümlerin resmi dağıtımlarındaki lisans dosyaları.

- NASM 3.02 için `nasm-3.02-win64.zip` içindeki `LICENSE` (nasm.us resmi yayın sunucusu).
- MartyPC `05c0d088` için depodaki `LICENSE` ve `Cargo.toml` (github.com/dbalsom/martypc).

| Bileşen | Lisans | Yükümlülükler (özet) |
|---|---|---|
| NASM 3.02 | BSD-2-Clause ("Copyright 1996-2025 the NASM Authors") | İkili dağıtımda telif bildirimi, koşullar ve sorumluluk reddi belgelerde yer almalı. Kaynak kodu sunma zorunluluğu yok. |
| MartyPC (marty_core) | MIT ("Copyright 2022-2026 Daniel Balsom") | Telif ve izin bildirimi dağıtıma eklenmeli. Değiştirilmiş kaynağı yayımlama zorunluluğu yok. |
| MartyPC bağımlılıkları (prototipte 142 paket) | Çoğu "MIT OR Apache-2.0", MIT, Zlib, BSD-3; ayrıca `libbz2-rs-sys` (bzip2-1.0.6), `zstd-sys` (BSD-3 ve BSD-2), Apache-2.0 (`lzma-rust2`, `zopfli`) | Hepsi izin veren (permissive) lisanslar. Apache-2.0 paketleri için NOTICE dosyası varsa korunmalı. Bildirimler `cargo about` ya da benzeri bir araçla otomatik toplanmalı. |

**Değerlendirme** (hukuki görüş değildir):

- **Uyumluluk.** BSD-2 ve MIT, PraxByte hangi lisansla yayımlanırsa yayımlansın (MIT, Apache-2.0, GPL ya da kapalı) birlikte kullanılabilir. Projenin ana lisansı henüz seçilmedi (README); bu belge seçim yapmaz.
- **MartyPC yamaları.** `yama/01-sanal-port`, `02-hafif-cekirdek` ve `03-yazma-kancasi` toplam 228 satırdır. MIT değiştirilmiş kaynağı yayımlamayı zorunlu tutmaz. Yine de açık kaynak yayında yamaların depoda kalması ve mümkünse MartyPC'ye öneri olarak gönderilmesi önerilir (gönderim kullanıcı kararıdır).
- **Üçüncü taraf bildirimleri.** Kurulumla birlikte bir `THIRD_PARTY_NOTICES` dosyası ve uygulama içinde "Lisanslar" sayfası gerekir. NASM'in `LICENSE` dosyası nasm.exe'nin yanına konmalı.
- **İkili dağıtım.** nasm.exe (1,9 MB) uygulamayla birlikte dağıtılır. ndisasm.exe gerekmez ve dağıtılmaz. İmza durumu için 0032 §5'e bakın.
- **Çevrimdışı kullanım.** Ne NASM ne MartyPC ağ, hesap ya da lisans sunucusu ister; bu ilkeyle uyumlu.
- **Kurulum boyutu.** Ek yük: nasm.exe yaklaşık 1,9 MB. MartyPC çekirdeği Rust ikilisine gömülür; prototip ikilisinin tamamı 3,4 MB'tır, ürün ikilisindeki gerçek artış ölçülmelidir.
- **Belirsizlik.** `libbz2-rs-sys` lisansının (bzip2-1.0.6) ve bağımlılıkların NOTICE gereklerinin tam listesi, yayından önce bir araçla doğrulanmalı. MartyPC'nin kullanılmayan özelliklerini (zip, lzma, zstd) kapatmak bağımlılık sayısını azaltabilir; bu denenmedi.

## 10. Uygulama sırası

1. **0.6C.14F.1** — `lab.rs` prototipi (bu belgenin 3, 4 ve 6. bölümleri), araştırma klasöründe, sınamalarla.
2. **0.6C.14F.2** — `INT n` boş vektör koruması, Step Over için CALL/INT çözümleme, bayrak belirsizlik tablosu (sim8086'dan alınabilir), yığında dönüş adresi işaretleme.
3. **0.6C.14G** — `apps/desktop/src-tauri` içinde ayrı bir modül (`lab/`) ve `lab_*` komutları. Özellik bayrağıyla kapalı başlar. NASM ikilisi ve lisans dosyası kaynaklara eklenir. Açılışta `artiklari_temizle` çağrılır.
4. **0.6C.14H** — Arayüz: laboratuvar ekranı (ayrı rota). Bellek ölçümü K24/K32 yöntemiyle ayrı yapılır.
5. Yayın öncesi: imza kararı, üçüncü taraf bildirimleri, kurumsal Windows denemesi (AppLocker/WDAC).

## 11. Sınama stratejisi

| Katman | Sınama |
|---|---|
| İşlemci doğruluğu | SingleStepTests (sst), çekirdek sınamaları, ileri–geri–ileri (geri_adim, kanca), riskler (TF, SMC, kuyruk, HLT) — var olan |
| Derleme | `tests/nasm.rs` (ön denetim, eşleme, sınırlar), `tests/kum.rs` (yalıtım, disk, çökme) — var olan |
| Eğitim modeli farkları | `tests/egitim.rs` (A–H sınıflandırması); ders değişikliklerinde yeniden çalıştırılır |
| Oturum ve komut sözleşmesi | `tests/lab.rs` (0.6C.14F.1): her komutun geçerli ve geçersiz durumları, eski oturum ve nesil reddi, durdurma gecikmesi, geçmiş sınırı, art arda açma ve kapatma |
| Tauri komutları | Ürün aşamasında: komut katmanı için birim sınamaları; arayüz için tarayıcı sınamaları |
| Performans | Oturum açma, derleme, adım, geri adım, durdurma gecikmesi, geçmiş belleği; ürün içinde K24/K32 yöntemiyle |

## 12. Açık kararlar (kullanıcı)

1. Laboratuvarın kod düzeni. Öneri: tek kesimli .COM benzeri düzen (CS = DS = ES = SS, ORG 100h, SP = FFFEh). Alternatif: ayrı veri kesimi. Bu, ders örneklerinin laboratuvara "aç" düğmesiyle aktarılmasını etkiler.
2. Boş kesme vektörüne yapılan `INT` çağrısında durdurma koruması (öneri: açık, bilgilendirmeyle) ya da gerçek davranış (0000:0000'a sıçrama).
3. NASM imzası ve dağıtım biçimi (0032 §5).
4. PraxByte'ın ana lisansı (bu belge seçmez).
5. MartyPC yamalarının MartyPC'ye gönderilmesi.
6. Laboratuvarın hangi derste ve hangi ilerleme noktasında açılacağı (müfredat kararı).

**Güncelleme (0.6C.14F.2, 19.12.2026, K46).** 1. ve 2. kararlar verildi: tek kesimli .COM benzeri düzen, varsayılan ORG 100h; boş kesme vektöründe açıklamalı durdurma (PraxByte eğitim tercihi). Geri adım geçmişi varsayılanı 100 000 adım. 3–6 açık kalır. Uygulama ve ölçümler: Raporlar/0035.
