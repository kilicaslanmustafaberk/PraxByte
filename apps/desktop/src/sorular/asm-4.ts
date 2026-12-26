/** Assembly soru bankası, dördüncü bölüm (0.9.6): az sorusu olan dersler. Yanıtlar eğitim modelinde denetlenir. */
import { type TahminSorusu, tahminKur } from "./tip.ts";

const t = tahminKur("asm8086", "");
export const TAHMINLER_4: TahminSorusu[] = [
  t(
    "ust-alt-degis",
    "01-mov",
    "Orta",
    `
        mov ax, 1234h
        mov bl, ah
        mov ah, al
        mov al, bl
        hlt`,
    ["3412h", "1234h", "1212h", "3434h"],
    "BL üst yarıyı saklar. Sonra iki yarı yer değiştirir; ara yazmaç olmasa 12h kaybolurdu.",
    "Program durunca AX kaç olur?",
  ),
  t(
    "donguden-sonra",
    "a09-jcxz-loopx",
    "Orta",
    `
        mov cx, 4
        mov ax, 0
adim:   add ax, 2
        loop adim
        hlt`,
    ["0", "4", "1", "FFFFh"],
    "LOOP önce CX'i azaltır, 0 değilse atlar. Döngüden çıkıldığında CX her zaman 0'dır.",
    "Program durunca CX kaç olur?",
  ),
  t(
    "sozcuk-oku",
    "a11-bellek-mov",
    "Orta",
    `
        mov ax, [veri + 1]
        hlt
veri:   db 11h, 22h, 33h`,
    ["3322h", "2233h", "2211h", "1122h"],
    "İki bayt okunur: 22h düşük adreste olduğu için AL'ye, 33h ise AH'ye gider.",
    "Program durunca AX kaç olur?",
  ),
  t(
    "adres-farki",
    "a11-lea",
    "Orta",
    `
        lea ax, [veri + 6]
        lea bx, [veri]
        sub ax, bx
        hlt
veri:   dw 10, 20, 30, 40`,
    ["6", "30", "40", "3"],
    "LEA değeri değil adresi alır. İki adresin farkı, araya giren bayt sayısıdır: 6 bayt, yani üç sözcük.",
    "Program durunca AX kaç olur?",
  ),
  t(
    "son-eleman",
    "a11-dizi-erisimi",
    "Orta",
    `
        mov si, 2
        mov al, [dizi + si]
        hlt
dizi:   db 5, 10, 15, 20`,
    ["15", "10", "20", "2"],
    "Dizin 0'dan başlar: dizi + 0 ilk, dizi + 2 üçüncü bayttır.",
    "Program durunca AL kaç olur?",
  ),
  t(
    "kare-tablosu",
    "a11-xlat",
    "Orta",
    `
        mov bx, kare
        mov al, 3
        xlat
        hlt
kare:   db 0, 1, 4, 9, 16`,
    ["9", "4", "3", "16"],
    "XLAT, BX'teki adrese AL'yi ekleyip oradaki baytı AL'ye koyar. Tablonun 3 sırası 9'dur.",
    "Program durunca AL kaç olur?",
  ),
  t(
    "uc-kez-cagri",
    "a14-ozyineleme",
    "Zor",
    `
        mov ax, 0
        mov cx, 3
        call say
        hlt
say:    add ax, cx
        dec cx
        jz bitti
        call say
bitti:  ret`,
    ["6", "3", "5", "9"],
    "Yordam kendini CX 3, 2 ve 1 iken çalıştırır ve bunları toplar. Sonra her çağrı kendi RET'iyle döner.",
    "Program durunca AX kaç olur?",
  ),
  t(
    "yigindan-parametre",
    "a14-parametre",
    "Zor",
    `
        mov ax, 7
        push ax
        call iki
        add sp, 2
        hlt
iki:    mov bp, sp
        mov ax, [bp + 2]
        add ax, ax
        ret`,
    ["14", "7", "2", "0"],
    "Yığının tepesinde dönüş adresi vardır; parametre onun iki bayt üstündedir. 7 okunur ve ikiye katlanır.",
    "Program durunca AL kaç olur?",
  ),
  t(
    "stosw-ilerler",
    "a15-movs-lods-stos",
    "Orta",
    `
        mov di, 200h
        mov ax, 0
        mov cx, 5
        cld
        rep stosw
        hlt`,
    ["20Ah", "205h", "200h", "1F6h"],
    "STOSW her yazmada DI'yi iki artırır. Beş sözcük on bayttır; 200h + 0Ah = 20Ah.",
    "Program durunca DI kaç olur?",
  ),
  t(
    "eksi-bire-ekle",
    "a01-isaretli-isaretsiz",
    "Orta",
    `
        mov al, -1
        mov bl, 1
        add al, bl
        hlt`,
    ["0", "-2", "254", "255"],
    "-1 baytta FFh olarak durur. 1 eklenince 100h olur; sekiz bite sığmayan elde CF'ye gider ve AL 0 kalır.",
    "Program durunca AL kaç olur?",
  ),
  t(
    "tekleri-topla",
    "a09-dongu-kaliplari",
    "Orta",
    `
        mov ax, 0
        mov bx, 1
tur:    add ax, bx
        add bx, 2
        cmp bx, 7
        jbe tur
        hlt`,
    ["16", "9", "25", "15"],
    "BX 1, 3, 5 ve 7 değerlerini alır; toplamları 16'dır. JBE eşitlikte de döndüğü için 7 de eklenir.",
    "Program durunca AX kaç olur?",
  ),
  t(
    "sozcuk-dizi",
    "a10-veri-tanimi",
    "Orta",
    `
        mov ax, [sayi + 2]
        hlt
sayi:   dw 100, 200, 300`,
    ["200", "300", "100", "2"],
    "DW her değeri iki bayta yazar. İkinci sözcük bu yüzden 1 değil 2 bayt sonra başlar.",
    "Program durunca AX kaç olur?",
  ),
  t(
    "bayrak-bayti",
    "a12-mantik",
    "Zor",
    `
        mov al, 5
        sub al, 5
        lahf
        and ah, 01000000b
        hlt`,
    ["40h", "0", "01h", "80h"],
    "Sonuç 0 olunca ZF 1 olur. LAHF bayrakları AH'ye alır; ZF orada altıncı bittedir.",
    "Program durunca AH kaç olur?",
  ),
  t(
    "isaretsiz-karsilastir",
    "a08-atlamalar",
    "Orta",
    `
        mov al, 200
        mov bl, 0
        cmp al, 100
        jl son
        mov bl, 1
son:    hlt`,
    ["0", "1", "200", "100"],
    "JL işaretli karşılaştırır: 200 baytta -56 demektir ve 100'den küçüktür. İşaretsiz sayılarda JB kullanılır.",
    "Program durunca BL kaç olur?",
  ),
  t(
    "indis-kayar",
    "a02-isaretci-indis",
    "Orta",
    `
        mov bx, 300h
        mov bp, bx
        add bx, 10h
        sub bx, bp
        hlt`,
    ["10h", "310h", "300h", "0"],
    "BP eski adresi tutar. İki işaretçinin farkı, aralarındaki bayt sayısını verir: 10h.",
    "Program durunca BX kaç olur?",
  ),
  t(
    "maske-birlestir",
    "a12-mantik",
    "Orta",
    `
        mov al, 11001010b
        and al, 00001111b
        or al, 01010000b
        hlt`,
    ["5Ah", "CAh", "0Ah", "DAh"],
    "AND üst dört biti siler: 1010b kalır. OR üst yarıya 0101b koyar; sonuç 5Ah olur.",
    "Program durunca AL kaç olur?",
  ),
  t(
    "shift-ile-carp",
    "a17-sure",
    "Orta",
    `
        mov ax, 3
        mov cl, 4
        shl ax, cl
        hlt`,
    ["48", "12", "7", "81"],
    "Her sola kaydırma ikiyle çarpar. Dört kaydırma 16 ile çarpmaktır: 3 * 16 = 48.",
    "Program durunca AX kaç olur?",
  ),
  t(
    "iki-bayt-bol",
    "a01-bit-bayt-sozcuk",
    "Kolay",
    `
        mov al, 34h
        mov ah, 12h
        hlt`,
    ["1234h", "3412h", "46h", "0034h"],
    "AH, AX'in üst; AL alt baytıdır. İkisi yan yana okununca 1234h olur.",
    "Program durunca AX kaç olur?",
  ),
  t(
    "bolum-kalan-yeri",
    "a13-bolme",
    "Orta",
    `
        mov ax, 17
        mov bl, 5
        div bl
        hlt`,
    ["0203h", "0302h", "3", "0002h"],
    "Bayta bölmede bölüm AL'ye, kalan AH'ye yazılır. 17 bölü 5, 3 eder ve 2 kalır: 0203h.",
    "Program durunca AX kaç olur?",
  ),
];
