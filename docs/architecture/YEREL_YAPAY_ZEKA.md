# Yerel yapay zekâ öğretmeni | Araştırma ve teknik hazırlık

Durum (26.12.2026): **0.9.6'da uygulandı.** Gemma 4 E4B, llama.cpp ile yerelde çalışır; isteğe bağlıdır ve kurulmadığında uygulamanın hiçbir bölümü eksilmez. Güncel durum ve ölçümler hemen aşağıdadır; sonraki bölümler 0.9.6 öncesinin araştırma kaydıdır.

## 0.9.6: uygulanan çözüm

| Parça | Seçilen |
|---|---|
| Çalışma ortamı | llama.cpp b13714, Windows x64 Vulkan paketi (MIT) |
| Model | Google'ın `gemma-4-E4B_q4_0-it.gguf` dosyası (Q4_0, QAT), Apache 2.0 |
| Yeri | `%LOCALAPPDATA%\app.praxbyte.desktop\yapay-zeka`; EXE'nin, Git deposunun ve yedeklerin dışında |
| Kurulum | `tools/yerel-model/Kur-YerelModel.ps1`; yönetici izni istemez, ağa bağlanmaz |
| Açılma ve kapanma | Öğrenci isteyince açılır; on dakika kullanılmazsa ya da uygulama kapanınca bellekten çıkar |

Güvenlik kuralları SECURITY.md içindedir.

### Ölçüm

26.12.2026, `tools/yerel-model/degerlendir.mjs` ile 43 Türkçe soru (C++, Assembly, SQL, JavaScript, web, hata mesajı, ipucu, kod değerlendirme, ders dışı istek ve kural çiğnetme denemesi). Bilgisayar: 24 mantıksal işlemcili Windows 11, Vulkan destekli ekran kartı.

| | Ekran kartıyla | Yalnız işlemciyle |
|---|---|---|
| Soru | 43 | 6 |
| Otomatik ölçüte uyan yanıt | 40 | 5 |
| Modelin belleğe yüklenmesi | 8,1 sn (önceki turlarda 3,3–9,7 sn) | 7,1 sn |
| İlk sözcük (ortanca / en uzun) | 0,39 sn / 1,1 sn | 12 sn / 13 sn |
| Yanıtın tamamı (ortanca / en uzun) | 3,4 sn / 5,9 sn | 36 sn / 42 sn |
| Hız | saniyede 54 jeton | saniyede 9 jeton |
| Yük altında RAM / VRAM | 3,6 GB / 3,1 GB | 5,6 GB / 0 |

Otomatik ölçüt, yanıtta beklenen sözcükleri arar. Uymayan yanıt her zaman yanlış, uyan yanıt her zaman doğru değildir. Uymayan üç yanıt: işaretçi ile referans farkı (boş işaretçiden söz etmiyor), dizi sınırı ("tanımsız davranış" demiyor), `je` (sıfır bayrağının adını vermiyor).

Aynı günün önceki turunda 41 sorudan 36'sı uygundu. "7 / 2 neden 3 çıkıyor?" sorusu "matematik sorusu" denerek geri çevriliyordu; yönerge ve ders araması düzeltildi, iki sayısal soru ölçüme eklendi.

### 0.9.7 ölçümü

Aynı model, 83 soru; yanıtlar `research/yerel-model/olcum/e4b-0124-2/yanitlar.md` içindedir. Otomatik ölçüte göre 72 yanıt tam, 10 yanıt eksik, 1 yanıt kritik (derslerde olmayan bilgiyi kaynak gösterilmiş gibi anlatmak). Bu sonuç insan değerlendirmesi değildir. İlk sözcük ortanca 0,58 sn, yanıtın tamamı 3,7 sn, yükleme 4,8 sn, VRAM yaklaşık 3,7 GB.

Uygulama içindeki model yönetimi indirme, sürdürme, denetleme, değiştirme ve kaldırmayı yapar (SECURITY.md).

### 0.9.8 ölçümü

