/** Başlangıç konularının tahmin soruları (0.9.4): ilk derslerde de kısa sorularla çalışılabilsin. */
import { type TahminSorusu, tahminKur } from "./tip.ts";

const c = tahminKur("cpp", "Ekrana ne yazılır?");
const a = tahminKur("asm8086", "");
const s = tahminKur("tsql", "Sorgunun sonucu nedir?");
const yer = (y: string) => `Program durunca ${y} kaç olur?`;

export const CPP_BASLANGIC: TahminSorusu[] = [
  c(
    "sira-onemli",
    "c00-program-ve-algoritma",
    "Kolay",
    `
std::cout << "Su koy. ";
std::cout << "Kaynat. ";
std::cout << "Demle.";`,
    [
      "Su koy. Kaynat. Demle.",
      "Demle. Kaynat. Su koy.",
      "Su koy. Demle.",
      "Kaynat. Demle.",
    ],
    "Bilgisayar adımları yazıldıkları sırayla yapar. Sıra yanlışsa bunu fark edip düzeltmez; doğru sırayı kurmak programcının işidir.",
  ),
  c(
    "adimlari-izle",
    "c00-problem-cozme",
    "Orta",
    `
int toplam = 0;
toplam = toplam + 10;
toplam = toplam + 5;
toplam = toplam - 3;
std::cout << toplam;`,
    ["12", "15", "-3", "18"],
    "Değeri her satırdan sonra kâğıda yaz: 0, 10, 15, 12.",
  ),
  c(
    "takas-denemesi",
    "c00-problem-cozme",
    "Zor",
    `
int a = 3;
int b = 8;
a = b;
b = a;
std::cout << a << " " << b;`,
    ["8 8", "8 3", "3 8", "3 3"],
    "a = b satırında 3 kaybolur. Takas için eski değeri üçüncü bir yerde saklamak gerekir.",
  ),
  c(
    "derlenen-son-hal",
    "c00-derleme",
    "Kolay",
    `
std::cout << "a // b";  // ilk satır
std::cout << "!";`,
    ["a // b!", "a !", "a // b", "a // b  // ilk satır!"],
    "Tırnak içindeki // metnin parçasıdır ve ekrana yazılır. Tırnak dışındaki // ise açıklama başlatır; derleyici satırın kalanını atlar.",
  ),
];

export const ASM_BASLANGIC: TahminSorusu[] = [
  a(
    "son-yazilan-kalir",
    "a00-program-ve-islemci",
    "Kolay",
    `
        mov ax, 5
        mov ax, 9
        hlt`,
    ["9", "5", "14", "59"],
    "Yazmaç tek değer tutar. İkinci MOV, ilk değerin üzerine yazar.",
    yer("AX"),
  ),
  a(
    "durduktan-sonra",
    "a00-yurutme-sirasi",
    "Orta",
    `
        mov bx, 1
        hlt
        mov bx, 2`,
    ["1", "2", "3", "0"],
    "HLT işlemciyi durdurur. Altındaki satır programda vardır ama yürütülmez.",
    yer("BX"),
  ),
  a(
    "aciklamadaki-komut",
    "a00-satir-yapisi",
    "Kolay",
    `
        mov cx, 4     ; mov cx, 7
        hlt`,
    ["4", "7", "11", "0"],
    "Noktalı virgülden satır sonuna kadar her şey açıklamadır. Çevirici orayı okumaz; orada yazan komut makine koduna girmez.",
    yer("CX"),
  ),
  a(
    "onaltilik-on",
    "a01-ikilik-onaltilik",
    "Kolay",
    `
        mov al, 10h
        hlt`,
    ["16", "10", "2", "1"],
    "10h onaltılık yazımdır: 1 × 16 + 0 = 16.",
    yer("AL"),
  ),
  a(
    "ikilik-okuma",
    "a01-ikilik-onaltilik",
    "Orta",
    `
        mov al, 00010011b
        hlt`,
    ["19", "11", "35", "13"],
    "1 olan bitlerin değerleri toplanır: 16 + 2 + 1 = 19.",
    yer("AL"),
  ),
  a(
    "eksi-bir-bayt",
    "a01-isaretli-isaretsiz",
    "Orta",
    `
        mov al, -1
        hlt`,
    ["255", "1", "127", "128"],
    "−1’in 8 bitlik yazımı sekiz tane 1’dir: FFh. Aynı bitler işaretsiz okunursa 255 eder.",
    yer("AL"),
  ),
  a(
    "iki-bayt-bir-sozcuk",
    "a01-bit-bayt-sozcuk",
    "Orta",
    `
        mov ah, 1
        mov al, 0
        hlt`,
    ["256", "1", "10", "100"],
    "AH üst bayttır ve 256’lıkları sayar: 1 × 256 + 0 = 256.",
    yer("AX"),
  ),
  a(
    "elde-bayragi",
    "a19-bayrak",
    "Orta",
    `
        mov al, 5
        stc
        adc al, 5
        hlt`,
    ["11", "10", "6", "5"],
    "STC, CF’yi 1 yapar. ADC iki sayıya CF’yi de ekler: 5 + 5 + 1.",
    yer("AL"),
  ),
  a(
    "elde-tersi",
    "a19-bayrak",
    "Zor",
    `
        clc
        cmc
        mov ax, 0
        rcl ax, 1
        hlt`,
    ["1", "0", "2", "FFFFh"],
    "CLC CF’yi 0, CMC tersine çevirip 1 yapar. MOV bayrağı bozmaz; RCL, CF’yi en alt bite alır.",
    yer("AX"),
  ),
  a(
    "bcd-kasa",
    "birlesik-ileri",
    "Zor",
    `
        mov al, 28h
        add al, 15h
        daa
        hlt`,
    ["43h", "3Dh", "43", "13h"],
    "Toplama 3Dh verir. DAA alt basamağa 6 ekler ve 28 + 15 = 43’ün BCD yazımı olan 43h’yi bırakır.",
    yer("AL"),
  ),
];

