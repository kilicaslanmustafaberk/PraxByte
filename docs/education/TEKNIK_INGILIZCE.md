# Teknik İngilizce müfredatı

30.12.2026 · 0137. Amaç: Öğrenci İngilizce bir hata iletisini ya da belge cümlesini okuyunca ne yapacağını bilsin. Genel İngilizce ve gramer dersi değildir.

## İki parça, iki görev

| Parça | Ne öğretir? | Yeri |
|---|---|---|
| Kelime kartları (45 temel sözcük ve sözlük terimleri) | Tek sözcüğün günlük ve teknik anlamı | `src/lessons/kelimeler.ts` |
| Modüller (0137) | Bütün bir iletiyi okuma, nedenini bulma, karışan sözleri ayırma | `src/lessons/ingilizce.ts` |

Modül, kartta bulunan sözcük tanımını yinelemez. Uygulamada Eğitimler → Sözlük içindeki kelime kartlarının altında, "Hata iletisini anla" başlığıyla görünür.

## On iki modül

| No | Modül | Hedef | Durum |
|---:|---|---|---|
| 1 | Derleyici ne diyor? | expected, undeclared, no matching, cannot assign | Hazır, 6 ileti |
| 2 | Program çalışırken ne oldu? | is not defined, out of range, invalid, cannot read | Hazır, 6 ileti |
| 3 | Bağlayıcı iletileri | undefined reference, multiple definition | Planlandı |
| 4 | Dosya ve izin iletileri | no such file, permission denied, already exists | Planlandı |
| 5 | Git iletileri | conflict, rejected, detached, up to date | Planlandı |
| 6 | SQL iletileri | constraint, violation, duplicate key, ambiguous | Planlandı |
| 7 | Uyarı dili | may, deprecated, unused, implicit | Planlandı |
| 8 | Belge okuma | returns, takes, optional, by default, throws | Planlandı |
| 9 | Zorunluluk dili | must, should, may, must not | Planlandı |
| 10 | Donanım belgeleri | maximum rating, supply, pull-up, tolerance | Planlandı |
| 11 | Hata bildirimi yazma | steps to reproduce, expected, actual | Planlandı |
| 12 | Kısa commit ve soru yazma | add, fix, remove; açık soru cümlesi | Planlandı |

## Bir iletinin yapısı

Kısa program, özgün ileti, soru ve üç seçenek, yanıttan sonra Türkçesi, açıklaması, aynı kalıbın geçtiği bir cümle, karıştırılan iki söz ve ilgili ders. Çeviri yanıttan sonra açılır; öğrenci önce kendisi okumayı dener.

## Doğruluk

- Hiçbir ileti elle uydurulmaz. `tools/egitim/ingilizce-dogrula.mjs` kodu uygulamanın C++ derleyicisiyle, Python sürümüyle ya da Node ile çalıştırır ve iletinin harfi harfine çıktığını denetler. Node, uygulamadaki tarayıcı motoruyla (WebView2) aynı V8 ailesindendir; ileti WebView2 içinde ayrıca denenmedi.
- Araç sürümü değişip ileti farklılaşırsa bu denetim kalır ve metin güncellenir.
- İçerik yapay zekâ ile hazırlandı ve denetlendi; insan incelemesi yapılmadı.