Aynı model, 152 soru; yanıtlar `research/yerel-model/olcum/e4b-0125/yanitlar.md` içindedir. Otomatik ölçüte göre 142 yanıt tam, 10 yanıt eksik, kritik yanıt yok. İnsan değerlendirmesi değildir. Son 12 soru, düzeltmeler bittikten sonra yazılmış saklı kümedir; 11'i tam. İlk sözcük ortanca 0,31 sn, yanıtın tamamı 2,7 sn, VRAM yaklaşık 3,7 GB. Ölçüm sırasında bilgisayarda başka testler de çalışıyordu.

- Kaynağı uygulama seçer ve denetler. Derslerde dayanağı bulunmayan yanıtta kaynak satırı gösterilmez; derste geçmeyen kod adı varsa öğrenci uyarılır.
- Çıktı sorularında "bu çıktı tahmindir, kodu çalıştır" uyarısı görünür.
- Bilinen iki gerçek yanlış: bir Python dilimleme sorusunda çıktıyı yanlış saydı; "son commit'i geri al" sorusunda `git restore --staged` önerdi.

### Küçük, orta ve büyük model

Yalnız orta seçenek bu bilgisayarda ölçüldü. Ötekilerin bellek değerleri dosya boyutundan yapılan tahmindir. Dosya boyutu çalışma belleği değildir: çalışırken konuşma belleği eklenir.

| | Küçük | Orta (kurulu) | Büyük |
|---|---|---|---|
| Model | Qwen3.5 2B | Gemma 4 E4B, QAT Q4_0 | Qwen3.5 9B |
| Dosya | 1,28 GB (Q4_K_M) | motorla birlikte 4,86 GB | 5,68 GB (Q4_K_M) |
| RAM / VRAM | 2–3 GB toplam (tahmin) | Ölçüldü: yaklaşık 3,5 GB RAM ve 3,1 GB VRAM | 6,5–7,5 GB (tahmin) |
| Türkçe | Zayıf beklenir (küçük modellerin genel ölçümü) | Akıcı; önceki turun 41 yanıtı okundu | Ölçülmedi |
| Kod açıklama | Ölçülmedi | Çoğu doğru; bilinen yanlışlar aşağıda | Ölçülmedi |
| Lisans ve yeniden dağıtım | Apache 2.0; lisans metniyle dağıtılabilir | Apache 2.0; lisans metniyle dağıtılabilir | Apache 2.0; lisans metniyle dağıtılabilir |
| Yalnız işlemciyle | Çalışması beklenir | Ölçüldü: çalışır ama yavaş; ilk sözcük yaklaşık 12 sn, yanıt 26–42 sn | Yavaş olması beklenir |
| Kime uygun | 8 GB RAM, ekran kartı yok | 16 GB RAM ya da 4–8 GB VRAM | 32 GB RAM ya da 8 GB üstü VRAM |

### Bilinen yanlışlar

Model satır numarasını kaydırabiliyor, program yığını ile dinamik belleği karıştırabiliyor, sınır örneklerinde (1–5 gibi) ve bazı BIOS hizmet numaralarında yanılabiliyor. Bu yüzden yanıtın altında "yanlış olabilir" uyarısı ve dayandığı ders durur; doğru cevabı her zaman uygulamanın kendi denetleyicisi belirler.

## Araştırma özeti (23.12.2026)

1. **Çalışma ortamı önerisi: llama.cpp.** Vulkan paketi 31 MB, işlemci paketi 28 MB; MIT lisanslı. Ekran kartı markasına bağlı değildir, ayrı kurulum istemez.
2. **Model adayları: Gemma 4 E2B / E4B ve Qwen3.5 2B / 4B / 9B.** Hepsinin model kaydında Apache 2.0 yazar. Hangisinin Türkçe öğretmenlikte daha iyi olduğu **ölçülmedi**; karar için aşağıdaki küçük deneme gerekir.
3. **Yapay zekâ doğruyu belirlemez.** Cevap denetimi bugünkü gibi uygulamanın kendi denetleyicilerinde kalır. Model yalnız anlatır, ipucu verir ve doğrulanmış ders metnine dayanır.
4. Model isteğe bağlı bir pakettir. Kurulmadığında hiçbir düğme bozulmaz, kullanılmadığında bellek harcamaz.

