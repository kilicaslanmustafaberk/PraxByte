/** Assembly 8086 soru bankası. `sonuc` program durduğunda beklenen değerlerdir. */

import { HATALAR_2, TAHMINLER_2 } from "./asm-2.ts";
import { TAHMINLER_3 } from "./asm-3.ts";
import { TAHMINLER_4 } from "./asm-4.ts";
import { ASM_BASLANGIC } from "./baslangic.ts";
import { ASM_DERIN } from "./derinlik.ts";
import { ASM_DERIN_HATA } from "./derinlik-hata.ts";
import { ASM_DERS_HATA } from "./ders-hatalari.ts";
import { ASM_PEKISTIRME } from "./pekistirme.ts";
import { ASM_EK } from "./tamamlayici.ts";
import { ASM_TEKLI, ASM_TEKLI_HATA } from "./tekli.ts";
import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";

const h = hataKur("asm8086");
export const HATALAR: HataSorusu[] = [
  h(
    "sigmayan",
    "01-mov",
    "Kolay",
    "derleme",
    "AX = 300 olsun.",
    `
        mov al, 300
        hlt`,
    1,
    "AX = 300",
    ["mov ax, 300", "mov al, 255", "mov ah, 300"],
    [
      "AL 8 bittir; 300 sığmaz.",
      "MOV sabit sayı kabul etmez.",
      "300 onaltılık yazılmalıydı.",
    ],
    "8 bitlik yazmaçta en büyük işaretsiz değer 255’tir. 300 için 16 bitlik AX gerekir. PraxByte bu satırda durur; NASM uyarıp sayıyı kırpar.",
  ),
  h(
    "segment-sabit",
    "a03-gecersiz-bicimler",
    "Orta",
    "derleme",
    "DS = 1000h olsun.",
    `
        mov ax, 1000h
        mov ds, 1000h
        hlt`,
    2,
    "DS = 1000h",
    ["mov ds, ax", "mov ds, al", "mov ds, [1000h]"],
    [
      "Segment yazmacına doğrudan sabit yazılamaz.",
      "DS yalnız okunabilir.",
      "Segment 8 bit olmalıydı.",
    ],
    "8086’da böyle bir komut biçimi yoktur. Değer önce genel bir yazmaca konur, oradan aktarılır.",
  ),
  h(
    "boyut-uymaz",
    "a03-boyut",
    "Kolay",
    "derleme",
    "BX’in alt baytını AL’ye al.",
    `
        mov bx, 1234h
        mov ax, bl
        hlt`,
    2,
    "AL = 34h",
    ["mov al, bl", "mov ax, bh", "mov al, bx"],
    [
      "AX 16 bit, BL 8 bittir; iki taraf aynı boyda olmalıdır.",
      "BL kaynak olamaz.",
      "Önce AX sıfırlanmalıydı.",
    ],
    "MOV boyut dönüştürmez. İki işlenen de 8 bit ya da ikisi de 16 bit olmalıdır.",
  ),
  h(
    "yarim-toplama",
    "a04-add",
    "Orta",
    "mantik",
    "200 ile 100’ü AX’te topla.",
    `
        mov ax, 200
        mov bx, 100
        add al, bl
        hlt`,
    3,
    "AX = 300",
    ["add ax, bx", "add al, bx", "add ah, bl"],
    [
      "Yalnız alt baytlar toplanır; elde AH’ye geçmez.",
      "ADD 255’ten büyük sayı alamaz.",
      "BX, AX’ten önce yüklenmeliydi.",
    ],
    "200 + 100 = 300, bir bayta sığmaz. AL’de 44 kalır, taşan 1 yalnız CF’de görünür.",
  ),
  h(
    "ters-cikarma",
    "a05-sub",
    "Kolay",
    "mantik",
    "BX − AX farkını BX’e yaz.",
    `
        mov ax, 3
        mov bx, 10
        sub ax, bx
        hlt`,
    3,
    "BX = 7",
    ["sub bx, ax", "sub ax, ax", "cmp bx, ax"],
    [
      "Sonuç ilk işlenene yazılır ve ondan çıkarılır.",
      "SUB yalnız sabit sayı çıkarır.",
      "BX eksi sayı tutamaz.",
    ],
    "SUB hedef, kaynak: hedef = hedef − kaynak. CMP çıkarır ama sonucu saklamaz.",
  ),
  h(
    "not-neg",
    "a05-neg",
    "Orta",
    "mantik",
    "−5’in mutlak değerini bul.",
    `
        mov al, -5
        not al
        hlt`,
    2,
    "AL = 5",
    ["neg al", "xor al, 5", "dec al"],
    [
      "NOT bitleri çevirir; işareti değiştirmek için 1 daha eklenmelidir.",
      "AL eksi sayı tutamaz.",
      "NOT yalnız 16 bit çalışır.",
    ],
    "NOT sonrası 4 kalır. NEG, bitleri çevirip 1 ekler; ikiye tümleyende işaret böyle değişir.",
  ),
  h(
    "boyutsuz-bellek",
    "a06-inc",
    "Orta",
    "derleme",
    "200h adresindeki baytı bir artır.",
    `
        inc [200h]
        mov dl, [200h]
        hlt`,
    1,
    "DL = 1",
    ["inc byte [200h]", "inc al, [200h]", "inc 200h"],
    [
      "Bellekte kaç bayt artırılacağı belli değil.",
      "INC bellekte çalışmaz.",
      "Adres onluk yazılmalıydı.",
    ],
    "Yazmaç boyutu kendi adından bellidir. Tek işlenen bellekse byte ya da word yazmak gerekir. PraxByte bu satırda durur; NASM 3.02 ise sormadan bayt sayar.",
  ),
  h(
    "sub-bozar",
    "a08-atlamalar",
    "Orta",
    "mantik",
    "AL’yi bozmadan 5 ile karşılaştır.",
    `
        mov al, 7
        sub al, 5
        jb son
        mov bl, 1
son:    hlt`,
    2,
    "AL = 7, BL = 1",
    ["cmp al, 5", "and al, 5", "cmp 5, al"],
    [
      "SUB sonucu AL’ye yazar; değer kaybolur.",
      "JB, SUB’dan sonra kullanılamaz.",
      "5 onaltılık yazılmalıydı.",
    ],
    "CMP aynı bayrakları kurar ama AL’ye dokunmaz. İlk işleneni sabit sayı olamaz.",
  ),
  h(
    "isaretsiz-atlama",
    "a08-atlamalar",
    "Zor",
    "mantik",
    "AL işaretli olarak 1’den küçükse BL = 1 olsun.",
    `
        mov al, -1
        mov bl, 0
        cmp al, 1
        jb kucuk
        jmp son
kucuk:  mov bl, 1
son:    hlt`,
    4,
    "BL = 1",
    ["jl kucuk", "je kucuk", "jg kucuk"],
    [
      "JB işaretsiz karşılaştırır; −1 burada 255 sayılır.",
      "JB geriye atlayamaz.",
      "CMP işaretli sayılarda çalışmaz.",
    ],
    "Aynı bitler iki türlü okunabilir. İşaretli sayılarda JL ve JG, işaretsizlerde JB ve JA kullanılır.",
  ),
  h(
    "yanlis-hedef",
    "a08-karar-kaliplari",
    "Orta",
    "mantik",
    "AL 5’ten büyükse BL = 2, değilse BL = 1.",
    `
        mov al, 3
        cmp al, 5
        ja buyuk
        mov bl, 1
        jmp buyuk
buyuk:  mov bl, 2
son:    hlt`,
    5,
    "BL = 1",
    ["jmp son", "ja son", "jae buyuk"],
    [
      "İlk dal bitince ikinci dalın üstünden atlanmıyor.",
      "JMP’den önce CMP gerekir.",
      "Etiketler ters sırada olmalıydı.",
    ],
    "Atlama yanlış yere gider ve BL yeniden değişir. İlk dalın sonu, iki dalın buluştuğu yere gitmelidir.",
  ),
  h(
    "eski-ch",
    "a09-loop",
    "Zor",
    "mantik",
    "Döngü üç kez dönsün.",
    `
        mov cx, 200h        ; önceki işten kalan değer
        mov ax, 0
        mov cl, 3
tur:    inc ax
        loop tur
        hlt`,
    3,
    "AX = 3",
    ["mov cx, 3", "mov ch, 3", "add cl, 3"],
    [
      "LOOP bütün CX’i kullanır; CH’de eski değer kalmıştır.",
      "LOOP en az 4 tur ister.",
      "INC, CX’i de artırır.",
    ],
    "Yalnız CL değişince CX = 0203h olur ve döngü 515 kez döner.",
  ),
  h(
    "sifir-tur",
    "a09-jcxz-loopx",
    "Zor",
    "calisma",
    "CX = 0 ise döngüye hiç girme.",
    `
        mov cx, 0
        mov ax, 0
        cmp cx, 1
        je son
tur:    inc ax
        loop tur
son:    hlt`,
    3,
    "AX = 0",
    ["cmp cx, 0", "cmp ax, 1", "or cx, 1"],
    [
      "Yanlış değer denetleniyor; CX = 0 iken döngüye girilir.",
      "JE geriye atlar.",
      "LOOP, CX’i artırır.",
    ],
    "LOOP önce CX’i azaltır: 0, 65535’e döner ve döngü 65536 kez çalışır. JCXZ bu denetimi tek komutta yapar.",
  ),
  h(
    "fiziksel-adres",
    "a12-kaydirma",
    "Orta",
    "mantik",
    "1234h segmentini 16 ile çarp (alt 16 bit).",
    `
        mov ax, 1234h
        mov cl, 3
        shl ax, cl
        hlt`,
    2,
    "AX = 2340h",
    ["mov cl, 4", "mov cl, 16", "mov cl, 8"],
    [
      "16 = 2⁴’tür; dört bit kaydırmak gerekir.",
      "Kaydırma sayısı AL’de olmalıdır.",
      "SHL yalnız 8 bit çalışır.",
    ],
    "Her sola kaydırma 2 ile çarpar. Onaltılıkta dört bit bir basamaktır; 1234h bir basamak kayar.",
  ),
  h(
    "db-dw",
    "a10-veri-tanimi",
    "Kolay",
    "mantik",
    "Bellekteki 300 sayısını AX’e al.",
    `
        mov ax, [sayi]
        hlt
sayi:   db 300`,
    3,
    "AX = 300",
    ["sayi:   dw 300", "sayi:   db 30, 0", "sayi:   dw 30"],
    [
      "DB bir bayt ayırır; 300 sığmaz.",
      "Veri HLT’den önce yazılmalıydı.",
      "Etiketten sonra iki nokta olmaz.",
    ],
    "NASM uyarır ama yalnız alt baytı, 44’ü yazar. DW iki bayt ayırır; AX de iki bayt okuduğu için boyutlar uyuşur.",
  ),
  h(
    "bellekten-bellege",
    "a11-bellek-mov",
    "Orta",
    "derleme",
    "kaynak baytını hedefe kopyala.",
    `
        mov al, [kaynak]
        mov [hedef], [kaynak]
        mov dl, [hedef]
        hlt
kaynak: db 7
hedef:  db 0`,
    2,
    "DL = 7",
    ["mov [hedef], al", "mov hedef, al", "mov [hedef], ah"],
    [
      "MOV’un iki işleneni de bellek olamaz.",
      "hedef önce okunmalıydı.",
      "Bellekte bayt kopyalanamaz.",
    ],
    "Değer önce bir yazmaca alınır, oradan yazılır. Köşeli parantez olmadan hedef yalnız bir adres sayısıdır.",
  ),
  h(
    "adres-deger",
    "a11-lea",
    "Kolay",
    "mantik",
    "sayi’nin değerini AX’e al.",
    `
        mov ax, sayi
        hlt
sayi:   dw 25`,
    1,
    "AX = 25",
    ["mov ax, [sayi]", "lea ax, [sayi]", "mov [sayi], ax"],
    [
      "Köşeli parantez yoksa değer değil adres alınır.",
      "DW ile tanımlanan veri okunamaz.",
      "AX yerine AL gerekir.",
    ],
    "NASM’de etiketin adı adrestir. Köşeli parantez “bu adresteki değer” demektir; LEA da adresi verir.",
  ),
  h(
    "gecersiz-indis",
    "a11-adresleme-modlari",
    "Orta",
    "derleme",
    "Listenin ikinci baytını DL’ye al.",
    `
        mov si, 1
        mov cx, 1
        mov dl, [liste+cx]
        hlt
liste:  db 10, 20, 30`,
    3,
    "DL = 20",
    ["mov dl, [liste+si]", "mov dl, [liste+dx]", "mov dl, [liste+ax]"],
    [
      "CX adres hesabında kullanılamaz.",
      "Liste DW ile tanımlanmalıydı.",
      "DL yalnız sabit alır.",
    ],
    "8086’da köşeli parantez içinde yalnız BX, BP, SI ve DI kullanılabilir.",
  ),
  h(
    "sozcuk-indisi",
    "a11-dizi-erisimi",
    "Zor",
    "mantik",
    "Üçüncü sayıyı AX’e al.",
    `
        mov si, 2
        mov ax, [liste+si]
        hlt
liste:  dw 10, 20, 30`,
    1,
    "AX = 30",
    ["mov si, 4", "mov si, 3", "mov si, 6"],
    [
      "Her sayı iki bayttır; üçüncüsü 4 bayt ileridedir.",
      "SI yalnız çift sayı tutar.",
      "AX tek bayt okur.",
    ],
    "Yer = sıra × 2. Üçüncü sayının sırası 2’dir. 3 yazılırsa iki sayının yarısı birlikte okunur.",
  ),
  h(
    "yanlis-gecici",
    "a11-xchg",
    "Orta",
    "mantik",
    "AX ile BX’i yer değiştir.",
    `
        mov ax, 1
        mov bx, 2
        mov cx, ax
        mov ax, bx
        mov bx, ax
        hlt`,
    5,
    "AX = 2, BX = 1",
    ["mov bx, cx", "mov cx, bx", "xchg ax, ax"],
    [
      "AX’in eski değeri artık CX’tedir; AX üzerine yazılmıştır.",
      "MOV yazmaçlar arasında çalışmaz.",
      "CX yalnız sayaçtır.",
    ],
    "Eski değer saklandı ama geri alınmadı. XCHG ax, bx aynı işi tek komutta yapar.",
  ),
  h(
    "xlat-adres",
    "a11-xlat",
    "Zor",
    "mantik",
    "Tablonun 2 numaralı değerini AL’ye al.",
    `
        mov bx, [tablo]
        mov al, 2
        xlat
        hlt
tablo:  db 10, 20, 30`,
    1,
    "AL = 30",
    ["mov bx, tablo", "mov si, tablo", "mov bl, tablo"],
    [
      "BX’te tablonun adresi olmalı; burada ilk iki baytı var.",
      "XLAT, AL yerine AH kullanır.",
      "Tablo DW olmalıydı.",
    ],
    "XLAT, BX + AL adresindeki baytı AL’ye alır. BX’e tablonun içeriği değil yeri yazılır.",
  ),
  h(
    "bit-acma",
    "a12-mantik",
    "Kolay",
    "mantik",
    "Diğer bitlere dokunmadan bit 7’yi aç.",
    `
        mov al, 01h
        and al, 80h
        hlt`,
    2,
    "AL = 81h",
    ["or al, 80h", "xor al, 01h", "test al, 80h"],
    [
      "AND bit açmaz; maskede 0 olan bitleri kapatır.",
      "Bit 7’nin maskesi 70h’dir.",
      "AL’nin bit 7’si yoktur.",
    ],
    "OR ile 1 olan maske biti açılır, 0 olanlar değişmez. AND kapatmak içindir.",
  ),
  h(
    "bit-kapama",
    "a12-mantik",
    "Orta",
    "mantik",
    "Yalnız bit 0’ı kapat.",
    `
        mov al, 0Fh
        and al, 01h
        hlt`,
    2,
    "AL = 0Eh",
    ["and al, 0FEh", "or al, 0FEh", "xor al, 0FEh"],
    [
      "Bu maske bit 0 dışındaki her şeyi kapatır.",
      "AND onaltılık sayı almaz.",
      "Bit 0 en soldaki bittir.",
    ],
    "Kapatılacak bitin maskesi 0, korunacakların 1 olmalıdır: 1111 1110.",
  ),
  h(
    "isaretli-yarim",
    "a12-kaydirma",
    "Zor",
    "mantik",
    "−8’i ikiye böl.",
    `
        mov al, -8
        shr al, 1
        hlt`,
    2,
    "AL = FCh",
    ["sar al, 1", "shl al, 1", "ror al, 1"],
    [
      "SHR soldan 0 sokar; işaret biti kaybolur.",
      "Eksi sayı kaydırılamaz.",
      "Kaydırma sayısı 2 olmalıydı.",
    ],
    "−8 = F8h. SAR işaret bitini yineler ve FCh, yani −4 kalır. SHR ile 7Ch = 124 çıkar.",
  ),
  h(
    "kaydirma-sayisi",
    "a12-kaydirma",
    "Orta",
    "derleme",
    "3’ü 16 ile çarp.",
    `
        mov ax, 3
        mov cl, 4
        shl ax, 4
        hlt`,
    3,
    "AX = 48",
    ["shl ax, cl", "shl ax, bl", "shl cl, ax"],
    [
      "8086’da 1’den büyük kaydırma sayısı CL’de olmalıdır.",
      "SHL yalnız 8 bit çalışır.",
      "AX kaydırılamaz.",
    ],
    "Sabit sayıyla çok bitli kaydırma 80186 ile geldi. 8086’da ya 1 ya da CL kullanılır.",
  ),
  h(
    "mul-sabit",
    "a13-carpma",
    "Kolay",
    "derleme",
    "6 × 7’yi AX’te bul.",
    `
        mov al, 6
        mov bl, 7
        mul 7
        hlt`,
    3,
    "AX = 42",
    ["mul bl", "mul al, bl", "mul bh"],
    [
      "MUL sabit sayı almaz; yazmaç ya da bellek ister.",
      "MUL’dan önce CX yüklenmelidir.",
      "Sonuç AL’ye sığmaz.",
    ],
    "MUL tek işlenen alır. Diğer çarpan kendiliğinden AL, sonuç AX’tir.",
  ),
  h(
    "dx-kalintisi",
    "a13-bolme",
    "Zor",
    "calisma",
    "100’ü 7’ye böl: bölüm AX, kalan DX.",
    `
        mov ax, 100
        mov dx, 9           ; önceki işten kalan değer
        mov bx, 7
        div bx
        hlt`,
    2,
    "AX = 14, DX = 2",
    ["mov dx, 0", "mov dx, ax", "mov dx, 1"],
    [
      "DIV bx, DX:AX’in tamamını böler; DX sıfırlanmalıydı.",
      "DIV’den önce AX sıfırlanmalıydı.",
      "BX tek sayı olamaz.",
    ],
    "DX = 9 iken bölünen 9 × 65536 + 100 olur. Bölüm AX’e sığmaz ve bölme hatası oluşur.",
  ),
  h(
    "bolum-kalan",
    "a13-bolme",
    "Kolay",
    "mantik",
    "17’nin 5’e bölümünden kalanı CL’ye al.",
    `
        mov ax, 17
        mov bl, 5
        div bl
        mov cl, al
        hlt`,
    4,
    "CL = 2",
    ["mov cl, ah", "mov cl, dl", "mov cl, bl"],
    [
      "8 bitlik bölmede bölüm AL’de, kalan AH’dedir.",
      "Kalan BL’ye yazılır.",
      "17 önce AL’ye konmalıydı.",
    ],
    "AL = 3, AH = 2. DX yalnız 16 bitlik bölmede kalanı tutar.",
  ),
  h(
    "bayt-itme",
    "a14-yigin",
    "Kolay",
    "derleme",
    "5’i yığın üzerinden BX’e geçir.",
    `
        mov ax, 5
        push al
        pop bx
        hlt`,
    2,
    "BX = 5",
    ["push ax", "push ah", "push 5"],
    [
      "PUSH bayt almaz; yığın 16 bit çalışır.",
      "POP önce yazılmalıydı.",
      "BX’e POP yapılamaz.",
    ],
    "Yığına hep sözcük konur. 8086’da PUSH ile sabit sayı da konamaz.",
  ),
  h(
    "donmeyen-cagri",
    "a14-call-ret",
    "Orta",
    "calisma",
    "AX’i ikiye katla, dönünce BX = 1 yap.",
    `
        mov ax, 3
        jmp ikiye
        mov bx, 1
        hlt
ikiye:  add ax, ax
        ret`,
    2,
    "AX = 6, BX = 1",
    ["call ikiye", "loop ikiye", "jz ikiye"],
    [
      "JMP dönüş adresini yığına koymaz; RET nereye döneceğini bilemez.",
      "RET yerine HLT gerekir.",
      "Yordam başta yazılmalıydı.",
    ],
    "CALL, sonraki komutun adresini yığına koyar. RET onu alıp geri döner.",
  ),
  h(
    "buyuk-port",
    "a16-port",
    "Orta",
    "derleme",
    "5’i 300h portuna gönder.",
    `
        mov dx, 300h
        mov al, 5
        out 300h, al
        hlt`,
    3,
    "Port 300h = 5",
    ["out dx, al", "out al, dx", "out dl, al"],
    [
      "255’ten büyük port numarası DX ile verilir.",
      "OUT yalnız AX gönderir.",
      "Port numarası onluk olmalıydı.",
    ],
    "Komutun içinde port için tek bayt yer vardır. Büyük numaralar DX yazmacından okunur. PraxByte bu satırda durur; NASM uyarıp numarayı kırpar.",
  ),
  h(
    "kayip-elde",
    "a13-adc-sbb",
    "Zor",
    "mantik",
    "DX:AX içindeki 32 bitlik sayıya 1 ekle.",
    `
        mov ax, 0FFFFh
        mov dx, 0
        add ax, 1
        add dx, 0
        hlt`,
    4,
    "DX = 1, AX = 0",
    ["adc dx, 0", "add dx, ax", "sbb dx, 0"],
    [
      "Alt yarıdan çıkan elde üst yarıya eklenmiyor.",
      "AX en çok 32767 tutar.",
      "DX önce toplanmalıydı.",
    ],
    "ADC, kaynağa CF’yi de ekler. ADD dx, 0 eldeyi yok sayar.",
  ),
  ...HATALAR_2,
  ...ASM_DERIN_HATA,
  ...ASM_DERS_HATA,
  ...ASM_TEKLI_HATA,
];

