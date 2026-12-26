//! Sabit, incelenmiş C++ örnekleri (0.7.3A).
//!
//! Güvenlik kabulü tamamlanana kadar öğrenci kodu çalıştırılmaz (kullanıcı kararı,
//! 20.12.2026). Bu aşamada masaüstü uygulaması yalnız aşağıdaki kaynaklarla birebir aynı metni
//! derler; başka her kaynak `kapali` hatasıyla reddedilir. Örnekler zararsızdır: dosya, ağ,
//! süreç veya sistem çağrısı yapmaz. Sonsuz döngü örneği yalnız iptal ve süre sınırı sınaması
//! içindir.

/// (ad, kaynak) çiftleri.
pub const ORNEKLER: &[(&str, &str)] = &[
    ("merhaba", MERHABA),
    ("derleme-hatasi", DERLEME_HATASI),
    ("sonsuz-dongu", SONSUZ_DONGU),
];

/// Standart girdiden bir satır okur ve selamlar.
pub const MERHABA: &str = r#"#include <iostream>
#include <string>
int main() {
    std::string ad;
    std::getline(std::cin, ad);
    std::cout << "Merhaba " << ad << "\n";
    return 0;
}
"#;

/// Bilerek derlenmeyen örnek (tanımsız ad); Türkçe harfler UTF-16 sütununu sınar.
pub const DERLEME_HATASI: &str = "int main() {\n    int çğü = 1; return yok;\n}\n";

/// İptal ve süre sınırı sınaması için sonsuz döngü.
pub const SONSUZ_DONGU: &str = r#"int main() {
    volatile unsigned long long n = 0;
    for (;;) { n = n + 1; }
}
"#;

