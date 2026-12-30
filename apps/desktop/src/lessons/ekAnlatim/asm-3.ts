/** Kısa Assembly derslerine eklenen üçüncü grup (0.9.4). Birim testi eğitim modelinde, ek-dogrula.mjs NASM ile sınar. */
import { type Ek, kod, sinav } from "./tip.ts";

export const EK_3: Record<string, Ek[]> = {
  "asm8086.a10-bellek-duzeni": [
    {
      heading: "Sözcük yaz, baytlarını ayrı ayrı oku",
      paragraphs: [
        "En alttaki sayi: db 0, 0 satırı bellekte iki baytlık yer ayırır ve ilk baytın adresine sayi adını verir. AX’teki 1234h oraya sözcük olarak yazılıyor, sonra aynı iki bayt tek tek okunuyor. Önce gelen adreste 34h, sonrakinde 12h bulunur.",
        "Köşeli parantezli MOV’u ilerideki derslerde ayrıntılı göreceksin; burada yalnız “bu adresteki değer” diye oku. AX’i yazıp yine AX olarak okursan sırayı fark etmezsin. Fark, aynı yere farklı boyda bakınca ortaya çıkar.",
      ],
      code: kod(`
        org 100h
        mov ax, 1234h
        mov [sayi], ax
        mov bl, [sayi]      ; BL = 34h (düşük adres)
        mov bh, [sayi+1]    ; BH = 12h (yüksek adres)
        hlt
        sayi: db 0, 0`),
      denetim: sinav(
        { BL: 0x34, BH: 0x12 },
        { etiket: "sayi", degerler: [0x34, 0x12] },
      ),
    },
  ],
  "asm8086.a11-lea": [
    {
      heading: "Döngüye tablonun adresini vermek",
      paragraphs: [
        "Elemanları gezecek döngü bir başlangıç adresi ister. LEA SI, [tablo+1] ilk elemanı atlayıp ikinciden başlar. LEA yerine MOV yazsaydın SI’ye adres değil, o adresteki sayı gelirdi.",
        "Adres bir kez hesaplanır, sonra INC ile ilerletilir. Program 20 + 30 + 40 toplamını bulur; atlanan 10 sonuca girmez.",
      ],
      code: kod(`
        org 100h
                lea si, [tablo+1]
                mov cx, 3
                mov al, 0
        topla:  add al, [si]
                inc si
                loop topla
                hlt             ; AL = 90
        tablo:  db 10, 20, 30, 40`),
      denetim: sinav({ AL: 90, CX: 0 }),
    },
  ],
  "asm8086.a11-xchg": [
    {
      heading: "Bellekteki iki sayının yerini değiştirmek",
      paragraphs: [
        "XCHG iki bellek işlenenini birden alamaz; araya bir yazmaç girer. İlk sayı AL’ye okunur, AL ile ikinci sayı takas edilir, AL’de kalan eski ikinci sayı ilk yere yazılır.",
        "Üç komut yeter ve ikinci bir geçici yazmaç gerekmez. Sıralama programlarında komşu iki elemanın yeri bu kalıpla değiştirilir.",
      ],
      code: kod(`
        org 100h
        mov al, [a]
        xchg al, [b]
        mov [a], al
        hlt
        a: db 5
        b: db 9`),
      denetim: sinav({ AL: 9 }, { etiket: "a", degerler: [9, 5] }),
    },
  ],
  "asm8086.a11-lds-les": [
    {
      heading: "Uzak işaretçiyle başka segmentteki veriye ulaşmak",
      paragraphs: [
        "hedef, 0000:veri adresini gösteren bir uzak işaretçidir: önce ofset, sonra segment yazılır. LES DI, [hedef] tek komutla iki yazmacı birden doldurur.",
        "Değere ulaşırken ES önekini yazmalısın; [DI] tek başına DS segmentine bakar. Bu örnekte ikisi de 0 olduğu için fark görünmez. Segmentler farklı olsaydı öneki unutan program yanlış yerden okurdu.",
      ],
      code: kod(`
        org 100h
        les di, [hedef]
        mov al, [es:di]
        hlt
        veri:   db 77
        hedef:  dw veri, 0`),
      denetim: sinav({ AL: 77, ES: 0 }),
    },
  ],
  "asm8086.a14-call-ret": [
    {
      heading: "Aynı yordamı iki kez çağırmak",
      paragraphs: [
        "ikiKat yordamı bir kez yazılır, iki yerden çağrılır. İlk RET birinci CALL’un, ikinci RET ikinci CALL’un altındaki satıra döner. Yordam nereye döneceğini bilmez; adresi yığından alır.",
        "HLT’nin yeri önemlidir. Yordamdan önce HLT olmasaydı program son satırdan yordamın içine kayar, orada CALL’suz bir RET çalışırdı.",
      ],
      code: kod(`
        org 100h
                mov ax, 3
                call ikiKat     ; AX = 6
                add ax, 1       ; AX = 7
                call ikiKat     ; AX = 14
                hlt
        ikiKat: add ax, ax
                ret`),
      denetim: sinav({ AX: 14 }),
    },
  ],
  "asm8086.a14-parametre": [
    {
      heading: "İki parametreli çıkarma yordamı",
      paragraphs: [
        "Çağıran önce 50’yi, sonra 8’i iter. Son itilen değer yığının tepesine daha yakındır; bu yüzden 8 [BP+4]’te, 50 [BP+6]’dadır. Sırayı karıştırırsan 50 − 8 yerine 8 − 50 hesaplanır.",
        "RET 4 dönüş adresini aldıktan sonra SP’yi 4 artırır ve iki sözcüğü atar. RET yazıp temizliği unutsaydın sonuç yine doğru çıkardı, ama her çağrıda yığında 4 bayt kalırdı.",
      ],
      code: kod(`
        org 100h
                mov ax, 50
                push ax
                mov ax, 8
                push ax
                call fark
                hlt             ; AX = 42
        fark:   push bp
                mov bp, sp
                mov ax, [bp+6]
                sub ax, [bp+4]
                pop bp
                ret 4`),
      denetim: sinav({ AX: 42 }),
    },
  ],
  "asm8086.a15-yon-ve-rep": [
    {
      heading: "Çakışan kopyada yön neden önemlidir?",
      paragraphs: [
        "MOVSB, SI’nin gösterdiği baytı DI’nin gösterdiği yere taşır; komutun ayrıntısı sonraki derstedir. Burada 1, 2, 3 değerleri bir bayt sağa kaydırılacak: kaynak ile hedef üst üste biniyor. Baştan başlansaydı ilk adımda 2’nin üzerine 1 yazılır, sonra o 1 taşınır ve bütün alan 1 olurdu.",
        "STD ile sondan başa doğru gidilince her değer, üzerine yazılmadan önce taşınır. SI ve DI bu yüzden ilk değil, son elemanı gösterir. İş bitince CLD yazmak iyi bir alışkanlıktır; sonraki dizi komutları ileri yön bekler.",
      ],
      code: kod(`
        org 100h
                std
                mov si, alan+2
                mov di, alan+3
                mov cx, 3
                rep movsb
                cld
                hlt
        alan:   db 1, 2, 3, 0`),
      denetim: sinav(
        { CX: 0, DF: 0 },
        { etiket: "alan", degerler: [1, 1, 2, 3] },
      ),
    },
  ],
  "asm8086.a17-yonerge": [
    {
      heading: "Sayıyı bir yerde değiştirmek",
      paragraphs: [
        "ADET hem dizinin uzunluğunu hem döngü sayısını belirler. TIMES ADET DB 4, dört değerli baytlardan ADET tanesini yan yana koyar. ADET’i 6 yapıp yeniden çevirirsen ikisi birlikte değişir; kodda unutulan bir 5 kalmaz.",
        "EQU satırı bellekte yer kaplamaz ve makine koduna komut olarak girmez. Çevirici ADET gördüğü yere 5 yazar.",
      ],
      code: kod(`
        org 100h
        ADET equ 5
                mov si, dizi
                mov cx, ADET
                mov al, 0
        .tur:   add al, [si]
                inc si
                loop .tur
                hlt             ; AL = 20
        dizi:   times ADET db 4`),
      denetim: sinav({ AL: 20, CX: 0 }),
    },
    {
      heading: "Uzunluğu çeviriciye saydırmak: $",
      paragraphs: [
        "Elle sayılan uzunluk, metin değişince yanlış kalır. NASM’de $ “şu an bulunulan adres” demektir. Metnin hemen ardında $ - metin yazarsan, metnin başından buraya kadar kaç bayt olduğunu bulursun.",
        "Bu satır metnin hemen arkasında durmalıdır. Araya başka bir veri koyarsan onun baytları da uzunluğa eklenir. Sözcük dizisinde sonuç bayt sayısıdır; öğe sayısı için 2’ye böl: ($ - dizi) / 2.",
      ],
      code: kod(`
        org 100h
                mov cx, BOY     ; 5
                mov bx, ADET    ; 3
                hlt
        metin:  db "kalem"
        BOY     equ $ - metin
        dizi:   dw 10, 20, 30
        ADET    equ ($ - dizi) / 2`),
      denetim: sinav({ CX: 5, BX: 3 }),
    },
  ],
  "asm8086.a18-bcd": [
    {
      heading: "İki tuşu tek bayta sığdırmak",
      paragraphs: [
        "Kullanıcı önce '4', sonra '7' tuşuna bastı. Her rakamın üst dörtlüsü AND ile silinir. İlk rakam SHL ile dört bit sola, yani onlar basamağının yerine kaydırılır. OR ikisini birleştirir.",
        "AL’deki 47h, paketli BCD olarak kırk yedidir. İkilik sayı olarak okunursa 71 eder; hangi biçimde sakladığını yorum satırına yazmazsan sonraki okuyan yanılır.",
      ],
      code: kod(`
        org 100h
        mov al, '4'
        and al, 0Fh     ; AL = 04h
        mov cl, 4
        shl al, cl      ; AL = 40h
        mov bl, '7'
        and bl, 0Fh     ; BL = 07h
        or al, bl       ; AL = 47h
        hlt`),
      denetim: sinav({ AL: 0x47 }),
    },
  ],
  "asm8086.a18-duzeltme": [
    {
      heading: "Dört basamaklı iki sayıyı toplamak",
      paragraphs: [
        "1275 + 0846 paketli BCD olarak toplanıyor. Önce düşük baytlar: 75h + 46h = BBh, DAA bunu 21h yapar ve elde CF’de kalır. Yüksek baytlar ADC ile toplanır: 12h + 08h + 1 = 1Bh, DAA sonucu 21h yapar.",
        "Araya giren MOV’lar bayrakları değiştirmez, bu yüzden elde ADC’ye kadar korunur. Araya ADD gibi CF’yi yeniden yazan bir komut koyarsan elde kaybolur ve sonuç 100 eksik çıkar.",
      ],
      code: kod(`
        org 100h
        mov al, 75h
        add al, 46h     ; BBh
        daa             ; AL = 21h, CF = 1
        mov bl, al
        mov al, 12h
        adc al, 08h     ; 12h + 08h + CF = 1Bh
        daa             ; AL = 21h, CF = 0
        mov bh, al
        hlt             ; BX = 2121h: 2121`),
      denetim: sinav({ BX: 0x2121, CF: 0 }),
    },
  ],
};