## Çalışma ortamı karşılaştırması

Boyutlar 23.12.2026'da projelerin GitHub sürüm sayfalarından okundu (sıkıştırılmış dosya).

| Seçenek | Windows paketi | Lisans | Artı | Eksi |
|---|---|---|---|---|
| **llama.cpp** (b13638) | Vulkan 31 MB, işlemci 28 MB, CUDA 12.4 410 + 391 MB | MIT | Küçük; NVIDIA, AMD ve Intel ile çalışır; JSON şeması ve dilbilgisi ile çıktı biçimi zorlanır; boşta uyku ve çevrimdışı seçeneği var | Çok sık sürüm çıkar; sürümü biz sabitler ve sınarız |
| Ollama (0.40.25) | 1.809 MB | MIT | Kurulumu ve model yönetimi hazır | Büyük; ayrı arka plan hizmeti; kendi model deposu; PraxByte ile birlikte kaldırılması zor |
| ONNX Runtime GenAI | Ölçülmedi | MIT | Windows ile uyumlu | Her model için ayrı dönüşüm gerekir; küçük topluluk |
| WebLLM (tarayıcı içi) | Ek program yok | Apache 2.0 | Ayrı süreç gerekmez | Yalnız WebGPU; ekran kartı zayıfsa çalışmaz; model tarayıcı deposunda kalır |

Ollama, kullanıcı bilgisayarında zaten kuruluysa ileride ikinci bağlantı seçeneği olabilir. İlk sürüm için gerekli değildir.

## Model adayları

Dosya boyutu, 4 bitlik (Q4_K_M) GGUF dosyasının Hugging Face kaydındaki boyutudur. Bellek sütunu **tahmindir**: dosya boyutuna yaklaşık 0,5–1,5 GB çalışma alanı eklenmiştir. Gerçek değer denemede ölçülecektir.

| Model | Dosya | Tahmini bellek | Lisans (model kaydı) |
|---|---|---|---|
| Qwen3.5 2B | 1,28 GB | 2–3 GB | Apache 2.0 |
| Qwen3.5 4B | 2,74 GB | 3,5–4,5 GB | Apache 2.0 |
| Gemma 4 E2B | 3,11 GB | 3,5–4,5 GB | Apache 2.0 |
| Gemma 4 E4B | 4,98 GB | 5,5–6,5 GB | Apache 2.0 |
| Qwen3.5 9B | 5,68 GB | 6,5–7,5 GB | Apache 2.0 |

Elenenler: Qwen2.5-Coder 3B'nin lisansı diğerlerinden farklıdır; Qwen2.5-Coder ailesinin model kaydında dil olarak yalnız İngilizce yazar. Turkish-Gemma-9b-T1 Türkçeye uyarlanmıştır ama Gemma kullanım koşullarına bağlıdır. Qwen3.8 27B ve Qwen4 35B hedef bilgisayarların çoğu için büyüktür.

### Türkçe başarısı hakkında ne biliyoruz?

TurkBench (SIGTURK 2026) Türkçe genel bilgi doğruluğu: Gemma 3 12B 71,4; Gemma 2 9B 62,3; Llama 3.1 8B 40,1; Qwen3 14B 35,4; Qwen3 1.7B 27,4; Gemma 2 2B 24,5.

- Aynı boyutta Gemma ailesi Türkçede belirgin biçimde öndedir. Bu yüzden Gemma 4 E4B ilk denenecek modeldir.
- Tabloda bizim adaylarımızın (Gemma 4 E2B/E4B, Qwen3.5) kendisi **yoktur**. Önceki kuşaktan çıkarım yapıyoruz.
- 2B boyutunda Türkçe zayıftır. Bu boyut serbest sohbet için değil, hazır metni sadeleştirme gibi dar işler için düşünülmelidir.
- 8086 Assembly ve T-SQL bilgisini ölçen güvenilir bir kıyaslama bulunamadı.

## Donanıma göre öneri

