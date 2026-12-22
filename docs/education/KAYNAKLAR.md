# Teknik kaynak kuralları

Kaynak kaydı veridir: `egitim/kaynaklar.json`. Konular kaynağı kimliğiyle ve bölüm/sayfa bilgisiyle anar (`egitim/mufredat/<dil>.json` içinde `kaynaklar`). Ayarlar → Kaynaklar ekranı ileride bu veriden beslenir (Mufredat/11.tsv ölçüt 12).

## Kayıt alanları

Her kaynak: kimlik, tür, başlık, sürüm veya yayın tarihi, bağlantı, doğrulama tarihi, durum, not. Her konu bağlantısı: kaynak kimliği, bölüm, basılı sayfa ve gerekiyorsa PDF sayfası.

## Türler

| Tür | Kullanım |
|---|---|
| birincil | Teknik iddianın dayanağı. Üretici veya standart belgesi: Intel kılavuzları, Microsoft Learn, ISO, Python belgeleri, MDN, ECMAScript, MySQL, Git. |
| karsilastirma | Yalnız kapsam ve sıra karşılaştırması. W3Schools, Programiz, ders kitabı içindekileri. Teknik iddiaya dayanak olamaz. |
| proje | PraxByte'ın kendi çalışma belgeleri (ör. müfredat v04). |

## Durumlar

- `dogrulandi`: belge açıldı, sürümü ve ilgili bölüm sayfası kontrol edildi.
- `yalniz-kapsam`: yalnız başlıklar okundu; teknik doğrulama için kullanılmaz.
- `proje-ici`: proje belgesi.

Doğrulanamayan kaynak `dogrulandi` olarak işaretlenmez. Bir konunun kaynağının "eşlenmiş" olması o konunun teknik olarak doğrulandığı anlamına gelmez; konu doğrulaması EGITIM_DURUMU.json içinde ayrıca tutulur.

## Döneme uygun kaynak

Assembly 8086 için birincil kaynak Intel'in 1979 tarihli 8086 kılavuzudur (9800722-03). Sonraki x86 kılavuzlarındaki komut ve biçimler 8086 dersine taşınmaz; kalite aracı 32 bitlik yazmaçları, sonradan gelen bazı komutları ve 1 dışında anlık kaydırma sayısını hata sayar.

## Assembly 8086 kaynakları (16.12.2026)

- **Intel, The 8086 Family User's Manual, 9800722-03, Ekim 1979** (birincil, doğrulandı). Bölüm 2 için PDF sayfası − 23 = basılı sayfa (2-6/29, 2-30/53, 2-31/54, 2-68/91 denetlendi). Konu başlıkları ve sayfaları: 2.1 s. 2-1, Genel yazmaçlar 2-6, Segment yazmaçları ve bayraklar 2-7, Segmentasyon 2-10, Fiziksel adres 2-11, Yığın 2-14, G/Ç 2-15, Kesmeler 2-17 ve sonrası, Kesme işaretçi tablosu 2-25, Tek adım 2-28, Komut kümesi 2-30, Veri aktarımı 2-31, Aritmetik 2-33, Bit işlemleri 2-38, Dizi 2-40, Program aktarımı 2-43, İşlemci denetimi 2-47, Adresleme 2-68, Veri türleri 2-76. Henüz eşlenmeyen: makine kodu kodlaması (Bölüm 4) ve komut süreleri.
- **Randall Hyde, The Art of Assembly Language Programming, 16 bit DOS sürümü** (karşılaştırma, yalnız kapsam). 25 bölüm başlığı okundu. Yazar sitesi 12. ve sonraki bölümlerde bilinen hatalar olduğunu belirtir.
- Diğer diller için kaynak kodları geçici olarak Mufredat/12.tsv içindedir; ilgili dilin müfredatı hazırlanırken bu kayda taşınır.
