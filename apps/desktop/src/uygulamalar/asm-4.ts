/** Assembly uygulamalı çalışmaları, dördüncü bölüm (0.9.4): ilk derslerden sonra yapılabilecek işler. */
import { kod, type Uygulama } from "./tip.ts";

export const ASM_4: Uygulama[] = [
  {
    id: "asm8086.uygulama.depo",
    ad: "Depo sayımı",
    sure: "15–20 dakika",
    senaryo:
      "Depoda sabah 250 koli var. Gün içinde 120 koli geldi, 85 koli gitti. Akşam kalan sayıyı ve gün boyunca taşınan toplam koliyi bul. Sabahki sayı da rapor için kaybolmadan kalmalı.",
    hedefler: [
      "Değerlere uygun boyda yazmaç seçmek",
      "Asıl değeri bozmadan kopyası üzerinde çalışmak",
      "ADD ve SUB’ı doğru işlenen sırasıyla kullanmak",
    ],
    dersler: [
      ["asm8086.01-mov", "MOV: hedef, kaynak ve kopyalama"],
      ["asm8086.a02-genel-yazmaclar", "Genel amaçlı yazmaçlar"],
      ["asm8086.a03-boyut", "8 ve 16 bitlik aktarım"],
      ["asm8086.a04-add", "ADD: toplama"],
      ["asm8086.a05-sub", "SUB ve ödünç"],
    ],
    ornekler: [
      {
        ad: "Günün raporu",
        giris: "Açılış 250, gelen 120, giden 85",
        cikis: "AX = 285 (kalan), BX = 250 (açılış), SI = 205 (taşınan)",
      },
    ],
    adimlar: [
      {
        ad: "Değerleri yerleştir",
        gorev: "Açılışı BX’e, geleni CX’e, gideni DX’e koy.",
        ipuclari: [
          "250 tek bayta sığar ama 250 + 120 sığmaz. 16 bitlik yazmaç kullan.",
        ],
      },
      {
        ad: "Kalanı bul",
        gorev: "Açılışı AX’e kopyala; geleni ekle, gideni çıkar.",
        ipuclari: [
          "Sonuç her zaman ilk işlenene yazılır. BX ilk işlenen olursa açılış değeri kaybolur.",
        ],
      },
      {
        ad: "Taşınanı bul",
        gorev: "Gelen ile gidenin toplamını SI’de oluştur.",
        ipuclari: ["Önce CX’i SI’ye kopyala, sonra DX’i ekle."],
      },
    ],
    baslangic: kod(`
        org 100h
        mov bx, 250         ; açılış
        mov cx, 120         ; gelen
        mov dx, 85          ; giden
        ; 1) AX = kalan
        ; 2) SI = taşınan
        hlt`),
    hatalar: [
      {
        hata: "Hesabı AL ile yapmak",
        neden:
          "250 + 120 = 370, 8 bite sığmaz. AL’de 114 kalır ve CF = 1 olur.",
      },
      {
        hata: "Doğrudan ADD BX, CX yazmak",
        neden: "Toplam BX’e yazılır; raporda gereken açılış sayısı silinir.",
      },
      {
        hata: "SUB’ın işlenenlerini ters yazmak",
        neden:
          "SUB DX, AX gidenden kalanı çıkarır ve sonucu DX’e yazar. Azalacak sayı ilk işlenendir.",
      },
    ],
    sinirlar: [
      "Giden koli mevcuttan çoksa SUB, CF’yi 1 yapar; sonuç geçerli bir stok değildir.",
      "16 bitte en büyük işaretsiz sayı 65535’tir.",
    ],
    cozum: kod(`
        org 100h
        mov bx, 250         ; açılış
        mov cx, 120         ; gelen
        mov dx, 85          ; giden
        mov ax, bx          ; kopya üzerinde çalış
        add ax, cx
        sub ax, dx
        mov si, cx
        add si, dx
        hlt`),
    alternatif: {
      ad: "Önce günün farkını bulmak",
      kod: kod(`
        org 100h
        mov bx, 250
        mov cx, 120
        mov dx, 85
        mov ax, cx
        sub ax, dx          ; günün farkı: +35
        add ax, bx
        mov si, dx
        add si, cx
        hlt`),
      fark: "Ara değer, deponun o gün ne kadar büyüdüğünü gösterir. Giden gelenden çoksa ara değer eksi olur; sonraki ADD yine doğru kalanı verir, ama aradaki CF’ye bakıp hata sanmamak gerekir.",
    },
    oz: [
      "Neden AL değil AX kullandığımı sayıyla gösterebiliyorum.",
      "Her komuttan sonra hangi yazmacın değiştiğini söyleyebiliyorum.",
      "Stokta olandan çok koli çıkarsa hangi bayrağa bakacağımı biliyorum.",
    ],
    denetim: [{ ad: "Günün raporu", yazmac: { AX: 285, BX: 250, SI: 205 } }],
  },
  {
    id: "asm8086.uygulama.asansor",
    ad: "Asansörü kata götürme",
    sure: "25–30 dakika",
    senaryo:
      "Asansör bir kattan çağrıldığı kata gidecek. Her turda bir kat iner ya da çıkar. Yönü program seçmeli, istenen katta durmalı ve kaç kat gittiğini saymalı.",
    hedefler: [
      "CMP sonucuna göre üç yoldan birini seçmek",
      "INC ve DEC ile adım adım ilerlemek",
      "Hiç hareket gerekmeyen durumu doğru ele almak",
    ],
    dersler: [
      ["asm8086.a06-inc", "INC ve elde bayrağı"],
      ["asm8086.a07-dec", "DEC ve sıfır geçişi"],
      ["asm8086.a08-atlamalar", "JMP ve koşullu atlamalar"],
      ["asm8086.a11-bellek-mov", "Bellekle MOV ve kısıtları"],
    ],
    ornekler: [
      {
        ad: "Yukarı",
        giris: "Bulunduğu kat 3, istenen kat 7",
        cikis: "AL = 7, CL = 4",
      },
      {
        ad: "Aşağı",
        giris: "Bulunduğu kat 9, istenen kat 7",
        cikis: "AL = 7, CL = 2",
      },
    ],
    adimlar: [
      {
        ad: "Katları oku",
        gorev: "Bulunduğu katı AL’ye, istenen katı BL’ye al. CL’yi sıfırla.",
        ipuclari: [
          "Köşeli parantez değeri okur: mov al, [kat]. Parantezsiz yazarsan adres gelir.",
        ],
      },
      {
        ad: "Karar ver",
        gorev: "Katlar aynıysa bitir. AL küçükse çık, değilse in.",
        ipuclari: [
          "Tek bir CMP’den sonra JE ve JB arka arkaya kullanılabilir; atlamalar bayrakları değiştirmez.",
        ],
      },
      {
        ad: "Bir kat git",
        gorev: "AL’yi bir artır ya da azalt, CL’yi bir artır ve başa dön.",
        ipuclari: [
          "Yukarı yolu, aşağı yolun hemen altındadır. Aşağı yolun sonunda JMP olmazsa program yukarı yola da girer.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        mov al, [kat]
        mov bl, [hedef]
        ; 1) CL = 0
        ; 2) Aynı kata gelene kadar bir kat git ve say
        hlt
kat:    db 3
hedef:  db 7`),
    hatalar: [
      {
        hata: "Önce hareket edip sonra bakmak",
        neden:
          "Asansör zaten istenen kattaysa bir kat oynar, sonra geri döner; CL 0 yerine 2 olur.",
      },
      {
        hata: "DEC’ten sonra JMP yazmamak",
        neden:
          "Program INC satırına düşer ve kat eski hâline döner. Asansör hiç ilerlemez, döngü bitmez.",
      },
      {
        hata: "Yalnız yukarı yönü yazmak",
        neden:
          "İstenen kat aşağıdaysa AL 255’e kadar artar, sonra 0’dan devam eder. Kat doğru çıksa bile sayı yanlıştır.",
      },
    ],
    sinirlar: [
      "İki kat aynıysa CL = 0 kalır.",
      "Zemin kat 0’dır; bodrum katları bu çalışmada yoktur. Eksi katlar için işaretli atlama (JL) gerekir.",
    ],
    cozum: kod(`
        org 100h
        mov al, [kat]
        mov bl, [hedef]
        mov cl, 0
bak:    cmp al, bl
        je vardi
        jb yukari
        dec al
        jmp say
yukari: inc al
say:    inc cl
        jmp bak
vardi:  hlt
kat:    db 3
hedef:  db 7`),
    alternatif: {
      ad: "Farkı tek çıkarmayla bulmak",
      kod: kod(`
        org 100h
        mov al, [kat]
        mov bl, [hedef]
        mov cl, bl
        sub cl, al          ; hedef - kat
        jnc tamam           ; ödünç yok: fark artı
        neg cl
tamam:  mov al, bl
        hlt
kat:    db 3
hedef:  db 7`),
      fark: "Döngü yoktur; uzaklık ne olursa olsun aynı sürer. Ama arada her katta yapılacak bir iş varsa, örneğin kat göstergesini güncellemek, bunun için yer kalmaz.",
    },
    oz: [
      "CMP’nin neden AL’yi değiştirmediğini söyleyebiliyorum.",
      "Karşılaştırmayı neden döngünün başına koyduğumu açıklayabiliyorum.",
      "JB yerine JL yazarsam hangi katlarda sonucun değişeceğini biliyorum.",
    ],
    denetim: [
      { ad: "Üçten yediye", yazmac: { AL: 7, CL: 4 } },
      {
        ad: "Dokuzdan yediye",
        veri: { etiket: "kat", satir: "kat:    db 9" },
        yazmac: { AL: 7, CL: 2 },
      },
      {
        ad: "Zaten istenen katta",
        veri: { etiket: "hedef", satir: "hedef:  db 3" },
        yazmac: { AL: 3, CL: 0 },
      },
      {
        ad: "Zemine iniş",
        veri: { etiket: "hedef", satir: "hedef:  db 0" },
        yazmac: { AL: 0, CL: 3 },
      },
    ],
  },
];
