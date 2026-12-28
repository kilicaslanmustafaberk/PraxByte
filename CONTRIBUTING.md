# Katkıda bulunma

*English summary below.*

## Hata bildirme

[Issue](https://github.com/kilicaslanmustafaberk/PraxByte/issues) açarken şunları yaz:

- Ne yapmak istedin, ne oldu, ne olmasını bekliyordun?
- Aynı durumu yeniden oluşturan adımlar
- Uygulama sürümü ve Windows sürümü

Uygulamadaki Yardım → Geri bildirim gönder penceresi bu metni senin için hazırlar; dersteki ve sorudaki "Hata bildir" düğmesi kimlikleri ekler.

Profil dosyanı, ders notlarını, parola ya da kişisel bilgi içeren ekran görüntüsünü ekleme. Bütün issue'lar herkese açıktır.

## Kod ve içerik önerme

Proje için henüz lisans seçilmedi. Bu yüzden dışarıdan gelen kod ve ders metni, lisans kararı verilene kadar projeye alınamayabilir. Büyük bir işe başlamadan önce issue açıp konuşalım.

- Arayüz ve metin ölçütleri: [TASARIM_STANDARTLARI.md](docs/design/TASARIM_STANDARTLARI.md), [ERISILEBILIRLIK.md](docs/design/ERISILEBILIRLIK.md), [KULLANICI_DENEYIMI.md](docs/design/KULLANICI_DENEYIMI.md), [DIL_VE_ANLATIM.md](docs/design/DIL_VE_ANLATIM.md)
- Ders ölçütleri: [EGITIM_STANDARTLARI.md](docs/education/EGITIM_STANDARTLARI.md), [SORU_STANDARTLARI.md](docs/education/SORU_STANDARTLARI.md)
- Göndermeden önce README içindeki denetimleri çalıştır. Bir hatayı düzeltiyorsan o hatayı yakalayan bir test ekle.
- Yalıtım, izin ve öğrenci kodu sınırlarını gevşeten değişiklik kabul edilmez; bkz. [SECURITY.md](SECURITY.md).

## Ortak yazar denetimi

K56 kapsamındaki ortak çalışmalarda açıklamadan sonra bir boş satır bırakıp aşağıdaki satırı bir kez yazın.

```text
Co-authored-by: efebafrali <265383638+efebafrali@users.noreply.github.com>
```

Depo kökünde `node tools/git/ortaklik.mjs` bekleyen kayıtları denetler. Bu kopyada otomatik denetim için `node tools/git/ortaklik.mjs --kur` bir kez çalıştırılır. Mevcut gönderim kancası (pre-push hook) varsa üzerine yazmaz. Bu durumda mevcut kancanın aldığı girdiyi `node tools/git/ortaklik.mjs --push` komutuna da iletin ve hata kodunu koruyun. Denetim ana hesapla main dalına gönderilen kayıtları kontrol eder. İletileri kendiliğinden değiştirmez. Başka yazarların bağımsız katkılarına dokunmaz.

## In English

Report bugs through issues with steps to reproduce, the application version and your Windows version. Do not attach profile files or personal data. No licence has been chosen yet, so outside code and lesson text may not be accepted until that is settled; please open an issue before starting larger work.
