/** Assembly soruları, ikinci grup (0.9.4): soru bankasında hiç sorusu olmayan dersler. */
import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";

const t = tahminKur("asm8086", "");
const T = (
  yer: string,
  ad: string,
  ders: string,
  zorluk: TahminSorusu["zorluk"],
  kod: string,
  secenekler: [string, string, string, string],
  aciklama: string,
) =>
  t(
    ad,
    ders,
    zorluk,
    kod,
    secenekler,
    aciklama,
    `Program durunca ${yer} kaç olur?`,
  );

export const TAHMINLER_2: TahminSorusu[] = [
  T(
    "CF",
    "bayt-tasmasi",
    "a04-bayraklar",
    "Orta",
    `
        mov al, 200
        add al, 100
        hlt`,
    ["1", "0", "44", "300"],
    "300, 8 bite sığmaz. AL’de 44 kalır, taşan bit CF’ye yazılır.",
  ),
  T(
    "CX",
    "sifirin-altina",
    "a07-dec",
    "Kolay",
    `
        mov cx, 1
        dec cx
        dec cx
        hlt`,
    ["FFFFh", "0", "1", "FFFEh"],
    "0’dan 1 çıkınca 16 bitlik yazmaç başa sarar: FFFFh, işaretli okunursa −1.",
  ),
  T(
    "AX",
    "kucuk-hesap",
    "birlesik-aktarim-aritmetik",
    "Orta",
    `
        mov ax, 20
        mov bx, ax
        sub ax, 5
        add bx, ax
        mov ax, bx
        inc ax
        hlt`,
    ["36", "35", "16", "41"],
    "BX, AX’in ilk değerini korur: 20 + 15 = 35; INC ile 36 olur.",
  ),
  T(
    "AL",
    "saklanmayan-fark",
    "a08-cmp-test",
    "Kolay",
    `
        mov al, 5
        cmp al, 9
        hlt`,
    ["5", "-4", "0", "9"],
    "CMP farkı yalnız bayrakları ayarlamak için hesaplar; AL değişmez.",
  ),
  T(
    "BX",
    "ciftleri-say",
    "birlesik-karar-dongu",
    "Zor",
    `
        mov bx, 0
        mov cx, 5
tur:    test cx, 1
        jnz tek
        inc bx
tek:    loop tur
        hlt`,
    ["2", "3", "5", "0"],
    "CX 5, 4, 3, 2, 1 değerlerini alır. Yalnız 4 ile 2’nin en düşük biti 0’dır.",
  ),
  T(
    "DI",
    "isaretci-yukle",
    "a11-lds-les",
    "Orta",
    `
        mov di, 9
        les di, [yer]
        hlt
yer:    dw 5, 0`,
    ["5", "0", "9", "14"],
    "LES bellekten dört bayt okur: ilk sözcük (offset) DI’ye, ikinci sözcük (segment) ES’ye yüklenir. Uzak adresler bellekte bu sırayla durur.",
  ),
  T(
    "AX",
    "sozcuk-toplami",
    "birlesik-bellek-adresleme",
    "Orta",
    `
        mov si, dizi
        mov ax, [si]
        add ax, [si+4]
        hlt
dizi:   dw 10, 20, 30`,
    ["40", "30", "60", "50"],
    "Her sözcük 2 bayttır. SI + 4 üçüncü elemandır: 10 + 30.",
  ),
  T(
    "DX",
    "genis-kaydirma",
    "birlesik-bit-genis",
    "Zor",
    `
        mov ax, 8000h
        mov dx, 1
        shl ax, 1
        rcl dx, 1
        hlt`,
    ["3", "2", "1", "8001h"],
    "SHL, AX’in üst bitini CF’ye atar. RCL onu DX’in altına alır: 10b + 1 = 11b.",
  ),
  T(
    "AX",
    "yigindaki-ilk",
    "a14-parametre",
    "Zor",
    `
        mov ax, 7
        push ax
        mov ax, 2
        push ax
        call oku
        hlt
oku:    push bp
        mov bp, sp
        mov ax, [bp+6]
        pop bp
        ret 4`,
    ["7", "2", "0", "9"],
    "[BP+2] dönüş adresi, [BP+4] son konan, [BP+6] ilk konan değerdir.",
  ),
  T(
    "BX",
    "ic-ice-cagri",
    "a14-ozyineleme",
    "Zor",
    `
        mov bx, 0
        mov cx, 4
        call ic
        hlt
ic:     cmp cx, 0
        je bitti
        dec cx
        call ic
        inc bx
bitti:  ret`,
    ["4", "5", "0", "1"],
    "Yordam kendini CX 0 olana dek çağırır. Dönüşte dört düzeyin her biri INC BX çalıştırır.",
  ),
  T(
    "AL",
    "geriye-oku",
    "a15-yon-ve-rep",
    "Zor",
    `
        std
        mov si, veri+2
        lodsb           ; AL = [SI], sonra SI yöne göre değişir
        lodsb
        cld
        hlt
veri:   db 7, 8, 9`,
    ["8", "9", "7", "0"],
    "DF = 1 iken LODSB, SI’yi azaltır: önce 9, sonra 8 okunur.",
  ),
  T(
    "CX",
    "kalan-sayac",
    "a15-cmps-scas",
    "Zor",
    `
        cld
        mov di, veri
        mov cx, 5
        mov al, 3
        repne scasb
        hlt
veri:   db 1, 2, 3, 4, 5`,
    ["2", "3", "5", "0"],
    "Üçüncü karşılaştırmada bulunur ve durur. CX her karşılaştırmada azaldığı için 5 − 3 = 2 kalır.",
  ),
  T(
    "DX",
    "yordamla-topla",
    "birlesik-yordam-dizi",
    "Zor",
    `
        cld
        mov si, veri
        mov dx, 0
        mov cx, 3
tur:    call ekle
        loop tur
        hlt
ekle:   lodsb
        mov ah, 0
        add dx, ax
        ret
veri:   db 5, 6, 7, 8`,
    ["18", "26", "11", "5"],
    "Yordam üç kez çağrılır ve her seferinde bir bayt okur: 5 + 6 + 7. Dördüncü değere gelinmez.",
  ),
  T(
    "AX",
    "adi-olan-sayi",
    "a17-yonerge",
    "Kolay",
    `
SINIR   equ 10
        mov ax, SINIR
        add ax, SINIR
        hlt`,
    ["20", "10", "0", "1010"],
    "EQU bir ada değer verir. Çevirici, adı gördüğü her yere 10 yazar.",
  ),
  T(
    "AL",
    "onlar-basamagi",
    "a18-bcd",
    "Orta",
    `
        mov al, 47h
        mov cl, 4
        shr al, cl
        hlt`,
    ["4", "7", "47h", "70h"],
    "Paketli BCD’de üst dört bit onlar basamağıdır. Dört bit sağa kaydırınca yalnız o kalır.",
  ),
  T(
    "AL",
    "onluk-duzelt",
    "a18-duzeltme",
    "Orta",
    `
        mov al, 28h
        add al, 35h
        daa
        hlt`,
    ["63h", "5Dh", "57h", "3Fh"],
    "İkilik toplam 5Dh’dir. Alt dörtlü 9’u aştığı için DAA 6 ekler: 28 + 35 = 63.",
  ),
];

