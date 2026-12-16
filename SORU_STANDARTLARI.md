# Soru ve alıştırma standardı

Teknik altyapı K35 ve ARCHITECTURE.md "Alıştırma üreteçleri" bölümündedir. Bu belge içerik kuralıdır.

## Sayılar

- Her konu: üç ana alıştırma, Kolay, Orta, Zor. Alt başlık başına ayrı soru üretilmez (CONTENT_RULES 3).
- İlgili konular bitince: üç birleşik uygulama. Müfredat verisinde `birlesikUygulamalar` altında, gereken konularla birlikte kayıtlıdır.
- Dilin sonunda: üç gerçekçi proje (`projeler`). Assembly 8086 için Mufredat/10.tsv içindeki üç proje taşındı.

## Her ana alıştırmada

- **Sınırsız tekrar:** aynı soru istenildiği kadar çözülür. Puan, XP, sıralama, günlük zorunluluk yok.
- **Yeni örnek:** tohumla (seed) üretilen farklı veri. Tohum 0 her zaman ders metnindeki örnektir.
- **Farklı kurgu:** üreteç yalnız sayıları değil problem kurgusunu da değiştirmeli. Her üretecin en az iki kurgu ailesi olmalı (ör. stok sayımı, sensör okuma, sayaç). Yalnız ad, sayı veya hikâye değişiyorsa bu tekrar havuzudur, yeni ana görev sayılmaz (CONTENT_RULES 4).
- **Alternatif çözümler:** sonuç, ara durum ve hedeflenen beceri denetlenir. Görev bir yöntemi açıkça istemiyorsa başka doğru yollar kabul edilir.
- **Açıklayıcı ipucu:** önce kısa ipucu, sonra istenirse daha açık ipucu. İpucu cevabı doğrudan söylemez (birim testi denetler).
- **İstenirse çözüm:** açıklamalı tam çözüm yalnız öğrencinin seçimiyle görünür.
- **Yanlışa dönüş:** yanlış yapılan örnek profil bazlı saklanır (tohum ve üreteç sürümü, yanıt değil) ve aynı örnekle tekrar çözülebilir.
- **Boş ve geçersiz giriş** yanlış sayılmaz; yalnız bilgi notu verilir.
- **Henüz öğretilmeyen komut gerekmez:** başlangıç değerleri hazır verilir (CONTENT_RULES 3).

## Anlamsal tekrarı azaltma

Otomatik denetim (tools/egitim/kalite.mjs):
- Üreteç 50 tohumda kodun biçimini (yazmaç adları ve sayılar soyutlanmış hâli) karşılaştırır. Tek biçim çıkıyorsa "tek kurgu ailesi" uyarısı verir.
- Aynı paragrafın iki yerde geçmesi uyarı verir.
- Cevap seçeneklerde yoksa, tahmin sorusunun cevabı izleyiciyle uyuşmuyorsa, tamamlama çözümü kendi denetiminden geçmiyorsa hata verir.

İnsan incelemesi (KALITE_KONTROL.md):
- Bir konudaki üç ana alıştırma farklı beceri ölçüyor mu (tanıma, izleme, üretme gibi)?
- Birleşik uygulamalar konu alıştırmalarının büyütülmüş kopyası mı?
- Farklı konulardaki sorular aynı kurguyu tekrar ediyor mu?

## Mevcut durum

`asm8086.01-mov` üç ana alıştırmayı ve tüm yukarıdaki davranışları karşılar, yalnız "farklı kurgu" kuralını karşılamaz: üç üretecin her biri tek kurgu ailesi kullanır. Bu, bir sonraki içerik çalışmasında düzeltilecek (EGITIM_DURUMU.json, konu `asm8086.A03.mov-temel`).
