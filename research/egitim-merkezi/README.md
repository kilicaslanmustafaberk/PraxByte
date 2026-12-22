# Eğitim merkezi tasarım prototipi

Eğitimler ana ekranı, dile özel eğitim merkezi ve ders ekranı için üç ayrı tasarım yönü (0.9.0 hazırlığı, K51 ve K54). Üretim uygulamasına dahil değildir.

## Açma

`prototip.html` dosyasına çift tıkla. Kurulum, internet ve hesap gerekmez. Üstteki sarı şeritten tasarımı (A, B, C), ekranı ve örnek öğrenciyi seç. Bu şerit yalnız prototipe aittir.

## Ne gerçek, ne örnek?

- Ders adları, özetler, modüller, sayılar, projeler, konu bağlantıları ve "for döngüsü" dersi uygulamanın kendi kaynağından üretilir.
- İlerleme, yer imi, not ve "3 soru tekrar bekliyor" bilgisi örnektir. Hiçbir şey kaydedilmez; profil ve veritabanı kullanılmaz.
- "Çok eğitimli görünüm" yapay veridir; ürün planı değildir.
- Kapaklar bu prototip için kodla çizilmiş özgün SVG çizimleridir.
- Yalnız "for döngüsü" dersi doludur. Laboratuvar, sözlük ve projeler tıklanınca neyi açacağını yazar.

## Geliştirici komutları

```
node research/egitim-merkezi/uret.mjs
node research/egitim-merkezi/cek.mjs Gorseller/0.9.0-tasarim
python research/egitim-merkezi/karsilastir.py Gorseller/0.9.0-tasarim
```

`cek.mjs` görüntüleri alırken taşma, 13 pikselden küçük yazı, ağ isteği ve temel etkileşimleri de denetler. Son komut Python ve Pillow ister.