/// 0.7.4B hazır eğitim örnekleri: (ad, kaynak, örnek girdi, beklenen standart çıktı).
/// Kaynaklar `ornekler/` klasöründedir; satır sonları derlemede LF'ye çevrilmez, olduğu
/// gibi alınır. Beklenen çıktı `cpplab-sinama kutuphane` ile gerçek derleyicide ve
/// yalıtım içinde denetlenir.
pub const KUTUPHANE: &[(&str, &str, &str, &str)] = &[
    (
        "merhaba-dunya",
        include_str!("../ornekler/merhaba-dunya.cpp"),
        "",
        "Merhaba Dünya!\nC++ ile ilk programın çalıştı.\n",
    ),
    (
        "toplam-temel",
        include_str!("../ornekler/toplam-temel.cpp"),
        "17 25",
        "Toplam: 42\n",
    ),
    (
        "iki-sayi-toplam",
        include_str!("../ornekler/iki-sayi-toplam.cpp"),
        "17 25",
        "Toplam: 42\n",
    ),
    (
        "yas-sor",
        include_str!("../ornekler/yas-sor.cpp"),
        "20",
        "Yaşınızı giriniz: Yaşınız: 20\n",
    ),
    (
        "isim-al",
        include_str!("../ornekler/isim-al.cpp"),
        "Ayşe",
        "Adınızı giriniz: \nMerhaba, Ayşe! Hoş geldin.\n",
    ),
    (
        "dort-islem",
        include_str!("../ornekler/dort-islem.cpp"),
        "12 5",
        "12 + 5 = 17\n12 - 5 = 7\n12 * 5 = 60\n12 / 5 = 2 (kalan 2)\n",
    ),
    (
        "sicaklik",
        include_str!("../ornekler/sicaklik.cpp"),
        "36.6",
        "36.6 °C = 97.9 °F\n",
    ),
    (
        "harf-notu",
        include_str!("../ornekler/harf-notu.cpp"),
        "78",
        "Puan: 78, harf notu: B\n",
    ),
    (
        "sinif-gecme",
        include_str!("../ornekler/sinif-gecme.cpp"),
        "40 70",
        "Ortalama: 58.0\nDurum: Geçti\n",
    ),
    (
        "en-buyuk-sayi",
        include_str!("../ornekler/en-buyuk-sayi.cpp"),
        "12 45 7",
        "En büyük sayı: 45\n",
    ),
    (
        "market-indirimi",
        include_str!("../ornekler/market-indirimi.cpp"),
        "250",
        "İndirim: %10\nÖdenecek: 225.00 TL\n",
    ),
    (
        "otopark-ucreti",
        include_str!("../ornekler/otopark-ucreti.cpp"),
        "135",
        "Süre: 135 dk (3 saat)\nÜcret: 90 TL\n",
    ),
    (
        "carpim-tablosu",
        include_str!("../ornekler/carpim-tablosu.cpp"),
        "7",
        "7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63\n7 x 10 = 70\n",
    ),
    (
        "faktoriyel",
        include_str!("../ornekler/faktoriyel.cpp"),
        "10",
        "10! = 3628800\n",
    ),
    (
        "asal-sayi",
        include_str!("../ornekler/asal-sayi.cpp"),
        "97",
        "97 asal sayıdır.\n",
    ),
    (
        "fibonacci",
        include_str!("../ornekler/fibonacci.cpp"),
        "10",
        "0 1 1 2 3 5 8 13 21 34\n",
    ),
    (
        "yildiz-ucgen",
        include_str!("../ornekler/yildiz-ucgen.cpp"),
        "4",
        "   *\n  ***\n *****\n*******\n",
    ),
    (
        "yildiz-sekilleri",
        include_str!("../ornekler/yildiz-sekilleri.cpp"),
        "3",
        "Kare\n***\n***\n***\nSola dayalı üçgen\n*\n**\n***\nSağa dayalı üçgen\n  *\n **\n***\nTers üçgen\n***\n**\n*\n",
    ),
    (
        "cin-ve-getline",
        include_str!("../ornekler/cin-ve-getline.cpp"),
        "42\nAyşe Yılmaz\nAyşe Yılmaz",
        "Sayıdan kalan: []\ngetline ile: [Ayşe Yılmaz]\n>> ile: [Ayşe]\nNumara: 42\n",
    ),
    (
        "tamsayi-bolme",
        include_str!("../ornekler/tamsayi-bolme.cpp"),
        "17 5",
        "Kişi başı tam elma: 3\nArtan elma: 2\nGeç dönüşüm: 3.00\nBölmeden önce dönüşüm: 3.40\n",
    ),
    (
        "pointer-temel",
        include_str!("../ornekler/pointer-temel.cpp"),
        "15",
        "*p = 10\nstok = 25\n15 bulundu, sırası 1\nRaflar: 40 0 60\n",
    ),
    (
        "dinamik-bellek",
        include_str!("../ornekler/dinamik-bellek.cpp"),
        "4",
        "Karelerin toplamı: 30\nvector boyutu: 4\nKutu 1 oluştu\nBlok içinde kutu 1 kullanılıyor\nKutu 1 silindi\nBlok bitti\n",
    ),
    (
        "kalitim-sekiller",
        include_str!("../ornekler/kalitim-sekiller.cpp"),
        "",
        "Dikdörtgen: 10.00\nDaire: 12.57\nToplam: 22.57\n",
    ),
    (
        "ozyineleme",
        include_str!("../ornekler/ozyineleme.cpp"),
        "3",
        "faktoriyel(3) çağrıldı\n  faktoriyel(2) çağrıldı\n    faktoriyel(1) çağrıldı\n    1 döndü\n  2 döndü\n6 döndü\n3! = 6\n",
    ),
    (
        "kelime-sayaci",
        include_str!("../ornekler/kelime-sayaci.cpp"),
        "elma armut elma kiraz elma armut",
        "armut: 2\nelma: 3\nkiraz: 1\nToplam 6 kelime, 3 farklı\nEn çok geçen: elma\n",
    ),
    (
        "not-ortalamasi",
        include_str!("../ornekler/not-ortalamasi.cpp"),
        "5\n70 85 90 65 100",
        "Ortalama: 82.00\n",
    ),
    (
        "en-buyuk-en-kucuk",
        include_str!("../ornekler/en-buyuk-en-kucuk.cpp"),
        "6\n4 -2 15 8 0 7",
        "En büyük: 15\nEn küçük: -2\n",
    ),
    (
        "ortalama-ustu",
        include_str!("../ornekler/ortalama-ustu.cpp"),
        "5\n60 75 90 45 80",
        "Ortalama: 70.00\nOrtalamanın üstündekiler: 75 90 80\n",
    ),
    (
        "basit-siralama",
        include_str!("../ornekler/basit-siralama.cpp"),
        "6\n5 2 9 1 7 3",
        "Sıralı: 1 2 3 5 7 9\n",
    ),
    (
        "matris-islemleri",
        include_str!("../ornekler/matris-islemleri.cpp"),
        "1 2\n3 4\n5 6\n7 8",
        "Toplam:\n6 8\n10 12\nÇarpım:\n19 22\n43 50\n",
    ),
    (
        "fonksiyon-cagrisi",
        include_str!("../ornekler/fonksiyon-cagrisi.cpp"),
        "5",
        "5 sayısının karesi: 25\n5 sayısının küpü: 125\n",
    ),
    (
        "referans-degistirme",
        include_str!("../ornekler/referans-degistirme.cpp"),
        "3 8",
        "Önce: a = 3, b = 8\nSonra: a = 8, b = 3\n",
    ),
    (
        "sinif-nesne",
        include_str!("../ornekler/sinif-nesne.cpp"),
        "",
        "Ayşe hesabına 250 TL yatırıldı.\n100 TL çekildi.\nÇekilemedi: 500 TL (bakiye 150 TL).\nSon bakiye: 150 TL\n",
    ),
    (
        "vector-kullanimi",
        include_str!("../ornekler/vector-kullanimi.cpp"),
        "4 8 15 16 23 42",
        "Okunan sayı adedi: 6\nToplam: 108\nSon eleman: 42\n",
    ),
    (
        "stl-siralama",
        include_str!("../ornekler/stl-siralama.cpp"),
        "Zeynep Ali Can Berk",
        "Sıralı: Ali Berk Can Zeynep\nEn kısa ad: Ali\n",
    ),
    (
        "lambda",
        include_str!("../ornekler/lambda.cpp"),
        "",
        "Çift sayılar: 5\nÜç katları: 3 6 9 12 15 18 21 24 27 30\n",
    ),
    (
        "raii",
        include_str!("../ornekler/raii.cpp"),
        "",
        "Kaynak açıldı: dosya-1\nKaynak açıldı: dosya-2\nİşlem yapılıyor\nKaynak kapatıldı: dosya-2\nKaynak kapatıldı: dosya-1\nKapsamdan çıkıldı\n",
    ),
    // 0.9.4: çalıştırılabilir örneği olmayan derslerin örnekleri.
    (
        "cikti-duzeni",
        include_str!("../ornekler/cikti-duzeni.cpp"),
        "",
        "KIRTASİYE\n---------\nKalem\t15 TL\nSilgi\t8 TL\nNot: \"İade 14 gün\"\nToplam: 23 TL\n",
    ),
    (
        "calisma-sirasi",
        include_str!("../ornekler/calisma-sirasi.cpp"),
        "100",
        "Başta: 100\n50 eklenince: 150\nİkiye katlanınca: 300\nŞimdi: 0, yedekte: 300\n",
    ),
    (
        "sabitler",
        include_str!("../ornekler/sabitler.cpp"),
        "10",
        "10 km: 322 TL\n",
    ),
    (
        "oncelik",
        include_str!("../ornekler/oncelik.cpp"),
        "60 70 81",
        "a + b + c / 3   = 157\n(a + b + c) / 3 = 70\n(a + b + c) / 3.0 = 70.3333\n",
    ),
    (
        "menu-secimi",
        include_str!("../ornekler/menu-secimi.cpp"),
        "2",
        "1) Çay  2) Kahve  3) Su\nSıcak içecek: ikincisi yarı fiyatına.\nİyi günler.\n",
    ),
    (
        "asiri-yukleme",
        include_str!("../ornekler/asiri-yukleme.cpp"),
        "",
        "[kare] 25\n[dikdörtgen] 15\n[daire] 78.5\n",
    ),
    (
        "kapsam",
        include_str!("../ornekler/kapsam.cpp"),
        "",
        "yerel = 1, kalıcı = 1\nyerel = 1, kalıcı = 2\nyerel = 1, kalıcı = 3\niçeride x = 99\ndışarıda x = 1\n",
    ),
    (
        "ogrenci-kaydi",
        include_str!("../ornekler/ogrenci-kaydi.cpp"),
        "Ece 70 80\nAli 90 60\nCan 50 95",
        "Ece: 76\nAli: 72\nCan: 77\nEn yüksek: Can\n",
    ),
    (
        "trafik-isigi",
        include_str!("../ornekler/trafik-isigi.cpp"),
        "4",
        "Kırmızı\nYeşil\nSarı\nKırmızı\n",
    ),
    (
        "ayar-degeri",
        include_str!("../ornekler/ayar-degeri.cpp"),
        "boyut 14\ntema koyu\nsatir 80",
        "boyut -> sayı, iki katı 28\ntema -> metin, uzunluğu 4\nsatir -> sayı, iki katı 160\n",
    ),
    (
        "nesne-sayaci",
        include_str!("../ornekler/nesne-sayaci.cpp"),
        "",
        "1 açıldı, açık: 1\n2 açıldı, açık: 2\n2 kapandı, açık: 1\n3 açıldı, açık: 2\nŞu an açık: 2\n3 kapandı, açık: 1\n1 kapandı, açık: 0\n",
    ),
    (
        "para-islecleri",
        include_str!("../ornekler/para-islecleri.cpp"),
        "1275 830",
        "12,75 TL + 8,30 TL = 21,05 TL\nTutarlar farklı\n",
    ),
    (
        "surum-karsilastirma",
        include_str!("../ornekler/surum-karsilastirma.cpp"),
        "1 9 0\n1 10 0",
        "İkinci sürüm daha yeni.\n",
    ),
    (
        "tasima",
        include_str!("../ornekler/tasima.cpp"),
        "",
        "Kopyadan sonra a: 4, kopya: 4\nTaşımadan sonra a: 0, yeni: 4\nYeniden doldurunca a: 1\n",
    ),
    (
        "en-buyuk-sablon",
        include_str!("../ornekler/en-buyuk-sablon.cpp"),
        "",
        "8\n2.5\nelma\n3.5\n",
    ),
    (
        "yigin-sablonu",
        include_str!("../ornekler/yigin-sablonu.cpp"),
        "1 2 3",
        "Yığında 3 sayı var: 3 2 1\nGeri: ürünler\n",
    ),
    (
        "sayi-kavrami",
        include_str!("../ornekler/sayi-kavrami.cpp"),
        "",
        "3.5\n1.75\nint uygun mu? evet\nconst char* uygun mu? hayır\n",
    ),
    (
        "derleme-zamani",
        include_str!("../ornekler/derleme-zamani.cpp"),
        "9",
        "9 x 9 = 81\n",
    ),
    (
        "span-toplam",
        include_str!("../ornekler/span-toplam.cpp"),
        "10 20 30 40 50 100 200",
        "Hafta içi (5 gün): 150\nHafta sonu (2 gün): 300\nTümü (7 gün): 450\n",
    ),
    (
        "ranges-suzme",
        include_str!("../ornekler/ranges-suzme.cpp"),
        "1 2 3 4 5 6 7 8",
        "Sonuç: 4 16 36\n",
    ),
    (
        "bagli-liste",
        include_str!("../ornekler/bagli-liste.cpp"),
        "2\n1 2 3",
        "3 -> 2 -> 1 -> son\n2 silindi: 3 -> 1 -> son\n",
    ),
    (
        "parantez-dengesi",
        include_str!("../ornekler/parantez-dengesi.cpp"),
        "f(a[i], {1, 2})",
        "Dengeli\n",
    ),
    (
        "sira-numarasi",
        include_str!("../ornekler/sira-numarasi.cpp"),
        "gel Ece\ngel Ali\nacil Can\ncagir\ncagir",
        "Sıradaki: Can\nSıradaki: Ece\nBekleyen: 1\n",
    ),
    (
        "arama-agaci",
        include_str!("../ornekler/arama-agaci.cpp"),
        "50 30 70 20 40 60 80",
        "Sıralı: 20 30 40 50 60 70 80\nYükseklik: 3\n",
    ),
    (
        "karma-tablo",
        include_str!("../ornekler/karma-tablo.cpp"),
        "22\n10 7 22 13 40 9",
        "0: 10 40\n1:\n2: 7 22\n3: 13\n4: 9\n22 bulundu, 2 karşılaştırma\n",
    ),
    (
        "ikili-arama",
        include_str!("../ornekler/ikili-arama.cpp"),
        "36",
        "0-15 arası, orta değer 21\n8-15 arası, orta değer 33\n12-15 arası, orta değer 39\n12-12 arası, orta değer 36\n36 bulundu, dizin 12\n",
    ),
    (
        "tekrarsiz-liste",
        include_str!("../ornekler/tekrarsiz-liste.cpp"),
        "Ece Ali Can Ali",
        "Zaten var: Ali\n3 farklı ad: Ali Can Ece\n",
    ),
    (
        "istisna-yakalama",
        include_str!("../ornekler/istisna-yakalama.cpp"),
        "30 500 -5 70",
        "30 çekildi, kalan 70\nOlmadı: bakiye yetersiz\nGeçersiz istek: tutar sıfırdan büyük olmalı\n70 çekildi, kalan 0\nSon bakiye: 0\n",
    ),
    (
        "kucuk-testler",
        include_str!("../ornekler/kucuk-testler.cpp"),
        "2100",
        "4 test geçti, 0 test kaldı\n2100: artık yıl değil\n",
    ),
    // 0.7.8B güvenli programlama ve küçük uygulamalar.
    (
        "guvenli-okuma",
        include_str!("../ornekler/guvenli-okuma.cpp"),
        "abc\n200\n35",
        "Yaşını yaz (0-130):\nGeçersiz giriş, yeniden dene:\nGeçersiz giriş, yeniden dene:\nKaydedildi: 35\n",
    ),
    (
        "tasma-denetimi",
        include_str!("../ornekler/tasma-denetimi.cpp"),
        "2000000000 2000000000",
        "int aralığı: -2147483648 ile 2147483647\nToplam int türüne sığmaz.\nlong long ile toplam: 4000000000\n",
    ),
    (
        "dizi-siniri",
        include_str!("../ornekler/dizi-siniri.cpp"),
        "3",
        "3. öğrencinin notu: 90\n",
    ),
    (
        "para-bicimi",
        include_str!("../ornekler/para-bicimi.cpp"),
        "12345 10",
        "Tutar: 123.45 TL\nYüzde 10: 12.35 TL\n",
    ),
    (
        "fiyat-okuma",
        include_str!("../ornekler/fiyat-okuma.cpp"),
        "12.50",
        "12.50 TL = 1250 kuruş\n",
    ),
    (
        "sepet-toplami",
        include_str!("../ornekler/sepet-toplami.cpp"),
        "3\n2 15\n0 40\n5 4",
        "1. satır: 30 TL\n2. satır geçersiz, atlandı.\n3. satır: 20 TL\nToplam: 50 TL\n",
    ),
    (
        "atm-simulasyonu",
        include_str!("../ornekler/atm-simulasyonu.cpp"),
        "1\n2 300\n2 5000\n3 250\n1\n0",
        "Bakiye: 1000 TL\nÇekildi: 300 TL\nYetersiz bakiye: 5000 TL çekilemedi.\nYatırıldı: 250 TL\nBakiye: 950 TL\nSon bakiye: 950 TL\n",
    ),
    (
        "gider-takibi",
        include_str!("../ornekler/gider-takibi.cpp"),
        "market 450\nulaşım 120\nmarket 230\nfatura 600\nkitap 90",
        "market: 680 TL\nulaşım: 120 TL\nfatura: 600 TL\ndiğer: 90 TL\nToplam: 1490 TL\nEn çok harcanan: market\n",
    ),
    // 0.7.5A bitirme projelerinin örnek çözümleri. Laboratuvarın sol panelinde listelenmez;
    // yalnız ilgili projenin yardım bölümünden açılır.
    (
        "proje-market-fisi",
        include_str!("../ornekler/proje-market-fisi.cpp"),
        "4\nEkmek 2 7.50\nPeynir 3 160.25\nElma 0 15.00\nSu 6 5\n",
        "Ekmek x2 = 15.00 TL\nPeynir x3 = 480.75 TL\nGeçersiz adet: Elma\nSu x6 = 30.00 TL\nAra toplam: 525.75 TL\nİndirim: 52.58 TL\nKDV (%20): 94.63 TL\nGenel toplam: 567.80 TL\n",
    ),
    (
        "proje-ogrenci-notlari",
        include_str!("../ornekler/proje-ogrenci-notlari.cpp"),
        "5\nAyşe 80 90\nMehmet 45 60\nZeynep 100 95\nEce 120 50\nCan 30 40\n",
        "Ece: notlar 0 ile 100 arasında olmalı, kayıt atlandı.\nAyşe: ortalama 86.0, harf A\nMehmet: ortalama 54.0, harf D\nZeynep: ortalama 97.0, harf A\nCan: ortalama 36.0, harf F\nSınıf ortalaması: 68.3\nKayıt yazıldı: 4 öğrenci\nGeri okundu: 4 öğrenci, veriler aynı\nBozuk kayıt denemesi: kayıt 2 okunamadı; önceki 4 kayıt korunuyor\n",
    ),
    (
        "proje-envanter",
        include_str!("../ornekler/proje-envanter.cpp"),
        "ekle kalem 50\nekle defter 20\ncikar kalem 15\ncikar defter 30\nara kalem\nara silgi\nekle kalem 5\ncikar silgi 1\nekle defter -3\nrapor\n",
        "Eklendi: kalem (50)\nEklendi: defter (20)\nÇıkarıldı: kalem (15), kalan 35\nHata: defter için stok yetersiz (20 var, 30 istendi)\nkalem: 35\nBulunamadı: silgi\nEklendi: kalem (5)\nHata: silgi envanterde yok\nHata: defter için geçersiz miktar\nRapor:\ndefter: 20\nkalem: 40\nToplam ürün çeşidi: 2, toplam adet: 60\n",
    ),
];