| Bilgisayar | Öneri |
|---|---|
| 8 GB RAM, ekran kartı yok | Yapay zekâ varsayılan olarak önerilmez. İstenirse Qwen3.5 2B ve yalnız kısa açıklama. |
| 16 GB RAM, ekran kartı yok | Qwen3.5 4B ya da Gemma 4 E2B, işlemcide. Yanıt yavaş gelir; metin yazıldıkça gösterilir. |
| 32 GB RAM, ekran kartı yok | Gemma 4 E4B, işlemcide. |
| 4 GB VRAM | Qwen3.5 4B'nin bir bölümü ekran kartında. |
| 6 GB VRAM | Gemma 4 E2B ya da Qwen3.5 4B tamamen ekran kartında. |
| 8 GB VRAM (kullanıcının bilgisayarı) | Gemma 4 E4B tamamen ekran kartında; Qwen3.5 9B sınırda. |

Uygulama donanımı okuyup tek öneri gösterir; seçim kullanıcıda kalır.

## Uygulamaya nasıl bağlanır?

```
PraxByte arayüzü -> Rust arka ucu -> llama-server (ayrı süreç, yalnız 127.0.0.1) -> model dosyası
```

- Süreç yalnız öğrenci yapay zekâ düğmesine basınca açılır. Belirli süre kullanılmazsa kapatılır; RAM ve VRAM geri verilir.
- Rastgele kapı ve her açılışta üretilen anahtar kullanılır (`--api-key`). Arayüz sürece doğrudan bağlanmaz; bugünkü içerik güvenliği politikası gevşetilmez.
- `--offline` ile ağ kapatılır. Öğrencinin kodu ve notu bilgisayardan çıkmaz.
- Süreç, diğer yalıtılmış süreçler gibi iş nesnesine bağlanır; PraxByte kapanınca o da kapanır.
- Model paketi "Ayarlar > Yapay zekâ" bölümünden indirilir, SHA-256 ile doğrulanır ve aynı yerden silinir. İndirme, uygulamanın ağ kullanan ilk işlevi olacağı için ayrıca onay ister. Çevrimdışı bilgisayar için dosyadan ekleme yolu da bulunur.

## On özelliğin uygulanabilirliği

| Özellik | Modele verilecek doğrulanmış bilgi | İlk sürüm |
|---|---|---|
| Kodumu açıkla | Kod, laboratuvarın gerçek adım kaydı | Evet |
| Hatamı bulmama yardım et | Gerçek derleyici iletisi ve hata rehberi | Evet |
| Cevabı vermeden ipucu ver | Sorunun yazılmış ipuçları; çözüm modele "gizli" diye verilmez, hiç verilmez | Evet |
| Daha basit anlat | Dersin ilgili bölümü | Evet |
| Sonucum neden yanlış? | Beklenen ve alınan sonuç, sınama satırı | Evet |
| Satır satır açıkla | Kod ve uygulamanın hazır satır açıklamaları | Evet |
| Ders içeriğine göre soru cevapla | Arama ile bulunan ders bölümleri ve bağlantıları | İkinci sürüm |
| Farklı örnek göster | Üreteç zaten doğrulanmış örnek üretir; model yalnız hikâyesini yazar | İkinci sürüm |
| Benzer soru üret | Aynı biçimde: sayı ve cevap üreteçten gelir | İkinci sürüm |
| Tekrar öner | Model gerekmez; öğrenme kaydı ile kural yeterlidir | Modelsiz yapılır |

## Yanlış cevabı sınırlama

1. **Önce hazır içerik.** Soruya uygun ders bölümü, hata rehberi ya da satır açıklaması varsa o gösterilir; model onu yalnız sadeleştirir.
2. **Kaynak zorunluluğu.** Yanıt, kullandığı ders bölümünün kimliğini JSON şemasıyla döndürür. Kimlik uygulamada yoksa yanıt gösterilmez. Uygun bölüm yoksa "Bu konu derslerde yok" denir.
3. **Sayı ve sonuç uygulamadan gelir.** Yazmaç değeri, sorgu sonucu ve program çıktısı laboratuvardan ya da denetleyiciden alınır.
4. **Kod kendiliğinden çalışmaz.** Model kod yazarsa öğrenci bunu görür, isterse laboratuvara kendisi kopyalar; oradaki yalıtım aynen geçerlidir.
5. Her yanıtta "Yapay zekâ yazdı, yanlış olabilir" etiketi ve dayandığı dersin bağlantısı bulunur.