export const SQL_BASLANGIC: TahminSorusu[] = [
  s(
    "tek-hucre",
    "t00-tablo-satir-sutun",
    "Kolay",
    `
SELECT Ad
FROM Bolum
WHERE BolumId = 3;`,
    ["Mimarlık", "Felsefe", "3", "Elektrik Mühendisliği"],
    "WHERE satırı, SELECT sütunu seçer. Kesiştikleri hücredeki değer gelir.",
  ),
  s(
    "anahtarla-bul",
    "t00-birincil-anahtar",
    "Kolay",
    `
SELECT AdSoyad
FROM Musteri
WHERE MusteriId = 3;`,
    ["Ayla Demir", "Ayla Demir | Ayla Demir", "Sevgi Taş", "Kaan Yurt"],
    "MusteriId birincil anahtardır; bir değer en çok bir satırda bulunur. Tabloda iki Ayla Demir vardır; numara onları ayırır.",
  ),
  s(
    "sahipsiz-siparis",
    "t00-yabanci-anahtar",
    "Orta",
    `
SELECT SiparisId
FROM Siparis
WHERE MusteriId IS NULL;`,
    ["105", "NULL", "104", "0"],
    "Yabancı anahtar boş bırakılabilir bir sütunsa NULL kabul eder. 105 numaralı sipariş kasada, müşteri kaydı olmadan yapılmıştır.",
  ),
  s(
    "null-toplami",
    "t00-null",
    "Orta",
    `
SELECT NULL + 5;`,
    ["NULL", "5", "0", "Boş metin"],
    "Bilinmeyen bir sayıya 5 eklenirse sonuç da bilinmez. NULL sıfır değildir.",
  ),
  s(
    "tam-sayi-bolme",
    "t00-veri-turleri",
    "Zor",
    `
SELECT 9 / 4;`,
    ["2", "2.25", "3", "2.5"],
    "İki değer de int olduğundan sonuç da int’tir; kesir atılır.",
  ),
  // Dizin (T13): sonuç değişmez, yol değişir.
  s(
    "dizin-sonrasi",
    "t13-dizin-index",
    "Kolay",
    `
CREATE INDEX IX_Urun_Fiyat ON Urun (Fiyat);
SELECT COUNT(*)
FROM Urun
WHERE Fiyat > 40;`,
    ["3", "0", "8", "4"],
    "Dizin aranan satırlara giden yolu kısaltır, sonucu değiştirmez. 40’tan pahalı üç ürün vardır; dizin olmasa da yanıt aynıdır.",
  ),
  s(
    "ust-sinir-haric",
    "t13-aranabilir-sargable-kosul",
    "Orta",
    `
SELECT COUNT(*)
FROM Siparis
WHERE Tarih >= '2026-11-01'
  AND Tarih < '2026-12-01';`,
    ["3", "5", "6", "2"],
    "Üst sınır hariçtir; 1 Aralık’taki iki sipariş sayılmaz. Bu yazım hem ayı eksiksiz alır hem dizinde aranabilir.",
  ),
  s(
    "yil-unutulunca",
    "t13-aranabilir-sargable-kosul",
    "Zor",
    `
SELECT COUNT(*)
FROM Calisan
WHERE MONTH(IseGiris) = 9;`,
    ["1", "0", "9", "6"],
    "Koşul yıla bakmaz: bütün yılların eylül ayını getirir. Sütun fonksiyonun içinde olduğu için dizinde doğrudan aranamaz.",
  ),
];
