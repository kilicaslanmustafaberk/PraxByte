# Yerel yapay zekâ öğretmeni | Araştırma ve teknik hazırlık

23.12.2026. Durum: **araştırma**. Model indirilmedi, çalışma ortamı kurulmadı, uygulamaya kod eklenmedi. Bu belge aday önerir; seçim kullanıcınındır. "Yapay zekâ eğitimi" (ders konusu) bundan ayrı bir iştir.

## Kısa sonuç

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