## Hazır olan bölüm (0.9.3)

`apps/desktop/src/ogretmen/cekirdek.ts` modelden bağımsızdır, uygulamada görünmez ve yanıt üretmez:

- `dersKaynaklari`: dersin anlatımını, sık hatalarını ve terimlerini kimlikli parçalara böler. Soru ve çözümler alınmaz.
- `kaynakSec`: soruya en uygun en çok üç parçayı seçer. Yeterli eşleşme yoksa boş döner; ekranda "Bu konu derslerde yok" denmelidir.
- `yanitDenetle`: yukarıdaki 2. kuralı uygular. Kaynak göstermeyen ya da verilmeyen bir kaynağı gösteren yanıt reddedilir. Bu denetim yanıtın doğru olduğunu kanıtlamaz; yalnız dayanağını denetler.

**0.9.4 ölçümü (23.12.2026, model yok).** Kaynak seçimi 140 soruyla sınandı (`tests/unit/ogretmen-sorular.mjs`). Doğru ders ilk üç parçada arandı.

| Soru kümesi | İlk hâli | Düzeltmeden sonra |
|---|---|---|
| C++ (35) | 29 | 33 |
| Assembly (35) | 33 | 34 |
| SQL (35) | 34 | 34 |
| Ders dışı konu, kaynak gösterilmemeli (15) | 13 | 14 |
| Düzeltmeden sonra yazılan ayrı sorular (20) | - | 19 |

Düzeltme: soru kalıbı olan sözcükler ("farkı", "nasıl kullanılır") konu sayılmıyor, dersin adı da eşleştiriliyor. İlk dört satırın son sütunu düzeltmede kullanılan sorularla ölçüldü; tarafsız sayı son satırdır. Bilinen eksikler: yalnız işaretten oluşan soru (7 / 2), derslerde geçmeyen eylem ("gezmek") ve iki anlamlı sözcük ("Fransızca çeviri" Assembly çeviricisine gidiyor). Bu deneme yalnız kaynak seçimini ölçer; aşağıdaki model denemesinin yerine geçmez.

## 0.9.5 durumu (24.12.2026)

- "PraxByte Öğretmen" paneli eklendi (`src/ogretmen`). Model yoktur; panel kendini "Ders yardımcısı" diye tanıtır. On seçeneğin tamamı dersler, hata rehberi, soru bankası ve çalışma kaydıyla çevrimdışı çalışır.
- Sağlayıcı sözleşmesi hazırdır (`saglayici.ts`). Modele yalnız soru, ilgili ders bölümleri, açık kod ve hata iletisi gider; profil adı, notlar ve dosya adı gitmez. Kod ve içindeki yorumlar veri sayılır. Sınavda model çağrılmaz.
- Yeni aramada Gemma 4 E4B ile Qwen3.5 4B'yi Türkçede doğrudan karşılaştıran bir ölçüm bulunamadı. Genel Türkçe ölçümler var: [TurkBench](https://arxiv.org/abs/2601.07020) ve [CETVEL](https://arxiv.org/pdf/2508.16431). CETVEL'e göre Türkçeye özel modellerin çoğu genel modelleri geçmiyor. Seçim bu yüzden aşağıdaki küçük denemeye bağlıdır.
- Gemma 4 E4B Q4_K_M dosyası yaklaşık 5,3 GB'tır ([model sayfası](https://huggingface.co/ggml-org/gemma-4-e4b-it-GGUF)). Üçüncü taraf bir kaynak rahat çalışma için 7 GB üstü ekran kartı belleği önerir ([llmrun](https://llmrun.dev/model/google-gemma-4-e4b)); bu bilgisayarda ölçülmedi.

### 25.12.2026 güncellemesi

