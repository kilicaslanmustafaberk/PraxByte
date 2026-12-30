/** Az sorusu olan temel ve birleşik Assembly derslerine ek tahmin soruları (0.9.4). */
import { type TahminSorusu, tahminKur } from "./tip.ts";

const a = tahminKur("asm8086", "");
const yer = (y: string) => `Program durunca ${y} kaç olur?`;

export const ASM_PEKISTIRME: TahminSorusu[] = [
  a(
    "ust-bayt-kalir",
    "birlesik-aktarim-aritmetik",
    "Orta",
    `
        mov ax, 0100h
        add al, 0FFh
        add al, 2
        hlt`,
    ["0101h", "0201h", "0001h", "0301h"],
    "AL önce 0FFh, sonra 01h olur. 8 bitlik toplamanın eldesi AH’ye geçmez, CF’de kalır; AH 01h kalır.",
    yer("AX"),
  ),
  a(
    "iki-adimli-fark",
    "birlesik-aktarim-aritmetik",
    "Kolay",
    `
        mov ax, 30
        mov bx, 12
        sub ax, bx
        sub bx, ax
        neg bx
        hlt`,
    ["6", "18", "-6", "12"],
    "AX = 30 − 12 = 18. BX = 12 − 18 = −6; NEG işareti çevirir ve 6 kalır.",
    yer("BX"),
  ),
  a(
    "ciftleri-topla",
    "birlesik-karar-dongu",
    "Orta",
    `
        mov cx, 5
        mov ax, 0
don:    test cx, 1
        jnz atla
        add ax, cx
atla:   loop don
        hlt`,
    ["6", "15", "9", "4"],
    "CX sırayla 5, 4, 3, 2, 1 olur. TEST en alt bite bakar; tek sayılar atlanır ve 4 + 2 = 6 toplanır.",
    yer("AX"),
  ),
  a(
    "erken-cikis",
    "birlesik-karar-dongu",
    "Orta",
    `
        mov cx, 10
        mov ax, 0
don:    add ax, 7
        cmp ax, 20
        jae son
        loop don
son:    hlt`,
    ["8", "7", "10", "0"],
    "AX 7, 14, 21 olur ve üçüncü turda çıkılır. LOOP yalnız ilk iki turda çalıştığı için CX 10’dan 8’e iner.",
    yer("CX"),
  ),
  a(
    "atlayarak-okuma",
    "birlesik-bellek-adresleme",
    "Orta",
    `
        mov si, liste
        mov ax, [si]
        add si, 4
        add ax, [si]
        hlt
liste:  dw 10, 20, 30, 40`,
    ["40", "30", "50", "60"],
    "Her sözcük 2 bayttır. SI’ya 4 eklemek iki öğe ileri gider: 10 + 30 = 40.",
    yer("AX"),
  ),
  a(
    "bayt-olarak-okuma",
    "birlesik-bellek-adresleme",
    "Zor",
    `
        mov bx, veri
        mov al, [bx+1]
        mov ah, [bx+2]
        hlt
veri:   dw 1234h, 5678h`,
    ["7812h", "1278h", "3456h", "5612h"],
    "Bellekteki baytlar 34h, 12h, 78h, 56h sırasındadır. Bir numaralı bayt 12h AL’ye, iki numaralı bayt 78h AH’ye gelir.",
    yer("AX"),
  ),
  a(
    "saga-genis-kaydir",
    "birlesik-bit-genis",
    "Zor",
    `
        mov dx, 1
        mov ax, 6
        shr dx, 1
        rcr ax, 1
        hlt`,
    ["8003h", "0003h", "8006h", "4003h"],
    "DX:AX 32 bitlik tek sayı gibi ikiye bölünür. SHR’nin DX’ten attığı 1 CF’ye, RCR ile AX’in en üst bitine geçer; 6 da 3 olur.",
    yer("AX"),
  ),
  a(
    "maske-sonra-bol",
    "birlesik-bit-genis",
    "Orta",
    `
        mov ax, 0ABCDh
        and ax, 00F0h
        mov cl, 4
        shr ax, cl
        hlt`,
    ["0Ch", "0C0h", "0Dh", "0Bh"],
    "AND yalnız ikinci onaltılık basamağı bırakır: 00C0h. Dört bit sağa kayınca 0Ch, yani 12 kalır.",
    yer("AX"),
  ),
  a(
    "yordamda-korunan",
    "birlesik-yordam-dizi",
    "Orta",
    `
        mov cx, 9
        call say
        add ax, cx
        hlt
say:    push cx
        mov cx, 3
        mov ax, 0
don:    inc ax
        loop don
        pop cx
        ret`,
    ["12", "3", "9", "6"],
    "Yordam CX’i yığında saklayıp geri yükler. Döngü AX’i 3 yapar, dönüşte CX yine 9’dur: 3 + 9 = 12.",
    yer("AX"),
  ),
  a(
    "doldur-ve-ilerle",
    "birlesik-yordam-dizi",
    "Zor",
    `
        cld
        mov di, 300h
        mov cx, 4
        mov al, 5
        rep stosb
        sub di, 300h
        hlt`,
    ["4", "5", "0", "3"],
    "REP STOSB dört bayt yazar ve DI’yı her baytta 1 artırır. DI 304h olur; başlangıç çıkarılınca 4 kalır.",
    yer("DI"),
  ),
  a(
    "bcd-toplam",
    "birlesik-ileri",
    "Orta",
    `
        mov al, 48h
        add al, 25h
        daa
        hlt`,
    ["73h", "6Dh", "73", "13h"],
    "ADD sonucu 6Dh’dir. DAA alt basamak 9’u aştığı için 6 ekler ve paketli BCD 73h, yani onluk 48 + 25 = 73 elde edilir. Onluk 73 ise 49h’dir.",
    yer("AL"),
  ),
  a(
    "bayragi-sakla",
    "birlesik-ileri",
    "Zor",
    `
        mov bl, 0
        stc
        pushf
        clc
        popf
        adc bl, 0
        hlt`,
    ["1", "0", "2", "0FFh"],
    "PUSHF CF = 1 iken bayrakları saklar. CLC’nin etkisi POPF ile silinir ve ADC eldeyi ekler: 0 + 0 + 1 = 1.",
    yer("BL"),
  ),
  a(
    "kucukten-buyuk",
    "a05-sub",
    "Kolay",
    `
        mov al, 5
        mov bl, 7
        sub al, bl
        sub bl, 7
        hlt`,
    ["0", "1", "0FEh", "2"],
    "İlk çıkarma 5 − 7 ödünç alır ve CF’yi 1 yapar. İkinci çıkarma 7 − 7 = 0 ödünç almaz ve CF’yi yeniden 0 yapar. Bayraklar her zaman son işlemi anlatır.",
    yer("CF"),
  ),
  a(
    "iki-kez-neg",
    "a05-neg",
    "Kolay",
    `
        mov al, 128
        neg al
        hlt`,
    ["80h", "7Fh", "0", "1"],
    "256 − 128 = 128. İşaretli 8 bitte +128 olmadığı için −128’in ters işaretlisi yine 80h kalır ve OF = 1 olur.",
    yer("AL"),
  ),
  a(
    "tasan-inc",
    "a06-inc",
    "Kolay",
    `
        mov ax, 01FFh
        inc al
        hlt`,
    ["0100h", "0200h", "01FFh", "0000h"],
    "INC AL yalnız alt baytı değiştirir: 0FFh’den 00h’ye döner. AH 01h kalır. INC AX yazılsaydı sonuç 0200h olurdu.",
    yer("AX"),
  ),
  a(
    "sifirdan-dec",
    "a07-dec",
    "Kolay",
    `
        mov bx, 0
        dec bx
        hlt`,
    ["0FFFFh", "0", "0FFh", "1"],
    "Sıfırın bir altı 16 bitte 0FFFFh’dir; işaretli okunuşu −1’dir. Bu yüzden sayacı 0 iken azaltmak döngüyü uzatır.",
    yer("BX"),
  ),
];
