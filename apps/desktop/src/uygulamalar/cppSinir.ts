/**
 * C++ çalışmalarının uç durum girdileri ve beklenen çıktıları (0.9.5). Çıktılar örnek çözümle başka yolun
 * ortak sonucudur: node tools/egitim/uygulama-dogrula.mjs --yaz
 */
export const SINIR: Record<string, [girdi: string, cikti: string][]> = {
  "cpp.uygulama.sinav-analizi": [
    [
      "6\n0 49 50 79 80 100",
      "Ortalama: 59.7\nEn yüksek: 100\nGeçen: 4/6\n0-49  **\n50-79 **\n80+   **",
    ],
    [
      "2\n101 100",
      "Atlanan: 101\nOrtalama: 100.0\nEn yüksek: 100\nGeçen: 1/1\n0-49  \n50-79 \n80+   *",
    ],
  ],
  "cpp.uygulama.gelir-gider": [
    [
      "2\ngelir a 1.15\ngider b 2.05",
      "Gelir: 1.15 TL\nGider: 2.05 TL\nKalan: -0.90 TL\nEn çok gider: b (2.05 TL)",
    ],
    [
      "3\ngider x 0.05\ngider y 0.05\ngider z 0.04",
      "Gelir: 0.00 TL\nGider: 0.14 TL\nKalan: -0.14 TL\nEn çok gider: x (0.05 TL)",
    ],
    ["0", "Gelir: 0.00 TL\nGider: 0.00 TL\nKalan: 0.00 TL"],
  ],
  "cpp.uygulama.siparis-listesi": [
    ["3\nb 0 5\na 0 5\nc 0 9", "c: 9\na: 5\nb: 5\nToplam: 19"],
    ["0", "Sipariş gerekmiyor"],
  ],
  "cpp.uygulama.harf-notu": [
    ["50 50", "Dönem notu: 50.0\nHarf: DD"],
    ["100 45", "Dönem notu: 67.0\nHarf: CC"],
    ["100 44", "Dönem notu: 66.4\nHarf: FF"],
    ["0 100", "Dönem notu: 60.0\nHarf: CC"],
    ["75 95", "Dönem notu: 87.0\nHarf: BA"],
    ["90 90", "Dönem notu: 90.0\nHarf: AA"],
    ["49 50", "Dönem notu: 49.6\nHarf: FF"],
    ["0 0", "Dönem notu: 0.0\nHarf: FF"],
  ],
  "cpp.uygulama.ogrenci-siralama": [
    ["1\nAda 10", "1. Ada 10"],
    ["4\na 5\nd 5\nc 5\nb 5", "1. a 5\n1. b 5\n1. c 5\n1. d 5"],
    ["5\na 9\nb 9\nc 9\nd 8\ne 7", "1. a 9\n1. b 9\n1. c 9"],
    ["0", ""],
  ],
  "cpp.uygulama.kutuphane": [
    ["listele\nson", "Ödünçte kitap yok"],
    [
      "ver a x\nal a\nver a y\nlistele\nal b\nson",
      "Verildi: a\nGeri alındı: a\nVerildi: a\na: y\nZaten rafta: b",
    ],
    ["son", ""],
  ],
  "cpp.uygulama.otopark": [
    ["10:00 10:16", "Süre: 0 sa 16 dk\nÜcret: 40 TL"],
    ["10:00 11:00", "Süre: 1 sa 0 dk\nÜcret: 40 TL"],
    ["10:00 11:01", "Süre: 1 sa 1 dk\nÜcret: 60 TL"],
    ["00:00 23:59", "Süre: 23 sa 59 dk\nÜcret: 200 TL"],
    ["09:50 10:10", "Süre: 0 sa 20 dk\nÜcret: 40 TL"],
    ["08:00 16:00", "Süre: 8 sa 0 dk\nÜcret: 180 TL"],
    ["08:00 17:01", "Süre: 9 sa 1 dk\nÜcret: 200 TL"],
    ["10:00 10:00", "Süre: 0 sa 0 dk\nÜcret: 0 TL"],
  ],
  "cpp.uygulama.sinema": [
    ["0", "......\n......\n......\n......\nBoş koltuk: 24"],
    [
      "5\n0 1\n-1 2\n1 7\n4 1\n4 1",
      "Böyle bir koltuk yok\nBöyle bir koltuk yok\nBöyle bir koltuk yok\nSatıldı\nKoltuk dolu\n......\n......\n......\nX.....\nBoş koltuk: 23",
    ],
  ],
  "cpp.uygulama.kargo": [
    ["0", "Toplam: 0 TL"],
    [
      "3\na 5.1 1 1 1\nb 0.2 1 1 1\nc 5.0 30 25 20",
      "a: 6 kg, 68 TL\nb: 1 kg, 60 TL\nc: 5 kg, 60 TL\nToplam: 188 TL",
    ],
    ["1\na 5.9 10 10 177", "a: 6 kg, 68 TL\nToplam: 68 TL"],
  ],
  "cpp.uygulama.maas": [
    ["", "Toplam: 0.00 TL"],
    [
      "a 101 45\nb 101 46\nc 1 0\nd 1 100\ne 1 101\nf 1 -1",
      "a: 4545.00 TL\nb: 4696.50 TL (mesai 1 saat)\nc: 0.00 TL\nd: 127.50 TL (mesai 55 saat)\ne: saat geçersiz\nf: saat geçersiz\nToplam: 9369.00 TL",
    ],
  ],
  "cpp.uygulama.kelime": [
    ["", "Sözcük: 0, farklı: 0"],
    ["a", "Sözcük: 1, farklı: 1\na 1"],
    ["b a c d a b", "Sözcük: 6, farklı: 4\na 2\nb 2\nc 1"],
    ["It's its ITS! x1 1", "Sözcük: 4, farklı: 2\nits 3\nx 1"],
  ],
  "cpp.uygulama.geri-al": [
    ["son", ""],
    ["geri\nyinele\nson", "geri alınacak işlem yok\nyinelenecek işlem yok"],
    [
      "yaz a\ngeri\ngeri\nyinele\nyinele\nson",
      "a\n(boş)\ngeri alınacak işlem yok\na\nyinelenecek işlem yok",
    ],
    [
      "yaz a\nyaz b\nyaz c\ngeri\ngeri\nyaz d\nyinele\ngeri\nyinele\nson",
      "a\na b\na b c\na b\na\na d\nyinelenecek işlem yok\na\na d",
    ],
  ],
  "cpp.uygulama.odeme": [
    ["0", "Kasa: 0 TL"],
    ["2\ncek 30 50\nnakit 4", "çek: 0 TL\nnakit: 0 TL\nKasa: 0 TL"],
    ["2\nkart 49\nnakit 5", "kart: 49 TL\nnakit: 5 TL\nKasa: 54 TL"],
  ],
  "cpp.uygulama.ayarlar": [
    ["", ""],
    [
      "=5\na=\nb\n\nc=7x\nd=99999999999\ne=-3",
      "1. satır okunamadı\n2. satır okunamadı\n3. satır okunamadı\n5. satır okunamadı\n6. satır okunamadı\ne = -3",
    ],
    ["z=1\na=2\nz=3", "a = 2\nz = 3"],
  ],
  "cpp.uygulama.kesir": [
    ["0", "Toplam: 0"],
    ["1\n5 0", "Geçersiz kesir atlandı\nToplam: 0"],
    ["3\n-1 2\n1 -3\n0 7", "Toplam: -5/6\nEn büyük: 0"],
    ["2\n-1 2\n-3 4", "Toplam: -5/4\nEn büyük: -1/2"],
    ["2\n4 -8\n1 2", "Toplam: 0\nEn büyük: 1/2"],
    ["1\n0 5", "Toplam: 0\nEn büyük: 0"],
  ],
  "cpp.uygulama.son-olcumler": [
    ["", ""],
    ["-5 5", "-5\n0"],
    ["1 2 3 4 5 6 7 8", "1\n1.5\n2\n3\n4\n5\n6\n7"],
    ["0.5 0.25 0.125 100", "0.5\n0.375\n0.291667\n33.4583"],
  ],
  "cpp.uygulama.teklif": [
    ["0 3", "Uygun teklif yok"],
    ["3 2\na 50 2\nb 50 1\nc 40 3", "Seçilen: a 40\na 40\nb 50\nc 40"],
    ["2 0\na 5 0\nb 9 0", "Seçilen: a -5\na -5\nb 9"],
  ],
  "cpp.uygulama.menu-panosu": [
    [
      "",
      '+----------------+\n| Bugün "taze"   |\n| Çay ....... 15 |\n| Kek ....... 40 |\n+----------------+\nAfiyet olsun!',
    ],
  ],
  "cpp.uygulama.buyuyen-dizi": [
    ["", "Eleman: 0, yer: 2, büyüme: 0\nSondan başa:"],
    ["1", "Eleman: 1, yer: 2, büyüme: 0\nSondan başa: 1"],
    ["1 2 3", "Eleman: 3, yer: 4, büyüme: 1\nSondan başa: 3 2 1"],
    [
      "1 2 3 4 5 6 7 8 9",
      "Eleman: 9, yer: 16, büyüme: 3\nSondan başa: 9 8 7 6 5 4 3 2 1",
    ],
    ["-1 0 -2 x 5", "Eleman: 3, yer: 4, büyüme: 1\nSondan başa: -2 0 -1"],
  ],
  "cpp.uygulama.siparis-durumu": [
    [
      "ilerle ilerle ilerle ilerle iptal son",
      "Hazırlanıyor\nYolda\nTeslim edildi\nReddedildi: Teslim edildi\nReddedildi: Teslim edildi",
    ],
    ["iptal iptal son", "İptal edildi\nReddedildi: İptal edildi"],
    ["ilerle iptal son", "Hazırlanıyor\nİptal edildi"],
    ["bilinmez ilerle son", "Reddedildi: Alındı\nHazırlanıyor"],
  ],
  "cpp.uygulama.harcama-gunlugu": [
    ["a 1\n\nb 2", "Kayıt: 2\nToplam: 3\nAtlanan: 0"],
    ["a\nb 5 6\n7", "Kayıt: 1\nToplam: 5\nAtlanan: 2"],
  ],
  "cpp.uygulama.yoklama": [
    ["0\n0", "Farklı kişi: 0\nİki gün: -\nYalnız ilk gün: -"],
    ["0\n2 a b", "Farklı kişi: 2\nİki gün: -\nYalnız ilk gün: -"],
    ["3 a a a\n1 a", "Farklı kişi: 1\nİki gün: a\nYalnız ilk gün: -"],
  ],
  "cpp.uygulama.calma-listesi": [
    [
      "ekle a ekle b ekle c sil c yaz sil a yaz sil b yaz ekle d yaz son",
      "a > b\nb\n(boş)\nd",
    ],
    ["ekle a ekle a ekle b sil a yaz son", "a > b"],
    ["ekle a sil b yaz", "Yok: b\na"],
  ],
  "cpp.uygulama.butce": [
    ["0\n5", "Sığan: 0\nEn pahalısı: -"],
    ["1 5\n5", "Sığan: 1\nEn pahalısı: 5"],
    ["1 5\n4", "Sığan: 0\nEn pahalısı: -"],
    ["5 1 2 3 4 5\n9", "Sığan: 5\nEn pahalısı: 5"],
    ["4 2 2 2 2\n2", "Sığan: 4\nEn pahalısı: 2"],
    ["7 1 3 5 7 9 11 13\n8", "Sığan: 4\nEn pahalısı: 7"],
  ],
  "cpp.uygulama.para-ustu": [
    [
      "1 200",
      "Para üstü: 199\n100 TL: 1\n50 TL: 1\n20 TL: 2\n10 TL: 0\n5 TL: 1\n1 TL: 4",
    ],
    [
      "11 100",
      "Para üstü: 89\n100 TL: 0\n50 TL: 1\n20 TL: 1\n10 TL: 1\n5 TL: 1\n1 TL: 4",
    ],
    [
      "1 1000",
      "Para üstü: 999\n100 TL: 9\n50 TL: 1\n20 TL: 2\n10 TL: 0\n5 TL: 1\n1 TL: 4",
    ],
    [
      "7 10",
      "Para üstü: 3\n100 TL: 0\n50 TL: 0\n20 TL: 0\n10 TL: 0\n5 TL: 0\n1 TL: 3",
    ],
  ],
  "cpp.uygulama.su-faturasi": [
    ["0", "Fatura: 0 TL"],
    ["1", "Fatura: 8 TL"],
    ["11", "Fatura: 92 TL"],
    ["20", "Fatura: 200 TL"],
    ["21", "Fatura: 220 TL"],
    ["100", "Fatura: 1800 TL"],
    ["-1", "Geçersiz kullanım"],
  ],
  "cpp.uygulama.birikim": [
    ["0 100 600", "6 ay\nBirikim: 1100 TL"],
    ["0 100 1100", "6 ay\nBirikim: 1100 TL"],
    ["0 1 5000", "60 ay\nBirikim: 5060 TL"],
    ["100 100 100", "0 ay\nBirikim: 100 TL"],
    ["0 -5 10", "Aylık tutar 0’dan büyük olmalı"],
    ["-300 700 9999", "14 ay\nBirikim: 10500 TL"],
  ],
  "cpp.uygulama.sicak-gun": [
    ["5 5 5 5 5 5 5", "En sıcak: 1. gün, 5 derece\nOrtalamanın üstünde: 0 gün"],
    [
      "-6 -7 -7 -7 -6 -6 -6",
      "En sıcak: 1. gün, -6 derece\nOrtalamanın üstünde: 4 gün",
    ],
    ["1 2 3 4 5 6 7", "En sıcak: 7. gün, 7 derece\nOrtalamanın üstünde: 3 gün"],
    ["0 0 0 0 0 0 1", "En sıcak: 7. gün, 1 derece\nOrtalamanın üstünde: 1 gün"],
  ],
  "cpp.uygulama.para-cekme": [
    ["0 50", "50: bakiye yetersiz"],
    [
      "100 0 -50 100 50",
      "0: 50 liranın katı olmalı\n-50: 50 liranın katı olmalı\n100: verildi, kalan 0\n50: bakiye yetersiz",
    ],
    [
      "2000 1000 50",
      "1000: verildi, kalan 1000\n50: makinede yeterli para yok",
    ],
    ["5000 1100", "1100: makinede yeterli para yok"],
  ],
  "cpp.uygulama.en-kucuk-buyuk": [
    ["2 -5 -1\n3 b a c", "-5 ile -1 arası\na ile c arası"],
    ["0\n0", "Kayıt yok\nKayıt yok"],
    ["", "Kayıt yok\nKayıt yok"],
    ["1 0\n2 z z", "0 ile 0 arası\nz ile z arası"],
  ],
  "cpp.uygulama.sira-fisi": [["Tek", "1 Tek\nKesilen fiş: 1"]],
  "cpp.uygulama.cizim-yedegi": [
    ["1 0", "Çizim: #\nYedek: .\nGeri: ."],
    ["4 3", "Çizim: ...#\nYedek: ....\nGeri: ...."],
    ["4 4", "Çizim: ....\nYedek: ....\nGeri: ...."],
    ["2 -1", "Çizim: ..\nYedek: ..\nGeri: .."],
  ],
  "cpp.uygulama.tasmayan-sayac": [
    ["", "Toplam: 0"],
    ["2147483647 1 0", "1 eklenemedi\nToplam: 2147483647"],
    ["-5 5", "-5 eklenemedi\nToplam: 5"],
    ["2147483646 1 1", "1 eklenemedi\nToplam: 2147483647"],
    ["5 99999999999 3", "Toplam: 5"],
  ],
  "cpp.uygulama.sifre": [
    ["Abcdefg1", "Uygun"],
    ["Abcdef1", "En az 8 karakter gerekli"],
    ["12345678", "En az bir büyük harf gerekli"],
    ["ABCDEFGH", "En az bir rakam gerekli"],
    ["şifreŞ123", "En az bir büyük harf gerekli"],
  ],
  "cpp.uygulama.kargo-etiketi": [
    ["0\nA\nB", ""],
    [
      "3\nAda\nYol 1",
      "Paket 1/3\nAda\nYol 1\nPaket 2/3\nAda\nYol 1\nPaket 3/3\nAda\nYol 1",
    ],
    ["1\n\nAdres", "Ad ve adres gerekli"],
  ],
  "cpp.uygulama.xox": [
    ["...\n...\n...", "Kazanan yok"],
    ["XXX\nOO.\n...", "X kazandı"],
    ["..O\nXOX\nO.X", "O kazandı"],
    ["O..\nXO.\nX.O", "O kazandı"],
    ["...\nOO.\nXXX", "X kazandı"],
    ["X.O\nX.O\nX..", "X kazandı"],
    ["X.O\nXXO\n..O", "O kazandı"],
  ],
  "cpp.uygulama.ev-iletileri": [
    ["", ""],
    ["kapi 7", "Kapı açık"],
    [
      "mesaj a b  c\nsicaklik -3.25\nx y z\nkapi 0",
      "Bilinmeyen tür: x\nMesaj: a b  c\nSıcaklık: -3.25\nKapı kapalı",
    ],
    ["sicaklik 0", "Sıcaklık: 0"],
  ],
  "cpp.uygulama.hediye-karti": [
    ["100", "Tam tutan iki ürün yok"],
    ["100 100", "Tam tutan iki ürün yok"],
    ["100 0 100", "0 + 100"],
    ["10 1 2 3 4 6 9", "4 + 6"],
    ["7 9 -2 3", "9 + -2"],
    ["8 4 4 4", "4 + 4"],
    ["50 10 20 30 40", "20 + 30"],
  ],
  "cpp.uygulama.gunluk-duzeyi": [
    ["", "BILGI: 0\nHATA: 0\nUYARI: 0\nBozuk: 1"],
    ["[HATA", "BILGI: 0\nHATA: 0\nUYARI: 0\nBozuk: 1"],
    [
      "[BILGI] HATA x\n\n[hata] a\n[UYARI]",
      "BILGI: 1\nHATA: 0\nUYARI: 1\nBozuk: 2",
    ],
    ["HATA]\n[]\n[DIGER] a", "BILGI: 0\nHATA: 0\nUYARI: 0\nBozuk: 3"],
  ],
  "cpp.uygulama.duyuru-listesi": [
    ["", "Uygun kişi yok"],
    ["a 18 b 18 c 18 d 18", "a\nb\nc"],
    ["a 1 b 2 c 3 d 40", "d"],
  ],
  "cpp.uygulama.surum": [
    ["2.0.0 1.5.0", "Kurulu sürüm daha yeni"],
    ["1.5.0 2.0.0", "Güncelleme var"],
    ["1.2.3 1.2.4", "Güncelleme var"],
    ["1.2.9 1.3.0", "Güncelleme var"],
    ["0.0.0 0.0.0", "Güncel"],
    ["1,2,3 1.2.3", "Sürüm okunamadı"],
    ["a", "Sürüm okunamadı"],
    ["1.2.3", "Sürüm okunamadı"],
  ],
  "cpp.uygulama.son-bakilanlar": [
    ["1 a b a", "a"],
    ["3", ""],
    ["2 a a a", "a"],
    ["-1 a", "Sınır en az 1 olmalı"],
    ["x", "Sınır en az 1 olmalı"],
    ["4 a b c d e a", "a e d c"],
    ["3 a b c c", "c b a"],
  ],
  "cpp.uygulama.acik-ocak": [
    ["0 0", "Ocak açıldı\nYumurta yok\nOcak kapandı"],
    [
      "1 3",
      "Ocak açıldı\nZamanlayıcı açıldı\n1 yumurta pişti\nZamanlayıcı kapandı\nOcak kapandı",
    ],
    [
      "1 2",
      "Ocak açıldı\nZamanlayıcı açıldı\nAz pişti\nZamanlayıcı kapandı\nOcak kapandı",
    ],
    [
      "12 10",
      "Ocak açıldı\nZamanlayıcı açıldı\n12 yumurta pişti\nZamanlayıcı kapandı\nOcak kapandı",
    ],
  ],
  "cpp.uygulama.klasor-boyutu": [
    ["0", ""],
    ["1\na - 0", "a 0"],
    ["5\na - 1\nb a 2\nc b 3\nd c 4\ne - 9", "a 10\nb 9\nc 7\nd 4\ne 9"],
    ["2\na b 1\nb - 1", "Üst klasör bulunamadı: b"],
  ],
  "cpp.uygulama.is-desi": [
    ["0", "Toplam: 0 TL"],
    [
      "2\nT1 5 30 20 25\nT2 5.1 10 10 10",
      "T1: 5 birim, 60 TL\nT2: 6 birim, 68 TL\nToplam: 128 TL",
    ],
    [
      "2\nT3 1 31 20 25\nT4 12 60 30 20",
      "T3: 6 birim, 68 TL\nT4: 12 birim, 116 TL\nToplam: 184 TL",
    ],
    ["1\nT5 0.4 10 10 10", "T5: 1 birim, 60 TL\nToplam: 60 TL"],
  ],
  "cpp.uygulama.is-stok": [
    ["0", ""],
    ["2\nG silgi 4\nC silgi 4", "silgi 0"],
    ["2\nC silgi 1\nG silgi 2", "Bilinmeyen: silgi\nsilgi 2"],
    [
      "4\nG zarf 5\nG ataç 2\nG zarf 5\nC zarf 11",
      "Yetersiz: zarf\nataç 2\nzarf 10",
    ],
  ],
  "cpp.uygulama.hata-avi": [
    ["0 10", "Ara toplam: 0\nİndirim: 0\nÖdenecek: 0"],
    ["1 499", "Ara toplam: 499\nİndirim: 0\nÖdenecek: 499"],
    ["1 500", "Ara toplam: 500\nİndirim: 50\nÖdenecek: 450"],
    ["9 111", "Ara toplam: 999\nİndirim: 99\nÖdenecek: 900"],
  ],
  "cpp.uygulama.toplanti-odasi": [
    ["0", "Toplam 0"],
    ["2 9 10 9 10", "9-10\nToplam 1"],
    ["4 0 9 1 3 3 5 5 7", "1-3\n3-5\n5-7\nToplam 3"],
  ],
  "cpp.uygulama.metro": [
    ["3 1 1 2 2 2", "0 durak"],
    ["5 4 1 2 2 3 3 4 4 5 5 1", "4 durak"],
    ["2 0 1 2", "Yol yok"],
  ],
  "cpp.uygulama.kod-toplama": [
    ["1 1 11", "Yetişkin: 6600\nÖğrenci: 3960\nToplam: 10560"],
    ["1 1 12", "Yetişkin: 6480\nÖğrenci: 3888\nToplam: 10368"],
    ["0 0 5", "Yetişkin: 0\nÖğrenci: 0\nToplam: 0"],
    ["3 7 1", "Yetişkin: 1800\nÖğrenci: 2520\nToplam: 4320"],
  ],
  "cpp.uygulama.sepet": [
    ["0", "Ara toplam: 0 TL\nÖdenecek: 0 TL"],
    [
      "2\na 10 6\nb 0 3",
      "a: 40 TL (2 ücretsiz)\nb: 0 TL (1 ücretsiz)\nAra toplam: 40 TL\nÖdenecek: 40 TL",
    ],
    [
      "1\na 501 1",
      "a: 501 TL\nAra toplam: 501 TL\nİndirim: 50 TL\nÖdenecek: 451 TL",
    ],
    [
      "1\na 250 3",
      "a: 500 TL (1 ücretsiz)\nAra toplam: 500 TL\nÖdenecek: 500 TL",
    ],
  ],
  "cpp.uygulama.isinma-sureci": [
    ["0", "Uzunluk: 0\nÖlçümler:"],
    ["1 42", "Uzunluk: 1\nÖlçümler: 42"],
    ["6 10 9 8 9 10 11", "Uzunluk: 4\nÖlçümler: 8 9 10 11"],
    ["5 20 20 21 21 22", "Uzunluk: 2\nÖlçümler: 20 21"],
  ],
  "cpp.uygulama.seviye-tablosu": [
    [
      "3 99 100 101",
      "99 puan: seviye 1, kalan 1\n100 puan: seviye 2, kalan 200\n101 puan: seviye 2, kalan 199",
    ],
    [
      "2 2099 2100",
      "2099 puan: seviye 6, kalan 1\n2100 puan: seviye 7, kalan 700",
    ],
    [
      "2 4499 4500",
      "4499 puan: seviye 9, kalan 1\n4500 puan: seviye 10, en üst",
    ],
  ],
  "cpp.uygulama.spor-ozeti": [
    ["0 0 0 0", "Adım: 0\nKoşu: yok\nUyku: 0 sa 00 dk"],
    ["12000 10 6 59", "Adım: 12000\nKoşu: 10.0 km\nUyku: 6 sa 59 dk"],
    ["1 0.04 10 9", "Adım: 1\nKoşu: 0.0 km\nUyku: 10 sa 09 dk"],
  ],
  "cpp.uygulama.hiz-raporu": [
    ["0", "Ölçüm yok"],
    ["3 20 20 20", "Ortalama: 20.0\nÜstünde: 0"],
    ["1 31", "Ortalama: 31.0\nÜstünde: 0"],
    ["2 10 11", "Ortalama: 10.5\nÜstünde: 1"],
  ],
  "cpp.uygulama.sinif-baskani": [
    ["0", "Oy yok"],
    ["1 Ece", "En çok oy: 1\nÖnde: Ece\nSonuç: Ece seçildi"],
    ["5 Ada Ada Can Ece Bora", "En çok oy: 2\nÖnde: Ada\nSonuç: ikinci tur"],
    ["4 Ada Ada Can Ece", "En çok oy: 2\nÖnde: Ada\nSonuç: ikinci tur"],
  ],
};
