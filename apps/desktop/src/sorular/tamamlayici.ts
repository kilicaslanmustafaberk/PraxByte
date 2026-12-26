/** Az sorusu olan konular için ek tahmin soruları (0.9.4). */
import { type TahminSorusu, tahminKur } from "./tip.ts";

const c = tahminKur("cpp", "Ekrana ne yazılır?");
const a = tahminKur("asm8086", "");
const yer = (y: string) => `Program durunca ${y} kaç olur?`;

export const ASM_EK: TahminSorusu[] = [
  a(
    "iki-yari",
    "a02-genel-yazmaclar",
    "Kolay",
    `
        mov bh, 12h
        mov bl, 34h
        mov ax, bx
        hlt`,
    ["1234h", "3412h", "0034h", "0046h"],
    "BH, BX’in üst yarısı; BL alt yarısıdır. İkisi yan yana okununca 1234h eder.",
    yer("AX"),
  ),
  a(
    "indis-toplami",
    "a02-isaretci-indis",
    "Orta",
    `
        mov si, 200h
        mov di, 10h
        add si, di
        hlt`,
    ["210h", "200h", "2010h", "10h"],
    "SI ve DI çoğunlukla adres tutar, ama 16 bitlik olağan yazmaçlardır; toplanabilirler.",
    yer("SI"),
  ),
  a(
    "segment-yukleme",
    "a02-segment-ip-flags",
    "Orta",
    `
        mov ax, 1000h
        mov es, ax
        mov ax, 5
        mov bx, es
        hlt`,
    ["1000h", "5", "0", "1005h"],
    "MOV değeri kopyalar. AX sonradan değişse de ES’teki 1000h yerinde kalır.",
    yer("BX"),
  ),
  a(
    "inc-elde-korur",
    "a08-atlamalar",
    "Zor",
    `
        mov al, 0FFh
        add al, 1
        mov ax, 7
        inc ax
        jc  son
        mov ax, 0
son:    hlt`,
    ["8", "0", "7", "100h"],
    "ADD taşınca CF = 1 olur. MOV ve INC bu bayrağa dokunmaz; JC atlar ve AX = 8 kalır.",
    yer("AX"),
  ),
  a(
    "ust-yari-artmaz",
    "a06-inc",
    "Orta",
    `
        mov ax, 00FFh
        inc al
        hlt`,
    ["0000h", "0100h", "00FFh", "FF00h"],
    "INC AL yalnız AL üzerinde çalışır. AL başa döner, taşan bit AH’ye geçmez.",
    yer("AX"),
  ),
  a(
    "geri-sayim",
    "a08-atlamalar",
    "Orta",
    `
        mov cx, 4
        mov ax, 0
don:    add ax, cx
        dec cx
        jnz don
        hlt`,
    ["10", "4", "6", "24"],
    "Döngü CX = 4, 3, 2, 1 için çalışır; DEC sonucu 0 olunca JNZ atlamaz. 4 + 3 + 2 + 1 = 10.",
    yer("AX"),
  ),
  a(
    "sozcuk-azaltma",
    "a07-dec",
    "Kolay",
    `
        mov dx, 100h
        dec dx
        hlt`,
    ["0FFh", "0", "100h", "99h"],
    "100h onluk 256’dır. Bir eksiği 255, yani 00FFh’dir: üst bayt 0’a, alt bayt FFh’ye döner.",
    yer("DX"),
  ),
  a(
    "yerel-etiket",
    "a17-yonerge",
    "Orta",
    `
ADIM    equ 3
        mov ax, 1
        mov cx, ADIM
don:    add ax, ax
        loop don
        hlt`,
    ["8", "6", "3", "4"],
    "EQU bellekte yer kaplamaz; CX’e 3 yazılır. AX üç kez ikiye katlanır: 2, 4, 8.",
    yer("AX"),
  ),
  a(
    "aam-basamak",
    "a18-duzeltme",
    "Zor",
    `
        mov al, 37
        aam
        hlt`,
    ["3", "7", "37", "0"],
    "AAM, AL’yi 10’a böler: bölüm AH’ye, kalan AL’ye gider. 37 için AH = 3, AL = 7.",
    yer("AH"),
  ),
];

export const CPP_EK: TahminSorusu[] = [
  c(
    "ilk-hata-ara-deger",
    "c08-hata-ayiklayici",
    "Orta",
    `
int toplam = 0;
for (int i = 1; i <= 3; ++i) {
    toplam += i;
    std::cout << toplam << ";";
}`,
    ["1;3;6;", "1;2;3;", "6;", "0;1;3;"],
    "Döngünün içine yazılan ara değer, hata ayıklayıcıda adım adım göreceğin değerdir: 1, 1 + 2, 3 + 3.",
  ),
  c(
    "assert-gecince",
    "c08-assert-ve-test",
    "Kolay",
    `
#include <cassert>
#include <iostream>

int main() {
    int yas = 20;
    assert(yas >= 0);
    std::cout << yas;
}`,
    ["20", "true20", "assert 20", "Hiçbir şey"],
    "Koşul doğruysa assert ekrana bir şey yazmaz ve program sürer.",
  ),
  c(
    "zincirli-artirma",
    "c14-operator-asiri-yukleme",
    "Zor",
    `
struct Sayac {
    int n;
    Sayac& operator+=(int k) { n += k; return *this; }
};

int main() {
    Sayac s{1};
    (s += 2) += 3;
    std::cout << s.n;
}`,
    ["6", "3", "4", "5"],
    "operator+= nesnenin kendisini referansla döndürür. İkinci += aynı s üzerinde çalışır: 1 + 2 + 3. Referans yerine kopya dönseydi 3 kalırdı.",
  ),
  c(
    "uc-yonlu-sonuc",
    "c14-karsilastirma-uzay-gemisi",
    "Orta",
    `
auto s = 8 <=> 3;
std::cout << (s < 0) << (s == 0) << (s > 0);`,
    ["001", "100", "010", "005"],
    "8, 3’ten büyüktür; <=> sonucu 0’dan büyük sayılır. Sonuç aradaki farkı (5) vermez, yalnız yönü söyler. bool değerler 0 ve 1 yazılır.",
  ),
  c(
    "sinir-denetimi",
    "c23-tanimsiz-davranis",
    "Orta",
    `
std::vector<int> v{4, 5, 6};
std::size_t i = 3;
std::cout << (i < v.size() ? v[i] : -1);`,
    ["-1", "6", "0", "3"],
    "Üç elemanın son indisi 2’dir. Koşul yanlış olduğu için v[3] hiç okunmaz ve −1 yazılır.",
  ),
  c(
    "birim-donusumu",
    "c23-kod-duzeni",
    "Kolay",
    `
int fiyatKurus = 1250;
std::cout << fiyatKurus / 100 << "," << fiyatKurus % 100;`,
    ["12,50", "12.5,0", "1250,100", "12,5"],
    "Bölüm lirayı, kalan kuruşu verir. Tutar kuruş olarak saklandığı için kesir hiç oluşmaz.",
  ),
];