/// Kaynak sabit örneklerden biriyle birebir aynı mı (satır sonları dahil).
pub fn izinli(kaynak: &str) -> bool {
    ORNEKLER.iter().any(|(_, k)| *k == kaynak) || KUTUPHANE.iter().any(|(_, k, _, _)| *k == kaynak)
}

/// Sabit örneğin önerilen girdisi (kütüphane dışındakiler için boş).
pub fn girdi(ad: &str) -> &'static str {
    KUTUPHANE
        .iter()
        .find(|(a, ..)| *a == ad)
        .map(|(_, _, g, _)| *g)
        .unwrap_or("")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn yalniz_birebir_ayni_kaynak_izinlidir() {
        assert!(izinli(MERHABA));
        assert!(!izinli(&MERHABA.replace("Merhaba", "Selam")));
        assert!(!izinli(&MERHABA.replace('\n', "\r\n")));
        assert!(!izinli(""));
    }

    #[test]
    fn kutuphane_adlari_benzersiz_ve_kaynaklar_izinli() {
        let mut adlar: Vec<&str> = ORNEKLER.iter().map(|(a, _)| *a).collect();
        adlar.extend(KUTUPHANE.iter().map(|(a, ..)| *a));
        let n = adlar.len();
        adlar.sort_unstable();
        adlar.dedup();
        assert_eq!(adlar.len(), n, "örnek adları benzersiz olmalı");
        assert!(KUTUPHANE.len() >= 20);
        for (ad, k, _, b) in KUTUPHANE {
            assert!(izinli(k), "{ad}");
            assert!(!b.is_empty(), "{ad} beklenen çıktı boş");
            assert!(k.len() < 20_000, "{ad}");
            // Örnekler dosya, ağ, süreç veya sistem çağrısı içermez.
            for yasak in ["fstream", "system(", "popen", "windows.h", "thread", "filesystem", "cstdlib"] {
                assert!(!k.contains(yasak), "{ad}: {yasak}");
            }
        }
        assert_eq!(girdi("iki-sayi-toplam"), "17 25");
        assert_eq!(girdi("merhaba"), "");
        assert!(!izinli(&KUTUPHANE[0].1.replace("Dünya", "Dunya")));
    }
}