const h = hataKur("asm8086");
export const HATALAR_2: HataSorusu[] = [
  h(
    "isaretci-farki",
    "birlesik-bellek-adresleme",
    "Orta",
    "mantik",
    "AX, dizinin ikinci sözcüğü (20) olsun.",
    `
        mov si, dizi
        mov ax, [si+1]
        hlt
dizi:   dw 10, 20, 30`,
    2,
    "AX = 20",
    ["mov ax, [si+2]", "mov ax, [si]", "mov ax, [si+4]"],
    [
      "Sözcük 2 bayttır; ikinci sözcük 2 bayt ileridedir.",
      "SI köşeli parantez içinde kullanılamaz.",
      "dw yalnız bayt saklar.",
    ],
    "İndis bayt olarak sayılır. +1 iki sözcüğün ortasından okur.",
  ),
  h(
    "yanlis-atlama",
    "a08-atlamalar",
    "Orta",
    "mantik",
    "AL 5’e eşitse BX = 1 olsun.",
    `
        mov bx, 0
        mov al, 5
        cmp al, 5
        je son
        mov bx, 1
son:    hlt`,
    4,
    "BX = 1",
    ["jne son", "jmp son", "jb al"],
    [
      "Koşul sağlanınca blok atlanıyor; tersi gerekir.",
      "CMP, AL’yi 0 yapar.",
      "BX’e doğrudan sayı yazılamaz.",
    ],
    "Assembly’de blok, koşul sağlanmadığında üzerinden atlanarak seçilir: “eşit değilse sona git”. Koşulun kendisini yazarsan tam istediğin durumda bloğu atlarsın.",
  ),
  h(
    "elde-unutulur",
    "birlesik-bit-genis",
    "Zor",
    "mantik",
    "DX:AX içindeki 00020000h sayısından 1 çıkar.",
    `
        mov ax, 0
        mov dx, 2
        sub ax, 1
        sub dx, 0
        hlt`,
    4,
    "AX = FFFFh, DX = 1",
    ["sbb dx, 0", "adc dx, 0", "sub dx, ax"],
    [
      "Düşük parça üst parçadan ödünç aldı; ödünç SBB ile düşülmelidir.",
      "SUB, 0 ile kullanılamaz.",
      "Çıkarmaya her zaman DX’ten başlanmalıdır.",
    ],
    "0 − 1 işlemi AX’i FFFFh yapar ve CF’yi 1’e çeker. SBB, kaynakla birlikte CF’yi de çıkarır; DX 2’den 1’e iner. SUB dx, 0 ödünç alınan 1’i unutur ve sonuç 65536 fazla çıkar.",
  ),
  h(
    "temizlenmeyen",
    "a14-parametre",
    "Zor",
    "mantik",
    "Yordamdan sonra BX, önceden saklanan 5 olsun.",
    `
        mov ax, 5
        push ax
        mov ax, 9
        push ax
        call yap
        pop bx
        hlt
yap:    push bp
        mov bp, sp
        pop bp
        ret`,
    11,
    "BX = 5",
    ["ret 2", "ret 4", "iret"],
    [
      "Parametre yığında kalıyor; RET 2 onu atar.",
      "PUSH BP yazılmamalıdır.",
      "CALL dönüş adresi koymaz.",
    ],
    "Bir sözcüklük parametre 2 bayttır. RET 2 dönüş adresinden sonra onu da yığından atar.",
  ),
  h(
    "yanlis-adim",
    "a14-ozyineleme",
    "Orta",
    "mantik",
    "Yordam dört kez çalışsın: BX = 4.",
    `
        mov bx, 0
        mov cx, 4
        call ic
        hlt
ic:     inc bx
        sub cx, 2
        jz bitti
        call ic
bitti:  ret`,
    6,
    "BX = 4",
    ["dec cx", "inc cx", "sub cx, 4"],
    [
      "Her çağrı sayacı yalnız 1 azaltmalıdır.",
      "Yordam kendini çağıramaz.",
      "JZ yerine JMP gerekir.",
    ],
    "Özyinelemede her çağrı bitiş koşuluna bir adım yaklaşmalıdır. İki azaltınca dört yerine iki düzey açılır.",
  ),
  h(
    "ters-yon",
    "a15-yon-ve-rep",
    "Orta",
    "mantik",
    "Diziyi sondan başa oku: ikinci okumada AL = 8.",
    `
        std
        mov si, veri
        lodsb           ; AL = [SI], sonra SI yöne göre değişir
        lodsb
        hlt
veri:   db 7, 8, 9`,
    2,
    "AL = 8",
    ["mov si, veri+2", "mov si, veri+1", "mov si, veri+3"],
    [
      "Geriye doğru okurken SI son elemandan başlamalıdır.",
      "STD okumayı durdurur.",
      "LODSB için DI kullanılır.",
    ],
    "DF = 1 iken SI azalır. Baştan başlarsan ikinci okuma dizinin önündeki bayta gider.",
  ),
  h(
    "yanlis-ek",
    "a15-cmps-scas",
    "Zor",
    "mantik",
    "İlk 3’ün hemen sonrasına gel: CX = 2 kalsın.",
    `
        cld
        mov di, veri
        mov cx, 5
        mov al, 3
        repe scasb
        hlt
veri:   db 1, 2, 3, 4, 5`,
    5,
    "CX = 2",
    ["repne scasb", "rep movsb", "scasb"],
    [
      "Bulana kadar aramak için “eşit olmadıkça sürdür” gerekir.",
      "SCASB, SI ile çalışır.",
      "AL yerine BL kullanılmalıdır.",
    ],
    "REPE eşit oldukça sürer ve ilk farklı baytta durur. Arama için REPNE kullanılır.",
  ),
  h(
    "adres-yerine-deger",
    "a17-yonerge",
    "Kolay",
    "mantik",
    "AX = 12 olsun.",
    `
KUTU    equ 6
        mov ax, KUTU
        add ax, 2
        hlt`,
    3,
    "AX = 12",
    ["add ax, KUTU", "add ax, [KUTU]", "sub ax, KUTU"],
    [
      "Aynı değer iki kez toplanmalıydı.",
      "EQU ile verilen ad toplanamaz.",
      "AX’e önce 0 yazılmalıdır.",
    ],
    "Adı kullanmak, değer değişince bütün yerlerin birlikte değişmesini sağlar.",
  ),
  h(
    "bcd-duzeltmesiz",
    "a18-duzeltme",
    "Orta",
    "mantik",
    "BCD 19 + 24: AL = 43h olsun.",
    `
        mov al, 19h
        add al, 24h
        nop
        hlt`,
    3,
    "AL = 43h",
    ["daa", "das", "aaa"],
    [
      "Paketli BCD toplamından sonra DAA gerekir.",
      "19h sayısı BCD değildir.",
      "ADD BCD sayılarda kullanılamaz.",
    ],
    "İkilik toplam 3Dh’dir. DAA alt dörtlüyü düzeltip 43h yapar.",
  ),
];