const kur = tahminKur("asm8086", "");
type Kalan =
  Parameters<typeof kur> extends [
    ...infer B extends [unknown, unknown, unknown, unknown, unknown, unknown],
    unknown?,
    unknown?,
  ]
    ? B
    : never;
const T = (yer: string, ...a: Kalan) =>
  kur(...a, `Program durunca ${yer} kaç olur?`);
export const TAHMINLER: TahminSorusu[] = [
  T(
    "AX",
    "alt-bayt",
    "a02-genel-yazmaclar",
    "Kolay",
    `
        mov ax, 1234h
        mov al, 0
        hlt`,
    ["1200h", "1234h", "0034h", "0000h"],
    "AL, AX’in alt yarısıdır. Üst yarı AH = 12h olduğu gibi kalır.",
  ),
  T(
    "AL",
    "bayt-tasma",
    "a04-add",
    "Kolay",
    `
        mov al, 250
        add al, 10
        hlt`,
    ["4", "260", "255", "5"],
    "260 bir bayta sığmaz; 260 − 256 = 4 kalır ve CF = 1 olur.",
  ),
  T(
    "BL",
    "elde-topla",
    "a13-adc-sbb",
    "Orta",
    `
        mov al, 250
        mov bl, 0
        add al, 6
        adc bl, 0
        hlt`,
    ["1", "0", "6", "2"],
    "250 + 6 = 256 taşar ve CF = 1 olur. ADC bu eldeyi BL’ye ekler.",
  ),
  T(
    "AL",
    "eksi-sonuc",
    "a05-sub",
    "Orta",
    `
        mov al, 3
        sub al, 5
        hlt`,
    ["FEh", "02h", "FDh", "08h"],
    "Sonuç −2’dir. İkiye tümleyende −2 = 256 − 2 = FEh.",
  ),
  T(
    "AL",
    "bir-tersi",
    "a05-neg",
    "Kolay",
    `
        mov al, 1
        neg al
        hlt`,
    ["FFh", "FEh", "81h", "01h"],
    "NEG 0 − 1 yapar; −1 bütün bitlerin 1 olmasıdır.",
  ),
  T(
    "AL",
    "inc-donus",
    "a06-inc",
    "Kolay",
    `
        mov al, 0FFh
        inc al
        hlt`,
    ["00h", "100h", "FEh", "FFh"],
    "255 + 1 bir bayta sığmaz ve AL 0’a döner. INC, ADD’den farklı olarak CF’yi değiştirmez; taşmayı ZF ile anlayabilirsin.",
  ),
  T(
    "AX",
    "bit-cevir",
    "a12-mantik",
    "Orta",
    `
        mov ax, 5Ah
        xor ax, 0FFh
        hlt`,
    ["00A5h", "00FFh", "005Ah", "0000h"],
    "1 ile XOR biti çevirir: 5 → A, A → 5. Üst baytta maske 0 olduğu için değişmez.",
  ),
  T(
    "AL",
    "alt-dortlu",
    "a12-mantik",
    "Kolay",
    `
        mov al, 0B7h
        and al, 0Fh
        hlt`,
    ["07h", "0Bh", "B0h", "BFh"],
    "AND, maskede 0 olan bitleri siler, 1 olanları korur. 0Fh maskesi yalnız alt dört biti bırakır.",
  ),
  T(
    "AL",
    "iki-kaydir",
    "a12-kaydirma",
    "Kolay",
    `
        mov al, 3
        shl al, 1
        shl al, 1
        hlt`,
    ["12", "6", "9", "5"],
    "Sola bir kaydırma, taşma olmadıkça sayıyı iki ile çarpar. İki kaydırmada 3 önce 6, sonra 12 olur.",
  ),
  T(
    "AL",
    "tek-yarim",
    "a12-kaydirma",
    "Orta",
    `
        mov al, 13
        shr al, 1
        hlt`,
    ["6", "7", "26", "5"],
    "13 / 2 = 6, kalan 1 CF’ye çıkar.",
  ),
  T(
    "AL",
    "sola-dondur",
    "a12-dondurme",
    "Orta",
    `
        mov al, 81h
        rol al, 1
        hlt`,
    ["03h", "02h", "C0h", "01h"],
    "1000 0001 sola döner; soldan çıkan 1 sağdan girer: 0000 0011.",
  ),
  T(
    "AL",
    "saga-dondur",
    "a12-dondurme",
    "Orta",
    `
        mov al, 01h
        ror al, 1
        hlt`,
    ["80h", "00h", "02h", "81h"],
    "ROR sağdan çıkan biti kaybetmez, en sola koyar. SHR olsaydı en sola 0 gelirdi ve o bit yalnız CF’de kalırdı.",
  ),
  T(
    "AX",
    "genis-carpim",
    "a13-carpma",
    "Kolay",
    `
        mov al, 20
        mov bl, 20
        mul bl
        hlt`,
    ["400", "144", "40", "200"],
    "8 bitlik çarpmanın sonucu 16 bittir ve AX’e yazılır; taşma olmaz. 144 yalnız AL’de görünen yarıdır.",
  ),
  T(
    "AH",
    "bayt-kalan",
    "a13-bolme",
    "Orta",
    `
        mov ax, 47
        mov bl, 6
        div bl
        hlt`,
    ["5", "7", "6", "41"],
    "47 = 6 × 7 + 5. Bölüm AL’de, kalan AH’dedir.",
  ),
  T(
    "DX",
    "sozcuk-kalan",
    "a13-bolme",
    "Orta",
    `
        mov dx, 0
        mov ax, 1000
        mov bx, 300
        div bx
        hlt`,
    ["100", "3", "0", "400"],
    "1000 = 300 × 3 + 100. 16 bitlik bölmede kalan DX’tedir.",
  ),
  T(
    "AX",
    "ikiye-katla",
    "a09-loop",
    "Orta",
    `
        mov ax, 1
        mov cx, 4
tur:    add ax, ax
        loop tur
        hlt`,
    ["16", "8", "32", "5"],
    "AX’i kendisiyle toplamak ikiye katlar. Döngü CX kadar, yani dört kez döner: 2, 4, 8, 16.",
  ),
  T(
    "AX",
    "cx-topla",
    "a09-dongu-kaliplari",
    "Orta",
    `
        mov ax, 0
        mov cx, 5
tur:    add ax, cx
        loop tur
        hlt`,
    ["15", "5", "10", "25"],
    "CX her turda azalır: 5 + 4 + 3 + 2 + 1.",
  ),
  T(
    "BL",
    "esitlikte-ja",
    "a08-atlamalar",
    "Kolay",
    `
        mov al, 5
        cmp al, 5
        ja buyuk
        mov bl, 1
        jmp son
buyuk:  mov bl, 2
son:    hlt`,
    ["1", "2", "0", "5"],
    "JA “kesin büyük” demektir ve eşitlikte atlamaz. Eşitliği de saymak istersen JAE kullanılır.",
  ),
  T(
    "BL",
    "isaretli-ff",
    "a08-atlamalar",
    "Zor",
    `
        mov al, 0FFh
        mov bl, 0
        cmp al, 1
        jg son
        mov bl, 1
son:    hlt`,
    ["1", "0", "255", "2"],
    "JG işaretli okur: FFh = −1 ve 1’den büyük değildir. JA olsaydı atlardı.",
  ),
  T(
    "AX",
    "ters-pop",
    "a14-yigin",
    "Kolay",
    `
        mov ax, 1
        mov bx, 2
        push ax
        push bx
        pop ax
        pop bx
        hlt`,
    ["2", "1", "3", "0"],
    "Son giren BX’in değeri ilk çıkar ve AX’e gelir.",
  ),
  T(
    "SP",
    "sp-izle",
    "a14-yigin",
    "Zor",
    `
        ; başlangıçta SP = FFFEh
        push ax
        push ax
        pop bx
        hlt`,
    ["FFFCh", "FFFEh", "FFFAh", "FFFDh"],
    "Her PUSH SP’yi 2 azaltır, POP 2 artırır: −2 −2 +2.",
  ),
  T(
    "AL",
    "kucuk-uc",
    "a10-bellek-duzeni",
    "Orta",
    `
        mov word [200h], 1234h
        mov al, [200h]
        hlt`,
    ["34h", "12h", "00h", "43h"],
    "8086 sözcüğün düşük baytını düşük adrese yazar. 1234h için 200h’de 34h, 201h’de 12h bulunur.",
  ),
  T(
    "AX",
    "iki-bayt",
    "a10-bellek-duzeni",
    "Zor",
    `
        mov byte [200h], 1
        mov byte [201h], 1
        mov ax, [200h]
        hlt`,
    ["257", "1", "2", "11"],
    "İki bayt tek sözcük olarak okunur: 1 + 1 × 256.",
  ),
  T(
    "AX",
    "lea-hesap",
    "a11-lea",
    "Orta",
    `
        mov bx, 10
        mov si, 5
        lea ax, [bx+si+3]
        hlt`,
    ["18", "15", "0", "8"],
    "LEA belleği okumaz; yalnız adresi hesaplar: 10 + 5 + 3.",
  ),
  T(
    "AL",
    "ucuncu-bayt",
    "a11-dizi-erisimi",
    "Kolay",
    `
        mov si, 2
        mov al, [liste+si]
        hlt
liste:  db 5, 10, 15, 20`,
    ["15", "10", "20", "5"],
    "İndis, baştan kaç bayt ilerleneceğini söyler. İlk bayt 0 uzaklıktadır; bu yüzden 2 üçüncü bayttır.",
  ),
  T(
    "AX",
    "cagri-sonrasi",
    "a14-call-ret",
    "Orta",
    `
        mov ax, 2
        call katla
        add ax, 1
        hlt
katla:  add ax, ax
        ret`,
    ["5", "6", "4", "3"],
    "CALL dönüş adresini yığına koyup yordama gider. Yordam AX’i 4 yapar, RET ile dönülünce CALL’dan sonraki komut 1 ekler.",
  ),
  T(
    "AX",
    "yarim-takas",
    "a11-xchg",
    "Kolay",
    `
        mov ax, 0102h
        xchg al, ah
        hlt`,
    ["0201h", "0102h", "0101h", "0202h"],
    "AH ve AL, AX’in üst ve alt baytıdır. XCHG ikisini değiştirince AX’teki sözcüğün baytları yer değiştirir.",
  ),
  T(
    "AX",
    "isaret-genislet",
    "a13-bolme",
    "Zor",
    `
        mov al, 80h
        cbw
        hlt`,
    ["FF80h", "0080h", "8000h", "FFFFh"],
    "CBW, AL’nin işaret bitini AH’ye yayar. 80h eksi olduğu için AH = FFh olur.",
  ),
  T(
    "DX",
    "elde-tasi",
    "a13-adc-sbb",
    "Orta",
    `
        mov ax, 0FFFFh
        mov dx, 5
        add ax, 2
        adc dx, 0
        hlt`,
    ["6", "5", "7", "0"],
    "AX taşar ve CF = 1 olur; ADC, DX’e 1 ekler.",
  ),
  T(
    "AL",
    "iki-lods",
    "a15-movs-lods-stos",
    "Orta",
    `
        cld
        mov si, veri
        lodsb
        lodsb
        hlt
veri:   db 7, 8, 9`,
    ["8", "7", "9", "15"],
    "Her LODSB bir bayt okur ve SI’yi ilerletir; ikinci okuma 8’i getirir.",
  ),
  ...TAHMINLER_2,
  ...TAHMINLER_3,
  ...ASM_BASLANGIC,
  ...ASM_EK,
  ...ASM_DERIN,
  ...ASM_TEKLI,
  ...ASM_PEKISTIRME,
  ...TAHMINLER_4,
];