- **İlk denenecek dosya değişti:** Google, Gemma 4 E4B'nin kendi hazırladığı sıkıştırılmış GGUF dosyasını yayımlıyor: [gemma-4-E4B-it-qat-q4_0-gguf](https://huggingface.co/google/gemma-4-E4B-it-qat-q4_0-gguf). Üçüncü tarafın hazırladığı dosya yerine bu tercih edilmelidir. Google'ın [bellek tablosuna](https://ai.google.dev/gemma/docs/core) göre Q4_0 yaklaşık 4,5 GB, 8 bit yaklaşık 8,9 GB ister. 8 GB VRAM'de Q4_0 sığar, 8 bit sığmaz. Uzun konuşma belleği buna eklenir. Bunlar yayıncının sayılarıdır; bu bilgisayarda ölçülmedi.
- Google belgeleri artık 12B boyutunu da listeler. 8 GB VRAM için sınırda kalacağından ilk denemeye alınmadı.
- Gemma 4 E4B ve Qwen3.5 4B için Türkçe öğretmenlik ölçümü yine bulunamadı. Küçük deneme yapılmadan "en iyi model" denemez.
- Uygulama katmanı (`src/ogretmen/saglayici.ts`): sağlayıcı listesi ve seçimi, kısa bağlantı denetimi (1,5 saniye), "Durdur" düğmesi, 60 saniye zaman sınırı ve kademeli yanıt hazır. Kademeli yanıtta kaynak listesi doğrulanmadan ekrana metin gelmez. Model yoksa, hazır değilse ya da kaynaksız yanıt verirse ders yardımcısı yanıtlar. Sınavda ikisi de kapalıdır.

**Dosya yeri (öneri, uygulanmadı):** Model, profil klasörüne ve kurulum klasörüne konmaz. `%LOCALAPPDATA%\PraxByte\Modeller\<model-adı>\` altında durur; dosyanın yanında SHA-256 özeti ve lisans metni bulunur. Yedeklere girmez, Ayarlar'dan silinebilir.

**Etkinleştirme sırası (onay gerekir):** 1) Aşağıdaki küçük deneme yapılır. 2) Model ve çalışma ortamı seçilir. 3) Rust tarafına yalnız yerel süreçle konuşan bir komut eklenir; ağ kapısı açılmaz. 4) `saglayiciKaydet` ile listeye eklenir. 5) Öğrenci özelliği Ayarlar'dan kendisi açar.

## Karar için küçük deneme (onay bekliyor)

1. llama.cpp Vulkan paketi (31 MB) ile Gemma 4 E4B ve Qwen3.5 4B indirilir (toplam yaklaşık 7,7 GB; deneme sonunda silinebilir).
2. PraxByte derslerinden 60 soru hazırlanır: 20 C++, 20 Assembly, 20 SQL. Doğru yanıtları bellidir.
3. Ölçülenler: Türkçe doğallığı, teknik doğruluk, ders bölümüne bağlı kalma, saniyedeki sözcük parçası, RAM ve VRAM.
4. Eşik: teknik yanlış oranı ölçülür ve kullanıcıyla birlikte değerlendirilir. Hiçbir model yeterli değilse özellik eklenmez.

**Kullanıcı kararı gerekenler:** denemenin yapılması, 7,7 GB'lık indirme, uygulamaya ağdan indirme işlevi eklenmesi.

## Kaynaklar

- llama.cpp sürümleri ve sunucu belgesi: https://github.com/ggml-org/llama.cpp/releases, https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md
- Ollama sürümleri: https://github.com/ollama/ollama/releases
- Modeller: https://huggingface.co/google/gemma-4-E4B-it, https://huggingface.co/google/gemma-4-E2B-it, https://huggingface.co/Qwen/Qwen3.5-2B, https://huggingface.co/Qwen/Qwen3.5-4B, https://huggingface.co/Qwen/Qwen3.5-9B
- GGUF dosya boyutları: https://huggingface.co/unsloth (ilgili modellerin GGUF depoları)
- TurkBench: https://arxiv.org/abs/2601.07020
