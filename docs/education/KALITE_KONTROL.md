# Eğitim içeriği kalite kontrolü

Testlerin geçmesi eğitimin doğru olduğu anlamına gelmez. Otomatik denetim yapıyı ve tutarlılığı korur; teknik anlam, öğreticilik ve anlamsal tekrar insan veya bağımsız inceleme gerektirir.

## Otomatik denetim

Çalıştırma: `node tools/egitim/kalite.mjs` (özet ve liste) ve `npm test` (apps/desktop, `tests/unit/egitim-kalite.test.mjs`). Test, her denetimin bozuk veriyle gerçekten tetiklendiğini de sınar.

| Denetim | Sonuç |
|---|---|
| Eksik, geçersiz veya yinelenen kimlik; dil/modül/konu öneki uyumu | hata |
| Kırık konu bağlantısı (ön bilgi, ilgili konu, birleşik uygulama, proje) | hata |
| Ön bilginin önerilen sırada sonra gelmesi, döngüsel ön koşul | hata |
| Eksik başlık, öğrenme hedefi, alt başlık, seviye sınırı, modül amacı | hata |
| Kaynaksız konu (gerekçe notu yoksa) ve kayıtsız kaynak | hata; gerekçeliyse uyarı |
| Yinelenen konu başlığı | hata |
| Dil sonunda 3 proje, birleşik uygulamada 3 görev | hata |
| Üretim durumu: eksik/fazla konu, geçersiz aşama, "Tamamlandı" ama doğrulama veya alıştırma eksik | hata |
| Müfredat ile uygulamadaki ders eşlemesi (iki yönlü) | hata |
| Dersin kısa ve ayrıntılı anlatımı, kaynakları | hata |
| Adım gösterimi değerleri izleyiciyle uyumsuz (geçersiz örnek sonucu) | hata |
| Kolay, Orta, Zor alıştırmaların varlığı; üreteç sürümü, kimlik ve tohum tutarlılığı | hata |
| 50 tohumda: ipucu ve çözüm var, cevap seçeneklerde, tahmin cevabı izleyiciyle aynı, tamamlama çözümü denetimden geçiyor | hata |
| 8086 dersinde sonraki x86 biçimi (32 bit yazmaç, sonradan gelen komut, anlık kaydırma > 1) | hata |
| Tek kurgu ailesi, tekrarlanan paragraf | uyarı |

## İnsan veya bağımsız inceleme gerektirenler

Bu maddeler otomatikleştirilemez ve EGITIM_DURUMU.json içinde `teknikDogrulama` alanıyla izlenir. `dogrulandi` yalnız bu inceleme yapıldıktan sonra yazılır.

1. Her teknik iddianın kaynak bölümüyle anlamca uyuşması (yalnız sayfa eşlemesi yetmez).
2. Bayrak davranışı, işlenen kısıtları ve sınır durumlarının hedef işlemcide doğruluğu.
3. Anlatımın sıfırdan başlayan biri için anlaşılır olması, gizli ön koşul bulunmaması.
4. Üç ana alıştırmanın farklı beceri ölçmesi, birleşik ve proje görevlerinin anlamsal tekrar olmaması.
5. Kaynaktan kopya veya yakın çeviri bulunmaması.
6. Örneklerin gerçek bir 8086 ortamında (emülatör kararı sonrası) aynı sonucu vermesi.

## Ders inceleme kaydı

Her dersin durumu `EGITIM-KALITE.md` ve `EGITIM-KALITE.html` dosyalarındadır. İkisi de `node tools/egitim/kalite-tablosu.mjs` ile üretilir; kayıt `egitim/ders-incelemesi.json` içindedir. Örneklem yeterli sayılmaz: "Baştan sona incelendi" yalnız anlatımın ve bütün soru kalıplarının okunduğu ders için yazılır.

1. Ders baştan sona okunur; kod gerçek derleyicide ya da motorda çalıştırılır, kural güvenilir bir kaynakla karşılaştırılır.
2. Hata düzeltilir. Türkçe ders değiştiyse İngilizce karşılığı da düzeltilir.
3. `node tools/egitim/kalite-tablosu.mjs --ozet <ders kimliği>` ile içerik özeti alınır ve kayda yazılır. İçerik sonra değişirse kayıt kendiliğinden "yeniden incelenmeli" olur.

### İnsan incelemesi

1. İnceleyen kişi dersi uygulamada açar; konuyu bilen biri doğruluğa, yeni başlayan biri anlaşılırlığa bakar.
2. Yanlış, anlaşılmayan ya da eksik gördüğü yeri ve bütün soruların yanıtını not eder.
3. Sonuç dersin kaydındaki `insan` alanına yazılır: `tarih`, `rol` (örnek: "C++ eğitmeni"), `ozet`, `sonuc` ("onaylandi" ya da "duzeltilecek") ve `not`. Kişinin adı yazılmaz.
4. Yapay zekâ aracı bu alanı kendi incelemesiyle dolduramaz; yalnız kullanıcının ilettiği insan sonucunu yazar.

İlk on ders: C++ kayıtlarında baştan sona incelenmiş olan ilk on ders (c00–c02).

## Modül sonu kuralı

Bir modülün bütün konuları üretilince:
1. Otomatik denetim ve tüm testler çalışır; hata varsa modül "Düzeltme gerekiyor" olur ve iş durur.
2. Kısa kalite özeti yazılır: konu sayısı, hata/uyarı sayısı, insan incelemesi bekleyen maddeler. Rapor değil, DEVIR ve commit mesajına sığacak uzunlukta.
3. Yerel commit atılır (push yok).
4. Başarılıysa sonraki modüle otomatik geçilir; konu başlığı başına onay istenmez. Önemli mimari ve pedagojik kararlar kullanıcıya sorulur.
